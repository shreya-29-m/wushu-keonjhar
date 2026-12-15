import mongoose from 'mongoose';
import { inferMediaProvider, normalizeAlbumIds } from '../utils/galleryHelpers.js';
import { isValidOptionalYouTubeUrl, ISO_DATE_RE } from './validators.js';

const { Schema } = mongoose;

const galleryMediaSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    album: { type: Schema.Types.ObjectId, ref: 'GalleryAlbum', default: null },
    albumId: { type: String, default: '', trim: true },
    albumIds: { type: [String], default: [] },
    mediaType: { type: String, required: true, enum: ['photo', 'video'] },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    altText: { type: String, default: '', trim: true, maxlength: 160 },
    captureDate: {
      type: String,
      required: true,
      match: [ISO_DATE_RE, 'captureDate must use ISO YYYY-MM-DD format.'],
    },
    shortCaption: { type: String, default: '', trim: true, maxlength: 200 },
    mediaUrl: { type: String, required: true, trim: true },
    mediaProvider: {
      type: String,
      enum: ['local', 'cloudinary', 'youtube', 'external'],
    },
    cloudinaryPublicId: { type: String, default: '', trim: true },
    cloudinaryAssetId: { type: String, default: '', trim: true },
    mediaMeta: {
      width: { type: Number },
      height: { type: Number },
      format: { type: String, default: '', trim: true },
      bytes: { type: Number },
    },
    videoUrl: {
      type: String,
      default: '',
      trim: true,
      validate: {
        validator: isValidOptionalYouTubeUrl,
        message: 'videoUrl must be an approved HTTPS YouTube URL (youtube.com, youtu.be, or youtube-nocookie.com).',
      },
    },
    duration: { type: String, default: '', trim: true },
    category: { type: String, default: '', trim: true },
    shortTitle: { type: String, default: '', trim: true },
    desc: { type: String, default: '', trim: true, maxlength: 600 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

galleryMediaSchema.pre('validate', function syncGalleryMediaFields() {
  const normalizedAlbums = normalizeAlbumIds(this.albumIds, this.albumId);
  this.albumIds = normalizedAlbums;
  this.albumId = normalizedAlbums[0] || '';
  if (normalizedAlbums.length === 0) {
    this.invalidate('albumIds', 'At least one album is required.');
  }
  this.mediaProvider = inferMediaProvider(this);
});

const GalleryMedia = mongoose.models.GalleryMedia || mongoose.model('GalleryMedia', galleryMediaSchema);

export default GalleryMedia;
