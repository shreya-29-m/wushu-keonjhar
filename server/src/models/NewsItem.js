import mongoose from 'mongoose';
import { CMS_FIELD_LIMITS } from '../utils/fieldLimits.js';
import { ISO_DATE_RE, isValidActionDestination } from './validators.js';

const LIMITS = CMS_FIELD_LIMITS.news;

const newsItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    headline: { type: String, required: true, trim: true, maxlength: LIMITS.headline },
    publishDate: {
      type: String,
      required: true,
      match: [ISO_DATE_RE, 'publishDate must use ISO YYYY-MM-DD format.'],
    },
    category: {
      type: String,
      required: true,
      trim: true,
      default: 'General',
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
      maxlength: LIMITS.shortSummary,
    },
    fullContent: { type: String, default: '', trim: true, maxlength: LIMITS.fullContent },
    coverPhoto: { type: String, default: '', trim: true },
    coverAlt: { type: String, default: '', trim: true },
    objectTop: { type: Boolean, default: false },
    actionButtonText: { type: String, default: '', trim: true, maxlength: LIMITS.actionButtonText },
    actionButtonDestination: {
      type: String,
      trim: true,
      maxlength: LIMITS.actionButtonDestination,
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
