import { createApp } from '../../src/app.js';
import { ASSOCIATION_ADMIN_ROLE_ID, sanitizeAdminUser, signAuthToken } from '../../src/middleware/auth.js';
import { ASSOCIATION_ADMIN_DEFAULT_PERMISSIONS, PREDEFINED_SYSTEM_ROLES } from '../../src/seed/baselineRolesData.js';
import { applyRoleDeltaToUserPermissions } from '../../src/utils/userRoleHelpers.js';
import { startTestServer } from './httpTestUtils.js';

export const HIERARCHY_TEST_SECRET = 'kdwa-hierarchy-test-secret';

export async function createHierarchyServer() {
  const users = new Map([
    [
      'platform-1',
      {
        id: 'platform-1',
        name: 'Primary Platform Owner',
        email: 'owner@keonjharwushu.org',
        role: 'platform_admin',
        roleId: '',
        permissions: [],
        passwordHash: 'hash',
        isActive: true,
      },
    ],
    [
      'assoc-manager',
      {
        id: 'assoc-manager',
        name: 'Delegated Association Admin',
        email: 'assoc-mgr@keonjharwushu.org',
        role: 'district_admin',
        roleId: ASSOCIATION_ADMIN_ROLE_ID,
        permissions: [
          'news.view',
          'news.create',
          'news.edit',
          'events.view',
          'events.edit',
          'users.view',
          'users.create',
          'users.edit',
          'users.hide',
          'users.delete',
          'roles.view',
          'roles.create',
          'roles.edit',
          'roles.delete',
        ],
        passwordHash: 'hash',
        isActive: true,
      },
    ],
    [
      'assoc-peer',
      {
        id: 'assoc-peer',
        name: 'Peer Association Admin',
        email: 'assoc-peer@keonjharwushu.org',
        role: 'district_admin',
        roleId: ASSOCIATION_ADMIN_ROLE_ID,
        permissions: ['news.view'],
        passwordHash: 'hash',
        isActive: true,
      },
    ],
    [
      'full-assoc',
      {
        id: 'full-assoc',
        name: 'Full Delegated Association Admin',
        email: 'full-assoc@keonjharwushu.org',
        role: 'district_admin',
        roleId: ASSOCIATION_ADMIN_ROLE_ID,
        permissions: [
          ...ASSOCIATION_ADMIN_DEFAULT_PERMISSIONS,
          'users.view',
          'users.create',
          'users.edit',
          'users.hide',
          'users.delete',
          'roles.view',
          'roles.create',
          'roles.edit',
          'roles.delete',
        ],
        passwordHash: 'hash',
        isActive: true,
      },
    ],
    [
      'create-only-assoc',
      {
        id: 'create-only-assoc',
        name: 'Create-Only Association Admin',
        email: 'create-assoc@keonjharwushu.org',
        role: 'district_admin',
        roleId: ASSOCIATION_ADMIN_ROLE_ID,
        permissions: ['news.view', 'news.create', 'users.view', 'users.create'],
        passwordHash: 'hash',
        isActive: true,
      },
    ],
  ]);

  const roles = new Map(PREDEFINED_SYSTEM_ROLES.map((r) => [r.id, structuredClone(r)]));
  roles.set('role-news-editor', {
    id: 'role-news-editor',
    name: 'News Editor',
    description: 'Edits news items',
    isSystem: false,
    roleType: 'custom',
    hierarchyLevel: 'custom',
    permissions: ['news.view', 'news.create'],
  });
  users.set('lower-news-user', {
    id: 'lower-news-user',
    name: 'Lower News Editor',
    email: 'news-editor@keonjharwushu.org',
    role: 'district_admin',
    roleId: 'role-news-editor',
    permissions: ['news.view', 'news.create'],
    passwordHash: 'hash',
    isActive: true,
  });

  const app = createApp({
    authDeps: { jwtSecret: HIERARCHY_TEST_SECRET, findUserById: async (id) => users.get(id) || null },
    adminDeps: {
      userRoleStore: {
        listUsers: async () => Array.from(users.values()).map(sanitizeAdminUser),
        findUserById: async (id) => users.get(id) || null,
        findUserByEmail: async (email) => Array.from(users.values()).find((u) => u.email === email) || null,
        createUser: async (payload) => {
          users.set(payload.id, payload);
          return sanitizeAdminUser(payload);
        },
        updateUser: async (id, patch) => {
          const updated = { ...users.get(id), ...patch };
          users.set(id, updated);
          return sanitizeAdminUser(updated);
        },
        syncUsersByRoleId: async (roleId, nextPerms, prevPerms = []) => {
          for (const [id, account] of users.entries()) {
            if (account.roleId === roleId) {
              const synced = applyRoleDeltaToUserPermissions(account.permissions || [], prevPerms, nextPerms);
              users.set(id, { ...account, permissions: synced });
            }
          }
        },
        deleteUser: async (id) => {
          const existing = users.get(id);
          users.delete(id);
          return existing;
        },
        countUsersWithRoleId: async (roleId) => Array.from(users.values()).filter((u) => u.roleId === roleId).length,
        listRoles: async () => Array.from(roles.values()),
        findRoleById: async (id) => roles.get(id) || null,
        createRole: async (payload) => {
          roles.set(payload.id, payload);
          return payload;
        },
        updateRole: async (id, patch) => {
          const updated = { ...roles.get(id), ...patch };
          roles.set(id, updated);
          return updated;
        },
        deleteRole: async (id) => {
          const existing = roles.get(id);
          roles.delete(id);
          return existing;
        },
      },
    },
  });

  const { server, baseUrl } = await startTestServer(app);
  return {
    server,
    users,
    roles,
    baseUrl,
    ownerToken: signAuthToken(users.get('platform-1'), { jwtSecret: HIERARCHY_TEST_SECRET }),
    assocToken: signAuthToken(users.get('assoc-manager'), { jwtSecret: HIERARCHY_TEST_SECRET }),
    fullAssocToken: signAuthToken(users.get('full-assoc'), { jwtSecret: HIERARCHY_TEST_SECRET }),
    createOnlyAssocToken: signAuthToken(users.get('create-only-assoc'), { jwtSecret: HIERARCHY_TEST_SECRET }),
    lowerToken: signAuthToken(users.get('lower-news-user'), { jwtSecret: HIERARCHY_TEST_SECRET }),
  };
}
