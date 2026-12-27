import { useAsyncData } from '../../hooks/useAsyncData';
import { useCarousel } from '../../hooks/useCarousel';
import { getAboutData } from '../../services/siteConfigService';
import Button from '../../components/common/Button';
import SectionError from '../../components/common/SectionError';
import SiteImage from '../../components/common/SiteImage';

export default function AboutSection() {
  const testimonialCarousel = useCarousel();
  const {
    data: about,
    loading,
    error,
    retry,
  } = useAsyncData(getAboutData, {
    aboutWushu: null,
    aboutAssociation: null,
    testimonials: [],
  });

  if (error) {
    return (
      <section id="about" className="py-20 md:py-24 bg-wushu-about">
        <div className="max-w-xl mx-auto px-gutter-lg">
          <SectionError message="Unable to load association details." onRetry={retry} />
        </div>
      </section>
    );
  }

  if (loading || !about.aboutWushu || !about.aboutAssociation) {
    return <section id="about" className="py-20 md:py-24 bg-wushu-about" />;
  }

  const { aboutWushu, aboutAssociation, testimonials } = about;

  return (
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
                <SiteImage
                  src={aboutWushu.sidePhoto}
                  alt={aboutWushu.sidePhotoAlt || aboutWushu.sectionHeading}
                  className="w-full h-full object-cover"
                />
              </div>
            </figure>
          </div>

          <div className="lg:col-span-7 flex flex-col items-start gap-gutter-md text-left">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              {aboutWushu.sectionHeading}
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {aboutWushu.simpleExplanation}
            </p>

            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-xs">
              <div className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/70 dark:border-dark-outline-variant">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                  {aboutWushu.style1Title}
                </span>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 text-pretty">
                  {aboutWushu.style1Explanation}
                </p>
              </div>
              <div className="p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/70 dark:border-dark-outline-variant">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                  {aboutWushu.style2Title}
                </span>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 text-pretty">
                  {aboutWushu.style2Explanation}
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
                {aboutAssociation.establishedTag}
              </span>
              <div className="w-10 h-0.5 bg-light-primary dark:bg-dark-primary my-1" aria-hidden="true" />
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                {aboutAssociation.sectionHeading}
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                {aboutAssociation.associationIntro}
              </p>
            </div>

            {/* Purpose, Vision & Mission */}
            <div className="w-full flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              {aboutAssociation.pvmItems.map((item, index) => {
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

            <Button variant="surface" to="/about" className="gap-gutter-sm px-gutter-lg py-gutter-sm text-label-lg">
              <span>Know More</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </Button>
          </div>

          <div className="lg:col-span-6">
            <figure className="rounded overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <SiteImage
                  src={aboutAssociation.sidePhoto}
                  alt={aboutAssociation.sidePhotoAlt || aboutAssociation.sectionHeading}
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                  {aboutAssociation.photoCaptionTitle}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {aboutAssociation.photoCaption}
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
            {testimonials.map((item) => (
              <blockquote
                key={item.id}
                className="shrink-0 w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] snap-start flex flex-col justify-between text-center p-gutter-lg rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/70 dark:border-dark-outline-variant gap-gutter-md"
              >
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {item.testimonial}
                </p>
                <footer className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                  {item.personDisplayName} · {item.roleDisplay || item.role}
                </footer>
              </blockquote>
            ))}
          </div>
          <div className="flex items-center justify-center gap-gutter-md mt-gutter-lg">
            <Button
              variant="surface"
              onClick={testimonialCarousel.handlePrev}
              aria-label="Previous testimonials"
              className="w-11 h-11"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                chevron_left
              </span>
            </Button>
            <Button
              variant="surface"
              onClick={testimonialCarousel.handleNext}
              aria-label="Next testimonials"
              className="w-11 h-11"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                chevron_right
              </span>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
