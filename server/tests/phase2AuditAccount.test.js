import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import { ASSOCIATION_ADMIN_ROLE_ID, sanitizeAdminUser, signAuthToken } from '../src/middleware/auth.js';
import AdminUser from '../src/models/AdminUser.js';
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

test('Email change enforces 5-attempt lockout, resets on new request, and prevents concurrent bypass', async () => {
  const { server, users, sentEmails, baseUrl, assocToken } = await startPhase2Server();
  const headers = { Authorization: `Bearer ${assocToken}`, 'Content-Type': 'application/json' };
  try {
    await fetch(`${baseUrl}/api/auth/request-email-change`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ currentPassword: 'InitialPass123!', newEmail: 'new1@keonjharwushu.org' }),
    });
    const code1 = sentEmails[0].text.match(/(\d{6})/)?.[1];
    const wrong1 = code1 === '111111' ? '222222' : '111111';

    for (let i = 1; i <= 4; i += 1) {
      const fail = await fetch(`${baseUrl}/api/auth/confirm-email-change`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ code: wrong1 }),
      });
      assert.equal(fail.status, 400);
      assert.equal(users.get('assoc-1').emailChangeAttempts, i);
    }

    // 5th wrong attempt triggers lockout & clears pending code; 6th with valid code fails
    const fifth = await fetch(`${baseUrl}/api/auth/confirm-email-change`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ code: wrong1 }),
    });
    assert.equal(fifth.status, 400);
    assert.match((await fifth.json()).error, /too many invalid attempts/i);
    assert.equal(users.get('assoc-1').emailChangeCodeHash, '');
    assert.equal(users.get('assoc-1').pendingEmail, '');

    const sixth = await fetch(`${baseUrl}/api/auth/confirm-email-change`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ code: code1 }),
    });
    assert.equal(sixth.status, 400);

    // Concurrent wrong attempts cannot bypass 5-attempt limit
    await fetch(`${baseUrl}/api/auth/request-email-change`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ currentPassword: 'InitialPass123!', newEmail: 'new2@keonjharwushu.org' }),
    });
    assert.equal(users.get('assoc-1').emailChangeAttempts, 0);
    const code2 = sentEmails[1].text.match(/(\d{6})/)?.[1];
    const wrong2 = code2 === '333333' ? '444444' : '333333';

    const concurrentFails = await Promise.all(
      Array.from({ length: 6 }, () =>
        fetch(`${baseUrl}/api/auth/confirm-email-change`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ code: wrong2 }),
        }),
      ),
    );
    assert.ok(concurrentFails.every((r) => r.status === 400));
    assert.equal(users.get('assoc-1').emailChangeCodeHash, '');

    // Concurrent valid confirmations allow only 1 success
    await fetch(`${baseUrl}/api/auth/request-email-change`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ currentPassword: 'InitialPass123!', newEmail: 'new3@keonjharwushu.org' }),
    });
    const code3 = sentEmails[2].text.match(/(\d{6})/)?.[1];

    const concurrentConfirms = await Promise.all(
      [1, 2, 3].map(() =>
        fetch(`${baseUrl}/api/auth/confirm-email-change`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ code: code3 }),
        }),
      ),
    );
    assert.deepEqual(concurrentConfirms.map((r) => r.status).sort(), [200, 400, 400]);
    assert.equal(users.get('assoc-1').email, 'new3@keonjharwushu.org');
  } finally {
    server.close();
  }
});

test('Email change production path uses atomic MongoDB $inc and atomic single-use consume', async () => {
  const origFindOne = AdminUser.findOne;
  const origFindOneAndUpdate = AdminUser.findOneAndUpdate;
  const origUpdateOne = AdminUser.updateOne;

  let storedUser = {
    id: 'mongo-ec-1',
    name: 'Mongo Editor',
    email: 'mongo-ec@keonjharwushu.org',
    passwordHash: await bcrypt.hash('InitialPass123!', 4),
    role: 'district_admin',
    isActive: true,
    tokenVersion: 0,
    pendingEmail: '',
    emailChangeCodeHash: '',
    emailChangeExpiresAt: null,
    emailChangeAttempts: 0,
  };
  const calls = [];

  AdminUser.findOne = (query) => ({
    lean: async () => (query.id === storedUser.id || query.email === storedUser.email ? { ...storedUser } : null),
  });
  AdminUser.updateOne = async (filter, update) => {
    if (filter.id === storedUser.id && update.$set) {
      storedUser = { ...storedUser, ...update.$set };
    }
    return { modifiedCount: 1 };
  };
  AdminUser.findOneAndUpdate = (filter, update) => ({
    lean: async () => {
      calls.push({ filter, update });
      if (filter.id !== storedUser.id) return null;
      if (
        filter.emailChangeAttempts?.$lt !== undefined &&
        storedUser.emailChangeAttempts >= filter.emailChangeAttempts.$lt
      ) {
        return null;
      }
      if (
        typeof filter.emailChangeCodeHash === 'string' &&
        storedUser.emailChangeCodeHash !== filter.emailChangeCodeHash
      ) {
        return null;
      }
      if (update.$inc?.emailChangeAttempts) {
        storedUser = {
          ...storedUser,
          emailChangeAttempts: storedUser.emailChangeAttempts + update.$inc.emailChangeAttempts,
        };
      }
      if (update.$set) {
        storedUser = { ...storedUser, ...update.$set };
      }
      return { ...storedUser };
    },
  });

  const sentEmails = [];
  const app = createApp({
    authDeps: {
      jwtSecret: TEST_SECRET,
      sendEmail: async (msg) => {
        sentEmails.push(msg);
      },
    },
  });
  const server = app.listen(0);
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const token = signAuthToken(
    { id: storedUser.id, role: storedUser.role, tokenVersion: 0 },
    { jwtSecret: TEST_SECRET },
  );
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  try {
    await fetch(`${baseUrl}/api/auth/request-email-change`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ currentPassword: 'InitialPass123!', newEmail: 'mongo-ec-new@keonjharwushu.org' }),
    });
    const code = sentEmails[0].text.match(/(\d{6})/)?.[1];
    const wrong = code === '555555' ? '666666' : '555555';

    const failRes = await fetch(`${baseUrl}/api/auth/confirm-email-change`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ code: wrong }),
    });
    assert.equal(failRes.status, 400);
    assert.equal(calls[0].update.$inc.emailChangeAttempts, 1);
    assert.equal(calls[0].filter.emailChangeAttempts.$lt, 5);

    const okRes = await fetch(`${baseUrl}/api/auth/confirm-email-change`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ code }),
    });
    assert.equal(okRes.status, 200);
    assert.equal(calls[1].update.$set.email, 'mongo-ec-new@keonjharwushu.org');
    assert.equal(calls[1].update.$set.emailChangeCodeHash, '');
    assert.equal(calls[1].update.$set.emailChangeAttempts, 0);
  } finally {
    AdminUser.findOne = origFindOne;
    AdminUser.findOneAndUpdate = origFindOneAndUpdate;
    AdminUser.updateOne = origUpdateOne;
    server.close();
  }
});

test('POST /api/auth/request-email-change rejects with HTTP 503 and persists nothing when email transport is unconfigured', async () => {
  const savedPatches = [];
  const storedUser = {
    id: 'ec-no-mail-1',
    name: 'No Mail Admin',
    email: 'old@keonjharwushu.org',
    passwordHash: bcrypt.hashSync('InitialPass123!', 4),
    role: 'district_admin',
    isActive: true,
    tokenVersion: 0,
    pendingEmail: '',
    emailChangeCodeHash: '',
  };
  const origKey = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;

  const app = createApp({
    authDeps: {
      jwtSecret: TEST_SECRET,
      findUserById: async (id) => (id === storedUser.id ? { ...storedUser } : null),
      findUserByEmail: async () => null,
      updateUserFields: async (id, patch) => {
        savedPatches.push({ id, patch });
      },
    },
  });
  const server = app.listen(0);
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const token = signAuthToken(
    { id: storedUser.id, role: storedUser.role, tokenVersion: 0 },
    { jwtSecret: TEST_SECRET },
  );

  try {
    const res = await fetch(`${baseUrl}/api/auth/request-email-change`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: 'InitialPass123!', newEmail: 'new@keonjharwushu.org' }),
    });
    assert.equal(res.status, 503);
    const body = await res.json();
    assert.equal(body.verificationCodePreview, undefined);
    assert.equal(savedPatches.length, 0);
  } finally {
    if (origKey !== undefined) process.env.RESEND_API_KEY = origKey;
    server.close();
  }
});
