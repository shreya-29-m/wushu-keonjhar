import mongoose from 'mongoose';
import { isValidOptionalIsoDate, isValidOptionalTime, ISO_DATE_RE, TIME_24H_RE } from './validators.js';

const eventItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    eventTitle: { type: String, required: true, trim: true, maxlength: 160 },
    eventType: { type: String, required: true, enum: ['Championship', 'Training Camp', 'Showcase'] },
    ageCategory: { type: String, required: true, enum: ['Sub-Junior', 'Junior', 'Senior', 'Combined'] },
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
    venueLocation: { type: String, required: true, trim: true, maxlength: 160 },
    shortDescription: { type: String, required: true, trim: true, maxlength: 800 },
    schedule: { type: String, default: '', trim: true, maxlength: 1200 },
    guidelines: { type: String, default: '', trim: true, maxlength: 1200 },
    registrationInfo: { type: String, default: '', trim: true, maxlength: 800 },
    eventPhoto: { type: String, required: true, trim: true },
    eventAlt: { type: String, default: '', trim: true },
    buttonText: { type: String, required: true, trim: true, maxlength: 60 },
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
