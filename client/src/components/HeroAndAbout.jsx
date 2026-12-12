import { ABOUT_PVM_ITEMS, HERO_STATS, IMAGES, TESTIMONIALS } from '../data/homeData';
import { useCarousel } from '../hooks/useCarousel';

export default function HeroAndAbout() {
  const visibleStats = HERO_STATS.filter((stat) => stat.value > 0);
  const testimonialCarousel = useCarousel();

  return (
    <>
      {/* Hero Section */}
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
            Nurturing champions across Keonjhar District through traditional Taolu forms and competitive Sanda
            sparring. Affiliated with the Odisha State Wushu Association since 2008.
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

      {/* About Section: About Wushu (Beginner-Friendly) + About Association */}
      <section
        id="about"
        className="py-20 md:py-24 bg-wushu-about border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60"
      >
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
          {/* Part 1: About Wushu */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center pb-16 mb-16 border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70">
            <div className="lg:col-span-5">
              <figure className="rounded overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={IMAGES.weapons}
                    alt="Traditional Wushu practice weapons and beginner training equipment"
                    className="w-full h-full object-cover"
                  />
                </div>
              </figure>
            </div>

            <div className="lg:col-span-7 flex flex-col items-start gap-gutter-md text-left">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                About Wushu
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Wushu is a modern, globally recognized Chinese martial art and fitness sport. It helps students build
                balance, flexibility, focus, and self-confidence in a safe, coached environment—no prior experience
                needed.
              </p>

              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-xs">
                <div className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/70 dark:border-dark-outline-variant">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                    1. Forms &amp; Movement (Taolu)
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 text-pretty">
                    Graceful, athletic routines—similar to martial gymnastics—that improve posture, speed, and
                    coordination without physical contact.
                  </p>
                </div>
                <div className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/70 dark:border-dark-outline-variant">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                    2. Padded Sparring (Sanda)
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 text-pretty">
                    Point-based friendly sparring with full protective gear (headguard, gloves, chest pad) that teaches
                    reflexes and self-defense.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Part 2: About the Association */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 flex flex-col items-start gap-gutter-lg text-left">
              <div className="flex flex-col items-start gap-gutter-sm">
                <span className="font-label text-label-md uppercase tracking-widest text-light-secondary dark:text-dark-secondary">
                  Est. 2008 · Keonjhar, Odisha
                </span>
                <div className="w-10 h-0.5 bg-light-primary dark:bg-dark-primary my-1" aria-hidden="true" />
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                  About Keonjhar District Wushu
                </h2>
                <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  Affiliated with the Odisha State Wushu Association, we are the official district body advancing
                  traditional Taolu forms and competitive Sanda sparring across Keonjhar.
                </p>
              </div>

              {/* Purpose, Vision & Mission (Native Exclusive Accordion via details[name]) */}
              <div className="w-full flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                {ABOUT_PVM_ITEMS.map((item, index) => {
                  const borderAccent =
                    item.accent === 'secondary'
                      ? 'border-light-secondary dark:border-dark-secondary'
                      : 'border-light-primary dark:border-dark-primary';
                  const iconAccent =
                    item.accent === 'secondary'
                      ? 'text-light-secondary dark:text-dark-secondary'
                      : 'text-light-primary dark:text-dark-primary';

                  return (
                    <details
                      key={item.id}
                      name="about-pvm"
                      open={index === 0}
                      className="group rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/70 dark:border-dark-outline-variant overflow-hidden"
                    >
                      <summary
                        className={`flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm cursor-pointer list-none border-l-2 ${borderAccent}`}
                      >
                        <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {item.title}
                        </span>
                        <span
                          className={`material-symbols-outlined text-title-lg ${iconAccent} transition-transform duration-state-change group-open:rotate-180 shrink-0`}
                          aria-hidden="true"
                        >
                          expand_more
                        </span>
                      </summary>
                      <div className={`px-gutter-md pb-gutter-md pt-1 border-l-2 ${borderAccent}`}>
                        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                          {item.body}
                        </p>
                      </div>
                    </details>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="rounded overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={IMAGES.dojoInterior}
                    alt="Athletes practicing synchronized Wushu Taolu stances inside Kalinga Nagar Central Dojo"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                    Taolu &amp; Sanda Excellence
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Keonjhar Central Dojo
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Athlete & Parent Testimonials Carousel */}
          <div className="mt-16 pt-12 border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70">
            <div className="text-center mb-gutter-lg">
              <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mt-1">
                Testimonials
              </h3>
            </div>
            <div
              ref={testimonialCarousel.trackRef}
              onMouseEnter={testimonialCarousel.pauseAuto}
              onMouseLeave={testimonialCarousel.resumeAuto}
              onFocus={testimonialCarousel.pauseAuto}
              onBlur={testimonialCarousel.resumeAuto}
              className="flex gap-gutter-lg overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar items-stretch pb-gutter-xs"
            >
              {TESTIMONIALS.map((item) => (
                <blockquote
                  key={item.author}
                  className="shrink-0 w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] snap-start flex flex-col justify-between text-center p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/70 dark:border-dark-outline-variant gap-gutter-md"
                >
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {item.quote}
                  </p>
                  <footer className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                    {item.author}
                  </footer>
                </blockquote>
              ))}
            </div>
            <div className="flex items-center justify-center gap-gutter-md mt-gutter-lg">
              <button
                type="button"
                onClick={testimonialCarousel.handlePrev}
                aria-label="Previous testimonials"
                className="btn-3d-surface inline-flex items-center justify-center w-11 h-11 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  chevron_left
                </span>
              </button>
              <button
                type="button"
                onClick={testimonialCarousel.handleNext}
                aria-label="Next testimonials"
                className="btn-3d-surface inline-flex items-center justify-center w-11 h-11 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
