import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockRetry = vi.fn();
let mockAsyncState = { error: null, loading: false };

vi.mock('../hooks/useAsyncData', () => {
  const useAsyncData = (_loader, initialValue) => ({
    data: initialValue,
    loading: mockAsyncState.loading,
    error: mockAsyncState.error,
    retry: mockRetry,
  });
  return { useAsyncData, default: useAsyncData };
});

import SectionError from '../components/common/SectionError';
import AboutPage from '../pages/AboutPage';
import AchievementsPage from '../pages/AchievementsPage';
import DojosPage from '../pages/DojosPage';
import EventsPage from '../pages/EventsPage';
import FaqsPage from '../pages/FaqsPage';
import GalleryPage from '../pages/GalleryPage';
import MembersPage from '../pages/MembersPage';
import NewsPage from '../pages/NewsPage';
import AboutSection from '../features/home/AboutSection';
import AchievementsSection from '../features/home/AchievementsSection';
import ContactSection from '../features/home/ContactSection';
import DojosSection from '../features/home/DojosSection';
import EventsSection from '../features/home/EventsSection';
import FaqsSection from '../features/home/FaqsSection';
import HeroSection from '../features/home/HeroSection';
import LeadershipSection from '../features/home/LeadershipSection';
import NewsSection from '../features/home/NewsSection';
import SponsorsSection from '../features/home/SponsorsSection';
import VideoHighlightsSection from '../features/home/VideoHighlightsSection';

describe('API failure error states and Retry UI', () => {
  beforeEach(() => {
    mockRetry.mockClear();
    mockAsyncState = { error: null, loading: false };
  });

  it('renders SectionError with alert role, message, and Retry button', () => {
    const html = renderToStaticMarkup(
      createElement(SectionError, {
        message: 'Unable to load latest news right now.',
        onRetry: mockRetry,
        light: true,
      }),
    );
    expect(html).toContain('role="alert"');
    expect(html).toContain('Unable to load latest news right now.');
    expect(html).toContain('Retry');

    const el = SectionError({ message: 'Failed', onRetry: mockRetry });
    const buttonChild = el.props.children.find((child) => child?.props?.children === 'Retry');
    buttonChild.props.onClick();
    expect(mockRetry).toHaveBeenCalledTimes(1);
  });

  it('displays error message and Retry button across all subpages when data loading fails', () => {
    mockAsyncState = { error: 'Request failed with status 500', loading: false };

    const pages = [
      [AboutPage, 'Unable to load About page details'],
      [AchievementsPage, 'Unable to load achievements'],
      [DojosPage, 'Unable to load dojos'],
      [EventsPage, 'Unable to load events'],
      [FaqsPage, 'Unable to load FAQs'],
      [GalleryPage, 'Unable to load gallery media'],
      [MembersPage, 'Unable to load members'],
      [NewsPage, 'Unable to load district news'],
    ];

    for (const [PageComponent, expectedMessage] of pages) {
      const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(PageComponent)));
      expect(html).toContain(expectedMessage);
      expect(html).toContain('Retry');
    }
  });

  it('displays error message and Retry button across all homepage sections when data loading fails', () => {
    mockAsyncState = { error: 'Network error', loading: false };

    const sections = [
      [HeroSection, 'Unable to load hero banner.'],
      [AboutSection, 'Unable to load association details.'],
      [NewsSection, 'Unable to load latest news right now.'],
      [EventsSection, 'Unable to load upcoming events.'],
      [DojosSection, 'Unable to load dojos and highlights.'],
      [VideoHighlightsSection, 'Unable to load video highlights.'],
      [AchievementsSection, 'Unable to load achievements.'],
      [LeadershipSection, 'Unable to load leadership hierarchy.'],
      [SponsorsSection, 'Unable to load supporting organizations.'],
      [FaqsSection, 'Unable to load FAQs.'],
      [ContactSection, 'Unable to load contact office details.'],
    ];

    for (const [SectionComponent, expectedMessage] of sections) {
      const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(SectionComponent)));
      expect(html).toContain('role="alert"');
      expect(html).toContain(expectedMessage);
      expect(html).toContain('Retry');
    }
  });

  it('hides filter-empty state on AchievementsPage when loadError is present and shows it on empty success', () => {
    mockAsyncState = { error: 'Request failed with status 500', loading: false };
    const errorHtml = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(AchievementsPage)));
    expect(errorHtml).toContain('Unable to load achievements');
    expect(errorHtml).not.toContain('No medalists match these filters');

    mockAsyncState = { error: null, loading: false };
    const emptyHtml = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(AchievementsPage)));
    expect(emptyHtml).not.toContain('Unable to load achievements');
    expect(emptyHtml).toContain('No medalists match these filters');
  });

  it('preserves loading state without showing error alerts while requests are in flight', () => {
    mockAsyncState = { error: null, loading: true };

    const heroHtml = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(HeroSection)));
    expect(heroHtml).not.toContain('role="alert"');
    expect(heroHtml).not.toContain('Retry');

    const newsHtml = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(NewsSection)));
    expect(newsHtml).toContain('Loading news...');
    expect(newsHtml).not.toContain('role="alert"');
  });
});
