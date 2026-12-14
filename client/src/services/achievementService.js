import {
  ACHIEVEMENT_AGE_CATEGORIES,
  ACHIEVEMENT_TIERS,
  ACHIEVEMENTS,
  MILESTONE_COUNTERS,
} from '../data/achievementsData';
import { fetchWithFallback } from '../lib/api';

export async function getAchievementFilters() {
  return {
    tiers: ACHIEVEMENT_TIERS,
    ageCategories: ACHIEVEMENT_AGE_CATEGORIES,
  };
}

export async function getAchievements({ tier = 'all', ageCategory = 'all' } = {}) {
  const params = new URLSearchParams();
  if (tier !== 'all') params.set('tier', tier);
  if (ageCategory !== 'all') params.set('ageCategory', ageCategory);
  const qs = params.toString();

  const payload = await fetchWithFallback(`/public/achievements${qs ? `?${qs}` : ''}`, () => ({
    items: ACHIEVEMENTS.filter((item) => {
      const okTier = tier === 'all' || item.competitionLevel === tier;
      const okAge = ageCategory === 'all' || item.ageCategory === ageCategory;
      return okTier && okAge;
    }),
  }));
  return payload?.items || [];
}

export async function getMedalSummary() {
  const payload = await fetchWithFallback('/public/achievements', () => ({ summary: MILESTONE_COUNTERS }));
  return payload?.summary || MILESTONE_COUNTERS;
}
