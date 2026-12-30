import { callerCanDelegatePermissions, canManageTargetAccount, requirePermission } from '../middleware/auth.js';
import { buildPermissionsPayload } from '../utils/permissionCatalog.js';
import {
  canAssignRoleToUser,
  isHigherSystemRole,
  isProtectedSystemRole,
  isReservedRoleName,
  normalizeRoleRecord,
  validatePermissionList,
} from '../utils/userRoleHelpers.js';

export function registerAdminRoleRoutes(router, { userRoleStore, recordAudit }) {
  router.get('/permissions', (req, res) => {
    return res.json(buildPermissionsPayload(req.user, callerCanDelegatePermissions));
  });

  router.get('/roles', requirePermission('roles.view'), async (req, res) => {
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
  });

  router.post('/roles', requirePermission('roles.create'), async (req, res) => {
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
  });

  router.put('/roles/:id', requirePermission('roles.edit'), async (req, res) => {
    const existing = await userRoleStore.findRoleById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Role not found.' });
    const isSystem = isProtectedSystemRole(existing);
    if (isSystem && req.user.role !== 'platform_admin') {
      return res.status(403).json({ error: 'Only Platform Admin can modify a predefined system role.' });
    }
    if (!callerCanDelegatePermissions(req.user, existing.permissions || [])) {
      return res.status(403).json({ error: 'Permission denied: cannot edit a role outside your delegation boundary.' });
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
  });

  router.delete('/roles/:id', requirePermission('roles.delete'), async (req, res) => {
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
  });
}
