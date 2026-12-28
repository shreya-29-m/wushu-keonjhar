import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const states = [];
let stateIdx = 0;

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
    useMemo: (fn) => fn(),
  };
});

vi.mock('../hooks/useFormDraft', () => ({
  clearFormDraft: vi.fn(),
  readFormDraft: vi.fn(() => null),
  writeFormDraft: vi.fn(),
}));

vi.mock('../hooks/useToast', () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn() }),
}));

vi.mock('../services/adminService', () => ({
  createAdminItem: vi.fn(),
  deleteAdminItem: vi.fn(),
  getCloudinaryStatus: vi.fn(async () => ({ configured: false })),
  listAdminCollection: vi.fn(async () => []),
  toggleAdminItemVisibility: vi.fn(),
  updateAdminItem: vi.fn(),
}));

vi.mock('../services/memberService', () => ({
  getMembers: vi.fn(async () => []),
}));

vi.mock('../components/common/Button', () => ({
  default: ({ children, ...props }) => createElement('button', { type: 'button', ...props }, children),
}));
vi.mock('../components/common/SiteImage', () => ({
  default: (props) => createElement('img', { src: props.src, alt: props.alt }),
}));
vi.mock('../components/admin/CloudinaryImageUpload', () => ({
  default: () => createElement('div', { 'data-mock': 'CloudinaryImageUpload' }),
}));
vi.mock('../components/admin/CloudinaryVideoUpload', () => ({
  default: () => createElement('div', { 'data-mock': 'CloudinaryVideoUpload' }),
}));

import AdminFieldInput from '../components/admin/AdminFieldInput';
import CollectionCrudPanel from '../components/admin/CollectionCrudPanel';
import GalleryMediaForm from '../components/admin/GalleryMediaForm';
import GalleryMediaPanel from '../components/admin/GalleryMediaPanel';
import {
  ADMIN_COLLECTIONS,
  buildCollectionPayload,
  buildInitialFormState,
  readCollectionFormValues,
} from '../components/admin/adminSchemas';
import {
  albumHasSubAlbums,
  buildAlbumMap,
  flattenAlbumsForFilter,
  formatAlbumHierarchyLabel,
  formatAlbumListSubtitle,
  getEligibleParentAlbums,
  groupAlbumsByParent,
  normalizeItemAlbumIds,
} from '../utils/galleryAlbumHierarchy';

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

const SAMPLE_ALBUMS = [
  { id: 'championships', albumName: 'District Championships', albumCoverPhoto: 'a.webp', parentAlbumId: null },
  { id: 'camps', albumName: 'Training & Camps', albumCoverPhoto: 'b.webp' },
  {
    id: 'march-2026',
    albumName: 'March 2026 Championship',
    albumCoverPhoto: 'c.webp',
    parentAlbumId: 'championships',
  },
];

describe('Nested Gallery Admin UI (Phase 2)', () => {
  const albumsCollection = ADMIN_COLLECTIONS.find((c) => c.key === 'gallery-albums');
  const fullGalleryUser = {
    id: 'admin-1',
    role: 'district_admin',
    permissions: ['gallery.view', 'gallery.create', 'gallery.edit', 'photos.view', 'photos.create', 'photos.edit'],
  };

  beforeEach(() => {
    states.length = 0;
    stateIdx = 0;
  });

  it('configures parentAlbumId in gallery-albums schema and supports clearing to promote to top-level', () => {
    const parentField = albumsCollection.fields.find((f) => f.name === 'parentAlbumId');
    expect(parentField).toMatchObject({ type: 'albumSelect', required: false });

    const initial = buildInitialFormState(albumsCollection.fields);
    expect(initial.parentAlbumId).toBe('');

    const subValues = readCollectionFormValues(albumsCollection.fields, SAMPLE_ALBUMS[2]);
    expect(subValues.parentAlbumId).toBe('championships');

    // Clearing parentAlbumId promotes sub-album back to top-level
    const promotedPayload = buildCollectionPayload(albumsCollection.fields, { ...subValues, parentAlbumId: '' });
    expect(promotedPayload.parentAlbumId).toBe('');

    const topValues = readCollectionFormValues(albumsCollection.fields, SAMPLE_ALBUMS[0]);
    expect(topValues.parentAlbumId).toBe('');
  });

  it('filters eligible parent albums, excludes self & sub-albums, and disables parent select when album has children', () => {
    expect(getEligibleParentAlbums(SAMPLE_ALBUMS, 'championships').map((a) => a.id)).toEqual(['camps']);
    expect(albumHasSubAlbums(SAMPLE_ALBUMS, 'championships')).toBe(true);
    expect(albumHasSubAlbums(SAMPLE_ALBUMS, 'camps')).toBe(false);

    // Seed CollectionCrudPanel items (state 0) and loading=false (state 1)
    states[0] = SAMPLE_ALBUMS;
    states[1] = false;

    stateIdx = 0;
    let tree = CollectionCrudPanel({ collection: albumsCollection, user: fullGalleryUser });

    // List subtitles show hierarchy context
    const subtitleTexts = findElements(
      tree,
      (n) => n.type === 'p' && String(n.props?.className || '').includes('text-body-sm'),
    ).map((p) => (Array.isArray(p.props.children) ? p.props.children.join('') : String(p.props.children)));
    expect(subtitleTexts.some((t) => t.includes('Top-level'))).toBe(true);
    expect(subtitleTexts.some((t) => t.includes('Sub-album of District Championships'))).toBe(true);

    // Edit parent album with children -> parentAlbumId select is disabled with explanation
    const editButtons = findElements(tree, (n) => n.props?.children === 'Edit');
    editButtons[0].props.onClick();
    stateIdx = 0;
    tree = CollectionCrudPanel({ collection: albumsCollection, user: fullGalleryUser });

    const albumSelectInputs = findElements(
      tree,
      (n) => n.type === AdminFieldInput && n.props?.field?.name === 'parentAlbumId',
    );
    expect(albumSelectInputs).toHaveLength(1);
    expect(albumSelectInputs[0].props.disabled).toBe(true);
    expect(albumSelectInputs[0].props.extraOptions.map((a) => a.id)).toEqual(['camps']);

    const disabledHtml = renderToStaticMarkup(createElement(AdminFieldInput, albumSelectInputs[0].props));
    expect(disabledHtml).toContain('None (Top-level Parent Album)');
    expect(disabledHtml).toContain('Cannot assign a parent while this album has sub-albums.');
    expect(disabledHtml).toContain('disabled');
  });

  it('renders hierarchical media checkboxes and preserves multi-album selection, legacy albumId, and orphans', () => {
    expect(normalizeItemAlbumIds({ albumId: 'camps' })).toEqual(['camps']);
    expect(groupAlbumsByParent([])).toEqual({ groups: [], orphans: [] });

    const withOrphan = [...SAMPLE_ALBUMS, { id: 'orphan-sub', albumName: 'Orphan Sub', parentAlbumId: 'missing' }];
    const { groups, orphans } = groupAlbumsByParent(withOrphan);
    expect(groups.map((g) => g.parent.id)).toEqual(['championships', 'camps']);
    expect(groups[0].subAlbums.map((s) => s.id)).toEqual(['march-2026']);
    expect(orphans.map((o) => o.id)).toEqual(['orphan-sub']);

    const toggled = [];
    const html = renderToStaticMarkup(
      createElement(GalleryMediaForm, {
        draft: {
          mediaType: 'photo',
          albumIds: ['championships', 'march-2026'],
          title: 'Test Photo',
          altText: '',
          captureDate: '2026-03-01',
          shortCaption: '',
          mediaUrl: 'a.webp',
          videoSource: 'youtube',
          videoUrl: '',
          customThumbnailUrl: '',
          shortTitle: '',
          duration: '',
          category: '',
          desc: '',
        },
        setDraft: () => {},
        albums: withOrphan,
        editingId: '',
        canPhotosCreate: true,
        canPhotosEdit: true,
        canVideosCreate: false,
        canVideosEdit: false,
        onToggleAlbum: (id) => toggled.push(id),
        onSubmit: () => {},
        onCancelEdit: () => {},
      }),
    );

    expect(html).toContain('District Championships');
    expect(html).toContain('└ March 2026 Championship');
    expect(html).toContain('Training &amp; Camps');
    expect(html).toContain('Orphan Sub');
    expect(html.indexOf('District Championships')).toBeLessThan(html.indexOf('└ March 2026 Championship'));
  });

  it('formats hierarchical album filter options and Parent / Sub-album media row labels in GalleryMediaPanel', () => {
    const albumById = buildAlbumMap(SAMPLE_ALBUMS);
    expect(formatAlbumHierarchyLabel('championships', albumById)).toBe('District Championships');
    expect(formatAlbumHierarchyLabel('march-2026', albumById)).toBe('District Championships / March 2026 Championship');
    expect(formatAlbumListSubtitle(SAMPLE_ALBUMS[2], albumById)).toBe('Sub-album of District Championships');
    expect(flattenAlbumsForFilter(SAMPLE_ALBUMS).map((o) => o.label)).toEqual([
      'District Championships',
      '— March 2026 Championship',
      'Training & Camps',
    ]);

    // Seed GalleryMediaPanel: items (0), albums (1), cloudinaryReady (2), loading (3)
    states[0] = [
      {
        id: 'm-1',
        mediaType: 'photo',
        albumId: 'march-2026',
        title: 'Finals Photo',
        mediaUrl: 'events/finals.webp',
        isVisible: true,
      },
    ];
    states[1] = SAMPLE_ALBUMS;
    states[2] = false;
    states[3] = false;

    stateIdx = 0;
    const tree = GalleryMediaPanel({ user: fullGalleryUser });
    const options = findElements(tree, (n) => n.type === 'option').map((o) => o.props.children);
    expect(options).toEqual(['All Albums', 'District Championships', '— March 2026 Championship', 'Training & Camps']);

    const albumLabelParagraphs = findElements(
      tree,
      (n) =>
        n.type === 'p' &&
        Array.isArray(n.props?.children) &&
        n.props.children.join('').includes('District Championships / March 2026 Championship'),
    );
    expect(albumLabelParagraphs).toHaveLength(1);
  });
});
