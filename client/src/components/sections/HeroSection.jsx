import { HERO_STATS } from '../../data/heroAndAboutData';
import { IMAGES } from '../../data/mediaUrls';

export default function HeroSection() {
  const visibleStats = HERO_STATS.filter((stat) => stat.value > 0);

  return (
    <section id="home" className="relative overflow-hidden bg-pine-overlay">
      <img
        src={IMAGES.hero}
        alt="Keonjhar Wushu athletes performing synchronized Taolu forms"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
      />
      <div
        className="absolute inset-0 bg-gradient-to-br from-pine-overlay/95 via-light-primary-container/85 to-pine-overlay/95 dark:from-dark-surface-container-lowest/95 dark:via-pine-overlay/85 dark:to-dark-surface-container-low/95"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-5xl mx-auto px-gutter-lg md:px-page-margin py-section md:py-20 text-center flex flex-col items-center gap-gutter-lg">
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-primary text-balance">
          Discipline, Heritage &amp; Martial Excellence
        </h1>

        <p className="font-body text-body-lg text-light-on-primary/90 max-w-2xl text-pretty">
          Nurturing champions across Keonjhar District through traditional Taolu forms and competitive Sanda sparring.
          Affiliated with the Odisha State Wushu Association since 2008.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-xs">
          <a
            href="#events"
            className="btn-3d-light inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-light-surface-container-lowest text-light-primary font-label text-label-lg hover:bg-light-surface-variant"
          >
            <span>Explore Events</span>
          </a>

          <a
            href="#dojos"
            className="btn-3d-dark inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded border border-light-on-primary/45 bg-pine-overlay/75 text-light-on-primary font-label text-label-lg hover:bg-pine-overlay"
          >
            <span>Explore Dojos</span>
          </a>
        </div>

        {visibleStats.length > 0 && (
          <div
            id="hero-stats-strip"
            className="w-full max-w-3xl mt-gutter-sm rounded bg-pine-overlay/75 border border-light-on-primary/20 grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-light-on-primary/15"
          >
            {visibleStats.map((stat) => (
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
