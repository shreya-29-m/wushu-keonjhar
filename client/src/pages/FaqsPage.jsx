import { useCallback, useState } from 'react';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import useAsyncData from '../hooks/useAsyncData';
import { getFaqs, getFaqTopics } from '../services/faqService';

export default function FaqsPage() {
  const [query, setQuery] = useState('');
  const [activeTopic, setActiveTopic] = useState('All Topics');

  const loadTopics = useCallback(() => getFaqTopics(), []);
  const { data: topics, error: topicsError, retry: retryTopics } = useAsyncData(loadTopics, []);

  const loadFaqs = useCallback(() => getFaqs({ query, topic: activeTopic }), [query, activeTopic]);
  const { data: filteredFaqs, loading, error, retry: retryFaqs } = useAsyncData(loadFaqs, []);
  const loadError = error || topicsError;

  return (
    <div className="bg-wushu-faqs min-h-[70vh]">
      <SubpageBreadcrumb pageName="FAQs" icon="help" subtitle="Admissions, Gear & Rules" />

      <section className="py-section">
        <div className="max-w-4xl mx-auto px-gutter-lg md:px-page-margin">
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-center mb-gutter-lg">
            Frequently Asked Questions
          </h1>

          {/* Search & Topic Filter */}
          <div className="flex flex-col gap-gutter-md mb-gutter-xl">
            <div className="relative">
              <span
                className="material-symbols-outlined text-title-lg text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search questions..."
                aria-label="Search questions"
                className="w-full pl-12 pr-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
              {topics.map((topic) => (
                <Button
                  key={topic}
                  variant={activeTopic === topic ? 'primary' : 'pill'}
                  onClick={() => setActiveTopic(topic)}
                  className="px-gutter-md py-1.5 text-label-md"
                >
                  {topic}
                </Button>
              ))}
            </div>
          </div>

          {loadError && (
            <EmptyState
              icon="error"
              title="Unable to load FAQs"
              description="Please check your connection and try again."
              resetLabel="Retry"
              onReset={() => {
                if (error) retryFaqs();
                if (topicsError) retryTopics();
              }}
            />
          )}

          {loading && filteredFaqs.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
              Loading questions...
            </p>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {filteredFaqs.map((item) => (
                <details
                  key={item.id}
                  open={Boolean(item.openByDefault)}
                  className="group rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden"
                >
                  <summary className="flex items-center justify-between gap-gutter-md p-gutter-lg cursor-pointer list-none text-left">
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
                  <div className="px-gutter-lg pb-gutter-lg text-left">
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.answer}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          )}

          {!loading && !error && filteredFaqs.length === 0 && (
            <EmptyState
              icon="help"
              title="No matching questions found"
              resetLabel="Show All FAQs"
              onReset={() => {
                setQuery('');
                setActiveTopic('All Topics');
              }}
            />
          )}

          {/* Bottom CTA */}
          <div className="flex justify-center mt-gutter-xl">
            <Button variant="primary" to="/contact" className="gap-gutter-sm px-gutter-xl py-gutter-md text-label-lg">
              <span>Still have questions? Contact Us</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
