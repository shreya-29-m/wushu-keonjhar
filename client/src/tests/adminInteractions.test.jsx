// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CollectionCrudPanel from '../components/admin/CollectionCrudPanel';
import RolesPanel from '../components/admin/RolesPanel';
import { ADMIN_COLLECTIONS } from '../components/admin/adminCollectionSchemas';
import AdminLoginPage from '../pages/admin/AdminLoginPage';
import { clearHomeCache } from '../services/siteConfigService';

const NEWS_COLLECTION = ADMIN_COLLECTIONS.find((c) => c.key === 'news');

const SAMPLE_CATALOG = {
  assignablePermissions: ['news.view', 'news.create', 'roles.view'],
  grantablePermissions: ['news.view', 'news.create', 'roles.view'],
  categories: [
    {
      id: 'news',
      label: 'News & Events',
      items: [
        { code: 'news.view', label: 'View News' },
        { code: 'news.create', label: 'Create News' },
      ],
    },
  ],
  hierarchy: { isPlatformAdmin: true },
  fieldLimits: { news: { headline: 160 }, roles: { name: 80, description: 240 } },
};

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => 'application/json' },
    json: async () => body,
  };
}

describe('Admin UI RTL interaction tests', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    clearHomeCache();
    window.localStorage?.clear?.();
    vi.stubEnv('VITE_API_URL', 'https://api.example.test');
  });

  afterEach(() => {
    cleanup();
    clearHomeCache();
    window.localStorage?.clear?.();
    vi.unstubAllEnvs();
    globalThis.fetch = originalFetch;
  });

  it('validates login inputs, shows server errors, toggles password visibility, and navigates on success', async () => {
    globalThis.fetch = vi.fn(async (url, init) => {
      if (String(url).endsWith('/public/home')) {
        return jsonResponse({ siteConfig: { branding: { associationFullName: 'KDWA' } } });
      }
      if (String(url).endsWith('/auth/login')) {
        const body = JSON.parse(init.body);
        if (body.password === 'wrong-pass') {
          return jsonResponse({ error: 'Invalid email or password.' }, 401);
        }
        return jsonResponse({
          token: 'jwt-valid',
          user: { id: 'u1', name: 'Admin', email: body.email, role: 'district_admin', permissions: [] },
        });
      }
      return jsonResponse({});
    });

    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <Routes>
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<p>Admin Dashboard Loaded</p>} />
        </Routes>
      </MemoryRouter>,
    );

    const emailInput = screen.getByLabelText(/Email Address/i);
    const passwordInput = screen.getByLabelText(/^Password/i);
    expect(emailInput.required).toBe(true);
    expect(emailInput.type).toBe('email');
    expect(passwordInput.required).toBe(true);
    expect(passwordInput.type).toBe('password');

    fireEvent.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput.type).toBe('text');

    fireEvent.change(emailInput, { target: { value: '  admin@keonjharwushu.org  ' } });
    fireEvent.change(passwordInput, { target: { value: 'wrong-pass' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('Invalid email or password.');
    });
    expect(screen.queryByText('Admin Dashboard Loaded')).toBeNull();

    fireEvent.change(passwordInput, { target: { value: 'CorrectPass123!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => {
      expect(screen.getByText('Admin Dashboard Loaded')).toBeTruthy();
    });
    const loginCalls = globalThis.fetch.mock.calls.filter(([u]) => String(u).endsWith('/auth/login'));
    expect(loginCalls).toHaveLength(2);
    expect(JSON.parse(loginCalls[1][1].body)).toEqual({
      email: 'admin@keonjharwushu.org',
      password: 'CorrectPass123!',
    });
  });

  it('hides unauthorized admin actions in CollectionCrudPanel and RolesPanel while enabling permitted workflows', async () => {
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).endsWith('/admin/news')) {
        return jsonResponse([
          { id: 'news-1', headline: 'Winter Taolu Camp', publishDate: '2026-12-01', isVisible: true },
        ]);
      }
      if (String(url).endsWith('/admin/roles')) {
        return jsonResponse([
          {
            id: 'role-custom-1',
            name: 'Media Reviewer',
            isSystem: false,
            permissions: ['news.view'],
          },
        ]);
      }
      return jsonResponse([]);
    });

    const viewOnlyUser = { id: 'viewer-1', role: 'district_admin', permissions: ['news.view', 'roles.view'] };
    const { rerender } = render(<CollectionCrudPanel collection={NEWS_COLLECTION} user={viewOnlyUser} />);

    await waitFor(() => {
      expect(screen.getByText('Winter Taolu Camp')).toBeTruthy();
    });
    expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Hide' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Create Entry' })).toBeNull();

    const fullNewsUser = {
      id: 'editor-1',
      role: 'district_admin',
      permissions: ['news.view', 'news.create', 'news.edit', 'news.hide', 'news.delete'],
    };
    rerender(<CollectionCrudPanel collection={NEWS_COLLECTION} user={fullNewsUser} />);

    expect(screen.getByRole('button', { name: 'Edit' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Hide' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Create Entry' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '+ Create New' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('button', { name: 'Create Entry' })).toBeTruthy();

    rerender(<RolesPanel user={viewOnlyUser} permissionsCatalog={SAMPLE_CATALOG} />);
    await waitFor(() => {
      expect(screen.getByText('Media Reviewer')).toBeTruthy();
    });
    expect(screen.queryByRole('button', { name: '+ Add Role' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();
  });

  it('displays server validation errors in CMS forms without discarding entered input and recovers on retry', async () => {
    const storedNews = [];
    let attempt = 0;

    globalThis.fetch = vi.fn(async (url, init) => {
      if (String(url).endsWith('/admin/news') && (!init?.method || init.method === 'GET')) {
        return jsonResponse([...storedNews]);
      }
      if (String(url).endsWith('/admin/news') && init?.method === 'POST') {
        attempt += 1;
        if (attempt === 1) {
          return jsonResponse({ error: 'Headline exceeds maximum length of 160 characters.' }, 400);
        }
        const payload = JSON.parse(init.body);
        const created = { id: 'news-created-1', ...payload, isVisible: true };
        storedNews.push(created);
        return jsonResponse(created, 201);
      }
      return jsonResponse({});
    });

    const user = { id: 'cms-editor-1', role: 'district_admin', permissions: ['news.view', 'news.create'] };
    render(<CollectionCrudPanel collection={NEWS_COLLECTION} user={user} />);

    await waitFor(() => {
      expect(screen.getByText('No records found.')).toBeTruthy();
    });

    const headlineInput = screen.getByLabelText(/Headline/i);
    const dateInput = screen.getByLabelText(/Publish Date/i);
    fireEvent.change(headlineInput, { target: { value: 'Keonjhar District Championship Announcement' } });
    fireEvent.change(dateInput, { target: { value: '2026-12-20' } });

    fireEvent.click(screen.getByRole('button', { name: 'Create Entry' }));

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('Headline exceeds maximum length of 160 characters.');
    });
    expect(headlineInput.value).toBe('Keonjhar District Championship Announcement');

    fireEvent.click(screen.getByRole('button', { name: 'Create Entry' }));

    await waitFor(() => {
      expect(screen.getByText('Keonjhar District Championship Announcement')).toBeTruthy();
    });
    expect(screen.getByRole('status').textContent).toContain('Created "Keonjhar District Championship Announcement"');
  });
});
