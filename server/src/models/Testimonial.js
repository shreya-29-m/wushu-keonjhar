import mongoose from 'mongoose';
import { CMS_FIELD_LIMITS } from '../utils/fieldLimits.js';

const LIMITS = CMS_FIELD_LIMITS.testimonials;

const testimonialSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    personDisplayName: { type: String, required: true, trim: true, maxlength: LIMITS.personDisplayName },
    role: { type: String, required: true, trim: true },
    roleDisplay: { type: String, default: '', trim: true, maxlength: LIMITS.roleDisplay },
    testimonial: { type: String, required: true, trim: true, maxlength: LIMITS.testimonial },
    displayOrder: { type: Number, default: 1, min: LIMITS.displayOrder.min },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Testimonial = mongoose.models.Testimonial || mongoose.model('Testimonial', testimonialSchema);

export default Testimonial;
