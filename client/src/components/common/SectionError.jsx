import Button from './Button';

/**
 * Compact error notice with a Retry action for homepage sections and data panels.
 */
export default function SectionError({
  message = 'Unable to load this section right now.',
  onRetry,
  light = false,
  className = '',
}) {
  const containerStyles = light
    ? 'bg-pine-overlay/80 border-light-on-primary/25 text-light-on-primary'
    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface';

  return (
    <div
      role="alert"
      className={`rounded border p-gutter-lg text-center flex flex-col items-center gap-gutter-sm ${containerStyles} ${className}`}
    >
      <span className="material-symbols-outlined text-headline-md opacity-80" aria-hidden="true">
        error_outline
      </span>
      <p className="font-body text-body-md">{message}</p>
      {typeof onRetry === 'function' && (
        <Button
          variant={light ? 'light' : 'primary'}
          onClick={onRetry}
          className="px-gutter-md py-gutter-xs text-label-md"
        >
          Retry
        </Button>
      )}
    </div>
  );
}
