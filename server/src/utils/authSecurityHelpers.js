import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { createFailedAttemptTracker } from '../middleware/rateLimit.js';
import AdminUser from '../models/AdminUser.js';

export const DUMMY_PASSWORD_HASH = bcrypt.hashSync('kdwa-timing-guard-placeholder', 10);
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MAX_VERIFICATION_ATTEMPTS = 5;

export function timingSafeMatch(provided, expected) {
  const a = Buffer.from(String(provided || ''), 'utf8');
  const b = Buffer.from(String(expected || ''), 'utf8');
  if (a.length !== b.length || a.length === 0) {
    crypto.timingSafeEqual(Buffer.alloc(32), Buffer.alloc(32));
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function hashVerificationCode(code) {
  return crypto
    .createHash('sha256')
    .update(String(code || '').trim())
    .digest('hex');
}

export async function isReusedPassword(newPassword, passwordHash) {
  if (!passwordHash || !newPassword) return false;
  return bcrypt.compare(newPassword, passwordHash);
}

export function getNormalizedLoginEmailKey(req) {
  const email = String(req.body?.email || '')
    .trim()
    .toLowerCase();
  if (!email || email.length > 120 || !EMAIL_RE.test(email)) return '';
  return `email:${email}`;
}

export function createLoginRateControls(loginRateLimiter) {
  const ipFailedTracker = createFailedAttemptTracker({
    windowMs: 15 * 60 * 1000,
    max: 30,
    message: 'Too many login attempts. Please wait 15 minutes.',
  });
  const emailFailedTracker = createFailedAttemptTracker({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Too many login attempts. Please wait 15 minutes.',
    keyFn: getNormalizedLoginEmailKey,
  });
  const loginGate =
    loginRateLimiter ||
    ((req, res, next) => ipFailedTracker.middleware(req, res, () => emailFailedTracker.middleware(req, res, next)));
  return {
    loginGate,
    recordLoginFailure(req) {
      ipFailedTracker.recordFailure(req);
      emailFailedTracker.recordFailure(req);
    },
    resetLoginEmail(req) {
      emailFailedTracker.reset(req);
    },
  };
}

export function createTestUserLockHelper() {
  const locks = new Map();
  return function withTestUserLock(userId, fn) {
    const prev = locks.get(userId) || Promise.resolve();
    const next = prev.then(fn, fn);
    locks.set(
      userId,
      next.finally(() => {
        if (locks.get(userId) === next) locks.delete(userId);
      }),
    );
    return next;
  };
}

export function createAtomicCodeControls({
  hasCustomUpdateFields,
  withTestUserLock,
  findUserById,
  applyUserPatch,
  savePassword,
  incrementResetAttempt,
  consumeResetPassword,
  incrementEmailChangeAttempt,
  consumeEmailChangeCode,
}) {
  async function runAtomicAttempt({ userId, customFn, codeHashField, expiresField, attemptsField, clearExtra = {} }) {
    if (typeof customFn === 'function') {
      return customFn(userId);
    }
    const clearPatch = {
      ...clearExtra,
      [codeHashField]: '',
      [expiresField]: null,
      [attemptsField]: 0,
    };

    if (!hasCustomUpdateFields) {
      const updated = await AdminUser.findOneAndUpdate(
        {
          id: userId,
          [codeHashField]: { $ne: '' },
          [attemptsField]: { $lt: MAX_VERIFICATION_ATTEMPTS },
        },
        { $inc: { [attemptsField]: 1 } },
        { returnDocument: 'after' },
      ).lean();
      if (!updated || Number(updated[attemptsField] || 0) >= MAX_VERIFICATION_ATTEMPTS) {
        await AdminUser.updateOne(
          { id: userId, [attemptsField]: { $gte: MAX_VERIFICATION_ATTEMPTS } },
          { $set: clearPatch },
        );
      }
      return updated;
    }

    return withTestUserLock(userId, async () => {
      const latest = await findUserById(userId);
      const currentAttempts = Number(latest?.[attemptsField] || 0);
      if (!latest || !latest[codeHashField] || currentAttempts >= MAX_VERIFICATION_ATTEMPTS) {
        await applyUserPatch(userId, clearPatch);
        return null;
      }
      const nextAttempts = currentAttempts + 1;
      const patch = nextAttempts >= MAX_VERIFICATION_ATTEMPTS ? clearPatch : { [attemptsField]: nextAttempts };
      await applyUserPatch(userId, patch);
      return { ...latest, [attemptsField]: nextAttempts };
    });
  }

  function runAtomicResetAttempt(userId) {
    return runAtomicAttempt({
      userId,
      customFn: incrementResetAttempt,
      codeHashField: 'passwordResetCodeHash',
      expiresField: 'passwordResetExpiresAt',
      attemptsField: 'passwordResetAttempts',
    });
  }

  function runAtomicEmailChangeAttempt(userId) {
    return runAtomicAttempt({
      userId,
      customFn: incrementEmailChangeAttempt,
      codeHashField: 'emailChangeCodeHash',
      expiresField: 'emailChangeExpiresAt',
      attemptsField: 'emailChangeAttempts',
      clearExtra: { pendingEmail: '' },
    });
  }

  async function clearStaleCodeIfMatching({
    userId,
    codeHashField,
    expectedCodeHash,
    expiresField,
    attemptsField,
    clearExtra = {},
  }) {
    if (!expectedCodeHash) return;
    const clearPatch = {
      ...clearExtra,
      [codeHashField]: '',
      [expiresField]: null,
      [attemptsField]: 0,
    };
    if (!hasCustomUpdateFields) {
      await AdminUser.updateOne({ id: userId, [codeHashField]: expectedCodeHash }, { $set: clearPatch });
      return;
    }
    await withTestUserLock(userId, async () => {
      const latest = await findUserById(userId);
      if (latest?.[codeHashField] === expectedCodeHash) {
        await applyUserPatch(userId, clearPatch);
      }
    });
  }

  function clearStaleResetCode(userId, expectedCodeHash) {
    return clearStaleCodeIfMatching({
      userId,
      codeHashField: 'passwordResetCodeHash',
      expectedCodeHash,
      expiresField: 'passwordResetExpiresAt',
      attemptsField: 'passwordResetAttempts',
    });
  }

  function clearStaleEmailChangeCode(userId, expectedCodeHash) {
    return clearStaleCodeIfMatching({
      userId,
      codeHashField: 'emailChangeCodeHash',
      expectedCodeHash,
      expiresField: 'emailChangeExpiresAt',
      attemptsField: 'emailChangeAttempts',
      clearExtra: { pendingEmail: '' },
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
          passwordResetAttempts: { $lt: MAX_VERIFICATION_ATTEMPTS },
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
        Number(latest.passwordResetAttempts || 0) >= MAX_VERIFICATION_ATTEMPTS
      ) {
        return null;
      }
      await savePassword(latest.id, nextHash, { currentTokenVersion: latest.tokenVersion, invalidateSessions: true });
      return { ...latest, passwordResetCodeHash: '' };
    });
  }

  async function runAtomicConsumeEmailChange(user, expectedCodeHash, nextEmail) {
    if (typeof consumeEmailChangeCode === 'function') {
      return consumeEmailChangeCode({ user, expectedCodeHash, nextEmail });
    }
    if (!hasCustomUpdateFields) {
      return AdminUser.findOneAndUpdate(
        {
          id: user.id,
          pendingEmail: nextEmail,
          emailChangeCodeHash: expectedCodeHash,
          emailChangeExpiresAt: { $gt: new Date() },
          emailChangeAttempts: { $lt: MAX_VERIFICATION_ATTEMPTS },
        },
        {
          $set: {
            email: nextEmail,
            pendingEmail: '',
            emailChangeCodeHash: '',
            emailChangeExpiresAt: null,
            emailChangeAttempts: 0,
          },
        },
        { returnDocument: 'after' },
      ).lean();
    }
    return withTestUserLock(user.id, async () => {
      const latest = await findUserById(user.id);
      if (
        !latest ||
        latest.pendingEmail !== nextEmail ||
        !latest.emailChangeCodeHash ||
        latest.emailChangeCodeHash !== expectedCodeHash ||
        !latest.emailChangeExpiresAt ||
        Date.now() > new Date(latest.emailChangeExpiresAt).getTime() ||
        Number(latest.emailChangeAttempts || 0) >= MAX_VERIFICATION_ATTEMPTS
      ) {
        return null;
      }
      await applyUserPatch(latest.id, {
        email: nextEmail,
        pendingEmail: '',
        emailChangeCodeHash: '',
        emailChangeExpiresAt: null,
        emailChangeAttempts: 0,
      });
      return { ...latest, email: nextEmail, pendingEmail: '', emailChangeCodeHash: '' };
    });
  }

  return {
    runAtomicResetAttempt,
    runAtomicEmailChangeAttempt,
    runAtomicConsumeResetPassword,
    runAtomicConsumeEmailChange,
    clearStaleResetCode,
    clearStaleEmailChangeCode,
  };
}
