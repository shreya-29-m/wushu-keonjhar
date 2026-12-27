import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import ChangePasswordCard from '../components/admin/ChangePasswordCard';
import AdminFieldInput from '../components/admin/AdminFieldInput';
import InquiryTopicsEditor from '../components/admin/InquiryTopicsEditor';
import SiteConfigPanel from '../components/admin/SiteConfigPanel';
import {
  ADMIN_COLLECTIONS,
  ADMIN_TAB_GROUPS,
  buildCollectionPayload,
  buildInitialFormState,
  canAccessSiteConfigSection,
  canManageTargetAccount,
  getCollectionItemStatusLabel,
  getVisibleAdminTabs,
  hasPermission,
  readCollectionFormValues,
} from '../components/admin/adminSchemas';
import AdminLayout from '../components/layout/AdminLayout';
import {
  SITE_CONFIG_SECTIONS,
  siteConfigFormToPayload,
  siteConfigSectionToForm,
} from '../components/admin/siteConfigSchemas';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminLoginPage from '../pages/admin/AdminLoginPage';
import ForgotPasswordFlow from '../components/admin/ForgotPasswordFlow';
import {
  changeAdminPassword,
  deleteAdminMessage,
  listAdminCollection,
  listAdminMessages,
  loginAdmin,
  toggleAdminItemVisibility,
} from '../services/adminService';

describe('M11-T3 Admin UI, permissions, and service', () => {
  it('filters CMS tabs strictly by role permissions', () => {
    const editor = {
      id: 'u1',
      role: 'district_admin',
      permissions: ['news.view', 'messages.view'],
    };
    const editorTabs = getVisibleAdminTabs(editor).map((t) => t.id);
    expect(editorTabs).toEqual(['news', 'messages']);

    const owner = { id: 'u2', role: 'platform_admin', permissions: [] };
    const ownerTabs = getVisibleAdminTabs(owner).map((t) => t.id);
    expect(ownerTabs).toContain('site-config');
    expect(ownerTabs).toContain('sponsors');
    expect(ownerTabs).toContain('messages');
    expect(hasPermission(owner, 'sponsors.delete')).toBe(true);
    expect(hasPermission(editor, 'sponsors.delete')).toBe(false);
  });

  it('calls admin auth, collection, visibility, and messages endpoints properly', async () => {
    const calls = [];
    const mockFetch = async (url, init) => {
      calls.push({ url, method: init.method, auth: init.headers?.Authorization });
      return {
        ok: true,
        status: 200,
        headers: { get: () => 'application/json' },
        json: async () => ({ token: 'jwt-123', deleted: true, items: [] }),
      };
    };

    const opts = { baseUrl: 'http://localhost:4000/api', fetchImpl: mockFetch, token: 'jwt-123' };
    await loginAdmin({ email: 'admin@keonjharwushu.org', password: 'secret' }, opts);
    await listAdminCollection('news', opts);
    await toggleAdminItemVisibility('news', 'news-1', false, opts);
    await listAdminMessages(opts);
    await deleteAdminMessage('msg-1', opts);
    await changeAdminPassword({ currentPassword: 'old', newPassword: 'newStrongPassword1!' }, opts);

    expect(calls[0].url).toBe('http://localhost:4000/api/auth/login');
    expect(calls[1].url).toBe('http://localhost:4000/api/admin/news');
    expect(calls[1].auth).toBe('Bearer jwt-123');
    expect(calls[2].method).toBe('PATCH');
    expect(calls[3].url).toBe('http://localhost:4000/api/admin/messages');
    expect(calls[4].method).toBe('DELETE');
    expect(calls[5].url).toBe('http://localhost:4000/api/auth/change-password');
    expect(calls[5].method).toBe('POST');
  });

  it('exposes platformSettings only to platform_admin and maps nested SiteConfig form data', () => {
    const editor = { id: 'u1', role: 'district_admin', permissions: ['contact.view', 'contact.edit'] };
    const owner = { id: 'u2', role: 'platform_admin', permissions: [] };
    const platformSection = SITE_CONFIG_SECTIONS.find((s) => s.key === 'platformSettings');
    const contactSection = SITE_CONFIG_SECTIONS.find((s) => s.key === 'contactOffice');

    expect(platformSection).toBeDefined();
    expect(canAccessSiteConfigSection(editor, platformSection, 'view')).toBe(false);
    expect(canAccessSiteConfigSection(owner, platformSection, 'edit')).toBe(true);
    expect(contactSection.fields.some((f) => f.name === 'officeAddressLines')).toBe(true);

    const brandingSection = SITE_CONFIG_SECTIONS.find((s) => s.key === 'branding');
    expect(brandingSection.fields.some((f) => f.name === 'associationLogo')).toBe(true);
    expect(platformSection.fields.some((f) => f.name === 'associationLogo')).toBe(false);

    const form = siteConfigSectionToForm('platformSettings', {
      sponsorsStripVisibility: { showSupportedBySponsorsStrip: false, heading: 'Partners' },
      homeCardCounts: { latestNews: 3, upcomingEvents: 4, videoHighlights: 3, faqsPreview: 5 },
    });
    expect(form.showSupportedBySponsorsStrip).toBe(false);
    const payload = siteConfigFormToPayload('platformSettings', { ...form, latestNewsCount: 6 });
    expect(payload.homeCardCounts.latestNews).toBe(6);

    const brandingPayload = siteConfigFormToPayload('branding', {
      associationLogo: 'home/kdwa-emblem.svg',
      associationShortName: 'Keonjhar Wushu',
    });
    expect(brandingPayload.associationLogo).toBe('home/kdwa-emblem.svg');

    const assocCaller = { id: 'a1', role: 'district_admin', permissions: ['users.edit', 'news.view'] };
    expect(canManageTargetAccount(assocCaller, assocCaller)).toBe(false);
    expect(canManageTargetAccount(assocCaller, { id: 'p1', role: 'platform_admin', permissions: [] })).toBe(false);
    expect(
      canManageTargetAccount(assocCaller, { id: 'h1', role: 'district_admin', permissions: ['sponsors.delete'] }),
    ).toBe(false);
    expect(canManageTargetAccount(assocCaller, { id: 'l1', role: 'district_admin', permissions: ['news.view'] })).toBe(
      true,
    );

    const contactPayload = siteConfigFormToPayload('contactOffice', {
      officeAddressLines: ['Line 1', '  ', 'Line 2'],
    });
    expect(contactPayload.officeAddressLines).toEqual(['Line 1', 'Line 2']);
  });

  it('renders AdminLoginPage with logo & Forgot password recovery, AdminDashboardPage, and ChangePasswordCard', () => {
    const loginHtml = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(AdminLoginPage)));
    expect(loginHtml).toContain('KDWA Admin Sign In');
    expect(loginHtml).toContain('kdwa-emblem.svg');
    expect(loginHtml).toContain('Forgot Password?');
    expect(loginHtml).not.toContain('Server Recovery Key');
    expect(loginHtml).toContain('type="email"');
    expect(loginHtml).toContain('type="password"');
    expect(loginHtml).toContain('Show password');
    expect(loginHtml).toContain('aria-pressed="false"');

    const forgotHtml = renderToStaticMarkup(
      createElement(ForgotPasswordFlow, {
        inputClass: 'input',
        onBackToLogin: () => {},
        onResetSuccess: () => {},
      }),
    );
    expect(forgotHtml).toContain('Reset Admin Password');
    expect(forgotHtml).toContain('Send Verification Code');

    const layoutHtml = renderToStaticMarkup(
      createElement(MemoryRouter, null, createElement(AdminLayout, { isDark: false, onToggleTheme: () => {} })),
    );
    expect(layoutHtml).toContain('Admin Console');
    expect(layoutHtml).toContain('Go to Main Website');
    expect(layoutHtml).not.toContain('announcement-ticker');
    expect(layoutHtml).not.toContain('Quick Links');

    expect(ADMIN_TAB_GROUPS.map((g) => g.key)).toEqual(['content', 'directory', 'gallery', 'admin']);

    const dashHtml = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(AdminDashboardPage)));
    expect(dashHtml).toContain('Administrator Sign-In Required');
    expect(dashHtml).toContain('Go to Admin Login');

    const pwHtml = renderToStaticMarkup(createElement(ChangePasswordCard));
    expect(pwHtml).toContain('Change Account Password');
    expect(pwHtml).toContain('Update Password');
  });

  it('includes complete optional Dojo fields and round-trips nested mapPinPos and nullable establishedYear cleanly', () => {
    const dojoSchema = ADMIN_COLLECTIONS.find((c) => c.key === 'dojos');
    for (const expectedField of [
      'dojoAlt',
      'summarySchedule',
      'nearbyLandmark',
      'pinLabel',
      'mapPinPos.left',
      'mapPinPos.top',
      'showOnDojosPage',
      'assistantCoachName',
      'establishedYear',
      'trainingDays',
    ]) {
      const def = dojoSchema.fields.find((f) => f.name === expectedField);
      expect(def).toBeDefined();
      expect(Boolean(def.required)).toBe(false);
    }

    const initial = buildInitialFormState(dojoSchema.fields);
    expect(initial['mapPinPos.left']).toBe('50%');
    expect(initial.showOnDojosPage).toBe(true);

    const formValues = readCollectionFormValues(dojoSchema.fields, {
      key: 'barbil',
      dojoName: 'Barbil Dojo',
      mapPinPos: { left: '22%', top: '34%' },
      showOnDojosPage: false,
    });
    expect(formValues['mapPinPos.left']).toBe('22%');
    expect(formValues['mapPinPos.top']).toBe('34%');
    expect(formValues.showOnDojosPage).toBe(false);

    const payload = buildCollectionPayload(dojoSchema.fields, formValues);
    expect(payload.mapPinPos).toEqual({ left: '22%', top: '34%' });
    expect(payload.establishedYear).toBeNull();
    expect(payload.displayOrder).toBeUndefined();
    expect(payload.showOnDojosPage).toBe(false);
  });

  it('wires InquiryTopicsEditor with protected get-dojo-featured trigger and News/Achievement fields', () => {
    const topicsHtml = renderToStaticMarkup(
      createElement(InquiryTopicsEditor, {
        field: { name: 'topics', label: 'Topics' },
        value: [
          { id: 'topic-dojo-featured', value: 'get-dojo-featured', label: 'Feature Your Dojo' },
          { id: 'topic-general', value: 'general', label: 'General Inquiry' },
        ],
        onChange: () => {},
      }),
    );
    expect(topicsHtml).toContain('Protected Dojo Form Trigger');
    expect(topicsHtml).toContain('+ Add Topic');
    expect(topicsHtml).toContain('Feature Your Dojo');

    const mapped = siteConfigSectionToForm('inquiryTopics', [
      { id: 'topic-dojo-featured', value: 'get-dojo-featured', label: 'Feature Your Dojo' },
    ]);
    expect(mapped.topics).toHaveLength(1);
    const topicsPayload = siteConfigFormToPayload('inquiryTopics', mapped);
    expect(topicsPayload.topics[0].value).toBe('get-dojo-featured');

    const newsFields = ADMIN_COLLECTIONS.find((c) => c.key === 'news').fields.map((f) => f.name);
    expect(newsFields).toContain('coverAlt');
    expect(newsFields).toContain('objectTop');
    expect(newsFields).toContain('actionButtonText');
    expect(newsFields).toContain('actionButtonDestination');

    const achFields = ADMIN_COLLECTIONS.find((c) => c.key === 'achievements').fields.map((f) => f.name);
    expect(achFields).toContain('secondaryAccent');

    const leadershipSection = SITE_CONFIG_SECTIONS.find((s) => s.key === 'leadershipSection');
    expect(leadershipSection.viewPerm).toBe('members.view');
    expect(leadershipSection.editPerm).toBe('members.edit');
    expect(leadershipSection.fields.some((f) => f.name === 'ctaTo')).toBe(false);
    expect(
      canAccessSiteConfigSection(
        { id: 'm1', role: 'district_admin', permissions: ['members.edit'] },
        leadershipSection,
        'edit',
      ),
    ).toBe(true);
    expect(
      canAccessSiteConfigSection(
        { id: 'n1', role: 'district_admin', permissions: ['news.edit'] },
        leadershipSection,
        'edit',
      ),
    ).toBe(false);

    const navForm = siteConfigSectionToForm('navbar', {
      primaryLinks: [{ id: 'nav-home', label: 'Home' }],
      moreLinks: [{ id: 'nav-faqs', label: 'FAQs' }],
      aboutDropdownLinks: [
        { id: 'nav-about-association', label: 'Our Association', to: '/about#about-association' },
        { id: 'nav-about-wushu', label: 'Wushu Sport', to: '/about#about-wushu' },
      ],
      moreButtonLabel: 'Explore',
    });
    expect(navForm.moreButtonLabel).toBe('Explore');
    expect(navForm.aboutDropdownLabels).toEqual(['Our Association', 'Wushu Sport']);

    const navPayload = siteConfigFormToPayload(
      'navbar',
      { ...navForm, moreButtonLabel: 'Directory' },
      {
        primaryLinks: [{ id: 'nav-home', label: 'Home', to: '/' }],
        moreLinks: [{ id: 'nav-faqs', label: 'FAQs', to: '/faqs' }],
        aboutDropdownLinks: [
          { id: 'nav-about-association', label: 'Our Association', to: '/about#about-association' },
          { id: 'nav-about-wushu', label: 'Wushu Sport', to: '/about#about-wushu' },
        ],
      },
    );
    expect(navPayload.moreButtonLabel).toBe('Directory');
    expect(navPayload.aboutDropdownLinks[0].to).toBe('/about#about-association');
  });

  it('exposes the dedicated About Page tab only with about.view and scopes editors without duplication', () => {
    const aboutViewer = { id: 'av1', role: 'district_admin', permissions: ['about.view'] };
    const aboutEditor = { id: 'ae1', role: 'district_admin', permissions: ['about.view', 'about.edit'] };
    const noAboutUser = { id: 'na1', role: 'district_admin', permissions: ['news.view'] };

    const viewerTabs = getVisibleAdminTabs(aboutViewer);
    expect(viewerTabs.map((t) => t.id)).toEqual(['about-page', 'site-config']);
    expect(viewerTabs[0]).toMatchObject({ id: 'about-page', label: 'About Page', kind: 'about-page' });
    expect(getVisibleAdminTabs(aboutEditor).map((t) => t.id)).toEqual(['about-page', 'site-config']);
    expect(getVisibleAdminTabs(noAboutUser).map((t) => t.id)).not.toContain('about-page');

    const scopedSections = ['aboutAssociation', 'aboutWushu'].map((key) =>
      SITE_CONFIG_SECTIONS.find((sec) => sec.key === key),
    );
    expect(scopedSections.every((sec) => sec?.viewPerm === 'about.view' && sec?.editPerm === 'about.edit')).toBe(true);
    expect(canAccessSiteConfigSection(aboutViewer, scopedSections[0], 'view')).toBe(true);
    expect(canAccessSiteConfigSection(aboutViewer, scopedSections[0], 'edit')).toBe(false);
    expect(canAccessSiteConfigSection(aboutEditor, scopedSections[0], 'edit')).toBe(true);
    expect(canAccessSiteConfigSection(noAboutUser, scopedSections[0], 'view')).toBe(false);

    const deniedMarkup = renderToStaticMarkup(
      createElement(SiteConfigPanel, {
        user: noAboutUser,
        sectionKeys: ['aboutAssociation', 'aboutWushu'],
        heading: 'About Page Management',
      }),
    );
    expect(deniedMarkup).toContain('No website settings assigned to your role.');
  });

  it('uses Member selector for Dojo headCoachId, omits headCoachName, and computes Dojo visibility labels', () => {
    const dojosCollection = ADMIN_COLLECTIONS.find((c) => c.key === 'dojos');
    const fieldNames = dojosCollection.fields.map((f) => f.name);
    expect(fieldNames).toContain('headCoachId');
    expect(fieldNames).not.toContain('headCoachName');

    const headCoachField = dojosCollection.fields.find((f) => f.name === 'headCoachId');
    expect(headCoachField.type).toBe('memberSelect');

    const selectHtml = renderToStaticMarkup(
      createElement(AdminFieldInput, {
        field: headCoachField,
        value: 'member-debashis-mohanty',
        extraOptions: [{ id: 'member-debashis-mohanty', fullName: 'Debashis Mohanty', roleCategory: 'Head Coach' }],
        onChange: () => {},
      }),
    );
    expect(selectHtml).toContain('Debashis Mohanty (Head Coach)');
    expect(selectHtml).toContain('value="member-debashis-mohanty"');

    expect(
      getCollectionItemStatusLabel('dojos', {
        isVisible: false,
        headCoachId: '',
        dojoPhoto: '',
        shortMapLabel: '',
        trainingStyles: [],
      }),
    ).toBe('Hidden, needs details');
    expect(
      getCollectionItemStatusLabel('dojos', {
        isVisible: false,
        headCoachId: 'member-1',
        dojoPhoto: 'dojos/x.webp',
        shortMapLabel: 'Keonjhar',
        trainingStyles: ['Taolu'],
      }),
    ).toBe('Hidden');
    expect(getCollectionItemStatusLabel('dojos', { isVisible: true })).toBe('Visible');
  });
});
