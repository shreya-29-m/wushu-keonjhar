import { FAQS } from '../../data/faqsAndContactData';

export default function FaqsSection() {
  return (
    <section
      id="faqs"
      aria-labelledby="faqs-heading"
      className="py-section bg-wushu-faqs border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60"
    >
      <div className="max-w-4xl mx-auto px-gutter-lg md:px-page-margin">
        <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-gutter-sm mb-gutter-xl">
          <h2
            id="faqs-heading"
            className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance"
          >
            Frequently Asked Questions
          </h2>
        </div>

        <div className="flex flex-col gap-gutter-md">
          {FAQS.map((item) => (
            <details
              key={item.q}
              open={Boolean(item.defaultOpen)}
              className="group rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden"
            >
              <summary className="flex items-center justify-between gap-gutter-md p-gutter-lg cursor-pointer list-none text-center">
                <span className="w-6 shrink-0" aria-hidden="true" />
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface flex-1">
                  {item.q}
                </span>
                <span
                  className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary transition-transform duration-state-change group-open:rotate-180 shrink-0"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </summary>
              <div className="px-gutter-xl pb-gutter-lg text-center">
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-2xl mx-auto text-pretty">
                  {item.a}
                </p>
              </div>
            </details>
          ))}
        </div>

        <div className="flex justify-center mt-gutter-xl">
          <a
            href="#faqs"
            className="btn-3d-primary inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-gradient-to-r from-light-primary to-light-primary-container dark:from-dark-primary dark:to-dark-inverse-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
          >
            <span>View More FAQs</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
