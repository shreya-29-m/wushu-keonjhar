import { useState } from 'react';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import SectionHeading from '../../components/common/SectionHeading';
import SiteImage from '../../components/common/SiteImage';
import { useAsyncData } from '../../hooks/useAsyncData';
import { getVideoHighlights } from '../../services/galleryService';
import { getYouTubeEmbedUrl } from '../../utils/videoUtils';

export default function VideoHighlightsSection() {
  const [activeVideo, setActiveVideo] = useState(null);
  const { data: videos } = useAsyncData(getVideoHighlights, []);

  const activeEmbedUrl = activeVideo ? getYouTubeEmbedUrl(activeVideo.videoUrl) : null;

  return (
    <>
      <section
        id="video-highlights"
        className="relative overflow-hidden py-section bg-gradient-to-b from-light-surface-container-lowest via-light-surface-container-low to-light-surface-variant/60 dark:from-dark-surface-container-low dark:via-dark-surface dark:to-dark-surface-container border-t border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
          <SectionHeading
            title="Video Highlights"
            subtitle="Watch championship Taolu routines, Sanda bouts, and camp highlights in a quick popup player."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {videos.map((vid) => {
              const embedUrl = getYouTubeEmbedUrl(vid.videoUrl);
              return (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => setActiveVideo(vid)}
                  className="group h-full flex flex-col rounded overflow-hidden bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-center transition-colors duration-state-change hover:border-light-primary"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-pine-overlay">
                    <SiteImage
                      src={vid.image}
                      alt={vid.alt}
                      className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-state-change"
                    />
                    {embedUrl ? (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-light-surface-container-lowest/95 text-light-primary flex items-center justify-center shadow-md">
                          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                            play_arrow
                          </span>
                        </span>
                      </span>
                    ) : (
                      <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-sm bg-pine-overlay/90 text-light-inverse-primary font-label text-label-sm">
                        Video coming soon
                      </span>
                    )}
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
              );
            })}
          </div>
        </div>
      </section>

      <Modal isOpen={Boolean(activeVideo)} onClose={() => setActiveVideo(null)} labelledBy="video-modal-title">
        {activeVideo && (
          <>
            <div className="relative aspect-video w-full bg-pine-overlay overflow-hidden">
              {activeEmbedUrl ? (
                <iframe
                  src={activeEmbedUrl}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <>
                  <SiteImage
                    src={activeVideo.image}
                    alt={activeVideo.alt}
                    priority
                    className="w-full h-full object-cover opacity-75"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-pine-overlay/45">
                    <span className="inline-flex items-center gap-2 px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest/95 text-light-primary font-label text-label-lg shadow-lg">
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        videocam
                      </span>
                      <span>Video coming soon</span>
                    </span>
                  </div>
                </>
              )}
            </div>
            <div className="p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                {activeVideo.meta}
              </span>
              <h3
                id="video-modal-title"
                className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
              >
                {activeVideo.title}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xl text-pretty">
                {activeVideo.desc}
              </p>
              {!activeEmbedUrl && (
                <p
                  role="status"
                  className="font-label text-label-md text-light-primary dark:text-dark-primary bg-light-surface-variant/70 dark:bg-dark-surface-variant/60 px-gutter-md py-1.5 rounded"
                >
                  Video coming soon — official KDWA footage link will be published here once uploaded.
                </p>
              )}
              <Button
                variant="primary"
                onClick={() => setActiveVideo(null)}
                className="mt-gutter-sm gap-1 px-gutter-lg py-gutter-sm text-label-lg"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
                <span>Close Player</span>
              </Button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
