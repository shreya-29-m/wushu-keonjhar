import jwt from 'jsonwebtoken';
import AdminUser from '../models/AdminUser.js';

export const ASSIGNABLE_PERMISSION_CODES = new Set([
  'branding.view',
  'branding.edit',
  'navbar.view',
  'navbar.edit',
  'hero.view',
  'hero.edit',
  'athletes.view',
  'athletes.edit',
  'about.view',
  'about.edit',
  'contact.view',
  'contact.edit',
  'footer.view',
  'footer.edit',
  'news.view',
  'news.create',
  'news.edit',
  'news.hide',
  'news.delete',
  'events.view',
  'events.create',
  'events.edit',
  'events.hide',
  'events.delete',
  'dojos.view',
  'dojos.create',
  'dojos.edit',
  'dojos.hide',
  'dojos.delete',
  'gallery.view',
  'gallery.create',
  'gallery.edit',
  'gallery.hide',
  'gallery.delete',
  'photos.view',
  'photos.create',
  'photos.edit',
  'photos.hide',
  'photos.delete',
  'videos.view',
  'videos.create',
  'videos.edit',
  'videos.hide',
  'videos.delete',
  'achievements.view',
  'achievements.create',
  'achievements.edit',
  'achievements.hide',
  'achievements.delete',
  'members.view',
  'members.create',
  'members.edit',
  'members.hide',
  'members.delete',
  'sponsors.view',
  'sponsors.create',
  'sponsors.edit',
  'sponsors.hide',
  'sponsors.delete',
  'faqs.view',
  'faqs.create',
  'faqs.edit',
  'faqs.hide',
  'faqs.delete',
  'testimonials.view',
  'testimonials.create',
  'testimonials.edit',
  'testimonials.hide',
  'testimonials.delete',
  'messages.view',
  'messages.delete',
  'users.view',
  'users.create',
  'users.edit',
  'users.hide',
  'users.delete',
  'roles.view',
  'roles.create',
  'roles.edit',
  'roles.delete',
  'audit.view',
]);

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
    roleId: user.roleId || '',
    permissions: Array.isArray(user.permissions) ? user.permissions : [],
    isActive: user.isActive !== false,
    mustChangePassword: Boolean(user.mustChangePassword),
    pendingEmail: user.pendingEmail || '',
  };
}

export const ASSOCIATION_ADMIN_ROLE_ID = 'role-association-admin';

export function getAdminHierarchyTier(user) {
  if (!user) return 0;
  if (user.role === 'platform_admin') return 3;
  if (user.roleId === ASSOCIATION_ADMIN_ROLE_ID) return 2;
  return 1;
}

export function callerHasAllPermissions(caller, requestedPermissions = []) {
  if (!caller) return false;
  if (caller.role === 'platform_admin') return true;
  const held = new Set(Array.isArray(caller.permissions) ? caller.permissions : []);
  return requestedPermissions.every((perm) => held.has(perm));
}

export function isDelegatablePermission(caller, permissionCode) {
  if (!caller || !permissionCode) return false;
  if (caller.role === 'platform_admin') return true;
  if (
    permissionCode.startsWith('users.') ||
    permissionCode.startsWith('roles.') ||
    permissionCode.startsWith('audit.')
  ) {
    return false;
  }
  return Array.isArray(caller.permissions) && caller.permissions.includes(permissionCode);
}

export function callerCanDelegatePermissions(caller, requestedPermissions = []) {
  if (!caller) return false;
  if (caller.role === 'platform_admin') return true;
  return requestedPermissions.every((perm) => isDelegatablePermission(caller, perm));
}

export function canManageTargetAccount(caller, targetUser) {
  if (!caller || !targetUser) return false;
  if (targetUser.role === 'platform_admin') return false;
  if (caller.role === 'platform_admin') return true;
  if (caller.id === targetUser.id) return false;
  if (getAdminHierarchyTier(targetUser) >= 2) return false;
  const targetPerms = Array.isArray(targetUser.permissions) ? targetUser.permissions : [];
  return callerHasAllPermissions(caller, targetPerms);
}

export function canViewTargetAccount(caller, targetUser) {
  if (!caller || !targetUser) return false;
  if (caller.role === 'platform_admin') return true;
  return canManageTargetAccount(caller, targetUser);
}

export function requireAnyPermission(permissionCodes = []) {
  return function anyPermissionGuard(req, res, next) {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (req.user.role === 'platform_admin') {
      return next();
    }
    const held = Array.isArray(req.user.permissions) ? req.user.permissions : [];
    if (permissionCodes.some((code) => held.includes(code))) {
      return next();
    }
    return res.status(403).json({ error: `Permission denied: requires one of ${permissionCodes.join(', ')}.` });
  };
}

export function signAuthToken(user, { jwtSecret, expiresIn } = {}) {
  const secret = getJwtSecret(jwtSecret);
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      permissions: Array.isArray(user.permissions) ? user.permissions : [],
      tokenVersion: Number(user.tokenVersion || 0),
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
      if (Number(payload.tokenVersion || 0) !== Number(user.tokenVersion || 0)) {
        return res.status(401).json({ error: 'Session invalidated. Please sign in again.' });
      }
      req.user = sanitizeAdminUser(user);
      const isAuthBootstrapPath =
        req.baseUrl === '/api/auth' &&
        (req.path === '/me' || req.path === '/change-password' || req.path === '/logout');
      if (req.user.mustChangePassword && !isAuthBootstrapPath) {
        return res.status(403).json({
          error: 'Password change required before accessing admin resources.',
          code: 'PASSWORD_CHANGE_REQUIRED',
        });
      }
      return next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired authentication token.' });
    }
  };
}

export function hasPermission(user, permissionCode) {
  if (!user) return false;
  if (user.role === 'platform_admin') return true;
  return Array.isArray(user.permissions) && user.permissions.includes(permissionCode);
}

export function requirePermission(permissionCode) {
  return function permissionGuard(req, res, next) {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (hasPermission(req.user, permissionCode)) {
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
