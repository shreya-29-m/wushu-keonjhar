import { useMemo, useState } from 'react';
import AlbumModal from '../components/gallery/AlbumModal';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import { GALLERY_ALBUMS } from '../data/galleryData';

export default function GalleryPage() {
  const [activeAlbumId, setActiveAlbumId] = useState('all');
  const [activeMedia, setActiveMedia] = useState('all');
  const [modalState, setModalState] = useState(null);

  const visibleCards = useMemo(() => {
    const all = GALLERY_ALBUMS.flatMap((album) =>
      album.items.map((item, idx) => ({
        ...item,
        albumId: album.id,
        albumTitle: album.title,
        albumCounts: album.counts,
        itemIndex: idx,
      })),
    );
    return all.filter((card) => {
      const okAlbum = activeAlbumId === 'all' || card.albumId === activeAlbumId;
      const okMedia = activeMedia === 'all' || card.type === activeMedia;
      return okAlbum && okMedia;
    });
  }, [activeAlbumId, activeMedia]);

  function openModal(albumId, itemIndex = 0) {
    const album = GALLERY_ALBUMS.find((a) => a.id === albumId);
    if (album) setModalState({ album, itemIndex });
  }

  return (
    <div className="bg-wushu-gallery min-h-[70vh]">
      <SubpageBreadcrumb pageName="Gallery" icon="photo_library" subtitle="Albums, Photos & Video Highlights" />

      <section className="py-section">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface mb-gutter-lg">
            Photo &amp; Video Gallery
          </h1>

          {/* 4-Card Albums Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md mb-gutter-lg">
            {GALLERY_ALBUMS.map((album) => {
              const isSelected = activeAlbumId === album.id;
              return (
                <button
                  key={album.id}
                  type="button"
                  onClick={() => setActiveAlbumId((prev) => (prev === album.id ? 'all' : album.id))}
                  className={`flex items-center gap-gutter-md p-gutter-sm rounded border bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-left transition-all ${
                    isSelected
                      ? 'border-light-primary dark:border-dark-primary ring-2 ring-light-primary/30'
                      : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary'
                  }`}
                >
                  <img src={album.cover} alt={album.title} className="w-16 h-16 rounded object-cover shrink-0" />
                  <div>
                    <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {album.title}
                    </h2>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {album.counts}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Filter Bars */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md mb-gutter-xl">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => setActiveAlbumId('all')}
                className={
                  activeAlbumId === 'all'
                    ? 'btn-3d-primary px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md'
                    : 'btn-3d-pill px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md'
                }
              >
                All Albums
              </button>
              {GALLERY_ALBUMS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setActiveAlbumId(a.id)}
                  className={
                    activeAlbumId === a.id
                      ? 'btn-3d-primary px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md'
                      : 'btn-3d-pill px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md'
                  }
                >
                  {a.title}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              {[
                { id: 'all', label: 'All Media' },
                { id: 'photo', label: 'Photos' },
                { id: 'video', label: 'Videos' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveMedia(m.id)}
                  className={
                    activeMedia === m.id
                      ? 'btn-3d-primary px-gutter-md py-1.5 rounded bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-label text-label-md'
                      : 'btn-3d-pill px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md'
                  }
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Symmetrical Media Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {visibleCards.map((card, idx) => (
              <button
                key={`${card.albumId}-${card.title}-${idx}`}
                type="button"
                onClick={() => openModal(card.albumId, card.itemIndex)}
                className="group relative aspect-[4/3] rounded overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-pine-overlay text-left"
              >
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-state-change"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-pine-overlay/90 via-pine-overlay/35 to-transparent" />

                {card.type === 'video' && (
                  <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-pine-overlay/90 text-light-on-primary font-mono text-label-sm inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                      play_arrow
                    </span>
                    {card.duration}
                  </span>
                )}

                <div className="absolute bottom-0 inset-x-0 p-gutter-md">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-inverse-primary">
                    {card.albumTitle}
                  </span>
                  <h3 className="font-title text-title-md text-light-on-primary">{card.title}</h3>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <AlbumModal
        album={modalState?.album}
        initialIndex={modalState?.itemIndex || 0}
        onClose={() => setModalState(null)}
      />
    </div>
  );
}
