import mongoose from 'mongoose';
import { CMS_FIELD_LIMITS } from '../utils/fieldLimits.js';

const LIMITS = CMS_FIELD_LIMITS.users;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const adminUserSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: LIMITS.name },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: LIMITS.email,
      match: [EMAIL_RE, 'email must be a valid email address.'],
    },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      required: true,
      enum: ['platform_admin', 'district_admin'],
      default: 'district_admin',
    },
    roleId: { type: String, default: '', trim: true },
    permissions: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    mustChangePassword: { type: Boolean, default: false },
    pendingEmail: { type: String, default: '', trim: true, lowercase: true },
    emailChangeCodeHash: { type: String, default: '' },
    emailChangeExpiresAt: { type: Date, default: null },
    emailChangeAttempts: { type: Number, default: 0 },
    passwordResetCodeHash: { type: String, default: '' },
    passwordResetExpiresAt: { type: Date, default: null },
    passwordResetAttempts: { type: Number, default: 0 },
    tokenVersion: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const AdminUser = mongoose.models.AdminUser || mongoose.model('AdminUser', adminUserSchema);

export default AdminUser;
