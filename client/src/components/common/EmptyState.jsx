import Button from './Button';

export default function EmptyState({ icon = 'search_off', title, description, resetLabel, onReset, resetTo }) {
  return (
    <div className="mt-gutter-lg rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
      <span
        className="material-symbols-outlined text-headline-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
        aria-hidden="true"
      >
        {icon}
      </span>
      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">{title}</h3>
      {description && (
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {description}
        </p>
      )}
      {resetLabel && (resetTo || onReset) && (
        <Button
          variant="primary"
          to={resetTo}
          onClick={onReset}
          className="mt-gutter-xs px-gutter-md py-gutter-xs text-label-md"
        >
          {resetLabel}
        </Button>
      )}
    </div>
  );
}
