import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getInquiryTopics } from '../services/contactService';
import { getGalleryPreviewCards } from '../services/dojoService';
import { getUpcomingEvents } from '../services/eventService';
import { getHomeFaqs } from '../services/faqService';
import { getVideoHighlights } from '../services/galleryService';
import { getLatestNews } from '../services/newsService';
import {
  clearHomeCache,
  getAnnouncements,
  getBranding,
  getContactOffice,
  getFooterData,
  getHeroData,
  getNavigationLinks,
  notifyBrandingUpdated,
} from '../services/siteConfigService';

const MOCK_HOME = {
  siteConfig: {
    branding: { associationShortName: 'KDWA', associationSubtitle: 'Wushu', associationFullName: 'Keonjhar Wushu' },
    navbar: { primaryLinks: [{ id: 'nav-about', label: 'About', to: '/about', showInFooter: true }], moreLinks: [] },
    footer: { shortIntro: 'Intro', copyrightLine: '© KDWA' },
    contactOffice: {
      officeTitle: 'Office',
      officeAddressLines: ['Keonjhar'],
      officialEmail: 'a@b.com',
      officialPhone: '123',
    },
    heroBanner: { mainHeadline: 'Hero', shortIntro: 'Intro', firstButtonText: 'Join', secondButtonText: 'More' },
  },
  stats: [{ id: 'dojos', value: 2, display: '2', label: 'Affiliated Dojos' }],
  announcements: [{ id: 'a1', text: 'Update' }],
};

describe('siteConfigService Home API request deduplication', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    clearHomeCache();
    vi.stubEnv('VITE_API_URL', 'https://api.example.test');
  });

  afterEach(() => {
    clearHomeCache();
    vi.unstubAllEnvs();
    globalThis.fetch = originalFetch;
  });

  it('deduplicates concurrent Home callers into one GET /public/home request and clears after completion', async () => {
    let resolveFetch;
    const fetchMock = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        }),
    );
    globalThis.fetch = fetchMock;

    const pending = Promise.all([
      getBranding(),
      getNavigationLinks(),
      getFooterData(),
      getContactOffice(),
      getAnnouncements(),
      getHeroData(),
    ]);

    await Promise.resolve();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveFetch({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => MOCK_HOME,
    });

    const [branding, nav, footer, contact, announcements, hero] = await pending;
    expect(branding.associationShortName).toBe('KDWA');
    expect(nav.primary).toHaveLength(1);
    expect(footer.copyrightLine).toBe('© KDWA');
    expect(contact.officeTitle).toBe('Office');
    expect(announcements).toHaveLength(1);
    expect(hero.banner.mainHeadline).toBe('Hero');

    // Subsequent call after completion fetches fresh data
    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => MOCK_HOME,
    }));
    await getBranding();
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('clears in-flight promise on failure and bypasses shared cache for custom options', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new Error('Network down');
    });

    await expect(getBranding()).rejects.toThrow('Network down');

    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => MOCK_HOME,
    }));
    const recovered = await getBranding();
    expect(recovered.associationShortName).toBe('KDWA');
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);

    const customFetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => MOCK_HOME,
    }));
    await getNavigationLinks({ fetchImpl: customFetch, baseUrl: 'https://custom.example.test' });
    expect(customFetch).toHaveBeenCalledTimes(1);
  });

  it('preserves newer in-flight promise when an older request settles after clearHomeCache or notifyBrandingUpdated', async () => {
    const deferreds = [];
    globalThis.fetch = vi.fn(
      () =>
        new Promise((resolve) => {
          deferreds.push(resolve);
        }),
    );

    const reqA = getBranding();
    await Promise.resolve();
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);

    clearHomeCache();

    const reqB = getNavigationLinks();
    await Promise.resolve();
    expect(globalThis.fetch).toHaveBeenCalledTimes(2);

    // Resolve A while B is still pending -> must NOT clear B's in-flight promise
    deferreds[0]({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => MOCK_HOME,
    });
    await reqA;

    // Caller while B is still pending must share B (no Request C)
    const sharedWithB = getFooterData();
    await Promise.resolve();
    expect(globalThis.fetch).toHaveBeenCalledTimes(2);

    // notifyBrandingUpdated resets so a new caller starts a fresh request
    notifyBrandingUpdated();
    const reqC = getHeroData();
    await Promise.resolve();
    expect(globalThis.fetch).toHaveBeenCalledTimes(3);

    for (const resolve of deferreds.slice(1)) {
      resolve({
        ok: true,
        status: 200,
        headers: { get: () => 'application/json' },
        json: async () => MOCK_HOME,
      });
    }
    await Promise.all([reqB, sharedWithB, reqC]);
  });

  it('shares a single GET /public/home request across all home section services', async () => {
    const crossServiceHome = {
      ...MOCK_HOME,
      siteConfig: {
        ...MOCK_HOME.siteConfig,
        inquiryTopics: [{ id: 't1', value: 'admissions', label: 'Admissions' }],
      },
      galleryPreviewAlbums: [{ id: 'alb-1', albumName: 'Championships', albumCoverPhoto: '/a.jpg', items: [] }],
      upcomingEvents: [{ id: 'ev-1', eventTitle: 'Spring Camp', startDate: '2026-08-01', endDate: '2026-08-02' }],
      faqsPreview: [{ id: 'faq-1', question: 'Age?', answer: '6+' }],
      videoHighlights: [{ id: 'vid-1', title: 'Highlight', videoUrl: 'https://youtu.be/dQw4w9WgXcQ' }],
      latestNews: [{ id: 'news-1', headline: 'Camp Update', publishDate: '2026-08-01' }],
    };

    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => crossServiceHome,
    }));
    globalThis.fetch = fetchMock;

    const [branding, topics, previewCards, events, faqs, videos, news] = await Promise.all([
      getBranding(),
      getInquiryTopics(),
      getGalleryPreviewCards(),
      getUpcomingEvents(),
      getHomeFaqs(3),
      getVideoHighlights(),
      getLatestNews(4),
    ]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(branding.associationShortName).toBe('KDWA');
    expect(topics[0].id).toBe('t1');
    expect(previewCards[0].title).toBe('Championships');
    expect(events[0].eventTitle).toBe('Spring Camp');
    expect(faqs[0].id).toBe('faq-1');
    expect(videos[0].title).toBe('Highlight');
    expect(news[0].headline).toBe('Camp Update');
  });
});
