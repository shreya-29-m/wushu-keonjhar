import mongoose from 'mongoose';
import { isValidOptionalYouTubeUrl, ISO_DATE_RE } from './validators.js';

const { Schema } = mongoose;

const galleryMediaSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    album: { type: Schema.Types.ObjectId, ref: 'GalleryAlbum', default: null },
    albumId: { type: String, required: true, trim: true },
    mediaType: { type: String, required: true, enum: ['photo', 'video'] },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    captureDate: {
      type: String,
      required: true,
      match: [ISO_DATE_RE, 'captureDate must use ISO YYYY-MM-DD format.'],
    },
    shortCaption: { type: String, default: '', trim: true, maxlength: 200 },
    mediaUrl: { type: String, required: true, trim: true },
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

const GalleryMedia = mongoose.models.GalleryMedia || mongoose.model('GalleryMedia', galleryMediaSchema);

export default GalleryMedia;
