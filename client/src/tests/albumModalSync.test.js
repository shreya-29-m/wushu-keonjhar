import { beforeEach, describe, expect, it, vi } from 'vitest';

const states = [];
let stateIdx = 0;
let effectSlots = [];
let effectIdx = 0;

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
  useMemo: (fn) => fn(),
  useEffect: (cb, deps) => {
    const idx = effectIdx++;
    const prev = effectSlots[idx];
    const changed = !prev || deps.some((d, i) => !Object.is(d, prev.deps[i]));
    if (changed) {
      effectSlots[idx] = { deps, cb };
      cb();
    }
  },
}));

vi.mock('../components/common/Button', () => ({ default: (props) => ({ type: 'Button', props }) }));
vi.mock('../components/common/Modal', () => ({ default: (props) => ({ type: 'Modal', props }) }));
vi.mock('../components/common/SiteImage', () => ({ default: (props) => ({ type: 'SiteImage', props }) }));
vi.mock('../components/common/VideoPlayOverlay', () => ({
  default: (props) => ({ type: 'VideoPlayOverlay', props }),
}));

import AlbumModal from '../components/gallery/AlbumModal';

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

describe('AlbumModal synchronization on open, reopen, album switch, and rerender', () => {
  beforeEach(() => {
    states.length = 0;
    stateIdx = 0;
    effectSlots = [];
    effectIdx = 0;
  });

  function renderModal(props) {
    let result;
    for (let pass = 0; pass < 2; pass += 1) {
      const before = JSON.stringify(states);
      stateIdx = 0;
      effectIdx = 0;
      result = AlbumModal(props);
      if (JSON.stringify(states) === before) break;
    }
    return result;
  }

  it('syncs index and resets filter on open/reopen/album-switch without resetting on parent rerenders', () => {
    const albumA = {
      id: 'alb-a',
      albumName: 'Album A',
      items: [
        { id: 'a-0', mediaType: 'photo', title: 'A0', mediaUrl: 'a0.webp' },
        { id: 'a-1', mediaType: 'photo', title: 'A1', mediaUrl: 'a1.webp' },
        { id: 'a-2', mediaType: 'video', title: 'A2', mediaUrl: 'a2.webp', videoUrl: '' },
      ],
    };
    const albumB = {
      id: 'alb-b',
      albumName: 'Album B',
      items: [
        { id: 'b-0', mediaType: 'photo', title: 'B0', mediaUrl: 'b0.webp' },
        { id: 'b-1', mediaType: 'photo', title: 'B1', mediaUrl: 'b1.webp' },
      ],
    };

    // 1. Initial mount closed at index 0, then open directly at index 1
    renderModal({ album: null, initialIndex: 0, onClose: () => {} });
    let tree = renderModal({ album: albumA, initialIndex: 1, onClose: () => {} });
    let imgs = findElements(tree, (n) => n.type?.name === 'default' || n.props?.src === 'a1.webp');
    expect(imgs.some((n) => n.props?.src === 'a1.webp')).toBe(true);

    // 2. User navigates to filter='video' and next item inside modal; ordinary parent rerender preserves navigation
    const videosBtn = findElements(tree, (n) => n.props?.children === 'Videos')[0];
    videosBtn.props.onClick();
    tree = renderModal({ album: { ...albumA }, initialIndex: 1, onClose: () => {} });
    expect(findElements(tree, (n) => n.props?.src === 'a2.webp').length).toBeGreaterThan(0);

    // 3. Closing and reopening with index 0 resets mediaFilter to 'all' and currentIdx to 0
    renderModal({ album: null, initialIndex: 0, onClose: () => {} });
    tree = renderModal({ album: albumA, initialIndex: 0, onClose: () => {} });
    expect(findElements(tree, (n) => n.props?.src === 'a0.webp').length).toBeGreaterThan(0);

    // 4. Switching albums opens at the new album's initialIndex
    tree = renderModal({ album: albumB, initialIndex: 1, onClose: () => {} });
    expect(findElements(tree, (n) => n.props?.src === 'b1.webp').length).toBeGreaterThan(0);
  });
});
