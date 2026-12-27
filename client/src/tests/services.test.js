import { describe, expect, it } from 'vitest';
import { getAchievementFilters, getAchievements, getMedalSummary } from '../services/achievementService';
import { getInquiryTopics, submitInquiry } from '../services/contactService';
import {
  getDojoDetailsMap,
  getDojos,
  getDojosAndGalleryPreview,
  getGalleryPreviewCards,
} from '../services/dojoService';
import {
  buildCalendarMonthsFromEvents,
  getCalendarMonths,
  getEventFilters,
  getEvents,
  getUpcomingEvents,
} from '../services/eventService';
import { getFaqs, getFaqTopics, getHomeFaqs } from '../services/faqService';
import { getAlbums, getGalleryMedia, getVideoHighlights } from '../services/galleryService';
import { getLeadershipHierarchy, getMemberRoles, getMembers } from '../services/memberService';
import { getLatestNews, getNews, getNewsFilters } from '../services/newsService';
import {
  getAboutData,
  getAboutPageData,
  getAnnouncements,
  getBranding,
  getContactOffice,
  getFooterData,
  getHeroData,
  getNavigationLinks,
} from '../services/siteConfigService';
import { getSponsorsStrip } from '../services/sponsorService';
import { getImageUrl } from '../services/mediaService';
import { getYouTubeEmbedUrl } from '../utils/videoUtils';

describe('KDWA service layer', () => {
  it('filters news by month, category, and search query', async () => {
    const { dateFilters } = await getNewsFilters();
    expect(dateFilters.length).toBeGreaterThan(1);

    const latest = await getLatestNews(2);
    expect(latest.length).toBe(2);
    expect(latest[0].publishDate >= latest[1].publishDate).toBe(true);

    const decNews = await getNews({ month: '2026-12' });
    expect(decNews.every((n) => n.publishDate.startsWith('2026-12'))).toBe(true);

    const emptyNews = await getNews({ query: 'nonexistent-keyword-xyz' });
    expect(emptyNews).toEqual([]);
  });

  it('derives calendar months and filters events accurately', async () => {
    const filters = await getEventFilters();
    expect(filters.eventTypes.length).toBeGreaterThan(1);

    const noUpcoming = await getUpcomingEvents({ baseUrl: '', todayIso: '2026-12-26' });
    expect(noUpcoming).toEqual([]);

    const onEventDay = await getUpcomingEvents({ baseUrl: '', todayIso: '2026-05-09' });
    expect(onEventDay.map((e) => e.id)).toEqual(['event-anandapur-outreach-2026']);

    const activeOnly = await getUpcomingEvents({ baseUrl: '', todayIso: '2026-04-01', limit: 2 });
    expect(activeOnly.length).toBe(2);
    expect(activeOnly.every((e) => (e.endDate || e.startDate) >= '2026-04-01')).toBe(true);

    const champs = await getEvents({ eventType: 'Championship' });
    expect(champs.length).toBeGreaterThan(0);
    expect(champs.every((e) => e.eventType === 'Championship')).toBe(true);

    const months = await getCalendarMonths();
    expect(months.length).toBeGreaterThan(0);
    expect(months[0].events).toBeTypeOf('object');

    const crossMonth = buildCalendarMonthsFromEvents([
      {
        id: 'ev-cross',
        eventTitle: 'Inter-District Spring Meet',
        startDate: '2026-03-30',
        endDate: '2026-04-02',
        venueLocation: 'Keonjhar Indoor Stadium',
      },
    ]);
    expect(crossMonth.map((m) => m.monthKey)).toEqual(['2026-03', '2026-04']);
    expect(Object.keys(crossMonth[0].events).map(Number)).toEqual([30, 31]);
    expect(Object.keys(crossMonth[1].events).map(Number)).toEqual([1, 2]);
    expect(crossMonth[1].events[2][0].title).toBe('Inter-District Spring Meet');

    const overlapping = buildCalendarMonthsFromEvents([
      {
        id: 'ev-span',
        eventTitle: 'Spring Taolu Camp',
        startDate: '2026-06-10',
        endDate: '2026-06-13',
        venueLocation: 'Keonjhar Stadium',
      },
      {
        id: 'ev-same-day',
        eventTitle: 'District Referee Clinic',
        startDate: '2026-06-11',
        endDate: '2026-06-12',
        venueLocation: 'Barbil Complex',
      },
      {
        id: 'ev-single',
        eventTitle: 'Medal Ceremony',
        startDate: '2026-06-12',
        endDate: '2026-06-12',
        venueLocation: 'Town Hall',
      },
    ]);
    expect(overlapping[0].events[10].map((e) => e.title)).toEqual(['Spring Taolu Camp']);
    expect(overlapping[0].events[11].map((e) => e.title)).toEqual(['Spring Taolu Camp', 'District Referee Clinic']);
    expect(overlapping[0].events[12].map((e) => e.title)).toEqual([
      'Spring Taolu Camp',
      'District Referee Clinic',
      'Medal Ceremony',
    ]);
    expect(overlapping[0].events[13].map((e) => e.title)).toEqual(['Spring Taolu Camp']);
  });

  it('derives dojo details map and homepage previews from dojo data', async () => {
    const allDojos = await getDojos();
    const pageDojos = await getDojos({ onlyDojosPage: true });
    expect(allDojos.length).toBeGreaterThanOrEqual(pageDojos.length);

    const detailsMap = await getDojoDetailsMap();
    expect(detailsMap.all).toBeDefined();
    for (const dojo of allDojos) {
      expect(dojo.headCoachName).toBeTruthy();
      expect(detailsMap[dojo.key]).toBeDefined();
      expect(detailsMap[dojo.key].name).toBe(dojo.fullName);
    }

    const preview = await getDojosAndGalleryPreview();
    expect(preview.length).toBeGreaterThan(allDojos.length);
    const dojoPreviews = preview.filter((c) => !c.isSecondaryTag);
    expect(dojoPreviews.length).toBe(allDojos.length);
    expect(dojoPreviews.every((c) => c.href.startsWith('/dojos?dojo='))).toBe(true);

    const galleryOnly = await getGalleryPreviewCards();
    expect(galleryOnly.length).toBeGreaterThan(0);
    expect(galleryOnly.every((g) => g.isSecondaryTag)).toBe(true);
  });

  it('calculates album counts and filters gallery media items', async () => {
    const albums = await getAlbums();
    expect(albums.length).toBeGreaterThan(0);
    expect(albums[0].counts).toContain('Photos');

    const videos = await getGalleryMedia({ mediaType: 'video' });
    expect(videos.length).toBeGreaterThan(0);
    expect(videos.every((v) => v.mediaType === 'video')).toBe(true);

    const highlights = await getVideoHighlights();
    expect(highlights.length).toBeGreaterThan(0);
  });

  it('filters achievements by tier and age category', async () => {
    const filters = await getAchievementFilters();
    expect(filters.tiers).toContain('National');

    const nationalSeniors = await getAchievements({ tier: 'National', ageCategory: 'Senior' });
    expect(nationalSeniors.every((a) => a.competitionLevel === 'National' && a.ageCategory === 'Senior')).toBe(true);

    const summary = await getMedalSummary();
    expect(summary.length).toBe(3);
  });

  it('builds a valid leadership hierarchy tree from reportsTo relations', async () => {
    const roles = await getMemberRoles();
    expect(roles).toContain('All Members');

    const coaches = await getMembers({ roleCategory: 'Head Coaches' });
    expect(coaches.every((m) => m.roleCategory === 'Head Coaches')).toBe(true);

    const tree = await getLeadershipHierarchy();
    expect(tree.root).not.toBeNull();
    expect(tree.root.reportsTo).toBeNull();
    expect(tree.branches.length).toBe(2);
    for (const branch of tree.branches) {
      expect(branch.lead.reportsTo).toBe(tree.root.id);
      expect(branch.subNodes.length).toBeGreaterThan(0);
      for (const child of branch.subNodes) {
        expect(child.reportsTo).toBe(branch.lead.id);
      }
    }
  });

  it('keeps shared office address in footer and contact config and keeps demo-mode submit explicit', async () => {
    const [footer, contact, branding, nav, hero, about, announcements, sponsors] = await Promise.all([
      getFooterData(),
      getContactOffice(),
      getBranding(),
      getNavigationLinks(),
      getHeroData(),
      getAboutData(),
      getAnnouncements(),
      getSponsorsStrip(),
    ]);

    expect(branding.associationFullName).toBe('Keonjhar District Wushu Association');
    expect(nav.primary.length).toBeGreaterThan(0);
    expect(hero.stats.length).toBe(4);
    expect(about.testimonials.every((t) => t.isVisible ?? t.approvedForPublication)).toBe(true);
    expect(announcements.length).toBeGreaterThan(0);
    expect(announcements.every((a) => a.href.startsWith('/news?article='))).toBe(true);
    expect(sponsors.sponsors.every((s) => s.isVisible ?? s.showOnWebsite)).toBe(true);
    expect(footer.officeAddressLines).toEqual(contact.officeAddressLines);

    const aboutPage = await getAboutPageData();
    expect(aboutPage.sections.length).toBeGreaterThan(0);
    expect(aboutPage.aboutWushuSections.length).toBeGreaterThan(0);
    expect(aboutPage.affiliatedLinks.length).toBeGreaterThan(0);
    expect(aboutPage.affiliatedLinks.every((l) => l.url.startsWith('https://'))).toBe(true);

    const faqs = await getFaqs({ topic: 'Admissions' });
    expect(faqs.every((f) => f.topic === 'Admissions')).toBe(true);
    expect((await getFaqTopics()).length).toBeGreaterThan(1);
    expect((await getHomeFaqs()).length).toBeGreaterThan(0);
    expect((await getInquiryTopics()).length).toBeGreaterThan(0);

    const res = await submitInquiry(
      {
        name: 'Test User',
        email: 'athlete@example.com',
        topic: 'admissions',
        message: 'Hello world testing.',
      },
      { baseUrl: '' },
    );
    expect(res.sent).toBe(false);
    expect(res.demo).toBe(true);
    expect(res.message).toMatch(/Demo mode/i);
  });

  it('validates inquiry email presence and format in submitInquiry', async () => {
    const valid = await submitInquiry(
      {
        name: 'Test User',
        email: '  athlete@example.com  ',
        topic: 'admissions',
        message: 'Looking for admission timings.',
      },
      { baseUrl: '' },
    );
    expect(valid.sent).toBe(false);
    expect(valid.demo).toBe(true);
    expect(valid.error).toBeUndefined();

    const missingEmail = await submitInquiry({
      name: 'Test User',
      topic: 'admissions',
      message: 'Looking for admission timings.',
    });
    expect(missingEmail.sent).toBe(false);
    expect(missingEmail.demo).toBeUndefined();
    expect(missingEmail.error).toMatch(/missing required/i);

    const blankEmail = await submitInquiry({
      name: 'Test User',
      email: '   ',
      topic: 'admissions',
      message: 'Looking for admission timings.',
    });
    expect(blankEmail.sent).toBe(false);
    expect(blankEmail.error).toMatch(/missing required/i);

    for (const badEmail of ['not-an-email', 'user@domain', 'bad space@example.com', `${'a'.repeat(115)}@example.com`]) {
      const invalid = await submitInquiry({
        name: 'Test User',
        email: badEmail,
        topic: 'admissions',
        message: 'Looking for admission timings.',
      });
      expect(invalid.sent).toBe(false);
      expect(invalid.demo).toBeUndefined();
      expect(invalid.error).toMatch(/valid email/i);
    }
  });

  it('resolves relative image paths through getImageUrl and validates YouTube URLs safely', () => {
    expect(getImageUrl('home/hero-taolu-group.webp')).toBe('/images/home/hero-taolu-group.webp');
    expect(getImageUrl('/images/sponsors/wai.svg')).toBe('/images/sponsors/wai.svg');
    expect(getImageUrl('')).toBe('');

    expect(getYouTubeEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0',
    );
    expect(getYouTubeEmbedUrl('https://youtu.be/dQw4w9WgXcQ')).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0',
    );
    expect(getYouTubeEmbedUrl('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0',
    );
    expect(getYouTubeEmbedUrl('https://evil.example.com/embed/123')).toBeNull();
    expect(getYouTubeEmbedUrl('')).toBeNull();
  });
});
