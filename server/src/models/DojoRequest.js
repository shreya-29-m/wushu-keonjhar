import mongoose from 'mongoose';
import { CMS_FIELD_LIMITS } from '../utils/fieldLimits.js';

const LIMITS = CMS_FIELD_LIMITS['dojo-requests'];

const { Schema } = mongoose;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

function isValidOptionalEmail(val) {
  if (!val) return true;
  return val.length <= LIMITS.email && EMAIL_RE.test(val);
}

const dojoRequestSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    status: { type: String, enum: ['pending', 'reviewed', 'approved', 'rejected'], default: 'pending' },
    dojoName: { type: String, required: true, trim: true, maxlength: LIMITS.dojoName },
    districtLocation: { type: String, required: true, trim: true, maxlength: LIMITS.districtLocation },
    fullAddress: { type: String, required: true, trim: true, maxlength: LIMITS.fullAddress },
    headCoachName: { type: String, required: true, trim: true, maxlength: LIMITS.headCoachName },
    contactPhone: {
      type: String,
      required: true,
      trim: true,
      maxlength: LIMITS.phone,
      match: [PHONE_RE, 'contactPhone must be a valid 10-digit Indian phone number.'],
    },
    email: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
      maxlength: LIMITS.email,
      validate: { validator: isValidOptionalEmail, message: 'email must be a valid email address.' },
    },
    comment: { type: String, default: '', trim: true, maxlength: LIMITS.comment },
    adminNotes: { type: String, default: '', trim: true, maxlength: LIMITS.adminNotes },
    reviewedBy: { type: String, default: '', trim: true, maxlength: LIMITS.reviewedBy },
    reviewedAt: { type: Date, default: null },
    publishedDojoId: { type: String, default: '', trim: true },
    submittedAt: { type: Date, default: Date.now, immutable: true },
  },
  { timestamps: true },
);

const DojoRequest = mongoose.models.DojoRequest || mongoose.model('DojoRequest', dojoRequestSchema);

export default DojoRequest;
