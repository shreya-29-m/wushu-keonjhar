export const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_24H_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidOptionalIsoDate(value) {
  return !value || ISO_DATE_RE.test(value);
}

export function isValidOptionalTime(value) {
  return !value || TIME_24H_RE.test(value);
}
