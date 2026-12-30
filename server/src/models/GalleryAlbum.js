import mongoose from 'mongoose';
import { CMS_FIELD_LIMITS } from '../utils/fieldLimits.js';

const LIMITS = CMS_FIELD_LIMITS['gallery-albums'];

const galleryAlbumSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    albumName: { type: String, required: true, trim: true, maxlength: LIMITS.albumName },
    albumCoverPhoto: { type: String, required: true, trim: true },
    albumCoverAlt: { type: String, default: '', trim: true, maxlength: LIMITS.albumCoverAlt },
    parentAlbumId: {
      type: String,
      default: null,
      trim: true,
      set: (v) => {
        const cleaned = typeof v === 'string' ? v.trim() : v;
        return cleaned || null;
      },
    },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const GalleryAlbum = mongoose.models.GalleryAlbum || mongoose.model('GalleryAlbum', galleryAlbumSchema);

export default GalleryAlbum;
