import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import AdminSidebar from '../components/admin/AdminSidebar';
import MyAccountCard from '../components/admin/MyAccountCard';
import PermissionSelector from '../components/admin/PermissionSelector';
import RoleSummaryCard from '../components/admin/RoleSummaryCard';
import RolesPanel from '../components/admin/RolesPanel';
import UsersPanel from '../components/admin/UsersPanel';
import {
  ALL_ASSIGNABLE_PERMISSIONS,
  ASSOCIATION_ADMIN_ROLE_ID,
  PERMISSION_CATEGORIES,
  canAssignRoleOption,
  canDelegatePermission,
  canManageTargetAccount,
  canViewTargetAccount,
  clearVisiblePermissions,
  computePermissionCounts,
  filterPermissionCategories,
  selectVisiblePermissions,
  summarizeRolePermissionDiff,
} from '../components/admin/adminPermissions';
import { getVisibleAdminTabs } from '../components/admin/adminSchemas';

describe('Admin hierarchy, roles, and permission matrix helpers', () => {
  it('maps 100% of ALL_ASSIGNABLE_PERMISSIONS cleanly into unique categories', () => {
    const categorizedCodes = PERMISSION_CATEGORIES.flatMap((cat) => cat.items.map((item) => item.code));
    expect(new Set(categorizedCodes).size).toBe(ALL_ASSIGNABLE_PERMISSIONS.length);
    for (const perm of ALL_ASSIGNABLE_PERMISSIONS) {
      expect(categorizedCodes).toContain(perm);
    }
  });

  it('filters permissions accurately by module, action, or keyword search', () => {
    const newsMatches = filterPermissionCategories(ALL_ASSIGNABLE_PERMISSIONS, 'news');
    expect(newsMatches).toHaveLength(1);
    expect(newsMatches[0].id).toBe('website-content');
    expect(newsMatches[0].visibleItems).toHaveLength(5);

    const galleryMatches = filterPermissionCategories(ALL_ASSIGNABLE_PERMISSIONS, 'gallery');
    expect(galleryMatches).toHaveLength(1);
    expect(galleryMatches[0].id).toBe('gallery-media');
    expect(galleryMatches[0].visibleItems).toHaveLength(15);

    const editMatches = filterPermissionCategories(ALL_ASSIGNABLE_PERMISSIONS, 'edit');
    expect(editMatches.every((cat) => cat.visibleItems.every((i) => i.code.endsWith('.edit')))).toBe(true);

    const deleteMatches = filterPermissionCategories(ALL_ASSIGNABLE_PERMISSIONS, 'delete');
    expect(deleteMatches.every((cat) => cat.visibleItems.every((i) => i.code.endsWith('.delete')))).toBe(true);
  });

  it('preserves hidden selections when selecting or clearing visible search results', () => {
    const initial = ['branding.edit', 'news.view', 'news.edit', 'events.create'];
    const newsVisible = filterPermissionCategories(ALL_ASSIGNABLE_PERMISSIONS, 'news')[0].visibleItems.map(
      (i) => i.code,
    );

    const afterSelectNews = selectVisiblePermissions(initial, newsVisible);
    expect(afterSelectNews).toContain('branding.edit');
    expect(afterSelectNews).toContain('events.create');
    expect(afterSelectNews).toContain('news.delete');

    const afterClearNews = clearVisiblePermissions(afterSelectNews, newsVisible);
    expect(afterClearNews).toEqual(['branding.edit', 'events.create']);
  });

  it('computes live overall, category, and role-override permission counts without double counting', () => {
    const counts = computePermissionCounts(['news.view', 'news.edit', 'events.view'], ALL_ASSIGNABLE_PERMISSIONS);
    expect(counts.selectedCount).toBe(3);
    expect(counts.totalCount).toBe(ALL_ASSIGNABLE_PERMISSIONS.length);
    expect(counts.byCategory['website-content']).toEqual({ selected: 3, total: 34 });
    expect(counts.byCategory['dojos-people']).toEqual({ selected: 0, total: 10 });

    const role = { id: 'role-news', name: 'News Editor', permissions: ['news.view', 'news.create', 'news.edit'] };
    const diff = summarizeRolePermissionDiff(['news.view', 'news.edit', 'events.view'], role);
    expect(diff.roleDefaultCount).toBe(3);
    expect(diff.effectiveCount).toBe(3);
    expect(diff.added).toEqual(['events.view']);
    expect(diff.removed).toEqual(['news.create']);
  });

  it('enforces admin hierarchy boundaries on role assignment and target account management', () => {
    const platformOwner = { id: 'p1', role: 'platform_admin', permissions: [] };
    const assocAdmin = {
      id: 'a1',
      role: 'district_admin',
      roleId: ASSOCIATION_ADMIN_ROLE_ID,
      permissions: ['news.view', 'news.edit', 'users.view', 'users.edit', 'roles.view'],
    };
    const peerAssoc = {
      id: 'a2',
      role: 'district_admin',
      roleId: ASSOCIATION_ADMIN_ROLE_ID,
      permissions: ['news.view'],
    };
    const lowerHelper = { id: 'l1', role: 'district_admin', roleId: 'role-custom', permissions: ['news.view'] };

    const sysAssocRole = {
      id: ASSOCIATION_ADMIN_ROLE_ID,
      name: 'Association Admin',
      isSystem: true,
      permissions: ['news.view'],
    };
    const customNewsRole = { id: 'role-custom', name: 'News Helper', isSystem: false, permissions: ['news.view'] };
    const lowerGalleryRole = {
      id: 'role-gallery-manager',
      name: 'Gallery Manager',
      isSystem: true,
      hierarchyLevel: 'lower_admin',
      permissions: ['gallery.view', 'photos.view'],
    };

    expect(canAssignRoleOption(platformOwner, sysAssocRole)).toBe(true);
    expect(canAssignRoleOption(assocAdmin, sysAssocRole)).toBe(false);
    expect(canAssignRoleOption(assocAdmin, customNewsRole)).toBe(true);
    expect(canAssignRoleOption(assocAdmin, lowerGalleryRole)).toBe(false);
    expect(
      canAssignRoleOption(
        { ...assocAdmin, permissions: ['gallery.view', 'photos.view', 'users.create'] },
        lowerGalleryRole,
      ),
    ).toBe(true);

    expect(canDelegatePermission(platformOwner, 'users.create')).toBe(true);
    expect(canDelegatePermission(assocAdmin, 'users.create')).toBe(false);
    expect(canDelegatePermission(assocAdmin, 'roles.view')).toBe(false);
    expect(canDelegatePermission(assocAdmin, 'news.edit')).toBe(true);

    expect(canManageTargetAccount(platformOwner, peerAssoc)).toBe(true);
    expect(canManageTargetAccount(assocAdmin, peerAssoc)).toBe(false);
    expect(canManageTargetAccount(assocAdmin, platformOwner)).toBe(false);
    expect(canManageTargetAccount(assocAdmin, lowerHelper)).toBe(true);
    expect(canManageTargetAccount(lowerHelper, assocAdmin)).toBe(false);

    expect(canViewTargetAccount(platformOwner, peerAssoc)).toBe(true);
    expect(canViewTargetAccount(assocAdmin, platformOwner)).toBe(false);
    expect(canViewTargetAccount(assocAdmin, peerAssoc)).toBe(false);
    expect(canViewTargetAccount(assocAdmin, lowerHelper)).toBe(true);
  });

  it('renders PermissionSelector, UsersPanel, and RolesPanel with hierarchy UI and live counts', () => {
    const selectorHtml = renderToStaticMarkup(
      createElement(PermissionSelector, {
        grantablePermissions: ALL_ASSIGNABLE_PERMISSIONS,
        selectedPermissions: ['news.view', 'events.view'],
        assignedRole: { id: 'role-1', name: 'Editor', permissions: ['news.view', 'news.create'] },
        showRoleSummary: true,
        onChange: () => {},
      }),
    );
    expect(selectorHtml).toContain(`Selected Permissions: 2 / ${ALL_ASSIGNABLE_PERMISSIONS.length}`);
    expect(selectorHtml).toContain('Website Content: 2/34');
    expect(selectorHtml).toContain('Search permissions');
    expect(selectorHtml).toContain('Select Category');
    expect(selectorHtml).toContain('Deselect All');
    expect(selectorHtml).toContain('+1 added, -1 removed');

    const platformUser = { id: 'p1', role: 'platform_admin', permissions: [] };
    const usersHtml = renderToStaticMarkup(createElement(UsersPanel, { user: platformUser }));
    expect(usersHtml).toContain('Role Type');
    expect(usersHtml).toContain(`Selected Permissions: 0 / ${ALL_ASSIGNABLE_PERMISSIONS.length}`);
    expect(usersHtml).toContain('Hierarchy: Platform Admin');

    const assocAdminUser = {
      id: 'a1',
      role: 'district_admin',
      roleId: ASSOCIATION_ADMIN_ROLE_ID,
      permissions: ['news.view', 'news.create', 'users.view', 'users.create'],
    };
    const assocUsersHtml = renderToStaticMarkup(createElement(UsersPanel, { user: assocAdminUser }));
    expect(assocUsersHtml).toContain('Selected Permissions: 0 / 2');
    expect(assocUsersHtml).toContain('users.create — Not authorized to grant');

    const assocTabs = getVisibleAdminTabs(assocAdminUser).map((t) => t.id);
    expect(assocTabs).toContain('users');
    expect(assocTabs).not.toContain('roles');

    const assocWithBoth = { ...assocAdminUser, permissions: ['users.view', 'roles.view'] };
    const bothTabs = getVisibleAdminTabs(assocWithBoth).map((t) => t.id);
    expect(bothTabs).toContain('users');
    expect(bothTabs).toContain('roles');

    const rolesListHtml = renderToStaticMarkup(createElement(RolesPanel, { user: platformUser }));
    expect(rolesListHtml).toContain('+ Add Role');

    const rolesHtml = renderToStaticMarkup(createElement(RolesPanel, { user: platformUser, defaultShowForm: true }));
    expect(rolesHtml).toContain('Create Custom Role');
    expect(rolesHtml).toContain(`Selected Permissions: 0 / ${ALL_ASSIGNABLE_PERMISSIONS.length}`);

    const systemRoleCardHtml = renderToStaticMarkup(
      createElement(RoleSummaryCard, {
        role: {
          id: ASSOCIATION_ADMIN_ROLE_ID,
          name: 'Association Admin',
          description: 'Website content role',
          isSystem: true,
          peopleCount: 2,
          permissions: ['news.view', 'events.view'],
        },
        canEdit: true,
      }),
    );
    expect(systemRoleCardHtml).toContain('System / Predefined');
    expect(systemRoleCardHtml).toContain('Protected System Role');
    expect(systemRoleCardHtml).toContain(`Assigned Users: 2 · Permissions: 2 / ${ALL_ASSIGNABLE_PERMISSIONS.length}`);

    const customRoleCardHtml = renderToStaticMarkup(
      createElement(RoleSummaryCard, {
        role: {
          id: 'role-news',
          name: 'News Editor',
          description: 'News only',
          isSystem: false,
          peopleCount: 1,
          permissions: ['news.view', 'news.edit'],
        },
        canEdit: true,
        canDelete: true,
        reassignTargets: [{ id: 'role-other', name: 'Other Role', permissions: ['events.view'] }],
      }),
    );
    expect(customRoleCardHtml).toContain('Custom Role');
    expect(customRoleCardHtml).toContain('Delete');
    expect(customRoleCardHtml).toContain('View Permissions');
  });

  it('renders fixed AdminSidebar with scrollable nav groups, fixed bottom utilities, and dynamic user footer', () => {
    const assocUser = {
      id: 'a1',
      name: 'Shreya Mahato',
      email: 'shreya@keonjharwushu.org',
      role: 'district_admin',
      roleId: ASSOCIATION_ADMIN_ROLE_ID,
      permissions: ['news.view', 'dojos.view', 'gallery.view', 'users.view', 'roles.view', 'branding.view'],
      isActive: true,
    };
    const assocTabs = getVisibleAdminTabs(assocUser);
    const sidebarHtml = renderToStaticMarkup(
      createElement(AdminSidebar, {
        user: assocUser,
        tabs: assocTabs,
        currentTabId: 'news',
        activeUtility: '',
        mobileOpen: false,
        onCloseMobile: () => {},
        onSelectTab: () => {},
        onSelectUtility: () => {},
        onLogout: () => {},
      }),
    );

    expect(sidebarHtml).toContain('overflow-y-auto');
    expect(sidebarHtml).toContain('CMS Navigation');
    expect(sidebarHtml).not.toContain('kdwa-emblem.svg');
    expect(sidebarHtml).not.toContain('Keonjhar Wushu');
    expect(sidebarHtml).toContain('Website Content');
    expect(sidebarHtml).toContain('Dojos &amp; People');
    expect(sidebarHtml).toContain('Gallery');
    expect(sidebarHtml).toContain('Settings &amp; Access');
    expect(sidebarHtml).toContain('aria-current="page"');
    expect(sidebarHtml).toContain('Settings');
    expect(sidebarHtml).toContain('My Account');
    expect(sidebarHtml).toContain('Change Password');
    expect(sidebarHtml).toContain('Sign Out');
    expect(sidebarHtml).toContain('Shreya Mahato');
    expect(sidebarHtml).toContain('shreya@keonjharwushu.org');
    expect(sidebarHtml).toContain('Association Admin');

    const limitedUser = {
      id: 'l1',
      name: 'News Writer',
      email: 'writer@keonjharwushu.org',
      role: 'district_admin',
      roleId: 'role-news',
      permissions: ['news.view'],
    };
    const limitedSidebar = renderToStaticMarkup(
      createElement(AdminSidebar, {
        user: limitedUser,
        tabs: getVisibleAdminTabs(limitedUser),
        currentTabId: 'news',
        activeUtility: 'account',
        mobileOpen: false,
        onCloseMobile: () => {},
        onSelectTab: () => {},
        onSelectUtility: () => {},
        onLogout: () => {},
      }),
    );
    expect(limitedSidebar).not.toContain('>Settings<');
    expect(limitedSidebar).not.toContain('>Users<');
    expect(limitedSidebar).not.toContain('>Roles<');
    expect(limitedSidebar).toContain('My Account');
    expect(limitedSidebar).toContain('Change Password');
    expect(limitedSidebar).toContain('Sign Out');

    const accountHtml = renderToStaticMarkup(createElement(MyAccountCard, { user: assocUser }));
    expect(accountHtml).toContain('Shreya Mahato');
    expect(accountHtml).toContain('shreya@keonjharwushu.org');
    expect(accountHtml).toContain('Association Admin');
    expect(accountHtml).toContain(`Effective Permissions (6 / ${ALL_ASSIGNABLE_PERMISSIONS.length})`);
  });
});
