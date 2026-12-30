import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AuditLogPanel from '../../components/admin/AuditLogPanel';
import ChangePasswordCard from '../../components/admin/ChangePasswordCard';
import CollectionCrudPanel from '../../components/admin/CollectionCrudPanel';
import DojoRequestsPanel from '../../components/admin/DojoRequestsPanel';
import GalleryMediaPanel from '../../components/admin/GalleryMediaPanel';
import MessagesPanel from '../../components/admin/MessagesPanel';
import MyAccountCard from '../../components/admin/MyAccountCard';
import RolesPanel from '../../components/admin/RolesPanel';
import SiteConfigPanel from '../../components/admin/SiteConfigPanel';
import UsersPanel from '../../components/admin/UsersPanel';
import { getAdminRoleLabel } from '../../components/admin/adminPermissions';
import { ADMIN_TAB_GROUPS, getVisibleAdminTabs } from '../../components/admin/adminSchemas';
import Button from '../../components/common/Button';
import useAdminPermissions from '../../hooks/useAdminPermissions';
import { useToast } from '../../hooks/useToast';
import { getCurrentAdmin, getStoredAdminToken, logoutAdmin, logoutAdminSession } from '../../services/adminService';

const ABOUT_PAGE_SECTION_KEYS = ['aboutAssociation', 'aboutWushu'];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [user, setUser] = useState(null);
  const { fieldLimits } = useAdminPermissions(null, user);
  const [loading, setLoading] = useState(() => Boolean(getStoredAdminToken()));
  const [error, setError] = useState('');
  const [activeTabId, setActiveTabId] = useState('');
  const [activeUtility, setActiveUtility] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  async function handleLogout() {
    await logoutAdminSession();
    setUser(null);
    toast.info('Signed out.');
    navigate('/admin/login', { replace: true });
  }

  async function refreshSessionUser() {
    const res = await getCurrentAdmin();
    const nextUser = res?.user || null;
    setUser(nextUser);
    const visibleTabs = getVisibleAdminTabs(nextUser);
    setActiveTabId(visibleTabs[0]?.id || '');
  }

  function handleSelectTab(tabId) {
    setActiveUtility('');
    setActiveTabId(tabId);
  }

  function handleSelectUtility(utilityKey) {
    setActiveUtility((prev) => (prev === utilityKey ? '' : utilityKey));
  }

  if (loading) {
    return (
      <section className="py-gutter-xl bg-light-surface dark:bg-dark-surface min-h-[75vh]">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <p
            role="status"
            className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            Verifying administrator session...
          </p>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="py-gutter-xl bg-light-surface dark:bg-dark-surface min-h-[75vh]">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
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
        </div>
      </section>
    );
  }

  if (user.mustChangePassword) {
    return (
      <section className="py-gutter-xl bg-light-surface dark:bg-dark-surface min-h-[75vh]">
        <div className="max-w-md mx-auto px-gutter-md space-y-gutter-md">
          <ChangePasswordCard mandatory onSuccess={refreshSessionUser} />
          <div className="text-center">
            <Button type="button" variant="surface" onClick={handleLogout} className="px-4 py-1.5 text-label-sm">
              Sign Out
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-light-surface dark:bg-dark-surface min-h-[calc(100vh-57px)] lg:pl-64">
      <AdminSidebar
        user={user}
        tabs={tabs}
        currentTabId={currentTab?.id || ''}
        activeUtility={activeUtility}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectTab={handleSelectTab}
        onSelectUtility={handleSelectUtility}
        onLogout={handleLogout}
      />

      <div className="w-full px-gutter-md md:px-gutter-lg py-gutter-lg space-y-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="surface"
              aria-expanded={mobileMenuOpen}
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden px-2.5 py-1.5 text-label-sm gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                menu
              </span>
              <span>Menu</span>
            </Button>
            <div>
              <h1 className="font-display text-headline-sm md:text-headline-md text-light-on-surface dark:text-dark-on-surface">
                {activeUtility === 'account'
                  ? 'My Account'
                  : activeUtility === 'password'
                    ? 'Change Password'
                    : currentTab?.label || 'KDWA Content Management'}
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Signed in as {user.name} · {getAdminRoleLabel(user)}
              </p>
            </div>
          </div>

          <div className="w-full sm:w-auto lg:hidden">
            <label htmlFor="admin-section-select" className="sr-only">
              Manage Section
            </label>
            <select
              id="admin-section-select"
              value={activeUtility ? '' : currentTab?.id || ''}
              onChange={(e) => e.target.value && handleSelectTab(e.target.value)}
              className="w-full sm:w-56 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2 font-body text-body-sm"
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
        </div>

        <div className="w-full min-w-0">
          {activeUtility === 'account' ? (
            <MyAccountCard
              user={user}
              onUserUpdated={setUser}
              onOpenPassword={() => setActiveUtility('password')}
              onClose={() => setActiveUtility('')}
            />
          ) : activeUtility === 'password' ? (
            <ChangePasswordCard onClose={() => setActiveUtility('')} />
          ) : (
            <>
              {currentTab?.kind === 'about-page' && (
                <SiteConfigPanel
                  key="about-page"
                  user={user}
                  fieldLimits={fieldLimits}
                  sectionKeys={ABOUT_PAGE_SECTION_KEYS}
                  heading="About Page Management"
                  subtitle="Shared fields update both the Homepage About section and the public /about page."
                />
              )}
              {currentTab?.kind === 'site-config' && (
                <SiteConfigPanel key="site-config" user={user} fieldLimits={fieldLimits} />
              )}
              {currentTab?.kind === 'collection' && currentTab.collection.key === 'gallery-media' && (
                <GalleryMediaPanel key="gallery-media" user={user} fieldLimits={fieldLimits} />
              )}
              {currentTab?.kind === 'collection' && currentTab.collection.key !== 'gallery-media' && (
                <CollectionCrudPanel
                  key={currentTab.collection.key}
                  collection={currentTab.collection}
                  user={user}
                  fieldLimits={fieldLimits}
                />
              )}
              {currentTab?.kind === 'dojo-requests' && <DojoRequestsPanel user={user} />}
              {currentTab?.kind === 'messages' && <MessagesPanel user={user} />}
              {currentTab?.kind === 'users' && <UsersPanel user={user} />}
              {currentTab?.kind === 'roles' && <RolesPanel user={user} />}
              {currentTab?.kind === 'audit-log' && <AuditLogPanel user={user} />}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
