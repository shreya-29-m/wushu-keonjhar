export const MAX_IMAGE_DIMENSION = 2000;
export const IMAGE_QUALITY = 0.8;

const MIME_EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/png': 'png',
};

export function calculateResizedDimensions(width, height, maxDimension = MAX_IMAGE_DIMENSION) {
  const safeW = Number(width);
  const safeH = Number(height);
  if (!Number.isFinite(safeW) || !Number.isFinite(safeH) || safeW <= 0 || safeH <= 0) {
    throw new Error('Invalid image dimensions.');
  }
  const longest = Math.max(safeW, safeH);
  if (longest <= maxDimension) {
    return { width: Math.round(safeW), height: Math.round(safeH) };
  }
  const scale = maxDimension / longest;
  return {
    width: Math.max(1, Math.round(safeW * scale)),
    height: Math.max(1, Math.round(safeH * scale)),
  };
}

export function replaceFileExtension(fileName, mimeType) {
  const ext = MIME_EXTENSIONS[mimeType];
  const baseName = String(fileName || 'image').trim() || 'image';
  if (!ext) return baseName;
  if (/\.[a-z0-9]+$/i.test(baseName)) {
    return baseName.replace(/\.[a-z0-9]+$/i, `.${ext}`);
  }
  return `${baseName}.${ext}`;
}

export function readBlobAsDataUrl(blob, FileReaderImpl = globalThis.FileReader) {
  return new Promise((resolve, reject) => {
    if (typeof FileReaderImpl !== 'function') {
      reject(new Error('FileReader API is unavailable.'));
      return;
    }
    const reader = new FileReaderImpl();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(blob);
  });
}

function loadImageElement(objectUrl, ImageImpl = globalThis.Image) {
  return new Promise((resolve, reject) => {
    if (typeof ImageImpl !== 'function') {
      reject(new Error('Image API is unavailable.'));
      return;
    }
    const img = new ImageImpl();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode the selected image.'));
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    if (typeof canvas?.toBlob !== 'function') {
      resolve(null);
      return;
    }
    canvas.toBlob((blob) => resolve(blob || null), mimeType, quality);
  });
}

export async function optimizeImageForUpload(file, deps = {}) {
  const readDataUrl = deps.readBlobAsDataUrl || ((blob) => readBlobAsDataUrl(blob, deps.FileReaderImpl));

  if (file?.type === 'image/gif') {
    const dataUrl = await readDataUrl(file);
    return { dataUrl, fileName: file.name, mimeType: file.type };
  }

  const urlApi = deps.URLImpl || globalThis.URL;
  const createCanvas =
    deps.createCanvas || (() => (typeof document !== 'undefined' ? document.createElement('canvas') : null));

  if (typeof urlApi?.createObjectURL !== 'function') {
    const dataUrl = await readDataUrl(file);
    return { dataUrl, fileName: file.name, mimeType: file.type };
  }

  let objectUrl = '';
  try {
    objectUrl = urlApi.createObjectURL(file);
    const img = await loadImageElement(objectUrl, deps.ImageImpl);
    const { width, height } = calculateResizedDimensions(
      img.naturalWidth || img.width,
      img.naturalHeight || img.height,
      deps.maxDimension || MAX_IMAGE_DIMENSION,
    );

    const canvas = createCanvas();
    const ctx = canvas?.getContext?.('2d');
    if (!canvas || !ctx) {
      throw new Error('Canvas 2D context is unavailable.');
    }

    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(img, 0, 0, width, height);

    const preferredMime = file?.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
    let encodedBlob = await canvasToBlob(canvas, preferredMime, IMAGE_QUALITY);
    if (!encodedBlob || (preferredMime === 'image/webp' && encodedBlob.type && encodedBlob.type !== 'image/webp')) {
      encodedBlob = await canvasToBlob(canvas, 'image/jpeg', IMAGE_QUALITY);
    }
    if (!encodedBlob) {
      throw new Error('Canvas encoding returned empty blob.');
    }

    const outputMime = encodedBlob.type || preferredMime;
    const dataUrl = await readDataUrl(encodedBlob);
    return {
      dataUrl,
      fileName: replaceFileExtension(file.name, outputMime),
      mimeType: outputMime,
    };
  } catch {
    const dataUrl = await readDataUrl(file);
    return { dataUrl, fileName: file.name, mimeType: file.type };
  } finally {
    if (objectUrl && typeof urlApi?.revokeObjectURL === 'function') {
      urlApi.revokeObjectURL(objectUrl);
    }
  }
}
