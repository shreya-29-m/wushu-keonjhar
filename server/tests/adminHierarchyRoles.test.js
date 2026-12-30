import assert from 'node:assert/strict';
import test from 'node:test';
import { ASSIGNABLE_PERMISSION_CODES, ASSOCIATION_ADMIN_ROLE_ID } from '../src/middleware/auth.js';
import { ASSOCIATION_ADMIN_DEFAULT_PERMISSIONS, PREDEFINED_SYSTEM_ROLES } from '../src/seed/baselineRolesData.js';
import { ensurePredefinedSystemRoles } from '../src/seed/seedData.js';
import { createHierarchyServer } from './helpers/hierarchyFixtures.js';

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
