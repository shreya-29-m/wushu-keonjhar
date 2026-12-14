import { useCallback, useMemo, useState } from 'react';
import DojoCard from '../components/cards/DojoCard';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import useAsyncData from '../hooks/useAsyncData';
import { getDojos } from '../services/dojoService';

function formatTimings(dojo) {
  return dojo.morningStartTime
    ? `${dojo.morningStartTime}–${dojo.morningEndTime} & ${dojo.eveningStartTime}–${dojo.eveningEndTime}`
    : `${dojo.eveningStartTime}–${dojo.eveningEndTime}`;
}

export default function DojosPage() {
  const [selected, setSelected] = useState('all');
  const [mapModalDojo, setMapModalDojo] = useState(null);

  const loadDojos = useCallback(() => getDojos({ onlyDojosPage: true }), []);
  const { data: dojos, loading, error } = useAsyncData(loadDojos, []);

  const visibleDojos = useMemo(
    () => (selected === 'all' ? dojos : dojos.filter((d) => d.key === selected)),
    [dojos, selected],
  );

  return (
    <div className="bg-wushu-dojos min-h-[70vh]">
      <SubpageBreadcrumb pageName="Dojos" icon="location_on" subtitle="Affiliated Training Centers" />

      <section className="py-section">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
          {/* Dropdown Filter Bar */}
          <div className="relative z-20 flex flex-col md:flex-row md:items-center justify-between gap-gutter-md mb-gutter-xl">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Affiliated Dojos &amp; Training Centers
            </h1>
            <div className="flex flex-wrap items-center gap-gutter-sm w-full md:w-auto">
              <label
                htmlFor="dojo-page-filter"
                className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap"
              >
                Select Dojo Center:
              </label>
              <select
                id="dojo-page-filter"
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                className="w-full sm:w-auto min-w-[230px] rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface pl-gutter-md pr-10 py-gutter-xs font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              >
                <option value="all">All Affiliated Dojos</option>
                {dojos.map((d) => (
                  <option key={d.id} value={d.key}>
                    {d.dojoName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <EmptyState
              icon="error"
              title="Unable to load dojos"
              resetLabel="Show All Dojos"
              onReset={() => setSelected('all')}
            />
          )}

          {loading && dojos.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Loading training centers...
            </p>
          ) : (
            <div
              className={
                visibleDojos.length === 1
                  ? 'max-w-2xl mx-auto grid grid-cols-1 gap-gutter-lg'
                  : 'grid grid-cols-1 md:grid-cols-3 gap-gutter-lg'
              }
            >
              {visibleDojos.map((dojo) => (
                <DojoCard key={dojo.id} dojo={dojo} variant="full" onViewMap={setMapModalDojo} />
              ))}
            </div>
          )}
        </div>
      </section>

      <Modal
        isOpen={Boolean(mapModalDojo)}
        onClose={() => setMapModalDojo(null)}
        labelledBy="dojo-map-title"
        maxWidth="max-w-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-md"
      >
        {mapModalDojo && (
          <>
            <h2
              id="dojo-map-title"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              {mapModalDojo.dojoName}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {mapModalDojo.fullAddress}
            </p>
            <p className="font-body text-body-sm text-light-secondary dark:text-dark-secondary">
              Landmark: {mapModalDojo.nearbyLandmark} · {formatTimings(mapModalDojo)}
            </p>
            <Button
              variant="primary"
              onClick={() => setMapModalDojo(null)}
              className="px-gutter-lg py-gutter-sm text-label-lg"
            >
              Close Map
            </Button>
          </>
        )}
      </Modal>
    </div>
  );
}
