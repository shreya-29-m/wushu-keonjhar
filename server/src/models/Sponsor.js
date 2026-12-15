import mongoose from 'mongoose';

const sponsorSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    organizationName: { type: String, required: true, trim: true, maxlength: 120 },
    organizationLogo: { type: String, required: true, trim: true },
    logoAlt: { type: String, default: '', trim: true, maxlength: 160 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Sponsor = mongoose.models.Sponsor || mongoose.model('Sponsor', sponsorSchema);

export default Sponsor;
