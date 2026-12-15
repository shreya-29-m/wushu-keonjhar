import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CollectionCrudPanel from '../../components/admin/CollectionCrudPanel';
import ChangePasswordCard from '../../components/admin/ChangePasswordCard';
import DojoRequestsPanel from '../../components/admin/DojoRequestsPanel';
import GalleryMediaPanel from '../../components/admin/GalleryMediaPanel';
import MessagesPanel from '../../components/admin/MessagesPanel';
import RolesPanel from '../../components/admin/RolesPanel';
import SiteConfigPanel from '../../components/admin/SiteConfigPanel';
import UsersPanel from '../../components/admin/UsersPanel';
import { ADMIN_TAB_GROUPS, getVisibleAdminTabs } from '../../components/admin/adminSchemas';
import Button from '../../components/common/Button';
import { getCurrentAdmin, getStoredAdminToken, logoutAdmin } from '../../services/adminService';

const ABOUT_PAGE_SECTION_KEYS = ['aboutAssociation', 'aboutWushu'];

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
    <section className="py-gutter-xl bg-light-surface dark:bg-dark-surface min-h-[75vh]">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin space-y-gutter-lg">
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
                  Signed in as {user.name} · {user.role === 'platform_admin' ? 'Platform Admin' : 'Association Staff'}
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

            <div className="flex flex-col lg:flex-row gap-gutter-lg items-start">
              <aside className="w-full lg:w-60 shrink-0 space-y-gutter-md">
                <div className="lg:hidden">
                  <label htmlFor="admin-section-select" className="block font-label text-label-sm mb-1">
                    Manage Section
                  </label>
                  <select
                    id="admin-section-select"
                    value={currentTab?.id || ''}
                    onChange={(e) => setActiveTabId(e.target.value)}
                    className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2 font-body text-body-sm"
                  >
                    {ADMIN_TAB_GROUPS.map((grp) => {
                      const groupTabs = tabs.filter((t) => t.group === grp.key);
                      if (groupTabs.length === 0) return null;
                      return (
                        <optgroup key={grp.key} label={grp.label}>
                          {groupTabs.map((tab) => (
                            <option key={tab.id} value={tab.id}>
                              {tab.label}
                            </option>
                          ))}
                        </optgroup>
                      );
                    })}
                  </select>
                </div>

                <nav
                  aria-label="CMS Sections"
                  className="hidden lg:block p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-gutter-md"
                >
                  {ADMIN_TAB_GROUPS.map((grp) => {
                    const groupTabs = tabs.filter((t) => t.group === grp.key);
                    if (groupTabs.length === 0) return null;
                    return (
                      <div key={grp.key} className="space-y-1">
                        <p className="px-2 font-label text-xs uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {grp.label}
                        </p>
                        <div className="flex flex-col gap-0.5">
                          {groupTabs.map((tab) => {
                            const selected = currentTab?.id === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                aria-current={selected ? 'page' : undefined}
                                onClick={() => setActiveTabId(tab.id)}
                                className={`w-full text-left px-3 py-2 rounded font-label text-label-md transition-colors ${
                                  selected
                                    ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                                    : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-variant/60 dark:hover:bg-dark-surface-variant/40'
                                }`}
                              >
                                {tab.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </nav>
              </aside>

              <div className="flex-1 w-full min-w-0">
                {currentTab?.kind === 'about-page' && (
                  <SiteConfigPanel
                    key="about-page"
                    user={user}
                    sectionKeys={ABOUT_PAGE_SECTION_KEYS}
                    heading="About Page Management"
                    subtitle="Shared fields update both the Homepage About section and the public /about page."
                  />
                )}
                {currentTab?.kind === 'site-config' && <SiteConfigPanel key="site-config" user={user} />}
                {currentTab?.kind === 'collection' && currentTab.collection.key === 'gallery-media' && (
                  <GalleryMediaPanel key="gallery-media" user={user} />
                )}
                {currentTab?.kind === 'collection' && currentTab.collection.key !== 'gallery-media' && (
                  <CollectionCrudPanel key={currentTab.collection.key} collection={currentTab.collection} user={user} />
                )}
                {currentTab?.kind === 'dojo-requests' && <DojoRequestsPanel user={user} />}
                {currentTab?.kind === 'messages' && <MessagesPanel user={user} />}
                {currentTab?.kind === 'users' && <UsersPanel user={user} />}
                {currentTab?.kind === 'roles' && <RolesPanel user={user} />}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
