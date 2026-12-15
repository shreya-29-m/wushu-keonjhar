import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatIsoShortRange } from '../../utils/dateUtils';

export default function AnnouncementTicker({ announcements, onSelectAnnouncement }) {
  const [tickerPaused, setTickerPaused] = useState(() =>
    typeof window !== 'undefined' ? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) : false,
  );

  return (
    <div
      id="announcement-ticker"
      aria-label="Announcements Ticker"
      className={`news-ticker-wrap ${tickerPaused ? 'news-ticker-paused' : ''} w-full bg-gradient-to-r from-pine-overlay via-light-primary-container to-pine-overlay dark:from-dark-surface-container-lowest dark:via-pine-overlay dark:to-dark-surface-container-lowest text-light-on-primary border-b border-light-on-primary/15 dark:border-dark-outline-variant overflow-hidden`}
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex items-center gap-gutter-md py-gutter-xs">
        <Link
          to="/news"
          className="shrink-0 inline-flex items-center gap-gutter-xs px-gutter-sm py-1 rounded-sm bg-light-inverse-primary text-pine-overlay font-label text-label-sm uppercase tracking-wider"
        >
          <span className="material-symbols-outlined text-label-md" aria-hidden="true">
            campaign
          </span>
          <span>Announcements</span>
        </Link>
        <div className="flex-1 overflow-hidden">
          <div className="animate-news-ticker items-center">
            {[false, true].map((isDup) => (
              <div
                key={isDup ? 'dup-track' : 'main-track'}
                className="shrink-0 flex items-center gap-gutter-xl pr-gutter-xl"
              >
                {announcements.map((item) => (
                  <span key={`${isDup ? 'dup' : 'main'}-${item.id}`} className="inline-flex items-center gap-gutter-xl">
                    <button
                      type="button"
                      onClick={() => onSelectAnnouncement(item)}
                      aria-hidden={isDup || undefined}
                      tabIndex={isDup ? -1 : undefined}
                      className="inline-flex items-center gap-gutter-sm font-body text-body-sm text-light-on-primary hover:text-light-inverse-primary underline-offset-4 hover:underline transition-colors duration-state-change whitespace-nowrap cursor-pointer"
                    >
                      <span className="font-label text-label-sm text-light-inverse-primary uppercase">
                        {formatIsoShortRange(item.startDate, item.endDate)}
                      </span>
                      <span>{item.text}</span>
                    </button>
                    <span className="text-light-inverse-primary/60" aria-hidden="true">
                      •
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setTickerPaused((prev) => !prev)}
          aria-pressed={tickerPaused}
          aria-label={tickerPaused ? 'Resume announcements ticker' : 'Pause announcements ticker'}
          className="shrink-0 inline-flex items-center gap-1 px-gutter-sm py-1 rounded-sm border border-light-on-primary/35 bg-pine-overlay/60 text-light-on-primary hover:bg-pine-overlay font-label text-label-sm uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-light-inverse-primary"
        >
          <span className="material-symbols-outlined text-label-md" aria-hidden="true">
            {tickerPaused ? 'play_arrow' : 'pause'}
          </span>
          <span className="hidden sm:inline">{tickerPaused ? 'Play' : 'Pause'}</span>
        </button>
      </div>
    </div>
  );
}
