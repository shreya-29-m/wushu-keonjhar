import assert from 'node:assert/strict';
import test from 'node:test';
import { ASSIGNABLE_PERMISSION_CODES, ASSOCIATION_ADMIN_ROLE_ID } from '../src/middleware/auth.js';
import { CONTENT_EDITOR_ROLE_ID, GALLERY_MANAGER_ROLE_ID } from '../src/seed/baselineRolesData.js';
import { createHierarchyServer } from './helpers/hierarchyFixtures.js';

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
