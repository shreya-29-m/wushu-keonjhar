import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import AdminRole from '../../src/models/AdminRole.js';
import AdminUser from '../../src/models/AdminUser.js';
import Dojo from '../../src/models/Dojo.js';
import GalleryAlbum from '../../src/models/GalleryAlbum.js';
import GalleryMedia from '../../src/models/GalleryMedia.js';
import Member from '../../src/models/Member.js';
import NewsItem from '../../src/models/NewsItem.js';
import SiteConfig from '../../src/models/SiteConfig.js';
import Sponsor from '../../src/models/Sponsor.js';
import { createDefaultStore } from '../../src/routes/adminContent.js';
import { seedInitialPlatformAdmin } from '../../src/seed/seedAdmin.js';
import { ensureBaselineData, seedDatabase } from '../../src/seed/seedData.js';
import { runWithBaselineSeedLease } from '../../src/seed/seedLease.js';
import {
  runAfterDeleteCleanup,
  runBeforeDeleteIntegrity,
  validateGalleryAlbumForSave,
} from '../../src/utils/adminIntegrity.js';
import { createDefaultUsersRolesStore } from '../../src/utils/userRoleHelpers.js';

let mongod;

before(
  async () => {
    mongod = await MongoMemoryServer.create({ binary: { version: '7.0.14' } });
    await mongoose.connect(mongod.getUri());
  },
  { timeout: 300000 },
);

beforeEach(async () => {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((c) => c.deleteMany({})));
});

after(async () => {
  try {
    await mongoose.disconnect();
  } finally {
    if (mongod) {
      await mongod.stop();
    }
  }
});

test('createDefaultStore executes create, sorted list, update, setVisibility, and delete against real MongoDB', async () => {
  const store = createDefaultStore(NewsItem, { publishDate: -1, createdAt: -1 });
  await store.create({
    id: 'news-1',
    headline: 'First News',
    publishDate: '2026-01-10',
    whereToShow: 'Live Update + News Page',
    shortSummary: 'Summary 1',
  });
  await store.create({
    id: 'news-2',
    headline: 'Second News',
    publishDate: '2026-02-15',
    whereToShow: 'Live Update + News Page',
    shortSummary: 'Summary 2',
  });

  const listed = await store.list();
  assert.deepEqual(
    listed.map((i) => i.id),
    ['news-2', 'news-1'],
  );

  const updated = await store.updateById('news-1', { headline: 'Updated First News' });
  assert.equal(updated.headline, 'Updated First News');

  const hidden = await store.setVisibility('news-1', false);
  assert.equal(hidden.isVisible, false);

  const deleted = await store.deleteById('news-1');
  assert.equal(deleted.id, 'news-1');
  assert.equal((await store.list()).length, 1);
});

test('createDefaultUsersRolesStore syncs user permissions on role update against real MongoDB', async () => {
  const store = createDefaultUsersRolesStore();
  await store.createRole({
    id: 'role-editor',
    name: 'Content Editor',
    permissions: ['news.view', 'news.create'],
  });
  await store.createUser({
    id: 'user-1',
    name: 'Editor One',
    email: 'editor1@keonjharwushu.org',
    passwordHash: 'hashed-pw',
    role: 'district_admin',
    roleId: 'role-editor',
    permissions: ['news.view', 'news.create'],
  });

  assert.equal(await store.countUsersWithRoleId('role-editor'), 1);

  await store.updateRole('role-editor', { permissions: ['news.view', 'news.edit'] });
  await store.syncUsersByRoleId('role-editor', ['news.view', 'news.edit'], ['news.view', 'news.create']);

  const reloaded = await AdminUser.findOne({ id: 'user-1' }).lean();
  assert.deepEqual(reloaded.permissions.sort(), ['news.edit', 'news.view']);

  const updatedUser = await store.updateUser('user-1', { name: 'Editor Updated', isActive: false });
  assert.equal(updatedUser.name, 'Editor Updated');
  assert.equal(updatedUser.isActive, false);

  const deletedUser = await store.deleteUser('user-1');
  assert.equal(deletedUser.id, 'user-1');
  assert.equal(await store.countUsersWithRoleId('role-editor'), 0);

  const deletedRole = await store.deleteRole('role-editor');
  assert.equal(deletedRole.id, 'role-editor');
  assert.equal(await store.findRoleById('role-editor'), null);
});

test('ensureBaselineData and seedInitialPlatformAdmin are idempotent on repeat runs in MongoDB', async () => {
  await ensureBaselineData();
  const firstNewsCount = await NewsItem.countDocuments();
  const firstConfigCount = await SiteConfig.countDocuments();
  const firstRoleCount = await AdminRole.countDocuments();
  assert.ok(firstNewsCount > 0);
  assert.equal(firstConfigCount, 1);
  assert.ok(firstRoleCount >= 3);

  await ensureBaselineData();
  assert.equal(await NewsItem.countDocuments(), firstNewsCount);
  assert.equal(await SiteConfig.countDocuments(), 1);
  assert.equal(await AdminRole.countDocuments(), firstRoleCount);

  const env = {
    PLATFORM_ADMIN_NAME: 'Platform Owner',
    PLATFORM_ADMIN_EMAIL: 'owner@keonjharwushu.org',
    PLATFORM_ADMIN_PASSWORD: 'StrongPassword123!',
  };
  const firstSeed = await seedInitialPlatformAdmin({ env });
  assert.equal(firstSeed.created, true);
  const secondSeed = await seedInitialPlatformAdmin({ env });
  assert.equal(secondSeed.skipped, true);
  assert.equal(await AdminUser.countDocuments({ role: 'platform_admin' }), 1);
});

test('ensureBaselineData uses owner-token lease to prevent empty-collection reseeding, handle concurrency, renew, and recover expired leases', async () => {
  // 1. Concurrent startups on fresh DB succeed cleanly and mark baselineSeedState completed
  await Promise.all([ensureBaselineData(), ensureBaselineData()]);
  const configAfterInit = await SiteConfig.findOne({ singletonKey: 'default' }).lean();
  assert.equal(configAfterInit.baselineSeedState, 'completed');
  assert.ok(configAfterInit.baselineSeededAt);
  const initialSponsorCount = await Sponsor.countDocuments();
  assert.ok(initialSponsorCount > 0);

  // 2. Deleting ALL documents from Sponsors does NOT cause reseeding on restart
  await Sponsor.deleteMany({});
  assert.equal(await Sponsor.countDocuments(), 0);
  await ensureBaselineData();
  assert.equal(await Sponsor.countDocuments(), 0);

  // 3. Intentional manual seedDatabase() still restores deleted baseline items
  await seedDatabase();
  assert.equal(await Sponsor.countDocuments(), initialSponsorCount);

  // 4. Failed seed releases lock back to pending so retry succeeds
  await SiteConfig.updateOne(
    { singletonKey: 'default' },
    { $set: { baselineSeedState: 'pending', baselineSeedOwner: null, baselineSeedLeaseUntil: null } },
  );
  await assert.rejects(
    () =>
      runWithBaselineSeedLease(SiteConfig, async () => {
        throw new Error('Simulated partial seed failure');
      }),
    /Simulated partial seed failure/,
  );
  const afterFail = await SiteConfig.findOne({ singletonKey: 'default' }).lean();
  assert.equal(afterFail.baselineSeedState, 'pending');
  assert.equal(afterFail.baselineSeedOwner, null);

  // 5. Expired lease recovery + stale owner cannot overwrite new owner
  await SiteConfig.updateOne(
    { singletonKey: 'default' },
    {
      $set: {
        baselineSeedState: 'in_progress',
        baselineSeedOwner: 'stale-instance-token',
        baselineSeedLeaseUntil: new Date(Date.now() - 5000),
      },
    },
  );
  await ensureBaselineData();
  const afterRecover = await SiteConfig.findOne({ singletonKey: 'default' }).lean();
  assert.equal(afterRecover.baselineSeedState, 'completed');
  assert.equal(afterRecover.baselineSeedOwner, null);

  // 6. Active lease renewal prevents takeover while waitTimeoutMs times out cleanly
  await SiteConfig.updateOne(
    { singletonKey: 'default' },
    { $set: { baselineSeedState: 'pending', baselineSeedOwner: null, baselineSeedLeaseUntil: null } },
  );
  const longSeed = runWithBaselineSeedLease(
    SiteConfig,
    async () => {
      await new Promise((r) => setTimeout(r, 220));
      return 'seeded';
    },
    { leaseMs: 90, waitTimeoutMs: 1000, pollIntervalMs: 25 },
  );
  await new Promise((r) => setTimeout(r, 30));
  await assert.rejects(
    () =>
      runWithBaselineSeedLease(SiteConfig, async () => 'should-not-run', {
        leaseMs: 90,
        waitTimeoutMs: 60,
        pollIntervalMs: 20,
      }),
    /Timed out waiting for baseline seed initialization/,
  );
  assert.equal(await longSeed, 'seeded');
});

test('stale seed owner cannot complete or release an active newer owner lease in MongoDB', async () => {
  let releaseOwnerA;
  let ownerAEntered;
  let releaseOwnerB;
  let ownerBEntered;
  const ownerAStarted = new Promise((resolve) => {
    ownerAEntered = resolve;
  });
  const ownerBStarted = new Promise((resolve) => {
    ownerBEntered = resolve;
  });

  const ownerAPromise = runWithBaselineSeedLease(
    SiteConfig,
    async () => {
      ownerAEntered();
      await new Promise((resolve) => {
        releaseOwnerA = resolve;
      });
      return 'owner-a';
    },
    { leaseMs: 120, waitTimeoutMs: 1000, pollIntervalMs: 25 },
  );

  await ownerAStarted;
  // Simulate Owner A's lease expiring due to a stall before Owner B starts
  await SiteConfig.updateOne(
    { singletonKey: 'default' },
    { $set: { baselineSeedLeaseUntil: new Date(Date.now() - 1000) } },
  );

  const ownerBPromise = runWithBaselineSeedLease(
    SiteConfig,
    async () => {
      ownerBEntered();
      await new Promise((resolve) => {
        releaseOwnerB = resolve;
      });
      return 'owner-b';
    },
    { leaseMs: 500, waitTimeoutMs: 1000, pollIntervalMs: 25 },
  );

  await ownerBStarted;
  const docWithB = await SiteConfig.findOne({ singletonKey: 'default' }).lean();
  const ownerBToken = docWithB.baselineSeedOwner;
  assert.equal(docWithB.baselineSeedState, 'in_progress');
  assert.ok(ownerBToken);

  // Stale Owner A finishes while Owner B holds the active lease -> rejected without altering Owner B's lease
  releaseOwnerA();
  await assert.rejects(() => ownerAPromise, /ownership lost|Lost baseline seed lease/i);

  const afterStaleA = await SiteConfig.findOne({ singletonKey: 'default' }).lean();
  assert.equal(afterStaleA.baselineSeedState, 'in_progress');
  assert.equal(afterStaleA.baselineSeedOwner, ownerBToken);

  // Owner B finishes and marks initialization completed cleanly
  releaseOwnerB();
  assert.equal(await ownerBPromise, 'owner-b');
  const finalDoc = await SiteConfig.findOne({ singletonKey: 'default' }).lean();
  assert.equal(finalDoc.baselineSeedState, 'completed');
  assert.equal(finalDoc.baselineSeedOwner, null);
});

test('runAfterDeleteCleanup unlinks Dojo and Member references and GalleryMedia syncs albumIds in MongoDB', async () => {
  const coach = await Member.create({
    id: 'member-coach',
    fullName: 'Coach One',
    roleCategory: 'District Coach',
    officialTitle: 'Head Coach',
    shortBio: 'Experienced coach',
    profilePhoto: '/images/members/coach.webp',
  });
  const dojo = await Dojo.create({
    id: 'dojo-1',
    key: 'dojo-1',
    dojoName: 'Keonjhar Dojo',
    fullName: 'Keonjhar Central Dojo',
    townArea: 'Keonjhar',
    fullAddress: 'Main Road, Keonjhar',
    headCoach: coach._id,
    headCoachId: coach.id,
    dojoPhoto: '/images/dojos/dojo-1.webp',
    shortMapLabel: 'Central',
    trainingStyles: ['Taolu'],
  });
  await Member.create({
    id: 'member-assistant',
    fullName: 'Assistant Two',
    roleCategory: 'Assistant',
    officialTitle: 'Assistant Coach',
    shortBio: 'Assists training',
    profilePhoto: '/images/members/asst.webp',
    reportsTo: coach.id,
    reportsToMember: coach._id,
    assignedDojo: dojo.id,
    dojoRef: dojo._id,
  });

  await assert.rejects(
    () => runBeforeDeleteIntegrity('members', coach.toObject()),
    (err) => err.statusCode === 409 && /Head Coach/i.test(err.message),
  );

  await runAfterDeleteCleanup('dojos', dojo.toObject());
  const afterDojoDelete = await Member.findOne({ id: 'member-assistant' }).lean();
  assert.equal(afterDojoDelete.assignedDojo, null);
  assert.equal(afterDojoDelete.dojoRef, null);

  await runAfterDeleteCleanup('members', coach.toObject());
  const afterMemberDelete = await Member.findOne({ id: 'member-assistant' }).lean();
  assert.equal(afterMemberDelete.reportsTo, null);
  assert.equal(afterMemberDelete.reportsToMember, null);

  const album = await GalleryAlbum.create({
    id: 'album-1',
    albumName: 'Championships',
    albumCoverPhoto: '/images/gallery/cover.webp',
  });
  const subPayload = { id: 'album-sub', albumName: 'March 2026', parentAlbumId: album.id };
  await validateGalleryAlbumForSave({ albumId: subPayload.id, payload: subPayload });
  const subAlbum = await GalleryAlbum.create({
    ...subPayload,
    albumCoverPhoto: '/images/gallery/sub.webp',
  });

  await assert.rejects(
    () =>
      validateGalleryAlbumForSave({
        albumId: 'album-grandchild',
        payload: { id: 'album-grandchild', albumName: 'Grandchild', parentAlbumId: subAlbum.id },
      }),
    (err) => err.statusCode === 400 && /2 levels/i.test(err.message),
  );

  await assert.rejects(
    () => runBeforeDeleteIntegrity('gallery-albums', album.toObject()),
    (err) => err.statusCode === 409 && /sub-album/i.test(err.message),
  );

  const media = await GalleryMedia.create({
    id: 'media-1',
    album: subAlbum._id,
    albumIds: [subAlbum.id],
    mediaType: 'photo',
    title: 'Action Shot',
    captureDate: '2026-01-15',
    mediaUrl: '/images/gallery/shot.webp',
  });
  assert.equal(media.albumId, subAlbum.id);

  await assert.rejects(
    () => runBeforeDeleteIntegrity('gallery-albums', subAlbum.toObject()),
    (err) => err.statusCode === 409 && /item\(s\) are assigned/i.test(err.message),
  );

  await GalleryMedia.deleteOne({ id: media.id });
  await runBeforeDeleteIntegrity('gallery-albums', subAlbum.toObject());
});
