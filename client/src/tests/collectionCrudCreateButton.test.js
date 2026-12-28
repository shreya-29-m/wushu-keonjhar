import { beforeEach, describe, expect, it, vi } from 'vitest';

const states = [];
let stateIdx = 0;

vi.mock('react', () => ({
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
}));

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
  listAdminCollection: vi.fn(async () => []),
  toggleAdminItemVisibility: vi.fn(),
  updateAdminItem: vi.fn(),
}));

vi.mock('../services/memberService', () => ({
  getMembers: vi.fn(async () => []),
}));

vi.mock('../components/common/Button', () => ({ default: (props) => ({ type: 'Button', props }) }));
vi.mock('../components/admin/AdminFieldInput', () => ({
  default: (props) => ({ type: 'AdminFieldInput', props }),
}));

import CollectionCrudPanel from '../components/admin/CollectionCrudPanel';
import { ADMIN_COLLECTIONS } from '../components/admin/adminSchemas';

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

describe('CollectionCrudPanel single + Create New button in edit mode', () => {
  const albumsCollection = ADMIN_COLLECTIONS.find((c) => c.key === 'gallery-albums');

  beforeEach(() => {
    states.length = 0;
    stateIdx = 0;
  });

  function renderPanel(user) {
    stateIdx = 0;
    return CollectionCrudPanel({ collection: albumsCollection, user });
  }

  it('shows exactly one + Create New button in edit mode with create permission and resets form on click', () => {
    const editorWithCreate = {
      id: 'u1',
      role: 'district_admin',
      permissions: ['gallery.view', 'gallery.create', 'gallery.edit'],
    };

    // Seed items list (state slot 0) and loading=false (state slot 1)
    states[0] = [{ id: 'alb-1', albumName: 'District Championships', albumCoverPhoto: 'gallery/cover.webp' }];
    states[1] = false;

    let tree = renderPanel(editorWithCreate);
    expect(findElements(tree, (n) => n.props?.children === '+ Create New')).toHaveLength(0);

    // Click Edit on album row
    const editBtn = findElements(tree, (n) => n.props?.children === 'Edit')[0];
    editBtn.props.onClick();

    tree = renderPanel(editorWithCreate);
    const createButtons = findElements(tree, (n) => n.props?.children === '+ Create New');
    expect(createButtons).toHaveLength(1);
    expect(findElements(tree, (n) => n.props?.children === 'Edit Gallery Albums')).toHaveLength(1);
    expect(findElements(tree, (n) => n.props?.children === 'Cancel')).toHaveLength(1);

    // Click + Create New: exits edit mode and resets form
    createButtons[0].props.onClick();
    tree = renderPanel(editorWithCreate);
    expect(findElements(tree, (n) => n.props?.children === '+ Create New')).toHaveLength(0);
    expect(findElements(tree, (n) => n.props?.children === 'Create Gallery Albums')).toHaveLength(1);

    // Enter edit mode again and click Cancel: exits edit mode
    findElements(tree, (n) => n.props?.children === 'Edit')[0].props.onClick();
    tree = renderPanel(editorWithCreate);
    expect(findElements(tree, (n) => n.props?.children === 'Edit Gallery Albums')).toHaveLength(1);
    findElements(tree, (n) => n.props?.children === 'Cancel')[0].props.onClick();
    tree = renderPanel(editorWithCreate);
    expect(findElements(tree, (n) => n.props?.children === 'Create Gallery Albums')).toHaveLength(1);
  });

  it('does not show + Create New in edit mode when user lacks create permission', () => {
    const editOnlyUser = {
      id: 'u2',
      role: 'district_admin',
      permissions: ['gallery.view', 'gallery.edit'],
    };

    states[0] = [{ id: 'alb-1', albumName: 'District Championships', albumCoverPhoto: 'gallery/cover.webp' }];
    states[1] = false;

    let tree = renderPanel(editOnlyUser);
    findElements(tree, (n) => n.props?.children === 'Edit')[0].props.onClick();
    tree = renderPanel(editOnlyUser);

    expect(findElements(tree, (n) => n.props?.children === 'Edit Gallery Albums')).toHaveLength(1);
    expect(findElements(tree, (n) => n.props?.children === '+ Create New')).toHaveLength(0);
  });
});
