import { ACHIEVEMENTS, MILESTONE_COUNTERS } from '../data/achievementsData';
import { fetchWithFallback } from '../lib/api';
import { collectOrderedUnique } from '../utils/filterUtils';

const TIER_RANK = { International: 0, National: 1, State: 2 };
const PREFERRED_TIERS = ['International', 'National', 'State'];
const PREFERRED_AGE_CATEGORIES = ['Sub-Junior', 'Junior', 'Senior'];

function normalizeAchievement(item) {
  return {
    ...item,
    medalLine: item.medalLine?.trim() || `${item.medalWon} Medal · ${item.eventChampionshipName}`,
    athleteAlt: item.athleteAlt?.trim() || item.athleteName,
  };
}

function sortByTier(list) {
  return [...list]
    .sort((a, b) => (TIER_RANK[a.competitionLevel] ?? 9) - (TIER_RANK[b.competitionLevel] ?? 9))
    .map(normalizeAchievement);
}

export async function getAchievementFilters(options = {}) {
  const items = await getAchievements({}, options);
  return {
    tiers: ['all', ...collectOrderedUnique(items, (a) => a?.competitionLevel, PREFERRED_TIERS)],
    ageCategories: ['all', ...collectOrderedUnique(items, (a) => a?.ageCategory, PREFERRED_AGE_CATEGORIES)],
  };
}

export async function getAchievements({ tier = 'all', ageCategory = 'all' } = {}, options = {}) {
  const params = new URLSearchParams();
  if (tier !== 'all') params.set('tier', tier);
  if (ageCategory !== 'all') params.set('ageCategory', ageCategory);
  const qs = params.toString();

  const payload = await fetchWithFallback(
    `/public/achievements${qs ? `?${qs}` : ''}`,
    () => ({
      items: sortByTier(ACHIEVEMENTS).filter((item) => {
        const okTier = tier === 'all' || item.competitionLevel === tier;
        const okAge = ageCategory === 'all' || item.ageCategory === ageCategory;
        return okTier && okAge;
      }),
    }),
    options,
  );
  return (payload?.items || []).map(normalizeAchievement);
}

export async function getMedalSummary() {
  const payload = await fetchWithFallback('/public/achievements', () => ({ summary: MILESTONE_COUNTERS }));
  return payload?.summary || MILESTONE_COUNTERS;
}
