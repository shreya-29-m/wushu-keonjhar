import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { getEnvConfig } from '../config/env.js';
import {
  DUMMY_PASSWORD_HASH,
  EMAIL_RE,
  MAX_VERIFICATION_ATTEMPTS,
  hashVerificationCode,
  isReusedPassword,
  timingSafeMatch,
} from '../utils/authSecurityHelpers.js';

const FORGOT_REQUEST_MESSAGE =
  'If an eligible administrator account exists for that email, a 6-digit verification code has been sent.';

export function registerAuthRecoveryRoutes(
  router,
  {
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
  },
) {
  async function validateResetCode(user, code) {
    if (!user || user.isActive === false || !user.passwordResetCodeHash) {
      return { ok: false, error: 'Invalid or expired verification code.' };
    }
    if (!user.passwordResetExpiresAt || Date.now() > new Date(user.passwordResetExpiresAt).getTime()) {
      await clearStaleResetCode(user.id, user.passwordResetCodeHash);
      return { ok: false, error: 'Verification code has expired. Please request a new code.' };
    }
    const attempts = Number(user.passwordResetAttempts || 0);
    if (attempts >= MAX_VERIFICATION_ATTEMPTS) {
      await clearStaleResetCode(user.id, user.passwordResetCodeHash);
      return { ok: false, error: 'Too many invalid attempts. Please request a new verification code.' };
    }
    if (!timingSafeMatch(hashVerificationCode(code), user.passwordResetCodeHash)) {
      const updated = await runAtomicResetAttempt(user.id);
      if (!updated || Number(updated.passwordResetAttempts || 0) >= MAX_VERIFICATION_ATTEMPTS) {
        return { ok: false, error: 'Too many invalid attempts. Please request a new verification code.' };
      }
      return { ok: false, error: 'Invalid verification code.' };
    }
    return { ok: true };
  }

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
      const configuredKey = String(platformRecoveryKey ?? getEnvConfig().platformRecoveryKey).trim();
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
}
