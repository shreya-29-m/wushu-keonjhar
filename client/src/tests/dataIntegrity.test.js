import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ABOUT_ASSOCIATION, ABOUT_WUSHU, TESTIMONIALS } from '../data/aboutData';
import { ACHIEVEMENTS, MILESTONE_COUNTERS } from '../data/achievementsData';
import { DOJOS, GALLERY_PREVIEW_CARDS } from '../data/dojosData';
import { EVENT_AGE_CATEGORIES, EVENT_TYPES, EVENTS } from '../data/eventsData';
import { FAQS, INQUIRY_TOPICS } from '../data/faqsAndContactData';
import { GALLERY_ALBUMS, VIDEO_HIGHLIGHTS } from '../data/galleryData';
import { ACTIVE_ATHLETES_COUNTER, HERO_BANNER } from '../data/heroData';
import { IMAGES } from '../data/mediaUrls';
import { MEMBERS } from '../data/membersData';
import { FOOTER_QUICK_LINKS, MORE_NAV_LINKS, NAV_LINKS } from '../data/navigationData';
import { NEWS_CATEGORIES, NEWS_DATE_FILTERS, NEWS_ITEMS } from '../data/newsData';
import { ANNOUNCEMENTS, BRANDING, CONTACT_SECTION_CONFIG, FOOTER_DATA } from '../data/siteConfigData';
import { SPONSORS } from '../data/sponsorsData';

const PUBLIC_IMAGES_DIR = path.resolve(process.cwd(), 'public', 'images');

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function assertUniqueIds(items) {
  expect(items.length).toBeGreaterThan(0);
  const ids = items.map((item) => item.id);
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of ids) {
    expect(id).toBeTruthy();
  }
}

describe('KDWA static data integrity', () => {
  it('ensures every entity collection has unique non-empty ids', () => {
    assertUniqueIds(NEWS_ITEMS);
    assertUniqueIds(EVENTS);
    assertUniqueIds(DOJOS);
    assertUniqueIds(ACHIEVEMENTS);
    assertUniqueIds(MEMBERS);
    assertUniqueIds(SPONSORS);
    assertUniqueIds(FAQS);
    assertUniqueIds(ANNOUNCEMENTS);
    assertUniqueIds(TESTIMONIALS);
    assertUniqueIds(GALLERY_ALBUMS);
    assertUniqueIds(VIDEO_HIGHLIGHTS);
    assertUniqueIds(MILESTONE_COUNTERS);
    assertUniqueIds(GALLERY_PREVIEW_CARDS);
    assertUniqueIds(NAV_LINKS);
    assertUniqueIds(MORE_NAV_LINKS);
    assertUniqueIds(FOOTER_QUICK_LINKS);
    assertUniqueIds(INQUIRY_TOPICS);
    assertUniqueIds(NEWS_CATEGORIES);
    assertUniqueIds(NEWS_DATE_FILTERS);
    assertUniqueIds(EVENT_TYPES);
    assertUniqueIds(EVENT_AGE_CATEGORIES);
    assertUniqueIds(ABOUT_ASSOCIATION.pvmItems);
  });

  it('stores publish, capture, announcement, and event dates in ISO YYYY-MM-DD format', () => {
    for (const item of NEWS_ITEMS) {
      expect(item.publishDate).toMatch(ISO_DATE_RE);
    }
    for (const ev of EVENTS) {
      expect(ev.startDate).toMatch(ISO_DATE_RE);
      expect(ev.endDate).toMatch(ISO_DATE_RE);
    }
    for (const ann of ANNOUNCEMENTS) {
      expect(ann.startDate).toMatch(ISO_DATE_RE);
      expect(ann.endDate).toMatch(ISO_DATE_RE);
    }
    for (const album of GALLERY_ALBUMS) {
      const itemIds = album.items.map((item) => item.id);
      expect(new Set(itemIds).size).toBe(itemIds.length);
      for (const item of album.items) {
        expect(item.captureDate).toMatch(ISO_DATE_RE);
      }
    }
  });

  it('links member reportsTo references to valid existing member ids', () => {
    const memberIds = new Set(MEMBERS.map((m) => m.id));
    for (const member of MEMBERS) {
      if (member.reportsTo !== null) {
        expect(memberIds.has(member.reportsTo)).toBe(true);
      }
    }
  });

  it('uses external image assets for sponsors without inline SVG markup or unconfirmed IOC/IOA/World Games claims', () => {
    const blockedSponsorIds = new Set(['sponsor-ioc', 'sponsor-ioa', 'sponsor-world-games']);
    for (const sponsor of SPONSORS) {
      expect(sponsor.organizationLogo.startsWith('/images/sponsors/')).toBe(true);
      expect(sponsor.organizationLogo).not.toContain('<svg');
      expect(blockedSponsorIds.has(sponsor.id)).toBe(false);
      expect(sponsor.organizationLogo).not.toMatch(/\/(ioc|ioa|world-games)\.svg$/i);
      expect(sponsor.organizationName).not.toMatch(/Olympic Committee|World Games|\bIOA\b/i);
    }
  });

  it('keeps core config, navigation, and inquiry options intact', () => {
    expect(HERO_BANNER.mainHeadline).toBeTruthy();
    expect(typeof ACTIVE_ATHLETES_COUNTER.activeAthletesCount).toBe('number');
    expect(ABOUT_WUSHU.sectionHeading).toBeTruthy();
    expect(ABOUT_ASSOCIATION.pvmItems.length).toBe(3);
    expect(NAV_LINKS.length).toBeGreaterThan(0);
    expect(MORE_NAV_LINKS.length).toBe(3);
    expect(FOOTER_QUICK_LINKS.length).toBeGreaterThan(0);
    expect(FOOTER_DATA.officeAddressLines.length).toBeGreaterThan(0);
    expect(NEWS_CATEGORIES.length).toBeGreaterThan(0);
    const topicValues = INQUIRY_TOPICS.map((t) => t.value);
    expect(topicValues).toContain('get-dojo-featured');
    expect(BRANDING.associationLogo).toBeTruthy();
    expect(CONTACT_SECTION_CONFIG.officialEmail).toBe(FOOTER_DATA.officialEmail);
    expect(CONTACT_SECTION_CONFIG.officialPhone).toBe(FOOTER_DATA.officialPhone);
    for (const ann of ANNOUNCEMENTS) {
      expect(ann.href).toMatch(/^\/(#\w+|\w+)/);
    }
  });

  it('verifies every local image and sponsor SVG asset exists on disk', () => {
    for (const relPath of Object.values(IMAGES)) {
      expect(fs.existsSync(path.join(PUBLIC_IMAGES_DIR, relPath))).toBe(true);
    }
    for (const sponsor of SPONSORS) {
      const stripped = sponsor.organizationLogo.replace(/^\/images\//, '');
      expect(fs.existsSync(path.join(PUBLIC_IMAGES_DIR, stripped))).toBe(true);
    }
  });
});
