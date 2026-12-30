import mongoose from 'mongoose';
import { CMS_FIELD_LIMITS } from '../utils/fieldLimits.js';

const LIMITS = CMS_FIELD_LIMITS.faqs;

const faqItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    question: { type: String, required: true, trim: true, maxlength: LIMITS.question },
    answer: { type: String, required: true, trim: true, maxlength: LIMITS.answer },
    openByDefault: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 1, min: LIMITS.displayOrder.min },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const FaqItem = mongoose.models.FaqItem || mongoose.model('FaqItem', faqItemSchema);

export default FaqItem;
