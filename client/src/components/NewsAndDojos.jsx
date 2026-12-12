import { useMemo, useState } from 'react';
import {
  DOJO_CARDS,
  DOJO_DETAILS,
  IMAGES,
  NEWS_CATEGORIES,
  NEWS_ITEMS,
} from '../data/homeData';
import { useCarousel } from '../hooks/useCarousel';

export default function NewsAndDojos() {
  const [newsQuery, setNewsQuery] = useState('');
  const [activeNewsCat, setActiveNewsCat] = useState('all');
  const [selectedDojo, setSelectedDojo] = useState('all');
  const dojoCarousel = useCarousel();

  const filteredNews = useMemo(() => {
    const q = newsQuery.trim().toLowerCase();
    return NEWS_ITEMS.filter((item) => {
      const okCat = activeNewsCat === 'all' || item.category === activeNewsCat;
      const okQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q);
      return okCat && okQ;
    });
  }, [newsQuery, activeNewsCat]);

  const filteredDojos = useMemo(() => {
    if (selectedDojo === 'all') return DOJO_CARDS;
    return DOJO_CARDS.filter((card) => card.key === selectedDojo);
  }, [selectedDojo]);

  const dojoInfo = DOJO_DETAILS[selectedDojo] || DOJO_DETAILS.all;

  return (
    <>
      {/* Latest News Section */}
      <section
        id="news"
        className="relative overflow-hidden py-section bg-gradient-to-tr from-light-surface-variant/75 via-light-surface to-light-surface-container-high/75 dark:from-dark-surface-container-low dark:via-dark-surface dark:to-dark-surface-container-high"
      >
        <img
          src={IMAGES.bgForest}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.06] dark:opacity-[0.09] pointer-events-none"
        />
        <div className="relative z-10 max-w-5xl mx-auto px-gutter-lg md:px-page-margin">
          <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-gutter-sm mb-gutter-lg">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Latest News
            </h2>
          </div>

          {/* News Search Bar & Category Pills */}
          <div className="max-w-xl mx-auto mb-gutter-md">
            <div className="relative flex items-center">
              <span
                className="material-symbols-outlined text-title-lg text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-4 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                id="news-search"
                type="search"
                value={newsQuery}
                onChange={(e) => setNewsQuery(e.target.value)}
                placeholder="Search news (e.g. camp, carpets, squad, Barbil)..."
                aria-label="Search latest news"
                className="w-full pl-12 pr-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-gutter-sm mb-gutter-lg">
            {NEWS_CATEGORIES.map((cat) => {
              const isActive = activeNewsCat === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveNewsCat(cat.id)}
                  className={
                    isActive
                      ? 'btn-3d-primary px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md'
                      : 'btn-3d-pill px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md'
                  }
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Horizontal News List */}
          <div className="flex flex-col gap-gutter-md">
            {filteredNews.map((item) => (
              <article
                key={item.id}
                className="flex flex-col sm:flex-row rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
              >
                <div className="sm:w-52 shrink-0 aspect-video sm:aspect-auto overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
                  <img
                    src={item.image}
                    alt={item.alt}
                    className={`w-full h-full object-cover ${item.objectTop ? 'object-top' : ''}`}
                  />
                </div>
                <div className="p-gutter-lg flex flex-col justify-center gap-gutter-xs flex-1 text-left">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary tabular-nums">
                    {item.meta}
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {item.title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {item.summary}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {filteredNews.length === 0 && (
            <div className="rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm mt-gutter-md">
              <span
                className="material-symbols-outlined text-headline-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              >
                newspaper
              </span>
              <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                No matching news bulletins found
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Try another search keyword or reset the category filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setNewsQuery('');
                  setActiveNewsCat('all');
                }}
                className="btn-3d-primary mt-gutter-xs inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
              >
                Show All News
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Explore Dojos, District Map & Gallery */}
      <section
        id="dojos"
        className="py-section bg-wushu-dojos border-y border-light-outline-variant/60 dark:border-dark-outline-variant/60"
      >
        <div id="gallery" className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
          <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-gutter-sm mb-gutter-lg">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Explore Dojos, Map &amp; Gallery
            </h2>
          </div>

          {/* Dojo Dropdown + Interactive District Map */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch mb-gutter-xl">
            <div className="lg:col-span-5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col justify-between gap-gutter-md text-left">
              <div className="flex flex-col gap-gutter-sm">
                <label
                  htmlFor="home-dojo-filter"
                  className="font-label text-label-md uppercase tracking-wider text-light-primary dark:text-dark-primary"
                >
                  Filter by Dojo Center
                </label>
                <select
                  id="home-dojo-filter"
                  value={selectedDojo}
                  onChange={(e) => setSelectedDojo(e.target.value)}
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-body text-body-md"
                >
                  <option value="all">All Dojos &amp; Activities (Default)</option>
                  <option value="keonjhar">Kalinga Nagar Dojo — Keonjhar Town</option>
                  <option value="barbil">Barbil Sports Dojo — Barbil</option>
                  <option value="anandapur">Anandapur Wushu Center — Anandapur</option>
                  <option value="joda">Joda Youth Hall — Joda</option>
                </select>
              </div>
              <div className="rounded bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-md border border-light-outline-variant/60 dark:border-dark-outline-variant">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                  {dojoInfo.tag}
                </span>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mt-0.5">
                  {dojoInfo.name}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  {dojoInfo.meta}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                  Keonjhar District Dojo Map
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Interactive Pin View
                </span>
              </div>
              <div className="relative w-full h-52 rounded overflow-hidden bg-light-surface-variant/60 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant">
                <svg viewBox="0 0 600 240" className="w-full h-full" aria-label="Interactive map of Keonjhar District Dojos">
                  <path
                    d="M40 160 Q140 60 280 80 T540 120 L520 210 Q340 225 180 205 Z"
                    className="fill-light-primary/10 dark:fill-dark-primary/15 stroke-light-primary/40 dark:stroke-dark-primary/40"
                    strokeWidth="2"
                  />
                  <path
                    d="M120 140 L260 115 L390 155 L480 125"
                    fill="none"
                    className="stroke-light-secondary/40 dark:stroke-dark-secondary/40"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                  />
                </svg>
                {[
                  { key: 'keonjhar', label: 'Keonjhar', pos: 'left-[42%] top-[44%]' },
                  { key: 'barbil', label: 'Barbil', pos: 'left-[22%] top-[34%]' },
                  { key: 'joda', label: 'Joda', pos: 'left-[30%] top-[66%]' },
                  { key: 'anandapur', label: 'Anandapur', pos: 'left-[74%] top-[56%]' },
                ].map((pin) => {
                  const isActive = selectedDojo === pin.key || (selectedDojo === 'all' && pin.key === 'keonjhar');
                  return (
                    <button
                      key={pin.key}
                      type="button"
                      onClick={() => setSelectedDojo(pin.key)}
                      className={`${
                        isActive
                          ? 'btn-3d-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                          : 'btn-3d-pill bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant'
                      } absolute ${pin.pos} -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-gutter-sm py-1 rounded font-label text-label-sm`}
                    >
                      <span
                        className={`material-symbols-outlined text-label-md ${
                          isActive ? '' : 'text-light-secondary dark:text-dark-secondary'
                        }`}
                        aria-hidden="true"
                      >
                        location_on
                      </span>
                      <span>{pin.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Dojo & Gallery Cards Carousel */}
          <div
            ref={dojoCarousel.trackRef}
            onMouseEnter={dojoCarousel.pauseAuto}
            onMouseLeave={dojoCarousel.resumeAuto}
            onFocus={dojoCarousel.pauseAuto}
            onBlur={dojoCarousel.resumeAuto}
            className="flex gap-gutter-lg overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar items-stretch pb-gutter-xs"
          >
            {filteredDojos.map((card, idx) => (
              <a
                key={`${card.key}-${card.title}-${idx}`}
                href={card.href}
                className="shrink-0 w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] snap-start flex flex-col rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-center transition-colors duration-state-change hover:border-light-primary dark:hover:border-dark-primary"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
                  <img
                    src={card.image}
                    alt={card.alt}
                    className={`w-full h-full object-cover ${card.objectTop ? 'object-top' : ''}`}
                  />
                </div>
                <div className="p-gutter-lg flex flex-col items-center gap-gutter-xs flex-1">
                  <span
                    className={`font-label text-label-sm uppercase tracking-wider ${
                      card.isSecondaryTag
                        ? 'text-light-secondary dark:text-dark-secondary'
                        : 'text-light-primary dark:text-dark-primary'
                    }`}
                  >
                    {card.tag}
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {card.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {card.meta}
                  </p>
                </div>
              </a>
            ))}
          </div>

          <div className="flex items-center justify-center gap-gutter-md mt-gutter-lg">
            <button
              type="button"
              onClick={dojoCarousel.handlePrev}
              aria-label="Previous dojos and gallery items"
              className="btn-3d-surface inline-flex items-center justify-center w-11 h-11 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                chevron_left
              </span>
            </button>
            <button
              type="button"
              onClick={dojoCarousel.handleNext}
              aria-label="Next dojos and gallery items"
              className="btn-3d-surface inline-flex items-center justify-center w-11 h-11 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
