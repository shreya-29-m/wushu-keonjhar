import bcrypt from 'bcryptjs';
import { Router } from 'express';
import {
  ASSIGNABLE_PERMISSION_CODES,
  callerHasAllPermissions,
  canManageTargetAccount,
  requirePermission,
  sanitizeAdminUser,
} from '../middleware/auth.js';
import AdminRole from '../models/AdminRole.js';
import AdminUser from '../models/AdminUser.js';

function validatePermissionList(list) {
  if (!Array.isArray(list)) return { error: 'Permissions must be an array.' };
  const unique = Array.from(new Set(list.map((p) => String(p || '').trim()).filter(Boolean)));
  const invalid = unique.filter((p) => !ASSIGNABLE_PERMISSION_CODES.has(p));
  if (invalid.length > 0) {
    return { error: `Invalid or restricted permission code: ${invalid.join(', ')}` };
  }
  return { permissions: unique };
}

function createDefaultUsersRolesStore() {
  return {
    listUsers: async () => (await AdminUser.find({}).sort({ name: 1 }).lean()).map(sanitizeAdminUser),
    findUserById: (id) => AdminUser.findOne({ id }).lean(),
    findUserByEmail: (email) => AdminUser.findOne({ email: email.toLowerCase() }).lean(),
    createUser: async (payload) => {
      const doc = new AdminUser(payload);
      await doc.validate();
      return sanitizeAdminUser((await AdminUser.create(doc.toObject())).toObject());
    },
    updateUser: async (id, patch) => {
      const updated = await AdminUser.findOneAndUpdate(
        { id },
        { $set: patch },
        { new: true, runValidators: true },
      ).lean();
      return sanitizeAdminUser(updated);
    },
    syncUsersByRoleId: (roleId, permissions) => AdminUser.updateMany({ roleId }, { $set: { permissions } }),
    deleteUser: (id) => AdminUser.findOneAndDelete({ id }).lean(),
    countUsersWithRoleId: (roleId) => AdminUser.countDocuments({ roleId }),
    listRoles: () => AdminRole.find({}).sort({ name: 1 }).lean(),
    findRoleById: (id) => AdminRole.findOne({ id }).lean(),
    createRole: async (payload) => {
      const doc = new AdminRole(payload);
      await doc.validate();
      return (await AdminRole.create(doc.toObject())).toObject();
    },
    updateRole: (id, patch) =>
      AdminRole.findOneAndUpdate({ id }, { $set: patch }, { new: true, runValidators: true }).lean(),
    deleteRole: (id) => AdminRole.findOneAndDelete({ id }).lean(),
  };
}

export function createAdminUsersRolesRouter({ requireAuth, userRoleStore = createDefaultUsersRolesStore() } = {}) {
  const router = Router();
  router.use(requireAuth);

  router.get('/users', requirePermission('users.view'), async (req, res, next) => {
    try {
      const users = await userRoleStore.listUsers();
      return res.json(users.map(sanitizeAdminUser));
    } catch (err) {
      return next(err);
    }
  });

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

      let requestedPerms = Array.isArray(req.body?.permissions) ? req.body.permissions : [];
      if (roleId) {
        const roleDoc = await userRoleStore.findRoleById(roleId);
        if (!roleDoc) return res.status(400).json({ error: 'Selected role does not exist.' });
        requestedPerms = [...requestedPerms, ...(roleDoc.permissions || [])];
      }

      const validated = validatePermissionList(requestedPerms);
      if (validated.error) return res.status(400).json({ error: validated.error });
      if (!callerHasAllPermissions(req.user, validated.permissions)) {
        return res.status(403).json({ error: 'Permission denied: cannot assign permissions you do not hold.' });
      }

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
        permissions: validated.permissions,
        isActive: true,
      });
      return res.status(201).json(sanitizeAdminUser(created));
    } catch (err) {
      if (err?.name === 'ValidationError') return res.status(400).json({ error: err.message });
      return next(err);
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
      if (!canManageTargetAccount(req.user, target)) {
        return res.status(403).json({ error: 'Permission denied: cannot modify Platform Admin or higher accounts.' });
      }

      const patch = {};
      if (req.body?.name !== undefined) patch.name = String(req.body.name).trim();
      if (req.body?.email !== undefined) {
        const nextEmail = String(req.body.email).trim().toLowerCase();
        if (nextEmail !== target.email) {
          const emailOwner = await userRoleStore.findUserByEmail(nextEmail);
          if (emailOwner && emailOwner.id !== target.id) {
            return res.status(409).json({ error: 'An account with this email already exists.' });
          }
        }
        patch.email = nextEmail;
      }

      let nextPerms = Array.isArray(req.body?.permissions) ? req.body.permissions : null;
      if (req.body?.roleId !== undefined) {
        const roleId = String(req.body.roleId || '').trim();
        patch.roleId = roleId;
        if (roleId) {
          const roleDoc = await userRoleStore.findRoleById(roleId);
          if (!roleDoc) return res.status(400).json({ error: 'Selected role does not exist.' });
          nextPerms = [...(nextPerms || []), ...(roleDoc.permissions || [])];
        }
      }
      if (nextPerms !== null) {
        const validated = validatePermissionList(nextPerms);
        if (validated.error) return res.status(400).json({ error: validated.error });
        if (!callerHasAllPermissions(req.user, validated.permissions)) {
          return res.status(403).json({ error: 'Permission denied: cannot assign permissions you do not hold.' });
        }
        patch.permissions = validated.permissions;
      }

      const updated = await userRoleStore.updateUser(target.id, patch);
      return res.json(sanitizeAdminUser(updated));
    } catch (err) {
      if (err?.name === 'ValidationError') return res.status(400).json({ error: err.message });
      return next(err);
    }
  });

  router.patch('/users/:id/visibility', requirePermission('users.hide'), async (req, res, next) => {
    try {
      const target = await userRoleStore.findUserById(req.params.id);
      if (!target) return res.status(404).json({ error: 'User not found.' });
      if (target.id === req.user.id) {
        return res.status(403).json({ error: 'You cannot disable your own account.' });
      }
      if (!canManageTargetAccount(req.user, target)) {
        return res.status(403).json({ error: 'Permission denied: cannot disable Platform Admin or higher accounts.' });
      }
      const nextActive = req.body?.isActive !== undefined ? Boolean(req.body.isActive) : target.isActive === false;
      const updated = await userRoleStore.updateUser(target.id, { isActive: nextActive });
      return res.json(sanitizeAdminUser(updated));
    } catch (err) {
      return next(err);
    }
  });

  router.post('/users/:id/reset-password', requirePermission('users.edit'), async (req, res, next) => {
    try {
      const target = await userRoleStore.findUserById(req.params.id);
      if (!target) return res.status(404).json({ error: 'User not found.' });
      if (target.id === req.user.id) {
        return res.status(403).json({ error: 'Use Change Password in your account header for your own password.' });
      }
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
      await userRoleStore.updateUser(target.id, { passwordHash });
      return res.json({ reset: true, id: target.id });
    } catch (err) {
      return next(err);
    }
  });

  router.delete('/users/:id', requirePermission('users.delete'), async (req, res, next) => {
    try {
      const target = await userRoleStore.findUserById(req.params.id);
      if (!target) return res.status(404).json({ error: 'User not found.' });
      if (target.id === req.user.id) {
        return res.status(403).json({ error: 'You cannot delete your own account.' });
      }
      if (!canManageTargetAccount(req.user, target)) {
        return res.status(403).json({ error: 'Permission denied: cannot delete Platform Admin or higher accounts.' });
      }
      await userRoleStore.deleteUser(target.id);
      return res.json({ deleted: true, id: target.id });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/roles', requirePermission('roles.view'), async (req, res, next) => {
    try {
      const roles = await userRoleStore.listRoles();
      const enriched = await Promise.all(
        roles.map(async (role) => ({
          ...role,
          peopleCount:
            typeof userRoleStore.countUsersWithRoleId === 'function'
              ? await userRoleStore.countUsersWithRoleId(role.id)
              : 0,
        })),
      );
      return res.json(enriched);
    } catch (err) {
      return next(err);
    }
  });

  router.post('/roles', requirePermission('roles.create'), async (req, res, next) => {
    try {
      const name = String(req.body?.name || '').trim();
      if (!name || name.toLowerCase() === 'platform_admin' || name.toLowerCase() === 'platform admin') {
        return res.status(403).json({ error: 'Cannot create a reserved Platform Admin role.' });
      }
      const validated = validatePermissionList(req.body?.permissions || []);
      if (validated.error) return res.status(400).json({ error: validated.error });
      if (!callerHasAllPermissions(req.user, validated.permissions)) {
        return res.status(403).json({ error: 'Permission denied: cannot assign permissions you do not hold.' });
      }
      const created = await userRoleStore.createRole({
        id: `role-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        description: String(req.body?.description || '').trim(),
        permissions: validated.permissions,
      });
      return res.status(201).json(created);
    } catch (err) {
      if (err?.name === 'ValidationError') return res.status(400).json({ error: err.message });
      return next(err);
    }
  });

  router.put('/roles/:id', requirePermission('roles.edit'), async (req, res, next) => {
    try {
      const existing = await userRoleStore.findRoleById(req.params.id);
      if (!existing) return res.status(404).json({ error: 'Role not found.' });
      if (!callerHasAllPermissions(req.user, existing.permissions || [])) {
        return res.status(403).json({ error: 'Permission denied: cannot edit a role with higher permissions.' });
      }
      const validated = validatePermissionList(req.body?.permissions ?? existing.permissions ?? []);
      if (validated.error) return res.status(400).json({ error: validated.error });
      if (!callerHasAllPermissions(req.user, validated.permissions)) {
        return res.status(403).json({ error: 'Permission denied: cannot assign permissions you do not hold.' });
      }
      const updated = await userRoleStore.updateRole(existing.id, {
        name: req.body?.name !== undefined ? String(req.body.name).trim() : existing.name,
        description: req.body?.description !== undefined ? String(req.body.description).trim() : existing.description,
        permissions: validated.permissions,
      });
      if (typeof userRoleStore.syncUsersByRoleId === 'function') {
        await userRoleStore.syncUsersByRoleId(existing.id, validated.permissions);
      }
      return res.json(updated);
    } catch (err) {
      if (err?.name === 'ValidationError') return res.status(400).json({ error: err.message });
      return next(err);
    }
  });

  router.delete('/roles/:id', requirePermission('roles.delete'), async (req, res, next) => {
    try {
      const existing = await userRoleStore.findRoleById(req.params.id);
      if (!existing) return res.status(404).json({ error: 'Role not found.' });
      if (!callerHasAllPermissions(req.user, existing.permissions || [])) {
        return res.status(403).json({ error: 'Permission denied: cannot delete a role with higher permissions.' });
      }
      const assignedCount = await userRoleStore.countUsersWithRoleId(existing.id);
      if (assignedCount > 0) {
        return res.status(409).json({
          error: `Cannot delete this role because ${assignedCount} user(s) are assigned to it.`,
        });
      }
      await userRoleStore.deleteRole(existing.id);
      return res.json({ deleted: true, id: existing.id });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
