import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import ChangePasswordCard from '../components/admin/ChangePasswordCard';
import { canAccessSiteConfigSection, getVisibleAdminTabs, hasPermission } from '../components/admin/adminSchemas';
import {
  SITE_CONFIG_SECTIONS,
  siteConfigFormToPayload,
  siteConfigSectionToForm,
} from '../components/admin/siteConfigSchemas';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminLoginPage from '../pages/admin/AdminLoginPage';
import {
  changeAdminPassword,
  deleteAdminMessage,
  listAdminCollection,
  listAdminMessages,
  loginAdmin,
  toggleAdminItemVisibility,
} from '../services/adminService';

describe('M11-T3 Admin UI, permissions, and service', () => {
  it('filters CMS tabs strictly by role permissions', () => {
    const editor = {
      id: 'u1',
      role: 'district_admin',
      permissions: ['news.view', 'messages.view'],
    };
    const editorTabs = getVisibleAdminTabs(editor).map((t) => t.id);
    expect(editorTabs).toEqual(['news', 'messages']);

    const owner = { id: 'u2', role: 'platform_admin', permissions: [] };
    const ownerTabs = getVisibleAdminTabs(owner).map((t) => t.id);
    expect(ownerTabs).toContain('site-config');
    expect(ownerTabs).toContain('sponsors');
    expect(ownerTabs).toContain('messages');
    expect(hasPermission(owner, 'sponsors.delete')).toBe(true);
    expect(hasPermission(editor, 'sponsors.delete')).toBe(false);
  });

  it('calls admin auth, collection, visibility, and messages endpoints properly', async () => {
    const calls = [];
    const mockFetch = async (url, init) => {
      calls.push({ url, method: init.method, auth: init.headers?.Authorization });
      return {
        ok: true,
        status: 200,
        headers: { get: () => 'application/json' },
        json: async () => ({ token: 'jwt-123', deleted: true, items: [] }),
      };
    };

    const opts = { baseUrl: 'http://localhost:4000/api', fetchImpl: mockFetch, token: 'jwt-123' };
    await loginAdmin({ email: 'admin@keonjharwushu.org', password: 'secret' }, opts);
    await listAdminCollection('news', opts);
    await toggleAdminItemVisibility('news', 'news-1', false, opts);
    await listAdminMessages(opts);
    await deleteAdminMessage('msg-1', opts);
    await changeAdminPassword({ currentPassword: 'old', newPassword: 'newStrongPassword1!' }, opts);

    expect(calls[0].url).toBe('http://localhost:4000/api/auth/login');
    expect(calls[1].url).toBe('http://localhost:4000/api/admin/news');
    expect(calls[1].auth).toBe('Bearer jwt-123');
    expect(calls[2].method).toBe('PATCH');
    expect(calls[3].url).toBe('http://localhost:4000/api/admin/messages');
    expect(calls[4].method).toBe('DELETE');
    expect(calls[5].url).toBe('http://localhost:4000/api/auth/change-password');
    expect(calls[5].method).toBe('POST');
  });

  it('exposes platformSettings only to platform_admin and maps nested SiteConfig form data', () => {
    const editor = { id: 'u1', role: 'district_admin', permissions: ['contact.view', 'contact.edit'] };
    const owner = { id: 'u2', role: 'platform_admin', permissions: [] };
    const platformSection = SITE_CONFIG_SECTIONS.find((s) => s.key === 'platformSettings');
    const contactSection = SITE_CONFIG_SECTIONS.find((s) => s.key === 'contactOffice');

    expect(platformSection).toBeDefined();
    expect(canAccessSiteConfigSection(editor, platformSection, 'view')).toBe(false);
    expect(canAccessSiteConfigSection(owner, platformSection, 'edit')).toBe(true);
    expect(contactSection.fields.some((f) => f.name === 'officeAddressLines')).toBe(true);

    const form = siteConfigSectionToForm('platformSettings', {
      associationLogo: '',
      sponsorsStripVisibility: { showSupportedBySponsorsStrip: false, heading: 'Partners' },
      homeCardCounts: { latestNews: 3, upcomingEvents: 4, videoHighlights: 3, faqsPreview: 5 },
    });
    expect(form.showSupportedBySponsorsStrip).toBe(false);
    const payload = siteConfigFormToPayload('platformSettings', { ...form, latestNewsCount: 6 });
    expect(payload.homeCardCounts.latestNews).toBe(6);

    const contactPayload = siteConfigFormToPayload('contactOffice', {
      officeAddressLines: ['Line 1', '  ', 'Line 2'],
    });
    expect(contactPayload.officeAddressLines).toEqual(['Line 1', 'Line 2']);
  });

  it('renders AdminLoginPage, AdminDashboardPage, and ChangePasswordCard cleanly', () => {
    const loginHtml = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(AdminLoginPage)));
    expect(loginHtml).toContain('KDWA Admin Sign In');
    expect(loginHtml).toContain('type="email"');
    expect(loginHtml).toContain('type="password"');

    const dashHtml = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(AdminDashboardPage)));
    expect(dashHtml).toContain('Admin Dashboard');
    expect(dashHtml).toContain('Administrator Sign-In Required');

    const pwHtml = renderToStaticMarkup(createElement(ChangePasswordCard));
    expect(pwHtml).toContain('Change Account Password');
    expect(pwHtml).toContain('Update Password');
  });
});
