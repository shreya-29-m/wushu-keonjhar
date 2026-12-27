import { useAsyncData } from '../../hooks/useAsyncData';
import { useCarousel } from '../../hooks/useCarousel';
import { getSponsorsStrip } from '../../services/sponsorService';
import SponsorCard from '../../components/cards/SponsorCard';
import Button from '../../components/common/Button';
import SectionError from '../../components/common/SectionError';

export default function SponsorsSection() {
  const sponsorsCarousel = useCarousel();
  const {
    data: strip,
    error,
    retry,
  } = useAsyncData(getSponsorsStrip, {
    visible: false,
    heading: '',
    sponsors: [],
  });

  if (error) {
    return (
      <section
        id="sponsors-section"
        aria-label="Supported By"
        className="py-gutter-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-y border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-xl mx-auto px-gutter-md">
          <SectionError message="Unable to load supporting organizations." onRetry={retry} />
        </div>
      </section>
    );
  }

  if (!strip.visible) return null;

  return (
    <section
      id="sponsors-section"
      aria-label="Supported By"
      className="py-gutter-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-y border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
        <div className="flex items-center justify-center mb-gutter-lg">
          <p className="font-label text-label-md uppercase tracking-widest text-center text-light-on-surface dark:text-dark-on-surface">
            {strip.heading}
          </p>
        </div>

        <div className="flex items-center gap-gutter-md">
          <Button
            variant="surface"
            onClick={sponsorsCarousel.handlePrev}
            aria-label="Previous supporting organizations"
            className="shrink-0 w-9 h-9 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_left
            </span>
          </Button>

          <div
            ref={sponsorsCarousel.trackRef}
            onMouseEnter={sponsorsCarousel.pauseAuto}
            onMouseLeave={sponsorsCarousel.resumeAuto}
            onFocus={sponsorsCarousel.pauseAuto}
            onBlur={sponsorsCarousel.resumeAuto}
            className="flex-1 flex items-center gap-gutter-xl overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar py-gutter-xs"
          >
            {strip.sponsors.map((sponsor) => (
              <SponsorCard key={sponsor.id} sponsor={sponsor} />
            ))}
          </div>

          <Button
            variant="surface"
            onClick={sponsorsCarousel.handleNext}
            aria-label="Next supporting organizations"
            className="shrink-0 w-9 h-9 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_right
            </span>
          </Button>
        </div>
      </div>
    </section>
  );
}
