import { Link } from 'react-router-dom';
import Button from '../common/Button';
import SiteImage from '../common/SiteImage';

export default function DojoCard({ card, dojo, variant = 'preview', onViewMap, onSelect }) {
  if (variant === 'full' && dojo) {
    const timings = dojo.morningStartTime
      ? `${dojo.morningStartTime}–${dojo.morningEndTime} & ${dojo.eveningStartTime}–${dojo.eveningEndTime}`
      : `${dojo.eveningStartTime}–${dojo.eveningEndTime}`;
    const contactHref = `/contact?dojo=${encodeURIComponent(dojo.fullName || dojo.dojoName)}&topic=admission-camp`;

    return (
      <article className="flex flex-col rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-left">
        <button
          type="button"
          onClick={() => onViewMap && onViewMap(dojo)}
          aria-label={`View details for ${dojo.dojoName}`}
          className="aspect-[4/3] w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container cursor-pointer focus:outline-none focus:ring-2 focus:ring-light-primary"
        >
          <SiteImage src={dojo.dojoPhoto} alt={dojo.dojoAlt || dojo.dojoName} className="w-full h-full object-cover" />
        </button>
        <div className="p-gutter-lg flex flex-col gap-gutter-sm flex-1">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
            {dojo.townArea}
          </span>
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">{dojo.dojoName}</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {[dojo.headCoachName, Array.isArray(dojo.trainingStyles) ? dojo.trainingStyles.join(' & ') : '']
              .filter(Boolean)
              .join(' · ')}
          </p>
          <p className="font-body text-body-sm text-light-secondary dark:text-dark-secondary tabular-nums">{timings}</p>

          {/* Embedded SVG Mini-Map */}
          <div className="relative w-full h-24 rounded overflow-hidden bg-light-surface-variant/60 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant mt-auto">
            <svg viewBox="0 0 280 96" className="w-full h-full" aria-hidden="true">
              <path
                d="M10 30 H270 M10 70 H270 M85 8 V88 M195 8 V88"
                className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
                strokeWidth="2"
              />
              <circle
                cx={Math.round((parseFloat(dojo.mapPinPos?.left || '50') / 100) * 280)}
                cy={Math.round((parseFloat(dojo.mapPinPos?.top || '50') / 100) * 96)}
                r="10"
                className="fill-light-primary/20 dark:fill-dark-primary/25"
              />
              <circle
                cx={Math.round((parseFloat(dojo.mapPinPos?.left || '50') / 100) * 280)}
                cy={Math.round((parseFloat(dojo.mapPinPos?.top || '50') / 100) * 96)}
                r="4.5"
                className="fill-light-primary dark:fill-dark-primary"
              />
            </svg>
            <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-sm border border-light-outline-variant/60 whitespace-nowrap">
              {dojo.shortMapLabel}
            </span>
          </div>

          <div className="flex items-center gap-gutter-sm pt-gutter-xs">
            <Button
              variant="surface"
              onClick={() => onViewMap && onViewMap(dojo)}
              className="flex-1 gap-1 px-gutter-sm py-gutter-xs text-label-md"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                info
              </span>
              <span>View Details</span>
            </Button>
            <Button variant="primary" to={contactHref} className="flex-1 px-gutter-sm py-gutter-xs text-label-md">
              Contact Dojo
            </Button>
          </div>
        </div>
      </article>
    );
  }

  const cardContent = (
    <>
      <div className="aspect-[4/3] w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
        <SiteImage
          src={card.image}
          alt={card.alt || card.title}
          className={`w-full h-full object-cover ${card.objectTop ? 'object-top' : ''}`}
        />
      </div>
      <div className="p-gutter-lg flex flex-col items-center gap-gutter-xs flex-1">
        <span
          className={`font-label text-label-sm uppercase tracking-wider ${
            card.isSecondaryTag
              ? 'text-light-secondary dark:text-dark-secondary'
              : 'text-light-primary dark:text-dark-primary'
          }`}
        >
          {card.tag}
        </span>
        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">{card.title}</h3>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {card.meta}
        </p>
      </div>
    </>
  );

  const previewCardClass =
    'flex flex-col rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-center transition-colors duration-state-change hover:border-light-primary dark:hover:border-dark-primary w-full';

  if (onSelect) {
    return (
      <button type="button" onClick={() => onSelect(dojo || card)} className={`${previewCardClass} cursor-pointer`}>
        {cardContent}
      </button>
    );
  }

  return (
    <Link to={card.href} className={previewCardClass}>
      {cardContent}
    </Link>
  );
}
