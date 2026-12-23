import { useRef, useState } from 'react';
import { uploadAdminVideo } from '../../services/adminService';

const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const ALLOWED_VIDEO_TYPES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);

export default function CloudinaryVideoUpload({ folder = '', onUploaded, label = 'Upload Video to Cloudinary' }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    setUploadSuccess('');

    if (!ALLOWED_VIDEO_TYPES.has(file.type)) {
      setUploadError('Select an MP4, WebM, or MOV video file.');
      return;
    }
    if (file.size === 0 || file.size > MAX_VIDEO_BYTES) {
      setUploadError('Video file size must be 50 MB or less.');
      return;
    }

    setUploading(true);
    try {
      const uploaded = await uploadAdminVideo({ file, folder });
      onUploaded?.(uploaded);
      setUploadSuccess(`Uploaded ${file.name} to Cloudinary.`);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Cloudinary video upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  }

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-sm cursor-pointer hover:border-light-primary">
          <span className="material-symbols-outlined text-label-md" aria-hidden="true">
            video_call
          </span>
          <span>{uploading ? 'Uploading Video...' : label}</span>
          <input
            ref={inputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            disabled={uploading}
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
        <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          MP4, WebM, MOV · Max 50 MB
        </span>
      </div>
      {uploadError && (
        <p role="alert" className="font-body text-xs text-red-600 dark:text-red-400">
          {uploadError}
        </p>
      )}
      {uploadSuccess && (
        <p role="status" className="font-body text-xs text-light-primary dark:text-dark-primary">
          {uploadSuccess}
        </p>
      )}
    </div>
  );
}
