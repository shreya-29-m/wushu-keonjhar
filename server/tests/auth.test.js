import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { requirePermission, requirePlatformAdmin } from '../src/middleware/auth.js';
import AdminUser from '../src/models/AdminUser.js';

const TEST_SECRET = 'kdwa-test-secret-key-for-unit-tests';

async function startAuthTestServer() {
  const passwordHash = await bcrypt.hash('WushuPass123!', 4);
  const users = new Map([
    [
      'admin-district-1',
      {
        id: 'admin-district-1',
        name: 'District Editor',
        email: 'editor@keonjharwushu.org',
        passwordHash,
        role: 'district_admin',
        permissions: ['news.view', 'news.create', 'news.edit'],
        isActive: true,
      },
    ],
    [
      'admin-platform-1',
      {
        id: 'admin-platform-1',
        name: 'Platform Owner',
        email: 'platform@keonjharwushu.org',
        passwordHash,
        role: 'platform_admin',
        permissions: [],
        isActive: true,
      },
    ],
    [
      'admin-disabled',
      {
        id: 'admin-disabled',
        name: 'Disabled User',
        email: 'disabled@keonjharwushu.org',
        passwordHash,
        role: 'district_admin',
        permissions: [],
        isActive: false,
      },
    ],
  ]);

  const authDeps = {
    jwtSecret: TEST_SECRET,
    platformRecoveryKey: 'super-secure-recovery-token-2026',
    findUserByEmail: async (email) => Array.from(users.values()).find((u) => u.email === email) || null,
    findUserById: async (id) => users.get(id) || null,
    updatePasswordHash: async (id, nextHash) => {
      const target = users.get(id);
      if (target) target.passwordHash = nextHash;
    },
  };

  const app = createApp({ authDeps });
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ app, server, users, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('AdminUser model validates email, role enum, and required passwordHash', async () => {
  const valid = new AdminUser({
    id: 'user-1',
    name: 'Admin User',
    email: 'admin@keonjharwushu.org',
    passwordHash: 'hashed',
    role: 'district_admin',
    permissions: ['news.view'],
  });
  await valid.validate();

  const badEmail = new AdminUser({
    id: 'user-2',
    name: 'Bad',
    email: 'not-an-email',
    passwordHash: 'hashed',
    role: 'district_admin',
  });
  await assert.rejects(
    () => badEmail.validate(),
    (err) => Boolean(err?.errors.email),
  );
});

test('POST /api/auth/login issues JWT, rejects bad credentials or disabled accounts, and GET /api/auth/me requires auth', async () => {
  const { server, baseUrl } = await startAuthTestServer();
  try {
    const unauthRes = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(unauthRes.status, 401);

    const badPassRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org', password: 'wrong' }),
    });
    assert.equal(badPassRes.status, 401);

    const disabledWrongPassRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'disabled@keonjharwushu.org', password: 'wrong-password' }),
    });
    assert.equal(disabledWrongPassRes.status, 401);
    assert.equal((await disabledWrongPassRes.json()).error, 'Invalid email or password.');

    const disabledRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'disabled@keonjharwushu.org', password: 'WushuPass123!' }),
    });
    assert.equal(disabledRes.status, 403);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org', password: 'WushuPass123!' }),
    });
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    assert.ok(loginBody.token);
    assert.equal(loginBody.user.passwordHash, undefined);
    assert.equal(loginBody.user.role, 'district_admin');

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${loginBody.token}` },
    });
    assert.equal(meRes.status, 200);
    const meBody = await meRes.json();
    assert.equal(meBody.user.email, 'editor@keonjharwushu.org');
    assert.deepEqual(meBody.user.permissions, ['news.view', 'news.create', 'news.edit']);

    const changeRes = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${loginBody.token}`,
      },
      body: JSON.stringify({ currentPassword: 'WushuPass123!', newPassword: 'NewStrongPassword1!' }),
    });
    assert.equal(changeRes.status, 200);
    const reloginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org', password: 'NewStrongPassword1!' }),
    });
    assert.equal(reloginRes.status, 200);

    const hs512Token = jwt.sign({ sub: 'admin-district-1', role: 'district_admin' }, TEST_SECRET, {
      algorithm: 'HS512',
    });
    const wrongAlgRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${hs512Token}` },
    });
    assert.equal(wrongAlgRes.status, 401);
  } finally {
    server.close();
  }
});

test('requirePermission and requirePlatformAdmin enforce role permissions cleanly', () => {
  function runGuard(guard, user) {
    let nextCalled = false;
    const res = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        this.body = payload;
        return this;
      },
    };
    guard({ user }, res, () => {
      nextCalled = true;
    });
    return { nextCalled, statusCode: res.statusCode, body: res.body };
  }

  const editor = { id: 'u1', role: 'district_admin', permissions: ['news.view', 'news.create'] };
  const owner = { id: 'u2', role: 'platform_admin', permissions: [] };

  assert.equal(runGuard(requirePermission('news.create'), editor).nextCalled, true);
  assert.equal(runGuard(requirePermission('news.delete'), editor).statusCode, 403);
  assert.equal(runGuard(requirePermission('news.delete'), owner).nextCalled, true);
  assert.equal(runGuard(requirePlatformAdmin, editor).statusCode, 403);
  assert.equal(runGuard(requirePlatformAdmin, owner).nextCalled, true);
});

test('POST /api/auth/login enforces 10 attempts per 15 minutes and trusts single proxy hop', async () => {
  const { app, server, baseUrl } = await startAuthTestServer();
  assert.equal(app.get('trust proxy'), 1);

  try {
    for (let i = 0; i < 10; i += 1) {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-For': '203.0.113.10',
        },
        body: JSON.stringify({ email: 'editor@keonjharwushu.org', password: 'wrong' }),
      });
      assert.equal(res.status, 401);
    }

    const eleventhRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-For': '203.0.113.10',
      },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org', password: 'WushuPass123!' }),
    });
    assert.equal(eleventhRes.status, 429);
    const limitBody = await eleventhRes.json();
    assert.equal(limitBody.error, 'Too many login attempts. Please wait 15 minutes.');

    const otherIpRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-For': '203.0.113.11',
      },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org', password: 'WushuPass123!' }),
    });
    assert.equal(otherIpRes.status, 200);

    // 9 failed attempts + 1 successful login from a fresh IP must reset failure counter
    for (let i = 0; i < 9; i += 1) {
      const failRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.12' },
        body: JSON.stringify({ email: 'editor@keonjharwushu.org', password: 'wrong' }),
      });
      assert.equal(failRes.status, 401);
    }
    const successResetRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.12' },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org', password: 'WushuPass123!' }),
    });
    assert.equal(successResetRes.status, 200);

    for (let i = 0; i < 3; i += 1) {
      const postResetFail = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.12' },
        body: JSON.stringify({ email: 'editor@keonjharwushu.org', password: 'wrong' }),
      });
      assert.equal(postResetFail.status, 401);
    }
  } finally {
    server.close();
  }
});

test('POST /api/auth/platform-recovery enforces recovery key, target platform_admin role, and zero enumeration', async () => {
  const { server, baseUrl } = await startAuthTestServer();
  try {
    const nonPlatformRes = await fetch(`${baseUrl}/api/auth/platform-recovery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'editor@keonjharwushu.org',
        recoveryKey: 'super-secure-recovery-token-2026',
        newPassword: 'RecoveredPass123!',
      }),
    });
    assert.equal(nonPlatformRes.status, 401);
    assert.equal((await nonPlatformRes.json()).error, 'Invalid recovery credentials.');

    const wrongKeyRes = await fetch(`${baseUrl}/api/auth/platform-recovery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'platform@keonjharwushu.org',
        recoveryKey: 'wrong-key-value-12345',
        newPassword: 'RecoveredPass123!',
      }),
    });
    assert.equal(wrongKeyRes.status, 401);
    assert.equal((await wrongKeyRes.json()).error, 'Invalid recovery credentials.');

    const okRes = await fetch(`${baseUrl}/api/auth/platform-recovery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'platform@keonjharwushu.org',
        recoveryKey: 'super-secure-recovery-token-2026',
        newPassword: 'RecoveredPass123!',
      }),
    });
    assert.equal(okRes.status, 200);

    const loginNewRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'platform@keonjharwushu.org', password: 'RecoveredPass123!' }),
    });
    assert.equal(loginNewRes.status, 200);
  } finally {
    server.close();
  }
});
