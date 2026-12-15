import Button from '../common/Button';

const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-2 font-body text-body-sm';

function moveItem(items, index, delta) {
  const target = index + delta;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  return next;
}

export default function AffiliatedLinksEditor({ field, value, onChange, disabled = false }) {
  const links = Array.isArray(value) ? value : [];

  function updateLink(index, patch) {
    onChange(
      field.name,
      links.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    );
  }

  function addLink() {
    onChange(field.name, [...links, { id: `aff-${Date.now()}`, name: 'New Organization', role: '', url: 'https://' }]);
  }

  function removeLink(index) {
    onChange(
      field.name,
      links.filter((_, idx) => idx !== index),
    );
  }

  return (
    <div className="space-y-2 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
          {field.label} ({links.length})
        </span>
        {!disabled && (
          <Button type="button" variant="surface" onClick={addLink} className="px-3 py-1 text-label-sm">
            + Add Organization
          </Button>
        )}
      </div>

      {links.length === 0 ? (
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          No affiliated organizations listed.
        </p>
      ) : (
        <div className="space-y-2">
          {links.map((org, index) => (
            <div
              key={org.id || `aff-${index}`}
              className="p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container/40 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                  Organization #{index + 1}
                </span>
                {!disabled && (
                  <div className="flex flex-wrap gap-1">
                    <Button
                      type="button"
                      variant="pill"
                      disabled={index === 0}
                      onClick={() => onChange(field.name, moveItem(links, index, -1))}
                      className="px-2 py-0.5 text-xs"
                    >
                      Move Up
                    </Button>
                    <Button
                      type="button"
                      variant="pill"
                      disabled={index === links.length - 1}
                      onClick={() => onChange(field.name, moveItem(links, index, 1))}
                      className="px-2 py-0.5 text-xs"
                    >
                      Move Down
                    </Button>
                    <Button
                      type="button"
                      variant="surface"
                      onClick={() => removeLink(index)}
                      className="px-2 py-0.5 text-xs text-red-700 dark:text-red-300"
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label htmlFor={`aff-${index}-name`} className="font-label text-xs">
                    Organization Name *
                  </label>
                  <input
                    id={`aff-${index}-name`}
                    type="text"
                    required
                    maxLength={140}
                    disabled={disabled}
                    value={org.name || ''}
                    onChange={(e) => updateLink(index, { name: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor={`aff-${index}-role`} className="font-label text-xs">
                    Role / Description
                  </label>
                  <input
                    id={`aff-${index}-role`}
                    type="text"
                    maxLength={180}
                    disabled={disabled}
                    value={org.role || ''}
                    onChange={(e) => updateLink(index, { role: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor={`aff-${index}-url`} className="font-label text-xs">
                  Official Website URL *
                </label>
                <input
                  id={`aff-${index}-url`}
                  type="url"
                  required
                  maxLength={400}
                  disabled={disabled}
                  value={org.url || ''}
                  onChange={(e) => updateLink(index, { url: e.target.value })}
                  placeholder="https://example.org/"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
