export default function FieldLimitCounter({ value, maxLength }) {
  if (!maxLength || typeof maxLength !== 'number') return null;
  const len = typeof value === 'string' ? value.length : 0;
  const atLimit = len >= maxLength;

  return (
    <span
      className={`block text-right font-mono text-[11px] tabular-nums ${
        atLimit
          ? 'text-amber-700 dark:text-amber-300'
          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
      }`}
    >
      {len} / {maxLength}
    </span>
  );
}
