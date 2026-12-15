import mongoose from 'mongoose';

const { Schema } = mongoose;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

function isValidOptionalEmail(val) {
  if (!val) return true;
  return val.length <= 120 && EMAIL_RE.test(val);
}

const dojoRequestSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    status: { type: String, enum: ['pending', 'reviewed', 'approved', 'rejected'], default: 'pending' },
    dojoName: { type: String, required: true, trim: true, maxlength: 120 },
    districtLocation: { type: String, required: true, trim: true, maxlength: 120 },
    fullAddress: { type: String, required: true, trim: true, maxlength: 300 },
    headCoachName: { type: String, required: true, trim: true, maxlength: 100 },
    contactPhone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 15,
      match: [PHONE_RE, 'contactPhone must be a valid 10-digit Indian phone number.'],
    },
    email: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
      maxlength: 120,
      validate: { validator: isValidOptionalEmail, message: 'email must be a valid email address.' },
    },
    comment: { type: String, default: '', trim: true, maxlength: 500 },
    adminNotes: { type: String, default: '', trim: true, maxlength: 400 },
    reviewedBy: { type: String, default: '', trim: true, maxlength: 120 },
    reviewedAt: { type: Date, default: null },
    publishedDojoId: { type: String, default: '', trim: true },
    submittedAt: { type: Date, default: Date.now, immutable: true },
  },
  { timestamps: true },
);

const DojoRequest = mongoose.models.DojoRequest || mongoose.model('DojoRequest', dojoRequestSchema);

export default DojoRequest;
