import { describe, expect, it } from 'vitest';
import { getAchievementFilters, getAchievements, getMedalSummary } from '../services/achievementService';
import { getInquiryTopics, submitInquiry } from '../services/contactService';
import { getDojoDetailsMap, getDojos, getDojosAndGalleryPreview } from '../services/dojoService';
import { getCalendarMonths, getEventFilters, getEvents, getUpcomingEvents } from '../services/eventService';
import { getFaqs, getFaqTopics, getHomeFaqs } from '../services/faqService';
import { getAlbums, getGalleryMedia, getVideoHighlights } from '../services/galleryService';
import { getLeadershipHierarchy, getMemberRoles, getMembers } from '../services/memberService';
import { getLatestNews, getNews, getNewsFilters } from '../services/newsService';
import {
  getAboutData,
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

    const upcoming = await getUpcomingEvents();
    expect(upcoming.length).toBeGreaterThan(0);

    const champs = await getEvents({ eventType: 'Championship' });
    expect(champs.length).toBeGreaterThan(0);
    expect(champs.every((e) => e.eventType === 'Championship')).toBe(true);

    const months = await getCalendarMonths();
    expect(months.length).toBeGreaterThan(0);
    expect(months[0].events).toBeTypeOf('object');
  });

  it('derives dojo details map and homepage previews from dojo data', async () => {
    const allDojos = await getDojos();
    const pageDojos = await getDojos({ onlyDojosPage: true });
    expect(allDojos.length).toBeGreaterThanOrEqual(pageDojos.length);

    const detailsMap = await getDojoDetailsMap();
    expect(detailsMap.all).toBeDefined();
    for (const dojo of allDojos) {
      expect(detailsMap[dojo.key]).toBeDefined();
      expect(detailsMap[dojo.key].name).toBe(dojo.fullName);
    }

    const preview = await getDojosAndGalleryPreview();
    expect(preview.length).toBeGreaterThan(allDojos.length);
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
    expect(about.testimonials.every((t) => t.approvedForPublication)).toBe(true);
    expect(announcements.length).toBeGreaterThan(0);
    expect(sponsors.sponsors.every((s) => s.showOnWebsite)).toBe(true);
    expect(footer.officeAddressLines).toEqual(contact.officeAddressLines);

    const faqs = await getFaqs({ topic: 'Admissions' });
    expect(faqs.every((f) => f.topic === 'Admissions')).toBe(true);
    expect((await getFaqTopics()).length).toBeGreaterThan(1);
    expect((await getHomeFaqs()).length).toBeGreaterThan(0);
    expect((await getInquiryTopics()).length).toBeGreaterThan(0);

    const res = await submitInquiry({
      name: 'Test User',
      email: 'athlete@example.com',
      topic: 'admissions',
      message: 'Hello world testing.',
    });
    expect(res.sent).toBe(false);
    expect(res.demo).toBe(true);
    expect(res.message).toMatch(/Demo mode/i);
  });

  it('validates inquiry email presence and format in submitInquiry', async () => {
    const valid = await submitInquiry({
      name: 'Test User',
      email: '  athlete@example.com  ',
      topic: 'admissions',
      message: 'Looking for admission timings.',
    });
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
