import mongoose from 'mongoose';
import { CMS_FIELD_LIMITS } from '../utils/fieldLimits.js';

const LIMITS = CMS_FIELD_LIMITS.contact;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const contactMessageSchema = new mongoose.Schema(
  {
    visitorName: {
      type: String,
      required: true,
      trim: true,
      minlength: LIMITS.visitorName.min,
      maxlength: LIMITS.visitorName.max,
    },
    visitorEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: LIMITS.visitorEmail,
      match: [EMAIL_RE, 'visitorEmail must be a valid email address.'],
    },
    visitorPhone: { type: String, default: '', trim: true, maxlength: LIMITS.visitorPhone },
    inquiryTopic: { type: String, required: true, trim: true, maxlength: LIMITS.inquiryTopic },
    messageBody: {
      type: String,
      required: true,
      trim: true,
      minlength: LIMITS.messageBody.min,
      maxlength: LIMITS.messageBody.max,
    },
    submittedAt: { type: Date, default: Date.now, immutable: true },
  },
  { timestamps: false },
);

const ContactMessage = mongoose.models.ContactMessage || mongoose.model('ContactMessage', contactMessageSchema);

export default ContactMessage;
