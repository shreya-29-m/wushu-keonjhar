import mongoose from 'mongoose';

const galleryAlbumSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    albumName: { type: String, required: true, trim: true, maxlength: 120 },
    albumCoverPhoto: { type: String, required: true, trim: true },
    albumCoverAlt: { type: String, default: '', trim: true, maxlength: 160 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const GalleryAlbum = mongoose.models.GalleryAlbum || mongoose.model('GalleryAlbum', galleryAlbumSchema);

export default GalleryAlbum;
