import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Achievement from '../models/Achievement.js';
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
import { BASELINE_FAQS, BASELINE_SITE_CONFIG, BASELINE_TESTIMONIALS } from './baselineConfigData.js';
import { BASELINE_ACHIEVEMENTS, BASELINE_EVENTS, BASELINE_NEWS, BASELINE_SPONSORS } from './baselineContentData.js';
import { BASELINE_DOJOS, BASELINE_MEMBERS } from './baselineDojosMembersData.js';
import { BASELINE_GALLERY_ALBUMS, BASELINE_GALLERY_MEDIA } from './baselineGalleryData.js';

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

export async function seedDatabase(models = {}) {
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
  } = models;

  await SiteConfigModel.updateOne(
    { singletonKey: BASELINE_SITE_CONFIG.singletonKey },
    { $setOnInsert: BASELINE_SITE_CONFIG },
    { upsert: true },
  );

  const [testimonials, news, events, faqs, dojos, albums, media, achievements, members, sponsors] = await Promise.all([
    upsertCollectionById(TestimonialModel, BASELINE_TESTIMONIALS),
    upsertCollectionById(NewsItemModel, BASELINE_NEWS),
    upsertCollectionById(EventItemModel, BASELINE_EVENTS),
    upsertCollectionById(FaqItemModel, BASELINE_FAQS),
    upsertCollectionById(DojoModel, BASELINE_DOJOS),
    upsertCollectionById(GalleryAlbumModel, BASELINE_GALLERY_ALBUMS),
    upsertCollectionById(GalleryMediaModel, BASELINE_GALLERY_MEDIA),
    upsertCollectionById(AchievementModel, BASELINE_ACHIEVEMENTS),
    upsertCollectionById(MemberModel, BASELINE_MEMBERS),
    upsertCollectionById(SponsorModel, BASELINE_SPONSORS),
  ]);

  return {
    testimonials,
    news,
    events,
    faqs,
    dojos,
    albums,
    media,
    achievements,
    members,
    sponsors,
  };
}

async function runCli() {
  await connectDB(process.env.MONGODB_URI);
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
