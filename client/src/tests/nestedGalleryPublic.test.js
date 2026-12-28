import { beforeEach, describe, expect, it, vi } from 'vitest';

let currentSearchParams = new URLSearchParams();
const states = [];
let stateIdx = 0;

function setSearchParamsImpl(updater) {
  currentSearchParams = typeof updater === 'function' ? updater(currentSearchParams) : new URLSearchParams(updater);
}

vi.mock('react', async () => {
  const actual = await vi.importActual('react');
  return {
    ...actual,
    useState: (initial) => {
      const idx = stateIdx++;
      if (!(idx in states)) {
        states[idx] = typeof initial === 'function' ? initial() : initial;
      }
      const setState = (updater) => {
        states[idx] = typeof updater === 'function' ? updater(states[idx]) : updater;
      };
      return [states[idx], setState];
    },
    useCallback: (fn) => fn,
    useEffect: () => {},
  };
});

vi.mock('react-router-dom', () => ({
  useSearchParams: () => [currentSearchParams, setSearchParamsImpl],
}));

const mockAlbums = [
  {
    id: 'championships',
    albumName: 'District Championships',
    albumCoverPhoto: 'champ.webp',
    parentAlbumId: null,
    items: [
      { id: 'm-direct', mediaType: 'photo', title: 'Direct Photo', mediaUrl: 'd.webp' },
      { id: 'm-shared', mediaType: 'photo', title: 'Shared Photo', mediaUrl: 's.webp' },
      { id: 'm-vid', mediaType: 'video', title: 'Sub Video', mediaUrl: 'v.webp', videoUrl: '' },
    ],
  },
  {
    id: 'camps',
    albumName: 'Training & Camps',
    albumCoverPhoto: 'camps.webp',
    parentAlbumId: null,
    items: [],
  },
  {
    id: 'march-2026',
    albumName: 'March 2026 Championship',
    albumCoverPhoto: 'march.webp',
    parentAlbumId: 'championships',
    items: [
      { id: 'm-shared', mediaType: 'photo', title: 'Shared Photo', mediaUrl: 's.webp' },
      { id: 'm-vid', mediaType: 'video', title: 'Sub Video', mediaUrl: 'v.webp', videoUrl: '' },
    ],
  },
];

let mockedVisibleCards = [];
let mockedLoadError = null;
let useAsyncCall = 0;

vi.mock('../hooks/useAsyncData', () => ({
  default: () => {
    const slot = useAsyncCall++;
    if (slot % 2 === 0) {
      return { data: mockAlbums, loading: false, error: null, retry: vi.fn() };
    }
    return { data: mockedVisibleCards, loading: false, error: mockedLoadError, retry: vi.fn() };
  },
}));

vi.mock('../components/common/Button', () => ({ default: (props) => ({ type: 'Button', props }) }));
vi.mock('../components/common/EmptyState', () => ({ default: (props) => ({ type: 'EmptyState', props }) }));
vi.mock('../components/common/SiteImage', () => ({ default: (props) => ({ type: 'SiteImage', props }) }));
vi.mock('../components/common/VideoPlayOverlay', () => ({ default: (props) => ({ type: 'VideoPlayOverlay', props }) }));
vi.mock('../components/gallery/AlbumModal', () => ({ default: (props) => ({ type: 'AlbumModal', props }) }));
vi.mock('../components/layout/SubpageBreadcrumb', () => ({
  default: (props) => ({ type: 'SubpageBreadcrumb', props }),
}));

import AlbumModal from '../components/gallery/AlbumModal';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import GalleryPage from '../pages/GalleryPage';
import { selectTopLevelPreviewAlbums } from '../services/dojoService';
import { computeLocalAlbums } from '../services/galleryService';

function textOf(node) {
  const c = node?.props?.children;
  return Array.isArray(c) ? c.join('') : String(c ?? '');
}

function findElements(node, predicate, acc = []) {
  if (!node || typeof node !== 'object') return acc;
  if (Array.isArray(node)) {
    for (const child of node) findElements(child, predicate, acc);
    return acc;
  }
  if (predicate(node)) acc.push(node);
  if (node.props?.children) findElements(node.props.children, predicate, acc);
  return acc;
}

function renderGallery(cards = []) {
  mockedVisibleCards = cards;
  stateIdx = 0;
  useAsyncCall = 0;
  return GalleryPage();
}

describe('Nested Gallery Public UI & Fallback (Phase 3)', () => {
  beforeEach(() => {
    states.length = 0;
    stateIdx = 0;
    useAsyncCall = 0;
    mockedLoadError = null;
    mockedVisibleCards = [];
    currentSearchParams = new URLSearchParams();
  });

  it('shows only top-level albums initially, navigates parent/sub-albums via URL, and preserves unrelated params', () => {
    currentSearchParams = new URLSearchParams('utm_source=homepage');
    let tree = renderGallery();

    // Only top-level albums in filter pills (March 2026 sub-album is hidden initially)
    const pillButtons = findElements(tree, (n) => n.type === Button);
    const labels = pillButtons.map(textOf);
    expect(labels).toContain('All Albums');
    expect(labels).toContain('District Championships');
    expect(labels).toContain('Training & Camps');
    expect(labels).not.toContain('March 2026 Championship');

    // Click parent album -> sets ?album=championships, preserves utm_source, shows sub-albums bar
    const parentBtn = pillButtons.find((b) => b.props.children === 'District Championships');
    parentBtn.props.onClick();
    expect(currentSearchParams.get('album')).toBe('championships');
    expect(currentSearchParams.get('utm_source')).toBe('homepage');

    tree = renderGallery([
      {
        id: 'm-direct',
        mediaType: 'photo',
        title: 'Direct Photo',
        mediaUrl: 'd.webp',
        albumId: 'championships',
        itemIndex: 0,
      },
      {
        id: 'm-vid',
        mediaType: 'video',
        title: 'Sub Video',
        mediaUrl: 'v.webp',
        albumId: 'championships',
        itemIndex: 2,
      },
    ]);

    const subLabels = findElements(tree, (n) => n.type === Button).map(textOf);
    expect(subLabels).toContain('All in District Championships');
    expect(subLabels).toContain('March 2026 Championship');

    // Click sub-album -> sets ?album=march-2026
    const subBtn = findElements(tree, (n) => n.type === Button && textOf(n) === 'March 2026 Championship')[0];
    subBtn.props.onClick();
    expect(currentSearchParams.get('album')).toBe('march-2026');
    expect(currentSearchParams.get('utm_source')).toBe('homepage');

    // Click "All in District Championships" -> returns to parent
    tree = renderGallery();
    const backToParentBtn = findElements(
      tree,
      (n) => n.type === Button && textOf(n) === 'All in District Championships',
    )[0];
    backToParentBtn.props.onClick();
    expect(currentSearchParams.get('album')).toBe('championships');

    // Click "All Albums" -> removes album param, preserves utm_source
    const allAlbumsBtn = findElements(tree, (n) => n.type === Button && n.props.children === 'All Albums')[0];
    allAlbumsBtn.props.onClick();
    expect(currentSearchParams.has('album')).toBe(false);
    expect(currentSearchParams.get('utm_source')).toBe('homepage');
  });

  it('supports direct sub-album URL, browser back/forward updates, invalid album IDs, and modal index accuracy', () => {
    // Direct sub-album URL resolves parent & shows sub-albums bar
    currentSearchParams = new URLSearchParams('album=march-2026&ref=nav');
    let tree = renderGallery([
      {
        id: 'm-vid',
        mediaType: 'video',
        title: 'Sub Video',
        mediaUrl: 'v.webp',
        albumId: 'march-2026',
        itemIndex: 1,
      },
    ]);
    const parentPill = findElements(tree, (n) => n.type === Button && n.props.children === 'District Championships')[0];
    expect(parentPill.props.variant).toBe('primary');
    const subPill = findElements(tree, (n) => n.type === Button && n.props.children === 'March 2026 Championship')[0];
    expect(subPill.props.variant).toBe('primary');

    // Clicking media card opens AlbumModal with exact album & itemIndex=1
    const cardBtn = findElements(
      tree,
      (n) => n.type === 'button' && n.props['aria-label'] === 'Play video: Sub Video',
    )[0];
    cardBtn.props.onClick();
    tree = renderGallery([
      {
        id: 'm-vid',
        mediaType: 'video',
        title: 'Sub Video',
        mediaUrl: 'v.webp',
        albumId: 'march-2026',
        itemIndex: 1,
      },
    ]);
    const modal = findElements(tree, (n) => n.type === AlbumModal)[0];
    expect(modal.props.album.id).toBe('march-2026');
    expect(modal.props.initialIndex).toBe(1);

    // Browser Back to ?album=championships updates active view
    currentSearchParams = new URLSearchParams('album=championships&ref=nav');
    tree = renderGallery();
    const allInParent = findElements(
      tree,
      (n) => n.type === Button && textOf(n) === 'All in District Championships',
    )[0];
    expect(allInParent.props.variant).toBe('primary');

    // Invalid album ID falls back gracefully to EmptyState and reset clears ?album while keeping ref=nav
    currentSearchParams = new URLSearchParams('album=does-not-exist&ref=nav');
    tree = renderGallery([]);
    const empty = findElements(tree, (n) => n.type === EmptyState)[0];
    expect(empty.props.title).toBe('No media items match these filters');
    empty.props.onReset();
    expect(currentSearchParams.has('album')).toBe(false);
    expect(currentSearchParams.get('ref')).toBe('nav');
  });

  it('aggregates and deduplicates parent/sub-album media in offline fallback and limits homepage preview to top-level', () => {
    const localAlbums = [
      {
        id: 'parent-1',
        albumName: 'Championships',
        albumCoverPhoto: 'p.webp',
        items: [
          { id: 'p1', mediaType: 'photo', title: 'Direct', mediaUrl: 'p1.webp' },
          { id: 'p-shared', mediaType: 'photo', title: 'Shared', albumIds: ['parent-1', 'sub-1'], mediaUrl: 'ps.webp' },
        ],
      },
      {
        id: 'sub-1',
        albumName: 'March 2026',
        albumCoverPhoto: 's1.webp',
        parentAlbumId: 'parent-1',
        items: [
          { id: 'p-shared', mediaType: 'photo', title: 'Shared', albumId: 'sub-1', mediaUrl: 'ps.webp' },
          { id: 'v1', mediaType: 'video', title: 'Finals', mediaUrl: 'v1.webp' },
        ],
      },
      {
        id: 'sub-hidden',
        albumName: 'Hidden Sub',
        albumCoverPhoto: 'sh.webp',
        parentAlbumId: 'parent-1',
        isVisible: false,
        items: [{ id: 'p-hidden', mediaType: 'photo', title: 'Hidden', mediaUrl: 'ph.webp' }],
      },
      {
        id: 'parent-2',
        albumName: 'Training',
        albumCoverPhoto: 't.webp',
        items: [],
      },
    ];

    const computed = computeLocalAlbums(localAlbums);
    expect(computed.map((a) => a.id)).toEqual(['parent-1', 'sub-1', 'parent-2']);
    const parent = computed.find((a) => a.id === 'parent-1');
    expect(parent.items.map((i) => i.id)).toEqual(['p1', 'p-shared', 'v1']);
    expect(parent.photosCount).toBe(2);
    expect(parent.videosCount).toBe(1);
    expect(parent.subAlbumIds).toEqual(['sub-1']);
    expect(parent.subAlbums.map((s) => s.id)).toEqual(['sub-1']);

    // Homepage preview excludes sub-albums and hidden albums
    const preview = selectTopLevelPreviewAlbums([
      { id: 'sub-first', albumName: 'Sub First', parentAlbumId: 'parent-1', isVisible: true },
      ...localAlbums,
    ]);
    expect(preview.map((a) => a.id)).toEqual(['parent-1', 'parent-2']);
  });
});
