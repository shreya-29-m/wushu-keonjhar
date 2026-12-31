import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { createRequireAuth, sanitizeAdminUser, signAuthToken } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import AdminUser from '../models/AdminUser.js';
import { isResendConfigured, sendResendEmail } from '../services/emailService.js';
import {
  DUMMY_PASSWORD_HASH,
  EMAIL_RE,
  MAX_VERIFICATION_ATTEMPTS,
  createAtomicCodeControls,
  createLoginRateControls,
  createTestUserLockHelper,
  hashVerificationCode,
  isReusedPassword,
  timingSafeMatch,
} from '../utils/authSecurityHelpers.js';
import { registerAuthRecoveryRoutes } from './authRecovery.js';

export function createAuthRouter({
  findUserByEmail = (email) => AdminUser.findOne({ email: email.toLowerCase() }).lean(),
  findUserById = (id) => AdminUser.findOne({ id }).lean(),
  updatePasswordHash,
  updateUserFields,
  incrementResetAttempt,
  consumeResetPassword,
  incrementEmailChangeAttempt,
  consumeEmailChangeCode,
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

  const { loginGate, recordLoginFailure, resetLoginEmail } = createLoginRateControls(loginRateLimiter);

  const hasCustomUpdateFields = typeof updateUserFields === 'function';
  const applyUserPatch = hasCustomUpdateFields
    ? updateUserFields
    : (id, patch) => AdminUser.updateOne({ id }, { $set: patch });
  const withTestUserLock = hasCustomUpdateFields ? createTestUserLockHelper() : null;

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

  const {
    runAtomicResetAttempt,
    runAtomicEmailChangeAttempt,
    runAtomicConsumeResetPassword,
    runAtomicConsumeEmailChange,
    clearStaleResetCode,
    clearStaleEmailChangeCode,
  } = createAtomicCodeControls({
    hasCustomUpdateFields,
    withTestUserLock,
    findUserById,
    applyUserPatch,
    savePassword,
    incrementResetAttempt,
    consumeResetPassword,
    incrementEmailChangeAttempt,
    consumeEmailChangeCode,
  });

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
        recordLoginFailure(req);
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
        recordLoginFailure(req);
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

      resetLoginEmail(req);
      const token = signAuthToken(user, { jwtSecret });
      await auditLogger?.record({
        actor: user,
        action: 'auth.login.success',
        targetType: 'auth',
        targetId: user.id,
        details: { mustChangePassword: Boolean(user.mustChangePassword) },
        status: 'success',
      });
      return res.json({ token, user: sanitizeAdminUser(user) });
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
      if (!user) return res.status(404).json({ error: 'Account not found.' });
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
        return res.status(400).json({ error: 'Current password and valid new email are required.' });
      }
      const user = await findUserById(req.user.id);
      if (!user) return res.status(404).json({ error: 'Account not found.' });
      const matches = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!matches) return res.status(401).json({ error: 'Current password is incorrect.' });
      if (newEmail === user.email) {
        return res.status(400).json({ error: 'New email must differ from your current email.' });
      }
      const existingOwner = await findUserByEmail(newEmail);
      if (existingOwner && existingOwner.id !== user.id) {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }

      if (!emailSender) {
        return res.status(503).json({
          error:
            'Email verification service is not configured on this server. Set RESEND_API_KEY and RESEND_FROM_EMAIL.',
        });
      }

      const code = String(crypto.randomInt(100000, 1000000));
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
      await applyUserPatch(user.id, {
        pendingEmail: newEmail,
        emailChangeCodeHash: hashVerificationCode(code),
        emailChangeExpiresAt: expiresAt,
        emailChangeAttempts: 0,
      });

      await emailSender({
        to: newEmail,
        subject: 'Confirm your email change — Keonjhar Wushu Admin',
        text: `Your email verification code is ${code}. It expires in 15 minutes.`,
      });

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
        deliveryMode: 'email',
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
        await clearStaleEmailChangeCode(user.id, user.emailChangeCodeHash);
        return res.status(400).json({ error: 'Verification code has expired. Please request a new code.' });
      }
      if (Number(user.emailChangeAttempts || 0) >= MAX_VERIFICATION_ATTEMPTS) {
        await clearStaleEmailChangeCode(user.id, user.emailChangeCodeHash);
        return res.status(400).json({ error: 'Too many invalid attempts. Please request a new verification code.' });
      }
      if (!timingSafeMatch(hashVerificationCode(code), user.emailChangeCodeHash)) {
        const updated = await runAtomicEmailChangeAttempt(user.id);
        const locked = !updated || Number(updated.emailChangeAttempts || 0) >= MAX_VERIFICATION_ATTEMPTS;
        await auditLogger?.record({
          actor: req.user,
          action: 'auth.email.change_confirm',
          targetType: 'user',
          targetId: user.id,
          details: { reason: locked ? 'too_many_attempts' : 'invalid_code' },
          status: 'failure',
        });
        return res.status(400).json({
          error: locked
            ? 'Too many invalid attempts. Please request a new verification code.'
            : 'Invalid verification code.',
        });
      }
      const existingOwner = await findUserByEmail(user.pendingEmail);
      if (existingOwner && existingOwner.id !== user.id) {
        return res.status(409).json({ error: 'This email address is already registered to another account.' });
      }

      const oldEmail = user.email;
      const nextEmail = user.pendingEmail;
      const consumed = await runAtomicConsumeEmailChange(user, user.emailChangeCodeHash, nextEmail);
      if (!consumed) {
        return res.status(400).json({ error: 'No pending email change request found.' });
      }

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

  registerAuthRecoveryRoutes(router, {
    findUserByEmail,
    applyUserPatch,
    savePassword,
    emailSender,
    auditLogger,
    recoveryRateLimiter,
    forgotRequestRateLimiter,
    forgotVerifyRateLimiter,
    platformRecoveryKey,
    runAtomicResetAttempt,
    runAtomicConsumeResetPassword,
    clearStaleResetCode,
  });

  return router;
}
