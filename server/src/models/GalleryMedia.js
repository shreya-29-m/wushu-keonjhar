import mongoose from 'mongoose';
import { CMS_FIELD_LIMITS } from '../utils/fieldLimits.js';
import { inferMediaProvider, inferVideoSource, normalizeAlbumIds } from '../utils/galleryHelpers.js';
import { isValidHttpUrl, isValidOptionalYouTubeUrl, ISO_DATE_RE } from './validators.js';

const LIMITS = CMS_FIELD_LIMITS['gallery-media'];

const { Schema } = mongoose;

const galleryMediaSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    album: { type: Schema.Types.ObjectId, ref: 'GalleryAlbum', default: null },
    albumId: { type: String, default: '', trim: true },
    albumIds: { type: [String], default: [] },
    mediaType: { type: String, required: true, enum: ['photo', 'video'] },
    title: { type: String, required: true, trim: true, maxlength: LIMITS.title },
    altText: { type: String, default: '', trim: true, maxlength: LIMITS.altText },
    captureDate: {
      type: String,
      required: true,
      match: [ISO_DATE_RE, 'captureDate must use ISO YYYY-MM-DD format.'],
    },
    shortCaption: { type: String, default: '', trim: true, maxlength: LIMITS.shortCaption },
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
    },
    videoSource: {
      type: String,
      enum: ['youtube', 'cloudinary', ''],
      default: '',
    },
    videoCloudinaryPublicId: { type: String, default: '', trim: true },
    videoCloudinaryAssetId: { type: String, default: '', trim: true },
    videoMeta: {
      width: { type: Number },
      height: { type: Number },
      format: { type: String, default: '', trim: true },
      bytes: { type: Number },
      duration: { type: Number },
    },
    thumbnailUrl: { type: String, default: '', trim: true },
    generatedThumbnailUrl: { type: String, default: '', trim: true },
    customThumbnailUrl: { type: String, default: '', trim: true },
    thumbnailCloudinaryPublicId: { type: String, default: '', trim: true },
    thumbnailCloudinaryAssetId: { type: String, default: '', trim: true },
    duration: { type: String, default: '', trim: true },
    category: { type: String, default: '', trim: true },
    shortTitle: { type: String, default: '', trim: true },
    desc: { type: String, default: '', trim: true, maxlength: LIMITS.desc },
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
  if (this.mediaType === 'video') {
    this.videoSource = inferVideoSource(this);
    if (this.videoSource === 'youtube' && !isValidOptionalYouTubeUrl(this.videoUrl)) {
      this.invalidate(
        'videoUrl',
        'videoUrl must be an approved HTTPS YouTube URL (youtube.com, youtu.be, or youtube-nocookie.com).',
      );
    }
    if (this.videoSource === 'cloudinary' && this.videoUrl && !isValidHttpUrl(this.videoUrl)) {
      this.invalidate('videoUrl', 'Cloudinary videoUrl must be a valid HTTPS URL.');
    }
  } else if (this.videoUrl && !isValidOptionalYouTubeUrl(this.videoUrl)) {
    this.invalidate(
      'videoUrl',
      'videoUrl must be an approved HTTPS YouTube URL (youtube.com, youtu.be, or youtube-nocookie.com).',
    );
  }
  this.mediaProvider = inferMediaProvider(this);
});

const GalleryMedia = mongoose.models.GalleryMedia || mongoose.model('GalleryMedia', galleryMediaSchema);

export default GalleryMedia;
