const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-2 font-body text-body-sm';

export default function AdminFieldInput({ field, value, onChange, disabled = false }) {
  const id = `admin-field-${field.name}`;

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
      ) : field.type === 'textarea' ? (
        <textarea
          id={id}
          rows={3}
          value={value ?? ''}
          required={field.required}
          disabled={disabled}
          onChange={(e) => onChange(field.name, e.target.value)}
          className={INPUT_CLASS}
        />
      ) : (
        <input
          id={id}
          type={field.type || 'text'}
          value={value ?? ''}
          required={field.required}
          disabled={disabled}
          onChange={(e) => onChange(field.name, e.target.value)}
          className={INPUT_CLASS}
        />
      )}
    </div>
  );
}
