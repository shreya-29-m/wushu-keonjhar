import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CollectionCrudPanel from '../../components/admin/CollectionCrudPanel';
import ChangePasswordCard from '../../components/admin/ChangePasswordCard';
import MessagesPanel from '../../components/admin/MessagesPanel';
import SiteConfigPanel from '../../components/admin/SiteConfigPanel';
import { getVisibleAdminTabs } from '../../components/admin/adminSchemas';
import Button from '../../components/common/Button';
import SubpageBreadcrumb from '../../components/layout/SubpageBreadcrumb';
import { getCurrentAdmin, getStoredAdminToken, logoutAdmin } from '../../services/adminService';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredAdminToken()));
  const [error, setError] = useState('');
  const [activeTabId, setActiveTabId] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  useEffect(() => {
    const token = getStoredAdminToken();
    if (!token) {
      return undefined;
    }

    let active = true;
    getCurrentAdmin()
      .then((res) => {
        if (!active) return;
        const currentUser = res?.user || null;
        setUser(currentUser);
        const visibleTabs = getVisibleAdminTabs(currentUser);
        setActiveTabId(visibleTabs[0]?.id || '');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        logoutAdmin();
        setError(err instanceof Error ? err.message : 'Session expired.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const tabs = getVisibleAdminTabs(user);
  const currentTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  function handleLogout() {
    logoutAdmin();
    setUser(null);
    navigate('/admin/login', { replace: true });
  }

  return (
    <div>
      <SubpageBreadcrumb pageName="Admin Dashboard" icon="settings" />
      <section className="py-section bg-light-surface dark:bg-dark-surface min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin space-y-gutter-lg">
          {loading ? (
            <p
              role="status"
              className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Verifying administrator session...
            </p>
          ) : !user ? (
            <div className="max-w-md mx-auto text-center space-y-gutter-md p-gutter-xl rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low">
              <h1 className="font-display text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Administrator Sign-In Required
              </h1>
              {error && (
                <p role="alert" className="font-body text-body-sm text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}
              <Button variant="primary" onClick={() => navigate('/admin/login')} className="px-5 py-2 text-label-lg">
                Go to Admin Login
              </Button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
                <div>
                  <h1 className="font-display text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    KDWA Content Management
                  </h1>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Signed in as {user.name} ({user.role})
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="surface"
                    onClick={() => setShowPasswordForm((prev) => !prev)}
                    className="px-4 py-2 text-label-md"
                  >
                    Change Password
                  </Button>
                  <Button variant="surface" onClick={handleLogout} className="px-4 py-2 text-label-md">
                    Sign Out
                  </Button>
                </div>
              </div>

              {showPasswordForm && <ChangePasswordCard onClose={() => setShowPasswordForm(false)} />}

              <div role="tablist" aria-label="CMS Sections" className="flex flex-wrap gap-2">
                {tabs.map((tab) => (
                  <Button
                    key={tab.id}
                    role="tab"
                    aria-selected={currentTab?.id === tab.id}
                    variant={currentTab?.id === tab.id ? 'primary' : 'surface'}
                    onClick={() => setActiveTabId(tab.id)}
                    className="px-3 py-1.5 text-label-md"
                  >
                    {tab.label}
                  </Button>
                ))}
              </div>

              {currentTab?.kind === 'site-config' && <SiteConfigPanel user={user} />}
              {currentTab?.kind === 'collection' && (
                <CollectionCrudPanel key={currentTab.collection.key} collection={currentTab.collection} user={user} />
              )}
              {currentTab?.kind === 'messages' && <MessagesPanel user={user} />}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
