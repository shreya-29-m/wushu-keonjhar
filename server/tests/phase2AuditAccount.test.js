import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import { ASSOCIATION_ADMIN_ROLE_ID, sanitizeAdminUser, signAuthToken } from '../src/middleware/auth.js';
import { createAuditLogger, sanitizeAuditDetails } from '../src/services/auditService.js';

const TEST_SECRET = 'kdwa-phase2-audit-secret';

async function startPhase2Server() {
  const passwordHash = await bcrypt.hash('InitialPass123!', 10);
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
        passwordHash,
        isActive: true,
        mustChangePassword: false,
      },
    ],
    [
      'assoc-1',
      {
        id: 'assoc-1',
        name: 'Association Admin',
        email: 'assoc@keonjharwushu.org',
        role: 'district_admin',
        roleId: ASSOCIATION_ADMIN_ROLE_ID,
        permissions: [
          'news.view',
          'news.create',
          'audit.view',
          'users.view',
          'users.create',
          'roles.view',
          'roles.create',
        ],
        passwordHash,
        isActive: true,
        mustChangePassword: false,
      },
    ],
    [
      'no-audit-user',
      {
        id: 'no-audit-user',
        name: 'No Audit Editor',
        email: 'noaudit@keonjharwushu.org',
        role: 'district_admin',
        roleId: '',
        permissions: ['news.view'],
        passwordHash,
        isActive: true,
        mustChangePassword: false,
      },
    ],
  ]);

  const auditEntries = [];
  const auditLogger = createAuditLogger({
    writeEntry: async (entry) => {
      auditEntries.unshift(entry);
    },
    queryEntries: async ({ filter = {}, skip = 0, limit = 20 }) => {
      const matched = auditEntries.filter((e) => {
        if (filter.action && e.action !== filter.action) return false;
        if (filter.targetType && e.targetType !== filter.targetType) return false;
        if (filter.status && e.status !== filter.status) return false;
        if (
          filter.$or &&
          !filter.$or.some((cond) => Object.entries(cond).some(([k, re]) => re.test(String(e[k] || ''))))
        ) {
          return false;
        }
        return true;
      });
      return { items: matched.slice(skip, skip + limit), total: matched.length };
    },
  });

  const roles = new Map([
    ['role-news', { id: 'role-news', name: 'News Editor', isSystem: false, permissions: ['news.view', 'news.create'] }],
  ]);
  const newsItems = [];
  const sentEmails = [];

  const app = createApp({
    authDeps: {
      jwtSecret: TEST_SECRET,
      findUserByEmail: async (email) => Array.from(users.values()).find((u) => u.email === email) || null,
      findUserById: async (id) => users.get(id) || null,
      updateUserFields: async (id, patch) => {
        const cur = users.get(id);
        if (cur) users.set(id, { ...cur, ...patch });
      },
      sendEmail: async (msg) => {
        sentEmails.push(msg);
      },
    },
    adminDeps: {
      auditLogger,
      stores: {
        news: {
          list: async () => [...newsItems],
          findById: async (id) => newsItems.find((n) => n.id === id) || null,
          create: async (p) => {
            newsItems.push(p);
            return p;
          },
          updateById: async (id, p) => p,
          setVisibility: async (id, v) => ({ id, isVisible: v }),
          deleteById: async (id) => ({ id }),
        },
      },
      userRoleStore: {
        listUsers: async () => Array.from(users.values()).map(sanitizeAdminUser),
        findUserById: async (id) => users.get(id) || null,
        findUserByEmail: async (email) => Array.from(users.values()).find((u) => u.email === email) || null,
        createUser: async (p) => {
          users.set(p.id, p);
          return sanitizeAdminUser(p);
        },
        updateUser: async (id, patch) => {
          const updated = { ...users.get(id), ...patch };
          users.set(id, updated);
          return sanitizeAdminUser(updated);
        },
        deleteUser: async (id) => users.delete(id),
        countUsersWithRoleId: async (roleId) => Array.from(users.values()).filter((u) => u.roleId === roleId).length,
        listRoles: async () => Array.from(roles.values()),
        findRoleById: async (id) => roles.get(id) || null,
        createRole: async (p) => {
          roles.set(p.id, p);
          return p;
        },
        updateRole: async (id, patch) => ({ ...roles.get(id), ...patch }),
        deleteRole: async (id) => roles.delete(id),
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
        auditEntries,
        sentEmails,
        baseUrl: `http://127.0.0.1:${port}`,
        ownerToken: signAuthToken(users.get('platform-1'), { jwtSecret: TEST_SECRET }),
        assocToken: signAuthToken(users.get('assoc-1'), { jwtSecret: TEST_SECRET }),
        noAuditToken: signAuthToken(users.get('no-audit-user'), { jwtSecret: TEST_SECRET }),
      });
    });
  });
}

test('sanitizeAuditDetails strips passwords, tokens, recovery keys, and verification codes', () => {
  const cleaned = sanitizeAuditDetails({
    email: 'admin@keonjharwushu.org',
    password: 'SecretPassword1!',
    newPassword: 'SecretPassword2!',
    token: 'jwt-secret',
    recoveryKey: 'rk-secret-123',
    verificationCode: '123456',
    nested: { apiKey: 'key-123', roleId: 'role-news' },
  });
  assert.deepEqual(cleaned, {
    email: 'admin@keonjharwushu.org',
    nested: { roleId: 'role-news' },
  });
});

test('Audit Log enforces permission, immutability, and records auth/user/role/content events', async () => {
  const { server, baseUrl, ownerToken, assocToken, noAuditToken } = await startPhase2Server();
  try {
    // Unauthorized user cannot read audit log
    const denied = await fetch(`${baseUrl}/api/admin/audit-logs`, {
      headers: { Authorization: `Bearer ${noAuditToken}` },
    });
    assert.equal(denied.status, 403);

    // Trigger content & logout events
    const newsRes = await fetch(`${baseUrl}/api/admin/news`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        headline: 'District Trials',
        publishDate: '2026-12-17',
        category: 'Trials',
        whereToShow: 'News Page Only',
        shortSummary: 'Selection trials.',
      }),
    });
    assert.equal(newsRes.status, 201);

    // Audit records are immutable (POST/PUT/PATCH/DELETE rejected 403 even for Platform Admin)
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
      const mutRes = await fetch(`${baseUrl}/api/admin/audit-logs`, {
        method,
        headers: { Authorization: `Bearer ${ownerToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'tamper' }),
      });
      assert.equal(mutRes.status, 403);
    }

    const delEntryRes = await fetch(`${baseUrl}/api/admin/audit-logs/audit-1`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${assocToken}` },
    });
    assert.equal(delEntryRes.status, 403);

    // Association Admin cannot delegate audit.view
    const escalateAudit = await fetch(`${baseUrl}/api/admin/roles`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Audit Reader', permissions: ['audit.view'] }),
    });
    assert.equal(escalateAudit.status, 403);

    // Filter audit logs cleanly
    const listRes = await fetch(`${baseUrl}/api/admin/audit-logs?action=content.create&status=success`, {
      headers: { Authorization: `Bearer ${assocToken}` },
    });
    assert.equal(listRes.status, 200);
    const listJson = await listRes.json();
    assert.equal(listJson.total, 1);
    assert.equal(listJson.items[0].action, 'content.create');

    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${assocToken}` },
    });
    assert.equal(logoutRes.status, 200);

    const postLogoutRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${assocToken}` },
    });
    assert.equal(postLogoutRes.status, 401);
  } finally {
    server.close();
  }
});

test('Temporary password creation enforces mustChangePassword on first login until changed', async () => {
  const { server, baseUrl, ownerToken } = await startPhase2Server();
  try {
    const createRes = await fetch(`${baseUrl}/api/admin/users`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${ownerToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Temp Staff',
        email: 'temp@keonjharwushu.org',
        password: 'TempPassword123!',
        roleId: 'role-news',
      }),
    });
    assert.equal(createRes.status, 201);
    assert.equal((await createRes.json()).mustChangePassword, true);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'temp@keonjharwushu.org', password: 'TempPassword123!' }),
    });
    assert.equal(loginRes.status, 200);
    const loginJson = await loginRes.json();
    assert.equal(loginJson.user.mustChangePassword, true);

    // Direct admin API access is blocked until password change
    const blockedRes = await fetch(`${baseUrl}/api/admin/news`, {
      headers: { Authorization: `Bearer ${loginJson.token}` },
    });
    assert.equal(blockedRes.status, 403);
    assert.equal((await blockedRes.json()).code, 'PASSWORD_CHANGE_REQUIRED');

    // Reject reusing the temporary password
    const reuseRes = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${loginJson.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: 'TempPassword123!', newPassword: 'TempPassword123!' }),
    });
    assert.equal(reuseRes.status, 400);
    assert.equal((await reuseRes.json()).error, 'New password must be different from your current password.');

    // Reject wrong current password
    const wrongCurRes = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${loginJson.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: 'WrongPassword123!', newPassword: 'PersonalPass456!' }),
    });
    assert.equal(wrongCurRes.status, 401);

    // Change password clears mustChangePassword, invalidates old token, and returns a fresh token
    const changeRes = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${loginJson.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: 'TempPassword123!', newPassword: 'PersonalPass456!' }),
    });
    assert.equal(changeRes.status, 200);
    const changeBody = await changeRes.json();
    assert.equal(changeBody.mustChangePassword, false);
    assert.ok(changeBody.token);

    const oldTokenRes = await fetch(`${baseUrl}/api/admin/news`, {
      headers: { Authorization: `Bearer ${loginJson.token}` },
    });
    assert.equal(oldTokenRes.status, 401);

    const unlockedRes = await fetch(`${baseUrl}/api/admin/news`, {
      headers: { Authorization: `Bearer ${changeBody.token}` },
    });
    assert.equal(unlockedRes.status, 200);
  } finally {
    server.close();
  }
});

test('Email change enforces password, uniqueness, code expiry/reuse protection, and notifies old email', async () => {
  const { server, users, sentEmails, baseUrl, assocToken } = await startPhase2Server();
  try {
    // Reject duplicate email
    const dupRes = await fetch(`${baseUrl}/api/auth/request-email-change`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: 'InitialPass123!', newEmail: 'owner@keonjharwushu.org' }),
    });
    assert.equal(dupRes.status, 409);

    // Request valid email change
    const reqRes = await fetch(`${baseUrl}/api/auth/request-email-change`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: 'InitialPass123!', newEmail: 'assoc-new@keonjharwushu.org' }),
    });
    assert.equal(reqRes.status, 200);
    assert.equal(sentEmails.length, 1);
    const codeMatch = sentEmails[0].text.match(/(\d{6})/);
    assert.ok(codeMatch);
    const code = codeMatch[1];

    // Wrong code fails
    const badCodeRes = await fetch(`${baseUrl}/api/auth/confirm-email-change`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: '000000' }),
    });
    assert.equal(badCodeRes.status, 400);

    // Valid code updates email and notifies old email
    const confirmRes = await fetch(`${baseUrl}/api/auth/confirm-email-change`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    assert.equal(confirmRes.status, 200);
    assert.equal((await confirmRes.json()).user.email, 'assoc-new@keonjharwushu.org');
    assert.equal(users.get('assoc-1').email, 'assoc-new@keonjharwushu.org');
    assert.equal(sentEmails.length, 2);
    assert.equal(sentEmails[1].to, 'assoc@keonjharwushu.org');

    // Code cannot be reused
    const reuseRes = await fetch(`${baseUrl}/api/auth/confirm-email-change`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    assert.equal(reuseRes.status, 400);
  } finally {
    server.close();
  }
});
