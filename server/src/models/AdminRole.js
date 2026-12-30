import mongoose from 'mongoose';
import { CMS_FIELD_LIMITS } from '../utils/fieldLimits.js';

const LIMITS = CMS_FIELD_LIMITS.roles;

const adminRoleSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, unique: true, trim: true, maxlength: LIMITS.name },
    description: { type: String, default: '', trim: true, maxlength: LIMITS.description },
    isSystem: { type: Boolean, default: false },
    roleType: { type: String, enum: ['system', 'custom'], default: 'custom' },
    hierarchyLevel: { type: String, enum: ['association_admin', 'lower_admin', 'custom'], default: 'custom' },
    permissions: { type: [String], default: [] },
  },
  { timestamps: true },
);

const AdminRole = mongoose.models.AdminRole || mongoose.model('AdminRole', adminRoleSchema);

export default AdminRole;
