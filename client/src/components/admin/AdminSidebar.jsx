import { getAdminRoleLabel } from './adminPermissions';
import { ADMIN_TAB_GROUPS } from './adminSchemas';

const NAV_ITEM_BASE =
  'w-full flex items-center gap-2.5 px-3 py-2 rounded font-label text-label-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary';

export default function AdminSidebar({
  user,
  tabs,
  currentTabId,
  activeUtility,
  mobileOpen,
  onCloseMobile,
  onSelectTab,
  onSelectUtility,
  onLogout,
}) {
  const canOpenSettings = tabs.some((t) => t.id === 'site-config');
  const roleLabel = getAdminRoleLabel(user);

  function handleNavClick(tabId) {
    onSelectTab(tabId);
    onCloseMobile?.();
  }

  function handleUtilityClick(utilityKey) {
    if (utilityKey === 'settings') {
      onSelectTab('site-config');
    } else {
      onSelectUtility(utilityKey);
    }
    onCloseMobile?.();
  }

  return (
    <>
      {mobileOpen && (
        <div aria-hidden="true" onClick={onCloseMobile} className="fixed inset-0 z-40 bg-black/50 lg:hidden" />
      )}

      <aside
        aria-label="Admin Console Sidebar"
        className={`fixed top-0 lg:top-[57px] bottom-0 left-0 z-50 lg:z-30 w-64 flex flex-col border-r border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <p className="font-label text-[11px] uppercase tracking-wider text-light-primary dark:text-dark-primary">
            CMS Navigation
          </p>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-variant/60 dark:hover:bg-dark-surface-variant/40"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <nav aria-label="CMS Sections" className="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-4">
          {ADMIN_TAB_GROUPS.map((grp) => {
            const groupTabs = tabs.filter((t) => t.group === grp.key);
            if (groupTabs.length === 0) return null;
            return (
              <div key={grp.key} className="space-y-1">
                <p className="px-3 font-label text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {grp.label}
                </p>
                <div className="flex flex-col gap-0.5">
                  {groupTabs.map((tab) => {
                    const selected = !activeUtility && currentTabId === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        aria-current={selected ? 'page' : undefined}
                        onClick={() => handleNavClick(tab.id)}
                        className={`${NAV_ITEM_BASE} ${
                          selected
                            ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                            : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-variant/60 dark:hover:bg-dark-surface-variant/40'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                          {tab.icon || 'article'}
                        </span>
                        <span className="truncate">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-light-outline-variant dark:border-dark-outline-variant px-3 py-2.5 space-y-1 bg-light-surface-container-lowest dark:bg-dark-surface-container-low">
          {canOpenSettings && (
            <button
              type="button"
              aria-current={!activeUtility && currentTabId === 'site-config' ? 'page' : undefined}
              onClick={() => handleUtilityClick('settings')}
              className={`${NAV_ITEM_BASE} ${
                !activeUtility && currentTabId === 'site-config'
                  ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                  : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-variant/60 dark:hover:bg-dark-surface-variant/40'
              }`}
            >
              <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                settings
              </span>
              <span>Settings</span>
            </button>
          )}
          <button
            type="button"
            aria-current={activeUtility === 'account' ? 'page' : undefined}
            onClick={() => handleUtilityClick('account')}
            className={`${NAV_ITEM_BASE} ${
              activeUtility === 'account'
                ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-variant/60 dark:hover:bg-dark-surface-variant/40'
            }`}
          >
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              account_circle
            </span>
            <span>My Account</span>
          </button>
          <button
            type="button"
            aria-current={activeUtility === 'password' ? 'page' : undefined}
            onClick={() => handleUtilityClick('password')}
            className={`${NAV_ITEM_BASE} ${
              activeUtility === 'password'
                ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-variant/60 dark:hover:bg-dark-surface-variant/40'
            }`}
          >
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              key
            </span>
            <span>Change Password</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className={`${NAV_ITEM_BASE} text-red-600 dark:text-red-400 hover:bg-red-500/10`}
          >
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              logout
            </span>
            <span>Sign Out</span>
          </button>
        </div>

        <footer className="shrink-0 border-t border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 bg-light-surface/70 dark:bg-dark-surface/60 space-y-0.5">
          <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">
            {user?.name}
          </p>
          <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            {user?.email}
          </p>
          <p className="font-label text-[11px] uppercase tracking-wider text-light-primary dark:text-dark-primary truncate">
            {roleLabel}
          </p>
        </footer>
      </aside>
    </>
  );
}
