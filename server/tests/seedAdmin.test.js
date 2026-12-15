import assert from 'node:assert/strict';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import AdminUser from '../src/models/AdminUser.js';
import { seedInitialPlatformAdmin } from '../src/seed/seedAdmin.js';

function createMemoryAdminUserModel(initialUsers = []) {
  const users = initialUsers.map((u) => ({ ...u }));
  return {
    users,
    findOne: async (filter) => {
      return users.find((u) => Object.entries(filter).every(([key, value]) => u[key] === value)) || null;
    },
    create: async (payload) => {
      const doc = new AdminUser(payload);
      await doc.validate();
      const plain = doc.toObject();
      users.push(plain);
      return plain;
    },
  };
}

test('seedInitialPlatformAdmin rejects missing or weak environment credentials', async () => {
  const model = createMemoryAdminUserModel();

  await assert.rejects(
    () => seedInitialPlatformAdmin({ env: {}, AdminUserModel: model }),
    /PLATFORM_ADMIN_NAME is required/i,
  );
  await assert.rejects(
    () =>
      seedInitialPlatformAdmin({
        env: { PLATFORM_ADMIN_NAME: 'Admin', PLATFORM_ADMIN_EMAIL: 'bad-email' },
        AdminUserModel: model,
      }),
    /PLATFORM_ADMIN_EMAIL is required/i,
  );
  await assert.rejects(
    () =>
      seedInitialPlatformAdmin({
        env: {
          PLATFORM_ADMIN_NAME: 'Admin',
          PLATFORM_ADMIN_EMAIL: 'owner@keonjharwushu.org',
          PLATFORM_ADMIN_PASSWORD: 'short',
        },
        AdminUserModel: model,
      }),
    /minimum 8 characters/i,
  );
});

test('seedInitialPlatformAdmin creates hashed platform_admin once and is idempotent on repeat runs', async () => {
  const model = createMemoryAdminUserModel();
  const env = {
    PLATFORM_ADMIN_NAME: 'KDWA Owner',
    PLATFORM_ADMIN_EMAIL: 'Owner@KeonjharWushu.org',
    PLATFORM_ADMIN_PASSWORD: 'StrongInitialPassword!2026',
  };

  const first = await seedInitialPlatformAdmin({ env, AdminUserModel: model });
  assert.equal(first.created, true);
  assert.equal(first.skipped, false);
  assert.equal(first.role, 'platform_admin');
  assert.equal(first.email, 'owner@keonjharwushu.org');
  assert.equal(model.users.length, 1);

  const saved = model.users[0];
  assert.notEqual(saved.passwordHash, env.PLATFORM_ADMIN_PASSWORD);
  assert.equal(await bcrypt.compare(env.PLATFORM_ADMIN_PASSWORD, saved.passwordHash), true);
  assert.equal(saved.isActive, true);
  assert.deepEqual(saved.permissions, []);

  // Re-running with same email is idempotent
  const second = await seedInitialPlatformAdmin({ env, AdminUserModel: model });
  assert.equal(second.created, false);
  assert.equal(second.skipped, true);
  assert.equal(model.users.length, 1);

  // Attempting to bootstrap a second Platform Admin with a different email is also skipped without leaking email
  const differentAttempt = await seedInitialPlatformAdmin({
    env: { ...env, PLATFORM_ADMIN_EMAIL: 'another@keonjharwushu.org' },
    AdminUserModel: model,
  });
  assert.equal(differentAttempt.created, false);
  assert.equal(differentAttempt.skipped, true);
  assert.equal(differentAttempt.email, undefined);
  assert.equal(model.users.length, 1);
});

test('seedInitialPlatformAdmin refuses to escalate an existing non-platform account', async () => {
  const model = createMemoryAdminUserModel([
    {
      id: 'district-user-1',
      name: 'District Staff',
      email: 'staff@keonjharwushu.org',
      passwordHash: await bcrypt.hash('existing-pass', 10),
      role: 'district_admin',
      permissions: ['news.view'],
      isActive: true,
    },
  ]);

  await assert.rejects(
    () =>
      seedInitialPlatformAdmin({
        env: {
          PLATFORM_ADMIN_NAME: 'Attempt Escalation',
          PLATFORM_ADMIN_EMAIL: 'staff@keonjharwushu.org',
          PLATFORM_ADMIN_PASSWORD: 'NewPassword!2026',
        },
        AdminUserModel: model,
      }),
    /cannot be promoted to Platform Admin/i,
  );

  assert.equal(model.users.length, 1);
  assert.equal(model.users[0].role, 'district_admin');
});
