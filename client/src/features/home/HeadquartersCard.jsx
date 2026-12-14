import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';

export default function HeadquartersCard({ office, mapModalOpen, onOpenMap, onCloseMap }) {
  const fullAddress =
    office.officeAddressLines?.filter(Boolean).join(', ') ||
    'Keonjhar Indoor Stadium, Mining Road, Keonjhar, Odisha 758001';
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;

  return (
    <>
      <div className="h-full flex flex-col items-center text-center p-gutter-xl rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-md">
        <div className="flex flex-col items-center gap-gutter-xs">
          <span
            className="material-symbols-outlined text-headline-lg text-light-primary dark:text-dark-primary"
            aria-hidden="true"
          >
            location_on
          </span>
          <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            {office.officeTitle}
          </h3>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {office.officeAddressLines[0]}
            {office.officeAddressLines[1] && (
              <>
                <br />
                {office.officeAddressLines[1]}
              </>
            )}
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {office.officeHours}
          </span>
          {(office.officialEmail || office.officialPhone) && (
            <p className="font-body text-body-sm text-light-primary dark:text-dark-primary tabular-nums pt-1">
              {office.officialEmail}
              {office.officialEmail && office.officialPhone ? ' · ' : ''}
              {office.officialPhone}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenMap}
          aria-label={`Open ${office.officeTitle || 'District Headquarters'} map details`}
          className="group w-full flex-1 min-h-[200px] rounded overflow-hidden bg-light-surface-variant/60 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant relative block text-left focus:outline-none focus:ring-2 focus:ring-light-primary"
        >
          <svg
            viewBox="0 0 360 220"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full transition-transform duration-state-change group-hover:scale-[1.02]"
            aria-label={office.mapAriaLabel}
          >
            <path
              d="M0 55 H360 M0 115 H360 M0 175 H360 M85 0 V220 M180 0 V220 M275 0 V220"
              className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
              strokeWidth="2"
            />
            <path
              d="M25 190 Q120 140 180 115 T335 45"
              fill="none"
              className="stroke-light-secondary/45 dark:stroke-dark-secondary/45"
              strokeWidth="2.5"
              strokeDasharray="6 5"
            />
            <rect
              x="130"
              y="82"
              width="100"
              height="64"
              rx="8"
              className="fill-light-primary/10 dark:fill-dark-primary/15 stroke-light-primary/35 dark:stroke-dark-primary/35"
              strokeWidth="1.5"
            />
            <circle cx="180" cy="112" r="18" className="fill-light-primary/20 dark:fill-dark-primary/25" />
            <circle cx="180" cy="112" r="7" className="fill-light-primary dark:fill-dark-primary" />
          </svg>
          <span className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-sm border border-light-outline-variant/60 whitespace-nowrap shadow-sm">
            {office.mapPinLabel}
          </span>
        </button>

        <Button
          variant="surface"
          onClick={onOpenMap}
          className="w-full gap-1.5 px-gutter-md py-gutter-xs text-label-md"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            map
          </span>
          <span>View Map</span>
        </Button>
      </div>

      <Modal
        isOpen={mapModalOpen}
        onClose={onCloseMap}
        labelledBy="hq-map-title"
        maxWidth="max-w-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-md"
      >
        <h2
          id="hq-map-title"
          className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
        >
          {office.officeTitle || 'District Headquarters'}
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {fullAddress}
        </p>
        <p className="font-body text-body-sm text-light-secondary dark:text-dark-secondary tabular-nums">
          {office.officeHours}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-1">
          <Button
            variant="primary"
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="gap-1.5 px-gutter-lg py-gutter-sm text-label-md"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              open_in_new
            </span>
            <span>Open in Google Maps</span>
          </Button>
          <Button variant="surface" onClick={onCloseMap} className="px-gutter-lg py-gutter-sm text-label-md">
            Close Map
          </Button>
        </div>
      </Modal>
    </>
  );
}
