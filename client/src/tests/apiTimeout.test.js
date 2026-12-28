import { describe, expect, it, vi } from 'vitest';
import { apiRequest } from '../lib/api';

describe('apiRequest timeout and AbortSignal composition', () => {
  it('preserves 8000ms default timeout, honors custom timeoutMs, and composes external AbortSignal', async () => {
    const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout');

    const okFetch = async () => ({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => ({ ok: true }),
    });
    const res = await apiRequest('/public/home', { baseUrl: 'http://localhost:4000/api', fetchImpl: okFetch });
    expect(res).toEqual({ ok: true });
    expect(setTimeoutSpy).toHaveBeenCalledWith(expect.any(Function), 8000);
    setTimeoutSpy.mockRestore();

    const hangingFetch = (_url, init) =>
      new Promise((_resolve, reject) => {
        init.signal.addEventListener('abort', () =>
          reject(init.signal.reason || new DOMException('Aborted', 'AbortError')),
        );
      });

    await expect(
      apiRequest('/public/home', {
        baseUrl: 'http://localhost:4000/api',
        fetchImpl: hangingFetch,
        timeoutMs: 15,
      }),
    ).rejects.toThrow();

    const externalController = new AbortController();
    const externalAbortPromise = apiRequest('/public/home', {
      baseUrl: 'http://localhost:4000/api',
      fetchImpl: hangingFetch,
      signal: externalController.signal,
      timeoutMs: 5000,
    });
    externalController.abort(new DOMException('Cancelled by caller', 'AbortError'));
    await expect(externalAbortPromise).rejects.toThrow('Cancelled by caller');

    const unTriggeredController = new AbortController();
    await expect(
      apiRequest('/public/home', {
        baseUrl: 'http://localhost:4000/api',
        fetchImpl: hangingFetch,
        signal: unTriggeredController.signal,
        timeoutMs: 15,
      }),
    ).rejects.toThrow('Request timed out.');
  });
});
