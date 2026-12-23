import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { signAuthToken } from '../src/middleware/auth.js';
import GalleryMedia from '../src/models/GalleryMedia.js';
import { migrateGalleryMediaRecords } from '../src/seed/seedData.js';
import { BASELINE_GALLERY_ALBUMS, BASELINE_GALLERY_MEDIA } from '../src/seed/baselineGalleryData.js';
import {
  buildCloudinarySignature,
  uploadPhotoToCloudinary,
  uploadVideoToCloudinary,
} from '../src/services/cloudinaryService.js';
import { createPublicDataService } from '../src/services/publicDataService.js';
import { isCloudinaryAssetReferenced, safeDestroyCloudinaryAsset } from '../src/utils/assetSafety.js';

const TEST_SECRET = 'kdwa-cloudinary-gallery-test-secret';
const TINY_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

function createMemoryMediaStore(initial = []) {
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
  const mediaStore = createMemoryMediaStore(BASELINE_GALLERY_MEDIA);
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

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;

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
    server.close();
  }
});

test('Cloudinary video upload, YouTube & Cloudinary videos, independent thumbnails, media library, and cross-collection asset safety', async () => {
  const tinyMp4 = Buffer.from('000000206674797069736f6d', 'hex');
  await assert.rejects(
    () =>
      uploadVideoToCloudinary({
        buffer: tinyMp4,
        mimeType: 'text/plain',
        env: { CLOUDINARY_CLOUD_NAME: 'kdwa', CLOUDINARY_API_KEY: 'key', CLOUDINARY_API_SECRET: 'sec' },
      }),
    /Unsupported video format/i,
  );
  await assert.rejects(
    () =>
      uploadVideoToCloudinary({
        buffer: Buffer.alloc(0),
        mimeType: 'video/mp4',
        env: { CLOUDINARY_CLOUD_NAME: 'kdwa', CLOUDINARY_API_KEY: 'key', CLOUDINARY_API_SECRET: 'sec' },
      }),
    /larger than 0 bytes/i,
  );

  const uploadedVideo = await uploadVideoToCloudinary({
    buffer: tinyMp4,
    mimeType: 'video/mp4',
    fileName: 'Wushu Finals.mp4',
    env: { CLOUDINARY_CLOUD_NAME: 'kdwa-cloud', CLOUDINARY_API_KEY: 'key', CLOUDINARY_API_SECRET: 'sec' },
    fetchImpl: async (url, init) => {
      assert.match(url, /\/video\/upload$/);
      assert.ok(init.body instanceof FormData);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          secure_url: 'https://res.cloudinary.com/kdwa-cloud/video/upload/v1/kdwa-gallery/videos/wushu-finals.mp4',
          public_id: 'kdwa-gallery/videos/wushu-finals',
          asset_id: 'vid-asset-1',
          format: 'mp4',
          bytes: tinyMp4.byteLength,
          duration: 18.5,
        }),
      };
    },
  });
  assert.equal(uploadedVideo.videoSource, 'cloudinary');
  assert.match(uploadedVideo.generatedThumbnailUrl, /\/video\/upload\/so_auto,f_jpg,w_800\//);

  const mediaStore = createMemoryMediaStore([
    {
      id: 'gal-legacy-yt',
      albumIds: ['championships'],
      mediaType: 'video',
      title: 'Legacy YouTube Video',
      captureDate: '2026-01-10',
      mediaUrl: 'events/district-championship-arena.webp',
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      isVisible: true,
    },
  ]);
  const newsStore = createMemoryMediaStore([
    {
      id: 'news-shared-thumb',
      headline: 'Shared Thumb News',
      publishDate: '2026-12-20',
      category: 'General',
      whereToShow: 'News Page Only',
      coverPhoto: 'https://res.cloudinary.com/kdwa-cloud/image/upload/v1/kdwa-gallery/shared-thumb.webp',
    },
  ]);
  const destroyedAssets = [];
  const auditEntries = [];
  const users = new Map([
    [
      'vid-admin',
      {
        id: 'vid-admin',
        role: 'district_admin',
        permissions: ['videos.view', 'videos.create', 'videos.edit', 'videos.delete', 'photos.view', 'photos.create'],
      },
    ],
    ['no-vid', { id: 'no-vid', role: 'district_admin', permissions: ['photos.view'] }],
  ]);

  const app = createApp({
    authDeps: {
      jwtSecret: TEST_SECRET,
      findUserById: async (id) => users.get(id) || null,
    },
    adminDeps: {
      stores: { 'gallery-media': mediaStore, news: newsStore },
      auditLogger: { record: async (entry) => auditEntries.push(entry) },
      cloudinaryDeps: {
        uploadVideoToCloudinary: async ({ buffer, mimeType }) => {
          if (mimeType !== 'video/mp4') {
            const err = new Error('Unsupported video format. Allowed formats: MP4, WebM, MOV.');
            err.statusCode = 400;
            throw err;
          }
          return {
            videoUrl: 'https://res.cloudinary.com/kdwa-cloud/video/upload/v2/kdwa-gallery/videos/new-clip.mp4',
            videoSource: 'cloudinary',
            videoCloudinaryPublicId: 'kdwa-gallery/videos/new-clip',
            videoCloudinaryAssetId: 'vid-2',
            generatedThumbnailUrl:
              'https://res.cloudinary.com/kdwa-cloud/video/upload/so_auto,f_jpg,w_800/kdwa-gallery/videos/new-clip.jpg',
            videoMeta: { bytes: buffer.byteLength, format: 'mp4' },
          };
        },
        destroyCloudinaryAsset: async ({ publicId, resourceType }) => {
          destroyedAssets.push({ publicId, resourceType });
          return { destroyed: true };
        },
      },
    },
  });

  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const vidToken = signAuthToken({ id: 'vid-admin', role: 'district_admin' }, { jwtSecret: TEST_SECRET });
  const noVidToken = signAuthToken({ id: 'no-vid', role: 'district_admin' }, { jwtSecret: TEST_SECRET });

  try {
    // 1. Upload video enforces permissions (403) and succeeds for videos.create (201)
    const deniedUpload = await fetch(`${baseUrl}/api/admin/media/upload-video`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${noVidToken}`, 'Content-Type': 'video/mp4' },
      body: tinyMp4,
    });
    assert.equal(deniedUpload.status, 403);

    const okUpload = await fetch(`${baseUrl}/api/admin/media/upload-video`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${vidToken}`,
        'Content-Type': 'video/mp4',
        'X-File-Name': 'new-clip.mp4',
      },
      body: tinyMp4,
    });
    assert.equal(okUpload.status, 201);
    const vidData = await okUpload.json();
    assert.ok(
      auditEntries.some((e) => e.action === 'media.video_upload' && e.targetId === 'kdwa-gallery/videos/new-clip'),
    );

    // 2. Create Cloudinary video with custom thumbnail that is ALSO used by a News article
    const createVid = await fetch(`${baseUrl}/api/admin/gallery-media`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${vidToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 'gal-cld-vid',
        albumIds: ['championships'],
        mediaType: 'video',
        videoSource: 'cloudinary',
        title: 'Cloudinary Highlight',
        captureDate: '2026-12-22',
        videoUrl: vidData.videoUrl,
        videoCloudinaryPublicId: vidData.videoCloudinaryPublicId,
        generatedThumbnailUrl: vidData.generatedThumbnailUrl,
        customThumbnailUrl: 'https://res.cloudinary.com/kdwa-cloud/image/upload/v1/kdwa-gallery/shared-thumb.webp',
        thumbnailCloudinaryPublicId: 'kdwa-gallery/shared-thumb',
      }),
    });
    assert.equal(createVid.status, 201);
    const createdBody = await createVid.json();
    assert.equal(
      createdBody.thumbnailUrl,
      'https://res.cloudinary.com/kdwa-cloud/image/upload/v1/kdwa-gallery/shared-thumb.webp',
    );

    // 3. Media library returns reusable Cloudinary images
    const libRes = await fetch(`${baseUrl}/api/admin/media/library`, {
      headers: { Authorization: `Bearer ${vidToken}` },
    });
    assert.equal(libRes.status, 200);
    const libJson = await libRes.json();
    assert.ok(libJson.items.some((i) => i.mediaUrl.includes('shared-thumb.webp')));

    // 4. Replacing video preserves custom thumbnail and destroys old unreferenced video
    const replaceVid = await fetch(`${baseUrl}/api/admin/gallery-media/gal-cld-vid`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${vidToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        videoUrl: 'https://res.cloudinary.com/kdwa-cloud/video/upload/v3/kdwa-gallery/videos/replaced.mp4',
        videoCloudinaryPublicId: 'kdwa-gallery/videos/replaced',
      }),
    });
    assert.equal(replaceVid.status, 200);
    const afterReplace = await replaceVid.json();
    assert.equal(
      afterReplace.customThumbnailUrl,
      'https://res.cloudinary.com/kdwa-cloud/image/upload/v1/kdwa-gallery/shared-thumb.webp',
    );
    assert.deepEqual(destroyedAssets, [{ publicId: 'kdwa-gallery/videos/new-clip', resourceType: 'video' }]);

    // 5. Removing custom thumbnail restores generated thumbnail (and retains shared-thumb because News uses it!)
    const removeThumb = await fetch(`${baseUrl}/api/admin/gallery-media/gal-cld-vid`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${vidToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customThumbnailUrl: '',
        thumbnailCloudinaryPublicId: '',
      }),
    });
    assert.equal(removeThumb.status, 200);
    const afterRemoveThumb = await removeThumb.json();
    assert.match(afterRemoveThumb.thumbnailUrl, /so_auto,f_jpg,w_800/);
    assert.equal(
      destroyedAssets.some((d) => d.publicId === 'kdwa-gallery/shared-thumb'),
      false,
    );

    // 6. Legacy YouTube record remains valid and editable
    const legacyEdit = await fetch(`${baseUrl}/api/admin/gallery-media/gal-legacy-yt`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${vidToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Updated Legacy YT' }),
    });
    assert.equal(legacyEdit.status, 200);
    assert.equal((await legacyEdit.json()).videoSource, 'youtube');

    // 7. SiteConfig asset reference check retains Cloudinary assets referenced in SiteConfig
    const siteConfigStore = {
      getConfig: async () => ({
        branding: { associationLogo: 'https://res.cloudinary.com/kdwa-cloud/image/upload/v1/kdwa-gallery/logo.webp' },
        hero: { backgroundPhoto: 'https://res.cloudinary.com/kdwa-cloud/image/upload/v1/kdwa-gallery/hero.webp' },
      }),
    };
    const isLogoReferenced = await isCloudinaryAssetReferenced({
      publicId: 'kdwa-gallery/logo',
      url: 'https://res.cloudinary.com/kdwa-cloud/image/upload/v1/kdwa-gallery/logo.webp',
      configStore: siteConfigStore,
    });
    assert.equal(isLogoReferenced, true);

    const safeDestroyResult = await safeDestroyCloudinaryAsset({
      publicId: 'kdwa-gallery/hero',
      url: 'https://res.cloudinary.com/kdwa-cloud/image/upload/v1/kdwa-gallery/hero.webp',
      configStore: siteConfigStore,
      destroyFn: async () => {
        throw new Error('Should not destroy SiteConfig-referenced asset');
      },
    });
    assert.deepEqual(safeDestroyResult, { skipped: true, retained: true });
  } finally {
    server.close();
  }
});
