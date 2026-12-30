import { EVENTS } from '../data/eventsData';
import { fetchWithFallback } from '../lib/api';
import { fetchPublicHome } from './siteConfigService';
import { formatIsoDateRange, getMonthKey, getMonthLabel, getTodayIsoDate, isEventCompleted } from '../utils/dateUtils';
import { collectOrderedUnique } from '../utils/filterUtils';

const EVENT_TYPE_LABELS = {
  Championship: 'Championships',
  'Training Camp': 'Training Camps',
  Showcase: 'Showcases',
};
const PREFERRED_EVENT_TYPES = ['Championship', 'Training Camp', 'Showcase'];
const PREFERRED_AGE_CATEGORIES = ['Sub-Junior', 'Junior', 'Senior', 'Combined'];

export async function getEventFilters(options = {}) {
  const events = await getEvents({}, options);
  const eventTypes = [
    { id: 'all', label: 'All Events' },
    ...collectOrderedUnique(events, (ev) => ev?.eventType, PREFERRED_EVENT_TYPES).map((type) => ({
      id: type,
      label: EVENT_TYPE_LABELS[type] || type,
    })),
  ];
  const ageCategories = [
    { id: 'all', label: 'All Ages' },
    ...collectOrderedUnique(events, (ev) => ev?.ageCategory, PREFERRED_AGE_CATEGORIES).map((age) => ({
      id: age,
      label: age,
    })),
  ];
  return { eventTypes, ageCategories };
}

function getFallbackUpcomingEvents({ todayIso = getTodayIsoDate(), limit = 4 } = {}) {
  const sorted = [...EVENTS].sort((a, b) => a.startDate.localeCompare(b.startDate));
  const activeOrFuture = sorted.filter((e) => {
    const effectiveEnd = e?.endDate || e?.startDate || '';
    return Boolean(effectiveEnd) && !isEventCompleted(e, todayIso);
  });
  return limit != null ? activeOrFuture.slice(0, limit) : activeOrFuture;
}

export async function getUpcomingEvents(options = {}) {
  return fetchPublicHome(() => ({ upcomingEvents: getFallbackUpcomingEvents(options) }), options).then((res) =>
    Array.isArray(res) ? res : res?.upcomingEvents || [],
  );
}

export async function getEvents({ query = '', eventType = 'all', ageCategory = 'all' } = {}, options = {}) {
  const params = new URLSearchParams();
  if (eventType !== 'all') params.set('eventType', eventType);
  if (ageCategory !== 'all') params.set('ageCategory', ageCategory);
  if (query.trim()) params.set('query', query.trim());
  const qs = params.toString();

  return fetchWithFallback(
    `/public/events${qs ? `?${qs}` : ''}`,
    () => {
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
    },
    options,
  );
}

const MAX_SPAN_DAYS = 90;

function ensureMonthBucket(byMonth, key) {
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
  return byMonth.get(key);
}

function expandEventDates(startIso, endIso) {
  const startParts = String(startIso || '')
    .split('-')
    .map(Number);
  if (startParts.length !== 3 || startParts.some((n) => !Number.isInteger(n))) return [];

  const startMs = Date.UTC(startParts[0], startParts[1] - 1, startParts[2]);
  let endMs = startMs;
  if (endIso && endIso >= startIso) {
    const endParts = String(endIso).split('-').map(Number);
    if (endParts.length === 3 && endParts.every((n) => Number.isInteger(n))) {
      endMs = Date.UTC(endParts[0], endParts[1] - 1, endParts[2]);
    }
  }

  const dates = [];
  const dayMs = 24 * 60 * 60 * 1000;
  for (let ms = startMs, count = 0; ms <= endMs && count < MAX_SPAN_DAYS; ms += dayMs, count += 1) {
    const d = new Date(ms);
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth() + 1;
    const day = d.getUTCDate();
    dates.push({ monthKey: `${y}-${String(m).padStart(2, '0')}`, day });
  }
  return dates;
}

function addDayEventEntry(bucket, day, entry) {
  if (!Number.isInteger(day) || day < 1 || day > bucket.days) return;
  const existing = Array.isArray(bucket.events[day]) ? bucket.events[day] : [];
  if (existing.some((item) => item.eventId && entry.eventId && item.eventId === entry.eventId)) {
    return;
  }
  bucket.events[day] = [...existing, entry];
}

export function buildCalendarMonthsFromEvents(eventList) {
  const byMonth = new Map();
  for (const ev of eventList) {
    if (Array.isArray(ev.calendarEntries) && ev.calendarEntries.length > 0) {
      const key = getMonthKey(ev.startDate);
      if (!key) continue;
      const bucket = ensureMonthBucket(byMonth, key);
      for (const entry of ev.calendarEntries) {
        addDayEventEntry(bucket, entry.day, {
          id: `${ev.id}-d${entry.day}`,
          eventId: ev.id,
          title: entry.title,
          meta: entry.meta,
          loc: ev.venueLocation,
        });
      }
      continue;
    }

    const spanDates = expandEventDates(ev.startDate, ev.endDate);
    const rangeMeta = formatIsoDateRange(ev.startDate, ev.endDate);
    for (const { monthKey, day } of spanDates) {
      const bucket = ensureMonthBucket(byMonth, monthKey);
      addDayEventEntry(bucket, day, {
        id: `${ev.id}-${monthKey}-d${day}`,
        eventId: ev.id,
        title: ev.eventTitle,
        meta: rangeMeta,
        loc: ev.venueLocation,
      });
    }
  }
  return Array.from(byMonth.values()).sort((a, b) => a.monthKey.localeCompare(b.monthKey));
}

export async function getCalendarMonths(options = {}) {
  const events = await getEvents(options);
  return buildCalendarMonthsFromEvents(events);
}
