const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-2 font-body text-body-sm';

export default function AdminFieldInput({ field, value, onChange, disabled = false }) {
  const id = `admin-field-${field.name}`;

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
        <input
          id={id}
          type={field.type || 'text'}
          value={value ?? ''}
          required={field.required}
          disabled={disabled}
          onChange={(e) => onChange(field.name, field.type === 'number' ? Number(e.target.value || 0) : e.target.value)}
          className={INPUT_CLASS}
        />
      )}
    </div>
  );
}
