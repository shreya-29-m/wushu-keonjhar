import assert from 'node:assert/strict';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import { resolveTrustProxy } from '../src/app.js';
import { hasPermission, requirePermission, requirePlatformAdmin } from '../src/middleware/auth.js';
import { createFailedAttemptTracker } from '../src/middleware/rateLimit.js';
import AdminUser from '../src/models/AdminUser.js';
import { AUTH_TEST_SECRET, startAuthTestServer } from './helpers/authFixtures.js';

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

    const hs512Token = jwt.sign({ sub: 'admin-district-1', role: 'district_admin' }, AUTH_TEST_SECRET, {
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

  assert.equal(hasPermission(null, 'news.create'), false);
  assert.equal(hasPermission(editor, 'news.create'), true);
  assert.equal(hasPermission(editor, 'news.delete'), false);
  assert.equal(hasPermission(owner, 'news.delete'), true);
  assert.equal(runGuard(requirePermission('news.create'), editor).nextCalled, true);
  assert.equal(runGuard(requirePermission('news.delete'), editor).statusCode, 403);
  assert.equal(runGuard(requirePermission('news.delete'), owner).nextCalled, true);
  assert.equal(runGuard(requirePlatformAdmin, editor).statusCode, 403);
  assert.equal(runGuard(requirePlatformAdmin, owner).nextCalled, true);
});

test('TRUST_PROXY resolution defaults to false, supports boolean/numeric hops, and rejects invalid values', async () => {
  assert.equal(resolveTrustProxy(undefined), false);
  assert.equal(resolveTrustProxy(''), false);
  assert.equal(resolveTrustProxy('false'), false);
  assert.equal(resolveTrustProxy('true'), true);
  assert.equal(resolveTrustProxy('1'), 1);
  assert.equal(resolveTrustProxy('2'), 2);
  assert.throws(() => resolveTrustProxy('invalid'), /Invalid TRUST_PROXY/);
  assert.throws(() => resolveTrustProxy('-1'), /Invalid TRUST_PROXY/);
  assert.throws(() => resolveTrustProxy('1.5'), /Invalid TRUST_PROXY/);

  const { app, server, baseUrl } = await startAuthTestServer();
  assert.equal(app.get('trust proxy'), false);
  try {
    // With TRUST_PROXY unset (false), spoofed X-Forwarded-For headers are ignored by Express
    for (let i = 1; i <= 5; i += 1) {
      const res = await fetch(`${baseUrl}/api/auth/forgot-password/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `203.0.113.${i}` },
        body: JSON.stringify({ email: 'nobody@keonjharwushu.org' }),
      });
      assert.equal(res.status, 200);
    }
    const sixthSpoofed = await fetch(`${baseUrl}/api/auth/forgot-password/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.99' },
      body: JSON.stringify({ email: 'nobody@keonjharwushu.org' }),
    });
    assert.equal(sixthSpoofed.status, 429);
  } finally {
    server.close();
  }
});

test('POST /api/auth/login enforces per-email lockout across IPs, isolates shared-IP users, and resets on success', async () => {
  const { app, server, baseUrl } = await startAuthTestServer({ trustProxy: 1 });
  assert.equal(app.get('trust proxy'), 1);

  try {
    // 10 failed attempts on editor@ from IP .10
    for (let i = 0; i < 10; i += 1) {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.10' },
        body: JSON.stringify({ email: 'editor@keonjharwushu.org', password: 'wrong' }),
      });
      assert.equal(res.status, 401);
    }

    // 11th attempt on editor@ from same IP is blocked (429)
    const sameIpBlocked = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.10' },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org', password: 'WushuPass123!' }),
    });
    assert.equal(sameIpBlocked.status, 429);
    assert.equal((await sameIpBlocked.json()).error, 'Too many login attempts. Please wait 15 minutes.');

    // Rotating X-Forwarded-For cannot bypass per-email lockout
    const rotatedIpBlocked = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.11' },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org', password: 'WushuPass123!' }),
    });
    assert.equal(rotatedIpBlocked.status, 429);

    // Different user sharing the same IP (.10) is NOT blocked
    const sharedIpOtherUser = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.10' },
      body: JSON.stringify({ email: 'platform@keonjharwushu.org', password: 'WushuPass123!' }),
    });
    assert.equal(sharedIpOtherUser.status, 200);

    // Missing/malformed email is rejected safely without polluting email tracker
    const malformedRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.12' },
      body: JSON.stringify({ email: 'not-an-email', password: '' }),
    });
    assert.equal(malformedRes.status, 400);

    // 9 failed attempts + 1 successful login resets email counter
    for (let i = 0; i < 9; i += 1) {
      const failRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.12' },
        body: JSON.stringify({ email: 'platform@keonjharwushu.org', password: 'wrong' }),
      });
      assert.equal(failRes.status, 401);
    }
    const successResetRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.12' },
      body: JSON.stringify({ email: 'platform@keonjharwushu.org', password: 'WushuPass123!' }),
    });
    assert.equal(successResetRes.status, 200);

    for (let i = 0; i < 3; i += 1) {
      const postResetFail = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.12' },
        body: JSON.stringify({ email: 'platform@keonjharwushu.org', password: 'wrong' }),
      });
      assert.equal(postResetFail.status, 401);
    }
  } finally {
    server.close();
  }
});

test('createFailedAttemptTracker expires lockout after windowMs', async () => {
  const tracker = createFailedAttemptTracker({ windowMs: 25, max: 1, keyFn: (r) => r.body?.email || '' });
  const req = { body: { email: 'a@b.com' } };
  tracker.recordFailure(req);

  let blockedStatus = 0;
  tracker.middleware(req, { status: (c) => ({ json: () => (blockedStatus = c) }) }, () => {});
  assert.equal(blockedStatus, 429);

  await new Promise((r) => setTimeout(r, 40));
  let passed = false;
  tracker.middleware(req, { status: () => ({ json: () => {} }) }, () => {
    passed = true;
  });
  assert.equal(passed, true);
});
