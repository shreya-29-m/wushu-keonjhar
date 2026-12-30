import { getFieldLimit } from '../../utils/fieldLimitHelpers';
import Button from '../common/Button';
import FieldLimitCounter from './FieldLimitCounter';

const PROTECTED_DOJO_TOPIC_VALUE = 'get-dojo-featured';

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

export default function InquiryTopicsEditor({ field, value, onChange, disabled = false, fieldLimits = {} }) {
  const topics = Array.isArray(value) ? value : [];
  const labelMax = getFieldLimit(fieldLimits, 'inquiryTopics', 'label').maxLength;

  function updateTopic(index, patch) {
    onChange(
      field.name,
      topics.map((topic, idx) => (idx === index ? { ...topic, ...patch } : topic)),
    );
  }

  function addTopic() {
    const suffix = Date.now().toString(36).slice(-4);
    onChange(field.name, [...topics, { id: `topic-${suffix}`, value: `topic-${suffix}`, label: 'New Inquiry Topic' }]);
  }

  function removeTopic(index) {
    const target = topics[index];
    if (target?.value === PROTECTED_DOJO_TOPIC_VALUE) return;
    onChange(
      field.name,
      topics.filter((_, idx) => idx !== index),
    );
  }

  return (
    <div className="space-y-2 pt-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
          {field.label} ({topics.length})
        </span>
        {!disabled && (
          <Button type="button" variant="surface" onClick={addTopic} className="px-3 py-1 text-label-sm">
            + Add Topic
          </Button>
        )}
      </div>

      <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
        The <code className="font-mono">get-dojo-featured</code> topic triggers the Get Your Dojo Featured form and is
        protected from deletion. You can customize its display label.
      </p>

      <div className="space-y-2">
        {topics.map((topic, index) => {
          const isProtected = topic.value === PROTECTED_DOJO_TOPIC_VALUE;
          return (
            <div
              key={topic.id || `${topic.value}-${index}`}
              className="p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container/40 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                  {isProtected ? 'Protected Dojo Form Trigger' : `Topic #${index + 1}`}
                </span>
                {!disabled && (
                  <div className="flex flex-wrap gap-1">
                    <Button
                      type="button"
                      variant="pill"
                      disabled={index === 0}
                      onClick={() => onChange(field.name, moveItem(topics, index, -1))}
                      className="px-2 py-0.5 text-xs"
                    >
                      Move Up
                    </Button>
                    <Button
                      type="button"
                      variant="pill"
                      disabled={index === topics.length - 1}
                      onClick={() => onChange(field.name, moveItem(topics, index, 1))}
                      className="px-2 py-0.5 text-xs"
                    >
                      Move Down
                    </Button>
                    {!isProtected && (
                      <Button
                        type="button"
                        variant="surface"
                        onClick={() => removeTopic(index)}
                        className="px-2 py-0.5 text-xs text-red-700 dark:text-red-300"
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label htmlFor={`topic-${index}-label`} className="font-label text-xs">
                    Display Label *
                  </label>
                  <input
                    id={`topic-${index}-label`}
                    type="text"
                    required
                    maxLength={labelMax}
                    disabled={disabled}
                    value={topic.label || ''}
                    onChange={(e) => updateTopic(index, { label: e.target.value })}
                    className={INPUT_CLASS}
                  />
                  <FieldLimitCounter value={topic.label} maxLength={labelMax} />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor={`topic-${index}-value`} className="font-label text-xs">
                    System Key / Slug *
                  </label>
                  <input
                    id={`topic-${index}-value`}
                    type="text"
                    required
                    disabled={disabled || isProtected}
                    value={topic.value || ''}
                    onChange={(e) => updateTopic(index, { value: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
