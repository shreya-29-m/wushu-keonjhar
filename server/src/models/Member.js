import mongoose from 'mongoose';
import { CMS_FIELD_LIMITS } from '../utils/fieldLimits.js';

const LIMITS = CMS_FIELD_LIMITS.members;

const { Schema } = mongoose;

const memberSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    fullName: { type: String, required: true, trim: true, maxlength: LIMITS.fullName },
    roleCategory: {
      type: String,
      required: true,
      trim: true,
    },
    officialTitle: { type: String, required: true, trim: true, maxlength: LIMITS.officialTitle },
    reportsToMember: { type: Schema.Types.ObjectId, ref: 'Member', default: null },
    reportsTo: { type: String, default: null },
    dojoRef: { type: Schema.Types.ObjectId, ref: 'Dojo', default: null },
    assignedDojo: { type: String, default: null },
    shortBio: { type: String, required: true, trim: true, maxlength: LIMITS.shortBio },
    profilePhoto: { type: String, required: true, trim: true },
    profilePhotoAlt: { type: String, default: '', trim: true, maxlength: LIMITS.profilePhotoAlt },
    isCertifiedCoach: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Member = mongoose.models.Member || mongoose.model('Member', memberSchema);

export default Member;
