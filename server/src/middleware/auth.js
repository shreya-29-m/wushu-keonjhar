import jwt from 'jsonwebtoken';
import AdminUser from '../models/AdminUser.js';

export function getJwtSecret(overrideSecret) {
  const secret = overrideSecret ?? process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return secret;
}

export function sanitizeAdminUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    permissions: Array.isArray(user.permissions) ? user.permissions : [],
    isActive: user.isActive !== false,
  };
}

export function signAuthToken(user, { jwtSecret, expiresIn } = {}) {
  const secret = getJwtSecret(jwtSecret);
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      permissions: Array.isArray(user.permissions) ? user.permissions : [],
    },
    secret,
    { expiresIn: expiresIn || process.env.JWT_EXPIRES_IN || '8h' },
  );
}

export function createRequireAuth({ findUserById = (id) => AdminUser.findOne({ id }).lean(), jwtSecret } = {}) {
  return async function requireAuth(req, res, next) {
    const authHeader = req.headers?.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    try {
      const secret = getJwtSecret(jwtSecret);
      const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
      const user = await findUserById(payload.sub);
      if (!user || user.isActive === false) {
        return res.status(401).json({ error: 'Account inactive or invalid.' });
      }
      req.user = sanitizeAdminUser(user);
      return next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired authentication token.' });
    }
  };
}

export function requirePermission(permissionCode) {
  return function permissionGuard(req, res, next) {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (req.user.role === 'platform_admin') {
      return next();
    }
    if (Array.isArray(req.user.permissions) && req.user.permissions.includes(permissionCode)) {
      return next();
    }
    return res.status(403).json({ error: `Permission denied: requires ${permissionCode}.` });
  };
}

export function requirePlatformAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (req.user.role !== 'platform_admin') {
    return res.status(403).json({ error: 'Platform Admin access required.' });
  }
  return next();
}
