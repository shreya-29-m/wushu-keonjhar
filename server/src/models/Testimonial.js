import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    personDisplayName: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, enum: ['Athlete', 'Parent', 'Coach', 'Alumni', 'Others'] },
    roleDisplay: { type: String, default: '', trim: true, maxlength: 100 },
    testimonial: { type: String, required: true, trim: true, maxlength: 1000 },
    displayOrder: { type: Number, default: 1, min: 1 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Testimonial = mongoose.models.Testimonial || mongoose.model('Testimonial', testimonialSchema);

export default Testimonial;
