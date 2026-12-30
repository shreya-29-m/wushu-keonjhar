import { fileURLToPath, pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { getEnvConfig } from '../config/env.js';
import AdminUser from '../models/AdminUser.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function findOneLean(Model, filter) {
  const query = Model.findOne(filter);
  if (query && typeof query.lean === 'function') {
    return query.lean();
  }
  return query;
}

export async function seedInitialPlatformAdmin({ env = process.env, AdminUserModel = AdminUser } = {}) {
  const name = String(env.PLATFORM_ADMIN_NAME || '').trim();
  const email = String(env.PLATFORM_ADMIN_EMAIL || '')
    .trim()
    .toLowerCase();
  const password = String(env.PLATFORM_ADMIN_PASSWORD || '');

  if (!name || name.length > 100) {
    throw new Error('PLATFORM_ADMIN_NAME is required (1–100 characters).');
  }
  if (!email || email.length > 120 || !EMAIL_RE.test(email)) {
    throw new Error('A valid PLATFORM_ADMIN_EMAIL is required.');
  }
  if (!password || password.length < 8) {
    throw new Error('PLATFORM_ADMIN_PASSWORD is required (minimum 8 characters).');
  }

  const existingPlatformAdmin = await findOneLean(AdminUserModel, { role: 'platform_admin' });
  if (existingPlatformAdmin) {
    const sameEmail = existingPlatformAdmin.email === email;
    return {
      created: false,
      skipped: true,
      id: existingPlatformAdmin.id,
      reason: sameEmail
        ? 'Platform Admin account already exists.'
        : 'A Platform Admin account is already provisioned. Duplicate Platform Admin creation skipped.',
    };
  }

  const existingEmailOwner = await findOneLean(AdminUserModel, { email });
  if (existingEmailOwner) {
    throw new Error('An account with this email already exists and cannot be promoted to Platform Admin.');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const record = {
    id: 'platform-admin-primary',
    name,
    email,
    passwordHash,
    role: 'platform_admin',
    roleId: '',
    permissions: [],
    isActive: true,
  };

  if (typeof AdminUserModel === 'function') {
    const doc = new AdminUserModel(record);
    await doc.validate();
  }

  const created = await AdminUserModel.create(record);
  const obj = typeof created?.toObject === 'function' ? created.toObject() : created;

  return {
    created: true,
    skipped: false,
    id: obj.id,
    email: obj.email,
    role: obj.role,
  };
}

async function runCli() {
  dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });
  await connectDB(getEnvConfig().mongodbUri);
  try {
    const result = await seedInitialPlatformAdmin();
    console.log('Platform Admin bootstrap result:', result);
  } finally {
    await mongoose.disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli().catch((err) => {
    console.error('Platform Admin bootstrap failed:', err.message);
    process.exit(1);
  });
}
