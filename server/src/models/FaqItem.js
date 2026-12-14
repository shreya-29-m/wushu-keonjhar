import mongoose from 'mongoose';

const faqItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    topic: {
      type: String,
      required: true,
      enum: ['Admissions', 'Training & Gear', 'Competitions', 'Safety & Rules'],
    },
    question: { type: String, required: true, trim: true, maxlength: 240 },
    answer: { type: String, required: true, trim: true, maxlength: 2000 },
    openByDefault: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 1, min: 1 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const FaqItem = mongoose.models.FaqItem || mongoose.model('FaqItem', faqItemSchema);

export default FaqItem;
