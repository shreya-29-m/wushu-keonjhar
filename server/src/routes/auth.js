import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { createRequireAuth, sanitizeAdminUser, signAuthToken } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import AdminUser from '../models/AdminUser.js';

export function createAuthRouter({
  findUserByEmail = (email) => AdminUser.findOne({ email: email.toLowerCase() }).lean(),
  findUserById = (id) => AdminUser.findOne({ id }).lean(),
  updatePasswordHash = (id, passwordHash) => AdminUser.updateOne({ id }, { $set: { passwordHash } }),
  loginRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Too many login attempts. Please wait 15 minutes.',
  }),
  jwtSecret,
} = {}) {
  const router = Router();
  const requireAuth = createRequireAuth({ findUserById, jwtSecret });

  router.post('/login', loginRateLimiter, async (req, res, next) => {
    try {
      const email = String(req.body?.email || '')
        .trim()
        .toLowerCase();
      const password = String(req.body?.password || '');

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      const user = await findUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
      if (user.isActive === false) {
        return res.status(403).json({ error: 'Account is disabled. Contact Platform Admin.' });
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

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

  return router;
}
