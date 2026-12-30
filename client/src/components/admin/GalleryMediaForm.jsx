import Button from '../common/Button';
import SiteImage from '../common/SiteImage';
import { groupAlbumsByParent } from '../../utils/galleryAlbumHierarchy';
import { getYouTubeThumbnailUrl } from '../../utils/videoUtils';
import CloudinaryImageUpload from './CloudinaryImageUpload';
import CloudinaryVideoUpload from './CloudinaryVideoUpload';

const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-2 font-body text-body-sm';

export default function GalleryMediaForm({
  draft,
  setDraft,
  albums,
  editingId,
  fieldLimits = {},
  canPhotosCreate,
  canPhotosEdit,
  canVideosCreate,
  canVideosEdit,
  onToggleAlbum,
  onSubmit,
  onCancelEdit,
}) {
  const gmLimits = fieldLimits?.['gallery-media'] || {};
  return (
    <form
      onSubmit={onSubmit}
      className="lg:col-span-5 p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-gutter-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
          {editingId ? 'Edit Media & Albums' : 'Upload Photo or Add Media'}
        </h3>
        {editingId && (canPhotosCreate || canVideosCreate) && (
          <Button type="button" variant="surface" onClick={onCancelEdit} className="px-2.5 py-1 text-label-sm">
            + Add New
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="gm-media-type" className="font-label text-label-sm">
          Media Type *
        </label>
        <select
          id="gm-media-type"
          value={draft.mediaType}
          onChange={(e) => setDraft((prev) => ({ ...prev, mediaType: e.target.value }))}
          className={INPUT_CLASS}
        >
          {(canPhotosCreate || (editingId && canPhotosEdit)) && <option value="photo">Photo (Cloudinary)</option>}
          {(canVideosCreate || (editingId && canVideosEdit)) && <option value="video">Video (YouTube metadata)</option>}
        </select>
      </div>

      <div className="space-y-1">
        <span className="font-label text-label-sm">
          Assign to Albums * (select one or multiple without duplicating)
        </span>
        <div className="space-y-1.5 p-2 rounded border border-light-outline-variant/60">
          {(() => {
            const { groups, orphans } = groupAlbumsByParent(albums);
            return (
              <>
                {groups.map(({ parent, subAlbums }) => (
                  <div key={parent.id} className="space-y-1">
                    <label className="flex items-center gap-2 font-body text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.albumIds.includes(parent.id)}
                        onChange={() => onToggleAlbum(parent.id)}
                      />
                      <span>{parent.albumName}</span>
                    </label>
                    {subAlbums.map((sub) => (
                      <label key={sub.id} className="flex items-center gap-2 pl-5 font-body text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.albumIds.includes(sub.id)}
                          onChange={() => onToggleAlbum(sub.id)}
                        />
                        <span>└ {sub.albumName}</span>
                      </label>
                    ))}
                  </div>
                ))}
                {orphans.map((album) => (
                  <label key={album.id} className="flex items-center gap-2 font-body text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.albumIds.includes(album.id)}
                      onChange={() => onToggleAlbum(album.id)}
                    />
                    <span>{album.albumName}</span>
                  </label>
                ))}
              </>
            );
          })()}
        </div>
      </div>

      {draft.mediaType === 'photo' && (
        <>
          <CloudinaryImageUpload
            purpose="gallery"
            label="Upload Photo to Cloudinary"
            onUploaded={(res) =>
              setDraft((prev) => ({
                ...prev,
                mediaUrl: res.mediaUrl,
                cloudinaryPublicId: res.cloudinaryPublicId || '',
                cloudinaryAssetId: res.cloudinaryAssetId || '',
                mediaProvider: res.mediaProvider || 'cloudinary',
              }))
            }
          />

          <div className="flex flex-col gap-1">
            <label htmlFor="gm-url" className="font-label text-label-sm">
              Photo URL or Path *
            </label>
            <input
              id="gm-url"
              type="text"
              required
              value={draft.mediaUrl}
              onChange={(e) => setDraft((prev) => ({ ...prev, mediaUrl: e.target.value }))}
              placeholder="Uploaded Cloudinary URL or events/sample.webp"
              className={INPUT_CLASS}
            />
          </div>
        </>
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor="gm-title" className="font-label text-label-sm">
          Title *
        </label>
        <input
          id="gm-title"
          type="text"
          required
          maxLength={gmLimits.title}
          value={draft.title}
          onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
          className={INPUT_CLASS}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="gm-alt" className="font-label text-label-sm">
          Photo Alt Text
        </label>
        <input
          id="gm-alt"
          type="text"
          maxLength={gmLimits.altText}
          value={draft.altText}
          onChange={(e) => setDraft((prev) => ({ ...prev, altText: e.target.value }))}
          placeholder="Short accessibility description"
          className={INPUT_CLASS}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="gm-date" className="font-label text-label-sm">
            Capture Date *
          </label>
          <input
            id="gm-date"
            type="date"
            required
            value={draft.captureDate}
            onChange={(e) => setDraft((prev) => ({ ...prev, captureDate: e.target.value }))}
            className={INPUT_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="gm-caption" className="font-label text-label-sm">
            Short Caption
          </label>
          <input
            id="gm-caption"
            type="text"
            maxLength={gmLimits.shortCaption}
            value={draft.shortCaption}
            onChange={(e) => setDraft((prev) => ({ ...prev, shortCaption: e.target.value }))}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      {draft.mediaType === 'video' && (
        <div className="space-y-3 pt-2 border-t border-light-outline-variant/60">
          <div className="flex flex-col gap-1">
            <label htmlFor="gm-video-source" className="font-label text-label-sm">
              Video Source *
            </label>
            <select
              id="gm-video-source"
              value={draft.videoSource || 'youtube'}
              onChange={(e) => setDraft((prev) => ({ ...prev, videoSource: e.target.value }))}
              className={INPUT_CLASS}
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
                className={INPUT_CLASS}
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
              className={INPUT_CLASS}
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
                className={INPUT_CLASS}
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
                className={INPUT_CLASS}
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
              className={INPUT_CLASS}
            />
          </div>
        </div>
      )}

      <div className="flex gap-2 pt-1">
        <Button type="submit" variant="primary" className="px-4 py-2 text-label-md">
          {editingId ? 'Save Changes' : 'Save Media'}
        </Button>
        {editingId && (
          <Button type="button" variant="surface" onClick={onCancelEdit} className="px-3 py-2 text-label-md">
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
