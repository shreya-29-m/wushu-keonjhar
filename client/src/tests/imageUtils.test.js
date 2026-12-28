import { describe, expect, it, vi } from 'vitest';
import {
  calculateResizedDimensions,
  IMAGE_QUALITY,
  optimizeImageForUpload,
  replaceFileExtension,
} from '../utils/imageUtils';

describe('Client-side image optimization (imageUtils)', () => {
  it('caps longest side at 2000px for landscape and portrait while never upscaling', () => {
    expect(calculateResizedDimensions(4000, 2000)).toEqual({ width: 2000, height: 1000 });
    expect(calculateResizedDimensions(1500, 3000)).toEqual({ width: 1000, height: 2000 });
    expect(calculateResizedDimensions(1200, 800)).toEqual({ width: 1200, height: 800 });
    expect(calculateResizedDimensions(2000, 2000)).toEqual({ width: 2000, height: 2000 });
  });

  it('updates file extensions cleanly when output MIME changes', () => {
    expect(replaceFileExtension('coach-photo.png', 'image/webp')).toBe('coach-photo.webp');
    expect(replaceFileExtension('arena.PNG', 'image/jpeg')).toBe('arena.jpg');
    expect(replaceFileExtension('photo', 'image/webp')).toBe('photo.webp');
  });

  it('passes GIF files through unchanged without canvas re-encoding', async () => {
    const gifFile = { name: 'celebration.gif', type: 'image/gif' };
    const createCanvas = vi.fn();
    const readBlobAsDataUrl = vi.fn(async () => 'data:image/gif;base64,R0lGOD');

    const result = await optimizeImageForUpload(gifFile, { createCanvas, readBlobAsDataUrl });
    expect(result).toEqual({
      dataUrl: 'data:image/gif;base64,R0lGOD',
      fileName: 'celebration.gif',
      mimeType: 'image/gif',
    });
    expect(createCanvas).not.toHaveBeenCalled();
    expect(readBlobAsDataUrl).toHaveBeenCalledWith(gifFile);
  });

  it('resizes oversized PNG to WebP at quality 0.8, updates filename, and compresses <=2000px JPEGs', async () => {
    const drawCalls = [];
    const blobCalls = [];
    const revokeSpy = vi.fn();

    class FakeImage {
      set src(_val) {
        this.naturalWidth = 4000;
        this.naturalHeight = 3000;
        this.onload?.();
      }
    }

    const fakeCanvas = {
      width: 0,
      height: 0,
      getContext: () => ({
        drawImage: (_img, _x, _y, w, h) => drawCalls.push({ w, h }),
      }),
      toBlob: (cb, mime, quality) => {
        blobCalls.push({ mime, quality });
        cb({ type: mime });
      },
    };

    const pngResult = await optimizeImageForUpload(
      { name: 'dojo-banner.png', type: 'image/png' },
      {
        URLImpl: { createObjectURL: () => 'blob:mock-png', revokeObjectURL: revokeSpy },
        ImageImpl: FakeImage,
        createCanvas: () => fakeCanvas,
        readBlobAsDataUrl: async (b) => `data:${b.type};base64,OPT`,
      },
    );

    expect(drawCalls[0]).toEqual({ w: 2000, h: 1500 });
    expect(blobCalls[0]).toEqual({ mime: 'image/webp', quality: IMAGE_QUALITY });
    expect(pngResult).toEqual({
      dataUrl: 'data:image/webp;base64,OPT',
      fileName: 'dojo-banner.webp',
      mimeType: 'image/webp',
    });
    expect(revokeSpy).toHaveBeenCalledWith('blob:mock-png');

    // <= 2000px JPEG is still compressed at quality 0.8
    class SmallImage {
      set src(_val) {
        this.naturalWidth = 1200;
        this.naturalHeight = 900;
        this.onload?.();
      }
    }

    const jpgResult = await optimizeImageForUpload(
      { name: 'athlete.jpeg', type: 'image/jpeg' },
      {
        URLImpl: { createObjectURL: () => 'blob:mock-jpg', revokeObjectURL: revokeSpy },
        ImageImpl: SmallImage,
        createCanvas: () => fakeCanvas,
        readBlobAsDataUrl: async (b) => `data:${b.type};base64,SMALL`,
      },
    );

    expect(drawCalls[1]).toEqual({ w: 1200, h: 900 });
    expect(blobCalls[1]).toEqual({ mime: 'image/jpeg', quality: 0.8 });
    expect(jpgResult.fileName).toBe('athlete.jpg');
    expect(jpgResult.mimeType).toBe('image/jpeg');
  });

  it('falls back to original file when browser image/canvas APIs are unavailable', async () => {
    const rawFile = { name: 'fallback.png', type: 'image/png' };
    const result = await optimizeImageForUpload(rawFile, {
      URLImpl: {},
      readBlobAsDataUrl: async () => 'data:image/png;base64,RAW',
    });

    expect(result).toEqual({
      dataUrl: 'data:image/png;base64,RAW',
      fileName: 'fallback.png',
      mimeType: 'image/png',
    });
  });
});
