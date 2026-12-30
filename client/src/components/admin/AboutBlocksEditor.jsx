import { getFieldLimit } from '../../utils/fieldLimitHelpers';
import Button from '../common/Button';
import FieldLimitCounter from './FieldLimitCounter';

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

export default function AboutBlocksEditor({ field, value, onChange, disabled = false, fieldLimits = {} }) {
  const blocks = Array.isArray(value) ? value : [];
  const prefix = field.itemPrefix || 'about-block';
  const subtitleMax = getFieldLimit(fieldLimits, 'aboutContentBlock', 'subtitle').maxLength;
  const titleMax = getFieldLimit(fieldLimits, 'aboutContentBlock', 'title').maxLength;

  function updateBlock(index, patch) {
    onChange(
      field.name,
      blocks.map((block, idx) => (idx === index ? { ...block, ...patch } : block)),
    );
  }

  function addBlock() {
    const newId = `${prefix}-${Date.now()}`;
    onChange(field.name, [...blocks, { id: newId, subtitle: '', title: 'New Content Block', body: [], points: [] }]);
  }

  function removeBlock(index) {
    onChange(
      field.name,
      blocks.filter((_, idx) => idx !== index),
    );
  }

  return (
    <div className="space-y-2 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
          {field.label} ({blocks.length})
        </span>
        {!disabled && (
          <Button type="button" variant="surface" onClick={addBlock} className="px-3 py-1 text-label-sm">
            + Add Content Block
          </Button>
        )}
      </div>

      {blocks.length === 0 ? (
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          No content blocks configured. Add one above if needed.
        </p>
      ) : (
        <div className="space-y-3">
          {blocks.map((block, index) => (
            <div
              key={block.id || `${prefix}-${index}`}
              className="p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container/40 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                  Block #{index + 1}
                </span>
                {!disabled && (
                  <div className="flex flex-wrap gap-1">
                    <Button
                      type="button"
                      variant="pill"
                      disabled={index === 0}
                      onClick={() => onChange(field.name, moveItem(blocks, index, -1))}
                      className="px-2 py-0.5 text-xs"
                    >
                      Move Up
                    </Button>
                    <Button
                      type="button"
                      variant="pill"
                      disabled={index === blocks.length - 1}
                      onClick={() => onChange(field.name, moveItem(blocks, index, 1))}
                      className="px-2 py-0.5 text-xs"
                    >
                      Move Down
                    </Button>
                    <Button
                      type="button"
                      variant="surface"
                      onClick={() => removeBlock(index)}
                      className="px-2 py-0.5 text-xs text-red-700 dark:text-red-300"
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label htmlFor={`${field.name}-${index}-subtitle`} className="font-label text-xs">
                    Subtitle / Label
                  </label>
                  <input
                    id={`${field.name}-${index}-subtitle`}
                    type="text"
                    maxLength={subtitleMax}
                    disabled={disabled}
                    value={block.subtitle || ''}
                    onChange={(e) => updateBlock(index, { subtitle: e.target.value })}
                    className={INPUT_CLASS}
                  />
                  <FieldLimitCounter value={block.subtitle} maxLength={subtitleMax} />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor={`${field.name}-${index}-title`} className="font-label text-xs">
                    Title *
                  </label>
                  <input
                    id={`${field.name}-${index}-title`}
                    type="text"
                    required
                    maxLength={titleMax}
                    disabled={disabled}
                    value={block.title || ''}
                    onChange={(e) => updateBlock(index, { title: e.target.value })}
                    className={INPUT_CLASS}
                  />
                  <FieldLimitCounter value={block.title} maxLength={titleMax} />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor={`${field.name}-${index}-body`} className="font-label text-xs">
                  Paragraphs (one paragraph per line)
                </label>
                <textarea
                  id={`${field.name}-${index}-body`}
                  rows={2}
                  disabled={disabled}
                  value={Array.isArray(block.body) ? block.body.join('\n') : ''}
                  onChange={(e) => updateBlock(index, { body: e.target.value.split('\n') })}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor={`${field.name}-${index}-points`} className="font-label text-xs">
                  Bullet Points (one point per line)
                </label>
                <textarea
                  id={`${field.name}-${index}-points`}
                  rows={2}
                  disabled={disabled}
                  value={Array.isArray(block.points) ? block.points.join('\n') : ''}
                  onChange={(e) => updateBlock(index, { points: e.target.value.split('\n') })}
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
