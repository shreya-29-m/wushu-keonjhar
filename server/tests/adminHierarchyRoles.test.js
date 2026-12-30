import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import {
  ASSIGNABLE_PERMISSION_CODES,
  ASSOCIATION_ADMIN_ROLE_ID,
  sanitizeAdminUser,
  signAuthToken,
} from '../src/middleware/auth.js';
import {
  ASSOCIATION_ADMIN_DEFAULT_PERMISSIONS,
  CONTENT_EDITOR_ROLE_ID,
  GALLERY_MANAGER_ROLE_ID,
  PREDEFINED_SYSTEM_ROLES,
} from '../src/seed/baselineRolesData.js';
import { ensurePredefinedSystemRoles } from '../src/seed/seedData.js';
import { applyRoleDeltaToUserPermissions } from '../src/utils/userRoleHelpers.js';

const TEST_SECRET = 'kdwa-hierarchy-test-secret';

function createHierarchyServer() {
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
    authDeps: { jwtSecret: TEST_SECRET, findUserById: async (id) => users.get(id) || null },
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

  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        server,
        users,
        roles,
        baseUrl: `http://127.0.0.1:${port}`,
        ownerToken: signAuthToken(users.get('platform-1'), { jwtSecret: TEST_SECRET }),
        assocToken: signAuthToken(users.get('assoc-manager'), { jwtSecret: TEST_SECRET }),
        fullAssocToken: signAuthToken(users.get('full-assoc'), { jwtSecret: TEST_SECRET }),
        createOnlyAssocToken: signAuthToken(users.get('create-only-assoc'), { jwtSecret: TEST_SECRET }),
        lowerToken: signAuthToken(users.get('lower-news-user'), { jwtSecret: TEST_SECRET }),
      });
    });
  });
}

test('Predefined Association Admin role includes scoped user/role permissions and preserves customizations on re-seed', async () => {
  for (const requiredPerm of [
    'users.view',
    'users.create',
    'users.edit',
    'users.hide',
    'users.delete',
    'roles.view',
    'roles.create',
    'roles.edit',
    'roles.delete',
    'news.create',
    'branding.edit',
  ]) {
    assert.ok(ASSOCIATION_ADMIN_DEFAULT_PERMISSIONS.includes(requiredPerm));
  }
  assert.ok(ASSOCIATION_ADMIN_DEFAULT_PERMISSIONS.every((p) => ASSIGNABLE_PERMISSION_CODES.has(p)));

  const upserts = [];
  const fakeModel = {
    updateOne: async (filter, update) => {
      const isNew = !upserts.some((u) => u.id === filter.id);
      if (isNew && update.$setOnInsert) upserts.push(update.$setOnInsert);
      return { upsertedCount: isNew ? 1 : 0 };
    },
  };
  assert.equal(await ensurePredefinedSystemRoles(fakeModel), PREDEFINED_SYSTEM_ROLES.length);
  assert.equal(await ensurePredefinedSystemRoles(fakeModel), 0);
});

test('Admin hierarchy enforces Association Admin vs custom roles, customized user overrides, and role reassignment', async () => {
  const { server, users, baseUrl, ownerToken, assocToken, lowerToken } = await createHierarchyServer();
  try {
    // 1. Platform Admin sees Association Admin in role options; Association Admin does NOT
    const ownerOpts = await (
      await fetch(`${baseUrl}/api/admin/users/role-options`, { headers: { Authorization: `Bearer ${ownerToken}` } })
    ).json();
    assert.ok(ownerOpts.some((r) => r.id === ASSOCIATION_ADMIN_ROLE_ID && r.isSystem === true));

    const assocOpts = await (
      await fetch(`${baseUrl}/api/admin/users/role-options`, { headers: { Authorization: `Bearer ${assocToken}` } })
    ).json();
    assert.equal(
      assocOpts.some((r) => r.id === ASSOCIATION_ADMIN_ROLE_ID),
      false,
    );
    assert.ok(assocOpts.some((r) => r.id === 'role-news-editor' && r.roleType === 'custom'));

    // 2. Platform Admin creates Association Admin with unticked subset of defaults (manual untick preserved!)
    const subsetPerms = ['branding.view', 'branding.edit', 'news.view'];
    const createAssocRes = await fetch(`${baseUrl}/api/admin/users`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${ownerToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Custom Assoc Admin',
        email: 'custom-assoc@keonjharwushu.org',
        password: 'StrongPassword123!',
        roleId: ASSOCIATION_ADMIN_ROLE_ID,
        permissions: subsetPerms,
      }),
    });
    assert.equal(createAssocRes.status, 201);
    const createdAssoc = await createAssocRes.json();
    assert.equal(createdAssoc.roleId, ASSOCIATION_ADMIN_ROLE_ID);
    assert.deepEqual(createdAssoc.permissions, subsetPerms);

    // 3. Association Admin cannot assign Association Admin role, touch peer Association Admin, or touch Platform Admin
    const assocAssignRes = await fetch(`${baseUrl}/api/admin/users`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Escalated Assoc',
        email: 'esc-assoc@keonjharwushu.org',
        password: 'StrongPassword123!',
        roleId: ASSOCIATION_ADMIN_ROLE_ID,
        permissions: ['news.view'],
      }),
    });
    assert.equal(assocAssignRes.status, 403);

    const peerEditRes = await fetch(`${baseUrl}/api/admin/users/assoc-peer`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Renamed Peer' }),
    });
    assert.equal(peerEditRes.status, 403);

    const disableLastPlatformRes = await fetch(`${baseUrl}/api/admin/users/platform-1/visibility`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: false }),
    });
    assert.equal(disableLastPlatformRes.status, 403);

    const deleteLastPlatformRes = await fetch(`${baseUrl}/api/admin/users/platform-1`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert.equal(deleteLastPlatformRes.status, 403);

    // 4. Lower-level admin cannot modify Association Admin or roles
    const lowerHitAssoc = await fetch(`${baseUrl}/api/admin/users/assoc-manager`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${lowerToken}` },
    });
    assert.equal(lowerHitAssoc.status, 403);

    // 5. System roles cannot be deleted or renamed to reserved names, and non-platform cannot edit system role
    const nonPlatformEditSysRole = await fetch(`${baseUrl}/api/admin/roles/${ASSOCIATION_ADMIN_ROLE_ID}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ permissions: ['news.view'] }),
    });
    assert.equal(nonPlatformEditSysRole.status, 403);

    const ownerDeleteSysRole = await fetch(`${baseUrl}/api/admin/roles/${ASSOCIATION_ADMIN_ROLE_ID}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert.equal(ownerDeleteSysRole.status, 403);

    const reservedNameRes = await fetch(`${baseUrl}/api/admin/roles`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${ownerToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Platform Admin', permissions: ['news.view'] }),
    });
    assert.equal(reservedNameRes.status, 403);

    // 6. Custom role creation + invalid perm check + safe reassignment deletion
    const badPermRes = await fetch(`${baseUrl}/api/admin/roles`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${ownerToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Fake Perm Role', permissions: ['superadmin.root'] }),
    });
    assert.equal(badPermRes.status, 400);

    const createCustomRoleRes = await fetch(`${baseUrl}/api/admin/roles`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Events Reviewer',
        description: 'Handles event listings',
        permissions: ['events.view', 'events.edit'],
      }),
    });
    assert.equal(createCustomRoleRes.status, 201);
    const eventsRole = await createCustomRoleRes.json();

    // Update user overrides then edit role — preserves override while adding role addition
    await fetch(`${baseUrl}/api/admin/users/lower-news-user`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleId: 'role-news-editor', permissions: ['news.view'] }),
    });
    await fetch(`${baseUrl}/api/admin/roles/role-news-editor`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ permissions: ['news.view', 'news.create', 'news.edit'] }),
    });
    assert.deepEqual(users.get('lower-news-user').permissions, ['news.view', 'news.edit']);

    // Safely delete role-news-editor by reassigning its user to Events Reviewer
    const deleteAndReassign = await fetch(
      `${baseUrl}/api/admin/roles/role-news-editor?reassignToRoleId=${encodeURIComponent(eventsRole.id)}`,
      { method: 'DELETE', headers: { Authorization: `Bearer ${assocToken}` } },
    );
    assert.equal(deleteAndReassign.status, 200);
    assert.equal(users.get('lower-news-user').roleId, eventsRole.id);
    assert.deepEqual(users.get('lower-news-user').permissions, ['events.view', 'events.edit']);

    // Account activation/deactivation by authorized manager
    const deactivateRes = await fetch(`${baseUrl}/api/admin/users/lower-news-user/visibility`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: false }),
    });
    assert.equal(deactivateRes.status, 200);
    assert.equal((await deactivateRes.json()).isActive, false);
  } finally {
    server.close();
  }
});

test('Association Admin can create Content Editor & Gallery Manager while scoped visibility and delegation boundaries block privilege escalation', async () => {
  const { server, baseUrl, ownerToken, fullAssocToken, createOnlyAssocToken } = await createHierarchyServer();
  try {
    // 1. Platform Admin sees complete hierarchy; Association Admin sees ONLY manageable lower-level users
    const ownerUsers = await (
      await fetch(`${baseUrl}/api/admin/users`, { headers: { Authorization: `Bearer ${ownerToken}` } })
    ).json();
    assert.ok(ownerUsers.some((u) => u.id === 'platform-1'));
    assert.ok(ownerUsers.some((u) => u.id === 'assoc-peer'));

    const assocUsers = await (
      await fetch(`${baseUrl}/api/admin/users`, { headers: { Authorization: `Bearer ${fullAssocToken}` } })
    ).json();
    assert.equal(
      assocUsers.some((u) => u.role === 'platform_admin' || u.roleId === ASSOCIATION_ADMIN_ROLE_ID),
      false,
    );
    assert.ok(assocUsers.some((u) => u.id === 'lower-news-user'));

    // 2. Association Admin sees eligible lower-level roles (Content Editor & Gallery Manager) and NOT Association Admin
    const roleOptions = await (
      await fetch(`${baseUrl}/api/admin/users/role-options`, {
        headers: { Authorization: `Bearer ${fullAssocToken}` },
      })
    ).json();
    assert.equal(
      roleOptions.some((r) => r.id === ASSOCIATION_ADMIN_ROLE_ID),
      false,
    );
    assert.ok(roleOptions.some((r) => r.id === CONTENT_EDITOR_ROLE_ID));
    assert.ok(roleOptions.some((r) => r.id === GALLERY_MANAGER_ROLE_ID));

    // 3. Association Admin creates Content Editor & Gallery Manager users cleanly
    const contentRes = await fetch(`${baseUrl}/api/admin/users`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${fullAssocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'District Content Editor',
        email: 'content@keonjharwushu.org',
        password: 'ContentUser123!',
        roleId: CONTENT_EDITOR_ROLE_ID,
      }),
    });
    assert.equal(contentRes.status, 201);
    const createdContent = await contentRes.json();
    assert.equal(createdContent.roleId, CONTENT_EDITOR_ROLE_ID);

    const galleryRes = await fetch(`${baseUrl}/api/admin/users`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${fullAssocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'District Gallery Manager',
        email: 'gallery@keonjharwushu.org',
        password: 'GalleryUser123!',
        roleId: GALLERY_MANAGER_ROLE_ID,
      }),
    });
    assert.equal(galleryRes.status, 201);
    const createdGallery = await galleryRes.json();
    assert.equal(createdGallery.roleId, GALLERY_MANAGER_ROLE_ID);

    // 4. Association Admin cannot delegate users.* or roles.* privileges to lower users or custom roles (403)
    const delegateUsersPerm = await fetch(`${baseUrl}/api/admin/users`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${fullAssocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Sub User Admin',
        email: 'sub-admin@keonjharwushu.org',
        password: 'SubAdmin123!',
        roleId: '',
        permissions: ['news.view', 'users.create'],
      }),
    });
    assert.equal(delegateUsersPerm.status, 403);

    const delegateRolePerm = await fetch(`${baseUrl}/api/admin/roles`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${fullAssocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Delegated Role Escalator',
        permissions: ['news.view', 'roles.edit'],
      }),
    });
    assert.equal(delegateRolePerm.status, 403);

    // 5. Association Admin cannot create Platform Admin, cannot create Association Admin, cannot delete higher user
    const createPlatformByAssoc = await fetch(`${baseUrl}/api/admin/users`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${fullAssocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Fake Platform',
        email: 'fake-owner@keonjharwushu.org',
        password: 'FakePassword123!',
        role: 'platform_admin',
      }),
    });
    assert.equal(createPlatformByAssoc.status, 403);

    const deleteHigherByAssoc = await fetch(`${baseUrl}/api/admin/users/platform-1`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${fullAssocToken}` },
    });
    assert.equal(deleteHigherByAssoc.status, 403);

    // 6. Independent user/role permissions: users.create alone permits create (201) while rejecting edit/delete/hide/role-create (403)
    const createOnlyOk = await fetch(`${baseUrl}/api/admin/users`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${createOnlyAssocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'News Assistant',
        email: 'news-assistant@keonjharwushu.org',
        password: 'AssistantPass123!',
        roleId: 'role-news-editor',
        permissions: ['news.view'],
      }),
    });
    assert.equal(createOnlyOk.status, 201);

    const editDenied = await fetch(`${baseUrl}/api/admin/users/${createdContent.id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${createOnlyAssocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Blocked Edit' }),
    });
    assert.equal(editDenied.status, 403);

    const deleteDenied = await fetch(`${baseUrl}/api/admin/users/${createdGallery.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${createOnlyAssocToken}` },
    });
    assert.equal(deleteDenied.status, 403);

    const roleCreateDenied = await fetch(`${baseUrl}/api/admin/roles`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${createOnlyAssocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Denied Role', permissions: ['news.view'] }),
    });
    assert.equal(roleCreateDenied.status, 403);

    // 7. GET /api/admin/permissions requires auth, returns full canonical catalog, and computes grantablePermissions server-side
    const unauthPerms = await fetch(`${baseUrl}/api/admin/permissions`);
    assert.equal(unauthPerms.status, 401);

    const platformPermsRes = await fetch(`${baseUrl}/api/admin/permissions`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert.equal(platformPermsRes.status, 200);
    const platformPermsBody = await platformPermsRes.json();
    assert.equal(platformPermsBody.assignablePermissions.length, ASSIGNABLE_PERMISSION_CODES.size);
    assert.equal(platformPermsBody.grantablePermissions.length, ASSIGNABLE_PERMISSION_CODES.size);
    assert.equal(platformPermsBody.categories.length, 7);
    const categorizedCodes = platformPermsBody.categories.flatMap((c) => c.items.map((i) => i.code));
    assert.equal(new Set(categorizedCodes).size, ASSIGNABLE_PERMISSION_CODES.size);
    assert.equal(platformPermsBody.hierarchy.isPlatformAdmin, true);
    assert.equal(platformPermsBody.fieldLimits.news.headline, 160);
    assert.equal(platformPermsBody.fieldLimits.siteConfig.aboutAssociation.purposeBody, 400);

    const assocPermsRes = await fetch(`${baseUrl}/api/admin/permissions`, {
      headers: { Authorization: `Bearer ${fullAssocToken}` },
    });
    assert.equal(assocPermsRes.status, 200);
    const assocPermsBody = await assocPermsRes.json();
    assert.equal(assocPermsBody.assignablePermissions.length, ASSIGNABLE_PERMISSION_CODES.size);
    assert.equal(assocPermsBody.fieldLimits.roles.name, 80);
    assert.equal(assocPermsBody.hierarchy.isPlatformAdmin, false);
    assert.ok(assocPermsBody.grantablePermissions.includes('news.view'));
    assert.ok(!assocPermsBody.grantablePermissions.some((p) => p.startsWith('users.')));
    assert.ok(!assocPermsBody.grantablePermissions.some((p) => p.startsWith('roles.')));
    assert.ok(!assocPermsBody.grantablePermissions.some((p) => p.startsWith('audit.')));
  } finally {
    server.close();
  }
});
