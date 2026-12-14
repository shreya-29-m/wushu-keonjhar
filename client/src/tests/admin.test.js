import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { getVisibleAdminTabs, hasPermission } from '../components/admin/adminSchemas';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminLoginPage from '../pages/admin/AdminLoginPage';
import {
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

    expect(calls[0].url).toBe('http://localhost:4000/api/auth/login');
    expect(calls[1].url).toBe('http://localhost:4000/api/admin/news');
    expect(calls[1].auth).toBe('Bearer jwt-123');
    expect(calls[2].method).toBe('PATCH');
    expect(calls[3].url).toBe('http://localhost:4000/api/admin/messages');
    expect(calls[4].method).toBe('DELETE');
  });

  it('renders AdminLoginPage and unauthenticated AdminDashboardPage cleanly', () => {
    const loginHtml = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(AdminLoginPage)));
    expect(loginHtml).toContain('KDWA Admin Sign In');
    expect(loginHtml).toContain('type="email"');
    expect(loginHtml).toContain('type="password"');

    const dashHtml = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(AdminDashboardPage)));
    expect(dashHtml).toContain('Admin Dashboard');
    expect(dashHtml).toContain('Administrator Sign-In Required');
  });
});
