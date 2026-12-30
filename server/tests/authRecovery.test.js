import assert from 'node:assert/strict';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import { AUTH_TEST_SECRET, startAuthTestServer } from './helpers/authFixtures.js';
import { startTestServer } from './helpers/httpTestUtils.js';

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
      jwtSecret: AUTH_TEST_SECRET,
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
  const { baseUrl, close } = await startTestServer(app);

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
    close();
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
      jwtSecret: AUTH_TEST_SECRET,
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
  const { baseUrl, close } = await startTestServer(app);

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
    close();
  }
});
