import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';
import { after, before, beforeEach, test } from 'node:test';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../../src/app.js';
import { signAuthToken } from '../../src/middleware/auth.js';
import AdminUser from '../../src/models/AdminUser.js';

const TEST_JWT_SECRET = 'integration-test-jwt-secret-32-chars!!';

let mongod;
let server;
let baseUrl;

function hashCode(code) {
  return crypto.createHash('sha256').update(String(code)).digest('hex');
}

before(
  async () => {
    mongod = await MongoMemoryServer.create({ binary: { version: '7.0.14' } });
    await mongoose.connect(mongod.getUri());
    const app = createApp({ authDeps: { jwtSecret: TEST_JWT_SECRET }, trustProxy: true });
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  },
  { timeout: 300000 },
);

beforeEach(async () => {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((c) => c.deleteMany({})));
});

after(async () => {
  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.disconnect();
  } finally {
    if (mongod) {
      await mongod.stop();
    }
  }
});

test('Password reset enforces 5-attempt atomic lockout and single-use consume against real MongoDB', async () => {
  const passwordHash = await bcrypt.hash('OldPassword123!', 10);
  const resetUser = await AdminUser.create({
    id: 'admin-reset-1',
    name: 'Reset Tester',
    email: 'reset@keonjharwushu.org',
    passwordHash,
    role: 'district_admin',
    isActive: true,
    tokenVersion: 0,
    passwordResetCodeHash: hashCode('123456'),
    passwordResetExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
    passwordResetAttempts: 0,
  });
  const preResetToken = signAuthToken(resetUser.toObject(), { jwtSecret: TEST_JWT_SECRET });
  const preResetMe = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${preResetToken}` },
  });
  assert.equal(preResetMe.status, 200);

  // 20 parallel wrong-code verification attempts (across rotating IPs) cannot bypass the 5-attempt limit
  const wrongAttempts = await Promise.all(
    Array.from({ length: 20 }, (_, idx) =>
      fetch(`${baseUrl}/api/auth/forgot-password/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.0.0.${idx + 1}` },
        body: JSON.stringify({ email: 'reset@keonjharwushu.org', code: '999999' }),
      }),
    ),
  );
  assert.ok(wrongAttempts.every((res) => res.status === 400));

  const lockedUser = await AdminUser.findOne({ id: 'admin-reset-1' }).lean();
  assert.equal(lockedUser.passwordResetCodeHash, '');
  assert.equal(lockedUser.passwordResetExpiresAt, null);

  // Even the original valid code is now rejected
  const validAfterLockout = await fetch(`${baseUrl}/api/auth/forgot-password/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.0.1.1' },
    body: JSON.stringify({ email: 'reset@keonjharwushu.org', code: '123456' }),
  });
  assert.equal(validAfterLockout.status, 400);

  // Issue a fresh reset code and fire 5 concurrent reset completions -> exactly 1 succeeds
  await AdminUser.updateOne(
    { id: 'admin-reset-1' },
    {
      $set: {
        passwordResetCodeHash: hashCode('654321'),
        passwordResetExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
        passwordResetAttempts: 0,
      },
    },
  );

  const concurrentResets = await Promise.all(
    ['NewPassA1!', 'NewPassB2!', 'NewPassC3!', 'NewPassD4!', 'NewPassE5!'].map((newPassword, idx) =>
      fetch(`${baseUrl}/api/auth/forgot-password/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.0.2.${idx + 1}` },
        body: JSON.stringify({ email: 'reset@keonjharwushu.org', code: '654321', newPassword }),
      }),
    ),
  );
  const statuses = concurrentResets.map((r) => r.status).sort();
  assert.deepEqual(statuses, [200, 400, 400, 400, 400]);

  const updated = await AdminUser.findOne({ id: 'admin-reset-1' }).lean();
  assert.equal(updated.tokenVersion, 1);
  assert.equal(updated.passwordResetCodeHash, '');

  const postResetMe = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${preResetToken}` },
  });
  assert.equal(postResetMe.status, 401);
});

test('Email change enforces 5-attempt atomic lockout and single-use consume against real MongoDB', async () => {
  const passwordHash = await bcrypt.hash('CurrentPass123!', 10);
  const userDoc = await AdminUser.create({
    id: 'admin-email-1',
    name: 'Email Tester',
    email: 'old@keonjharwushu.org',
    passwordHash,
    role: 'district_admin',
    isActive: true,
    tokenVersion: 0,
    pendingEmail: 'new@keonjharwushu.org',
    emailChangeCodeHash: hashCode('112233'),
    emailChangeExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
    emailChangeAttempts: 0,
  });
  const token = signAuthToken(userDoc.toObject(), { jwtSecret: TEST_JWT_SECRET });

  const wrongAttempts = await Promise.all(
    Array.from({ length: 20 }, () =>
      fetch(`${baseUrl}/api/auth/confirm-email-change`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: '000000' }),
      }),
    ),
  );
  assert.ok(wrongAttempts.every((res) => res.status === 400));

  const lockedUser = await AdminUser.findOne({ id: 'admin-email-1' }).lean();
  assert.equal(lockedUser.emailChangeCodeHash, '');
  assert.equal(lockedUser.pendingEmail, '');

  const validAfterLockout = await fetch(`${baseUrl}/api/auth/confirm-email-change`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: '112233' }),
  });
  assert.equal(validAfterLockout.status, 400);

  // Fresh email change code -> 5 concurrent confirmations -> exactly 1 succeeds
  await AdminUser.updateOne(
    { id: 'admin-email-1' },
    {
      $set: {
        pendingEmail: 'new@keonjharwushu.org',
        emailChangeCodeHash: hashCode('445566'),
        emailChangeExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
        emailChangeAttempts: 0,
      },
    },
  );

  const concurrentConfirms = await Promise.all(
    Array.from({ length: 5 }, () =>
      fetch(`${baseUrl}/api/auth/confirm-email-change`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: '445566' }),
      }),
    ),
  );
  const statuses = concurrentConfirms.map((r) => r.status).sort();
  assert.deepEqual(statuses, [200, 400, 400, 400, 400]);

  const updated = await AdminUser.findOne({ id: 'admin-email-1' }).lean();
  assert.equal(updated.email, 'new@keonjharwushu.org');
  assert.equal(updated.pendingEmail, '');
  assert.equal(updated.emailChangeCodeHash, '');
});
