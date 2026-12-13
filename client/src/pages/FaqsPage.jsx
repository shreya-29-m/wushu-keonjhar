import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import { FAQS } from '../data/faqsAndContactData';

const TOPICS = ['All Topics', 'Admissions', 'Training & Gear', 'Competitions', 'Safety & Rules'];

const TOPIC_MAP = {
  0: 'Admissions',
  1: 'Training & Gear',
  2: 'Competitions',
  3: 'Safety & Rules',
  4: 'Admissions',
  5: 'Competitions',
  6: 'Admissions',
};

export default function FaqsPage() {
  const [query, setQuery] = useState('');
  const [activeTopic, setActiveTopic] = useState('All Topics');

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.map((item, idx) => ({ ...item, topic: TOPIC_MAP[idx] || 'Admissions' })).filter((item) => {
      const okTopic = activeTopic === 'All Topics' || item.topic === activeTopic;
      const okQ = !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
      return okTopic && okQ;
    });
  }, [query, activeTopic]);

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
              {TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setActiveTopic(topic)}
                  className={
                    activeTopic === topic
                      ? 'btn-3d-primary px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md'
                      : 'btn-3d-pill px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md'
                  }
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          {/* Accordions */}
          <div className="flex flex-col gap-gutter-md">
            {filteredFaqs.map((item) => (
              <details
                key={item.q}
                open={Boolean(item.defaultOpen)}
                className="group rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden"
              >
                <summary className="flex items-center justify-between gap-gutter-md p-gutter-lg cursor-pointer list-none text-left">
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
                <div className="px-gutter-lg pb-gutter-lg text-left">
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.a}
                  </p>
                </div>
              </details>
            ))}
          </div>

          {filteredFaqs.length === 0 && (
            <div className="rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                No matching questions found
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveTopic('All Topics');
                }}
                className="btn-3d-primary px-gutter-md py-gutter-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
              >
                Show All FAQs
              </button>
            </div>
          )}

          {/* Bottom CTA */}
          <div className="flex justify-center mt-gutter-xl">
            <Link
              to="/#contact"
              className="btn-3d-primary inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
            >
              <span>Still have questions? Contact Us</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
