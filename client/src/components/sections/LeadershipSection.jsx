import { IMAGES } from '../../data/mediaUrls';

export default function LeadershipSection() {
  return (
    <section id="members" className="relative overflow-hidden py-section bg-pine-overlay">
      <img
        src={IMAGES.bgForest}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-25"
      />
      <div
        className="absolute inset-0 bg-gradient-to-br from-pine-overlay/95 via-light-primary-container/90 to-pine-overlay/95 dark:from-dark-surface-container-lowest/95 dark:via-pine-overlay/90 dark:to-dark-surface-container-low/95"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-5xl mx-auto px-gutter-lg md:px-page-margin">
        <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-gutter-sm mb-gutter-xl">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-primary text-balance">
            Association Leadership Tree
          </h2>
          <p className="font-body text-body-md text-light-on-primary/85 text-pretty">
            Organizational hierarchy guiding Wushu governance, Taolu forms, and Sanda training across Keonjhar District.
          </p>
        </div>

        <div className="flex flex-col items-center">
          {/* Tier 1: Executive Head */}
          <article className="w-full max-w-sm flex flex-col items-center text-center p-gutter-lg rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-2 border-light-inverse-primary dark:border-dark-primary gap-gutter-xs">
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-light-primary dark:border-dark-primary">
              <img
                src={IMAGES.medalistMale}
                alt="Debashis Mohanty, General Secretary"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-wider">
              General Secretary
            </span>
            <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">Debashis Mohanty</h3>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              NIS Certified Coach &amp; National Judge · District Head
            </p>
          </article>

          {/* Connector Stem */}
          <div className="w-0.5 h-6 bg-light-inverse-primary/60" aria-hidden="true" />
          <div className="hidden md:block w-1/2 h-0.5 bg-light-inverse-primary/60" aria-hidden="true" />

          {/* Tier 2: Technical Wing Directors */}
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-gutter-lg md:gap-gutter-xl items-start">
            {/* Left Branch: Taolu Wing */}
            <div className="flex flex-col items-center">
              <div className="hidden md:block w-0.5 h-6 bg-light-inverse-primary/60" aria-hidden="true" />
              <article className="w-full flex flex-col items-center text-center p-gutter-lg rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-xs">
                <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-light-primary dark:border-dark-primary">
                  <img
                    src={IMAGES.medalistFemale}
                    alt="Susmita Panda, Chief Taolu Coach"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-label-sm uppercase tracking-wider">
                  Chief Taolu Coach
                </span>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Susmita Panda
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Former National Gold Medalist · Changquan &amp; Taijiquan Wing
                </p>
              </article>

              <div className="w-0.5 h-5 bg-light-inverse-primary/50" aria-hidden="true" />
              <div className="w-full max-w-xs p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                  Anandapur Dojo Lead
                </span>
                <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Ananya Patra</p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Junior Taolu &amp; Weapons Instructor
                </p>
              </div>
            </div>

            {/* Right Branch: Sanda Wing */}
            <div className="flex flex-col items-center">
              <div className="hidden md:block w-0.5 h-6 bg-light-inverse-primary/60" aria-hidden="true" />
              <article className="w-full flex flex-col items-center text-center p-gutter-lg rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-xs">
                <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-light-primary dark:border-dark-primary">
                  <img
                    src={IMAGES.medalistJunior}
                    alt="Rajeshwar Munda, Sanda Director"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-label-sm uppercase tracking-wider">
                  Sanda Director
                </span>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Rajeshwar Munda
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  State Sanda Referee · Barbil Conditioning &amp; Sparring Wing
                </p>
              </article>

              <div className="w-0.5 h-5 bg-light-inverse-primary/50" aria-hidden="true" />
              <div className="w-full max-w-xs p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                  Joda Block Lead
                </span>
                <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Satyajit Nayak
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Youth Sanda &amp; Women&apos;s Batch Coach
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-gutter-xl">
          <a
            href="#members"
            className="btn-3d-dark inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded border border-light-on-primary/40 bg-pine-overlay/75 text-light-on-primary font-label text-label-lg hover:bg-pine-overlay"
          >
            <span>View Full Committee</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
