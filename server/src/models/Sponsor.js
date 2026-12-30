import mongoose from 'mongoose';
import { CMS_FIELD_LIMITS } from '../utils/fieldLimits.js';

const LIMITS = CMS_FIELD_LIMITS.sponsors;

const sponsorSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    organizationName: { type: String, required: true, trim: true, maxlength: LIMITS.organizationName },
    organizationLogo: { type: String, required: true, trim: true },
    logoAlt: { type: String, default: '', trim: true, maxlength: LIMITS.logoAlt },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Sponsor = mongoose.models.Sponsor || mongoose.model('Sponsor', sponsorSchema);

export default Sponsor;
