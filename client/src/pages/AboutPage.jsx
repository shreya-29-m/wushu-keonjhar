import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import SectionHeading from '../components/common/SectionHeading';
import SiteImage from '../components/common/SiteImage';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import useAsyncData from '../hooks/useAsyncData';
import { getAboutPageData } from '../services/siteConfigService';

export default function AboutPage() {
  const { data, loading, error, retry } = useAsyncData(getAboutPageData, {
    aboutWushu: null,
    aboutAssociation: null,
    sections: [],
    aboutWushuSections: [],
    affiliatedLinks: [],
  });

  const { aboutWushu, aboutAssociation, sections, aboutWushuSections, affiliatedLinks } = data;

  return (
    <div className="bg-wushu-about min-h-[70vh]">
      <SubpageBreadcrumb
        pageName="About KDWA"
        icon="info"
        subtitle="Heritage, Wushu Disciplines & Official Affiliations Since 2008"
      />

      <section className="py-section">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin flex flex-col gap-section">
          {error && (
            <EmptyState
              icon="error"
              title="Unable to load About page details"
              description="Please check your connection and try again."
              resetLabel="Retry"
              onReset={retry}
            />
          )}
          {/* Section 1: About the Association */}
          <div id="about-association" className="scroll-mt-28 flex flex-col gap-gutter-xl">
            {!loading && aboutAssociation && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <div className="lg:col-span-6 flex flex-col items-start gap-gutter-md">
                  <span className="font-label text-label-md uppercase tracking-widest text-light-secondary dark:text-dark-secondary">
                    {aboutAssociation.establishedTag}
                  </span>
                  <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                    {aboutAssociation.sectionHeading}
                  </h2>
                  <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {aboutAssociation.associationIntro}
                  </p>
                  <div className="flex flex-wrap gap-gutter-sm pt-gutter-xs">
                    <Button
                      variant="primary"
                      to="/dojos"
                      className="gap-gutter-xs px-gutter-lg py-gutter-sm text-label-lg"
                    >
                      <span>Explore Dojos</span>
                    </Button>
                    <Button
                      variant="surface"
                      to="/contact"
                      className="gap-gutter-xs px-gutter-lg py-gutter-sm text-label-lg"
                    >
                      <span>Contact Us</span>
                    </Button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <figure className="rounded overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <SiteImage
                        src={aboutAssociation.sidePhoto}
                        alt={aboutAssociation.sidePhotoAlt}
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
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              {sections.map((section) => (
                <article
                  key={section.id}
                  className="flex flex-col gap-gutter-sm p-gutter-xl rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                    {section.subtitle}
                  </span>
                  <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    {section.title}
                  </h3>
                  {Array.isArray(section.body) &&
                    section.body.length > 0 &&
                    section.body.map((paragraph, idx) => (
                      <p
                        key={`${section.id}-p-${idx}`}
                        className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty"
                      >
                        {paragraph}
                      </p>
                    ))}
                  {Array.isArray(section.points) && section.points.length > 0 && (
                    <ul className="list-disc pl-5 flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {section.points.map((point, idx) => (
                        <li key={`${section.id}-pt-${idx}`}>{point}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </div>

          {/* Section 2: Dedicated About Wushu Section */}
          <div
            id="about-wushu"
            className="scroll-mt-28 pt-section border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col gap-gutter-xl"
          >
            <SectionHeading
              title={aboutWushu?.sectionHeading || 'About Wushu'}
              subtitle={aboutWushu?.simpleExplanation || 'Origin, forms, national reach, and district development.'}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              {aboutWushuSections.map((block) => (
                <article
                  key={block.id}
                  className="flex flex-col gap-gutter-sm p-gutter-xl rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                    {block.subtitle}
                  </span>
                  <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    {block.title}
                  </h3>
                  {Array.isArray(block.body) &&
                    block.body.length > 0 &&
                    block.body.map((paragraph, idx) => (
                      <p
                        key={`${block.id}-p-${idx}`}
                        className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty"
                      >
                        {paragraph}
                      </p>
                    ))}
                  {Array.isArray(block.points) && block.points.length > 0 && (
                    <ul className="list-disc pl-5 flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {block.points.map((point, idx) => (
                        <li key={`${block.id}-pt-${idx}`}>{point}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </div>

          {/* Official & Affiliated Organizations */}
          {affiliatedLinks.length > 0 && (
            <div>
              <SectionHeading
                title="Official & Affiliated Organizations"
                subtitle="Recognized national, state, and international Wushu & sports bodies."
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                {affiliatedLinks.map((org) => (
                  <a
                    key={org.id}
                    href={org.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-gutter-md p-gutter-lg rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors">
                        {org.name}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {org.role}
                      </span>
                    </div>
                    <span
                      className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary shrink-0"
                      aria-hidden="true"
                    >
                      open_in_new
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
