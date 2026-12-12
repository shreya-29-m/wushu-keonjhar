import { ACHIEVEMENTS } from '../../data/eventsAndAchievementsData';
import { useCarousel } from '../../hooks/useCarousel';

export default function AchievementsSection() {
  const achievementsCarousel = useCarousel();

  return (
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
  );
}
