import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { BASELINE_FAQS, BASELINE_SITE_CONFIG, BASELINE_TESTIMONIALS } from '../src/seed/baselineConfigData.js';
import {
  BASELINE_ACHIEVEMENTS,
  BASELINE_EVENTS,
  BASELINE_NEWS,
  BASELINE_SPONSORS,
} from '../src/seed/baselineContentData.js';
import { BASELINE_DOJOS, BASELINE_MEMBERS } from '../src/seed/baselineDojosMembersData.js';
import { BASELINE_GALLERY_ALBUMS, BASELINE_GALLERY_MEDIA } from '../src/seed/baselineGalleryData.js';
import { ensureBaselineData, migrateSiteConfigDefaults, seedDatabase } from '../src/seed/seedData.js';
import { createPublicDataService } from '../src/services/publicDataService.js';
import SiteConfig from '../src/models/SiteConfig.js';

function startPublicTestServer() {
  const hiddenNews = {
    ...BASELINE_NEWS[0],
    id: 'news-hidden-test',
    headline: 'Hidden Draft Post',
    isVisible: false,
  };
  const publicService = createPublicDataService({
    getSiteConfig: async () => BASELINE_SITE_CONFIG,
    getTestimonials: async () => BASELINE_TESTIMONIALS.filter((t) => t.isVisible),
    getNews: async () => [...BASELINE_NEWS, hiddenNews].filter((n) => n.isVisible),
    getEvents: async () => BASELINE_EVENTS.filter((e) => e.isVisible),
    getDojos: async () => BASELINE_DOJOS.filter((d) => d.isVisible),
    getAlbums: async () => BASELINE_GALLERY_ALBUMS.filter((a) => a.isVisible),
    getMedia: async () => BASELINE_GALLERY_MEDIA.filter((m) => m.isVisible),
    getAchievements: async () => BASELINE_ACHIEVEMENTS.filter((a) => a.isVisible),
    getMembers: async () => BASELINE_MEMBERS.filter((m) => m.isVisible),
    getSponsors: async () => BASELINE_SPONSORS.filter((s) => s.isVisible),
    getFaqs: async () => BASELINE_FAQS.filter((f) => f.isVisible),
  });

  const app = createApp({ publicService });
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('seedDatabase upserts baseline records idempotently without duplicating on repeat runs', async () => {
  const createFakeModel = (keyField = 'id') => {
    const store = new Map();
    return {
      store,
      async updateOne(filter, update) {
        const key = filter[keyField];
        if (store.has(key)) return { upsertedCount: 0 };
        store.set(key, update.$setOnInsert);
        return { upsertedCount: 1 };
      },
    };
  };

  const models = {
    SiteConfigModel: createFakeModel('singletonKey'),
    TestimonialModel: createFakeModel(),
    NewsItemModel: createFakeModel(),
    EventItemModel: createFakeModel(),
    FaqItemModel: createFakeModel(),
    DojoModel: createFakeModel(),
    GalleryAlbumModel: createFakeModel(),
    GalleryMediaModel: createFakeModel(),
    AchievementModel: createFakeModel(),
    MemberModel: createFakeModel(),
    SponsorModel: createFakeModel(),
  };

  const firstRun = await seedDatabase(models);
  assert.equal(firstRun.news, BASELINE_NEWS.length);
  assert.equal(firstRun.dojos, BASELINE_DOJOS.length);
  assert.equal(models.SiteConfigModel.store.size, 1);

  const secondRun = await seedDatabase(models);
  assert.equal(secondRun.news, 0);
  assert.equal(secondRun.dojos, 0);
  assert.equal(models.NewsItemModel.store.size, BASELINE_NEWS.length);
});

test('ensureBaselineData initializes missing SiteConfig and empty collections without overwriting existing CMS data', async () => {
  const createScopedModel = (keyField = 'id', initial = []) => {
    const store = new Map(initial.map((item) => [item[keyField], item]));
    return {
      store,
      countDocuments: async () => store.size,
      async updateOne(filter, update) {
        const key = filter[keyField];
        if (store.has(key)) return { upsertedCount: 0 };
        store.set(key, update.$setOnInsert);
        return { upsertedCount: 1 };
      },
    };
  };

  const models = {
    SiteConfigModel: createScopedModel('singletonKey'),
    TestimonialModel: createScopedModel(),
    NewsItemModel: createScopedModel('id', [{ id: 'custom-news-1', headline: 'Admin Edited News' }]),
    EventItemModel: createScopedModel(),
    FaqItemModel: createScopedModel(),
    DojoModel: createScopedModel(),
    GalleryAlbumModel: createScopedModel(),
    GalleryMediaModel: createScopedModel(),
    AchievementModel: createScopedModel(),
    MemberModel: createScopedModel(),
    SponsorModel: createScopedModel(),
  };

  const summary = await ensureBaselineData(models);
  assert.equal(models.SiteConfigModel.store.size, 1);
  // Empty collection (Events) receives baseline items
  assert.equal(summary.events, BASELINE_EVENTS.length);
  // Existing collection (News) is left completely untouched
  assert.equal(summary.news, 0);
  assert.equal(models.NewsItemModel.store.size, 1);
  assert.equal(models.NewsItemModel.store.get('custom-news-1').headline, 'Admin Edited News');

  // With lease support, once completed, deleting all items from a collection does not reseed on restart
  let siteConfigDoc = { singletonKey: 'default', baselineSeedState: 'completed' };
  const leasedSiteConfigModel = {
    updateOne: async () => ({ upsertedCount: 0, matchedCount: 1 }),
    findOne: async () => siteConfigDoc,
    findOneAndUpdate: async () => null,
  };
  const emptySponsorsAfterDelete = createScopedModel();
  const restartSummary = await ensureBaselineData({
    ...models,
    SiteConfigModel: leasedSiteConfigModel,
    SponsorModel: emptySponsorsAfterDelete,
  });
  assert.equal(restartSummary.sponsors, 0);
  assert.equal(emptySponsorsAfterDelete.store.size, 0);
});

test('GET /api/public/home returns SiteConfig, derived stats, hierarchy, and highlights', async () => {
  const { server, baseUrl } = await startPublicTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/public/home`);
    assert.equal(res.status, 200);
    const data = await res.json();

    assert.equal(data.siteConfig.branding.associationFullName, 'Keonjhar District Wushu Association');
    assert.equal(data.siteConfig.baselineSeedState, undefined);
    assert.equal(data.siteConfig.baselineSeedOwner, undefined);
    assert.equal(data.siteConfig.baselineSeedLeaseUntil, undefined);
    assert.equal(data.siteConfig.baselineSeededAt, undefined);
    assert.equal(data.counts.totalCoaches, 5);
    assert.equal(data.counts.totalDojos, 4);
    assert.equal(data.counts.totalMedals, 6);
    assert.equal(data.announcements.length, 4);
    assert.equal(data.latestNews.length, 4);
    assert.deepEqual(data.upcomingEvents, []);
    assert.equal(data.leadership.root.id, 'member-debashis-mohanty');
    assert.equal(data.sponsors.visible, true);
    assert.equal(data.sponsors.sponsors.length, 5);
    assert.ok(data.videoHighlights.length > 0);
    assert.ok(data.videoHighlights[0].meta);
    assert.ok(data.videoHighlights[0].desc);
  } finally {
    server.close();
  }
});

test('publicDataService.getDojos resolves headCoachName from Member and strips internalCoachNote', async () => {
  let coachName = 'Debashis Mohanty';
  const service = createPublicDataService({
    getDojos: async () => [
      {
        ...BASELINE_DOJOS[0],
        internalCoachNote: 'Submitted Head Coach name: Temp Note',
      },
    ],
    getAllMembers: async () => [{ id: 'member-debashis-mohanty', fullName: coachName }],
    getMembers: async () => [],
  });

  const first = await service.getDojos();
  assert.equal(first.length, 1);
  assert.equal(first[0].headCoachName, 'Debashis Mohanty');
  assert.equal(first[0].internalCoachNote, undefined);

  coachName = 'Debashis Mohanty (Updated)';
  const second = await service.getDojos();
  assert.equal(second[0].headCoachName, 'Debashis Mohanty (Updated)');
});

test('GET /api/public/dojos excludes hidden dojos and never exposes internalCoachNote', async () => {
  const hiddenDojo = {
    ...BASELINE_DOJOS[0],
    id: 'dojo-hidden-draft',
    key: 'hidden-draft',
    isVisible: false,
    internalCoachNote: 'Submitted Head Coach name: Hidden Coach',
  };
  const visibleDojo = {
    ...BASELINE_DOJOS[0],
    internalCoachNote: 'Submitted Head Coach name: Visible Note',
  };
  const publicService = createPublicDataService({
    getDojos: async () => [visibleDojo, hiddenDojo].filter((d) => d.isVisible !== false),
    getAllMembers: async () => BASELINE_MEMBERS,
    getMembers: async () => BASELINE_MEMBERS,
  });
  const app = createApp({ publicService });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/public/dojos`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.length, 1);
    assert.equal(body[0].id, BASELINE_DOJOS[0].id);
    assert.equal(body[0].headCoachName, 'Debashis Mohanty');
    assert.equal('internalCoachNote' in body[0], false);
  } finally {
    server.close();
  }
});

test('GET /api/public/home filters out past events and keeps ongoing/future upcomingEvents', async () => {
  const todayIso = new Date().toISOString().slice(0, 10);
  const futureYear = Number(todayIso.slice(0, 4)) + 1;
  const publicService = createPublicDataService({
    getSiteConfig: async () => BASELINE_SITE_CONFIG,
    getTestimonials: async () => [],
    getNews: async () => [],
    getEvents: async () => [
      { ...BASELINE_EVENTS[0], id: 'ev-past', startDate: '2020-01-01', endDate: '2020-01-02', isVisible: true },
      { ...BASELINE_EVENTS[0], id: 'ev-today', startDate: todayIso, endDate: todayIso, isVisible: true },
      {
        ...BASELINE_EVENTS[1],
        id: 'ev-future',
        startDate: `${futureYear}-02-10`,
        endDate: `${futureYear}-02-12`,
        isVisible: true,
      },
    ],
    getDojos: async () => [],
    getAlbums: async () => [],
    getMedia: async () => [],
    getAchievements: async () => [],
    getMembers: async () => [],
    getSponsors: async () => [],
    getFaqs: async () => [],
  });
  const app = createApp({ publicService });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/public/home`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.deepEqual(
      data.upcomingEvents.map((e) => e.id),
      ['ev-today', 'ev-future'],
    );
  } finally {
    server.close();
  }
});

test('GET /api/public collection endpoints return filtered 200 OK JSON payloads', async () => {
  const { server, baseUrl } = await startPublicTestServer();
  try {
    const newsRes = await fetch(`${baseUrl}/api/public/news?category=Training`);
    assert.equal(newsRes.status, 200);
    const news = await newsRes.json();
    assert.equal(news.length, 1);
    assert.equal(news[0].id, 'news-winter-camp-2026');

    const eventsRes = await fetch(`${baseUrl}/api/public/events?eventType=Championship`);
    assert.equal(eventsRes.status, 200);
    const events = await eventsRes.json();
    assert.equal(events.length, 1);

    const dojosRes = await fetch(`${baseUrl}/api/public/dojos?onlyDojosPage=true`);
    assert.equal(dojosRes.status, 200);
    const dojos = await dojosRes.json();
    assert.equal(dojos.length, 4);

    const galleryRes = await fetch(`${baseUrl}/api/public/gallery?mediaType=video`);
    assert.equal(galleryRes.status, 200);
    const gallery = await galleryRes.json();
    assert.equal(gallery.albums.length, 4);
    assert.ok(gallery.media.every((m) => m.mediaType === 'video'));

    const achRes = await fetch(`${baseUrl}/api/public/achievements?tier=National`);
    assert.equal(achRes.status, 200);
    const ach = await achRes.json();
    assert.equal(ach.items.length, 3);
    assert.equal(ach.summary.length, 3);

    const memRes = await fetch(`${baseUrl}/api/public/members?roleCategory=Head%20Coaches`);
    assert.equal(memRes.status, 200);
    const members = await memRes.json();
    assert.equal(members.items.length, 3);
    assert.equal(members.hierarchy.config.heading, BASELINE_SITE_CONFIG.leadershipSection.heading);

    const faqRes = await fetch(`${baseUrl}/api/public/faqs?topic=Admissions`);
    assert.equal(faqRes.status, 200);
    const faqs = await faqRes.json();
    assert.equal(faqs.length, 3);

    const sponsorsRes = await fetch(`${baseUrl}/api/public/sponsors`);
    assert.equal(sponsorsRes.status, 200);
    const sponsors = await sponsorsRes.json();
    assert.equal(sponsors.sponsors.length, 5);
  } finally {
    server.close();
  }
});

test('migrateSiteConfigDefaults backfills undefined About fields without overwriting customized or empty arrays', async () => {
  const legacyDoc = {
    singletonKey: 'default',
    navbar: { primaryLinks: [], moreLinks: [] },
    aboutWushu: { sectionHeading: 'Custom Wushu Heading' },
    aboutAssociation: {
      sectionHeading: 'Custom Assoc Heading',
      affiliatedLinks: [],
    },
  };

  let capturedPatch = null;
  const fakeSiteConfigModel = {
    async findOne() {
      return legacyDoc;
    },
    async updateOne(_filter, update) {
      capturedPatch = update.$set;
      return { modifiedCount: 1 };
    },
  };

  const count = await migrateSiteConfigDefaults(fakeSiteConfigModel);
  assert.equal(count, 6);
  assert.equal(capturedPatch['aboutWushu.detailSections'].length, 4);
  assert.equal(capturedPatch['aboutAssociation.detailSections'].length, 4);
  assert.equal(capturedPatch.inquiryTopics.length, 6);
  assert.equal(capturedPatch['navbar.aboutDropdownLinks'].length, 2);
  assert.equal(capturedPatch['navbar.moreButtonLabel'], 'More');
  assert.equal(capturedPatch.leadershipSection.ctaTo, '/members');
  assert.equal(capturedPatch['aboutAssociation.affiliatedLinks'], undefined);

  const schemaDoc = new SiteConfig({
    branding: { associationShortName: 'KDWA', associationSubtitle: 'Assoc', associationFullName: 'Full' },
    footer: { shortIntro: 'Intro', copyrightLine: 'Copy' },
    heroBanner: {
      mainHeadline: 'H',
      shortIntro: 'I',
      backgroundPhoto: 'p.webp',
      firstButtonText: 'B1',
      firstButtonDestination: '/events',
      secondButtonText: 'B2',
      secondButtonDestination: '/dojos',
    },
    activeAthletesCounter: { activeAthletesCount: 10 },
    aboutWushu: {
      sectionHeading: 'AW',
      simpleExplanation: 'Exp',
      sidePhoto: 'a.webp',
      style1Title: 'S1',
      style1Explanation: 'E1',
      style2Title: 'S2',
      style2Explanation: 'E2',
    },
    aboutAssociation: {
      establishedTag: '2008',
      sectionHeading: 'AA',
      associationIntro: 'Intro',
      sidePhoto: 'b.webp',
      affiliatedLinks: [],
    },
    contactOffice: {
      officeTitle: 'HQ',
      officeAddressLines: ['Line 1'],
      officialEmail: 'a@b.com',
      officialPhone: '123',
      officeHours: '9-5',
    },
  });
  const plain = schemaDoc.toObject();
  assert.equal(plain.aboutWushu.detailSections, undefined);
  assert.equal(plain.aboutAssociation.detailSections, undefined);
  assert.deepEqual(plain.aboutAssociation.affiliatedLinks, []);
});
