import { useState } from 'react';
import { getFieldLimit } from '../../utils/fieldLimitHelpers';
import AboutBlocksEditor from './AboutBlocksEditor';
import AffiliatedLinksEditor from './AffiliatedLinksEditor';
import CloudinaryImageUpload from './CloudinaryImageUpload';
import FieldLimitCounter from './FieldLimitCounter';
import InquiryTopicsEditor from './InquiryTopicsEditor';

const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-2 font-body text-body-sm';
const CUSTOM_OPTION_VALUE = '__custom__';

export default function AdminFieldInput({
  field,
  value,
  onChange,
  disabled = false,
  extraOptions = [],
  fieldLimits = {},
  limitScope = '',
}) {
  const limit = getFieldLimit(fieldLimits, limitScope, field.name);
  const id = `admin-field-${field.name}`;
  const [addingCustom, setAddingCustom] = useState(false);
  const [customDraft, setCustomDraft] = useState('');
  const [addedOptions, setAddedOptions] = useState([]);

  const resolvedSelectOptions =
    field.type === 'select'
      ? Array.from(
          new Set(
            [
              ...(field.options || []),
              ...(extraOptions || []),
              ...addedOptions,
              ...(value && value !== CUSTOM_OPTION_VALUE ? [value] : []),
            ]
              .map((opt) => String(opt || '').trim())
              .filter(Boolean),
          ),
        )
      : [];

  function handleCommitCustomOption() {
    const trimmed = customDraft.trim();
    if (!trimmed) return;
    setAddedOptions((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    onChange(field.name, trimmed);
    setCustomDraft('');
    setAddingCustom(false);
  }

  if (field.type === 'aboutBlocks') {
    return (
      <AboutBlocksEditor
        field={field}
        value={value}
        onChange={onChange}
        disabled={disabled}
        fieldLimits={fieldLimits}
      />
    );
  }

  if (field.type === 'affiliatedLinks') {
    return (
      <AffiliatedLinksEditor
        field={field}
        value={value}
        onChange={onChange}
        disabled={disabled}
        fieldLimits={fieldLimits}
      />
    );
  }

  if (field.type === 'inquiryTopics') {
    return (
      <InquiryTopicsEditor
        field={field}
        value={value}
        onChange={onChange}
        disabled={disabled}
        fieldLimits={fieldLimits}
      />
    );
  }

  if (field.type === 'memberSelect') {
    const members = Array.isArray(extraOptions) ? extraOptions : [];
    return (
      <div className="flex flex-col gap-1">
        <label htmlFor={id} className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
          {field.label}
          {field.required ? ' *' : ''}
        </label>
        <select
          id={id}
          value={value ?? ''}
          required={field.required}
          disabled={disabled}
          onChange={(e) => onChange(field.name, e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="">Select Head Coach from Members...</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.fullName} ({m.roleCategory || m.id})
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (field.type === 'albumSelect') {
    const parentAlbums = Array.isArray(extraOptions) ? extraOptions : [];
    return (
      <div className="flex flex-col gap-1">
        <label htmlFor={id} className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
          {field.label}
          {field.required ? ' *' : ''}
        </label>
        <select
          id={id}
          value={value ?? ''}
          required={field.required}
          disabled={disabled}
          onChange={(e) => onChange(field.name, e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="">None (Top-level Parent Album)</option>
          {parentAlbums.map((album) => (
            <option key={album.id} value={album.id}>
              {album.albumName}
            </option>
          ))}
        </select>
        {disabled && field.disabledReason && (
          <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {field.disabledReason}
          </p>
        )}
      </div>
    );
  }

  if (field.type === 'checkbox') {
    return (
      <label
        htmlFor={id}
        className="flex items-center gap-2 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface pt-1"
      >
        <input
          id={id}
          type="checkbox"
          checked={Boolean(value)}
          disabled={disabled}
          onChange={(e) => onChange(field.name, e.target.checked)}
          className="rounded border-light-outline-variant dark:border-dark-outline-variant"
        />
        <span>{field.label}</span>
      </label>
    );
  }

  if (field.type === 'checkboxGroup') {
    const selected = Array.isArray(value) ? value : [];
    const resolvedGroupOptions = Array.from(
      new Set(
        [...(field.options || []), ...(extraOptions || []), ...addedOptions, ...selected]
          .map((opt) => String(opt || '').trim())
          .filter(Boolean),
      ),
    );
    const toggle = (opt) => {
      const next = selected.includes(opt) ? selected.filter((v) => v !== opt) : [...selected, opt];
      onChange(field.name, next);
    };
    const handleAddGroupOption = () => {
      const trimmed = customDraft.trim();
      if (!trimmed) return;
      setAddedOptions((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
      if (!selected.includes(trimmed)) {
        onChange(field.name, [...selected, trimmed]);
      }
      setCustomDraft('');
      setAddingCustom(false);
    };
    return (
      <div className="flex flex-col gap-1.5">
        <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
          {field.label}
          {field.required ? ' *' : ''}
        </span>
        <div className="flex flex-wrap gap-3 p-2 rounded border border-light-outline-variant/70">
          {resolvedGroupOptions.map((opt) => (
            <label key={opt} className="flex items-center gap-1.5 font-body text-body-sm cursor-pointer">
              <input
                type="checkbox"
                checked={selected.includes(opt)}
                disabled={disabled}
                onChange={() => toggle(opt)}
              />
              <span>{opt}</span>
            </label>
          ))}
          {field.allowCustomOption && (
            <label className="flex items-center gap-1.5 font-body text-body-sm cursor-pointer">
              <input
                type="checkbox"
                checked={addingCustom}
                disabled={disabled}
                onChange={(e) => {
                  setAddingCustom(e.target.checked);
                  if (!e.target.checked) setCustomDraft('');
                }}
              />
              <span>Others</span>
            </label>
          )}
        </div>
        {field.allowCustomOption && addingCustom && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              aria-label={`Other ${field.label}`}
              placeholder={`Enter other ${field.label.toLowerCase()}...`}
              value={customDraft}
              disabled={disabled}
              onChange={(e) => setCustomDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddGroupOption();
                }
              }}
              className={`${INPUT_CLASS} flex-1 min-w-[160px]`}
            />
            <button
              type="button"
              disabled={disabled || !customDraft.trim()}
              onClick={handleAddGroupOption}
              className="px-3 py-2 rounded font-label text-label-sm bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary disabled:opacity-50"
            >
              Add
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
        {field.label}
        {field.required ? ' *' : ''}
      </label>

      {field.type === 'select' ? (
        <div className="space-y-2">
          <select
            id={id}
            value={addingCustom ? CUSTOM_OPTION_VALUE : (value ?? '')}
            required={field.required && !addingCustom}
            disabled={disabled}
            onChange={(e) => {
              const selected = e.target.value;
              if (selected === CUSTOM_OPTION_VALUE) {
                setAddingCustom(true);
                return;
              }
              setAddingCustom(false);
              onChange(field.name, selected);
            }}
            className={INPUT_CLASS}
          >
            {resolvedSelectOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
            {field.allowCustomOption && <option value={CUSTOM_OPTION_VALUE}>Other (Add new...)</option>}
          </select>
          {field.allowCustomOption && addingCustom && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                aria-label={`New ${field.label}`}
                placeholder={`Enter new ${field.label.toLowerCase()}...`}
                value={customDraft}
                disabled={disabled}
                onChange={(e) => setCustomDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCommitCustomOption();
                  }
                }}
                className={`${INPUT_CLASS} flex-1 min-w-[160px]`}
              />
              <button
                type="button"
                disabled={disabled || !customDraft.trim()}
                onClick={handleCommitCustomOption}
                className="px-3 py-2 rounded font-label text-label-sm bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary disabled:opacity-50"
              >
                Add
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  setAddingCustom(false);
                  setCustomDraft('');
                }}
                className="px-2.5 py-2 rounded font-label text-label-sm border border-light-outline-variant dark:border-dark-outline-variant"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      ) : field.type === 'textarea' || field.type === 'lines' ? (
        <>
          <textarea
            id={id}
            rows={3}
            maxLength={field.type === 'textarea' ? limit.maxLength : undefined}
            value={Array.isArray(value) ? value.join('\n') : (value ?? '')}
            required={field.required}
            disabled={disabled}
            onChange={(e) => onChange(field.name, field.type === 'lines' ? e.target.value.split('\n') : e.target.value)}
            className={INPUT_CLASS}
          />
          {field.type === 'textarea' && <FieldLimitCounter value={value} maxLength={limit.maxLength} />}
        </>
      ) : (
        <>
          <input
            id={id}
            type={field.type || 'text'}
            list={Array.isArray(field.suggestions) && field.suggestions.length > 0 ? `${id}-suggestions` : undefined}
            placeholder={field.placeholder || undefined}
            maxLength={field.type === 'number' || field.type === 'date' ? undefined : limit.maxLength}
            min={field.type === 'number' ? limit.min : undefined}
            max={field.type === 'number' ? limit.max : undefined}
            value={value ?? ''}
            required={field.required}
            disabled={disabled}
            onChange={(e) => {
              if (field.type === 'number') {
                const raw = e.target.value;
                onChange(field.name, raw === '' ? '' : Number(raw));
              } else {
                onChange(field.name, e.target.value);
              }
            }}
            className={INPUT_CLASS}
          />
          {field.type !== 'number' && field.type !== 'date' && (
            <FieldLimitCounter value={value} maxLength={limit.maxLength} />
          )}
          {Array.isArray(field.suggestions) && field.suggestions.length > 0 && (
            <datalist id={`${id}-suggestions`}>
              {field.suggestions.map((opt) => (
                <option key={opt} value={opt} />
              ))}
            </datalist>
          )}
          {field.allowUpload && !disabled && (
            <CloudinaryImageUpload
              purpose={field.uploadPurpose || 'content'}
              label="Upload via Cloudinary"
              onUploaded={(res) => onChange(field.name, res.mediaUrl)}
            />
          )}
        </>
      )}
    </div>
  );
}
