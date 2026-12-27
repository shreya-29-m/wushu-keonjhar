import { useMemo, useState } from 'react';
import DojoCard from '../../components/cards/DojoCard';
import Button from '../../components/common/Button';
import SectionError from '../../components/common/SectionError';
import SectionHeading from '../../components/common/SectionHeading';
import DojoDetailsModal from '../../components/dojos/DojoDetailsModal';
import { useAsyncData } from '../../hooks/useAsyncData';
import { getDojoDetailsMap, getDojos, getGalleryPreviewCards } from '../../services/dojoService';

function toPreviewCard(dojo) {
  return {
    id: `preview-${dojo.id}`,
    key: dojo.key,
    tag: `Dojo · ${dojo.townArea}`,
    title: dojo.dojoName,
    meta: dojo.summarySchedule,
    image: dojo.dojoPhoto,
    alt: dojo.dojoAlt,
    isSecondaryTag: false,
    href: `/dojos?dojo=${encodeURIComponent(dojo.id)}`,
    objectTop: false,
  };
}

export default function DojosSection() {
  const [selectedDojo, setSelectedDojo] = useState('all');
  const [modalDojo, setModalDojo] = useState(null);

  const { data: dojos, error: dojosError, retry: retryDojos } = useAsyncData(getDojos, []);
  const { data: detailsMap, error: detailsError, retry: retryDetails } = useAsyncData(getDojoDetailsMap, {});
  const { data: galleryCards, error: galleryError, retry: retryGallery } = useAsyncData(getGalleryPreviewCards, []);
  const loadError = dojosError || detailsError || galleryError;

  const visibleDojos = useMemo(() => {
    if (selectedDojo === 'all') return dojos;
    return dojos.filter((dojo) => dojo.key === selectedDojo);
  }, [selectedDojo, dojos]);

  const pinDojo = useMemo(() => {
    if (dojos.length === 0) return null;
    if (selectedDojo !== 'all') {
      return dojos.find((d) => d.key === selectedDojo) || dojos[0];
    }
    return dojos.find((d) => d.key === 'keonjhar') || dojos[0];
  }, [selectedDojo, dojos]);

  const dojoInfo = detailsMap[selectedDojo] || detailsMap.all || { tag: '', name: '', meta: '' };

  return (
    <section
      id="dojos"
      className="py-section bg-wushu-dojos border-y border-light-outline-variant/60 dark:border-dark-outline-variant/60"
    >
      <div className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
        {/* Top Block: District Highlights, Selector & Static Location Map */}
        <SectionHeading title="Explore Dojos &amp; Highlights" className="mb-gutter-lg" />

        {loadError && (
          <SectionError
            message="Unable to load dojos and highlights."
            onRetry={() => {
              if (dojosError) retryDojos();
              if (detailsError) retryDetails();
              if (galleryError) retryGallery();
            }}
            className="mb-gutter-lg"
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch mb-gutter-xl">
          <div className="relative z-20 lg:col-span-5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col justify-between gap-gutter-md text-left">
            <div className="flex flex-col gap-gutter-sm">
              <label
                htmlFor="home-dojo-filter"
                className="font-label text-label-md uppercase tracking-wider text-light-primary dark:text-dark-primary"
              >
                Filter by Dojo Center
              </label>
              <select
                id="home-dojo-filter"
                value={selectedDojo}
                onChange={(e) => setSelectedDojo(e.target.value)}
                className="w-full min-w-0 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface pl-gutter-md pr-10 py-gutter-sm font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              >
                <option value="all">All Affiliated Dojos (Default)</option>
                {dojos.map((dojo) => (
                  <option key={dojo.id} value={dojo.key}>
                    {dojo.dojoName} — {dojo.townArea}
                  </option>
                ))}
              </select>
            </div>
            <div className="rounded bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-md border border-light-outline-variant/60 dark:border-dark-outline-variant">
              <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                {dojoInfo.tag}
              </span>
              <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mt-0.5">
                {dojoInfo.name}
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                {dojoInfo.meta}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                Keonjhar District Dojo Map
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {pinDojo ? `${pinDojo.dojoName} (${pinDojo.townArea})` : 'Location Map'}
              </span>
            </div>
            <div className="relative w-full h-56 rounded overflow-hidden bg-light-surface-variant/60 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant">
              <svg viewBox="0 0 600 240" className="w-full h-full" aria-label="Static map of Keonjhar District Dojo">
                <path
                  d="M40 160 Q140 60 280 80 T540 120 L520 210 Q340 225 180 205 Z"
                  className="fill-light-primary/10 dark:fill-dark-primary/15 stroke-light-primary/40 dark:stroke-dark-primary/40"
                  strokeWidth="2"
                />
                <path
                  d="M120 140 L260 115 L390 155 L480 125"
                  fill="none"
                  className="stroke-light-secondary/40 dark:stroke-dark-secondary/40"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                />
              </svg>
              <span
                aria-hidden="true"
                className="absolute top-2.5 right-3 px-2 py-0.5 rounded bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-low/90 border border-light-outline-variant/60 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                N ↑
              </span>
              {pinDojo && (
                <button
                  type="button"
                  onClick={() => setModalDojo(pinDojo)}
                  style={{ left: pinDojo.mapPinPos?.left || '50%', top: pinDojo.mapPinPos?.top || '50%' }}
                  aria-label={`View details for ${pinDojo.dojoName}`}
                  className="z-10 absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-gutter-sm py-1 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm shadow-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-light-secondary"
                >
                  <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                    location_on
                  </span>
                  <span>{pinDojo.pinLabel || pinDojo.townArea || pinDojo.dojoName}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* District Dojos Grid — Opens Dojo Modal on Homepage */}
        <div
          className={
            visibleDojos.length === 1
              ? 'max-w-sm mx-auto grid grid-cols-1 gap-gutter-lg'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch'
          }
        >
          {visibleDojos.map((dojo) => (
            <DojoCard key={dojo.id} card={toPreviewCard(dojo)} dojo={dojo} variant="preview" onSelect={setModalDojo} />
          ))}
        </div>

        <div className="flex items-center justify-center mt-gutter-lg">
          <Button variant="surface" to="/dojos" className="gap-gutter-sm px-gutter-lg py-gutter-sm text-label-lg">
            <span>Explore Dojos</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </Button>
        </div>

        {/* Separate Dojo Gallery Section Below Highlights */}
        {galleryCards.length > 0 && (
          <div
            id="gallery"
            className="mt-section pt-section border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60"
          >
            <SectionHeading
              title="Dojo Gallery"
              subtitle="Training moments, morning Taiji wellness, and district outreach activities."
              className="mb-gutter-lg"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 max-w-4xl mx-auto gap-gutter-lg items-stretch">
              {galleryCards.map((card) => (
                <DojoCard key={card.id} card={card} variant="preview" />
              ))}
            </div>
            <div className="flex items-center justify-center mt-gutter-lg">
              <Button variant="surface" to="/gallery" className="gap-gutter-sm px-gutter-lg py-gutter-sm text-label-lg">
                <span>View Full Gallery</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </Button>
            </div>
          </div>
        )}
      </div>

      <DojoDetailsModal dojo={modalDojo} onClose={() => setModalDojo(null)} />
    </section>
  );
}
