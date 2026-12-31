import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { signAuthToken } from '../src/middleware/auth.js';
import GalleryMedia from '../src/models/GalleryMedia.js';
import { migrateGalleryMediaRecords } from '../src/seed/seedData.js';
import { BASELINE_GALLERY_ALBUMS, BASELINE_GALLERY_MEDIA } from '../src/seed/baselineGalleryData.js';
import { buildCloudinarySignature, uploadPhotoToCloudinary } from '../src/services/cloudinaryService.js';
import { createPublicDataService } from '../src/services/publicDataService.js';
import { createMemoryCollectionStore, startTestServer } from './helpers/httpTestUtils.js';

const TEST_SECRET = 'kdwa-cloudinary-gallery-test-secret';
const TINY_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

test('buildCloudinarySignature & uploadPhotoToCloudinary handle signed upload without leaking secrets', async () => {
  const sig = buildCloudinarySignature(
    { folder: 'kdwa-gallery', public_id: 'test', timestamp: 1700000000 },
    'my-secret',
  );
  assert.equal(sig.length, 40);

  await assert.rejects(
    () =>
      uploadPhotoToCloudinary({
        dataUrl: TINY_PNG_DATA_URL,
        env: {},
      }),
    /not configured/i,
  );

  await assert.rejects(
    () =>
      uploadPhotoToCloudinary({
        dataUrl: 'https://example.com/not-data-uri.png',
        env: { CLOUDINARY_CLOUD_NAME: 'kdwa', CLOUDINARY_API_KEY: 'key', CLOUDINARY_API_SECRET: 'sec' },
      }),
    /valid JPG, PNG, WebP, or GIF/i,
  );

  let capturedUrl = '';
  let capturedBody = '';
  const uploaded = await uploadPhotoToCloudinary({
    dataUrl: TINY_PNG_DATA_URL,
    fileName: 'Wushu Gold Ceremony.png',
    env: { CLOUDINARY_CLOUD_NAME: 'kdwa-cloud', CLOUDINARY_API_KEY: 'pub-key', CLOUDINARY_API_SECRET: 'top-secret' },
    fetchImpl: async (url, init) => {
      capturedUrl = url;
      capturedBody = String(init.body);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          secure_url: 'https://res.cloudinary.com/kdwa-cloud/image/upload/v1/kdwa-gallery/wushu-gold.webp',
          public_id: 'kdwa-gallery/wushu-gold',
          asset_id: 'asset-123',
          width: 1200,
          height: 800,
          format: 'png',
          bytes: 68,
        }),
      };
    },
  });

  assert.equal(capturedUrl, 'https://api.cloudinary.com/v1_1/kdwa-cloud/image/upload');
  assert.ok(!capturedBody.includes('top-secret'));
  assert.equal(uploaded.mediaProvider, 'cloudinary');
  assert.equal(uploaded.cloudinaryPublicId, 'kdwa-gallery/wushu-gold');
  assert.match(uploaded.mediaUrl, /^https:\/\/res\.cloudinary\.com/);
});

test('GalleryMedia model enforces non-empty albumIds and syncs legacy albumId', async () => {
  const multi = new GalleryMedia({
    id: 'gal-shared-1',
    albumIds: ['championships', 'squad', 'championships'],
    mediaType: 'photo',
    title: 'Multi-Album State Squad Photo',
    captureDate: '2026-12-10',
    mediaUrl: 'https://res.cloudinary.com/kdwa-cloud/image/upload/v1/kdwa-gallery/shared.webp',
    cloudinaryPublicId: 'kdwa-gallery/shared',
  });
  await multi.validate();
  assert.deepEqual(multi.albumIds, ['championships', 'squad']);
  assert.equal(multi.albumId, 'championships');
  assert.equal(multi.mediaProvider, 'cloudinary');

  const emptyAlbums = new GalleryMedia({
    id: 'gal-no-album',
    mediaType: 'photo',
    title: 'Orphan Photo',
    captureDate: '2026-12-10',
    mediaUrl: 'events/district-championship-arena.webp',
  });
  await assert.rejects(
    () => emptyAlbums.validate(),
    (err) => Boolean(err?.errors.albumIds),
  );
});

test('migrateGalleryMediaRecords upgrades legacy single-album records safely', async () => {
  const legacyDocs = [
    { _id: 'db-1', id: 'gal-old-1', albumId: 'camps', mediaType: 'photo', mediaUrl: 'news/winter-taolu-camp.webp' },
    {
      _id: 'db-2',
      id: 'gal-old-2',
      albumId: 'championships',
      mediaType: 'video',
      mediaUrl: 'gallery/changquan-taolu-routine.webp',
      videoUrl: 'https://youtu.be/abc12345',
    },
  ];
  const updates = [];
  const count = await migrateGalleryMediaRecords({
    find: () => ({ lean: async () => legacyDocs }),
    updateOne: async (filter, update) => {
      updates.push({ filter, update });
    },
  });

  assert.equal(count, 2);
  assert.deepEqual(updates[0].update.$set.albumIds, ['camps']);
  assert.equal(updates[0].update.$set.mediaProvider, 'local');
  assert.deepEqual(updates[1].update.$set.albumIds, ['championships']);
  assert.equal(updates[1].update.$set.mediaProvider, 'youtube');
});

test('Multi-album Cloudinary photos work end-to-end across upload, album filtering, deduplication, and cleanup', async () => {
  const mediaStore = createMemoryCollectionStore(BASELINE_GALLERY_MEDIA);
  const destroyedPublicIds = [];
  const users = new Map([
    [
      'photo-admin',
      {
        id: 'photo-admin',
        name: 'Media Volunteer',
        email: 'media@keonjharwushu.org',
        role: 'district_admin',
        permissions: ['photos.view', 'photos.create', 'photos.edit', 'photos.delete', 'gallery.view'],
        isActive: true,
      },
    ],
    [
      'viewer-only',
      {
        id: 'viewer-only',
        name: 'Inbox Only',
        email: 'inbox@keonjharwushu.org',
        role: 'district_admin',
        permissions: ['messages.view'],
        isActive: true,
      },
    ],
  ]);

  const publicService = createPublicDataService({
    getAlbums: async () => BASELINE_GALLERY_ALBUMS,
    getMedia: async () => (await mediaStore.list()).filter((m) => m.isVisible !== false),
  });

  const app = createApp({
    publicService,
    authDeps: { jwtSecret: TEST_SECRET, findUserById: async (id) => users.get(id) || null },
    adminDeps: {
      stores: { 'gallery-media': mediaStore },
      cloudinaryDeps: {
        isCloudinaryConfigured: () => true,
        uploadPhotoToCloudinary: async ({ fileName }) => ({
          mediaUrl: `https://res.cloudinary.com/kdwa-cloud/image/upload/v1/kdwa-gallery/${fileName}`,
          cloudinaryPublicId: `kdwa-gallery/${fileName}`,
          cloudinaryAssetId: 'asset-xyz',
          mediaProvider: 'cloudinary',
        }),
        destroyCloudinaryAsset: async ({ publicId }) => {
          destroyedPublicIds.push(publicId);
          return { destroyed: true };
        },
      },
    },
  });

  const { baseUrl, close } = await startTestServer(app);
  try {
    const mediaToken = signAuthToken({ id: 'photo-admin', role: 'district_admin' }, { jwtSecret: TEST_SECRET });
    const deniedToken = signAuthToken({ id: 'viewer-only', role: 'district_admin' }, { jwtSecret: TEST_SECRET });

    // Non-photo user gets 403 on Cloudinary status & upload
    const deniedRes = await fetch(`${baseUrl}/api/admin/media/upload-photo`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${deniedToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl: TINY_PNG_DATA_URL, fileName: 'denied.png' }),
    });
    assert.equal(deniedRes.status, 403);

    // Status exposes only boolean flag, never secrets
    const statusRes = await fetch(`${baseUrl}/api/admin/media/cloudinary-status`, {
      headers: { Authorization: `Bearer ${mediaToken}` },
    });
    assert.equal(statusRes.status, 200);
    assert.deepEqual(await statusRes.json(), { configured: true });

    // Upload once to Cloudinary
    const uploadRes = await fetch(`${baseUrl}/api/admin/media/upload-photo`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${mediaToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl: TINY_PNG_DATA_URL, fileName: 'keonjhar-podium.webp' }),
    });
    assert.equal(uploadRes.status, 201);
    const uploaded = await uploadRes.json();

    // Assign single uploaded photo to TWO albums: championships & squad
    const createRes = await fetch(`${baseUrl}/api/admin/gallery-media`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${mediaToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 'gal-shared-podium',
        albumIds: ['championships', 'squad'],
        mediaType: 'photo',
        title: 'Shared Podium Winner',
        altText: 'Wushu athlete on podium in Keonjhar',
        captureDate: '2026-12-12',
        mediaUrl: uploaded.mediaUrl,
        mediaProvider: uploaded.mediaProvider,
        cloudinaryPublicId: uploaded.cloudinaryPublicId,
        cloudinaryAssetId: uploaded.cloudinaryAssetId,
      }),
    });
    assert.equal(createRes.status, 201);

    // Verify each album displays ONLY its assigned photos, sharing one file across championships & squad
    const champGallery = await (await fetch(`${baseUrl}/api/public/gallery?albumId=championships`)).json();
    const squadGallery = await (await fetch(`${baseUrl}/api/public/gallery?albumId=squad`)).json();
    const campsGallery = await (await fetch(`${baseUrl}/api/public/gallery?albumId=camps`)).json();
    const allGallery = await (await fetch(`${baseUrl}/api/public/gallery`)).json();

    assert.ok(champGallery.media.some((m) => m.id === 'gal-shared-podium'));
    assert.ok(squadGallery.media.some((m) => m.id === 'gal-shared-podium'));
    assert.ok(!campsGallery.media.some((m) => m.id === 'gal-shared-podium'));
    // In All Albums view, shared photo appears once (deduplicated) rather than twice
    assert.equal(allGallery.media.filter((m) => m.id === 'gal-shared-podium').length, 1);

    // Reassign to camps ONLY via PUT without duplicating or wiping cloudinaryPublicId
    const putRes = await fetch(`${baseUrl}/api/admin/gallery-media/gal-shared-podium`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${mediaToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ albumIds: ['camps'] }),
    });
    assert.equal(putRes.status, 200);
    const campsAfter = await (await fetch(`${baseUrl}/api/public/gallery?albumId=camps`)).json();
    const squadAfter = await (await fetch(`${baseUrl}/api/public/gallery?albumId=squad`)).json();
    assert.ok(campsAfter.media.some((m) => m.id === 'gal-shared-podium'));
    assert.ok(!squadAfter.media.some((m) => m.id === 'gal-shared-podium'));

    // Deleting the media item triggers best-effort Cloudinary cleanup
    const delRes = await fetch(`${baseUrl}/api/admin/gallery-media/gal-shared-podium`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${mediaToken}` },
    });
    assert.equal(delRes.status, 200);
    assert.deepEqual(destroyedPublicIds, ['kdwa-gallery/keonjhar-podium.webp']);
  } finally {
    close();
  }
});

test('POST /api/admin/media/upload-photo ignores client-supplied folder and uses server default', async () => {
  let receivedFolder = 'unset';
  const app = createApp({
    authDeps: {
      jwtSecret: TEST_SECRET,
      findUserById: async (id) =>
        id === 'photo-admin' ? { id, role: 'district_admin', permissions: ['photos.create'] } : null,
    },
    adminDeps: {
      cloudinaryDeps: {
        uploadPhotoToCloudinary: async ({ folder }) => {
          receivedFolder = folder;
          return {
            mediaUrl: 'https://res.cloudinary.com/kdwa-cloud/image/upload/v1/kdwa-gallery/test.webp',
            cloudinaryPublicId: 'kdwa-gallery/test',
            mediaProvider: 'cloudinary',
          };
        },
      },
    },
  });
  const { baseUrl, close } = await startTestServer(app);
  try {
    const token = signAuthToken({ id: 'photo-admin', role: 'district_admin' }, { jwtSecret: TEST_SECRET });
    const res = await fetch(`${baseUrl}/api/admin/media/upload-photo`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl: TINY_PNG_DATA_URL, fileName: 'test.png', folder: 'attacker-folder' }),
    });
    assert.equal(res.status, 201);
    assert.equal(receivedFolder, undefined);
  } finally {
    close();
  }
});
