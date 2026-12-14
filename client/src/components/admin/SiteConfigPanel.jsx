import { useEffect, useState } from 'react';
import { getAdminSiteConfig, updateAdminSiteConfigSection } from '../../services/adminService';
import Button from '../common/Button';
import AdminFieldInput from './AdminFieldInput';
import { SITE_CONFIG_SECTIONS, hasPermission } from './adminSchemas';

export default function SiteConfigPanel({ user }) {
  const availableSections = SITE_CONFIG_SECTIONS.filter((sec) => hasPermission(user, sec.viewPerm));
  const [selectedKey, setSelectedKey] = useState(availableSections[0]?.key || 'branding');
  const [config, setConfig] = useState(null);
  const [draft, setDraft] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    let active = true;
    getAdminSiteConfig()
      .then((data) => {
        if (!active) return;
        setConfig(data);
        setDraft(data?.[selectedKey] || {});
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load site configuration.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedKey]);

  const currentSection = availableSections.find((sec) => sec.key === selectedKey) || availableSections[0];
  const canEdit = currentSection ? hasPermission(user, currentSection.editPerm) : false;

  async function handleSave(e) {
    e.preventDefault();
    if (!currentSection) return;
    setError('');
    setStatus('');
    try {
      const updated = await updateAdminSiteConfigSection(currentSection.key, draft);
      setConfig(updated);
      setStatus(`${currentSection.label} updated.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update section.');
    }
  }

  if (loading) {
    return <p className="font-body text-body-sm">Loading site configuration...</p>;
  }

  if (!currentSection) {
    return <p className="font-body text-body-sm">No site configuration blocks assigned to your role.</p>;
  }

  return (
    <div className="space-y-gutter-md">
      <div className="flex flex-wrap gap-2">
        {availableSections.map((sec) => (
          <Button
            key={sec.key}
            variant={sec.key === currentSection.key ? 'primary' : 'surface'}
            onClick={() => {
              setSelectedKey(sec.key);
              setDraft(config?.[sec.key] || {});
              setStatus('');
            }}
            className="px-3 py-1.5 text-label-sm"
          >
            {sec.label}
          </Button>
        ))}
      </div>

      {error && (
        <p role="alert" className="font-body text-body-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      {status && (
        <p role="status" className="font-body text-body-sm text-light-primary dark:text-dark-primary">
          {status}
        </p>
      )}

      <form
        onSubmit={handleSave}
        className="max-w-2xl p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-gutter-sm"
      >
        <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
          {currentSection.label}
        </h2>
        {currentSection.fields.map((field) => (
          <AdminFieldInput
            key={field.name}
            field={field}
            value={draft?.[field.name]}
            disabled={!canEdit}
            onChange={(name, value) => setDraft((prev) => ({ ...prev, [name]: value }))}
          />
        ))}
        {canEdit && (
          <Button type="submit" variant="primary" className="px-4 py-2 text-label-md">
            Save Section
          </Button>
        )}
      </form>
    </div>
  );
}
