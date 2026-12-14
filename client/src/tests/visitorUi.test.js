import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import AlbumModal from '../components/gallery/AlbumModal';
import NavLink from '../components/common/NavLink';
import ContactSection from '../features/home/ContactSection';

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
});
