import { useMemo, useState } from 'react';
import { useAsyncData } from '../../hooks/useAsyncData';
import { useCarousel } from '../../hooks/useCarousel';
import { getDojoDetailsMap, getDojos, getDojosAndGalleryPreview } from '../../services/dojoService';
import DojoCard from '../../components/cards/DojoCard';
import Button from '../../components/common/Button';
import SectionHeading from '../../components/common/SectionHeading';

export default function DojosSection() {
  const [selectedDojo, setSelectedDojo] = useState('all');
  const dojoCarousel = useCarousel();

  const { data: dojos } = useAsyncData(getDojos, []);
  const { data: detailsMap } = useAsyncData(getDojoDetailsMap, {});
  const { data: previewCards } = useAsyncData(getDojosAndGalleryPreview, []);

  const filteredDojos = useMemo(() => {
    if (selectedDojo === 'all') return previewCards;
    return previewCards.filter((card) => card.key === selectedDojo);
  }, [selectedDojo, previewCards]);

  const dojoInfo = detailsMap[selectedDojo] || detailsMap.all || { tag: '', name: '', meta: '' };

  return (
    <section
      id="dojos"
      className="py-section bg-wushu-dojos border-y border-light-outline-variant/60 dark:border-dark-outline-variant/60"
    >
      <div id="gallery" className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
        <SectionHeading title="Explore Dojos, Map & Gallery" className="mb-gutter-lg" />

        {/* Dojo Dropdown + Interactive District Map */}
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
                <option value="all">All Dojos &amp; Activities (Default)</option>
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
                Interactive Pin View
              </span>
            </div>
            <div className="relative w-full h-56 rounded overflow-hidden bg-light-surface-variant/60 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant">
              <svg
                viewBox="0 0 600 240"
                className="w-full h-full"
                aria-label="Interactive map of Keonjhar District Dojos"
              >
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
              {dojos.map((dojo) => {
                const isActive = selectedDojo === dojo.key || (selectedDojo === 'all' && dojo.key === 'keonjhar');
                return (
                  <button
                    key={dojo.id}
                    type="button"
                    onClick={() => setSelectedDojo(dojo.key)}
                    style={{ left: dojo.mapPinPos.left, top: dojo.mapPinPos.top }}
                    className={`${
                      isActive
                        ? 'z-20 btn-3d-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'z-10 btn-3d-pill bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant'
                    } absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-gutter-sm py-1 rounded font-label text-label-sm`}
                  >
                    <span
                      className={`material-symbols-outlined text-label-md ${
                        isActive ? '' : 'text-light-secondary dark:text-dark-secondary'
                      }`}
                      aria-hidden="true"
                    >
                      location_on
                    </span>
                    <span>{dojo.pinLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dojo & Gallery Cards Carousel */}
        <div
          ref={dojoCarousel.trackRef}
          onMouseEnter={dojoCarousel.pauseAuto}
          onMouseLeave={dojoCarousel.resumeAuto}
          onFocus={dojoCarousel.pauseAuto}
          onBlur={dojoCarousel.resumeAuto}
          className="flex gap-gutter-lg overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar items-stretch pb-gutter-xs"
        >
          {filteredDojos.map((card) => (
            <DojoCard key={card.id} card={card} variant="preview" />
          ))}
        </div>

        <div className="flex items-center justify-center gap-gutter-md mt-gutter-lg">
          <Button
            variant="surface"
            onClick={dojoCarousel.handlePrev}
            aria-label="Previous dojos and gallery items"
            className="w-11 h-11"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              chevron_left
            </span>
          </Button>
          <Button
            variant="surface"
            onClick={dojoCarousel.handleNext}
            aria-label="Next dojos and gallery items"
            className="w-11 h-11"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              chevron_right
            </span>
          </Button>
        </div>
      </div>
    </section>
  );
}
