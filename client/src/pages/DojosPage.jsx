import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DojoCard from '../components/cards/DojoCard';
import EmptyState from '../components/common/EmptyState';
import DojoDetailsModal from '../components/dojos/DojoDetailsModal';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import useAsyncData from '../hooks/useAsyncData';
import { getDojos } from '../services/dojoService';

export default function DojosPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const dojoParam = searchParams.get('dojo') || '';
  const [selected, setSelected] = useState('all');

  const loadDojos = useCallback(() => getDojos({ onlyDojosPage: true }), []);
  const { data: dojos, loading, error, retry } = useAsyncData(loadDojos, []);

  const mapModalDojo = useMemo(() => {
    if (!dojoParam) return null;
    return dojos.find((d) => d.id === dojoParam || d.key === dojoParam) || null;
  }, [dojos, dojoParam]);

  function handleOpenDojoModal(dojo) {
    const next = new URLSearchParams(searchParams);
    next.set('dojo', dojo.id);
    setSearchParams(next, { replace: true });
  }

  function handleCloseDojoModal() {
    if (searchParams.has('dojo')) {
      const next = new URLSearchParams(searchParams);
      next.delete('dojo');
      setSearchParams(next, { replace: true });
    }
  }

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
              description="Please check your connection and try again."
              resetLabel="Retry"
              onReset={retry}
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
                <DojoCard key={dojo.id} dojo={dojo} variant="full" onViewMap={handleOpenDojoModal} />
              ))}
            </div>
          )}
        </div>
      </section>

      <DojoDetailsModal dojo={mapModalDojo} onClose={handleCloseDojoModal} />
    </div>
  );
}
