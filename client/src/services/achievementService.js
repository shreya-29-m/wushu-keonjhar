import {
  ACHIEVEMENT_AGE_CATEGORIES,
  ACHIEVEMENT_TIERS,
  ACHIEVEMENTS,
  MILESTONE_COUNTERS,
} from '../data/achievementsData';

export async function getAchievementFilters() {
  return {
    tiers: ACHIEVEMENT_TIERS,
    ageCategories: ACHIEVEMENT_AGE_CATEGORIES,
  };
}

export async function getAchievements({ tier = 'all', ageCategory = 'all' } = {}) {
  return ACHIEVEMENTS.filter((item) => {
    const okTier = tier === 'all' || item.competitionLevel === tier;
    const okAge = ageCategory === 'all' || item.ageCategory === ageCategory;
    return okTier && okAge;
  });
}

export async function getMedalSummary() {
  return MILESTONE_COUNTERS;
}
