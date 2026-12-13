import { useEffect, useMemo, useState } from 'react';

export default function AlbumModal({ album, initialIndex = 0, onClose }) {
  const [mediaFilter, setMediaFilter] = useState('all');
  const [currentIdx, setCurrentIdx] = useState(initialIndex);

  const filteredItems = useMemo(() => {
    if (!album) return [];
    if (mediaFilter === 'all') return album.items;
    return album.items.filter((item) => item.type === mediaFilter);
  }, [album, mediaFilter]);

  const safeIdx = filteredItems.length > 0 ? currentIdx % filteredItems.length : 0;
  const activeItem = filteredItems[safeIdx];

  useEffect(() => {
    if (!album) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && filteredItems.length > 0) {
        setCurrentIdx((prev) => (prev + 1) % filteredItems.length);
      }
      if (e.key === 'ArrowLeft' && filteredItems.length > 0) {
        setCurrentIdx((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [album, filteredItems.length, onClose]);

  if (!album || !activeItem) return null;

  return (
    <div
      id="album-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="album-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-pine-overlay/90 flex items-center justify-center p-gutter-md md:p-gutter-lg"
    >
      <div className="max-w-4xl w-full rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col">
        {/* Header */}
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 id="album-modal-title" className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            {album.title}
          </h2>
          <div className="flex items-center gap-gutter-xs">
            {['all', 'photo', 'video'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setMediaFilter(f);
                  setCurrentIdx(0);
                }}
                className={
                  mediaFilter === f
                    ? 'btn-3d-primary px-gutter-sm py-1 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm uppercase'
                    : 'btn-3d-pill px-gutter-sm py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-sm uppercase'
                }
              >
                {f === 'all' ? 'All' : f === 'photo' ? 'Photos' : 'Videos'}
              </button>
            ))}
            <button
              type="button"
              onClick={onClose}
              className="btn-3d-surface ml-2 px-gutter-md py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-sm"
            >
              Close
            </button>
          </div>
        </div>

        {/* Stage */}
        <div className="relative aspect-video w-full bg-pine-overlay overflow-hidden">
          <img src={activeItem.image} alt={activeItem.title} className="w-full h-full object-cover" />
          {activeItem.type === 'video' && (
            <div className="absolute inset-0 flex items-center justify-center bg-pine-overlay/30">
              <span className="inline-flex items-center gap-2 px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest/95 text-light-primary font-label text-label-lg shadow-lg">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  play_circle
                </span>
                <span>Video Highlight · {activeItem.duration}</span>
              </span>
            </div>
          )}

          <button
            type="button"
            aria-label="Previous item"
            onClick={() => setCurrentIdx((prev) => (prev - 1 + filteredItems.length) % filteredItems.length)}
            className="btn-3d-surface absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-light-surface-container-lowest/90 text-light-primary flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              chevron_left
            </span>
          </button>
          <button
            type="button"
            aria-label="Next item"
            onClick={() => setCurrentIdx((prev) => (prev + 1) % filteredItems.length)}
            className="btn-3d-surface absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-light-surface-container-lowest/90 text-light-primary flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              chevron_right
            </span>
          </button>

          <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded bg-pine-overlay/90 text-light-on-primary font-label text-label-sm tabular-nums">
            {safeIdx + 1} / {filteredItems.length}
          </span>
        </div>

        {/* Caption & Thumbnails */}
        <div className="p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm text-left">
            <div>
              <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                {activeItem.title}
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {activeItem.caption}
              </p>
            </div>
          </div>

          <div className="flex gap-gutter-sm overflow-x-auto pb-1">
            {filteredItems.map((item, idx) => (
              <button
                key={`${item.title}-${idx}`}
                type="button"
                aria-label={item.title}
                onClick={() => setCurrentIdx(idx)}
                className={`shrink-0 w-24 h-16 rounded overflow-hidden border-2 ${
                  idx === safeIdx
                    ? 'border-light-primary dark:border-dark-primary'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img src={item.image} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
