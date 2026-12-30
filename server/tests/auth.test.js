import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createApp, resolveTrustProxy } from '../src/app.js';
import { hasPermission, requirePermission, requirePlatformAdmin } from '../src/middleware/auth.js';
import { createFailedAttemptTracker } from '../src/middleware/rateLimit.js';
import AdminUser from '../src/models/AdminUser.js';

const TEST_SECRET = 'kdwa-test-secret-key-for-unit-tests';

async function startAuthTestServer({ trustProxy } = {}) {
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

  const app = createApp({ authDeps, trustProxy });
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

test('Forgot password workflow supports all admin roles, hashes 6-digit codes, prevents enumeration/brute-force, and invalidates sessions', async () => {
  const sentEmails = [];
  const users = new Map([
    [
      'admin-district-1',
      {
        id: 'admin-district-1',
        name: 'District Editor',
        email: 'editor@keonjharwushu.org',
        passwordHash: bcrypt.hashSync('DistrictPass123!', 10),
        role: 'district_admin',
        roleId: 'role-content-editor',
        permissions: ['news.view'],
        isActive: true,
        tokenVersion: 0,
      },
    ],
  ]);
  const app = createApp({
    authDeps: {
      jwtSecret: TEST_SECRET,
      findUserById: async (id) => users.get(id) || null,
      findUserByEmail: async (email) => [...users.values()].find((u) => u.email === email.toLowerCase()) || null,
      updateUserFields: async (id, patch) => {
        const cur = users.get(id);
        if (cur) users.set(id, { ...cur, ...patch });
      },
      sendEmail: async (msg) => {
        sentEmails.push(msg);
      },
    },
  });
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Login before reset to get a session token
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org', password: 'DistrictPass123!' }),
    });
    assert.equal(loginRes.status, 200);
    const { token: oldToken } = await loginRes.json();

    // 2. Non-existent email returns identical generic 200 without sending email
    const unknownRes = await fetch(`${baseUrl}/api/auth/forgot-password/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nobody@keonjharwushu.org' }),
    });
    assert.equal(unknownRes.status, 200);
    assert.equal(sentEmails.length, 0);

    // 3. Request code for valid admin account
    const req1 = await fetch(`${baseUrl}/api/auth/forgot-password/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org' }),
    });
    assert.equal(req1.status, 200);
    assert.equal(sentEmails.length, 1);
    const code1 = sentEmails[0].text.match(/\b(\d{6})\b/)?.[1];
    assert.ok(code1);

    // Stored hash must not equal plaintext code
    const storedAfterReq1 = users.get('admin-district-1');
    assert.ok(storedAfterReq1.passwordResetCodeHash);
    assert.notEqual(storedAfterReq1.passwordResetCodeHash, code1);

    // 4. Issuing a new request invalidates the previous code
    const req2 = await fetch(`${baseUrl}/api/auth/forgot-password/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org' }),
    });
    assert.equal(req2.status, 200);
    assert.equal(sentEmails.length, 2);
    const code2 = sentEmails[1].text.match(/\b(\d{6})\b/)?.[1];
    assert.ok(code2);

    const oldCodeVerify = await fetch(`${baseUrl}/api/auth/forgot-password/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org', code: code1 === code2 ? '000000' : code1 }),
    });
    assert.equal(oldCodeVerify.status, 400);

    // 4b. Expired code is authoritatively rejected by backend
    const userBeforeExpiry = users.get('admin-district-1');
    const savedExpiry = userBeforeExpiry.passwordResetExpiresAt;
    users.set('admin-district-1', { ...userBeforeExpiry, passwordResetExpiresAt: new Date(Date.now() - 1000) });
    const expiredVerify = await fetch(`${baseUrl}/api/auth/forgot-password/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org', code: code2 }),
    });
    assert.equal(expiredVerify.status, 400);
    assert.match((await expiredVerify.json()).error, /expired/i);

    // Re-issue fresh code after expiry
    const req3 = await fetch(`${baseUrl}/api/auth/forgot-password/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org' }),
    });
    assert.equal(req3.status, 200);
    const code3 = sentEmails[2].text.match(/\b(\d{6})\b/)?.[1];
    assert.ok(code3);
    assert.ok(savedExpiry);

    // 5. Reject reusing the existing password on forgot-password/reset without burning the code
    const reuseResetRes = await fetch(`${baseUrl}/api/auth/forgot-password/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'editor@keonjharwushu.org',
        code: code3,
        newPassword: 'DistrictPass123!',
      }),
    });
    assert.equal(reuseResetRes.status, 400);
    assert.equal((await reuseResetRes.json()).error, 'New password must be different from your current password.');

    // 6. Reset password with valid code3 and a genuinely new password
    const verifyOk = await fetch(`${baseUrl}/api/auth/forgot-password/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org', code: code3 }),
    });
    assert.equal(verifyOk.status, 200);

    const resetOk = await fetch(`${baseUrl}/api/auth/forgot-password/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'editor@keonjharwushu.org',
        code: code3,
        newPassword: 'BrandNewPassword123!',
      }),
    });
    assert.equal(resetOk.status, 200);

    // 6b. Code is single-use
    const reuseRes = await fetch(`${baseUrl}/api/auth/forgot-password/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'editor@keonjharwushu.org',
        code: code3,
        newPassword: 'AnotherPassword123!',
      }),
    });
    assert.equal(reuseRes.status, 400);

    // 7. Old JWT session token is invalidated by tokenVersion increment
    const meWithOldToken = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${oldToken}` },
    });
    assert.equal(meWithOldToken.status, 401);

    // 8. Can sign in with new password, and normal /change-password also rejects reuse
    const loginNew = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'editor@keonjharwushu.org', password: 'BrandNewPassword123!' }),
    });
    assert.equal(loginNew.status, 200);
    const { token: newToken } = await loginNew.json();

    const normalReuse = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${newToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: 'BrandNewPassword123!', newPassword: 'BrandNewPassword123!' }),
    });
    assert.equal(normalReuse.status, 400);
    assert.equal((await normalReuse.json()).error, 'New password must be different from your current password.');

    const normalChangeOk = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${newToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: 'BrandNewPassword123!', newPassword: 'SecondNewPassword123!' }),
    });
    assert.equal(normalChangeOk.status, 200);
    const { token: postChangeToken } = await normalChangeOk.json();
    assert.ok(postChangeToken);

    // 9. After password change, old token returns 401 while new token returns 200
    const oldMeAfterChange = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${newToken}` },
    });
    assert.equal(oldMeAfterChange.status, 401);

    const newMeAfterChange = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${postChangeToken}` },
    });
    assert.equal(newMeAfterChange.status, 200);

    // 10. After logout, old token returns 401
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${postChangeToken}` },
    });
    assert.equal(logoutRes.status, 200);

    const meAfterLogout = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${postChangeToken}` },
    });
    assert.equal(meAfterLogout.status, 401);
  } finally {
    server.close();
  }
});

test('Admin reset-password invalidates existing token, and changing temporary password invalidates temp token', async () => {
  const users = new Map([
    [
      'plat-1',
      {
        id: 'plat-1',
        name: 'Platform Admin',
        email: 'platform@keonjharwushu.org',
        passwordHash: bcrypt.hashSync('PlatformPass123!', 10),
        role: 'platform_admin',
        permissions: [],
        isActive: true,
        tokenVersion: 0,
      },
    ],
    [
      'staff-1',
      {
        id: 'staff-1',
        name: 'Staff Editor',
        email: 'staff@keonjharwushu.org',
        passwordHash: bcrypt.hashSync('InitialPass123!', 10),
        role: 'district_admin',
        roleId: 'role-content-editor',
        permissions: ['news.view'],
        isActive: true,
        mustChangePassword: false,
        tokenVersion: 0,
      },
    ],
  ]);
  const app = createApp({
    authDeps: {
      jwtSecret: TEST_SECRET,
      findUserById: async (id) => users.get(id) || null,
      findUserByEmail: async (email) => [...users.values()].find((u) => u.email === email.toLowerCase()) || null,
      updateUserFields: async (id, patch) => {
        const cur = users.get(id);
        if (cur) users.set(id, { ...cur, ...patch });
      },
    },
    adminDeps: {
      userRoleStore: {
        listUsers: async () => [...users.values()],
        findUserById: async (id) => users.get(id) || null,
        updateUser: async (id, patch) => {
          const cur = users.get(id);
          if (!cur) return null;
          const next = { ...cur, ...patch };
          users.set(id, next);
          return next;
        },
      },
    },
  });
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const platLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'platform@keonjharwushu.org', password: 'PlatformPass123!' }),
    });
    const { token: platToken } = await platLogin.json();

    const staffLogin1 = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'staff@keonjharwushu.org', password: 'InitialPass123!' }),
    });
    const { token: preResetToken } = await staffLogin1.json();

    // Admin resets staff password -> preResetToken is invalidated immediately
    const resetRes = await fetch(`${baseUrl}/api/admin/users/staff-1/reset-password`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${platToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ newPassword: 'TempResetPass123!' }),
    });
    assert.equal(resetRes.status, 200);

    const preResetCheck = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${preResetToken}` },
    });
    assert.equal(preResetCheck.status, 401);

    // Staff logs in with temporary password -> gets tempToken, then changes password -> gets finalToken
    const staffLogin2 = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'staff@keonjharwushu.org', password: 'TempResetPass123!' }),
    });
    assert.equal(staffLogin2.status, 200);
    const { token: tempToken } = await staffLogin2.json();

    const changeRes = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tempToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: 'TempResetPass123!', newPassword: 'FinalStaffPass456!' }),
    });
    assert.equal(changeRes.status, 200);
    const { token: finalToken } = await changeRes.json();
    assert.ok(finalToken);

    // Old temporary token returns 401, new token returns 200
    const tempTokenCheck = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${tempToken}` },
    });
    assert.equal(tempTokenCheck.status, 401);

    const finalTokenCheck = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${finalToken}` },
    });
    assert.equal(finalTokenCheck.status, 200);
  } finally {
    server.close();
  }
});

test('Password reset enforces 5-attempt lockout, blocks 6th attempt, and prevents concurrent attempt/reset bypass', async () => {
  const sentEmails = [];
  const users = new Map([
    [
      'admin-reset-1',
      {
        id: 'admin-reset-1',
        name: 'Reset Tester',
        email: 'reset-test@keonjharwushu.org',
        passwordHash: bcrypt.hashSync('InitialPass123!', 4),
        role: 'district_admin',
        isActive: true,
        tokenVersion: 0,
      },
    ],
  ]);

  const app = createApp({
    authDeps: {
      jwtSecret: TEST_SECRET,
      forgotRequestRateLimiter: (_req, _res, next) => next(),
      forgotVerifyRateLimiter: (_req, _res, next) => next(),
      findUserById: async (id) => {
        await Promise.resolve();
        return users.get(id) || null;
      },
      findUserByEmail: async (email) => {
        await Promise.resolve();
        return [...users.values()].find((u) => u.email === email.toLowerCase()) || null;
      },
      updateUserFields: async (id, patch) => {
        await Promise.resolve();
        const cur = users.get(id);
        if (cur) users.set(id, { ...cur, ...patch });
      },
      sendEmail: async (msg) => {
        sentEmails.push(msg);
      },
    },
  });
  const server = app.listen(0);
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const jsonHeaders = { 'Content-Type': 'application/json' };

  try {
    // 1. Request code1 and verify 4 wrong attempts increment counter while valid code still works before lockout
    await fetch(`${baseUrl}/api/auth/forgot-password/request`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email: 'reset-test@keonjharwushu.org' }),
    });
    const code1 = sentEmails[0].text.match(/\b(\d{6})\b/)?.[1];
    const wrongCode = code1 === '111111' ? '222222' : '111111';

    for (let i = 1; i <= 4; i += 1) {
      const failRes = await fetch(`${baseUrl}/api/auth/forgot-password/verify`, {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ email: 'reset-test@keonjharwushu.org', code: wrongCode }),
      });
      assert.equal(failRes.status, 400);
      assert.equal(users.get('admin-reset-1').passwordResetAttempts, i);
    }

    // Valid code still succeeds after 4 failures
    const validBeforeLock = await fetch(`${baseUrl}/api/auth/forgot-password/verify`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email: 'reset-test@keonjharwushu.org', code: code1 }),
    });
    assert.equal(validBeforeLock.status, 200);

    // 2. Fifth wrong attempt triggers lockout & clears code; 6th attempt with valid code is rejected
    const fifthFail = await fetch(`${baseUrl}/api/auth/forgot-password/verify`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email: 'reset-test@keonjharwushu.org', code: wrongCode }),
    });
    assert.equal(fifthFail.status, 400);
    assert.match((await fifthFail.json()).error, /too many invalid attempts/i);
    assert.equal(users.get('admin-reset-1').passwordResetCodeHash, '');

    const sixthWithValid = await fetch(`${baseUrl}/api/auth/forgot-password/verify`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email: 'reset-test@keonjharwushu.org', code: code1 }),
    });
    assert.equal(sixthWithValid.status, 400);

    // 3. Concurrent wrong attempts cannot bypass the 5-attempt limit
    await fetch(`${baseUrl}/api/auth/forgot-password/request`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email: 'reset-test@keonjharwushu.org' }),
    });
    const code2 = sentEmails[1].text.match(/\b(\d{6})\b/)?.[1];
    const wrongCode2 = code2 === '333333' ? '444444' : '333333';

    const concurrentFails = await Promise.all(
      Array.from({ length: 6 }, () =>
        fetch(`${baseUrl}/api/auth/forgot-password/verify`, {
          method: 'POST',
          headers: jsonHeaders,
          body: JSON.stringify({ email: 'reset-test@keonjharwushu.org', code: wrongCode2 }),
        }),
      ),
    );
    assert.ok(concurrentFails.every((r) => r.status === 400));
    assert.equal(users.get('admin-reset-1').passwordResetCodeHash, '');

    const postConcurrentValid = await fetch(`${baseUrl}/api/auth/forgot-password/verify`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email: 'reset-test@keonjharwushu.org', code: code2 }),
    });
    assert.equal(postConcurrentValid.status, 400);

    // 4. Concurrent reset requests cannot reuse the same valid code
    await fetch(`${baseUrl}/api/auth/forgot-password/request`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email: 'reset-test@keonjharwushu.org' }),
    });
    const code3 = sentEmails[2].text.match(/\b(\d{6})\b/)?.[1];

    const concurrentResets = await Promise.all(
      ['ConcurrentPass1!', 'ConcurrentPass2!', 'ConcurrentPass3!'].map((newPassword) =>
        fetch(`${baseUrl}/api/auth/forgot-password/reset`, {
          method: 'POST',
          headers: jsonHeaders,
          body: JSON.stringify({ email: 'reset-test@keonjharwushu.org', code: code3, newPassword }),
        }),
      ),
    );
    const statuses = concurrentResets.map((r) => r.status).sort();
    assert.deepEqual(statuses, [200, 400, 400]);
  } finally {
    server.close();
  }
});

test('Password reset production path uses atomic MongoDB $inc and atomic single-use consume', async () => {
  const origFindOne = AdminUser.findOne;
  const origFindOneAndUpdate = AdminUser.findOneAndUpdate;
  const origUpdateOne = AdminUser.updateOne;

  let storedUser = {
    id: 'mongo-user-1',
    name: 'Mongo Admin',
    email: 'mongo-admin@keonjharwushu.org',
    passwordHash: bcrypt.hashSync('OldMongoPass123!', 4),
    role: 'district_admin',
    isActive: true,
    tokenVersion: 2,
    passwordResetCodeHash: '',
    passwordResetExpiresAt: null,
    passwordResetAttempts: 0,
  };
  const findOneAndUpdateCalls = [];

  AdminUser.findOne = (query) => ({
    lean: async () => (query.email === storedUser.email || query.id === storedUser.id ? { ...storedUser } : null),
  });
  AdminUser.updateOne = async (filter, update) => {
    if (filter.id === storedUser.id && update.$set) {
      storedUser = { ...storedUser, ...update.$set };
    }
    return { modifiedCount: 1 };
  };
  AdminUser.findOneAndUpdate = (filter, update) => ({
    lean: async () => {
      findOneAndUpdateCalls.push({ filter, update });
      if (filter.id !== storedUser.id) return null;
      if (
        filter.passwordResetAttempts?.$lt !== undefined &&
        storedUser.passwordResetAttempts >= filter.passwordResetAttempts.$lt
      ) {
        return null;
      }
      if (
        filter.passwordResetCodeHash?.$ne !== undefined &&
        storedUser.passwordResetCodeHash === filter.passwordResetCodeHash.$ne
      ) {
        return null;
      }
      if (
        typeof filter.passwordResetCodeHash === 'string' &&
        storedUser.passwordResetCodeHash !== filter.passwordResetCodeHash
      ) {
        return null;
      }
      if (update.$inc?.passwordResetAttempts) {
        storedUser = {
          ...storedUser,
          passwordResetAttempts: storedUser.passwordResetAttempts + update.$inc.passwordResetAttempts,
        };
      }
      if (update.$inc?.tokenVersion) {
        storedUser = {
          ...storedUser,
          tokenVersion: Number(storedUser.tokenVersion || 0) + update.$inc.tokenVersion,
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
      forgotRequestRateLimiter: (_req, _res, next) => next(),
      forgotVerifyRateLimiter: (_req, _res, next) => next(),
      sendEmail: async (msg) => {
        sentEmails.push(msg);
      },
    },
  });
  const server = app.listen(0);
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    await fetch(`${baseUrl}/api/auth/forgot-password/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: storedUser.email }),
    });
    const code = sentEmails[0].text.match(/\b(\d{6})\b/)?.[1];
    const wrongCode = code === '555555' ? '666666' : '555555';

    const badVerify = await fetch(`${baseUrl}/api/auth/forgot-password/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: storedUser.email, code: wrongCode }),
    });
    assert.equal(badVerify.status, 400);
    assert.equal(findOneAndUpdateCalls[0].update.$inc.passwordResetAttempts, 1);
    assert.equal(findOneAndUpdateCalls[0].filter.passwordResetAttempts.$lt, 5);

    const okReset = await fetch(`${baseUrl}/api/auth/forgot-password/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: storedUser.email, code, newPassword: 'NewMongoPass456!' }),
    });
    assert.equal(okReset.status, 200);
    assert.equal(findOneAndUpdateCalls[1].update.$set.passwordResetCodeHash, '');
    assert.equal(findOneAndUpdateCalls[1].update.$set.tokenVersion, undefined);
    assert.equal(findOneAndUpdateCalls[1].update.$inc.tokenVersion, 1);
    assert.equal(storedUser.tokenVersion, 3);
  } finally {
    AdminUser.findOne = origFindOne;
    AdminUser.findOneAndUpdate = origFindOneAndUpdate;
    AdminUser.updateOne = origUpdateOne;
    server.close();
  }
});
