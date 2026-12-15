import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { createRequireAuth, sanitizeAdminUser, signAuthToken } from '../middleware/auth.js';
import { createFailedAttemptTracker, createRateLimiter } from '../middleware/rateLimit.js';
import AdminUser from '../models/AdminUser.js';

const DUMMY_PASSWORD_HASH = bcrypt.hashSync('kdwa-timing-guard-placeholder', 10);

function timingSafeMatch(provided, expected) {
  const a = Buffer.from(String(provided || ''), 'utf8');
  const b = Buffer.from(String(expected || ''), 'utf8');
  if (a.length !== b.length || a.length === 0) {
    crypto.timingSafeEqual(Buffer.alloc(32), Buffer.alloc(32));
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function createAuthRouter({
  findUserByEmail = (email) => AdminUser.findOne({ email: email.toLowerCase() }).lean(),
  findUserById = (id) => AdminUser.findOne({ id }).lean(),
  updatePasswordHash = (id, passwordHash) => AdminUser.updateOne({ id }, { $set: { passwordHash } }),
  loginRateLimiter,
  recoveryRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: 'Too many recovery attempts. Please wait 15 minutes.',
  }),
  platformRecoveryKey,
  jwtSecret,
} = {}) {
  const router = Router();
  const requireAuth = createRequireAuth({ findUserById, jwtSecret });
  const failedTracker = createFailedAttemptTracker({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Too many login attempts. Please wait 15 minutes.',
  });
  const loginGate = loginRateLimiter || failedTracker.middleware;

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
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      if (user.isActive === false) {
        failedTracker.recordFailure(req);
        return res.status(403).json({ error: 'Account is disabled. Contact Platform Admin.' });
      }

      failedTracker.reset(req);
      const token = signAuthToken(user, { jwtSecret });
      return res.json({
        token,
        user: sanitizeAdminUser(user),
      });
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
        return res.status(401).json({ error: 'Current password is incorrect.' });
      }

      const nextHash = await bcrypt.hash(newPassword, 10);
      await updatePasswordHash(user.id, nextHash);
      return res.json({ updated: true });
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
        return res.status(401).json({ error: 'Invalid recovery credentials.' });
      }

      const nextHash = await bcrypt.hash(newPassword, 10);
      await updatePasswordHash(user.id, nextHash);
      return res.json({ recovered: true, message: 'Platform Admin password has been reset. You can now sign in.' });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
