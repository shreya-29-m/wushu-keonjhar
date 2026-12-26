const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function parseIsoParts(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return null;
  const [yearStr, monthStr, dayStr] = isoDate.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (!year || !month || !day) return null;
  return { year, month, day, dayPadded: String(day).padStart(2, '0') };
}

export function formatIsoDate(isoDate) {
  const p = parseIsoParts(isoDate);
  if (!p) return isoDate || '';
  return `${p.dayPadded} ${MONTHS_SHORT[p.month - 1]} ${p.year}`;
}

export function formatIsoDayMonth(isoDate) {
  const p = parseIsoParts(isoDate);
  if (!p) return isoDate || '';
  return `${p.dayPadded} ${MONTHS_SHORT[p.month - 1]}`;
}

export function formatIsoDateRange(startIso, endIso) {
  const s = parseIsoParts(startIso);
  if (!s) return startIso || '';
  if (!endIso || endIso === startIso) {
    return `${s.dayPadded} ${MONTHS_SHORT[s.month - 1]} ${s.year}`;
  }
  const e = parseIsoParts(endIso);
  if (!e) return formatIsoDate(startIso);
  if (s.year === e.year && s.month === e.month) {
    return `${s.dayPadded}–${e.dayPadded} ${MONTHS_SHORT[s.month - 1]} ${s.year}`;
  }
  return `${formatIsoDate(startIso)} – ${formatIsoDate(endIso)}`;
}

export function formatIsoShortRange(startIso, endIso) {
  const s = parseIsoParts(startIso);
  if (!s) return startIso || '';
  if (!endIso || endIso === startIso) {
    return `${s.dayPadded} ${MONTHS_SHORT[s.month - 1]}`;
  }
  const e = parseIsoParts(endIso);
  if (e && s.month === e.month && s.year === e.year) {
    return `${s.dayPadded}–${e.dayPadded} ${MONTHS_SHORT[s.month - 1]}`;
  }
  return `${formatIsoDayMonth(startIso)}–${formatIsoDayMonth(endIso)}`;
}

export function getMonthKey(isoDate) {
  return isoDate ? isoDate.slice(0, 7) : '';
}

export function getMonthLabel(monthKey) {
  const [y, m] = (monthKey || '').split('-').map(Number);
  if (!y || !m) return monthKey || '';
  return `${MONTHS_LONG[m - 1]} ${y}`;
}

export function getTodayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

export function isEventCompleted(event, todayIso = getTodayIsoDate()) {
  const effectiveEnd = event?.endDate || event?.startDate || '';
  return Boolean(effectiveEnd) && effectiveEnd < todayIso;
}
