import mongoose from 'mongoose';
import { ISO_DATE_RE, isValidActionDestination } from './validators.js';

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
    shortSummary: {
      type: String,
      required: function requireSummaryForNewsPage() {
        return this.whereToShow !== 'Live Update Only';
      },
      default: '',
      trim: true,
      maxlength: 600,
    },
    fullContent: { type: String, default: '', trim: true, maxlength: 4000 },
    coverPhoto: { type: String, default: '', trim: true },
    coverAlt: { type: String, default: '', trim: true },
    objectTop: { type: Boolean, default: false },
    actionButtonText: { type: String, default: '', trim: true, maxlength: 50 },
    actionButtonDestination: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
      validate: {
        validator: isValidActionDestination,
        message: 'actionButtonDestination must be an internal site route or valid http(s) URL.',
      },
    },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const NewsItem = mongoose.models.NewsItem || mongoose.model('NewsItem', newsItemSchema);

export default NewsItem;
