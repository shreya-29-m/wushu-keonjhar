import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    timestamp: { type: Date, default: Date.now, index: true },
    actorId: { type: String, default: '', trim: true, index: true },
    actorName: { type: String, default: '', trim: true },
    actorEmail: { type: String, default: '', trim: true },
    actorRole: { type: String, default: '', trim: true },
    action: { type: String, required: true, trim: true, index: true },
    targetType: { type: String, required: true, trim: true, index: true },
    targetId: { type: String, default: '', trim: true, index: true },
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
    status: { type: String, enum: ['success', 'failure'], default: 'success', index: true },
  },
  { timestamps: false },
);

const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);

export default AuditLog;
