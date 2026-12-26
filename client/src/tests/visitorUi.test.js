import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import AlbumModal from '../components/gallery/AlbumModal';
import DojoCard from '../components/cards/DojoCard';
import EventCard from '../components/cards/EventCard';
import NewsCard from '../components/cards/NewsCard';
import EmptyState from '../components/common/EmptyState';
import NavLink from '../components/common/NavLink';
import DojoDetailsModal from '../components/dojos/DojoDetailsModal';
import Footer from '../components/layout/Footer';
import NewsArticleModal from '../components/news/NewsArticleModal';
import ContactSection from '../features/home/ContactSection';
import EventsSection from '../features/home/EventsSection';
import FaqsPage from '../pages/FaqsPage';
import MembersPage from '../pages/MembersPage';
import { isEventCompleted } from '../utils/dateUtils';
import { classifyActionDestination } from '../utils/urlUtils';

describe('Visitor UI fixes', () => {
  it('applies emerald hover and active styles consistently on NavLink desktop variant', () => {
    const activeHtml = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(NavLink, { to: '/#about', active: true, variant: 'desktop' }, 'About'),
      ),
    );
    const inactiveHtml = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(NavLink, { to: '/#about', active: false, variant: 'desktop' }, 'About'),
      ),
    );
    expect(activeHtml).toContain('text-light-primary');
    expect(activeHtml).toContain('bg-light-surface-variant/60');
    expect(inactiveHtml).toContain('hover:bg-light-surface-variant/40');
    expect(inactiveHtml).toContain('hover:text-light-primary');
  });

  it('renders ContactSection with accessible consent checkbox above Send button and View Map trigger', () => {
    const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(ContactSection)));
    expect(html).toContain('id="contact-consent"');
    expect(html).toContain('I agree to be contacted by Keonjhar District Wushu Association regarding my inquiry.');
    expect(html).toContain('View Map');
  });

  it('renders YouTube iframe when videoUrl is valid and clean fallback preview when empty in AlbumModal', () => {
    const linkedAlbum = {
      id: 'a1',
      albumName: 'Championships',
      items: [
        {
          id: 'vid-1',
          mediaType: 'video',
          title: 'Changquan Routine',
          shortCaption: 'Finals',
          duration: '02:18',
          mediaUrl: 'gallery/changquan-taolu-routine.webp',
          videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
        },
      ],
    };
    const linkedHtml = renderToStaticMarkup(
      createElement(AlbumModal, { album: linkedAlbum, initialIndex: 0, onClose: () => {} }),
    );
    expect(linkedHtml).toContain('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0');

    const unlinkedAlbum = {
      ...linkedAlbum,
      items: [{ ...linkedAlbum.items[0], id: 'vid-2', videoUrl: '' }],
    };
    const unlinkedHtml = renderToStaticMarkup(
      createElement(AlbumModal, { album: unlinkedAlbum, initialIndex: 0, onClose: () => {} }),
    );
    expect(unlinkedHtml).not.toContain('<iframe');
    expect(unlinkedHtml).not.toContain('play_arrow');
    expect(unlinkedHtml).not.toMatch(/coming soon/i);
  });

  it('renders NewsCard and NewsArticleModal cleanly with optional coverPhoto and no unrelated action buttons', () => {
    const textOnlyNews = {
      id: 'news-no-img',
      headline: 'Selection Circular Issued',
      publishDate: '2026-12-10',
      category: 'Selection',
      whereToShow: 'News Page Only',
      shortSummary: 'Athletes should bring original birth certificates.',
      fullContent: 'Detailed reporting instructions for Keonjhar district athletes.',
      coverPhoto: '',
      actionButtonText: 'Visit Dojo',
      actionButtonDestination: '/dojos',
    };

    const rowHtml = renderToStaticMarkup(
      createElement(MemoryRouter, null, createElement(NewsCard, { item: textOnlyNews, variant: 'date-row' })),
    );
    expect(rowHtml).not.toContain('<img');
    expect(rowHtml).not.toContain('Visit Dojo');

    const homeHtml = renderToStaticMarkup(
      createElement(MemoryRouter, null, createElement(NewsCard, { item: textOnlyNews, variant: 'horizontal' })),
    );
    expect(homeHtml).toContain('/news?article=news-no-img');

    const modalHtml = renderToStaticMarkup(
      createElement(MemoryRouter, null, createElement(NewsArticleModal, { article: textOnlyNews, onClose: () => {} })),
    );
    expect(modalHtml).toContain('Selection Circular Issued');
    expect(modalHtml).toContain('Detailed reporting instructions for Keonjhar district athletes.');
    expect(modalHtml).toContain('Visit Dojo');
    expect(modalHtml).toContain('/dojos');
    expect(modalHtml).not.toContain('<img');
  });

  it('renders EventCard accordions on EventsPage without action buttons and redirects compact cards to /events', () => {
    const sampleEvent = {
      id: 'event-test-1',
      eventTitle: 'District Championship',
      eventType: 'Championship',
      ageCategory: 'Combined',
      startDate: '2026-02-14',
      endDate: '2026-02-16',
      startTime: '08:00',
      endTime: '18:00',
      venueLocation: 'Keonjhar Indoor Stadium',
      shortDescription: 'District Taolu and Sanda championship.',
      schedule: 'Day 1 preliminaries and Day 2 finals.',
      guidelines: 'Bring age proof ID.',
      registrationInfo: 'Register via coach.',
      eventPhoto: 'events/district-championship-arena.webp',
      eventAlt: 'Championship arena',
      buttonText: 'View Schedule',
    };

    const expandedHtml = renderToStaticMarkup(
      createElement(EventCard, { event: sampleEvent, variant: 'horizontal', isExpanded: true, onToggle: () => {} }),
    );
    expect(expandedHtml).toContain('Day 1 preliminaries and Day 2 finals.');
    expect(expandedHtml).toContain('Bring age proof ID.');
    expect(expandedHtml).not.toContain('View Schedule');

    const compactHtml = renderToStaticMarkup(
      createElement(MemoryRouter, null, createElement(EventCard, { event: sampleEvent, variant: 'compact' })),
    );
    expect(compactHtml).toContain('/events?event=event-test-1');

    const completedHtml = renderToStaticMarkup(
      createElement(EventCard, {
        event: sampleEvent,
        variant: 'horizontal',
        todayIso: '2026-02-17',
      }),
    );
    expect(completedHtml).toContain('Completed');

    const ongoingHtml = renderToStaticMarkup(
      createElement(EventCard, {
        event: sampleEvent,
        variant: 'horizontal',
        todayIso: '2026-02-16',
      }),
    );
    expect(ongoingHtml).not.toContain('Completed');
    expect(isEventCompleted(sampleEvent, '2026-02-16')).toBe(false);
    expect(isEventCompleted(sampleEvent, '2026-02-17')).toBe(true);
  });

  it('renders homepage upcoming events empty-state message with link to /events', () => {
    const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(EventsSection)));
    expect(html).toContain('No events planned right now.');
    expect(html).toContain('See past events');
    expect(html).toContain('href="/events"');
  });

  it('links Contact Dojo to pre-filled /contact, routes FAQs CTA to /contact, and renders Footer logo', () => {
    const dojo = {
      id: 'dojo-kalinga-nagar',
      dojoName: 'Kalinga Nagar Dojo',
      fullName: 'Kalinga Nagar Central Dojo',
      townArea: 'Keonjhar Town',
      headCoachName: 'Debashis Mohanty',
      trainingStyles: ['Taolu', 'Weapons'],
      morningStartTime: '06:00',
      morningEndTime: '08:00',
      eveningStartTime: '17:00',
      eveningEndTime: '19:30',
      dojoPhoto: 'dojos/kalinga-nagar-central-dojo.webp',
      dojoAlt: 'Dojo floor',
      shortMapLabel: 'Mining Road',
      mapPinPos: { left: '42%', top: '44%' },
    };
    const dojoHtml = renderToStaticMarkup(
      createElement(MemoryRouter, null, createElement(DojoCard, { dojo, variant: 'full' })),
    );
    expect(dojoHtml).toContain('/contact?dojo=Kalinga%20Nagar%20Central%20Dojo&amp;topic=admission-camp');

    const prefilledContactHtml = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        { initialEntries: ['/contact?dojo=Barbil%20Sports%20Complex%20Dojo&topic=admission-camp'] },
        createElement(ContactSection),
      ),
    );
    expect(prefilledContactHtml).toContain('Pre-filled inquiry for: Barbil Sports Complex Dojo');

    const faqsHtml = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(FaqsPage)));
    expect(faqsHtml).toContain('href="/contact"');

    const footerHtml = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Footer)));
    expect(footerHtml).toContain('kdwa-emblem.svg');
  });

  it('renders DojoDetailsModal without a cross icon button, supports EmptyState resetTo=/news, and places Members Directory before Leadership Tree', () => {
    const dojo = {
      id: 'dojo-kalinga-nagar',
      dojoName: 'Kalinga Nagar Dojo',
      fullName: 'Kalinga Nagar Central Dojo',
      townArea: 'Keonjhar Town',
      headCoachName: 'Debashis Mohanty',
      trainingStyles: ['Taolu', 'Weapons'],
      morningStartTime: '06:00',
      morningEndTime: '08:00',
      eveningStartTime: '17:00',
      eveningEndTime: '19:30',
      dojoPhoto: 'dojos/kalinga-nagar-central-dojo.webp',
      dojoAlt: 'Dojo floor',
      fullAddress: 'Keonjhar Indoor Stadium, Mining Road',
      howToReach: '500m east of bus stand.',
      contactPhone: '+91 6766 254 810',
      contactEmail: 'contact@keonjharwushu.org',
    };
    const modalHtml = renderToStaticMarkup(
      createElement(MemoryRouter, null, createElement(DojoDetailsModal, { dojo, onClose: () => {} })),
    );
    expect(modalHtml).not.toContain('aria-label="Close dojo details"');
    expect(modalHtml).toContain('Contact Dojo');
    expect(modalHtml).toContain('500m east of bus stand.');

    const emptyHtml = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(EmptyState, {
          title: 'No matching news',
          resetLabel: 'Show All News',
          resetTo: '/news',
        }),
      ),
    );
    expect(emptyHtml).toContain('href="/news"');

    const previewBtnHtml = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(DojoCard, {
          card: {
            id: 'preview-kalinga',
            tag: 'Dojo · Keonjhar',
            title: 'Kalinga Nagar Dojo',
            meta: '06:00–08:00',
            image: 'dojos/kalinga-nagar-central-dojo.webp',
            alt: 'Dojo floor',
            href: '/dojos?dojo=dojo-kalinga-nagar',
          },
          dojo,
          variant: 'preview',
          onSelect: () => {},
        }),
      ),
    );
    expect(previewBtnHtml).toContain('<button');
    expect(previewBtnHtml).not.toContain('href="/dojos');

    const membersHtml = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(MembersPage)));
    const directoryIdx = membersHtml.indexOf('Members Directory');
    const leadershipIdx = membersHtml.indexOf('id="members"');
    expect(directoryIdx).toBeGreaterThan(-1);
    expect(leadershipIdx).toBeGreaterThan(directoryIdx);
  });

  it('allows safe internal routes and external http(s) links in NewsArticleModal while blocking unsafe URLs', () => {
    expect(classifyActionDestination('/dojos')).toEqual({ kind: 'internal', to: '/dojos' });
    expect(classifyActionDestination('/events?event=ev-1')).toEqual({ kind: 'internal', to: '/events?event=ev-1' });
    expect(classifyActionDestination('https://www.iwuf.org/')).toEqual({
      kind: 'external',
      href: 'https://www.iwuf.org/',
    });
    for (const unsafe of ['javascript:alert(1)', 'data:text/html,hi', '//evil.example.com', '/admin', 'ftp://files']) {
      expect(classifyActionDestination(unsafe)).toBeNull();
    }

    const externalModalHtml = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(NewsArticleModal, {
          article: {
            id: 'news-ext',
            headline: 'IWUF Circular',
            publishDate: '2026-12-15',
            category: 'General',
            whereToShow: 'News Page Only',
            shortSummary: 'Official circular.',
            actionButtonText: 'Visit IWUF',
            actionButtonDestination: 'https://www.iwuf.org/',
          },
          onClose: () => {},
        }),
      ),
    );
    expect(externalModalHtml).toContain('href="https://www.iwuf.org/"');
    expect(externalModalHtml).toContain('target="_blank"');
    expect(externalModalHtml).toContain('rel="noopener noreferrer"');

    const unsafeModalHtml = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(NewsArticleModal, {
          article: {
            id: 'news-xss',
            headline: 'Notice',
            publishDate: '2026-12-15',
            category: 'General',
            whereToShow: 'News Page Only',
            shortSummary: 'Test safety.',
            actionButtonText: 'Click Here',
            actionButtonDestination: 'javascript:alert(1)',
          },
          onClose: () => {},
        }),
      ),
    );
    expect(unsafeModalHtml).not.toContain('Click Here');
    expect(unsafeModalHtml).not.toContain('javascript:');
  });
});
