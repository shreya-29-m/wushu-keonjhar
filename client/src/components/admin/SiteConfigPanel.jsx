import { useEffect, useState } from 'react';
import { clearFormDraft, readFormDraft, writeFormDraft } from '../../hooks/useFormDraft';
import { getAdminSiteConfig, updateAdminSiteConfigSection } from '../../services/adminService';
import { notifyBrandingUpdated } from '../../services/siteConfigService';
import Button from '../common/Button';
import { useToast } from '../../hooks/useToast';
import AdminFieldInput from './AdminFieldInput';
import { SITE_CONFIG_SECTIONS, canAccessSiteConfigSection } from './adminSchemas';
import { siteConfigFormToPayload, siteConfigSectionToForm } from './siteConfigSchemas';

export default function SiteConfigPanel({ user, sectionKeys = null, heading = '', subtitle = '', fieldLimits = {} }) {
  const toast = useToast();
  const sectionFilterKey = Array.isArray(sectionKeys) ? sectionKeys.join(',') : '';
  const allowedKeys = sectionFilterKey ? new Set(sectionFilterKey.split(',')) : null;
  const availableSections = SITE_CONFIG_SECTIONS.filter(
    (sec) => (!allowedKeys || allowedKeys.has(sec.key)) && canAccessSiteConfigSection(user, sec, 'view'),
  );
  if (sectionFilterKey) {
    const order = new Map(sectionFilterKey.split(',').map((key, idx) => [key, idx]));
    availableSections.sort((a, b) => (order.get(a.key) ?? 99) - (order.get(b.key) ?? 99));
  }
  const firstAvailableKey = availableSections[0]?.key || '';
  const [selectedKey, setSelectedKey] = useState(firstAvailableKey);
  const [config, setConfig] = useState(null);
  const [draft, setDraft] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    let active = true;
    const keyList = sectionFilterKey ? sectionFilterKey.split(',') : null;
    const initialSections = SITE_CONFIG_SECTIONS.filter(
      (sec) => (!keyList || keyList.includes(sec.key)) && canAccessSiteConfigSection(user, sec, 'view'),
    );
    if (keyList) {
      const order = new Map(keyList.map((key, idx) => [key, idx]));
      initialSections.sort((a, b) => (order.get(a.key) ?? 99) - (order.get(b.key) ?? 99));
    }
    const firstKey = initialSections[0]?.key || '';
    if (!firstKey) return undefined;
    getAdminSiteConfig()
      .then((data) => {
        if (!active) return;
        setConfig(data);
        setSelectedKey((prev) => prev || firstKey);
        const savedDraft = readFormDraft({ userId: user?.id, scopeKey: `site-config:${firstKey}` });
        setDraft(savedDraft || siteConfigSectionToForm(firstKey, data?.[firstKey] || {}));
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load website settings.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, sectionFilterKey]);

  const currentSection = availableSections.find((sec) => sec.key === selectedKey) || availableSections[0];
  const canEdit = currentSection ? canAccessSiteConfigSection(user, currentSection, 'edit') : false;

  function selectSection(key) {
    setSelectedKey(key);
    const savedDraft = readFormDraft({ userId: user?.id, scopeKey: `site-config:${key}` });
    setDraft(savedDraft || siteConfigSectionToForm(key, config?.[key] || {}));
    setStatus('');
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!currentSection) return;
    setError('');
    setStatus('');
    try {
      const payload = siteConfigFormToPayload(currentSection.key, draft, config?.[currentSection.key] || {});
      const updated = await updateAdminSiteConfigSection(currentSection.key, payload);
      clearFormDraft({ userId: user?.id, scopeKey: `site-config:${currentSection.key}` });
      setConfig(updated);
      setDraft(siteConfigSectionToForm(currentSection.key, updated?.[currentSection.key] || {}));
      if (currentSection.key === 'branding') {
        notifyBrandingUpdated();
      }
      const msg = `${currentSection.label} updated.`;
      setStatus(msg);
      toast.success(msg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update section.';
      setError(msg);
      toast.error(msg);
    }
  }

  if (!currentSection) {
    return <p className="font-body text-body-sm">No website settings assigned to your role.</p>;
  }

  if (loading) {
    return <p className="font-body text-body-sm">Loading website settings...</p>;
  }

  return (
    <div className="space-y-gutter-md">
      {(heading || subtitle) && (
        <div>
          {heading && (
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">{heading}</h2>
          )}
          {subtitle && (
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {subtitle}
            </p>
          )}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-start">
        <div className="md:col-span-4 space-y-2">
          <label htmlFor="admin-settings-select" className="block md:hidden font-label text-label-sm">
            Settings Area
          </label>
          <select
            id="admin-settings-select"
            value={currentSection.key}
            onChange={(e) => selectSection(e.target.value)}
            className="w-full md:hidden rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 font-body text-body-sm"
          >
            {availableSections.map((sec) => (
              <option key={sec.key} value={sec.key}>
                {sec.label}
              </option>
            ))}
          </select>

          <nav
            aria-label="Website settings sections"
            className="hidden md:flex flex-col gap-1 p-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low"
          >
            {availableSections.map((sec) => {
              const active = sec.key === currentSection.key;
              return (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => selectSection(sec.key)}
                  className={`w-full text-left px-3 py-2 rounded font-label text-label-md transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                      : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-variant/60 dark:hover:bg-dark-surface-variant/40'
                  }`}
                >
                  {sec.label}
                </button>
              );
            })}
          </nav>
        </div>

        <form
          onSubmit={handleSave}
          className="md:col-span-8 p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-gutter-sm"
        >
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            {currentSection.label}
          </h2>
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
          {currentSection.fields.map((field) => (
            <AdminFieldInput
              key={field.name}
              field={field}
              value={draft?.[field.name]}
              disabled={!canEdit}
              fieldLimits={fieldLimits}
              limitScope={currentSection.key}
              onChange={(name, value) =>
                setDraft((prev) => {
                  const next = { ...prev, [name]: value };
                  writeFormDraft({ userId: user?.id, scopeKey: `site-config:${currentSection.key}`, data: next });
                  return next;
                })
              }
            />
          ))}
          {canEdit && (
            <Button type="submit" variant="primary" className="px-4 py-2 text-label-md">
              Save Section
            </Button>
          )}
        </form>
      </div>
    </div>
  );
}
