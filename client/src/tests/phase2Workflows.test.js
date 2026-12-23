import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import AuditLogPanel from '../components/admin/AuditLogPanel';
import AdminFieldInput from '../components/admin/AdminFieldInput';
import ChangePasswordCard from '../components/admin/ChangePasswordCard';
import MyAccountCard from '../components/admin/MyAccountCard';
import PermissionSelector from '../components/admin/PermissionSelector';
import RolesPanel from '../components/admin/RolesPanel';
import { ALL_ASSIGNABLE_PERMISSIONS, PERMISSION_CATEGORIES } from '../components/admin/adminPermissions';
import { getVisibleAdminTabs } from '../components/admin/adminSchemas';
import { ToastProvider } from '../components/common/ToastContext';
import { clearFormDraft, readFormDraft, sanitizeDraftData, writeFormDraft } from '../hooks/useFormDraft';

describe('Phase 2 workflows: categories, audit UI, mandatory password, email change, drafts, and toasts', () => {
  it('organizes all 81 permissions cleanly across the 7 logical categories', () => {
    expect(PERMISSION_CATEGORIES.map((c) => c.label)).toEqual([
      'User Accounts',
      'Roles & Permissions',
      'Website Content',
      'Dojos & People',
      'Gallery & Media',
      'Website Settings',
      'Audit Log',
    ]);
    const codes = PERMISSION_CATEGORIES.flatMap((c) => c.items.map((i) => i.code));
    expect(new Set(codes).size).toBe(ALL_ASSIGNABLE_PERMISSIONS.length);
    expect(codes).toContain('audit.view');
  });

  it('shows disabled restricted permissions with explanation and restricts audit-log tab to audit.view', () => {
    const html = renderToStaticMarkup(
      createElement(PermissionSelector, {
        grantablePermissions: ['news.view', 'news.create'],
        selectedPermissions: ['news.view'],
        showRestrictedDisabled: true,
        onChange: () => {},
      }),
    );
    expect(html).toContain('Disabled permissions are outside your authority');
    expect(html).toContain('disabled=""');
    expect(html).toContain('Selected Permissions: 1 / 2');

    const withAudit = getVisibleAdminTabs({ id: 'u1', role: 'district_admin', permissions: ['audit.view'] }).map(
      (t) => t.id,
    );
    const withoutAudit = getVisibleAdminTabs({ id: 'u2', role: 'district_admin', permissions: ['news.view'] }).map(
      (t) => t.id,
    );
    expect(withAudit).toContain('audit-log');
    expect(withoutAudit).not.toContain('audit-log');
  });

  it('strips sensitive fields from form drafts and respects expiry and version keys', () => {
    const sanitized = sanitizeDraftData({
      name: 'News Editor',
      password: 'SecretPassword1!',
      currentPassword: 'OldPassword1!',
      newPassword: 'NewPassword1!',
      recoveryKey: 'rk-secret',
      token: 'jwt-123',
      code: '123456',
      permissions: ['news.view'],
    });
    expect(sanitized).toEqual({ name: 'News Editor', permissions: ['news.view'] });

    const mem = new Map();
    globalThis.window = {
      localStorage: {
        getItem: (k) => mem.get(k) ?? null,
        setItem: (k, v) => mem.set(k, v),
        removeItem: (k) => mem.delete(k),
      },
    };
    try {
      writeFormDraft({
        userId: 'u1',
        scopeKey: 'role-create',
        data: { name: 'Gallery Helper', password: 'ignored' },
        versionKey: 'v1',
        now: 1000,
      });
      expect(readFormDraft({ userId: 'u1', scopeKey: 'role-create', versionKey: 'v1', now: 2000 })).toEqual({
        name: 'Gallery Helper',
      });
      expect(readFormDraft({ userId: 'u1', scopeKey: 'role-create', versionKey: 'v2', now: 2000 })).toBeNull();
      writeFormDraft({ userId: 'u1', scopeKey: 'role-create', data: { name: 'Expired' }, now: 1000 });
      expect(readFormDraft({ userId: 'u1', scopeKey: 'role-create', ttlMs: 500, now: 2000 })).toBeNull();
      writeFormDraft({ userId: 'u1', scopeKey: 'role-create', data: { name: 'Clean' }, now: 1000 });
      clearFormDraft({ userId: 'u1', scopeKey: 'role-create' });
      expect(readFormDraft({ userId: 'u1', scopeKey: 'role-create', now: 1100 })).toBeNull();
    } finally {
      delete globalThis.window;
    }
  });

  it('renders mandatory first-login password screen, email change UI, effective role summary, AuditLogPanel, and ToastProvider', () => {
    const mandatoryHtml = renderToStaticMarkup(createElement(ChangePasswordCard, { mandatory: true }));
    expect(mandatoryHtml).toContain('Set New Password Required');
    expect(mandatoryHtml).toContain('temporary password');
    expect(mandatoryHtml).toContain('Show current password');
    expect(mandatoryHtml).toContain('Show new password');
    expect(mandatoryHtml).toContain('Show confirm password');
    expect(mandatoryHtml).not.toContain('>Close<');

    const customSelectHtml = renderToStaticMarkup(
      createElement(AdminFieldInput, {
        field: {
          name: 'category',
          label: 'Category',
          type: 'select',
          options: ['Facility', 'General'],
          allowCustomOption: true,
          required: true,
        },
        value: 'Special Camp',
        extraOptions: ['District Camp'],
        onChange: () => {},
      }),
    );
    expect(customSelectHtml).toContain('Other (Add new...)');
    expect(customSelectHtml).toContain('District Camp');
    expect(customSelectHtml).toContain('Special Camp');

    const customCheckboxHtml = renderToStaticMarkup(
      createElement(AdminFieldInput, {
        field: {
          name: 'trainingStyles',
          label: 'Training Styles',
          type: 'checkboxGroup',
          options: ['Taolu', 'Sanda'],
          allowCustomOption: true,
          required: true,
        },
        value: ['Taolu', 'Kickboxing'],
        extraOptions: ['Wing Chun'],
        onChange: () => {},
      }),
    );
    expect(customCheckboxHtml).toContain('Others');
    expect(customCheckboxHtml).toContain('Wing Chun');
    expect(customCheckboxHtml).toContain('Kickboxing');

    const accountHtml = renderToStaticMarkup(
      createElement(MyAccountCard, {
        user: { id: 'u1', name: 'Shreya', email: 'shreya@keonjharwushu.org', role: 'district_admin', permissions: [] },
      }),
    );
    expect(accountHtml).toContain('Change Email');
    expect(accountHtml).toContain('Request Email Verification');

    const rolesHtml = renderToStaticMarkup(
      createElement(RolesPanel, { user: { id: 'p1', role: 'platform_admin', permissions: [] }, defaultShowForm: true }),
    );
    expect(rolesHtml).toContain('Effective Permissions Summary');

    const auditHtml = renderToStaticMarkup(createElement(AuditLogPanel));
    expect(auditHtml).toContain('Audit Log');
    expect(auditHtml).toContain('Apply Filters');
    expect(auditHtml).toContain('All Statuses');

    const toastWrap = renderToStaticMarkup(createElement(ToastProvider, null, createElement('div', null, 'Wrapped')));
    expect(toastWrap).toContain('Wrapped');
  });
});
