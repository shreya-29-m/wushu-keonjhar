import mongoose from 'mongoose';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const contactMessageSchema = new mongoose.Schema(
  {
    visitorName: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    visitorEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 120,
      match: [EMAIL_RE, 'visitorEmail must be a valid email address.'],
    },
    visitorPhone: { type: String, default: '', trim: true, maxlength: 15 },
    inquiryTopic: { type: String, required: true, trim: true, maxlength: 80 },
    messageBody: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
    submittedAt: { type: Date, default: Date.now, immutable: true },
  },
  { timestamps: false },
);

const ContactMessage = mongoose.models.ContactMessage || mongoose.model('ContactMessage', contactMessageSchema);

export default ContactMessage;
