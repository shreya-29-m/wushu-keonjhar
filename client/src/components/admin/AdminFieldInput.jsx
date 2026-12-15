import AboutBlocksEditor from './AboutBlocksEditor';
import AffiliatedLinksEditor from './AffiliatedLinksEditor';
import CloudinaryImageUpload from './CloudinaryImageUpload';
import InquiryTopicsEditor from './InquiryTopicsEditor';

const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-2 font-body text-body-sm';

export default function AdminFieldInput({ field, value, onChange, disabled = false }) {
  const id = `admin-field-${field.name}`;

  if (field.type === 'aboutBlocks') {
    return <AboutBlocksEditor field={field} value={value} onChange={onChange} disabled={disabled} />;
  }

  if (field.type === 'affiliatedLinks') {
    return <AffiliatedLinksEditor field={field} value={value} onChange={onChange} disabled={disabled} />;
  }

  if (field.type === 'inquiryTopics') {
    return <InquiryTopicsEditor field={field} value={value} onChange={onChange} disabled={disabled} />;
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
    const toggle = (opt) => {
      const next = selected.includes(opt) ? selected.filter((v) => v !== opt) : [...selected, opt];
      onChange(field.name, next);
    };
    return (
      <div className="flex flex-col gap-1">
        <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
          {field.label}
          {field.required ? ' *' : ''}
        </span>
        <div className="flex flex-wrap gap-3 p-2 rounded border border-light-outline-variant/70">
          {field.options.map((opt) => (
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
        </div>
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
        <select
          id={id}
          value={value ?? ''}
          required={field.required}
          disabled={disabled}
          onChange={(e) => onChange(field.name, e.target.value)}
          className={INPUT_CLASS}
        >
          {field.options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : field.type === 'textarea' || field.type === 'lines' ? (
        <textarea
          id={id}
          rows={3}
          value={Array.isArray(value) ? value.join('\n') : (value ?? '')}
          required={field.required}
          disabled={disabled}
          onChange={(e) => onChange(field.name, field.type === 'lines' ? e.target.value.split('\n') : e.target.value)}
          className={INPUT_CLASS}
        />
      ) : (
        <>
          <input
            id={id}
            type={field.type || 'text'}
            list={Array.isArray(field.suggestions) && field.suggestions.length > 0 ? `${id}-suggestions` : undefined}
            placeholder={field.placeholder || undefined}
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
