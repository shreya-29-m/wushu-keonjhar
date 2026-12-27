import { useAsyncData } from '../../hooks/useAsyncData';
import { useCarousel } from '../../hooks/useCarousel';
import { getAchievements } from '../../services/achievementService';
import Button from '../../components/common/Button';
import SectionError from '../../components/common/SectionError';
import SectionHeading from '../../components/common/SectionHeading';
import SiteImage from '../../components/common/SiteImage';

export default function AchievementsSection() {
  const achievementsCarousel = useCarousel();
  const { data: achievements, error, retry } = useAsyncData(getAchievements, []);

  return (
    <section
      id="achievements"
      className="py-section bg-wushu-achievements border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60"
    >
      <div className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
        <SectionHeading
          title="Championship Medalists"
          subtitle="Keonjhar athletes standing on podiums across international, national, and state arenas."
        />

        {error && <SectionError message="Unable to load achievements." onRetry={retry} className="mb-gutter-lg" />}

        <div
          ref={achievementsCarousel.trackRef}
          onMouseEnter={achievementsCarousel.pauseAuto}
          onMouseLeave={achievementsCarousel.resumeAuto}
          onFocus={achievementsCarousel.pauseAuto}
          onBlur={achievementsCarousel.resumeAuto}
          className="flex gap-gutter-lg overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar items-stretch pb-gutter-xs"
        >
          {achievements.map((item) => (
            <article
              key={item.id}
              className="shrink-0 w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] snap-start flex flex-col rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-center"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
                <SiteImage
                  src={item.athletePhoto}
                  alt={item.athleteAlt || item.athleteName}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="p-gutter-xl flex flex-col items-center gap-gutter-sm flex-1">
                <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-label-md uppercase tracking-wider">
                  {item.competitionLevel}
                </span>
                <header className="flex flex-col items-center gap-gutter-xs pt-gutter-xs">
                  <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {item.athleteName}
                  </h3>
                  <p
                    className={`font-body text-body-sm ${
                      item.secondaryAccent
                        ? 'text-light-secondary dark:text-dark-secondary'
                        : 'text-light-primary dark:text-dark-primary'
                    }`}
                  >
                    {item.medalLine}
                  </p>
                </header>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {item.achievementSummary}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="flex items-center justify-center gap-gutter-md mt-gutter-lg">
          <Button
            variant="surface"
            onClick={achievementsCarousel.handlePrev}
            aria-label="Previous championship medalists"
            className="w-11 h-11"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              chevron_left
            </span>
          </Button>
          <Button
            variant="surface"
            onClick={achievementsCarousel.handleNext}
            aria-label="Next championship medalists"
            className="w-11 h-11"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              chevron_right
            </span>
          </Button>
          <Button
            variant="surface"
            to="/achievements"
            className="gap-gutter-sm px-gutter-lg py-gutter-sm text-label-lg"
          >
            <span>Explore Achievements</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </Button>
        </div>
      </div>
    </section>
  );
}
