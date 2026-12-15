import mongoose from 'mongoose';

const adminRoleSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
    description: { type: String, default: '', trim: true, maxlength: 240 },
    permissions: { type: [String], default: [] },
  },
  { timestamps: true },
);

const AdminRole = mongoose.models.AdminRole || mongoose.model('AdminRole', adminRoleSchema);

export default AdminRole;
