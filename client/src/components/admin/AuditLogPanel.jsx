import { useEffect, useState } from 'react';
import { listAuditLogs } from '../../services/adminService';
import Button from '../common/Button';

const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-2.5 py-1.5 font-body text-body-sm';

const INITIAL_FILTERS = {
  action: '',
  targetType: '',
  actor: '',
  status: '',
  fromDate: '',
  toDate: '',
  q: '',
  page: 1,
};

function formatAuditDetails(details) {
  if (!details || typeof details !== 'object') return '—';
  const entries = Object.entries(details).filter(([, val]) => val !== undefined && val !== null && val !== '');
  if (entries.length === 0) return '—';
  return entries
    .map(([key, val]) => {
      const formatted = Array.isArray(val)
        ? val.join(', ')
        : typeof val === 'object'
          ? JSON.stringify(val)
          : String(val);
      return `${key}: ${formatted}`;
    })
    .join(' · ');
}

export default function AuditLogPanel() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [applied, setApplied] = useState(INITIAL_FILTERS);
  const [data, setData] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    listAuditLogs(applied)
      .then((res) => {
        if (!active) return;
        setData({
          items: Array.isArray(res?.items) ? res.items : [],
          total: Number(res?.total || 0),
          page: Number(res?.page || 1),
          totalPages: Number(res?.totalPages || 1),
        });
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load audit logs.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applied]);

  function handleApply(e) {
    e.preventDefault();
    setLoading(true);
    setApplied({ ...filters, page: 1 });
  }

  function handleReset() {
    setLoading(true);
    setFilters(INITIAL_FILTERS);
    setApplied(INITIAL_FILTERS);
  }

  function goToPage(nextPage) {
    setLoading(true);
    setApplied((prev) => ({ ...prev, page: nextPage }));
  }

  return (
    <div className="space-y-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Audit Log ({data.total})
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Immutable security log of administrative actions and authentication events.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleApply}
        className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            aria-label="Action filter"
            placeholder="Action (e.g. role.create)"
            value={filters.action}
            onChange={(e) => setFilters((f) => ({ ...f, action: e.target.value }))}
            className={INPUT_CLASS}
          />
          <input
            type="text"
            aria-label="Target type filter"
            placeholder="Target type (e.g. user, news)"
            value={filters.targetType}
            onChange={(e) => setFilters((f) => ({ ...f, targetType: e.target.value }))}
            className={INPUT_CLASS}
          />
          <input
            type="text"
            aria-label="Actor filter"
            placeholder="Actor name or email"
            value={filters.actor}
            onChange={(e) => setFilters((f) => ({ ...f, actor: e.target.value }))}
            className={INPUT_CLASS}
          />
          <select
            aria-label="Status filter"
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
            className={INPUT_CLASS}
          >
            <option value="">All Statuses</option>
            <option value="success">Success</option>
            <option value="failure">Failure</option>
          </select>
          <input
            type="date"
            aria-label="From date"
            value={filters.fromDate}
            onChange={(e) => setFilters((f) => ({ ...f, fromDate: e.target.value }))}
            className={INPUT_CLASS}
          />
          <input
            type="date"
            aria-label="To date"
            value={filters.toDate}
            onChange={(e) => setFilters((f) => ({ ...f, toDate: e.target.value }))}
            className={INPUT_CLASS}
          />
          <input
            type="search"
            aria-label="Search audit log"
            placeholder="Search target ID or keyword..."
            value={filters.q}
            onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
            className={`${INPUT_CLASS} sm:col-span-2`}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="primary" className="px-4 py-1.5 text-label-md">
            Apply Filters
          </Button>
          <Button type="button" variant="surface" onClick={handleReset} className="px-3 py-1.5 text-label-md">
            Reset
          </Button>
        </div>
      </form>

      {error && (
        <p role="alert" className="font-body text-body-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {loading ? (
        <p className="font-body text-body-sm">Loading audit records...</p>
      ) : data.items.length === 0 ? (
        <div className="p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant text-center space-y-1">
          <p className="font-title text-title-sm">No audit records match your filters</p>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Try clearing date or action filters to view recent administrative events.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="p-2.5 font-label">Timestamp</th>
                <th className="p-2.5 font-label">Action</th>
                <th className="p-2.5 font-label">Actor</th>
                <th className="p-2.5 font-label">Target</th>
                <th className="p-2.5 font-label">Status</th>
                <th className="p-2.5 font-label">Details</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item) => (
                <tr key={item.id} className="border-b border-light-outline-variant/40 last:border-0">
                  <td className="p-2.5 whitespace-nowrap">
                    {item.timestamp ? new Date(item.timestamp).toLocaleString() : '—'}
                  </td>
                  <td className="p-2.5 font-medium">{item.action}</td>
                  <td className="p-2.5">{item.actorName || item.actorEmail || item.actorId || 'System'}</td>
                  <td className="p-2.5">
                    {item.targetType}
                    {item.targetId ? `: ${item.targetId}` : ''}
                  </td>
                  <td className="p-2.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[11px] font-label ${
                        item.status === 'failure'
                          ? 'bg-red-500/15 text-red-700 dark:text-red-300'
                          : 'bg-light-primary/15 text-light-primary dark:bg-dark-primary/20 dark:text-dark-primary'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="p-2.5 max-w-xs truncate" title={JSON.stringify(item.details || {})}>
                    {formatAuditDetails(item.details)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data.totalPages > 1 && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <span>
            Page {data.page} of {data.totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="surface"
              disabled={data.page <= 1}
              onClick={() => goToPage(data.page - 1)}
              className="px-3 py-1 text-label-sm"
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="surface"
              disabled={data.page >= data.totalPages}
              onClick={() => goToPage(data.page + 1)}
              className="px-3 py-1 text-label-sm"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
