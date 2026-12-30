import { beforeEach, describe, expect, it, vi } from 'vitest';

const states = [];
const refs = [];
const callbacks = [];
const effects = [];
let stateIdx = 0;
let refIdx = 0;
let cbIdx = 0;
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
  useRef: (initial) => {
    const idx = refIdx++;
    if (!(idx in refs)) {
      refs[idx] = { current: initial };
    }
    return refs[idx];
  },
  useCallback: (fn, deps = []) => {
    const idx = cbIdx++;
    const prev = callbacks[idx];
    const changed = !prev || !prev.deps || deps.some((d, i) => !Object.is(d, prev.deps[i]));
    if (changed) {
      callbacks[idx] = { fn, deps };
    }
    return callbacks[idx].fn;
  },
  useEffect: (cb, deps) => {
    const idx = effectIdx++;
    const prev = effects[idx];
    const changed = !prev || !prev.deps || deps.some((d, i) => !Object.is(d, prev.deps[i]));
    if (changed) {
      effects[idx] = { cb, deps, cleanup: prev?.cleanup, pending: true };
    }
  },
}));

const mockGetAdminPermissions = vi.fn();
vi.mock('../services/adminService', () => ({
  getAdminPermissions: (...args) => mockGetAdminPermissions(...args),
}));

import useAdminPermissions from '../hooks/useAdminPermissions';

function runPendingEffects() {
  for (const eff of effects) {
    if (eff?.pending) {
      eff.pending = false;
      if (typeof eff.cleanup === 'function') eff.cleanup();
      eff.cleanup = eff.cb();
    }
  }
}

function unmountAllEffects() {
  for (const eff of effects) {
    if (typeof eff?.cleanup === 'function') {
      eff.cleanup();
      eff.cleanup = null;
    }
  }
}

function useHookHarness(
  initialCatalog = null,
  user = { id: 'u1', role: 'district_admin', permissions: ['news.view'] },
) {
  stateIdx = 0;
  refIdx = 0;
  cbIdx = 0;
  effectIdx = 0;
  const result = useAdminPermissions(initialCatalog, user);
  runPendingEffects();
  return result;
}

describe('useAdminPermissions hook', () => {
  beforeEach(() => {
    states.length = 0;
    refs.length = 0;
    callbacks.length = 0;
    effects.length = 0;
    stateIdx = 0;
    refIdx = 0;
    cbIdx = 0;
    effectIdx = 0;
    mockGetAdminPermissions.mockReset();
  });

  it('starts loading with empty grantablePermissions and populates on success', async () => {
    mockGetAdminPermissions.mockResolvedValueOnce({
      assignablePermissions: ['news.view', 'users.create'],
      grantablePermissions: ['news.view'],
      categories: [{ id: 'website-content', label: 'Website Content', items: [] }],
      hierarchy: { associationAdminRoleId: 'role-association-admin', isPlatformAdmin: false },
      fieldLimits: { news: { headline: 160 } },
    });

    const initial = useHookHarness();
    expect(initial.loading).toBe(true);
    expect(initial.grantablePermissions).toEqual([]);
    expect(initial.assignablePermissions).toEqual([]);
    expect(initial.fieldLimits).toEqual({});
    expect(initial.error).toBe('');

    await Promise.resolve();
    const loaded = useHookHarness();
    expect(loaded.loading).toBe(false);
    expect(loaded.error).toBe('');
    expect(loaded.grantablePermissions).toEqual(['news.view']);
    expect(loaded.assignablePermissions).toEqual(['news.view', 'users.create']);
    expect(loaded.fieldLimits).toEqual({ news: { headline: 160 } });
    expect(mockGetAdminPermissions).toHaveBeenCalledTimes(1);
  });

  it('clears permissions and fails closed on API failure, then recovers on retry()', async () => {
    mockGetAdminPermissions
      .mockResolvedValueOnce({
        assignablePermissions: ['news.view'],
        grantablePermissions: ['news.view'],
        categories: [],
        fieldLimits: { news: { headline: 160 } },
      })
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce({
        assignablePermissions: ['news.view', 'events.view'],
        grantablePermissions: ['news.view', 'events.view'],
        categories: [],
        fieldLimits: { news: { headline: 160 }, events: { eventTitle: 160 } },
      });

    useHookHarness(null, { id: 'u1', role: 'district_admin', permissions: ['news.view'] });
    await Promise.resolve();
    const first = useHookHarness(null, { id: 'u1', role: 'district_admin', permissions: ['news.view'] });
    expect(first.grantablePermissions).toEqual(['news.view']);
    expect(first.fieldLimits).toEqual({ news: { headline: 160 } });

    // Retry triggers a fresh request and fails -> clears previous permissions
    const retryFailPromise = first.retry();
    const duringRetry = useHookHarness(null, { id: 'u1', role: 'district_admin', permissions: ['news.view'] });
    expect(duringRetry.loading).toBe(true);
    expect(duringRetry.grantablePermissions).toEqual([]);
    expect(duringRetry.fieldLimits).toEqual({});
    await retryFailPromise;

    const failed = useHookHarness(null, { id: 'u1', role: 'district_admin', permissions: ['news.view'] });
    expect(failed.loading).toBe(false);
    expect(failed.error).toBe('Network down');
    expect(failed.grantablePermissions).toEqual([]);
    expect(failed.fieldLimits).toEqual({});

    // Retry again -> recovers
    await failed.retry();
    const recovered = useHookHarness(null, { id: 'u1', role: 'district_admin', permissions: ['news.view'] });
    expect(recovered.loading).toBe(false);
    expect(recovered.error).toBe('');
    expect(recovered.grantablePermissions).toEqual(['news.view', 'events.view']);
    expect(mockGetAdminPermissions).toHaveBeenCalledTimes(3);
  });

  it('prevents older requests from overwriting newer results when user changes or retry is called', async () => {
    const deferreds = [];
    mockGetAdminPermissions.mockImplementation(
      () =>
        new Promise((resolve, reject) => {
          deferreds.push({ resolve, reject });
        }),
    );

    const userA = { id: 'u1', role: 'district_admin', permissions: ['news.view'] };
    const userB = { id: 'u2', role: 'platform_admin', permissions: [] };

    useHookHarness(null, userA);
    const duringUserB = useHookHarness(null, userB);
    expect(duringUserB.loading).toBe(true);
    expect(duringUserB.grantablePermissions).toEqual([]);
    expect(deferreds).toHaveLength(2);

    // Newer request (userB) resolves first
    deferreds[1].resolve({
      assignablePermissions: ['news.view', 'users.create'],
      grantablePermissions: ['news.view', 'users.create'],
      categories: [],
    });
    await Promise.resolve();

    // Older request (userA) resolves later -> must be ignored
    deferreds[0].resolve({
      assignablePermissions: ['news.view', 'users.create'],
      grantablePermissions: ['news.view'],
      categories: [],
    });
    await Promise.resolve();

    const finalState = useHookHarness(null, userB);
    expect(finalState.loading).toBe(false);
    expect(finalState.grantablePermissions).toEqual(['news.view', 'users.create']);
  });

  it('does not update state after component unmount', async () => {
    let resolvePending;
    mockGetAdminPermissions.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolvePending = resolve;
        }),
    );

    useHookHarness();
    const stateBeforeUnmount = { ...states[0] };
    unmountAllEffects();

    resolvePending({
      assignablePermissions: ['news.view'],
      grantablePermissions: ['news.view'],
      categories: [],
    });
    await Promise.resolve();

    expect(states[0]).toEqual(stateBeforeUnmount);
  });
});
