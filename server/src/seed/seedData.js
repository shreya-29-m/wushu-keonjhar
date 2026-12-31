import { fileURLToPath, pathToFileURL } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { getEnvConfig } from '../config/env.js';
import Achievement from '../models/Achievement.js';
import AdminRole from '../models/AdminRole.js';
import Dojo from '../models/Dojo.js';
import EventItem from '../models/EventItem.js';
import FaqItem from '../models/FaqItem.js';
import GalleryAlbum from '../models/GalleryAlbum.js';
import GalleryMedia from '../models/GalleryMedia.js';
import Member from '../models/Member.js';
import NewsItem from '../models/NewsItem.js';
import SiteConfig from '../models/SiteConfig.js';
import Sponsor from '../models/Sponsor.js';
import Testimonial from '../models/Testimonial.js';
import { inferMediaProvider, normalizeAlbumIds } from '../utils/galleryHelpers.js';
import { BASELINE_FAQS, BASELINE_SITE_CONFIG, BASELINE_TESTIMONIALS } from './baselineConfigData.js';
import { BASELINE_ACHIEVEMENTS, BASELINE_EVENTS, BASELINE_NEWS, BASELINE_SPONSORS } from './baselineContentData.js';
import { BASELINE_DOJOS, BASELINE_MEMBERS } from './baselineDojosMembersData.js';
import { BASELINE_GALLERY_ALBUMS, BASELINE_GALLERY_MEDIA } from './baselineGalleryData.js';
import { ASSOCIATION_ADMIN_ROLE_ID, PREDEFINED_SYSTEM_ROLES } from './baselineRolesData.js';
import { runWithBaselineSeedLease } from './seedLease.js';

export async function ensurePredefinedSystemRoles(AdminRoleModel = AdminRole) {
  if (typeof AdminRoleModel?.updateOne !== 'function') {
    return 0;
  }
  let upserted = 0;
  for (const role of PREDEFINED_SYSTEM_ROLES) {
    const res = await AdminRoleModel.updateOne({ id: role.id }, { $setOnInsert: role }, { upsert: true });
    if (res?.upsertedCount > 0) {
      upserted += 1;
    } else if (role.id === ASSOCIATION_ADMIN_ROLE_ID && typeof AdminRoleModel.findOne === 'function') {
      const q = AdminRoleModel.findOne({ id: role.id });
      const existing = typeof q?.lean === 'function' ? await q.lean() : await q;
      const perms = Array.isArray(existing?.permissions) ? existing.permissions : [];
      const isLegacy71Default =
        perms.length === 71 && !perms.some((p) => p.startsWith('users.') || p.startsWith('roles.'));
      if (isLegacy71Default) {
        await AdminRoleModel.updateOne(
          { id: role.id },
          { $set: { permissions: role.permissions, description: role.description } },
        );
      }
    }
  }
  return upserted;
}

export async function migrateGalleryMediaRecords(GalleryMediaModel = GalleryMedia) {
  if (typeof GalleryMediaModel?.find !== 'function' || typeof GalleryMediaModel?.updateOne !== 'function') {
    return 0;
  }
  const records = await GalleryMediaModel.find({
    $or: [{ albumIds: { $exists: false } }, { albumIds: { $size: 0 } }, { mediaProvider: { $exists: false } }],
  }).lean();

  let migrated = 0;
  for (const doc of records) {
    const albumIds = normalizeAlbumIds(doc.albumIds, doc.albumId);
    const mediaProvider = inferMediaProvider(doc);
    await GalleryMediaModel.updateOne(
      { _id: doc._id },
      {
        $set: {
          albumIds,
          albumId: albumIds[0] || doc.albumId || '',
          mediaProvider,
        },
      },
    );
    migrated += 1;
  }
  return migrated;
}

export async function migrateSiteConfigDefaults(SiteConfigModel = SiteConfig) {
  if (typeof SiteConfigModel?.findOne !== 'function' || typeof SiteConfigModel?.updateOne !== 'function') {
    return 0;
  }
  const query = SiteConfigModel.findOne({ singletonKey: BASELINE_SITE_CONFIG.singletonKey });
  const existing = typeof query?.lean === 'function' ? await query.lean() : await query;
  if (!existing) {
    return 0;
  }

  const patch = {};
  if (existing.aboutWushu && existing.aboutWushu.detailSections === undefined) {
    patch['aboutWushu.detailSections'] = BASELINE_SITE_CONFIG.aboutWushu.detailSections;
  }
  if (existing.aboutAssociation && existing.aboutAssociation.detailSections === undefined) {
    patch['aboutAssociation.detailSections'] = BASELINE_SITE_CONFIG.aboutAssociation.detailSections;
  }
  if (existing.aboutAssociation && existing.aboutAssociation.affiliatedLinks === undefined) {
    patch['aboutAssociation.affiliatedLinks'] = BASELINE_SITE_CONFIG.aboutAssociation.affiliatedLinks;
  }
  if (existing.inquiryTopics === undefined) {
    patch.inquiryTopics = BASELINE_SITE_CONFIG.inquiryTopics;
  }
  if (existing.navbar && existing.navbar.aboutDropdownLinks === undefined) {
    patch['navbar.aboutDropdownLinks'] = BASELINE_SITE_CONFIG.navbar.aboutDropdownLinks;
  }
  if (existing.navbar && existing.navbar.moreButtonLabel === undefined) {
    patch['navbar.moreButtonLabel'] = BASELINE_SITE_CONFIG.navbar.moreButtonLabel;
  }
  if (existing.leadershipSection === undefined) {
    patch.leadershipSection = BASELINE_SITE_CONFIG.leadershipSection;
  }

  if (Object.keys(patch).length === 0) {
    return 0;
  }

  await SiteConfigModel.updateOne({ singletonKey: BASELINE_SITE_CONFIG.singletonKey }, { $set: patch });
  return Object.keys(patch).length;
}

async function upsertCollectionById(Model, items) {
  let upserted = 0;
  for (const item of items) {
    const res = await Model.updateOne({ id: item.id }, { $setOnInsert: item }, { upsert: true });
    if (res?.upsertedCount > 0) {
      upserted += 1;
    }
  }
  return upserted;
}

async function upsertIfCollectionEmpty(Model, items) {
  if (typeof Model?.countDocuments === 'function') {
    const existingCount = await Model.countDocuments({});
    if (existingCount > 0) {
      return 0;
    }
  }
  return upsertCollectionById(Model, items);
}

function getCollectionDefs(models = {}) {
  const {
    SiteConfigModel = SiteConfig,
    TestimonialModel = Testimonial,
    NewsItemModel = NewsItem,
    EventItemModel = EventItem,
    FaqItemModel = FaqItem,
    DojoModel = Dojo,
    GalleryAlbumModel = GalleryAlbum,
    GalleryMediaModel = GalleryMedia,
    AchievementModel = Achievement,
    MemberModel = Member,
    SponsorModel = Sponsor,
    AdminRoleModel = Object.keys(models).length > 0 ? null : AdminRole,
  } = models;

  return {
    SiteConfigModel,
    GalleryMediaModel,
    AdminRoleModel,
    entries: [
      ['testimonials', TestimonialModel, BASELINE_TESTIMONIALS],
      ['news', NewsItemModel, BASELINE_NEWS],
      ['events', EventItemModel, BASELINE_EVENTS],
      ['faqs', FaqItemModel, BASELINE_FAQS],
      ['dojos', DojoModel, BASELINE_DOJOS],
      ['albums', GalleryAlbumModel, BASELINE_GALLERY_ALBUMS],
      ['media', GalleryMediaModel, BASELINE_GALLERY_MEDIA],
      ['achievements', AchievementModel, BASELINE_ACHIEVEMENTS],
      ['members', MemberModel, BASELINE_MEMBERS],
      ['sponsors', SponsorModel, BASELINE_SPONSORS],
    ],
  };
}

export async function seedDatabase(models = {}) {
  const { SiteConfigModel, GalleryMediaModel, AdminRoleModel, entries } = getCollectionDefs(models);

  await SiteConfigModel.updateOne(
    { singletonKey: BASELINE_SITE_CONFIG.singletonKey },
    { $setOnInsert: BASELINE_SITE_CONFIG },
    { upsert: true },
  );

  const counts = await Promise.all(entries.map(([, Model, items]) => upsertCollectionById(Model, items)));
  await SiteConfigModel.updateOne(
    { singletonKey: BASELINE_SITE_CONFIG.singletonKey },
    {
      $set: {
        baselineSeedState: 'completed',
        baselineSeedOwner: null,
        baselineSeedLeaseUntil: null,
        baselineSeededAt: new Date(),
      },
    },
  );
  const summary = Object.fromEntries(entries.map(([key], idx) => [key, counts[idx]]));
  summary.systemRoles = await ensurePredefinedSystemRoles(AdminRoleModel);
  summary.migratedSiteConfigPaths = await migrateSiteConfigDefaults(SiteConfigModel);
  summary.migratedGalleryMedia = await migrateGalleryMediaRecords(GalleryMediaModel);
  return summary;
}

export async function ensureBaselineData(models = {}, leaseOptions = {}) {
  const { SiteConfigModel, GalleryMediaModel, AdminRoleModel, entries } = getCollectionDefs(models);

  const counts = await runWithBaselineSeedLease(
    SiteConfigModel,
    () => Promise.all(entries.map(([, Model, items]) => upsertIfCollectionEmpty(Model, items))),
    leaseOptions,
  );
  const resolvedCounts = counts || entries.map(() => 0);
  const summary = Object.fromEntries(entries.map(([key], idx) => [key, resolvedCounts[idx]]));
  summary.systemRoles = await ensurePredefinedSystemRoles(AdminRoleModel);
  summary.migratedSiteConfigPaths = await migrateSiteConfigDefaults(SiteConfigModel);
  summary.migratedGalleryMedia = await migrateGalleryMediaRecords(GalleryMediaModel);
  return summary;
}

async function runCli() {
  dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });
  await connectDB(getEnvConfig().mongodbUri);
  try {
    const summary = await seedDatabase();
    console.log('Idempotent seed completed:', summary);
  } finally {
    await mongoose.disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli().catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
  });
}
