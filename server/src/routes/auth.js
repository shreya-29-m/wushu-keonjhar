import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { createRequireAuth, sanitizeAdminUser, signAuthToken } from '../middleware/auth.js';
import { createFailedAttemptTracker, createRateLimiter } from '../middleware/rateLimit.js';
import AdminUser from '../models/AdminUser.js';
import { isResendConfigured, sendResendEmail } from '../services/emailService.js';

const DUMMY_PASSWORD_HASH = bcrypt.hashSync('kdwa-timing-guard-placeholder', 10);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function timingSafeMatch(provided, expected) {
  const a = Buffer.from(String(provided || ''), 'utf8');
  const b = Buffer.from(String(expected || ''), 'utf8');
  if (a.length !== b.length || a.length === 0) {
    crypto.timingSafeEqual(Buffer.alloc(32), Buffer.alloc(32));
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

function hashVerificationCode(code) {
  return crypto
    .createHash('sha256')
    .update(String(code || '').trim())
    .digest('hex');
}

export function createAuthRouter({
  findUserByEmail = (email) => AdminUser.findOne({ email: email.toLowerCase() }).lean(),
  findUserById = (id) => AdminUser.findOne({ id }).lean(),
  updatePasswordHash,
  updateUserFields,
  incrementResetAttempt,
  consumeResetPassword,
  sendEmail = null,
  auditLogger = null,
  loginRateLimiter,
  recoveryRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: 'Too many recovery attempts. Please wait 15 minutes.',
  }),
  forgotRequestRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: 'Too many password reset requests. Please wait 15 minutes.',
  }),
  forgotVerifyRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Too many verification attempts. Please wait 15 minutes.',
  }),
  platformRecoveryKey,
  jwtSecret,
} = {}) {
  const router = Router();
  const requireAuth = createRequireAuth({ findUserById, jwtSecret });
  const emailSender =
    typeof sendEmail === 'function' ? sendEmail : isResendConfigured() ? (msg) => sendResendEmail(msg) : null;
  const failedTracker = createFailedAttemptTracker({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Too many login attempts. Please wait 15 minutes.',
  });
  const loginGate = loginRateLimiter || failedTracker.middleware;

  const hasCustomUpdateFields = typeof updateUserFields === 'function';
  const applyUserPatch = hasCustomUpdateFields
    ? updateUserFields
    : (id, patch) => AdminUser.updateOne({ id }, { $set: patch });
  const testUserLocks = hasCustomUpdateFields ? new Map() : null;

  function withTestUserLock(userId, fn) {
    const prev = testUserLocks.get(userId) || Promise.resolve();
    const next = prev.then(fn, fn);
    testUserLocks.set(
      userId,
      next.finally(() => {
        if (testUserLocks.get(userId) === next) testUserLocks.delete(userId);
      }),
    );
    return next;
  }

  async function isReusedPassword(newPassword, passwordHash) {
    if (!passwordHash || !newPassword) return false;
    return bcrypt.compare(newPassword, passwordHash);
  }

  async function savePassword(id, nextHash, { currentTokenVersion = 0, invalidateSessions = false } = {}) {
    if (typeof updatePasswordHash === 'function') {
      await updatePasswordHash(id, nextHash);
      if (!hasCustomUpdateFields) return;
    }
    await applyUserPatch(id, {
      passwordHash: nextHash,
      mustChangePassword: false,
      passwordResetCodeHash: '',
      passwordResetExpiresAt: null,
      passwordResetAttempts: 0,
      ...(invalidateSessions ? { tokenVersion: Number(currentTokenVersion || 0) + 1 } : {}),
    });
  }

  router.post('/login', loginGate, async (req, res, next) => {
    try {
      const email = String(req.body?.email || '')
        .trim()
        .toLowerCase();
      const password = String(req.body?.password || '');

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      const user = await findUserByEmail(email);
      const hashToVerify = user?.passwordHash || DUMMY_PASSWORD_HASH;
      const valid = await bcrypt.compare(password, hashToVerify);

      if (!user || !valid) {
        failedTracker.recordFailure(req);
        await auditLogger?.record({
          actor: user || { email },
          action: 'auth.login.failure',
          targetType: 'auth',
          targetId: user?.id || email,
          details: { reason: 'invalid_credentials' },
          status: 'failure',
        });
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      if (user.isActive === false) {
        failedTracker.recordFailure(req);
        await auditLogger?.record({
          actor: user,
          action: 'auth.login.failure',
          targetType: 'auth',
          targetId: user.id,
          details: { reason: 'account_disabled' },
          status: 'failure',
        });
        return res.status(403).json({ error: 'Account is disabled. Contact Platform Admin.' });
      }

      failedTracker.reset(req);
      const token = signAuthToken(user, { jwtSecret });
      await auditLogger?.record({
        actor: user,
        action: 'auth.login.success',
        targetType: 'auth',
        targetId: user.id,
        details: { mustChangePassword: Boolean(user.mustChangePassword) },
        status: 'success',
      });
      return res.json({
        token,
        user: sanitizeAdminUser(user),
      });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/logout', requireAuth, async (req, res, next) => {
    try {
      const user = await findUserById(req.user.id);
      await applyUserPatch(req.user.id, { tokenVersion: Number(user?.tokenVersion || 0) + 1 });
      await auditLogger?.record({
        actor: req.user,
        action: 'auth.logout',
        targetType: 'auth',
        targetId: req.user.id,
        details: { email: req.user.email },
        status: 'success',
      });
      return res.json({ loggedOut: true });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/me', requireAuth, (req, res) => {
    res.json({ user: req.user });
  });

  router.post('/change-password', requireAuth, async (req, res, next) => {
    try {
      const currentPassword = String(req.body?.currentPassword || '');
      const newPassword = String(req.body?.newPassword || '');
      if (!currentPassword || newPassword.length < 8) {
        return res.status(400).json({ error: 'Current password and new password (8+ chars) are required.' });
      }

      const user = await findUserById(req.user.id);
      if (!user) {
        return res.status(404).json({ error: 'Account not found.' });
      }
      const matches = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!matches) {
        await auditLogger?.record({
          actor: req.user,
          action: 'auth.password.change',
          targetType: 'user',
          targetId: req.user.id,
          details: { reason: 'incorrect_current_password' },
          status: 'failure',
        });
        return res.status(401).json({ error: 'Current password is incorrect.' });
      }

      if (await isReusedPassword(newPassword, user.passwordHash)) {
        await auditLogger?.record({
          actor: req.user,
          action: 'auth.password.change',
          targetType: 'user',
          targetId: req.user.id,
          details: { reason: 'password_reused' },
          status: 'failure',
        });
        return res.status(400).json({ error: 'New password must be different from your current password.' });
      }

      const nextHash = await bcrypt.hash(newPassword, 10);
      await savePassword(user.id, nextHash, { currentTokenVersion: user.tokenVersion, invalidateSessions: true });
      const token = signAuthToken({ ...user, tokenVersion: Number(user.tokenVersion || 0) + 1 }, { jwtSecret });
      await auditLogger?.record({
        actor: req.user,
        action: 'auth.password.change',
        targetType: 'user',
        targetId: user.id,
        details: { clearedTemporaryFlag: Boolean(user.mustChangePassword) },
        status: 'success',
      });
      return res.json({ updated: true, mustChangePassword: false, token });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/request-email-change', requireAuth, async (req, res, next) => {
    try {
      const currentPassword = String(req.body?.currentPassword || '');
      const newEmail = String(req.body?.newEmail || '')
        .trim()
        .toLowerCase();
      if (!currentPassword || !EMAIL_RE.test(newEmail) || newEmail.length > 120) {
        return res.status(400).json({ error: 'Current password and a valid new email address are required.' });
      }
      const user = await findUserById(req.user.id);
      if (!user) return res.status(404).json({ error: 'Account not found.' });
      const matches = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!matches) {
        return res.status(401).json({ error: 'Current password is incorrect.' });
      }
      if (newEmail === user.email) {
        return res.status(400).json({ error: 'New email must differ from your current email.' });
      }
      const existingOwner = await findUserByEmail(newEmail);
      if (existingOwner && existingOwner.id !== user.id) {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }

      const code = String(crypto.randomInt(100000, 999999));
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
      await applyUserPatch(user.id, {
        pendingEmail: newEmail,
        emailChangeCodeHash: hashVerificationCode(code),
        emailChangeExpiresAt: expiresAt,
      });

      if (emailSender) {
        await emailSender({
          to: newEmail,
          subject: 'Confirm your email change — Keonjhar Wushu Admin',
          text: `Your email verification code is ${code}. It expires in 15 minutes.`,
        });
      }

      await auditLogger?.record({
        actor: req.user,
        action: 'auth.email.change_request',
        targetType: 'user',
        targetId: user.id,
        details: { pendingEmail: newEmail },
        status: 'success',
      });

      return res.json({
        requested: true,
        pendingEmail: newEmail,
        expiresAt: expiresAt.toISOString(),
        deliveryMode: emailSender ? 'email' : 'local-preview',
        ...(emailSender ? {} : { verificationCodePreview: code }),
      });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/confirm-email-change', requireAuth, async (req, res, next) => {
    try {
      const code = String(req.body?.code || '').trim();
      if (!code) return res.status(400).json({ error: 'Verification code is required.' });
      const user = await findUserById(req.user.id);
      if (!user || !user.pendingEmail || !user.emailChangeCodeHash) {
        return res.status(400).json({ error: 'No pending email change request found.' });
      }
      if (!user.emailChangeExpiresAt || Date.now() > new Date(user.emailChangeExpiresAt).getTime()) {
        await applyUserPatch(user.id, { pendingEmail: '', emailChangeCodeHash: '', emailChangeExpiresAt: null });
        return res.status(400).json({ error: 'Verification code has expired. Please request a new code.' });
      }
      if (!timingSafeMatch(hashVerificationCode(code), user.emailChangeCodeHash)) {
        await auditLogger?.record({
          actor: req.user,
          action: 'auth.email.change_confirm',
          targetType: 'user',
          targetId: user.id,
          details: { reason: 'invalid_code' },
          status: 'failure',
        });
        return res.status(400).json({ error: 'Invalid verification code.' });
      }
      const existingOwner = await findUserByEmail(user.pendingEmail);
      if (existingOwner && existingOwner.id !== user.id) {
        return res.status(409).json({ error: 'This email address is already registered to another account.' });
      }

      const oldEmail = user.email;
      const nextEmail = user.pendingEmail;
      await applyUserPatch(user.id, {
        email: nextEmail,
        pendingEmail: '',
        emailChangeCodeHash: '',
        emailChangeExpiresAt: null,
      });

      if (emailSender) {
        await emailSender({
          to: oldEmail,
          subject: 'Your Keonjhar Wushu Admin email was changed',
          text: `Your administrator email was updated from ${oldEmail} to ${nextEmail}.`,
        });
      }

      await auditLogger?.record({
        actor: { ...req.user, email: nextEmail },
        action: 'auth.email.change_confirm',
        targetType: 'user',
        targetId: user.id,
        details: { oldEmail, newEmail: nextEmail },
        status: 'success',
      });

      return res.json({
        updated: true,
        user: sanitizeAdminUser({ ...user, email: nextEmail, pendingEmail: '' }),
      });
    } catch (err) {
      return next(err);
    }
  });

  const FORGOT_REQUEST_MESSAGE =
    'If an eligible administrator account exists for that email, a 6-digit verification code has been sent.';
  const MAX_RESET_CODE_ATTEMPTS = 5;

  router.post('/forgot-password/request', forgotRequestRateLimiter, async (req, res, next) => {
    try {
      const email = String(req.body?.email || '')
        .trim()
        .toLowerCase();
      if (!EMAIL_RE.test(email) || email.length > 120) {
        return res.status(400).json({ error: 'Please enter a valid email address.' });
      }

      const user = await findUserByEmail(email);
      if (!user || user.isActive === false) {
        await bcrypt.compare('dummy-timing-check', DUMMY_PASSWORD_HASH);
        await auditLogger?.record({
          actor: { email },
          action: 'auth.password.reset_request',
          targetType: 'auth',
          targetId: email,
          details: { reason: 'not_found_or_inactive' },
          status: 'failure',
        });
        return res.json({ requested: true, expiresInMinutes: 10, message: FORGOT_REQUEST_MESSAGE });
      }

      const code = String(crypto.randomInt(100000, 1000000));
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      await applyUserPatch(user.id, {
        passwordResetCodeHash: hashVerificationCode(code),
        passwordResetExpiresAt: expiresAt,
        passwordResetAttempts: 0,
      });

      if (emailSender) {
        await emailSender({
          to: user.email,
          subject: 'Password reset verification code — Keonjhar Wushu Admin',
          text: `Your Keonjhar Wushu Admin password reset code is ${code}. It expires in 10 minutes and can only be used once. If you did not request this, you can safely ignore this email.`,
          html: `<p>Your Keonjhar Wushu Admin password reset code is:</p><p style="font-size:24px;font-weight:bold;letter-spacing:4px;">${code}</p><p>This code expires in <strong>10 minutes</strong> and can only be used once.</p>`,
        });
      }

      await auditLogger?.record({
        actor: { id: user.id, name: user.name, email: user.email, role: user.role },
        action: 'auth.password.reset_request',
        targetType: 'user',
        targetId: user.id,
        details: { delivery: emailSender ? 'email' : 'unconfigured' },
        status: 'success',
      });

      return res.json({ requested: true, expiresInMinutes: 10, message: FORGOT_REQUEST_MESSAGE });
    } catch (err) {
      return next(err);
    }
  });

  async function runAtomicResetAttempt(userId) {
    if (typeof incrementResetAttempt === 'function') {
      return incrementResetAttempt(userId);
    }
    if (!hasCustomUpdateFields) {
      const updated = await AdminUser.findOneAndUpdate(
        {
          id: userId,
          passwordResetCodeHash: { $ne: '' },
          passwordResetAttempts: { $lt: MAX_RESET_CODE_ATTEMPTS },
        },
        { $inc: { passwordResetAttempts: 1 } },
        { returnDocument: 'after' },
      ).lean();
      if (!updated || Number(updated.passwordResetAttempts || 0) >= MAX_RESET_CODE_ATTEMPTS) {
        await AdminUser.updateOne(
          { id: userId, passwordResetAttempts: { $gte: MAX_RESET_CODE_ATTEMPTS } },
          { $set: { passwordResetCodeHash: '', passwordResetExpiresAt: null, passwordResetAttempts: 0 } },
        );
      }
      return updated;
    }
    return withTestUserLock(userId, async () => {
      const latest = await findUserById(userId);
      const currentAttempts = Number(latest?.passwordResetAttempts || 0);
      if (!latest || !latest.passwordResetCodeHash || currentAttempts >= MAX_RESET_CODE_ATTEMPTS) {
        await applyUserPatch(userId, {
          passwordResetCodeHash: '',
          passwordResetExpiresAt: null,
          passwordResetAttempts: 0,
        });
        return null;
      }
      const nextAttempts = currentAttempts + 1;
      const patch =
        nextAttempts >= MAX_RESET_CODE_ATTEMPTS
          ? { passwordResetCodeHash: '', passwordResetExpiresAt: null, passwordResetAttempts: 0 }
          : { passwordResetAttempts: nextAttempts };
      await applyUserPatch(userId, patch);
      return { ...latest, passwordResetAttempts: nextAttempts };
    });
  }

  async function runAtomicConsumeResetPassword(user, expectedCodeHash, nextHash) {
    if (typeof consumeResetPassword === 'function') {
      return consumeResetPassword({ user, expectedCodeHash, nextHash });
    }
    if (!hasCustomUpdateFields) {
      return AdminUser.findOneAndUpdate(
        {
          id: user.id,
          isActive: { $ne: false },
          passwordResetCodeHash: expectedCodeHash,
          passwordResetExpiresAt: { $gt: new Date() },
          passwordResetAttempts: { $lt: MAX_RESET_CODE_ATTEMPTS },
        },
        {
          $set: {
            passwordHash: nextHash,
            mustChangePassword: false,
            passwordResetCodeHash: '',
            passwordResetExpiresAt: null,
            passwordResetAttempts: 0,
          },
          $inc: { tokenVersion: 1 },
        },
        { returnDocument: 'after' },
      ).lean();
    }
    return withTestUserLock(user.id, async () => {
      const latest = await findUserById(user.id);
      if (
        !latest ||
        latest.isActive === false ||
        !latest.passwordResetCodeHash ||
        latest.passwordResetCodeHash !== expectedCodeHash ||
        !latest.passwordResetExpiresAt ||
        Date.now() > new Date(latest.passwordResetExpiresAt).getTime() ||
        Number(latest.passwordResetAttempts || 0) >= MAX_RESET_CODE_ATTEMPTS
      ) {
        return null;
      }
      await savePassword(latest.id, nextHash, { currentTokenVersion: latest.tokenVersion, invalidateSessions: true });
      return { ...latest, passwordResetCodeHash: '' };
    });
  }

  async function validateResetCode(user, code) {
    if (!user || user.isActive === false || !user.passwordResetCodeHash) {
      return { ok: false, error: 'Invalid or expired verification code.' };
    }
    if (!user.passwordResetExpiresAt || Date.now() > new Date(user.passwordResetExpiresAt).getTime()) {
      await applyUserPatch(user.id, {
        passwordResetCodeHash: '',
        passwordResetExpiresAt: null,
        passwordResetAttempts: 0,
      });
      return { ok: false, error: 'Verification code has expired. Please request a new code.' };
    }
    const attempts = Number(user.passwordResetAttempts || 0);
    if (attempts >= MAX_RESET_CODE_ATTEMPTS) {
      await applyUserPatch(user.id, {
        passwordResetCodeHash: '',
        passwordResetExpiresAt: null,
        passwordResetAttempts: 0,
      });
      return { ok: false, error: 'Too many invalid attempts. Please request a new verification code.' };
    }
    if (!timingSafeMatch(hashVerificationCode(code), user.passwordResetCodeHash)) {
      const updated = await runAtomicResetAttempt(user.id);
      if (!updated || Number(updated.passwordResetAttempts || 0) >= MAX_RESET_CODE_ATTEMPTS) {
        return { ok: false, error: 'Too many invalid attempts. Please request a new verification code.' };
      }
      return { ok: false, error: 'Invalid verification code.' };
    }
    return { ok: true };
  }

  router.post('/forgot-password/verify', forgotVerifyRateLimiter, async (req, res, next) => {
    try {
      const email = String(req.body?.email || '')
        .trim()
        .toLowerCase();
      const code = String(req.body?.code || '').trim();
      if (!EMAIL_RE.test(email) || !/^\d{6}$/.test(code)) {
        return res.status(400).json({ error: 'Valid email and 6-digit verification code are required.' });
      }
      const user = await findUserByEmail(email);
      const check = await validateResetCode(user, code);
      if (!check.ok) {
        await auditLogger?.record({
          actor: user ? { id: user.id, name: user.name, email: user.email, role: user.role } : { email },
          action: 'auth.password.reset_verify',
          targetType: 'user',
          targetId: user?.id || email,
          details: { reason: 'invalid_or_expired_code' },
          status: 'failure',
        });
        return res.status(400).json({ error: check.error });
      }
      return res.json({ verified: true });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/forgot-password/reset', forgotVerifyRateLimiter, async (req, res, next) => {
    try {
      const email = String(req.body?.email || '')
        .trim()
        .toLowerCase();
      const code = String(req.body?.code || '').trim();
      const newPassword = String(req.body?.newPassword || '');
      if (!EMAIL_RE.test(email) || !/^\d{6}$/.test(code) || newPassword.length < 8) {
        return res
          .status(400)
          .json({ error: 'Valid email, 6-digit verification code, and new password (8+ chars) are required.' });
      }

      const user = await findUserByEmail(email);
      const check = await validateResetCode(user, code);
      if (!check.ok) {
        await auditLogger?.record({
          actor: user ? { id: user.id, name: user.name, email: user.email, role: user.role } : { email },
          action: 'auth.password.reset_complete',
          targetType: 'user',
          targetId: user?.id || email,
          details: { reason: 'invalid_or_expired_code' },
          status: 'failure',
        });
        return res.status(400).json({ error: check.error });
      }

      if (await isReusedPassword(newPassword, user.passwordHash)) {
        await auditLogger?.record({
          actor: { id: user.id, name: user.name, email: user.email, role: user.role },
          action: 'auth.password.reset_complete',
          targetType: 'user',
          targetId: user.id,
          details: { reason: 'password_reused' },
          status: 'failure',
        });
        return res.status(400).json({ error: 'New password must be different from your current password.' });
      }

      const nextHash = await bcrypt.hash(newPassword, 10);
      const consumed = await runAtomicConsumeResetPassword(user, user.passwordResetCodeHash, nextHash);
      if (!consumed) {
        await auditLogger?.record({
          actor: { id: user.id, name: user.name, email: user.email, role: user.role },
          action: 'auth.password.reset_complete',
          targetType: 'user',
          targetId: user.id,
          details: { reason: 'invalid_or_expired_code' },
          status: 'failure',
        });
        return res.status(400).json({ error: 'Invalid or expired verification code.' });
      }
      await auditLogger?.record({
        actor: { id: user.id, name: user.name, email: user.email, role: user.role },
        action: 'auth.password.reset_complete',
        targetType: 'user',
        targetId: user.id,
        details: { method: 'email_code' },
        status: 'success',
      });
      return res.json({
        reset: true,
        message: 'Password has been reset. You can now sign in with your new password.',
      });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/platform-recovery', recoveryRateLimiter, async (req, res, next) => {
    try {
      const configuredKey = String(platformRecoveryKey ?? process.env.PLATFORM_RECOVERY_KEY ?? '').trim();
      if (configuredKey.length < 16) {
        return res.status(503).json({ error: 'Platform Admin recovery is not configured on this server.' });
      }

      const email = String(req.body?.email || '')
        .trim()
        .toLowerCase();
      const recoveryKey = String(req.body?.recoveryKey || '').trim();
      const newPassword = String(req.body?.newPassword || '');

      if (!email || !recoveryKey || newPassword.length < 8) {
        return res.status(400).json({ error: 'Email, recovery key, and new password (8+ chars) are required.' });
      }

      const user = await findUserByEmail(email);
      const keyMatches = timingSafeMatch(recoveryKey, configuredKey);
      if (!user || user.role !== 'platform_admin' || !keyMatches) {
        await auditLogger?.record({
          actor: { email },
          action: 'auth.platform_recovery',
          targetType: 'auth',
          targetId: user?.id || email,
          status: 'failure',
        });
        return res.status(401).json({ error: 'Invalid recovery credentials.' });
      }

      if (await isReusedPassword(newPassword, user.passwordHash)) {
        await auditLogger?.record({
          actor: user,
          action: 'auth.platform_recovery',
          targetType: 'auth',
          targetId: user.id,
          details: { reason: 'password_reused' },
          status: 'failure',
        });
        return res.status(400).json({ error: 'New password must be different from your current password.' });
      }

      const nextHash = await bcrypt.hash(newPassword, 10);
      await savePassword(user.id, nextHash, { currentTokenVersion: user.tokenVersion, invalidateSessions: true });
      await auditLogger?.record({
        actor: user,
        action: 'auth.platform_recovery',
        targetType: 'auth',
        targetId: user.id,
        status: 'success',
      });
      return res.json({ recovered: true, message: 'Platform Admin password has been reset. You can now sign in.' });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
