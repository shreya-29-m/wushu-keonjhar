import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import { IMAGES } from '../data/mediaUrls';

const DOJO_LIST = [
  {
    key: 'keonjhar',
    name: 'Kalinga Nagar Dojo',
    city: 'Keonjhar Town',
    timings: '06:00–08:00 & 17:00–19:30',
    coach: 'Debashis Mohanty · Taolu & Weapons',
    address: 'Keonjhar Indoor Stadium, Mining Road, Keonjhar 758001',
    landmark: 'Opposite District Sports Office',
    pinLabel: 'Mining Road · Keonjhar',
    image: IMAGES.dojoInterior,
  },
  {
    key: 'barbil',
    name: 'Barbil Sports Dojo',
    city: 'Barbil',
    timings: '05:30–07:30 & 16:30–19:00',
    coach: 'Rajeshwar Munda · Sanda & Conditioning',
    address: 'Barbil Sports Complex, Mining Area, Barbil 758035',
    landmark: 'Near Barbil Stadium Gate',
    pinLabel: 'Barbil Complex',
    image: IMAGES.barbil,
  },
  {
    key: 'anandapur',
    name: 'Anandapur Hall',
    city: 'Anandapur',
    timings: '06:00–08:00 & 17:00–18:30',
    coach: 'Susmita Panda · Taijiquan & Youth',
    address: 'Anandapur Municipal Indoor Hall, Anandapur 758021',
    landmark: 'Near Baitarani Bridge',
    pinLabel: 'Anandapur Hall',
    image: IMAGES.weapons,
  },
];

export default function DojosPage() {
  const [selected, setSelected] = useState('all');
  const [mapModalDojo, setMapModalDojo] = useState(null);

  const visibleDojos = useMemo(
    () => (selected === 'all' ? DOJO_LIST : DOJO_LIST.filter((d) => d.key === selected)),
    [selected],
  );

  useEffect(() => {
    if (!mapModalDojo) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') setMapModalDojo(null);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mapModalDojo]);

  return (
    <div className="bg-wushu-dojos min-h-[70vh]">
      <SubpageBreadcrumb pageName="Dojos" icon="location_on" subtitle="Affiliated Training Centers" />

      <section className="py-section">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
          {/* Dropdown Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md mb-gutter-xl">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Affiliated Dojos &amp; Training Centers
            </h1>
            <div className="flex items-center gap-gutter-sm">
              <label
                htmlFor="dojo-page-filter"
                className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Select Dojo Center:
              </label>
              <select
                id="dojo-page-filter"
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs font-body text-body-md"
              >
                <option value="all">All Affiliated Dojos</option>
                {DOJO_LIST.map((d) => (
                  <option key={d.key} value={d.key}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Dojos Grid */}
          <div
            className={
              visibleDojos.length === 1
                ? 'max-w-2xl mx-auto grid grid-cols-1 gap-gutter-lg'
                : 'grid grid-cols-1 md:grid-cols-3 gap-gutter-lg'
            }
          >
            {visibleDojos.map((dojo) => (
              <article
                key={dojo.key}
                className="flex flex-col rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-left"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
                  <img src={dojo.image} alt={dojo.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-gutter-lg flex flex-col gap-gutter-sm flex-1">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                    {dojo.city}
                  </span>
                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {dojo.name}
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {dojo.coach}
                  </p>
                  <p className="font-body text-body-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                    {dojo.timings}
                  </p>

                  {/* Embedded SVG Mini-Map */}
                  <div className="relative w-full h-24 rounded overflow-hidden bg-light-surface-variant/60 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant mt-auto">
                    <svg viewBox="0 0 280 96" className="w-full h-full" aria-hidden="true">
                      <path
                        d="M10 30 H270 M10 70 H270 M85 8 V88 M195 8 V88"
                        className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
                        strokeWidth="2"
                      />
                      <circle cx="140" cy="48" r="10" className="fill-light-primary/20 dark:fill-dark-primary/25" />
                      <circle cx="140" cy="48" r="4.5" className="fill-light-primary dark:fill-dark-primary" />
                    </svg>
                    <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-sm border border-light-outline-variant/60 whitespace-nowrap">
                      {dojo.pinLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-gutter-sm pt-gutter-xs">
                    <button
                      type="button"
                      onClick={() => setMapModalDojo(dojo)}
                      className="btn-3d-surface flex-1 inline-flex items-center justify-center gap-1 px-gutter-sm py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary font-label text-label-md"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        map
                      </span>
                      <span>View Map</span>
                    </button>
                    <Link
                      to="/#contact"
                      className="btn-3d-surface flex-1 inline-flex items-center justify-center px-gutter-sm py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md"
                    >
                      Contact Dojo
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Dojo Map Modal */}
      {mapModalDojo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dojo-map-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMapModalDojo(null);
          }}
          className="fixed inset-0 z-50 bg-pine-overlay/90 flex items-center justify-center p-gutter-lg"
        >
          <div className="max-w-lg w-full rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
            <h2 id="dojo-map-title" className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {mapModalDojo.name}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {mapModalDojo.address}
            </p>
            <p className="font-body text-body-sm text-light-secondary dark:text-dark-secondary">
              Landmark: {mapModalDojo.landmark} · {mapModalDojo.timings}
            </p>
            <button
              type="button"
              onClick={() => setMapModalDojo(null)}
              className="btn-3d-primary px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
            >
              Close Map
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
