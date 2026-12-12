import { useEffect, useState } from 'react';
import { VIDEO_HIGHLIGHTS } from '../../data/eventsAndAchievementsData';
import { IMAGES } from '../../data/mediaUrls';

export default function VideoHighlightsSection() {
  const [activeVideo, setActiveVideo] = useState(null);

  useEffect(() => {
    if (!activeVideo) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') setActiveVideo(null);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeVideo]);

  return (
    <>
      <section
        id="video-highlights"
        className="relative overflow-hidden py-section bg-gradient-to-b from-light-surface-container-lowest via-light-surface-container-low to-light-surface-variant/60 dark:from-dark-surface-container-low dark:via-dark-surface dark:to-dark-surface-container border-t border-light-outline-variant dark:border-dark-outline-variant"
      >
        <img
          src={IMAGES.videoTaolu}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.06] dark:opacity-[0.09] pointer-events-none"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
          <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-gutter-sm mb-gutter-xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Video Highlights
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Watch championship Taolu routines, Sanda bouts, and camp highlights in a quick popup player.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {VIDEO_HIGHLIGHTS.map((vid) => (
              <button
                key={vid.title}
                type="button"
                onClick={() => setActiveVideo(vid)}
                className="group h-full flex flex-col rounded overflow-hidden bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-center transition-colors duration-state-change hover:border-light-primary"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-pine-overlay">
                  <img
                    src={vid.image}
                    alt={vid.alt}
                    className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-state-change"
                  />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-12 h-12 rounded-full bg-light-surface-container-lowest/95 text-light-primary flex items-center justify-center shadow-md">
                      <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                        play_arrow
                      </span>
                    </span>
                  </span>
                  <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-sm bg-pine-overlay/90 text-light-on-primary font-label text-label-sm tabular-nums">
                    {vid.duration}
                  </span>
                </div>
                <div className="p-gutter-lg flex flex-col items-center gap-gutter-xs flex-1">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                    {vid.category}
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {vid.shortTitle}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveVideo(null);
          }}
          className="fixed inset-0 z-50 bg-pine-overlay/90 flex items-center justify-center p-gutter-lg"
        >
          <div className="max-w-2xl w-full rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="relative aspect-video w-full bg-pine-overlay overflow-hidden">
              <img src={activeVideo.image} alt={activeVideo.alt} className="w-full h-full object-cover opacity-85" />
              <div className="absolute inset-0 flex items-center justify-center bg-pine-overlay/30">
                <span className="inline-flex items-center gap-2 px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest/95 text-light-primary font-label text-label-lg shadow-lg">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    play_circle
                  </span>
                  <span>Playing Highlight Reel</span>
                </span>
              </div>
            </div>
            <div className="p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                {activeVideo.meta}
              </span>
              <h3 id="video-modal-title" className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                {activeVideo.title}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xl text-pretty">
                {activeVideo.desc}
              </p>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="btn-3d-primary mt-gutter-sm inline-flex items-center justify-center gap-1 px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
                <span>Close Player</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
