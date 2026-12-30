import SiteImage from '../common/SiteImage';
import { getYouTubeThumbnailUrl } from '../../utils/videoUtils';
import CloudinaryImageUpload from './CloudinaryImageUpload';
import CloudinaryVideoUpload from './CloudinaryVideoUpload';

export default function GalleryVideoSection({ draft, setDraft, gmLimits, inputClass }) {
  return (
    <div className="space-y-3 pt-2 border-t border-light-outline-variant/60">
      <div className="flex flex-col gap-1">
        <label htmlFor="gm-video-source" className="font-label text-label-sm">
          Video Source *
        </label>
        <select
          id="gm-video-source"
          value={draft.videoSource || 'youtube'}
          onChange={(e) => setDraft((prev) => ({ ...prev, videoSource: e.target.value }))}
          className={inputClass}
        >
          <option value="youtube">YouTube URL</option>
          <option value="cloudinary">Upload Video (Cloudinary)</option>
        </select>
      </div>

      {(draft.videoSource || 'youtube') === 'youtube' ? (
        <div className="flex flex-col gap-1">
          <label htmlFor="gm-video-url" className="font-label text-label-sm">
            YouTube Video URL *
          </label>
          <input
            id="gm-video-url"
            type="url"
            required
            value={draft.videoUrl}
            onChange={(e) => {
              const nextUrl = e.target.value;
              const genThumb = getYouTubeThumbnailUrl(nextUrl);
              setDraft((prev) => {
                const nextGenerated = genThumb || prev.generatedThumbnailUrl;
                const activeThumb = prev.customThumbnailUrl || nextGenerated || prev.mediaUrl;
                return {
                  ...prev,
                  videoSource: 'youtube',
                  videoUrl: nextUrl,
                  generatedThumbnailUrl: nextGenerated,
                  thumbnailUrl: activeThumb,
                  mediaUrl: activeThumb,
                };
              });
            }}
            placeholder="https://www.youtube.com/watch?v=..."
            className={inputClass}
          />
        </div>
      ) : (
        <div className="space-y-2">
          <CloudinaryVideoUpload
            label={draft.videoUrl ? 'Replace Cloudinary Video' : 'Upload Video to Cloudinary'}
            onUploaded={(res) =>
              setDraft((prev) => {
                const nextGenerated = res.generatedThumbnailUrl || prev.generatedThumbnailUrl;
                const activeThumb = prev.customThumbnailUrl || nextGenerated || prev.mediaUrl;
                return {
                  ...prev,
                  videoSource: 'cloudinary',
                  videoUrl: res.videoUrl,
                  videoCloudinaryPublicId: res.videoCloudinaryPublicId || '',
                  videoCloudinaryAssetId: res.videoCloudinaryAssetId || '',
                  generatedThumbnailUrl: nextGenerated,
                  thumbnailUrl: activeThumb,
                  mediaUrl: activeThumb,
                };
              })
            }
          />
          {draft.videoUrl && (
            <p className="font-mono text-[11px] truncate text-light-primary dark:text-dark-primary">
              Video ready: {draft.videoUrl}
            </p>
          )}
        </div>
      )}

      <div className="p-2.5 rounded border border-light-outline-variant/60 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm">
            Thumbnail ({draft.customThumbnailUrl ? 'Custom' : 'Auto-generated'})
          </span>
          {draft.customThumbnailUrl && (
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => {
                  const fallback = prev.generatedThumbnailUrl || getYouTubeThumbnailUrl(prev.videoUrl) || '';
                  return {
                    ...prev,
                    customThumbnailUrl: '',
                    thumbnailCloudinaryPublicId: '',
                    thumbnailCloudinaryAssetId: '',
                    thumbnailUrl: fallback,
                    mediaUrl: fallback,
                  };
                })
              }
              className="font-label text-xs text-red-600 dark:text-red-400 hover:underline"
            >
              Remove Custom Thumbnail
            </button>
          )}
        </div>
        {(draft.customThumbnailUrl || draft.thumbnailUrl || draft.mediaUrl) && (
          <div className="w-32 h-20 rounded overflow-hidden bg-pine-overlay">
            <SiteImage
              src={draft.customThumbnailUrl || draft.thumbnailUrl || draft.mediaUrl}
              alt={draft.altText || draft.title || 'Video thumbnail'}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <CloudinaryImageUpload
          purpose="gallery"
          label={draft.customThumbnailUrl ? 'Replace Custom Thumbnail' : 'Upload Custom Thumbnail'}
          onUploaded={(res) =>
            setDraft((prev) => ({
              ...prev,
              customThumbnailUrl: res.mediaUrl,
              thumbnailUrl: res.mediaUrl,
              mediaUrl: res.mediaUrl,
              thumbnailCloudinaryPublicId: res.cloudinaryPublicId || '',
              thumbnailCloudinaryAssetId: res.cloudinaryAssetId || '',
            }))
          }
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="gm-short-title" className="font-label text-label-sm">
          Short Title (Home Highlight Card)
        </label>
        <input
          id="gm-short-title"
          type="text"
          maxLength={100}
          value={draft.shortTitle || ''}
          onChange={(e) => setDraft((prev) => ({ ...prev, shortTitle: e.target.value }))}
          placeholder="Optional — defaults to Title"
          className={inputClass}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="gm-duration" className="font-label text-label-sm">
            Duration
          </label>
          <input
            id="gm-duration"
            type="text"
            maxLength={20}
            value={draft.duration || ''}
            onChange={(e) => setDraft((prev) => ({ ...prev, duration: e.target.value }))}
            placeholder="e.g. 02:18"
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="gm-category" className="font-label text-label-sm">
            Highlight Category
          </label>
          <input
            id="gm-category"
            type="text"
            maxLength={60}
            value={draft.category || ''}
            onChange={(e) => setDraft((prev) => ({ ...prev, category: e.target.value }))}
            placeholder="e.g. Taolu Highlight"
            className={inputClass}
          />
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="gm-desc" className="font-label text-label-sm">
          Video Description (Popup Player)
        </label>
        <textarea
          id="gm-desc"
          rows={3}
          maxLength={gmLimits.desc}
          value={draft.desc || ''}
          onChange={(e) => setDraft((prev) => ({ ...prev, desc: e.target.value }))}
          placeholder="Summary shown inside the video popup modal"
          className={inputClass}
        />
      </div>
    </div>
  );
}
