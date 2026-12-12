import { useEffect, useMemo, useState } from 'react';
import {
  ACHIEVEMENTS,
  CALENDAR_MONTHS,
  IMAGES,
  UPCOMING_EVENTS,
  VIDEO_HIGHLIGHTS,
} from '../data/homeData';
import { useCarousel } from '../hooks/useCarousel';

export default function EventsAndMedia() {
  const [calIdx, setCalIdx] = useState(0);
  const [selectedDay, setSelectedDay] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);

  const eventsCarousel = useCarousel();
  const achievementsCarousel = useCarousel();

  const currentMonth = CALENDAR_MONTHS[calIdx];

  const activeCalendarEvent = useMemo(() => {
    if (selectedDay && currentMonth.events[selectedDay]) {
      return currentMonth.events[selectedDay];
    }
    const firstKey = Object.keys(currentMonth.events)[0];
    return firstKey ? currentMonth.events[firstKey] : null;
  }, [currentMonth, selectedDay]);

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
      {/* Upcoming Events & Interactive Calendar */}
      <section id="events" className="relative overflow-hidden py-section bg-pine-overlay">
        <img
          src={IMAGES.bgForest}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-30"
        />
        <div
          className="absolute inset-0 bg-gradient-to-br from-pine-overlay/95 via-light-primary-container/90 to-pine-overlay/95 dark:from-dark-surface-container-lowest/95 dark:via-pine-overlay/90 dark:to-dark-surface-container-low/95"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
          <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-gutter-sm mb-gutter-xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-primary text-balance">
              Upcoming Events &amp; Calendar
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            {/* Left: Compact Interactive Event Calendar */}
            <aside
              aria-label="Event Calendar"
              className="lg:col-span-4 flex flex-col gap-gutter-md rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg text-light-on-surface dark:text-dark-on-surface"
            >
              <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => {
                    setCalIdx((prev) => (prev - 1 + CALENDAR_MONTHS.length) % CALENDAR_MONTHS.length);
                    setSelectedDay(null);
                  }}
                  className="btn-3d-pill inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {currentMonth.label}
                </h3>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => {
                    setCalIdx((prev) => (prev + 1) % CALENDAR_MONTHS.length);
                    setSelectedDay(null);
                  }}
                  className="btn-3d-pill inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              </div>

              <div>
                <div className="grid grid-cols-7 gap-1 text-center font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pb-gutter-xs">
                  <span>Su</span>
                  <span>Mo</span>
                  <span>Tu</span>
                  <span>We</span>
                  <span>Th</span>
                  <span>Fr</span>
                  <span>Sa</span>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center font-body text-body-sm tabular-nums">
                  {Array.from({ length: currentMonth.startDay }).map((_, idx) => (
                    <span key={`blank-${idx}`} />
                  ))}
                  {Array.from({ length: currentMonth.days }).map((_, idx) => {
                    const dayNum = idx + 1;
                    const hasEvent = Boolean(currentMonth.events[dayNum]);
                    return (
                      <button
                        key={dayNum}
                        type="button"
                        onClick={() => hasEvent && setSelectedDay(dayNum)}
                        className={
                          hasEvent
                            ? 'py-1 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm'
                            : 'py-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                        }
                      >
                        {dayNum}
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeCalendarEvent && (
                <div className="mt-auto rounded bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-md border border-light-outline-variant/60 dark:border-dark-outline-variant text-center">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                    {activeCalendarEvent.meta}
                  </span>
                  <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mt-0.5">
                    {activeCalendarEvent.title}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {activeCalendarEvent.loc}
                  </p>
                </div>
              )}
            </aside>

            {/* Right: Upcoming Events Panel */}
            <div className="lg:col-span-8 min-w-0 flex flex-col justify-between gap-gutter-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded p-gutter-lg border border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex items-center justify-between gap-gutter-md pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex items-center gap-gutter-sm">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                    Upcoming Schedule
                  </span>
                  <a
                    href="#events"
                    className="font-label text-label-sm text-light-secondary dark:text-dark-secondary hover:underline"
                  >
                    All Events →
                  </a>
                </div>
                <div className="flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    onClick={eventsCarousel.handlePrev}
                    aria-label="Previous upcoming events"
                    className="btn-3d-pill inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      chevron_left
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={eventsCarousel.handleNext}
                    aria-label="Next upcoming events"
                    className="btn-3d-pill inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      chevron_right
                    </span>
                  </button>
                </div>
              </div>

              <div
                ref={eventsCarousel.trackRef}
                onMouseEnter={eventsCarousel.pauseAuto}
                onMouseLeave={eventsCarousel.resumeAuto}
                onFocus={eventsCarousel.pauseAuto}
                onBlur={eventsCarousel.resumeAuto}
                className="flex gap-gutter-md overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar items-stretch flex-1"
              >
                {UPCOMING_EVENTS.map((ev) => (
                  <article
                    key={ev.title}
                    className="shrink-0 w-full md:w-[calc(50%-8px)] snap-start flex flex-col rounded overflow-hidden bg-light-surface-container-low/50 dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center"
                  >
                    <div className="h-36 w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
                      <img src={ev.image} alt={ev.alt} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-gutter-md flex flex-col items-center justify-between gap-gutter-sm flex-1">
                      <div className="flex flex-col items-center gap-1">
                        <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary tabular-nums">
                          {ev.meta}
                        </span>
                        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface text-balance">
                          {ev.title}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                          {ev.desc}
                        </p>
                      </div>
                      <footer>
                        <a
                          href={ev.href}
                          className="btn-3d-surface inline-flex items-center justify-center px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary font-label text-label-md hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
                        >
                          <span>{ev.cta}</span>
                        </a>
                      </footer>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Video Highlights Section */}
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

      {/* Achievements Preview */}
      <section
        id="achievements"
        className="py-section bg-wushu-achievements border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60"
      >
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
          <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-gutter-sm mb-gutter-xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Championship Medalists
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Keonjhar athletes standing on podiums across international, national, and state arenas.
            </p>
          </div>

          <div
            ref={achievementsCarousel.trackRef}
            onMouseEnter={achievementsCarousel.pauseAuto}
            onMouseLeave={achievementsCarousel.resumeAuto}
            onFocus={achievementsCarousel.pauseAuto}
            onBlur={achievementsCarousel.resumeAuto}
            className="flex gap-gutter-lg overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar items-stretch pb-gutter-xs"
          >
            {ACHIEVEMENTS.map((item) => (
              <article
                key={item.name}
                className="shrink-0 w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] snap-start flex flex-col rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-center"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
                  <img src={item.image} alt={item.alt} className="w-full h-full object-cover object-top" />
                </div>
                <div className="p-gutter-xl flex flex-col items-center gap-gutter-sm flex-1">
                  <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-label-md uppercase tracking-wider">
                    {item.tier}
                  </span>
                  <header className="flex flex-col items-center gap-gutter-xs pt-gutter-xs">
                    <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                      {item.name}
                    </h3>
                    <p
                      className={`font-body text-body-sm ${
                        item.secondaryAccent
                          ? 'text-light-secondary dark:text-dark-secondary'
                          : 'text-light-primary dark:text-dark-primary'
                      }`}
                    >
                      {item.medal}
                    </p>
                  </header>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {item.desc}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="flex items-center justify-center gap-gutter-md mt-gutter-lg">
            <button
              type="button"
              onClick={achievementsCarousel.handlePrev}
              aria-label="Previous championship medalists"
              className="btn-3d-surface inline-flex items-center justify-center w-11 h-11 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                chevron_left
              </span>
            </button>
            <button
              type="button"
              onClick={achievementsCarousel.handleNext}
              aria-label="Next championship medalists"
              className="btn-3d-surface inline-flex items-center justify-center w-11 h-11 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Video Highlight Popup Modal */}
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
