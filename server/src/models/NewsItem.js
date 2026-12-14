import mongoose from 'mongoose';
import { ISO_DATE_RE } from './validators.js';

const newsItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    headline: { type: String, required: true, trim: true, maxlength: 160 },
    publishDate: {
      type: String,
      required: true,
      match: [ISO_DATE_RE, 'publishDate must use ISO YYYY-MM-DD format.'],
    },
    category: {
      type: String,
      required: true,
      enum: ['Facility', 'Training', 'Selection', 'Admissions', 'Championship', 'General'],
    },
    whereToShow: {
      type: String,
      required: true,
      enum: ['Live Update + News Page', 'Live Update Only', 'News Page Only'],
      default: 'Live Update + News Page',
    },
    shortSummary: { type: String, required: true, trim: true, maxlength: 600 },
    coverPhoto: { type: String, required: true, trim: true },
    coverAlt: { type: String, default: '', trim: true },
    objectTop: { type: Boolean, default: false },
    actionButtonText: { type: String, default: '', trim: true, maxlength: 50 },
    actionButtonDestination: {
      type: String,
      enum: ['', '/dojos', '/events', '/gallery', '/achievements', '/#contact', '/contact', '/news'],
      default: '',
    },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const NewsItem = mongoose.models.NewsItem || mongoose.model('NewsItem', newsItemSchema);

export default NewsItem;
