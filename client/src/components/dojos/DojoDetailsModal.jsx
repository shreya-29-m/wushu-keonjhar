import Button from '../common/Button';
import Modal from '../common/Modal';
import SiteImage from '../common/SiteImage';

function formatTimings(dojo) {
  if (!dojo) return '';
  const slots = [
    dojo.morningStartTime && dojo.morningEndTime ? `${dojo.morningStartTime}–${dojo.morningEndTime}` : '',
    dojo.eveningStartTime && dojo.eveningEndTime ? `${dojo.eveningStartTime}–${dojo.eveningEndTime}` : '',
  ].filter(Boolean);
  return slots.join(' & ') || dojo.summarySchedule || '';
}

export default function DojoDetailsModal({ dojo, onClose }) {
  return (
    <Modal isOpen={Boolean(dojo)} onClose={onClose} labelledBy="dojo-map-title" maxWidth="max-w-2xl">
      {dojo && (
        <div className="flex flex-col max-h-[85vh] overflow-y-auto text-left">
          <div className="aspect-[16/7] w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
            <SiteImage src={dojo.dojoPhoto} alt={dojo.dojoAlt} className="w-full h-full object-cover" />
          </div>

          <div className="p-gutter-xl flex flex-col gap-gutter-md">
            <div>
              <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                {dojo.townArea} · {Array.isArray(dojo.trainingStyles) ? dojo.trainingStyles.join(' & ') : ''}
              </span>
              <h2
                id="dojo-map-title"
                className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mt-0.5"
              >
                {dojo.fullName || dojo.dojoName}
              </h2>
            </div>

            {dojo.description && (
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {dojo.description}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              <div>
                <p className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                  Head Coach &amp; Timings
                </p>
                {dojo.headCoachName && (
                  <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface mt-1">
                    {dojo.headCoachName}
                  </p>
                )}
                <p className="font-body text-body-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                  {formatTimings(dojo)}
                </p>
              </div>

              <div>
                <p className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                  Address &amp; Landmark
                </p>
                <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface mt-1">
                  {dojo.fullAddress}
                </p>
                {dojo.nearbyLandmark && (
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Landmark: {dojo.nearbyLandmark}
                  </p>
                )}
              </div>

              {dojo.howToReach && (
                <div className="sm:col-span-2">
                  <p className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                    How to Reach
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    {dojo.howToReach}
                  </p>
                </div>
              )}

              {(dojo.contactPhone || dojo.contactEmail) && (
                <div className="sm:col-span-2 flex flex-wrap gap-x-gutter-lg gap-y-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {dojo.contactPhone && <span>Phone: {dojo.contactPhone}</span>}
                  {dojo.contactEmail && <span>Email: {dojo.contactEmail}</span>}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-xs">
              <Button
                variant="surface"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(dojo.fullAddress)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-gutter-md py-gutter-xs text-label-md"
              >
                Open in Maps
              </Button>
              <Button
                variant="primary"
                to={`/contact?dojo=${encodeURIComponent(dojo.fullName || dojo.dojoName)}&topic=admission-camp`}
                className="px-gutter-lg py-gutter-xs text-label-md"
              >
                Contact Dojo
              </Button>
              <Button variant="surface" onClick={onClose} className="px-gutter-md py-gutter-xs text-label-md">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
