import {
  ASSIGNABLE_PERMISSION_CODES,
  ASSOCIATION_ADMIN_ROLE_ID,
  callerCanDelegatePermissions,
  callerHasAllPermissions,
  sanitizeAdminUser,
} from '../middleware/auth.js';
import AdminRole from '../models/AdminRole.js';
import AdminUser from '../models/AdminUser.js';
import { RESERVED_ROLE_NAMES } from '../seed/baselineRolesData.js';
import { ensurePredefinedSystemRoles } from '../seed/seedData.js';

export function makeHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export function validatePermissionList(list) {
  if (!Array.isArray(list)) return { error: 'Permissions must be an array.' };
  const unique = Array.from(new Set(list.map((p) => String(p || '').trim()).filter(Boolean)));
  const invalid = unique.filter((p) => !ASSIGNABLE_PERMISSION_CODES.has(p));
  if (invalid.length > 0) {
    return { error: `Invalid or restricted permission code: ${invalid.join(', ')}` };
  }
  return { permissions: unique };
}

export function isHigherSystemRole(roleDoc) {
  if (!roleDoc) return false;
  if (roleDoc.id === ASSOCIATION_ADMIN_ROLE_ID || roleDoc.hierarchyLevel === 'association_admin') {
    return true;
  }
  return Boolean((roleDoc.isSystem || roleDoc.roleType === 'system') && roleDoc.hierarchyLevel !== 'lower_admin');
}

export function isProtectedSystemRole(roleDoc) {
  if (!roleDoc) return false;
  return Boolean(
    roleDoc.isSystem ||
    roleDoc.roleType === 'system' ||
    roleDoc.id === ASSOCIATION_ADMIN_ROLE_ID ||
    roleDoc.hierarchyLevel === 'association_admin' ||
    roleDoc.hierarchyLevel === 'lower_admin',
  );
}

export function normalizeRoleRecord(roleDoc, peopleCount = 0) {
  const isSystem = isProtectedSystemRole(roleDoc);
  return {
    ...roleDoc,
    isSystem,
    roleType: isSystem ? 'system' : 'custom',
    hierarchyLevel:
      roleDoc.hierarchyLevel || (roleDoc.id === ASSOCIATION_ADMIN_ROLE_ID ? 'association_admin' : 'custom'),
    permissions: Array.isArray(roleDoc.permissions) ? roleDoc.permissions : [],
    peopleCount,
  };
}

export function isReservedRoleName(name) {
  return RESERVED_ROLE_NAMES.has(
    String(name || '')
      .trim()
      .toLowerCase(),
  );
}

export function canAssignRoleToUser(caller, roleDoc) {
  if (!caller || !roleDoc) return false;
  if (caller.role === 'platform_admin') return true;
  if (isHigherSystemRole(roleDoc)) return false;
  return callerCanDelegatePermissions(caller, roleDoc.permissions || []);
}

export async function resolveUserPermissionsAndRole({
  caller,
  requestedRoleId,
  explicitPermissions,
  findRoleById,
  fallbackPermissions = [],
}) {
  let resolvedRoleDoc = null;
  if (requestedRoleId) {
    resolvedRoleDoc = await findRoleById(requestedRoleId);
    if (!resolvedRoleDoc) {
      throw makeHttpError(400, 'Selected role does not exist.');
    }
    if (isHigherSystemRole(resolvedRoleDoc) && caller.role !== 'platform_admin') {
      throw makeHttpError(403, 'Only Platform Admin can assign higher predefined system roles.');
    }
    if (!callerCanDelegatePermissions(caller, resolvedRoleDoc.permissions || [])) {
      throw makeHttpError(403, 'Permission denied: cannot assign a role outside your delegation boundary.');
    }
  }

  let candidatePermissions;
  if (Array.isArray(explicitPermissions)) {
    candidatePermissions = explicitPermissions;
  } else if (resolvedRoleDoc) {
    candidatePermissions = [...(resolvedRoleDoc.permissions || [])];
  } else {
    candidatePermissions = [...fallbackPermissions];
  }

  const validated = validatePermissionList(candidatePermissions);
  if (validated.error) {
    throw makeHttpError(400, validated.error);
  }
  if (!callerHasAllPermissions(caller, validated.permissions)) {
    throw makeHttpError(403, 'Permission denied: cannot assign permissions you do not hold.');
  }
  if (!callerCanDelegatePermissions(caller, validated.permissions)) {
    throw makeHttpError(
      403,
      'Permission denied: only Platform Admin can delegate user or role administration permissions.',
    );
  }
  return validated.permissions;
}

export function applyRoleDeltaToUserPermissions(currentPermissions = [], prevRolePerms = [], nextRolePerms = []) {
  const prevSet = new Set(prevRolePerms);
  const nextSet = new Set(nextRolePerms);
  const added = nextRolePerms.filter((perm) => !prevSet.has(perm));
  const removed = new Set(prevRolePerms.filter((perm) => !nextSet.has(perm)));

  const merged = currentPermissions.filter((perm) => !removed.has(perm) && ASSIGNABLE_PERMISSION_CODES.has(perm));
  for (const perm of added) {
    if (!merged.includes(perm) && ASSIGNABLE_PERMISSION_CODES.has(perm)) {
      merged.push(perm);
    }
  }
  return merged;
}

export async function assertNotLastPlatformAdmin(target, listUsers) {
  if (target?.role !== 'platform_admin') return;
  if (typeof listUsers === 'function') {
    const allUsers = await listUsers();
    const activePlatformAdmins = allUsers.filter((u) => u.role === 'platform_admin' && u.isActive !== false);
    if (activePlatformAdmins.length <= 1) {
      throw makeHttpError(403, 'Cannot modify, disable, or delete the last active Platform Admin account.');
    }
  }
  throw makeHttpError(403, 'Platform Admin accounts cannot be modified, disabled, or deleted here.');
}

export function createDefaultUsersRolesStore() {
  return {
    ensureSystemRoles: () => ensurePredefinedSystemRoles(AdminRole),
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
    syncUsersByRoleId: async (roleId, nextPerms, prevPerms = []) => {
      const users = await AdminUser.find({ roleId }).lean();
      for (const account of users) {
        const synced = applyRoleDeltaToUserPermissions(account.permissions || [], prevPerms, nextPerms);
        await AdminUser.updateOne({ id: account.id }, { $set: { permissions: synced } });
      }
    },
    deleteUser: (id) => AdminUser.findOneAndDelete({ id }).lean(),
    countUsersWithRoleId: (roleId) => AdminUser.countDocuments({ roleId }),
    listRoles: () => AdminRole.find({}).sort({ isSystem: -1, name: 1 }).lean(),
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
