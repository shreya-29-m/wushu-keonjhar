import { useRef, useState } from 'react';
import { getAdminMediaLibrary, uploadAdminPhoto } from '../../services/adminService';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

export default function CloudinaryImageUpload({
  purpose = 'gallery',
  folder = '',
  onUploaded,
  label = 'Upload Photo',
  allowLibrary = true,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryItems, setLibraryItems] = useState([]);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    setUploadSuccess('');

    if (!ALLOWED_TYPES.has(file.type)) {
      setUploadError('Select a JPG, PNG, WebP, or GIF image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError('Image file size must be 5 MB or less.');
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const uploaded = await uploadAdminPhoto({ dataUrl, fileName: file.name, purpose, folder });
      onUploaded?.(uploaded);
      setUploadSuccess(`Uploaded ${file.name} to Cloudinary.`);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Cloudinary upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  }

  async function handleToggleLibrary() {
    if (libraryOpen) {
      setLibraryOpen(false);
      return;
    }
    setUploadError('');
    setLibraryOpen(true);
    setLibraryLoading(true);
    try {
      const res = await getAdminMediaLibrary();
      setLibraryItems(Array.isArray(res?.items) ? res.items : []);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to load uploaded media library.');
    } finally {
      setLibraryLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-sm cursor-pointer hover:border-light-primary">
          <span className="material-symbols-outlined text-label-md" aria-hidden="true">
            cloud_upload
          </span>
          <span>{uploading ? 'Uploading...' : label}</span>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            disabled={uploading}
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
        {allowLibrary && (
          <button
            type="button"
            onClick={handleToggleLibrary}
            className="px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface dark:text-dark-on-surface hover:border-light-primary"
          >
            {libraryOpen ? 'Close Library' : 'Choose from Library'}
          </button>
        )}
        <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          JPG, PNG, WebP · Max 5 MB
        </span>
      </div>

      {libraryOpen && (
        <div className="p-2 rounded border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface dark:bg-dark-surface space-y-2">
          {libraryLoading ? (
            <p className="font-body text-xs">Loading uploaded Cloudinary images...</p>
          ) : libraryItems.length === 0 ? (
            <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No uploaded Cloudinary images in library yet.
            </p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-44 overflow-y-auto">
              {libraryItems.map((asset) => (
                <button
                  key={asset.mediaUrl}
                  type="button"
                  title={asset.title}
                  onClick={() => {
                    onUploaded?.({
                      mediaUrl: asset.mediaUrl,
                      cloudinaryPublicId: asset.cloudinaryPublicId || '',
                      mediaProvider: 'cloudinary',
                    });
                    setLibraryOpen(false);
                    setUploadSuccess(`Selected "${asset.title}" from library.`);
                  }}
                  className="group text-left rounded border border-light-outline-variant/60 hover:border-light-primary overflow-hidden"
                >
                  <img src={asset.mediaUrl} alt={asset.title} className="w-full h-14 object-cover" />
                  <span className="block px-1 py-0.5 text-[10px] truncate">{asset.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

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
