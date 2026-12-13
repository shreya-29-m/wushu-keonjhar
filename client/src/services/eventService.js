import { EVENT_AGE_CATEGORIES, EVENT_TYPES, EVENTS } from '../data/eventsData';
import { getMonthKey, getMonthLabel } from '../utils/dateUtils';

export async function getEventFilters() {
  return {
    eventTypes: EVENT_TYPES,
    ageCategories: EVENT_AGE_CATEGORIES,
  };
}

export async function getUpcomingEvents() {
  return [...EVENTS].sort((a, b) => a.startDate.localeCompare(b.startDate));
}

export async function getEvents({ query = '', eventType = 'all', ageCategory = 'all' } = {}) {
  const q = query.trim().toLowerCase();
  return [...EVENTS]
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .filter((ev) => {
      const okType = eventType === 'all' || ev.eventType === eventType;
      const okAge = ageCategory === 'all' || ev.ageCategory === ageCategory;
      const okQ =
        !q ||
        ev.eventTitle.toLowerCase().includes(q) ||
        ev.shortDescription.toLowerCase().includes(q) ||
        ev.venueLocation.toLowerCase().includes(q);
      return okType && okAge && okQ;
    });
}

export async function getCalendarMonths() {
  const byMonth = new Map();
  for (const ev of EVENTS) {
    const key = getMonthKey(ev.startDate);
    if (!key) continue;
    if (!byMonth.has(key)) {
      const [y, m] = key.split('-').map(Number);
      const days = new Date(y, m, 0).getDate();
      const startDay = new Date(y, m - 1, 1).getDay();
      byMonth.set(key, {
        id: `cal-${key}`,
        monthKey: key,
        label: getMonthLabel(key),
        days,
        startDay,
        events: {},
      });
    }
    const bucket = byMonth.get(key);
    for (const entry of ev.calendarEntries || []) {
      bucket.events[entry.day] = {
        id: `${ev.id}-d${entry.day}`,
        title: entry.title,
        meta: entry.meta,
        loc: ev.venueLocation,
      };
    }
  }
  return Array.from(byMonth.values()).sort((a, b) => a.monthKey.localeCompare(b.monthKey));
}
