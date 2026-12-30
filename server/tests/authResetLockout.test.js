import assert from 'node:assert/strict';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import AdminUser from '../src/models/AdminUser.js';
import { AUTH_TEST_SECRET } from './helpers/authFixtures.js';
import { startTestServer } from './helpers/httpTestUtils.js';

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
      jwtSecret: AUTH_TEST_SECRET,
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
  const { baseUrl, close } = await startTestServer(app);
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
    close();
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
      jwtSecret: AUTH_TEST_SECRET,
      forgotRequestRateLimiter: (_req, _res, next) => next(),
      forgotVerifyRateLimiter: (_req, _res, next) => next(),
      sendEmail: async (msg) => {
        sentEmails.push(msg);
      },
    },
  });
  const { baseUrl, close } = await startTestServer(app);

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
    close();
  }
});
