import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import SiteImage from '../components/common/SiteImage';
import VideoPlayOverlay from '../components/common/VideoPlayOverlay';
import AlbumModal from '../components/gallery/AlbumModal';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import useAsyncData from '../hooks/useAsyncData';
import { getAlbums, getGalleryMedia, resolveGalleryItemImage } from '../services/galleryService';
import { getYouTubeEmbedUrl } from '../utils/videoUtils';

const MEDIA_FILTERS = [
  { id: 'all', label: 'All Media' },
  { id: 'photo', label: 'Photos' },
  { id: 'video', label: 'Videos' },
];

export default function GalleryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeAlbumId = searchParams.get('album') || 'all';
  const [activeMedia, setActiveMedia] = useState('all');
  const [modalState, setModalState] = useState(null);

  const selectAlbum = useCallback(
    (nextAlbumId) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (!nextAlbumId || nextAlbumId === 'all') {
          next.delete('album');
        } else {
          next.set('album', nextAlbumId);
        }
        return next;
      });
    },
    [setSearchParams],
  );

  const loadAlbums = useCallback(() => getAlbums(), []);
  const { data: albums, error: albumsError, retry: retryAlbums } = useAsyncData(loadAlbums, []);

  const loadMedia = useCallback(
    () => getGalleryMedia({ albumId: activeAlbumId, mediaType: activeMedia }),
    [activeAlbumId, activeMedia],
  );
  const { data: visibleCards, loading, error, retry: retryMedia } = useAsyncData(loadMedia, []);
  const loadError = error || albumsError;

  const topLevelAlbums = albums.filter((a) => !a.parentAlbumId);
  const activeAlbum = albums.find((a) => a.id === activeAlbumId) || null;
  const activeParentAlbum = activeAlbum
    ? activeAlbum.parentAlbumId
      ? albums.find((a) => a.id === activeAlbum.parentAlbumId) || null
      : activeAlbum
    : null;
  const activeSubAlbums = activeParentAlbum ? albums.filter((a) => a.parentAlbumId === activeParentAlbum.id) : [];

  function openModal(albumId, itemIndex = 0) {
    const album = albums.find((a) => a.id === albumId);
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

          {/* Top-Level Albums Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md mb-gutter-lg">
            {topLevelAlbums.map((album) => {
              const isSelected = activeParentAlbum?.id === album.id;
              return (
                <button
                  key={album.id}
                  type="button"
                  onClick={() => selectAlbum(isSelected ? 'all' : album.id)}
                  className={`flex items-center gap-gutter-md p-gutter-sm rounded border bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-left transition-all ${
                    isSelected
                      ? 'border-light-primary dark:border-dark-primary ring-2 ring-light-primary/30'
                      : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary'
                  }`}
                >
                  <SiteImage
                    src={album.albumCoverPhoto}
                    alt={album.albumCoverAlt || album.albumName}
                    className="w-16 h-16 rounded object-cover shrink-0"
                  />
                  <div>
                    <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {album.albumName}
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
          <div
            className={`flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md ${
              activeSubAlbums.length > 0 ? 'mb-gutter-md' : 'mb-gutter-xl'
            }`}
          >
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <Button
                variant={activeAlbumId === 'all' ? 'primary' : 'pill'}
                onClick={() => selectAlbum('all')}
                className="px-gutter-md py-1.5 text-label-md"
              >
                All Albums
              </Button>
              {topLevelAlbums.map((a) => (
                <Button
                  key={a.id}
                  variant={activeParentAlbum?.id === a.id ? 'primary' : 'pill'}
                  onClick={() => selectAlbum(a.id)}
                  className="px-gutter-md py-1.5 text-label-md"
                >
                  {a.albumName}
                </Button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              {MEDIA_FILTERS.map((m) => (
                <Button
                  key={m.id}
                  variant={activeMedia === m.id ? 'primary' : 'pill'}
                  onClick={() => setActiveMedia(m.id)}
                  className="px-gutter-md py-1.5 text-label-md"
                >
                  {m.label}
                </Button>
              ))}
            </div>
          </div>

          {activeSubAlbums.length > 0 && activeParentAlbum && (
            <div
              aria-label={`Sub-albums in ${activeParentAlbum.albumName}`}
              className="flex flex-wrap items-center gap-gutter-sm mb-gutter-xl pt-gutter-sm border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60"
            >
              <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant mr-1">
                Sub-albums:
              </span>
              <Button
                variant={activeAlbumId === activeParentAlbum.id ? 'primary' : 'pill'}
                onClick={() => selectAlbum(activeParentAlbum.id)}
                className="px-gutter-md py-1 text-label-sm"
              >
                All in {activeParentAlbum.albumName}
              </Button>
              {activeSubAlbums.map((sub) => (
                <Button
                  key={sub.id}
                  variant={activeAlbumId === sub.id ? 'primary' : 'pill'}
                  onClick={() => selectAlbum(sub.id)}
                  className="px-gutter-md py-1 text-label-sm"
                >
                  {sub.albumName}
                </Button>
              ))}
            </div>
          )}

          {loadError && (
            <EmptyState
              icon="error"
              title="Unable to load gallery media"
              description="Please check your connection and try again."
              resetLabel="Retry"
              onReset={() => {
                if (error) retryMedia();
                if (albumsError) retryAlbums();
              }}
            />
          )}

          {loading && visibleCards.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Loading gallery...
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
              {visibleCards.map((card) => (
                <button
                  key={`${card.id}-${card.albumId || activeAlbumId}`}
                  type="button"
                  aria-label={card.mediaType === 'video' ? `Play video: ${card.title}` : card.title}
                  onClick={() => openModal(card.albumId, card.itemIndex)}
                  className="group relative aspect-[4/3] rounded overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-pine-overlay text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
                >
                  <SiteImage
                    src={resolveGalleryItemImage(card)}
                    alt={card.altText || card.title}
                    className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-state-change"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-pine-overlay/90 via-pine-overlay/35 to-transparent" />

                  {card.mediaType === 'video' && (
                    <>
                      <VideoPlayOverlay />
                      <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-pine-overlay/90 text-light-on-primary font-mono text-label-sm inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                          {getYouTubeEmbedUrl(card.videoUrl) ? 'play_arrow' : 'videocam'}
                        </span>
                        {card.duration}
                      </span>
                    </>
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
          )}

          {!loading && !error && visibleCards.length === 0 && (
            <EmptyState
              icon="photo_library"
              title="No media items match these filters"
              resetLabel="Show All Media"
              onReset={() => {
                selectAlbum('all');
                setActiveMedia('all');
              }}
            />
          )}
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
