import { useMemo, useState } from 'react';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import { ACHIEVEMENTS } from '../data/eventsAndAchievementsData';

const TIERS = ['all', 'International', 'National', 'State'];
const AGES = ['all', 'Sub-Junior', 'Junior', 'Senior'];

const AGE_MAP = {
  'Subhashree Mahanta': 'Senior',
  'Bikramjit Naik': 'Senior',
  'Ananya Patra': 'Junior',
  'Rohan Behera': 'Junior',
  'Lipsa Dehury': 'Senior',
  'Priyanka Munda': 'Sub-Junior',
};

export default function AchievementsPage() {
  const [activeTier, setActiveTier] = useState('all');
  const [activeAge, setActiveAge] = useState('all');

  const filtered = useMemo(
    () =>
      ACHIEVEMENTS.filter((item) => {
        const age = AGE_MAP[item.name] || 'Senior';
        const okTier = activeTier === 'all' || item.tier === activeTier;
        const okAge = activeAge === 'all' || age === activeAge;
        return okTier && okAge;
      }),
    [activeTier, activeAge],
  );

  return (
    <div className="bg-wushu-achievements min-h-[70vh]">
      <SubpageBreadcrumb pageName="Achievements" icon="emoji_events" subtitle="District, State & National Medalists" />

      <section className="py-section">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface mb-gutter-lg">
            Championship Medalists
          </h1>

          {/* Compact Filter Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md mb-gutter-xl">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              {TIERS.map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setActiveTier(tier)}
                  className={
                    activeTier === tier
                      ? 'btn-3d-primary px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md'
                      : 'btn-3d-pill px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md'
                  }
                >
                  {tier === 'all' ? 'All Tiers' : tier}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              {AGES.map((age) => (
                <button
                  key={age}
                  type="button"
                  onClick={() => setActiveAge(age)}
                  className={
                    activeAge === age
                      ? 'btn-3d-primary px-gutter-md py-1.5 rounded bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-label text-label-md'
                      : 'btn-3d-pill px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md'
                  }
                >
                  {age === 'all' ? 'All Ages' : age}
                </button>
              ))}
            </div>
          </div>

          {/* Medalists Grid */}
          {filtered.length > 0 ? (
            <div
              className={
                filtered.length === 1
                  ? 'max-w-md mx-auto grid grid-cols-1 gap-gutter-lg'
                  : filtered.length === 2
                    ? 'max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-gutter-lg'
                    : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg'
              }
            >
              {filtered.map((item) => {
                const age = AGE_MAP[item.name] || 'Senior';
                return (
                  <article
                    key={item.name}
                    className="flex flex-col rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-center"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
                      <img src={item.image} alt={item.alt} className="w-full h-full object-cover object-top" />
                    </div>
                    <div className="p-gutter-xl flex flex-col items-center gap-gutter-sm flex-1">
                      <div className="flex items-center gap-gutter-xs">
                        <span className="px-gutter-sm py-0.5 rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-label-sm uppercase">
                          {item.tier}
                        </span>
                        <span className="px-gutter-sm py-0.5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container text-light-secondary dark:text-dark-secondary font-label text-label-sm uppercase">
                          {age}
                        </span>
                      </div>
                      <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                        {item.name}
                      </h2>
                      <p className="font-body text-body-sm text-light-primary dark:text-dark-primary">{item.medal}</p>
                      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {item.desc}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                No medalists match these filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTier('all');
                  setActiveAge('all');
                }}
                className="btn-3d-primary px-gutter-md py-gutter-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
              >
                Show All Medalists
              </button>
            </div>
          )}

          {/* Milestone Summary Strip */}
          <div className="mt-section grid grid-cols-1 md:grid-cols-3 gap-gutter-md rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg text-center">
            <div>
              <span className="font-display text-headline-lg text-light-primary dark:text-dark-primary tabular-nums">
                4
              </span>
              <p className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                International Podiums
              </p>
            </div>
            <div>
              <span className="font-display text-headline-lg text-light-primary dark:text-dark-primary tabular-nums">
                29
              </span>
              <p className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                National Medals
              </p>
            </div>
            <div>
              <span className="font-display text-headline-lg text-light-primary dark:text-dark-primary tabular-nums">
                118
              </span>
              <p className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                State Titles
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
