import { beforeEach, describe, expect, it, vi } from 'vitest';

const states = [];
let stateIdx = 0;
let effectCallback = null;
let effectDeps = null;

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
  useEffect: (cb, deps) => {
    const changed = !effectDeps || deps.some((d, i) => !Object.is(d, effectDeps[i]));
    if (changed) {
      effectDeps = deps;
      effectCallback = cb;
    }
  },
}));

import { useAsyncData } from '../hooks/useAsyncData';

describe('useAsyncData hook', () => {
  beforeEach(() => {
    states.length = 0;
    stateIdx = 0;
    effectCallback = null;
    effectDeps = null;
  });

  it('captures loader errors and re-runs loader when retry() is called', async () => {
    let attempt = 0;
    const loader = vi.fn(async () => {
      attempt += 1;
      if (attempt === 1) {
        throw new Error('Server timeout');
      }
      return [{ id: 'recovered-1' }];
    });

    const useHookHarness = () => {
      stateIdx = 0;
      return useAsyncData(loader, []);
    };

    const initial = useHookHarness();
    expect(initial.loading).toBe(true);
    expect(initial.error).toBeNull();
    effectCallback();
    await new Promise((r) => setTimeout(r, 10));

    const failed = useHookHarness();
    expect(failed.loading).toBe(false);
    expect(failed.error).toBe('Server timeout');
    expect(failed.data).toEqual([]);

    failed.retry();
    const retrying = useHookHarness();
    expect(retrying.loading).toBe(true);
    expect(retrying.error).toBeNull();
    effectCallback();
    await new Promise((r) => setTimeout(r, 10));

    const succeeded = useHookHarness();
    expect(succeeded.loading).toBe(false);
    expect(succeeded.error).toBeNull();
    expect(succeeded.data).toEqual([{ id: 'recovered-1' }]);
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('ignores stale responses from earlier requests when repeated retries occur', async () => {
    const deferreds = [];
    const loader = vi.fn(
      () =>
        new Promise((resolve, reject) => {
          deferreds.push({ resolve, reject });
        }),
    );

    const useHookHarness = () => {
      stateIdx = 0;
      return useAsyncData(loader, []);
    };

    useHookHarness();
    const cleanupFirst = effectCallback();
    await Promise.resolve();

    const stateAfterFirst = useHookHarness();
    stateAfterFirst.retry();
    const retrying = useHookHarness();
    expect(retrying.loading).toBe(true);
    expect(retrying.error).toBeNull();
    if (typeof cleanupFirst === 'function') cleanupFirst();
    effectCallback();
    await Promise.resolve();

    // Resolve the newer retry first with fresh data
    deferreds[1].resolve([{ id: 'newer-result' }]);
    await new Promise((r) => setTimeout(r, 10));

    // Reject/resolve the older stale request afterwards; it must not overwrite newer state
    deferreds[0].reject(new Error('Stale timeout'));
    await new Promise((r) => setTimeout(r, 10));

    const finalState = useHookHarness();
    expect(finalState.loading).toBe(false);
    expect(finalState.error).toBeNull();
    expect(finalState.data).toEqual([{ id: 'newer-result' }]);
  });
});
