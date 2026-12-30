import mongoose from 'mongoose';
import { CMS_FIELD_LIMITS } from '../utils/fieldLimits.js';
import { isValidOptionalIsoDate, isValidOptionalTime, ISO_DATE_RE, TIME_24H_RE } from './validators.js';

const LIMITS = CMS_FIELD_LIMITS.events;

const eventItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    eventTitle: { type: String, required: true, trim: true, maxlength: LIMITS.eventTitle },
    eventType: { type: String, required: true, trim: true },
    ageCategory: { type: String, required: true, trim: true },
    startDate: {
      type: String,
      required: true,
      match: [ISO_DATE_RE, 'startDate must use ISO YYYY-MM-DD format.'],
    },
    endDate: {
      type: String,
      default: '',
      validate: {
        validator: isValidOptionalIsoDate,
        message: 'endDate must use ISO YYYY-MM-DD format.',
      },
    },
    startTime: {
      type: String,
      required: true,
      match: [TIME_24H_RE, 'startTime must use 24-hour HH:MM format.'],
    },
    endTime: {
      type: String,
      default: '',
      validate: {
        validator: isValidOptionalTime,
        message: 'endTime must use 24-hour HH:MM format.',
      },
    },
    venueLocation: { type: String, required: true, trim: true, maxlength: LIMITS.venueLocation },
    shortDescription: { type: String, required: true, trim: true, maxlength: LIMITS.shortDescription },
    schedule: { type: String, default: '', trim: true, maxlength: LIMITS.schedule },
    guidelines: { type: String, default: '', trim: true, maxlength: LIMITS.guidelines },
    registrationInfo: { type: String, default: '', trim: true, maxlength: LIMITS.registrationInfo },
    eventPhoto: { type: String, required: true, trim: true },
    eventAlt: { type: String, default: '', trim: true },
    buttonText: { type: String, required: true, trim: true, maxlength: LIMITS.buttonText },
    buttonDestination: {
      type: String,
      required: true,
      enum: ['/#contact', '/contact', '/dojos', '/events', '/gallery', '/news', '/achievements'],
    },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const EventItem = mongoose.models.EventItem || mongoose.model('EventItem', eventItemSchema);

export default EventItem;
