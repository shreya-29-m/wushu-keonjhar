import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { sanitizeAdminUser, signAuthToken } from '../src/middleware/auth.js';
import { BASELINE_SITE_CONFIG } from '../src/seed/baselineConfigData.js';

const TEST_SECRET = 'kdwa-users-security-secret';

function startSecurityTestServer() {
  const users = new Map([
    [
      'platform-1',
      {
        id: 'platform-1',
        name: 'Platform Owner',
        email: 'owner@keonjharwushu.org',
        role: 'platform_admin',
        roleId: '',
        permissions: [],
        passwordHash: 'hash',
        isActive: true,
      },
    ],
    [
      'assoc-admin-1',
      {
        id: 'assoc-admin-1',
        name: 'Association Admin',
        email: 'assoc@keonjharwushu.org',
        role: 'district_admin',
        roleId: '',
        permissions: [
          'branding.view',
          'branding.edit',
          'news.view',
          'news.edit',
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
      'higher-admin-1',
      {
        id: 'higher-admin-1',
        name: 'Finance & Sponsors Admin',
        email: 'higher@keonjharwushu.org',
        role: 'district_admin',
        roleId: '',
        permissions: ['sponsors.view', 'sponsors.edit', 'messages.delete'],
        passwordHash: 'hash',
        isActive: true,
      },
    ],
    [
      'helper-1',
      {
        id: 'helper-1',
        name: 'News Helper',
        email: 'helper@keonjharwushu.org',
        role: 'district_admin',
        roleId: 'role-helper',
        permissions: ['news.view'],
        passwordHash: 'hash',
        isActive: true,
      },
    ],
  ]);

  const roles = new Map([
    [
      'role-helper',
      { id: 'role-helper', name: 'News Helper Role', description: 'Read news', permissions: ['news.view'] },
    ],
  ]);

  let siteConfig = structuredClone(BASELINE_SITE_CONFIG);

  const app = createApp({
    authDeps: { jwtSecret: TEST_SECRET, findUserById: async (id) => users.get(id) || null },
    adminDeps: {
      configStore: {
        get: async () => siteConfig,
        updateSection: async (section, val) => {
          siteConfig = { ...siteConfig, [section]: val };
          return siteConfig;
        },
      },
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
        syncUsersByRoleId: async (roleId, permissions) => {
          for (const [id, user] of users.entries()) {
            if (user.roleId === roleId) {
              users.set(id, { ...user, permissions });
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

  const assocToken = signAuthToken(users.get('assoc-admin-1'), { jwtSecret: TEST_SECRET });
  const ownerToken = signAuthToken(users.get('platform-1'), { jwtSecret: TEST_SECRET });

  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, users, baseUrl: `http://127.0.0.1:${port}`, assocToken, ownerToken });
    });
  });
}

test('Admin user & role APIs block self-edit, privilege escalation, higher-account tampering, and platform_admin creation', async () => {
  const { server, users, baseUrl, assocToken, ownerToken } = await startSecurityTestServer();
  try {
    // 1. Cannot edit own permissions or disable self
    const selfEdit = await fetch(`${baseUrl}/api/admin/users/assoc-admin-1`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ permissions: ['news.view', 'sponsors.edit'] }),
    });
    assert.equal(selfEdit.status, 403);

    const selfDisable = await fetch(`${baseUrl}/api/admin/users/assoc-admin-1/visibility`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: false }),
    });
    assert.equal(selfDisable.status, 403);

    // 2. Cannot create platform_admin or edit/reset platform_admin
    const createPlatform = await fetch(`${baseUrl}/api/admin/users`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${ownerToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Rogue Owner',
        email: 'rogue@keonjharwushu.org',
        password: 'Password123!',
        role: 'platform_admin',
      }),
    });
    assert.equal(createPlatform.status, 403);

    const editPlatform = await fetch(`${baseUrl}/api/admin/users/platform-1/reset-password`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ newPassword: 'HijackPassword123!' }),
    });
    assert.equal(editPlatform.status, 403);

    // 3. Cannot modify or reset password on account with permissions caller does not possess
    const tamperHigher = await fetch(`${baseUrl}/api/admin/users/higher-admin-1`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Renamed' }),
    });
    assert.equal(tamperHigher.status, 403);

    const resetHigher = await fetch(`${baseUrl}/api/admin/users/higher-admin-1/reset-password`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ newPassword: 'NewTempPassword123!' }),
    });
    assert.equal(resetHigher.status, 403);

    // 4. Cannot grant permissions caller doesn't possess (via user or role)
    const escalatePerm = await fetch(`${baseUrl}/api/admin/users/helper-1`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ permissions: ['news.view', 'messages.delete'] }),
    });
    assert.equal(escalatePerm.status, 403);

    const escalateRole = await fetch(`${baseUrl}/api/admin/roles`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Escalated Role', permissions: ['sponsors.delete'] }),
    });
    assert.equal(escalateRole.status, 403);

    // 5. Can manage lower-permission helper & reset password cleanly; role in use cannot be deleted (409)
    const resetHelper = await fetch(`${baseUrl}/api/admin/users/helper-1/reset-password`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ newPassword: 'TempHelperPass123!' }),
    });
    assert.equal(resetHelper.status, 200);

    const deleteUsedRole = await fetch(`${baseUrl}/api/admin/roles/role-helper`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${assocToken}` },
    });
    assert.equal(deleteUsedRole.status, 409);

    // 6. Updating a role syncs linked roleId users without breaking accounts without roleId; Association Admin updates logo
    const syncRoleRes = await fetch(`${baseUrl}/api/admin/roles/role-helper`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ permissions: ['news.view', 'news.edit'] }),
    });
    assert.equal(syncRoleRes.status, 200);
    assert.deepEqual(users.get('helper-1').permissions, ['news.view', 'news.edit']);

    const brandingLogoRes = await fetch(`${baseUrl}/api/admin/site-config/branding`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ associationLogo: 'home/custom-kdwa-emblem.webp' }),
    });
    assert.equal(brandingLogoRes.status, 200);
    const brandingJson = await brandingLogoRes.json();
    assert.equal(brandingJson.branding.associationLogo, 'home/custom-kdwa-emblem.webp');
  } finally {
    server.close();
  }
});
