import { describe, expect, it } from 'vitest';
import { apiRequest, fetchWithFallback, getApiBaseUrl, isApiConfigured } from '../lib/api';
import { submitInquiry } from '../services/contactService';
import { getVideoHighlights } from '../services/galleryService';

describe('API client and live/fallback behavior', () => {
  it('resolves base URL cleanly and reports configured state', () => {
    expect(getApiBaseUrl('http://localhost:4000/api/')).toBe('http://localhost:4000/api');
    expect(isApiConfigured('http://localhost:4000/api')).toBe(true);
    expect(isApiConfigured('')).toBe(false);
  });

  it('throws descriptive API error messages on non-2xx JSON responses', async () => {
    const mockFetch = async () => ({
      ok: false,
      status: 400,
      headers: { get: () => 'application/json' },
      json: async () => ({ error: 'Invalid input' }),
    });

    await expect(
      apiRequest('/contact', { method: 'POST', body: {}, baseUrl: 'http://localhost:4000/api', fetchImpl: mockFetch }),
    ).rejects.toThrow('Invalid input');
  });

  it('falls back to local data loader when API is unconfigured or unreachable', async () => {
    const fallbackResult = await fetchWithFallback('/public/news', async () => [{ id: 'local-1' }], { baseUrl: '' });
    expect(fallbackResult).toEqual([{ id: 'local-1' }]);

    let capturedError = null;
    const offlineFetch = async () => {
      throw new Error('Network unreachable');
    };
    const recovered = await fetchWithFallback('/public/news', async () => [{ id: 'offline-fallback' }], {
      baseUrl: 'http://localhost:4000/api',
      fetchImpl: offlineFetch,
      onFallback: (err) => {
        capturedError = err;
      },
    });
    expect(recovered).toEqual([{ id: 'offline-fallback' }]);
    expect(capturedError?.message).toBe('Network unreachable');
  });

  it('submits valid inquiries to POST /contact when configured and surfaces backend errors honestly', async () => {
    const successFetch = async (url, init) => {
      expect(url).toBe('http://localhost:4000/api/contact');
      expect(init.method).toBe('POST');
      return {
        ok: true,
        status: 201,
        headers: { get: () => 'application/json' },
        json: async () => ({ sent: true, id: 'msg-1', message: 'Thank you!' }),
      };
    };

    const okRes = await submitInquiry(
      {
        name: 'Aarav Mahanta',
        email: 'aarav@example.com',
        phone: '9876543210',
        topic: 'general',
        message: 'Testing live submission path.',
      },
      { baseUrl: 'http://localhost:4000/api', fetchImpl: successFetch },
    );
    expect(okRes.sent).toBe(true);
    expect(okRes.id).toBe('msg-1');

    const failFetch = async () => ({
      ok: false,
      status: 429,
      headers: { get: () => 'application/json' },
      json: async () => ({ error: 'Too many contact submissions.' }),
    });

    const failRes = await submitInquiry(
      {
        name: 'Aarav Mahanta',
        email: 'aarav@example.com',
        topic: 'general',
        message: 'Testing live rate limit path.',
      },
      { baseUrl: 'http://localhost:4000/api', fetchImpl: failFetch },
    );
    expect(failRes.sent).toBe(false);
    expect(failRes.error).toBe('Too many contact submissions.');
  });

  it('normalizes video highlight mediaUrl/title fields into image/alt/shortTitle in live API mode', async () => {
    const mockFetch = async () => ({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => ({
        videoHighlights: [
          {
            id: 'gal-vid-1',
            mediaType: 'video',
            title: 'Changquan Gold Routine',
            mediaUrl: 'gallery/changquan-taolu-routine.webp',
            videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
            category: 'Taolu Highlight',
            duration: '02:18',
          },
        ],
      }),
    });

    const highlights = await getVideoHighlights({ baseUrl: 'http://localhost:4000/api', fetchImpl: mockFetch });
    expect(highlights.length).toBe(1);
    expect(highlights[0].image).toBe('gallery/changquan-taolu-routine.webp');
    expect(highlights[0].alt).toBe('Changquan Gold Routine');
    expect(highlights[0].shortTitle).toBe('Changquan Gold Routine');
  });
});
