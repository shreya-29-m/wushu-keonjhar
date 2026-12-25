import bcrypt from 'bcryptjs';
import { Router } from 'express';
import {
  callerCanDelegatePermissions,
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
  isHigherSystemRole,
  isProtectedSystemRole,
  isReservedRoleName,
  normalizeRoleRecord,
  resolveUserPermissionsAndRole,
  validatePermissionList,
} from '../utils/userRoleHelpers.js';

function handleRouteError(err, res, next) {
  if (err?.statusCode) return res.status(err.statusCode).json({ error: err.message });
  if (err?.name === 'ValidationError') return res.status(400).json({ error: err.message });
  return next(err);
}

export function createAdminUsersRolesRouter({
  requireAuth,
  userRoleStore = createDefaultUsersRolesStore(),
  auditLogger = null,
} = {}) {
  const router = Router();
  router.use(requireAuth);

  const recordAudit = (req, action, targetType, targetId, details = {}, status = 'success') =>
    auditLogger?.record({ actor: req.user, action, targetType, targetId, details, status });

  router.get('/users', requirePermission('users.view'), async (req, res, next) => {
    try {
      const users = await userRoleStore.listUsers();
      return res.json(users.map(sanitizeAdminUser).filter((u) => canViewTargetAccount(req.user, u)));
    } catch (err) {
      return next(err);
    }
  });

  router.get(
    '/users/role-options',
    requireAnyPermission(['users.view', 'users.create', 'users.edit', 'roles.view']),
    async (req, res, next) => {
      try {
        if (typeof userRoleStore.ensureSystemRoles === 'function') await userRoleStore.ensureSystemRoles();
        const roles = await userRoleStore.listRoles();
        const normalized = roles.map((r) => normalizeRoleRecord(r));
        return res.json(normalized.filter((r) => canAssignRoleToUser(req.user, r)));
      } catch (err) {
        return next(err);
      }
    },
  );

  router.post('/users', requirePermission('users.create'), async (req, res, next) => {
    try {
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
    } catch (err) {
      return handleRouteError(err, res, next);
    }
  });

  router.put('/users/:id', requirePermission('users.edit'), async (req, res, next) => {
    try {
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
    } catch (err) {
      return handleRouteError(err, res, next);
    }
  });

  router.patch('/users/:id/visibility', requirePermission('users.hide'), async (req, res, next) => {
    try {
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
    } catch (err) {
      return handleRouteError(err, res, next);
    }
  });

  router.post('/users/:id/reset-password', requirePermission('users.edit'), async (req, res, next) => {
    try {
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
    } catch (err) {
      return handleRouteError(err, res, next);
    }
  });

  router.delete('/users/:id', requirePermission('users.delete'), async (req, res, next) => {
    try {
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
    } catch (err) {
      return handleRouteError(err, res, next);
    }
  });

  router.get('/roles', requirePermission('roles.view'), async (req, res, next) => {
    try {
      if (typeof userRoleStore.ensureSystemRoles === 'function') await userRoleStore.ensureSystemRoles();
      const roles = await userRoleStore.listRoles();
      const visibleRoles =
        req.user.role === 'platform_admin'
          ? roles
          : roles.filter((r) => !isHigherSystemRole(r) && callerCanDelegatePermissions(req.user, r.permissions || []));
      const enriched = await Promise.all(
        visibleRoles.map(async (role) => {
          const count =
            typeof userRoleStore.countUsersWithRoleId === 'function'
              ? await userRoleStore.countUsersWithRoleId(role.id)
              : 0;
          return normalizeRoleRecord(role, count);
        }),
      );
      return res.json(enriched);
    } catch (err) {
      return next(err);
    }
  });

  router.post('/roles', requirePermission('roles.create'), async (req, res, next) => {
    try {
      const name = String(req.body?.name || '').trim();
      if (!name) return res.status(400).json({ error: 'Role name is required.' });
      if (isReservedRoleName(name)) {
        return res.status(403).json({ error: 'Cannot create a role using a reserved system role name.' });
      }
      const existingRoles = await userRoleStore.listRoles();
      if (existingRoles.some((r) => r.name.trim().toLowerCase() === name.toLowerCase())) {
        return res.status(409).json({ error: 'A role with this name already exists.' });
      }
      const validated = validatePermissionList(req.body?.permissions || []);
      if (validated.error) return res.status(400).json({ error: validated.error });
      if (!callerCanDelegatePermissions(req.user, validated.permissions)) {
        return res
          .status(403)
          .json({ error: 'Permission denied: cannot assign permissions outside your delegation boundary.' });
      }
      const created = await userRoleStore.createRole({
        id: `role-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        description: String(req.body?.description || '').trim(),
        isSystem: false,
        roleType: 'custom',
        hierarchyLevel: 'custom',
        permissions: validated.permissions,
      });
      await recordAudit(req, 'role.create', 'role', created.id, {
        name,
        permissionCount: validated.permissions.length,
      });
      return res.status(201).json(normalizeRoleRecord(created, 0));
    } catch (err) {
      return handleRouteError(err, res, next);
    }
  });

  router.put('/roles/:id', requirePermission('roles.edit'), async (req, res, next) => {
    try {
      const existing = await userRoleStore.findRoleById(req.params.id);
      if (!existing) return res.status(404).json({ error: 'Role not found.' });
      const isSystem = isProtectedSystemRole(existing);
      if (isSystem && req.user.role !== 'platform_admin') {
        return res.status(403).json({ error: 'Only Platform Admin can modify a predefined system role.' });
      }
      if (!callerCanDelegatePermissions(req.user, existing.permissions || [])) {
        return res
          .status(403)
          .json({ error: 'Permission denied: cannot edit a role outside your delegation boundary.' });
      }

      const nextName = !isSystem && req.body?.name !== undefined ? String(req.body.name || '').trim() : existing.name;
      if (!nextName) return res.status(400).json({ error: 'Role name is required.' });
      if (!isSystem && isReservedRoleName(nextName)) {
        return res.status(403).json({ error: 'Cannot rename a custom role to a reserved system role name.' });
      }
      if (nextName.toLowerCase() !== existing.name.trim().toLowerCase()) {
        const existingRoles = await userRoleStore.listRoles();
        if (existingRoles.some((r) => r.id !== existing.id && r.name.trim().toLowerCase() === nextName.toLowerCase())) {
          return res.status(409).json({ error: 'Another role with this name already exists.' });
        }
      }

      const validated = validatePermissionList(req.body?.permissions ?? existing.permissions ?? []);
      if (validated.error) return res.status(400).json({ error: validated.error });
      if (!callerCanDelegatePermissions(req.user, validated.permissions)) {
        return res
          .status(403)
          .json({ error: 'Permission denied: cannot assign permissions outside your delegation boundary.' });
      }

      const updated = await userRoleStore.updateRole(existing.id, {
        name: nextName,
        description:
          req.body?.description !== undefined ? String(req.body.description || '').trim() : existing.description,
        isSystem,
        roleType: isSystem ? 'system' : 'custom',
        hierarchyLevel: existing.hierarchyLevel || (isSystem ? 'association_admin' : 'custom'),
        permissions: validated.permissions,
      });
      if (typeof userRoleStore.syncUsersByRoleId === 'function') {
        await userRoleStore.syncUsersByRoleId(existing.id, validated.permissions, existing.permissions || []);
      }
      const count =
        typeof userRoleStore.countUsersWithRoleId === 'function'
          ? await userRoleStore.countUsersWithRoleId(existing.id)
          : 0;
      await recordAudit(req, 'role.update', 'role', existing.id, {
        name: nextName,
        permissionCount: validated.permissions.length,
      });
      return res.json(normalizeRoleRecord(updated, count));
    } catch (err) {
      return handleRouteError(err, res, next);
    }
  });

  router.delete('/roles/:id', requirePermission('roles.delete'), async (req, res, next) => {
    try {
      const existing = await userRoleStore.findRoleById(req.params.id);
      if (!existing) return res.status(404).json({ error: 'Role not found.' });
      if (isProtectedSystemRole(existing)) {
        return res.status(403).json({ error: 'Protected system role cannot be deleted.' });
      }
      if (!callerCanDelegatePermissions(req.user, existing.permissions || [])) {
        return res
          .status(403)
          .json({ error: 'Permission denied: cannot delete a role outside your delegation boundary.' });
      }

      const assignedCount = await userRoleStore.countUsersWithRoleId(existing.id);
      const reassignToRoleId = String(req.query?.reassignToRoleId || req.body?.reassignToRoleId || '').trim();
      if (assignedCount > 0) {
        if (!reassignToRoleId) {
          return res.status(409).json({
            error: `Cannot delete this role because ${assignedCount} user(s) are assigned to it.`,
          });
        }
        if (reassignToRoleId === existing.id) {
          return res.status(400).json({ error: 'Replacement role must be different from the role being deleted.' });
        }
        const replacement = await userRoleStore.findRoleById(reassignToRoleId);
        if (!replacement) return res.status(400).json({ error: 'Replacement role does not exist.' });
        if (!canAssignRoleToUser(req.user, replacement)) {
          return res.status(403).json({ error: 'Permission denied: cannot reassign users to that role.' });
        }
        const allUsers = await userRoleStore.listUsers();
        const affected = allUsers.filter((u) => u.roleId === existing.id);
        for (const account of affected) {
          if (!canManageTargetAccount(req.user, account)) {
            return res
              .status(403)
              .json({ error: 'Permission denied: cannot reassign an account outside your authority.' });
          }
        }
        for (const account of affected) {
          await userRoleStore.updateUser(account.id, {
            roleId: replacement.id,
            permissions: [...(replacement.permissions || [])],
          });
        }
      }

      await userRoleStore.deleteRole(existing.id);
      await recordAudit(req, 'role.delete', 'role', existing.id, {
        name: existing.name,
        reassignedToRoleId: assignedCount > 0 ? reassignToRoleId : '',
      });
      return res.json({
        deleted: true,
        id: existing.id,
        reassignedToRoleId: assignedCount > 0 ? reassignToRoleId : '',
      });
    } catch (err) {
      return handleRouteError(err, res, next);
    }
  });

  return router;
}
