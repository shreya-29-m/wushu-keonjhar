import { describe, expect, it } from 'vitest';
import { apiRequest, fetchWithFallback, getApiBaseUrl, isApiConfigured } from '../lib/api';
import { getAchievementFilters } from '../services/achievementService';
import { submitInquiry } from '../services/contactService';
import { getEventFilters, getUpcomingEvents } from '../services/eventService';
import { getFaqTopics } from '../services/faqService';
import { getVideoHighlights } from '../services/galleryService';
import { getLatestNews, getNewsFilters } from '../services/newsService';
import { getAboutPageData, getNavigationLinks } from '../services/siteConfigService';
import { getLeadershipHierarchy, getMemberRoles } from '../services/memberService';

describe('API client and live/fallback behavior', () => {
  it('resolves base URL cleanly and reports configured state', () => {
    expect(getApiBaseUrl('http://localhost:4000/api/')).toBe('http://localhost:4000/api');
    expect(isApiConfigured('http://localhost:4000/api')).toBe(true);
    expect(isApiConfigured('')).toBe(false);
  });

  it('throws descriptive API error messages on non-2xx JSON responses', async () => {
    const mockFetch = async () => ({
      ok: false,
      status: 400,
      headers: { get: () => 'application/json' },
      json: async () => ({ error: 'Invalid input' }),
    });

    await expect(
      apiRequest('/contact', { method: 'POST', body: {}, baseUrl: 'http://localhost:4000/api', fetchImpl: mockFetch }),
    ).rejects.toThrow('Invalid input');
  });

  it('calls fallback only when unconfigured, returns API data on success, and rethrows errors when configured', async () => {
    const fallbackResult = await fetchWithFallback('/public/news', async () => [{ id: 'local-1' }], { baseUrl: '' });
    expect(fallbackResult).toEqual([{ id: 'local-1' }]);

    let fallbackCalled = false;
    const successFetch = async () => ({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => [{ id: 'live-1' }],
    });
    const liveResult = await fetchWithFallback(
      '/public/news',
      async () => {
        fallbackCalled = true;
        return [{ id: 'unexpected-fallback' }];
      },
      { baseUrl: 'http://localhost:4000/api', fetchImpl: successFetch },
    );
    expect(liveResult).toEqual([{ id: 'live-1' }]);
    expect(fallbackCalled).toBe(false);

    const networkError = new Error('Network unreachable');
    const offlineFetch = async () => {
      throw networkError;
    };
    await expect(
      fetchWithFallback(
        '/public/news',
        async () => {
          fallbackCalled = true;
          return [{ id: 'unexpected-fallback' }];
        },
        { baseUrl: 'http://localhost:4000/api', fetchImpl: offlineFetch },
      ),
    ).rejects.toBe(networkError);
    expect(fallbackCalled).toBe(false);

    const httpFailFetch = async () => ({
      ok: false,
      status: 503,
      headers: { get: () => 'application/json' },
      json: async () => ({ error: 'Service unavailable' }),
    });
    await expect(
      fetchWithFallback(
        '/public/news',
        async () => {
          fallbackCalled = true;
          return [];
        },
        { baseUrl: 'http://localhost:4000/api', fetchImpl: httpFailFetch },
      ),
    ).rejects.toThrow('Service unavailable');
    expect(fallbackCalled).toBe(false);

    const abortError = new DOMException('The operation was aborted.', 'AbortError');
    const timeoutFetch = async () => {
      throw abortError;
    };
    await expect(
      fetchWithFallback(
        '/public/news',
        async () => {
          fallbackCalled = true;
          return [];
        },
        { baseUrl: 'http://localhost:4000/api', fetchImpl: timeoutFetch },
      ),
    ).rejects.toBe(abortError);
    expect(fallbackCalled).toBe(false);
  });

  it('submits valid inquiries to POST /contact when configured and surfaces backend errors honestly', async () => {
    const successFetch = async (url, init) => {
      expect(url).toBe('http://localhost:4000/api/contact');
      expect(init.method).toBe('POST');
      return {
        ok: true,
        status: 201,
        headers: { get: () => 'application/json' },
        json: async () => ({ sent: true, id: 'msg-1', message: 'Thank you!' }),
      };
    };

    const okRes = await submitInquiry(
      {
        name: 'Aarav Mahanta',
        email: 'aarav@example.com',
        phone: '9876543210',
        topic: 'general',
        message: 'Testing live submission path.',
      },
      { baseUrl: 'http://localhost:4000/api', fetchImpl: successFetch },
    );
    expect(okRes.sent).toBe(true);
    expect(okRes.id).toBe('msg-1');

    const failFetch = async () => ({
      ok: false,
      status: 429,
      headers: { get: () => 'application/json' },
      json: async () => ({ error: 'Too many contact submissions.' }),
    });

    const failRes = await submitInquiry(
      {
        name: 'Aarav Mahanta',
        email: 'aarav@example.com',
        topic: 'general',
        message: 'Testing live rate limit path.',
      },
      { baseUrl: 'http://localhost:4000/api', fetchImpl: failFetch },
    );
    expect(failRes.sent).toBe(false);
    expect(failRes.error).toBe('Too many contact submissions.');
  });

  it('normalizes video highlight mediaUrl/title/meta/desc fields in live API mode', async () => {
    const mockFetch = async () => ({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => ({
        videoHighlights: [
          {
            id: 'gal-vid-1',
            mediaType: 'video',
            title: 'Changquan Gold Routine',
            shortCaption: 'South Asian Championship · 02:18',
            mediaUrl: 'gallery/changquan-taolu-routine.webp',
            videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
            category: 'Taolu Highlight',
            duration: '02:18',
          },
        ],
      }),
    });

    const highlights = await getVideoHighlights({ baseUrl: 'http://localhost:4000/api', fetchImpl: mockFetch });
    expect(highlights.length).toBe(1);
    expect(highlights[0].image).toBe('gallery/changquan-taolu-routine.webp');
    expect(highlights[0].alt).toBe('Changquan Gold Routine');
    expect(highlights[0].shortTitle).toBe('Changquan Gold Routine');
    expect(highlights[0].meta).toBe('South Asian Championship · 02:18');
    expect(highlights[0].desc).toBe('South Asian Championship · 02:18');
  });

  it('uses /public/home latestNews and upcomingEvents counts without extra client-side truncation', async () => {
    const calls = [];
    const mockFetch = async (url) => {
      calls.push(url);
      return {
        ok: true,
        status: 200,
        headers: { get: () => 'application/json' },
        json: async () => ({
          latestNews: Array.from({ length: 6 }, (_, i) => ({
            id: `news-${i + 1}`,
            headline: `Bulletin ${i + 1}`,
            publishDate: '2026-12-01',
          })),
          upcomingEvents: [{ id: 'ev-1', eventTitle: 'Future Meet', startDate: '2027-01-10' }],
        }),
      };
    };

    const opts = { baseUrl: 'http://localhost:4000/api', fetchImpl: mockFetch };
    const homeNews = await getLatestNews(null, opts);
    const homeEvents = await getUpcomingEvents(opts);

    expect(calls).toEqual(['http://localhost:4000/api/public/home', 'http://localhost:4000/api/public/home']);
    expect(homeNews.length).toBe(6);
    expect(homeEvents.length).toBe(1);
    expect(homeEvents[0].id).toBe('ev-1');
  });

  it('loads customized About blocks and respects empty affiliatedLinks arrays from live /public/home', async () => {
    const mockFetch = async () => ({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => ({
        siteConfig: {
          aboutWushu: {
            sectionHeading: 'About Wushu Live',
            simpleExplanation: 'Custom live text',
            sidePhoto: 'about/wushu-practice-weapons.webp',
            style1Title: 'Taolu',
            style1Explanation: 'Forms',
            style2Title: 'Sanda',
            style2Explanation: 'Sparring',
            detailSections: [
              { id: 'w-live-1', subtitle: 'Live', title: 'Live Wushu Card', body: ['Paragraph'], points: [] },
            ],
          },
          aboutAssociation: {
            establishedTag: 'Est. 2008',
            sectionHeading: 'KDWA Live',
            associationIntro: 'Live intro',
            sidePhoto: 'dojos/kalinga-nagar-central-dojo.webp',
            detailSections: [
              { id: 'a-live-1', subtitle: 'Live', title: 'Live Assoc Card', body: [], points: ['Point 1'] },
            ],
            affiliatedLinks: [],
          },
        },
        testimonials: [],
      }),
    });

    const pageData = await getAboutPageData({ baseUrl: 'http://localhost:4000/api', fetchImpl: mockFetch });
    expect(pageData.sections).toHaveLength(1);
    expect(pageData.sections[0].title).toBe('Live Assoc Card');
    expect(pageData.aboutWushuSections).toHaveLength(1);
    expect(pageData.aboutWushuSections[0].title).toBe('Live Wushu Card');
    expect(pageData.affiliatedLinks).toEqual([]);
  });

  it('derives dynamic News, Event, Achievement, Member, and FAQ filter options from live CMS records', async () => {
    const mockFetch = async (url) => {
      const json = async () => {
        if (url.endsWith('/public/news')) {
          return [
            { id: 'n1', headline: 'Championship Qualifiers', publishDate: '2027-01-18', category: 'Championship' },
            { id: 'n2', headline: 'Winter Clinic', publishDate: '2026-12-04', category: 'Training' },
          ];
        }
        if (url.endsWith('/public/events')) {
          return [
            { id: 'e1', eventType: 'Showcase', ageCategory: 'Junior' },
            { id: 'e2', eventType: 'Championship', ageCategory: 'Senior' },
          ];
        }
        if (url.endsWith('/public/achievements')) {
          return { items: [{ id: 'a1', competitionLevel: 'National', ageCategory: 'Junior' }] };
        }
        if (url.endsWith('/public/members')) {
          return { items: [{ id: 'm1', roleCategory: 'Head Coaches' }] };
        }
        return [{ id: 'f1', topic: 'Safety & Rules' }];
      };
      return { ok: true, status: 200, headers: { get: () => 'application/json' }, json };
    };

    const opts = { baseUrl: 'http://localhost:4000/api', fetchImpl: mockFetch };
    const newsFilters = await getNewsFilters(opts);
    expect(newsFilters.categories.map((c) => c.id)).toEqual(['all', 'Training', 'Championship']);
    expect(newsFilters.dateFilters.map((d) => d.id)).toEqual(['all', '2027-01', '2026-12']);
    expect(newsFilters.dateFilters[1].label).toBe('January 2027');

    const eventFilters = await getEventFilters(opts);
    expect(eventFilters.eventTypes.map((t) => t.id)).toEqual(['all', 'Championship', 'Showcase']);
    expect(eventFilters.ageCategories.map((a) => a.id)).toEqual(['all', 'Junior', 'Senior']);

    const achFilters = await getAchievementFilters(opts);
    expect(achFilters.tiers).toEqual(['all', 'National']);
    expect(achFilters.ageCategories).toEqual(['all', 'Junior']);

    expect(await getMemberRoles(opts)).toEqual(['All Members', 'Head Coaches']);
    expect(await getFaqTopics(opts)).toEqual(['All Topics', 'Safety & Rules']);
  });

  it('reads dynamic Navbar dropdown/more labels, preserves Footer link order by ID, and uses live Leadership config', async () => {
    const mockFetch = async (url) => ({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () =>
        url.endsWith('/public/home')
          ? {
              siteConfig: {
                navbar: {
                  primaryLinks: [
                    {
                      id: 'nav-about',
                      label: 'About Us Renamed',
                      to: '/#about',
                      showInPrimary: true,
                      showInFooter: true,
                    },
                    { id: 'nav-news', label: 'News Desk', to: '/news', showInPrimary: true, showInFooter: true },
                  ],
                  moreLinks: [{ id: 'nav-achievements', label: 'Medals', to: '/achievements', showInFooter: true }],
                  aboutDropdownLinks: [
                    { id: 'nav-about-association', label: 'Our Association', to: '/about#about-association' },
                    { id: 'nav-about-wushu', label: 'Wushu Sport', to: '/about#about-wushu' },
                  ],
                  moreButtonLabel: 'Explore',
                },
              },
            }
          : {
              hierarchy: {
                config: {
                  heading: 'Custom Leadership Title',
                  subtitle: 'Custom Leadership Subtitle',
                  backgroundPhoto: 'home/custom.webp',
                  ctaText: 'Meet Team',
                  ctaTo: '/ignored-route',
                },
                root: { id: 'm1' },
                branches: [],
              },
            },
    });

    const opts = { baseUrl: 'http://localhost:4000/api', fetchImpl: mockFetch };
    const nav = await getNavigationLinks(opts);
    expect(nav.moreButtonLabel).toBe('Explore');
    expect(nav.aboutDropdown.map((l) => l.label)).toEqual(['Our Association', 'Wushu Sport']);
    expect(nav.footerQuickLinks.map((l) => l.id)).toEqual(['nav-about', 'nav-news', 'nav-achievements']);

    const hierarchy = await getLeadershipHierarchy(opts);
    expect(hierarchy.config.heading).toBe('Custom Leadership Title');
    expect(hierarchy.config.ctaText).toBe('Meet Team');
    expect(hierarchy.config.ctaTo).toBe('/members');
  });
});
