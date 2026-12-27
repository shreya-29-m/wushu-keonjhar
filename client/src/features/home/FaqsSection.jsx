import { useAsyncData } from '../../hooks/useAsyncData';
import { getHomeFaqs } from '../../services/faqService';
import Button from '../../components/common/Button';
import SectionError from '../../components/common/SectionError';
import SectionHeading from '../../components/common/SectionHeading';

export default function FaqsSection() {
  const { data: faqs, error, retry } = useAsyncData(getHomeFaqs, []);

  return (
    <section
      id="faqs"
      aria-labelledby="faqs-heading"
      className="py-section bg-wushu-faqs border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60"
    >
      <div className="max-w-4xl mx-auto px-gutter-lg md:px-page-margin">
        <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-gutter-sm mb-gutter-xl">
          <SectionHeading title="Frequently Asked Questions" className="mb-0" />
        </div>

        {error && <SectionError message="Unable to load FAQs." onRetry={retry} className="mb-gutter-lg" />}

        <div className="flex flex-col gap-gutter-md">
          {faqs.map((item) => (
            <details
              key={item.id}
              open={Boolean(item.openByDefault)}
              className="group rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden"
            >
              <summary className="flex items-center justify-between gap-gutter-md p-gutter-lg cursor-pointer list-none text-center">
                <span className="w-6 shrink-0" aria-hidden="true" />
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface flex-1">
                  {item.question}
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
                  {item.answer}
                </p>
              </div>
            </details>
          ))}
        </div>

        <div className="flex justify-center mt-gutter-xl">
          <Button
            variant="primary"
            to="/faqs"
            className="gap-gutter-sm px-gutter-xl py-gutter-md bg-gradient-to-r from-light-primary to-light-primary-container dark:from-dark-primary dark:to-dark-inverse-primary text-label-lg"
          >
            <span>View More FAQs</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </Button>
        </div>
      </div>
    </section>
  );
}
