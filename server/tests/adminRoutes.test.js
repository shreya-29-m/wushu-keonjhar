import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { signAuthToken } from '../src/middleware/auth.js';
import { BASELINE_SITE_CONFIG } from '../src/seed/baselineConfigData.js';
import { BASELINE_NEWS } from '../src/seed/baselineContentData.js';

const TEST_SECRET = 'kdwa-admin-routes-test-secret';

function createMemoryStore(initialItems = []) {
  const items = initialItems.map((item) => ({ ...item }));
  return {
    list: async () => [...items],
    findById: async (id) => items.find((i) => i.id === id) || null,
    create: async (payload) => {
      const record = { isVisible: true, ...payload };
      items.push(record);
      return record;
    },
    updateById: async (id, payload) => {
      const idx = items.findIndex((i) => i.id === id);
      if (idx === -1) return null;
      items[idx] = { ...items[idx], ...payload, id };
      return items[idx];
    },
    setVisibility: async (id, isVisible) => {
      const idx = items.findIndex((i) => i.id === id);
      if (idx === -1) return null;
      items[idx] = { ...items[idx], isVisible };
      return items[idx];
    },
    deleteById: async (id) => {
      const idx = items.findIndex((i) => i.id === id);
      if (idx === -1) return null;
      const [removed] = items.splice(idx, 1);
      return removed;
    },
  };
}

function startAdminTestServer() {
  const users = new Map([
    [
      'district-news-editor',
      {
        id: 'district-news-editor',
        name: 'News Editor',
        email: 'news@keonjharwushu.org',
        role: 'district_admin',
        permissions: [
          'news.view',
          'news.create',
          'news.edit',
          'news.hide',
          'news.delete',
          'photos.view',
          'photos.edit',
          'messages.view',
        ],
        isActive: true,
      },
    ],
    [
      'about-viewer',
      {
        id: 'about-viewer',
        name: 'About Viewer',
        email: 'about-view@keonjharwushu.org',
        role: 'district_admin',
        permissions: ['about.view'],
        isActive: true,
      },
    ],
    [
      'about-editor',
      {
        id: 'about-editor',
        name: 'About Editor',
        email: 'about-edit@keonjharwushu.org',
        role: 'district_admin',
        permissions: ['about.view', 'about.edit'],
        isActive: true,
      },
    ],
    [
      'news-writer-no-hide',
      {
        id: 'news-writer-no-hide',
        name: 'News Writer',
        email: 'writer@keonjharwushu.org',
        role: 'district_admin',
        permissions: ['news.view', 'news.create', 'news.edit'],
        isActive: true,
      },
    ],
    [
      'platform-owner',
      {
        id: 'platform-owner',
        name: 'Platform Owner',
        email: 'owner@keonjharwushu.org',
        role: 'platform_admin',
        permissions: [],
        isActive: true,
      },
    ],
    [
      'dojo-admin',
      {
        id: 'dojo-admin',
        name: 'Dojo Admin',
        email: 'dojos@keonjharwushu.org',
        role: 'district_admin',
        permissions: ['dojos.view', 'dojos.create', 'dojos.edit', 'dojos.hide'],
        isActive: true,
      },
    ],
    [
      'dojo-editor-no-hide',
      {
        id: 'dojo-editor-no-hide',
        name: 'Dojo Editor',
        email: 'dojos-nohide@keonjharwushu.org',
        role: 'district_admin',
        permissions: ['dojos.view', 'dojos.create', 'dojos.edit'],
        isActive: true,
      },
    ],
  ]);

  let siteConfig = structuredClone(BASELINE_SITE_CONFIG);
  const messages = [
    {
      _id: 'msg-1',
      visitorName: 'Ramesh',
      visitorEmail: 'ramesh@example.com',
      inquiryTopic: 'general',
      messageBody: 'Interested in junior admissions.',
      submittedAt: '2026-12-14T10:00:00.000Z',
    },
  ];

  const stores = {
    news: createMemoryStore(BASELINE_NEWS),
    'gallery-media': createMemoryStore([
      {
        id: 'photo-1',
        albumId: 'championships',
        mediaType: 'photo',
        title: 'Opening March',
        captureDate: '2026-02-14',
        mediaUrl: 'events/district-championship-arena.webp',
        isVisible: true,
      },
    ]),
    members: createMemoryStore([]),
    dojos: createMemoryStore([]),
  };

  const app = createApp({
    authDeps: {
      jwtSecret: TEST_SECRET,
      findUserById: async (id) => users.get(id) || null,
    },
    adminDeps: {
      stores,
      configStore: {
        get: async () => siteConfig,
        updateSection: async (section, value) => {
          siteConfig = { ...siteConfig, [section]: value };
          return siteConfig;
        },
      },
      messagesStore: {
        list: async () => [...messages],
        deleteById: async (id) => {
          const idx = messages.findIndex((m) => m._id === id);
          if (idx === -1) return null;
          const [removed] = messages.splice(idx, 1);
          return removed;
        },
      },
    },
  });

  const editorToken = signAuthToken(users.get('district-news-editor'), { jwtSecret: TEST_SECRET });
  const writerToken = signAuthToken(users.get('news-writer-no-hide'), { jwtSecret: TEST_SECRET });
  const ownerToken = signAuthToken(users.get('platform-owner'), { jwtSecret: TEST_SECRET });
  const aboutViewerToken = signAuthToken(users.get('about-viewer'), { jwtSecret: TEST_SECRET });
  const aboutEditorToken = signAuthToken(users.get('about-editor'), { jwtSecret: TEST_SECRET });

  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${port}`,
        stores,
        editorToken,
        writerToken,
        ownerToken,
        aboutViewerToken,
        aboutEditorToken,
      });
    });
  });
}

test('Admin collection endpoints enforce auth (401), permissions (403), and full CRUD + Hide/Show', async () => {
  const { server, baseUrl, editorToken } = await startAdminTestServer();
  try {
    const unauth = await fetch(`${baseUrl}/api/admin/news`);
    assert.equal(unauth.status, 401);

    const deniedSponsors = await fetch(`${baseUrl}/api/admin/sponsors`, {
      headers: { Authorization: `Bearer ${editorToken}` },
    });
    assert.equal(deniedSponsors.status, 403);

    const createRes = await fetch(`${baseUrl}/api/admin/news`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${editorToken}` },
      body: JSON.stringify({
        _id: 'malformed-object-id',
        createdAt: '2020-01-01',
        id: 'news-cms-test',
        headline: 'New Training Mat Arrival',
        publishDate: '2026-12-14',
        category: 'Facility',
        whereToShow: 'News Page Only',
        shortSummary: 'Fresh Taolu mats delivered.',
        coverPhoto: 'news/winter-taolu-camp.webp',
      }),
    });
    assert.equal(createRes.status, 201);
    const createdItem = await createRes.json();
    assert.equal(createdItem._id, undefined);
    assert.equal(createdItem.createdAt, undefined);

    const mediaEscalationRes = await fetch(`${baseUrl}/api/admin/gallery-media/photo-1`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${editorToken}` },
      body: JSON.stringify({ mediaType: 'video', videoUrl: 'https://youtu.be/dQw4w9WgXcQ' }),
    });
    assert.equal(mediaEscalationRes.status, 403);

    const editRes = await fetch(`${baseUrl}/api/admin/news/news-cms-test`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${editorToken}` },
      body: JSON.stringify({ headline: 'Updated Mat Arrival' }),
    });
    assert.equal(editRes.status, 200);
    assert.equal((await editRes.json()).headline, 'Updated Mat Arrival');

    const hideRes = await fetch(`${baseUrl}/api/admin/news/news-cms-test/visibility`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${editorToken}` },
      body: JSON.stringify({ isVisible: false }),
    });
    assert.equal(hideRes.status, 200);
    assert.equal((await hideRes.json()).isVisible, false);

    const delRes = await fetch(`${baseUrl}/api/admin/news/news-cms-test`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${editorToken}` },
    });
    assert.equal(delRes.status, 200);
    assert.equal((await delRes.json()).deleted, true);
  } finally {
    server.close();
  }
});

test('SiteConfig restricts platformSettings to platform_admin and messages allow only view and delete', async () => {
  const { server, baseUrl, editorToken, ownerToken } = await startAdminTestServer();
  try {
    const blockedSettings = await fetch(`${baseUrl}/api/admin/site-config/platformSettings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${editorToken}` },
      body: JSON.stringify({ sponsorsStripVisibility: { showSupportedBySponsorsStrip: false, heading: 'Supporters' } }),
    });
    assert.equal(blockedSettings.status, 403);

    const allowedSettings = await fetch(`${baseUrl}/api/admin/site-config/platformSettings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({ sponsorsStripVisibility: { showSupportedBySponsorsStrip: false, heading: 'Supporters' } }),
    });
    assert.equal(allowedSettings.status, 200);
    const updatedSettings = await allowedSettings.json();
    assert.equal(updatedSettings.platformSettings.sponsorsStripVisibility.showSupportedBySponsorsStrip, false);
    assert.ok(updatedSettings.platformSettings.homeCardCounts);

    const partialContactRes = await fetch(`${baseUrl}/api/admin/site-config/contactOffice`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({ officialEmail: 'updated@keonjharwushu.org' }),
    });
    assert.equal(partialContactRes.status, 200);
    const updatedContact = await partialContactRes.json();
    assert.equal(updatedContact.contactOffice.officialEmail, 'updated@keonjharwushu.org');
    assert.ok(updatedContact.contactOffice.officeAddressLines.length > 0);

    const listMessages = await fetch(`${baseUrl}/api/admin/messages`, {
      headers: { Authorization: `Bearer ${editorToken}` },
    });
    assert.equal(listMessages.status, 200);
    assert.equal((await listMessages.json()).length, 1);

    const patchUnsupported = await fetch(`${baseUrl}/api/admin/messages/msg-1`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({ status: 'Read' }),
    });
    assert.equal(patchUnsupported.status, 404);

    const deniedDelete = await fetch(`${baseUrl}/api/admin/messages/msg-1`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${editorToken}` },
    });
    assert.equal(deniedDelete.status, 403);

    const ownerDelete = await fetch(`${baseUrl}/api/admin/messages/msg-1`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert.equal(ownerDelete.status, 200);
    assert.equal((await ownerDelete.json()).deleted, true);
  } finally {
    server.close();
  }
});

test('SiteConfig supports editable About blocks and affiliated links with URL validation', async () => {
  const { server, baseUrl, editorToken, ownerToken, aboutViewerToken, aboutEditorToken } = await startAdminTestServer();
  try {
    const invalidLinkRes = await fetch(`${baseUrl}/api/admin/site-config/aboutAssociation`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        affiliatedLinks: [{ id: 'aff-bad', name: 'Bad Org', role: 'Role', url: 'javascript:alert(1)' }],
      }),
    });
    assert.equal(invalidLinkRes.status, 400);

    const updatedAssocRes = await fetch(`${baseUrl}/api/admin/site-config/aboutAssociation`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        detailSections: [
          {
            id: 'about-custom-1',
            subtitle: 'Updated',
            title: 'Reordered Association Block',
            body: ['First paragraph.', ''],
            points: ['Bullet one'],
          },
        ],
        affiliatedLinks: [],
      }),
    });
    assert.equal(updatedAssocRes.status, 200);
    const saved = await updatedAssocRes.json();
    assert.equal(saved.aboutAssociation.detailSections.length, 1);
    assert.deepEqual(saved.aboutAssociation.detailSections[0].body, ['First paragraph.']);
    assert.deepEqual(saved.aboutAssociation.affiliatedLinks, []);

    const removeProtectedRes = await fetch(`${baseUrl}/api/admin/site-config/inquiryTopics`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({ topics: [{ id: 'topic-general', value: 'general', label: 'General' }] }),
    });
    assert.equal(removeProtectedRes.status, 400);

    const saveTopicsRes = await fetch(`${baseUrl}/api/admin/site-config/inquiryTopics`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        topics: [
          { id: 'topic-dojo-featured', value: 'get-dojo-featured', label: 'Feature Your Dojo' },
          { id: 'topic-events', value: 'event-info', label: 'Event Registration' },
        ],
      }),
    });
    assert.equal(saveTopicsRes.status, 200);
    const savedTopics = await saveTopicsRes.json();
    assert.equal(savedTopics.inquiryTopics.length, 2);
    assert.equal(savedTopics.inquiryTopics[0].label, 'Feature Your Dojo');

    const badNewsDestRes = await fetch(`${baseUrl}/api/admin/news`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${editorToken}` },
      body: JSON.stringify({
        headline: 'Bad Action Destination',
        publishDate: '2026-12-15',
        category: 'General',
        whereToShow: 'News Page Only',
        shortSummary: 'Summary.',
        actionButtonText: 'Open',
        actionButtonDestination: 'javascript:alert(1)',
      }),
    });
    assert.equal(badNewsDestRes.status, 400);

    const externalNewsDestRes = await fetch(`${baseUrl}/api/admin/news`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${editorToken}` },
      body: JSON.stringify({
        headline: 'IWUF Circular',
        publishDate: '2026-12-15',
        category: 'General',
        whereToShow: 'News Page Only',
        shortSummary: 'Official rules circular.',
        actionButtonText: 'Read IWUF Rules',
        actionButtonDestination: 'https://www.iwuf.org/',
      }),
    });
    assert.equal(externalNewsDestRes.status, 201);

    const deniedLeadershipRes = await fetch(`${baseUrl}/api/admin/site-config/leadershipSection`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${editorToken}` },
      body: JSON.stringify({ heading: 'Unauthorized Change' }),
    });
    assert.equal(deniedLeadershipRes.status, 403);

    const navbarUpdateRes = await fetch(`${baseUrl}/api/admin/site-config/navbar`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        moreButtonLabel: 'Explore',
        aboutDropdownLinks: [
          { id: 'nav-about-association', label: 'Our Association', to: '/hacked' },
          { id: 'nav-about-wushu', label: 'About Wushu Sport', to: '/hacked-2' },
        ],
      }),
    });
    assert.equal(navbarUpdateRes.status, 200);
    const savedNav = (await navbarUpdateRes.json()).navbar;
    assert.equal(savedNav.moreButtonLabel, 'Explore');
    assert.equal(savedNav.aboutDropdownLinks[0].label, 'Our Association');
    assert.equal(savedNav.aboutDropdownLinks[0].to, '/about#about-association');
    assert.equal(savedNav.aboutDropdownLinks[1].to, '/about#about-wushu');

    // Dedicated About Page SiteConfig sections enforce about.view and about.edit
    const noAboutGetRes = await fetch(`${baseUrl}/api/admin/site-config`, {
      headers: { Authorization: `Bearer ${editorToken}` },
    });
    assert.equal(noAboutGetRes.status, 200);
    const noAboutCfg = await noAboutGetRes.json();
    assert.equal(noAboutCfg.aboutAssociation, undefined);
    assert.equal(noAboutCfg.aboutWushu, undefined);

    const noAboutPutRes = await fetch(`${baseUrl}/api/admin/site-config/aboutAssociation`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${editorToken}` },
      body: JSON.stringify({ sectionHeading: 'Unauthorized About Edit' }),
    });
    assert.equal(noAboutPutRes.status, 403);

    const viewerGetRes = await fetch(`${baseUrl}/api/admin/site-config`, {
      headers: { Authorization: `Bearer ${aboutViewerToken}` },
    });
    assert.equal(viewerGetRes.status, 200);
    const viewerCfg = await viewerGetRes.json();
    assert.ok(viewerCfg.aboutAssociation);
    assert.ok(viewerCfg.aboutWushu);

    const viewerPutAssocRes = await fetch(`${baseUrl}/api/admin/site-config/aboutAssociation`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aboutViewerToken}` },
      body: JSON.stringify({ sectionHeading: 'View-Only Blocked' }),
    });
    assert.equal(viewerPutAssocRes.status, 403);

    const viewerPutWushuRes = await fetch(`${baseUrl}/api/admin/site-config/aboutWushu`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aboutViewerToken}` },
      body: JSON.stringify({ sectionHeading: 'View-Only Blocked' }),
    });
    assert.equal(viewerPutWushuRes.status, 403);

    const editAssocRes = await fetch(`${baseUrl}/api/admin/site-config/aboutAssociation`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aboutEditorToken}` },
      body: JSON.stringify({ sectionHeading: 'Updated KDWA Association Heading' }),
    });
    assert.equal(editAssocRes.status, 200);
    const savedAssoc = (await editAssocRes.json()).aboutAssociation;
    assert.equal(savedAssoc.sectionHeading, 'Updated KDWA Association Heading');
    assert.ok(Array.isArray(savedAssoc.detailSections) && savedAssoc.detailSections.length > 0);

    const editWushuRes = await fetch(`${baseUrl}/api/admin/site-config/aboutWushu`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${aboutEditorToken}` },
      body: JSON.stringify({ sectionHeading: 'Updated About Wushu Heading' }),
    });
    assert.equal(editWushuRes.status, 200);
    const savedWushu = (await editWushuRes.json()).aboutWushu;
    assert.equal(savedWushu.sectionHeading, 'Updated About Wushu Heading');
    assert.ok(Array.isArray(savedWushu.detailSections) && savedWushu.detailSections.length > 0);
  } finally {
    server.close();
  }
});

test('B2: PUT never updates isVisible and POST honors isVisible only with matching .hide permission', async () => {
  const { server, baseUrl, writerToken, editorToken } = await startAdminTestServer();
  try {
    // 1. Writer with news.create (without news.hide) attempts to create a hidden item -> defaults to visible
    const createNoHideRes = await fetch(`${baseUrl}/api/admin/news`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${writerToken}` },
      body: JSON.stringify({
        id: 'news-writer-item',
        headline: 'Writer News Item',
        publishDate: '2026-12-25',
        category: 'General',
        whereToShow: 'News Page Only',
        shortSummary: 'Writer summary.',
        isVisible: false,
      }),
    });
    assert.equal(createNoHideRes.status, 201);
    const createdByWriter = await createNoHideRes.json();
    assert.equal(createdByWriter.isVisible, true);

    // 2. Writer with news.edit (without news.hide) sends PUT with isVisible: false -> item stays visible
    const putNoHideRes = await fetch(`${baseUrl}/api/admin/news/news-writer-item`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${writerToken}` },
      body: JSON.stringify({
        headline: 'Writer News Item Edited',
        isVisible: false,
      }),
    });
    assert.equal(putNoHideRes.status, 200);
    const updatedByWriter = await putNoHideRes.json();
    assert.equal(updatedByWriter.headline, 'Writer News Item Edited');
    assert.equal(updatedByWriter.isVisible, true);

    // 3. Even a user WITH news.hide cannot change isVisible via PUT (must use PATCH .../visibility)
    const putWithHideRes = await fetch(`${baseUrl}/api/admin/news/news-writer-item`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${editorToken}` },
      body: JSON.stringify({
        headline: 'Editor News Item Edited',
        isVisible: false,
      }),
    });
    assert.equal(putWithHideRes.status, 200);
    assert.equal((await putWithHideRes.json()).isVisible, true);

    // 4. User WITH news.create and news.hide CAN create an initially hidden item
    const createWithHideRes = await fetch(`${baseUrl}/api/admin/news`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${editorToken}` },
      body: JSON.stringify({
        id: 'news-editor-hidden',
        headline: 'Editor Draft Hidden News',
        publishDate: '2026-12-25',
        category: 'General',
        whereToShow: 'News Page Only',
        shortSummary: 'Hidden draft.',
        isVisible: false,
      }),
    });
    assert.equal(createWithHideRes.status, 201);
    const createdByEditor = await createWithHideRes.json();
    assert.equal(createdByEditor.isVisible, false);

    // 5. Gallery-media with photos.edit (without photos.hide) cannot hide via PUT
    const putPhotoNoHide = await fetch(`${baseUrl}/api/admin/gallery-media/photo-1`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${editorToken}` },
      body: JSON.stringify({
        title: 'Opening March Edited',
        albumIds: ['championships'],
        isVisible: false,
      }),
    });
    assert.equal(putPhotoNoHide.status, 200);
    const updatedPhoto = await putPhotoNoHide.json();
    assert.equal(updatedPhoto.title, 'Opening March Edited');
    assert.equal(updatedPhoto.isVisible, true);
  } finally {
    server.close();
  }
});

test('F4: Dojos enforce Member headCoachId, strip headCoachName, and block showing incomplete drafts', async () => {
  const { server, baseUrl, stores } = await startAdminTestServer();
  const dojoAdminToken = signAuthToken(
    {
      id: 'dojo-admin',
      email: 'dojos@keonjharwushu.org',
      role: 'district_admin',
      permissions: ['dojos.view', 'dojos.create', 'dojos.edit', 'dojos.hide'],
    },
    { jwtSecret: TEST_SECRET },
  );

  try {
    await stores.members.create({
      id: 'member-coach-1',
      fullName: 'Coach Anita',
      roleCategory: 'District Coaches',
      isVisible: true,
    });

    await stores.dojos.create({
      id: 'dojo-incomplete-draft',
      key: 'incomplete-draft',
      dojoName: 'Incomplete Draft Dojo',
      fullName: 'Incomplete Draft Dojo',
      townArea: 'Champua',
      headCoachId: '',
      trainingStyles: [],
      dojoPhoto: '',
      fullAddress: 'Main Road, Champua',
      shortMapLabel: '',
      isVisible: false,
    });

    // 1. Cannot toggle incomplete hidden dojo to visible
    const showIncomplete = await fetch(`${baseUrl}/api/admin/dojos/dojo-incomplete-draft/visibility`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${dojoAdminToken}` },
      body: JSON.stringify({ isVisible: true }),
    });
    assert.equal(showIncomplete.status, 400);

    // 2. Rejects invalid headCoachId on PUT
    const badCoachPut = await fetch(`${baseUrl}/api/admin/dojos/dojo-incomplete-draft`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${dojoAdminToken}` },
      body: JSON.stringify({ headCoachId: 'nonexistent-member' }),
    });
    assert.equal(badCoachPut.status, 400);

    // 3. Updating with valid Member headCoachId + required details strips headCoachName and allows showing
    const completePut = await fetch(`${baseUrl}/api/admin/dojos/dojo-incomplete-draft`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${dojoAdminToken}` },
      body: JSON.stringify({
        headCoachId: 'member-coach-1',
        headCoachName: 'Should Be Stripped',
        trainingStyles: ['Taolu'],
        dojoPhoto: 'dojos/champua.webp',
        shortMapLabel: 'Champua Hall',
      }),
    });
    assert.equal(completePut.status, 200);
    const updatedDojo = await completePut.json();
    assert.equal(updatedDojo.headCoachId, 'member-coach-1');
    assert.equal(updatedDojo.headCoachName, undefined);

    const showComplete = await fetch(`${baseUrl}/api/admin/dojos/dojo-incomplete-draft/visibility`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${dojoAdminToken}` },
      body: JSON.stringify({ isVisible: true }),
    });
    assert.equal(showComplete.status, 200);
    assert.equal((await showComplete.json()).isVisible, true);

    // 4. PATCH visibility without dojos.hide returns 403
    const dojoNoHideToken = signAuthToken(
      {
        id: 'dojo-editor-no-hide',
        email: 'dojos-nohide@keonjharwushu.org',
        role: 'district_admin',
        permissions: ['dojos.view', 'dojos.create', 'dojos.edit'],
      },
      { jwtSecret: TEST_SECRET },
    );
    const patchNoHide = await fetch(`${baseUrl}/api/admin/dojos/dojo-incomplete-draft/visibility`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${dojoNoHideToken}` },
      body: JSON.stringify({ isVisible: false }),
    });
    assert.equal(patchNoHide.status, 403);

    // 5. POST /api/admin/dojos enforces completeness for visible dojos, validates headCoachId, allows hidden draft, and strips headCoachName
    const postIncompleteVisible = await fetch(`${baseUrl}/api/admin/dojos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${dojoAdminToken}` },
      body: JSON.stringify({
        key: 'post-incomplete',
        dojoName: 'Post Incomplete',
        fullName: 'Post Incomplete Dojo',
        townArea: 'Champua',
        fullAddress: 'Main Road',
        isVisible: true,
      }),
    });
    assert.equal(postIncompleteVisible.status, 400);

    const postBadCoach = await fetch(`${baseUrl}/api/admin/dojos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${dojoAdminToken}` },
      body: JSON.stringify({
        key: 'post-bad-coach',
        dojoName: 'Post Bad Coach',
        fullName: 'Post Bad Coach Dojo',
        townArea: 'Champua',
        headCoachId: 'missing-member',
        trainingStyles: ['Taolu'],
        dojoPhoto: 'dojos/champua.webp',
        fullAddress: 'Main Road',
        shortMapLabel: 'Champua',
        isVisible: false,
      }),
    });
    assert.equal(postBadCoach.status, 400);

    const postHiddenDraft = await fetch(`${baseUrl}/api/admin/dojos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${dojoAdminToken}` },
      body: JSON.stringify({
        key: 'post-hidden-draft',
        dojoName: 'Post Hidden Draft',
        fullName: 'Post Hidden Draft Dojo',
        townArea: 'Champua',
        headCoachName: 'Should Be Stripped',
        fullAddress: 'Main Road',
        isVisible: false,
      }),
    });
    assert.equal(postHiddenDraft.status, 201);
    const createdDraft = await postHiddenDraft.json();
    assert.equal(createdDraft.isVisible, false);
    assert.equal(createdDraft.headCoachName, undefined);
  } finally {
    server.close();
  }
});
