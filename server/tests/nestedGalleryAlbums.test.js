import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { signAuthToken } from '../src/middleware/auth.js';
import GalleryAlbum from '../src/models/GalleryAlbum.js';
import { BASELINE_SITE_CONFIG } from '../src/seed/baselineConfigData.js';
import { createPublicDataService } from '../src/services/publicDataService.js';

const TEST_SECRET = 'kdwa-nested-albums-test-secret';

function createMemoryStore(initial = []) {
  const items = initial.map((item) => ({ ...item }));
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

test('GalleryAlbum schema defaults parentAlbumId to null and normalizes empty strings', async () => {
  const omitted = new GalleryAlbum({
    id: 'alb-top',
    albumName: 'District Championships',
    albumCoverPhoto: 'events/cover.webp',
  });
  await omitted.validate();
  assert.equal(omitted.parentAlbumId, null);

  const blank = new GalleryAlbum({
    id: 'alb-blank',
    albumName: 'Training & Camps',
    albumCoverPhoto: 'events/cover.webp',
    parentAlbumId: '   ',
  });
  await blank.validate();
  assert.equal(blank.parentAlbumId, null);

  const sub = new GalleryAlbum({
    id: 'alb-sub',
    albumName: 'March 2026 Championship',
    albumCoverPhoto: 'events/cover.webp',
    parentAlbumId: 'alb-top',
  });
  await sub.validate();
  assert.equal(sub.parentAlbumId, 'alb-top');
});

test('Admin gallery-albums enforces 2-level hierarchy validation and child/media delete safeguards', async () => {
  const albumStore = createMemoryStore([
    {
      id: 'championships',
      albumName: 'District Championships',
      albumCoverPhoto: 'events/cover.webp',
      isVisible: true,
    },
    {
      id: 'camps',
      albumName: 'Training & Camps',
      albumCoverPhoto: 'events/camp.webp',
      parentAlbumId: null,
      isVisible: true,
    },
  ]);
  const mediaStore = createMemoryStore([
    {
      id: 'media-1',
      albumIds: ['camps'],
      albumId: 'camps',
      mediaType: 'photo',
      title: 'Camp Photo',
      captureDate: '2026-03-01',
      mediaUrl: 'events/camp.webp',
      isVisible: true,
    },
  ]);

  const adminUser = {
    id: 'admin-1',
    role: 'district_admin',
    isActive: true,
    tokenVersion: 0,
    permissions: ['gallery.view', 'gallery.create', 'gallery.edit', 'gallery.delete'],
  };
  const app = createApp({
    authDeps: { jwtSecret: TEST_SECRET, findUserById: async (id) => (id === adminUser.id ? adminUser : null) },
    adminDeps: {
      stores: {
        'gallery-albums': albumStore,
        'gallery-media': mediaStore,
      },
    },
  });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const token = signAuthToken({ id: adminUser.id, role: adminUser.role, tokenVersion: 0 }, { jwtSecret: TEST_SECRET });
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  try {
    // 1. Blank parentAlbumId normalizes to null on create
    const topRes = await fetch(`${baseUrl}/api/admin/gallery-albums`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        id: 'empty-top',
        albumName: 'Empty Top',
        albumCoverPhoto: 'events/top.webp',
        parentAlbumId: '  ',
      }),
    });
    assert.equal(topRes.status, 201);
    assert.equal((await topRes.json()).parentAlbumId, null);

    // 2. Valid sub-album creation under top-level album
    const subRes = await fetch(`${baseUrl}/api/admin/gallery-albums`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        id: 'march-2026',
        albumName: 'March 2026 Championship',
        albumCoverPhoto: 'events/march.webp',
        parentAlbumId: 'championships',
      }),
    });
    assert.equal(subRes.status, 201);
    assert.equal((await subRes.json()).parentAlbumId, 'championships');

    // 3. Reject nonexistent parentAlbumId
    const missingParentRes = await fetch(`${baseUrl}/api/admin/gallery-albums`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        id: 'orphan-sub',
        albumName: 'Orphan',
        albumCoverPhoto: 'events/o.webp',
        parentAlbumId: 'does-not-exist',
      }),
    });
    assert.equal(missingParentRes.status, 400);

    // 4. Reject sub-album as parent (max depth = 2)
    const grandChildRes = await fetch(`${baseUrl}/api/admin/gallery-albums`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        id: 'too-deep',
        albumName: 'Day 1',
        albumCoverPhoto: 'events/d1.webp',
        parentAlbumId: 'march-2026',
      }),
    });
    assert.equal(grandChildRes.status, 400);

    // 5. Reject self-parenting on update
    const selfParentRes = await fetch(`${baseUrl}/api/admin/gallery-albums/championships`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ parentAlbumId: 'championships' }),
    });
    assert.equal(selfParentRes.status, 400);

    // 6. Reject demoting a parent album that already has sub-albums
    const demoteRes = await fetch(`${baseUrl}/api/admin/gallery-albums/championships`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ parentAlbumId: 'camps' }),
    });
    assert.equal(demoteRes.status, 400);

    // 7. Block deleting parent album with sub-albums (409)
    const delParentWithChild = await fetch(`${baseUrl}/api/admin/gallery-albums/championships`, {
      method: 'DELETE',
      headers,
    });
    assert.equal(delParentWithChild.status, 409);

    // 8. Existing media delete safeguard still blocks deleting album with media (409)
    const delWithMedia = await fetch(`${baseUrl}/api/admin/gallery-albums/camps`, {
      method: 'DELETE',
      headers,
    });
    assert.equal(delWithMedia.status, 409);

    // 8b. Updating a sub-album's name without parentAlbumId preserves its parent
    const renameSubRes = await fetch(`${baseUrl}/api/admin/gallery-albums/march-2026`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ albumName: 'March 2026 Renamed' }),
    });
    assert.equal(renameSubRes.status, 200);
    assert.equal((await renameSubRes.json()).parentAlbumId, 'championships');

    // 8c. Clearing parentAlbumId with empty string promotes sub-album to top-level
    const promoteRes = await fetch(`${baseUrl}/api/admin/gallery-albums/march-2026`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ parentAlbumId: '' }),
    });
    assert.equal(promoteRes.status, 200);
    assert.equal((await promoteRes.json()).parentAlbumId, null);

    // 9. Deleting empty sub-album succeeds, then deleting empty parent succeeds
    const delSub = await fetch(`${baseUrl}/api/admin/gallery-albums/march-2026`, {
      method: 'DELETE',
      headers,
    });
    assert.equal(delSub.status, 200);

    const delParentNowEmpty = await fetch(`${baseUrl}/api/admin/gallery-albums/championships`, {
      method: 'DELETE',
      headers,
    });
    assert.equal(delParentNowEmpty.status, 200);
  } finally {
    server.close();
  }
});

test('Public gallery aggregates parent/sub-album media without duplicates and respects visibility', async () => {
  const albums = [
    // Legacy flat album without parentAlbumId property
    { id: 'legacy-top', albumName: 'Legacy Flat Album', albumCoverPhoto: 'events/legacy.webp', isVisible: true },
    { id: 'championships', albumName: 'District Championships', albumCoverPhoto: 'events/champ.webp', isVisible: true },
    {
      id: 'march-2026',
      albumName: 'March 2026 Championship',
      albumCoverPhoto: 'events/march.webp',
      parentAlbumId: 'championships',
      isVisible: true,
    },
    {
      id: 'oct-2026',
      albumName: 'October 2026 Championship',
      albumCoverPhoto: 'events/oct.webp',
      parentAlbumId: 'championships',
      isVisible: true,
    },
    {
      id: 'hidden-sub',
      albumName: 'Hidden Sub',
      albumCoverPhoto: 'events/h.webp',
      parentAlbumId: 'championships',
      isVisible: false,
    },
    { id: 'hidden-parent', albumName: 'Hidden Parent', albumCoverPhoto: 'events/hp.webp', isVisible: false },
    {
      id: 'sub-of-hidden-parent',
      albumName: 'Child of Hidden Parent',
      albumCoverPhoto: 'events/chp.webp',
      parentAlbumId: 'hidden-parent',
      isVisible: true,
    },
  ];

  const media = [
    {
      id: 'p-direct',
      albumIds: ['championships'],
      mediaType: 'photo',
      title: 'Direct Parent Photo',
      captureDate: '2026-03-01',
      mediaUrl: 'events/p1.webp',
      isVisible: true,
    },
    {
      id: 'p-shared-parent-sub',
      albumIds: ['championships', 'march-2026', 'oct-2026'],
      mediaType: 'photo',
      title: 'Shared Across Parent and Sub-albums',
      captureDate: '2026-03-02',
      mediaUrl: 'events/p2.webp',
      isVisible: true,
    },
    {
      id: 'v-sub-only',
      albumIds: ['oct-2026'],
      mediaType: 'video',
      title: 'October Highlight Video',
      captureDate: '2026-10-10',
      mediaUrl: 'events/v1.webp',
      videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
      isVisible: true,
    },
    {
      id: 'p-hidden-sub-only',
      albumIds: ['hidden-sub'],
      mediaType: 'photo',
      title: 'Hidden Sub Photo',
      captureDate: '2026-04-01',
      mediaUrl: 'events/hs.webp',
      isVisible: true,
    },
    {
      id: 'p-hidden-sub-shared-visible',
      albumIds: ['hidden-sub', 'legacy-top'],
      mediaType: 'photo',
      title: 'Shared With Visible Album',
      captureDate: '2026-04-02',
      mediaUrl: 'events/hs-shared.webp',
      isVisible: true,
    },
    {
      id: 'v-hidden-parent-sub',
      albumIds: ['sub-of-hidden-parent'],
      mediaType: 'video',
      title: 'Video under hidden parent',
      captureDate: '2026-05-01',
      mediaUrl: 'events/hpv.webp',
      videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
      isVisible: true,
    },
  ];

  const publicService = createPublicDataService({
    getSiteConfig: async () => BASELINE_SITE_CONFIG,
    getTestimonials: async () => [],
    getNews: async () => [],
    getEvents: async () => [],
    getDojos: async () => [],
    getAlbums: async () => albums.filter((a) => a.isVisible !== false),
    getMedia: async () => media.filter((m) => m.isVisible !== false),
    getAchievements: async () => [],
    getMembers: async () => [],
    getSponsors: async () => [],
    getFaqs: async () => [],
  });

  const app = createApp({ publicService });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const galleryRes = await fetch(`${baseUrl}/api/public/gallery`);
    assert.equal(galleryRes.status, 200);
    const gallery = await galleryRes.json();

    // Hidden parent's sub-album is excluded even though its own isVisible is true
    const albumIds = gallery.albums.map((a) => a.id);
    assert.equal(albumIds.includes('sub-of-hidden-parent'), false);
    assert.equal(albumIds.includes('hidden-sub'), false);

    // Legacy flat album remains top-level and still surfaces media shared with a hidden sub-album
    const legacy = gallery.albums.find((a) => a.id === 'legacy-top');
    assert.equal(legacy.parentAlbumId, null);
    assert.deepEqual(
      legacy.items.map((i) => i.id),
      ['p-hidden-sub-shared-visible'],
    );

    // Parent album aggregates direct + visible sub-albums without duplicates
    const parent = gallery.albums.find((a) => a.id === 'championships');
    assert.deepEqual(
      parent.items.map((i) => i.id),
      ['p-direct', 'p-shared-parent-sub', 'v-sub-only'],
    );
    assert.equal(parent.photosCount, 2);
    assert.equal(parent.videosCount, 1);
    assert.deepEqual(parent.subAlbumIds, ['march-2026', 'oct-2026']);

    // Filtering by parent album returns deduplicated aggregated media
    const parentMediaRes = await fetch(`${baseUrl}/api/public/gallery?albumId=championships`);
    const parentMedia = (await parentMediaRes.json()).media;
    assert.deepEqual(
      parentMedia.map((m) => m.id),
      ['p-direct', 'p-shared-parent-sub', 'v-sub-only'],
    );

    // Filtering by sub-album returns only its direct media
    const subMediaRes = await fetch(`${baseUrl}/api/public/gallery?albumId=march-2026`);
    const subMedia = (await subMediaRes.json()).media;
    assert.deepEqual(
      subMedia.map((m) => m.id),
      ['p-shared-parent-sub'],
    );

    // Homepage preview only includes top-level albums; hidden parent's sub-album video is excluded
    const homeRes = await fetch(`${baseUrl}/api/public/home`);
    assert.equal(homeRes.status, 200);
    const home = await homeRes.json();
    assert.deepEqual(
      home.galleryPreviewAlbums.map((a) => a.id),
      ['legacy-top', 'championships'],
    );
    assert.deepEqual(
      home.videoHighlights.map((v) => v.id),
      ['v-sub-only'],
    );
  } finally {
    server.close();
  }
});
