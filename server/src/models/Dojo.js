import mongoose from 'mongoose';
import { isValidOptionalTime } from './validators.js';

const { Schema } = mongoose;

const dojoSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    key: { type: String, required: true, unique: true, trim: true },
    dojoName: { type: String, required: true, trim: true, maxlength: 120 },
    fullName: { type: String, required: true, trim: true, maxlength: 160 },
    townArea: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    district: { type: String, default: 'Keonjhar', trim: true, maxlength: 80 },
    googleMapsLink: { type: String, default: '', trim: true, maxlength: 400 },
    headCoach: { type: Schema.Types.ObjectId, ref: 'Member', default: null },
    headCoachId: { type: String, required: true, trim: true },
    headCoachName: { type: String, required: true, trim: true },
    trainingStyles: {
      type: [String],
      required: true,
      enum: ['Taolu', 'Sanda', 'Weapons', 'Taijiquan'],
      validate: {
        validator: (styles) => Array.isArray(styles) && styles.length > 0,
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
    dojoPhoto: { type: String, required: true, trim: true },
    dojoAlt: { type: String, default: '', trim: true },
    fullAddress: { type: String, required: true, trim: true, maxlength: 300 },
    nearbyLandmark: { type: String, default: '', trim: true, maxlength: 160 },
    howToReach: { type: String, default: '', trim: true, maxlength: 300 },
    contactPhone: { type: String, default: '', trim: true, maxlength: 30 },
    contactEmail: { type: String, default: '', trim: true, maxlength: 120 },
    assistantCoachName: { type: String, default: '', trim: true, maxlength: 100 },
    studentCount: { type: Number, min: 0, max: 10000, default: null },
    establishedYear: { type: Number, min: 1950, max: 2100, default: null },
    trainingDays: { type: [String], default: [] },
    dojoLogo: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true, maxlength: 500 },
    shortMapLabel: { type: String, required: true, trim: true, maxlength: 80 },
    mapPinPos: {
      left: { type: String, default: '50%' },
      top: { type: String, default: '50%' },
    },
    pinLabel: { type: String, default: '', trim: true },
    displayOrder: { type: Number, default: 99, min: 1 },
    showOnDojosPage: { type: Boolean, default: true },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Dojo = mongoose.models.Dojo || mongoose.model('Dojo', dojoSchema);

export default Dojo;
