import { useAsyncData } from '../../hooks/useAsyncData';
import { getHeroData } from '../../services/siteConfigService';
import Button from '../../components/common/Button';
import SectionError from '../../components/common/SectionError';
import SiteImage from '../../components/common/SiteImage';

export default function HeroSection() {
  const { data: hero, loading, error, retry } = useAsyncData(getHeroData, { banner: null, stats: [] });

  if (error) {
    return (
      <section id="home" className="min-h-[420px] bg-pine-overlay flex items-center justify-center px-gutter-lg">
        <SectionError message="Unable to load hero banner." onRetry={retry} light className="max-w-md w-full" />
      </section>
    );
  }

  if (loading || !hero.banner) {
    return <section id="home" className="min-h-[420px] bg-pine-overlay" />;
  }

  const { banner, stats } = hero;

  return (
    <section id="home" className="relative overflow-hidden bg-pine-overlay">
      <SiteImage
        src={banner.backgroundPhoto}
        alt={banner.backgroundAlt}
        priority
        className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
      />
      <div
        className="absolute inset-0 bg-gradient-to-br from-pine-overlay/95 via-light-primary-container/85 to-pine-overlay/95 dark:from-dark-surface-container-lowest/95 dark:via-pine-overlay/85 dark:to-dark-surface-container-low/95"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-5xl mx-auto px-gutter-lg md:px-page-margin py-section md:py-20 text-center flex flex-col items-center gap-gutter-lg">
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-primary text-balance">
          {banner.mainHeadline}
        </h1>

        <p className="font-body text-body-lg text-light-on-primary/90 max-w-2xl text-pretty">{banner.shortIntro}</p>

        <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-xs">
          <Button
            variant="light"
            to={banner.firstButtonDestination || '/events'}
            className="gap-gutter-sm px-gutter-xl py-gutter-md text-label-lg"
          >
            <span>{banner.firstButtonText}</span>
          </Button>

          <Button
            variant="dark"
            to={banner.secondButtonDestination || '/dojos'}
            className="gap-gutter-sm px-gutter-xl py-gutter-md text-label-lg"
          >
            <span>{banner.secondButtonText}</span>
          </Button>
        </div>

        {stats.length > 0 && (
          <div
            id="hero-stats-strip"
            className="w-full max-w-3xl mt-gutter-sm rounded bg-pine-overlay/75 border border-light-on-primary/20 grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-light-on-primary/15"
          >
            {stats.map((stat) => (
              <div key={stat.id} className="py-gutter-md px-gutter-sm flex flex-col items-center">
                <span className="font-display text-headline-md text-light-inverse-primary tabular-nums">
                  {stat.display}
                </span>
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-primary">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
