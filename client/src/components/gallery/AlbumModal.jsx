import { useEffect, useMemo, useState } from 'react';
import Button from '../common/Button';
import Modal from '../common/Modal';
import SiteImage from '../common/SiteImage';
import VideoPlayOverlay from '../common/VideoPlayOverlay';
import { getImageUrl } from '../../services/mediaService';
import { resolveGalleryItemImage } from '../../services/galleryService';
import { getYouTubeEmbedUrl } from '../../utils/videoUtils';

export default function AlbumModal({ album, initialIndex = 0, onClose }) {
  const isAlbumOpen = Boolean(album && album.items?.length);
  const albumId = album?.id || album?.albumName || '';
  const syncKey = isAlbumOpen ? `${albumId}:${initialIndex}` : '';
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);
  const [mediaFilter, setMediaFilter] = useState('all');
  const [currentIdx, setCurrentIdx] = useState(initialIndex);

  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    if (syncKey) {
      setMediaFilter('all');
      setCurrentIdx(initialIndex);
    }
  }

  const filteredItems = useMemo(() => {
    if (!album) return [];
    if (mediaFilter === 'all') return album.items;
    return album.items.filter((item) => item.mediaType === mediaFilter);
  }, [album, mediaFilter]);

  const safeIdx = filteredItems.length > 0 ? currentIdx % filteredItems.length : 0;
  const activeItem = filteredItems[safeIdx];
  const activeEmbedUrl =
    activeItem?.mediaType === 'video' ? getYouTubeEmbedUrl(activeItem.videoUrl, { autoplay: true }) : null;
  const activeIsCloudinaryVideo = Boolean(
    activeItem?.mediaType === 'video' &&
    !activeEmbedUrl &&
    activeItem?.videoUrl &&
    (activeItem?.videoSource === 'cloudinary' ||
      /^https:\/\/res\.cloudinary\.com\/.+\/video\/upload\//i.test(String(activeItem.videoUrl))),
  );

  useEffect(() => {
    if (!album || typeof document === 'undefined') return undefined;
    function onKeyDown(e) {
      if (e.key === 'ArrowRight' && filteredItems.length > 0) {
        setCurrentIdx((prev) => (prev + 1) % filteredItems.length);
      }
      if (e.key === 'ArrowLeft' && filteredItems.length > 0) {
        setCurrentIdx((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [album, filteredItems.length]);

  return (
    <Modal
      isOpen={Boolean(album && activeItem)}
      onClose={onClose}
      labelledBy="album-modal-title"
      id="album-modal"
      maxWidth="max-w-4xl flex flex-col"
    >
      {album && activeItem && (
        <>
          <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2
              id="album-modal-title"
              className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface"
            >
              {album.albumName}
            </h2>
            <div className="flex items-center gap-gutter-xs">
              {['all', 'photo', 'video'].map((f) => (
                <Button
                  key={f}
                  variant={mediaFilter === f ? 'primary' : 'pill'}
                  onClick={() => {
                    setMediaFilter(f);
                    setCurrentIdx(0);
                  }}
                  className="px-gutter-sm py-1 text-label-sm uppercase"
                >
                  {f === 'all' ? 'All' : f === 'photo' ? 'Photos' : 'Videos'}
                </Button>
              ))}
              <Button variant="surface" onClick={onClose} className="ml-2 px-gutter-md py-1 text-label-sm">
                Close
              </Button>
            </div>
          </div>

          <div className="relative aspect-video w-full bg-pine-overlay overflow-hidden">
            {activeItem.mediaType === 'video' && activeEmbedUrl ? (
              <iframe
                src={activeEmbedUrl}
                title={activeItem.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            ) : activeIsCloudinaryVideo ? (
              <video
                key={activeItem.id}
                controls
                autoPlay
                preload="metadata"
                poster={getImageUrl(resolveGalleryItemImage(activeItem))}
                src={activeItem.videoUrl}
                className="w-full h-full object-contain bg-black"
              />
            ) : (
              <>
                <SiteImage
                  src={resolveGalleryItemImage(activeItem)}
                  alt={activeItem.altText || activeItem.title}
                  priority
                  className="w-full h-full object-cover"
                />
                {activeItem.mediaType === 'video' && (
                  <div className="absolute bottom-3 left-3">
                    <span className="inline-flex items-center gap-1.5 px-gutter-md py-1 rounded bg-pine-overlay/90 text-light-on-primary font-label text-label-sm">
                      <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                        videocam
                      </span>
                      <span>{activeItem.duration ? `Video · ${activeItem.duration}` : 'Video'}</span>
                    </span>
                  </div>
                )}
              </>
            )}

            <Button
              variant="surface"
              aria-label="Previous item"
              onClick={() => setCurrentIdx((prev) => (prev - 1 + filteredItems.length) % filteredItems.length)}
              className="!absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 !rounded-full bg-light-surface-container-lowest/90"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                chevron_left
              </span>
            </Button>
            <Button
              variant="surface"
              aria-label="Next item"
              onClick={() => setCurrentIdx((prev) => (prev + 1) % filteredItems.length)}
              className="!absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 !rounded-full bg-light-surface-container-lowest/90"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                chevron_right
              </span>
            </Button>

            <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded bg-pine-overlay/90 text-light-on-primary font-label text-label-sm tabular-nums">
              {safeIdx + 1} / {filteredItems.length}
            </span>
          </div>

          <div className="p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm text-left">
              <div>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {activeItem.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {activeItem.shortCaption}
                </p>
              </div>
            </div>

            <div className="flex gap-gutter-sm overflow-x-auto pb-1">
              {filteredItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.mediaType === 'video' ? `Play video: ${item.title}` : item.title}
                  onClick={() => setCurrentIdx(idx)}
                  className={`group relative shrink-0 w-24 h-16 rounded overflow-hidden border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
                    idx === safeIdx
                      ? 'border-light-primary dark:border-dark-primary'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <SiteImage
                    src={resolveGalleryItemImage(item)}
                    alt=""
                    decorative
                    className="w-full h-full object-cover"
                  />
                  {item.mediaType === 'video' && <VideoPlayOverlay size="sm" />}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}
