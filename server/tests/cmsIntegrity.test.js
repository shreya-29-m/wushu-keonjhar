import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { signAuthToken } from '../src/middleware/auth.js';
import NewsItem from '../src/models/NewsItem.js';
import { BASELINE_FAQS, BASELINE_SITE_CONFIG, BASELINE_TESTIMONIALS } from '../src/seed/baselineConfigData.js';
import { BASELINE_ACHIEVEMENTS, BASELINE_EVENTS, BASELINE_SPONSORS } from '../src/seed/baselineContentData.js';
import { BASELINE_DOJOS, BASELINE_MEMBERS } from '../src/seed/baselineDojosMembersData.js';
import { BASELINE_GALLERY_ALBUMS, BASELINE_GALLERY_MEDIA } from '../src/seed/baselineGalleryData.js';
import { createPublicDataService } from '../src/services/publicDataService.js';

const TEST_SECRET = 'kdwa-cms-integrity-test-secret';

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

test('NewsItem allows Live Update Only without shortSummary or coverPhoto while capping Home live updates to 5', async () => {
  const liveOnly = new NewsItem({
    id: 'news-live-only',
    headline: 'Registration counter opens at 7 AM',
    publishDate: '2026-12-15',
    category: 'Training',
    whereToShow: 'Live Update Only',
  });
  await liveOnly.validate();

  const missingPageSummary = new NewsItem({
    id: 'news-missing-summary',
    headline: 'Full article without summary',
    publishDate: '2026-12-15',
    category: 'Training',
    whereToShow: 'News Page Only',
  });
  await assert.rejects(
    () => missingPageSummary.validate(),
    (err) => Boolean(err?.errors.shortSummary),
  );

  const manyLiveUpdates = Array.from({ length: 8 }, (_, idx) => ({
    id: `ann-${idx + 1}`,
    headline: `Update ${idx + 1}`,
    publishDate: `2026-12-0${idx + 1}`,
    category: 'Training',
    whereToShow: 'Live Update + News Page',
    shortSummary: 'Summary',
    isVisible: true,
  }));

  const publicService = createPublicDataService({
    getSiteConfig: async () => BASELINE_SITE_CONFIG,
    getTestimonials: async () => BASELINE_TESTIMONIALS,
    getNews: async () => manyLiveUpdates,
    getEvents: async () => BASELINE_EVENTS,
    getDojos: async () => BASELINE_DOJOS,
    getAlbums: async () => BASELINE_GALLERY_ALBUMS,
    getMedia: async () => BASELINE_GALLERY_MEDIA,
    getAchievements: async () => BASELINE_ACHIEVEMENTS,
    getMembers: async () => BASELINE_MEMBERS,
    getSponsors: async () => BASELINE_SPONSORS,
    getFaqs: async () => BASELINE_FAQS,
  });

  const home = await publicService.getHomeData();
  assert.equal(home.announcements.length, 5);
  assert.equal(home.announcements[0].newsId, 'ann-8');
});

test('Server locks fixed SiteConfig fields and enforces hierarchy cycles, Head Coach protection, dojo unlink, and album delete guard', async () => {
  const owner = {
    id: 'platform-owner',
    name: 'Owner',
    email: 'owner@keonjharwushu.org',
    role: 'platform_admin',
    permissions: [],
    isActive: true,
  };
  let siteConfig = structuredClone(BASELINE_SITE_CONFIG);
  const memberStore = createMemoryStore(BASELINE_MEMBERS);
  const dojoStore = createMemoryStore(BASELINE_DOJOS);
  const albumStore = createMemoryStore([
    ...BASELINE_GALLERY_ALBUMS,
    {
      id: 'empty-album',
      albumName: 'Empty Album',
      albumCoverPhoto: 'gallery/changquan-taolu-routine.webp',
      isVisible: true,
    },
  ]);
  const mediaStore = createMemoryStore(BASELINE_GALLERY_MEDIA);

  const app = createApp({
    authDeps: { jwtSecret: TEST_SECRET, findUserById: async (id) => (id === owner.id ? owner : null) },
    adminDeps: {
      configStore: {
        get: async () => siteConfig,
        updateSection: async (section, value) => {
          siteConfig = { ...siteConfig, [section]: value };
          return siteConfig;
        },
      },
      stores: {
        members: memberStore,
        dojos: dojoStore,
        'gallery-albums': albumStore,
        'gallery-media': mediaStore,
      },
    },
  });

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const token = signAuthToken({ id: owner.id, role: owner.role }, { jwtSecret: TEST_SECRET });
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  try {
    // 1. Editable sections update permitted fields while locking system routes and fixed UI fields
    const leadershipRes = await fetch(`${baseUrl}/api/admin/site-config/leadershipSection`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ heading: 'Updated Leadership Tree', ctaTo: '/evil-route' }),
    });
    assert.equal(leadershipRes.status, 200);
    const updatedLeadership = (await leadershipRes.json()).leadershipSection;
    assert.equal(updatedLeadership.heading, 'Updated Leadership Tree');
    assert.equal(updatedLeadership.ctaTo, '/members');

    const footerRes = await fetch(`${baseUrl}/api/admin/site-config/footer`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ shortIntro: 'Updated Intro', quickLinksTitle: 'Altered Links' }),
    });
    assert.equal(footerRes.status, 200);
    assert.equal((await footerRes.json()).footer.quickLinksTitle, 'Quick Links');

    // 2. Member cycle and duplicate Executive Board root checks
    const selfLoopRes = await fetch(`${baseUrl}/api/admin/members/member-susmita-panda`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ reportsTo: 'member-susmita-panda' }),
    });
    assert.equal(selfLoopRes.status, 400);

    const cycleRes = await fetch(`${baseUrl}/api/admin/members/member-debashis-mohanty`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ reportsTo: 'member-ananya-patra' }),
    });
    assert.equal(cycleRes.status, 400);
    assert.match((await cycleRes.json()).error, /loop/i);

    const dupRootRes = await fetch(`${baseUrl}/api/admin/members`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        id: 'member-second-root',
        fullName: 'Second Head',
        roleCategory: 'Executive Board',
        officialTitle: 'Co-Chair',
        reportsTo: null,
        shortBio: 'Test',
        profilePhoto: 'achievements/medalist-male-sanda.webp',
      }),
    });
    assert.equal(dupRootRes.status, 400);

    // 3. Cannot delete a Head Coach linked to a dojo
    const delCoachRes = await fetch(`${baseUrl}/api/admin/members/member-susmita-panda`, {
      method: 'DELETE',
      headers,
    });
    assert.equal(delCoachRes.status, 409);
    assert.match((await delCoachRes.json()).error, /Head Coach of Anandapur Hall/i);

    // Deleting a non-Head-Coach clears subordinates if any and succeeds
    const delRefRes = await fetch(`${baseUrl}/api/admin/members/member-pravat-sahoo`, {
      method: 'DELETE',
      headers,
    });
    assert.equal(delRefRes.status, 200);

    // 4. Deleting a dojo unlinks assigned members cleanly
    const delDojoRes = await fetch(`${baseUrl}/api/admin/dojos/dojo-anandapur`, {
      method: 'DELETE',
      headers,
    });
    assert.equal(delDojoRes.status, 200);
    const updatedAnanya = await memberStore.findById('member-ananya-patra');
    assert.equal(updatedAnanya.assignedDojo, null);

    // 5. Non-empty album delete blocked (409), empty album delete allowed (200)
    const delNonEmptyAlbum = await fetch(`${baseUrl}/api/admin/gallery-albums/championships`, {
      method: 'DELETE',
      headers,
    });
    assert.equal(delNonEmptyAlbum.status, 409);

    const delEmptyAlbum = await fetch(`${baseUrl}/api/admin/gallery-albums/empty-album`, {
      method: 'DELETE',
      headers,
    });
    assert.equal(delEmptyAlbum.status, 200);
  } finally {
    server.close();
  }
});

test('publicDataService hides videos from hidden albums, exposes galleryPreviewAlbums, and normalizes achievements order/fields', async () => {
  const customService = createPublicDataService({
    getSiteConfig: async () => BASELINE_SITE_CONFIG,
    getTestimonials: async () => [
      { id: 't-2', personDisplayName: 'B', role: 'Parent', testimonial: 'Second', displayOrder: 2, isVisible: true },
      {
        id: 't-1',
        personDisplayName: 'A',
        role: 'Coach',
        roleDisplay: '',
        testimonial: 'First',
        displayOrder: 1,
        isVisible: true,
      },
    ],
    getNews: async () => [],
    getEvents: async () => [],
    getDojos: async () => BASELINE_DOJOS,
    getAlbums: async () => [
      {
        id: 'championships',
        albumName: 'District Championships',
        albumCoverPhoto: 'events/district-championship-arena.webp',
        albumCoverAlt: 'District cover alt',
        isVisible: true,
      },
      { id: 'camps', albumName: 'Training & Camps', albumCoverPhoto: 'news/winter-taolu-camp.webp', isVisible: true },
    ],
    getMedia: async () => [
      {
        id: 'vid-hidden-only',
        albumIds: ['hidden-album'],
        mediaType: 'video',
        title: 'Hidden Album Video',
        captureDate: '2026-12-01',
        mediaUrl: 'gallery/changquan-taolu-routine.webp',
        isVisible: true,
      },
      {
        id: 'vid-shared-visible',
        albumIds: ['hidden-album', 'championships'],
        mediaType: 'video',
        title: 'Shared Visible Video',
        captureDate: '2026-12-02',
        mediaUrl: 'events/sanda-sparring-camp.webp',
        altText: 'Sanda highlight cover',
        isVisible: true,
      },
    ],
    getAchievements: async () => [
      {
        id: 'ach-state',
        athleteName: 'State Athlete',
        ageCategory: 'Junior',
        competitionLevel: 'State',
        medalWon: 'Silver',
        eventChampionshipName: 'Odisha Meet',
        athletePhoto: 'achievements/medalist-junior-podium.webp',
        createdAt: '2026-12-10T00:00:00Z',
        isVisible: true,
      },
      {
        id: 'ach-intl-old',
        athleteName: 'Older Intl',
        ageCategory: 'Senior',
        competitionLevel: 'International',
        medalWon: 'Gold',
        eventChampionshipName: 'South Asian',
        athletePhoto: 'achievements/medalist-female-taolu.webp',
        createdAt: '2026-11-01T00:00:00Z',
        isVisible: true,
      },
      {
        id: 'ach-intl-new',
        athleteName: 'Newer Intl',
        ageCategory: 'Senior',
        competitionLevel: 'International',
        medalWon: 'Bronze',
        eventChampionshipName: 'Asian Cup',
        athletePhoto: 'achievements/medalist-female-taolu.webp',
        createdAt: '2026-12-14T00:00:00Z',
        isVisible: true,
      },
    ],
    getMembers: async () => BASELINE_MEMBERS,
    getSponsors: async () => BASELINE_SPONSORS,
    getFaqs: async () => BASELINE_FAQS,
  });

  const home = await customService.getHomeData();
  assert.deepEqual(
    home.videoHighlights.map((v) => v.id),
    ['vid-shared-visible'],
  );
  assert.equal(home.videoHighlights[0].alt, 'Sanda highlight cover');
  assert.equal(home.galleryPreviewAlbums.length, 2);
  assert.equal(home.galleryPreviewAlbums[0].albumCoverAlt, 'District cover alt');
  assert.equal(home.testimonials[0].id, 't-1');
  assert.equal(home.testimonials[0].roleDisplay, 'Coach');
  assert.deepEqual(
    home.medalists.map((m) => m.id),
    ['ach-intl-new', 'ach-intl-old', 'ach-state'],
  );
  assert.equal(home.medalists[0].medalLine, 'Bronze Medal · Asian Cup');
  assert.equal(home.medalists[0].athleteAlt, 'Newer Intl');
});
