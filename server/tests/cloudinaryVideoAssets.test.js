import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { signAuthToken } from '../src/middleware/auth.js';
import { uploadVideoToCloudinary } from '../src/services/cloudinaryService.js';
import { isCloudinaryAssetReferenced, safeDestroyCloudinaryAsset } from '../src/utils/assetSafety.js';
import { createMemoryCollectionStore, startTestServer } from './helpers/httpTestUtils.js';

const TEST_SECRET = 'kdwa-cloudinary-gallery-test-secret';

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

  const mediaStore = createMemoryCollectionStore([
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
  const newsStore = createMemoryCollectionStore([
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

  const { baseUrl, close } = await startTestServer(app);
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
    close();
  }
});

test('POST /api/admin/media/upload-video ignores client X-Folder and rejects malformed X-File-Name with HTTP 400', async () => {
  const tinyMp4 = Buffer.from('000000206674797069736f6d', 'hex');
  let receivedFolder = 'unset';
  const app = createApp({
    authDeps: {
      jwtSecret: TEST_SECRET,
      findUserById: async (id) =>
        id === 'vid-admin' ? { id, role: 'district_admin', permissions: ['videos.create'] } : null,
    },
    adminDeps: {
      cloudinaryDeps: {
        uploadVideoToCloudinary: async ({ folder }) => {
          receivedFolder = folder;
          return {
            videoUrl: 'https://res.cloudinary.com/kdwa-cloud/video/upload/v1/kdwa-gallery/videos/clip.mp4',
            videoSource: 'cloudinary',
            videoCloudinaryPublicId: 'kdwa-gallery/videos/clip',
          };
        },
      },
    },
  });
  const { baseUrl, close } = await startTestServer(app);
  const vidToken = signAuthToken({ id: 'vid-admin', role: 'district_admin' }, { jwtSecret: TEST_SECRET });

  try {
    const folderAttempt = await fetch(`${baseUrl}/api/admin/media/upload-video`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${vidToken}`,
        'Content-Type': 'video/mp4',
        'X-File-Name': 'valid-clip.mp4',
        'X-Folder': 'attacker-folder',
      },
      body: tinyMp4,
    });
    assert.equal(folderAttempt.status, 201);
    assert.equal(receivedFolder, undefined);

    const badPercent = await fetch(`${baseUrl}/api/admin/media/upload-video`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${vidToken}`,
        'Content-Type': 'video/mp4',
        'X-File-Name': 'clip%ZZ.mp4',
      },
      body: tinyMp4,
    });
    assert.equal(badPercent.status, 400);
    assert.match((await badPercent.json()).error, /Invalid X-File-Name/i);

    const badUtf8 = await fetch(`${baseUrl}/api/admin/media/upload-video`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${vidToken}`,
        'Content-Type': 'video/mp4',
        'X-File-Name': '%E0%A4%A.mp4',
      },
      body: tinyMp4,
    });
    assert.equal(badUtf8.status, 400);
    assert.match((await badUtf8.json()).error, /Invalid X-File-Name/i);
  } finally {
    close();
  }
});
