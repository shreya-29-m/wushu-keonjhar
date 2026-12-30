import bcrypt from 'bcryptjs';
import { Router } from 'express';
import {
  canManageTargetAccount,
  canViewTargetAccount,
  requireAnyPermission,
  requirePermission,
  sanitizeAdminUser,
} from '../middleware/auth.js';
import {
  assertNotLastPlatformAdmin,
  canAssignRoleToUser,
  createDefaultUsersRolesStore,
  normalizeRoleRecord,
  resolveUserPermissionsAndRole,
} from '../utils/userRoleHelpers.js';
import { registerAdminRoleRoutes } from './adminRoles.js';

export function createAdminUsersRolesRouter({
  requireAuth,
  userRoleStore = createDefaultUsersRolesStore(),
  auditLogger = null,
} = {}) {
  const router = Router();
  router.use(requireAuth);

  const recordAudit = (req, action, targetType, targetId, details = {}, status = 'success') =>
    auditLogger?.record({ actor: req.user, action, targetType, targetId, details, status });

  router.get('/users', requirePermission('users.view'), async (req, res) => {
    const users = await userRoleStore.listUsers();
    return res.json(users.map(sanitizeAdminUser).filter((u) => canViewTargetAccount(req.user, u)));
  });

  router.get(
    '/users/role-options',
    requireAnyPermission(['users.view', 'users.create', 'users.edit', 'roles.view']),
    async (req, res) => {
      if (typeof userRoleStore.ensureSystemRoles === 'function') await userRoleStore.ensureSystemRoles();
      const roles = await userRoleStore.listRoles();
      const normalized = roles.map((r) => normalizeRoleRecord(r));
      return res.json(normalized.filter((r) => canAssignRoleToUser(req.user, r)));
    },
  );

  router.post('/users', requirePermission('users.create'), async (req, res) => {
    if (req.body?.role === 'platform_admin') {
      return res.status(403).json({ error: 'Platform Admin accounts cannot be created through user management.' });
    }
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '')
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || '');
    const roleId = String(req.body?.roleId || '').trim();
    if (!name || !email || password.length < 8) {
      return res.status(400).json({ error: 'Name, email, and initial password (8+ chars) are required.' });
    }

    const permissions = await resolveUserPermissionsAndRole({
      caller: req.user,
      requestedRoleId: roleId,
      explicitPermissions: req.body?.permissions,
      findRoleById: userRoleStore.findRoleById,
    });

    const existing = await userRoleStore.findUserByEmail(email);
    if (existing) return res.status(409).json({ error: 'An account with this email already exists.' });

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await userRoleStore.createUser({
      id: `admin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      email,
      passwordHash,
      role: 'district_admin',
      roleId,
      permissions,
      isActive: true,
      mustChangePassword: true,
    });
    await recordAudit(req, 'user.create', 'user', created.id, { roleId, permissionCount: permissions.length });
    return res.status(201).json(sanitizeAdminUser(created));
  });

  router.put('/users/:id', requirePermission('users.edit'), async (req, res) => {
    const target = await userRoleStore.findUserById(req.params.id);
    if (!target) return res.status(404).json({ error: 'User not found.' });
    if (req.body?.role === 'platform_admin') {
      return res.status(403).json({ error: 'Platform Admin role cannot be assigned via user management.' });
    }
    if (target.id === req.user.id) {
      return res.status(403).json({ error: 'You cannot edit your own role or permissions.' });
    }
    await assertNotLastPlatformAdmin(target, userRoleStore.listUsers);
    if (!canManageTargetAccount(req.user, target)) {
      return res.status(403).json({ error: 'Permission denied: cannot modify Platform Admin or higher accounts.' });
    }

    const patch = {};
    if (req.body?.name !== undefined) {
      const cleanName = String(req.body.name || '').trim();
      if (!cleanName) return res.status(400).json({ error: 'Name is required.' });
      patch.name = cleanName;
    }
    if (req.body?.email !== undefined) {
      const nextEmail = String(req.body.email).trim().toLowerCase();
      if (!nextEmail) return res.status(400).json({ error: 'Email is required.' });
      if (nextEmail !== target.email) {
        const emailOwner = await userRoleStore.findUserByEmail(nextEmail);
        if (emailOwner && emailOwner.id !== target.id) {
          return res.status(409).json({ error: 'An account with this email already exists.' });
        }
      }
      patch.email = nextEmail;
    }

    if (req.body?.roleId !== undefined || req.body?.permissions !== undefined) {
      const requestedRoleId =
        req.body?.roleId !== undefined ? String(req.body.roleId || '').trim() : target.roleId || '';
      if (req.body?.roleId !== undefined) patch.roleId = requestedRoleId;
      patch.permissions = await resolveUserPermissionsAndRole({
        caller: req.user,
        requestedRoleId,
        explicitPermissions: req.body?.permissions,
        findRoleById: userRoleStore.findRoleById,
        fallbackPermissions: target.permissions || [],
      });
    }

    const updated = await userRoleStore.updateUser(target.id, patch);
    await recordAudit(req, 'user.update', 'user', target.id, {
      roleId: patch.roleId ?? target.roleId,
      permissionsUpdated: Boolean(patch.permissions),
    });
    return res.json(sanitizeAdminUser(updated));
  });

  router.patch('/users/:id/visibility', requirePermission('users.hide'), async (req, res) => {
    const target = await userRoleStore.findUserById(req.params.id);
    if (!target) return res.status(404).json({ error: 'User not found.' });
    if (target.id === req.user.id) return res.status(403).json({ error: 'You cannot disable your own account.' });
    await assertNotLastPlatformAdmin(target, userRoleStore.listUsers);
    if (!canManageTargetAccount(req.user, target)) {
      return res.status(403).json({ error: 'Permission denied: cannot disable Platform Admin or higher accounts.' });
    }
    const nextActive = req.body?.isActive !== undefined ? Boolean(req.body.isActive) : target.isActive === false;
    const updated = await userRoleStore.updateUser(target.id, { isActive: nextActive });
    await recordAudit(req, 'user.visibility', 'user', target.id, { isActive: nextActive });
    return res.json(sanitizeAdminUser(updated));
  });

  router.post('/users/:id/reset-password', requirePermission('users.edit'), async (req, res) => {
    const target = await userRoleStore.findUserById(req.params.id);
    if (!target) return res.status(404).json({ error: 'User not found.' });
    if (target.id === req.user.id) {
      return res.status(403).json({ error: 'Use Change Password in your account header for your own password.' });
    }
    await assertNotLastPlatformAdmin(target, userRoleStore.listUsers);
    if (!canManageTargetAccount(req.user, target)) {
      return res
        .status(403)
        .json({ error: 'Permission denied: cannot reset password for Platform Admin or higher accounts.' });
    }
    const newPassword = String(req.body?.newPassword || '');
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New temporary password must be at least 8 characters.' });
    }
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await userRoleStore.updateUser(target.id, {
      passwordHash,
      mustChangePassword: true,
      tokenVersion: Number(target.tokenVersion || 0) + 1,
    });
    await recordAudit(req, 'auth.password.reset', 'user', target.id, { mustChangePassword: true });
    return res.json({ reset: true, id: target.id });
  });

  router.delete('/users/:id', requirePermission('users.delete'), async (req, res) => {
    const target = await userRoleStore.findUserById(req.params.id);
    if (!target) return res.status(404).json({ error: 'User not found.' });
    if (target.id === req.user.id) return res.status(403).json({ error: 'You cannot delete your own account.' });
    await assertNotLastPlatformAdmin(target, userRoleStore.listUsers);
    if (!canManageTargetAccount(req.user, target)) {
      return res.status(403).json({ error: 'Permission denied: cannot delete Platform Admin or higher accounts.' });
    }
    await userRoleStore.deleteUser(target.id);
    await recordAudit(req, 'user.delete', 'user', target.id, { email: target.email });
    return res.json({ deleted: true, id: target.id });
  });

  registerAdminRoleRoutes(router, { userRoleStore, recordAudit });

  return router;
}
