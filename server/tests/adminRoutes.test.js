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
      items.push(payload);
      return payload;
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

  const app = createApp({
    authDeps: {
      jwtSecret: TEST_SECRET,
      findUserById: async (id) => users.get(id) || null,
    },
    adminDeps: {
      stores: {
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
      },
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
  const ownerToken = signAuthToken(users.get('platform-owner'), { jwtSecret: TEST_SECRET });

  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}`, editorToken, ownerToken });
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
