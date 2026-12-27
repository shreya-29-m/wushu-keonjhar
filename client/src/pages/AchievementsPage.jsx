import { useCallback, useState } from 'react';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import SiteImage from '../components/common/SiteImage';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import useAsyncData from '../hooks/useAsyncData';
import { getAchievementFilters, getAchievements, getMedalSummary } from '../services/achievementService';

export default function AchievementsPage() {
  const [activeTier, setActiveTier] = useState('all');
  const [activeAge, setActiveAge] = useState('all');

  const loadFilters = useCallback(() => getAchievementFilters(), []);
  const {
    data: filters,
    error: filtersError,
    retry: retryFilters,
  } = useAsyncData(loadFilters, {
    tiers: [],
    ageCategories: [],
  });

  const loadAchievements = useCallback(
    () => getAchievements({ tier: activeTier, ageCategory: activeAge }),
    [activeTier, activeAge],
  );
  const { data: filtered, loading, error, retry: retryAchievements } = useAsyncData(loadAchievements, []);

  const loadSummary = useCallback(() => getMedalSummary(), []);
  const { data: summaryCounters, error: summaryError, retry: retrySummary } = useAsyncData(loadSummary, []);
  const loadError = error || filtersError || summaryError;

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
              {filters.tiers.map((tier) => (
                <Button
                  key={tier}
                  variant={activeTier === tier ? 'primary' : 'pill'}
                  onClick={() => setActiveTier(tier)}
                  className="px-gutter-md py-1.5 text-label-md"
                >
                  {tier === 'all' ? 'All Tiers' : tier}
                </Button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              {filters.ageCategories.map((age) => (
                <Button
                  key={age}
                  variant={activeAge === age ? 'primary' : 'pill'}
                  onClick={() => setActiveAge(age)}
                  className="px-gutter-md py-1.5 text-label-md"
                >
                  {age === 'all' ? 'All Ages' : age}
                </Button>
              ))}
            </div>
          </div>

          {loadError && (
            <EmptyState
              icon="error"
              title="Unable to load achievements"
              description="Please check your connection and try again."
              resetLabel="Retry"
              onReset={() => {
                if (error) retryAchievements();
                if (filtersError) retryFilters();
                if (summaryError) retrySummary();
              }}
            />
          )}

          {/* Medalists Grid */}
          {loading && filtered.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Loading medalists...
            </p>
          ) : filtered.length > 0 ? (
            <div
              className={
                filtered.length === 1
                  ? 'max-w-md mx-auto grid grid-cols-1 gap-gutter-lg'
                  : filtered.length === 2
                    ? 'max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-gutter-lg'
                    : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg'
              }
            >
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-center"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
                    <SiteImage
                      src={item.athletePhoto}
                      alt={item.athleteAlt || item.athleteName}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="p-gutter-xl flex flex-col items-center gap-gutter-sm flex-1">
                    <div className="flex items-center gap-gutter-xs">
                      <span className="px-gutter-sm py-0.5 rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-label-sm uppercase">
                        {item.competitionLevel}
                      </span>
                      <span className="px-gutter-sm py-0.5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container text-light-secondary dark:text-dark-secondary font-label text-label-sm uppercase">
                        {item.ageCategory}
                      </span>
                    </div>
                    <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                      {item.athleteName}
                    </h2>
                    <p className="font-body text-body-sm text-light-primary dark:text-dark-primary">{item.medalLine}</p>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.achievementSummary}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : !loadError ? (
            <EmptyState
              icon="emoji_events"
              title="No medalists match these filters"
              resetLabel="Show All Medalists"
              onReset={() => {
                setActiveTier('all');
                setActiveAge('all');
              }}
            />
          ) : null}

          {/* Milestone Summary Strip */}
          {summaryCounters.length > 0 && (
            <div className="mt-section grid grid-cols-1 md:grid-cols-3 gap-gutter-md rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg text-center">
              {summaryCounters.map((m) => (
                <div key={m.id}>
                  <span className="font-display text-headline-lg text-light-primary dark:text-dark-primary tabular-nums">
                    {m.count}
                  </span>
                  <p className="font-label text-label-md uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {m.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
