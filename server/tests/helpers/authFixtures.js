import bcrypt from 'bcryptjs';
import { createApp } from '../../src/app.js';
import { startTestServer } from './httpTestUtils.js';

export const AUTH_TEST_SECRET = 'kdwa-test-secret-key-for-unit-tests';

export async function startAuthTestServer({ trustProxy } = {}) {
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
    jwtSecret: AUTH_TEST_SECRET,
    platformRecoveryKey: 'super-secure-recovery-token-2026',
    findUserByEmail: async (email) => Array.from(users.values()).find((u) => u.email === email) || null,
    findUserById: async (id) => users.get(id) || null,
    updatePasswordHash: async (id, nextHash) => {
      const target = users.get(id);
      if (target) target.passwordHash = nextHash;
    },
  };

  const app = createApp({ authDeps, trustProxy });
  const { server, baseUrl } = await startTestServer(app);
  return { app, server, users, baseUrl };
}
