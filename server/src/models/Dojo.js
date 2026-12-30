import mongoose from 'mongoose';
import { CMS_FIELD_LIMITS } from '../utils/fieldLimits.js';
import { isValidOptionalTime } from './validators.js';

const LIMITS = CMS_FIELD_LIMITS.dojos;

const { Schema } = mongoose;

const dojoSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    key: { type: String, required: true, unique: true, trim: true },
    dojoName: { type: String, required: true, trim: true, maxlength: LIMITS.dojoName },
    fullName: { type: String, required: true, trim: true, maxlength: LIMITS.fullName },
    townArea: {
      type: String,
      required: true,
      trim: true,
      maxlength: LIMITS.townArea,
    },
    district: { type: String, default: '', trim: true, maxlength: LIMITS.district },
    googleMapsLink: { type: String, default: '', trim: true, maxlength: LIMITS.googleMapsLink },
    headCoach: { type: Schema.Types.ObjectId, ref: 'Member', default: null },
    headCoachId: {
      type: String,
      default: '',
      trim: true,
      validate: {
        validator(v) {
          return this.isVisible === false || Boolean(String(v || '').trim());
        },
        message: 'headCoachId is required when dojo is visible.',
      },
    },
    trainingStyles: {
      type: [String],
      default: [],
      validate: {
        validator(styles) {
          return this.isVisible === false || (Array.isArray(styles) && styles.length > 0);
        },
        message: 'At least one training style is required.',
      },
    },
    morningStartTime: {
      type: String,
      default: '',
      validate: { validator: isValidOptionalTime, message: 'Invalid HH:MM' },
    },
    morningEndTime: {
      type: String,
      default: '',
      validate: { validator: isValidOptionalTime, message: 'Invalid HH:MM' },
    },
    eveningStartTime: {
      type: String,
      default: '',
      validate: { validator: isValidOptionalTime, message: 'Invalid HH:MM' },
    },
    eveningEndTime: {
      type: String,
      default: '',
      validate: { validator: isValidOptionalTime, message: 'Invalid HH:MM' },
    },
    summarySchedule: { type: String, default: '', trim: true },
    dojoPhoto: {
      type: String,
      default: '',
      trim: true,
      validate: {
        validator(v) {
          return this.isVisible === false || Boolean(String(v || '').trim());
        },
        message: 'dojoPhoto is required when dojo is visible.',
      },
    },
    dojoAlt: { type: String, default: '', trim: true },
    fullAddress: { type: String, required: true, trim: true, maxlength: LIMITS.fullAddress },
    nearbyLandmark: { type: String, default: '', trim: true, maxlength: LIMITS.nearbyLandmark },
    howToReach: { type: String, default: '', trim: true, maxlength: LIMITS.howToReach },
    contactPhone: { type: String, default: '', trim: true, maxlength: LIMITS.contactPhone },
    contactEmail: { type: String, default: '', trim: true, maxlength: LIMITS.contactEmail },
    assistantCoachName: { type: String, default: '', trim: true, maxlength: LIMITS.assistantCoachName },
    studentCount: { type: Number, min: LIMITS.studentCount.min, max: LIMITS.studentCount.max, default: null },
    establishedYear: { type: Number, min: LIMITS.establishedYear.min, max: LIMITS.establishedYear.max, default: null },
    trainingDays: { type: [String], default: [] },
    dojoLogo: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true, maxlength: LIMITS.description },
    shortMapLabel: {
      type: String,
      default: '',
      trim: true,
      maxlength: LIMITS.shortMapLabel,
      validate: {
        validator(v) {
          return this.isVisible === false || Boolean(String(v || '').trim());
        },
        message: 'shortMapLabel is required when dojo is visible.',
      },
    },
    internalCoachNote: { type: String, default: '', trim: true, maxlength: LIMITS.internalCoachNote },
    mapPinPos: {
      left: { type: String, default: '50%' },
      top: { type: String, default: '50%' },
    },
    pinLabel: { type: String, default: '', trim: true },
    displayOrder: { type: Number, default: 99, min: LIMITS.displayOrder.min },
    showOnDojosPage: { type: Boolean, default: true },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Dojo = mongoose.models.Dojo || mongoose.model('Dojo', dojoSchema);

export default Dojo;
