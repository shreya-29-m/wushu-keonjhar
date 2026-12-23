import crypto from 'node:crypto';
import { extractYouTubeVideoId } from '../models/validators.js';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']);
const ALLOWED_VIDEO_MIME_TYPES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);
const DATA_URL_RE = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/;

export function getGeneratedVideoThumbnailUrl({
  videoSource = '',
  videoUrl = '',
  videoCloudinaryPublicId = '',
  cloudName = '',
} = {}) {
  const ytId = extractYouTubeVideoId(videoUrl);
  if (videoSource === 'youtube' || ytId) {
    return ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '';
  }
  const cleanId = String(videoCloudinaryPublicId || '').trim();
  const cleanCloud = String(cloudName || '').trim();
  if (videoSource === 'cloudinary' && cleanId && cleanCloud) {
    const encodedId = cleanId.split('/').map(encodeURIComponent).join('/');
    return `https://res.cloudinary.com/${encodeURIComponent(cleanCloud)}/video/upload/so_auto,f_jpg,w_800/${encodedId}.jpg`;
  }
  if (videoSource === 'cloudinary' && /^https:\/\/res\.cloudinary\.com\/.+\/video\/upload\//i.test(String(videoUrl))) {
    return String(videoUrl)
      .replace(/\/video\/upload\//i, '/video/upload/so_auto,f_jpg,w_800/')
      .replace(/\.[a-z0-9]+$/i, '.jpg');
  }
  return '';
}

export function getCloudinaryConfig(env = process.env) {
  return {
    cloudName: String(env.CLOUDINARY_CLOUD_NAME || '').trim(),
    apiKey: String(env.CLOUDINARY_API_KEY || '').trim(),
    apiSecret: String(env.CLOUDINARY_API_SECRET || '').trim(),
    defaultFolder: String(env.CLOUDINARY_UPLOAD_FOLDER || 'kdwa-gallery').trim() || 'kdwa-gallery',
  };
}

export function isCloudinaryConfigured(env = process.env) {
  const cfg = getCloudinaryConfig(env);
  return Boolean(cfg.cloudName && cfg.apiKey && cfg.apiSecret);
}

export function buildCloudinarySignature(params, apiSecret) {
  const toSign = Object.entries(params)
    .filter(
      ([key, value]) =>
        value !== undefined &&
        value !== null &&
        value !== '' &&
        key !== 'file' &&
        key !== 'api_key' &&
        key !== 'signature' &&
        key !== 'resource_type',
    )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  return crypto.createHash('sha1').update(`${toSign}${apiSecret}`).digest('hex');
}

export function validatePhotoDataUrl(dataUrl) {
  const normalized = String(dataUrl || '').trim();
  const match = normalized.match(DATA_URL_RE);
  if (!match) {
    const err = new Error('Please upload a valid JPG, PNG, WebP, or GIF image.');
    err.statusCode = 400;
    throw err;
  }

  const mimeType = match[1].toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    const err = new Error('Unsupported image format. Allowed formats: JPG, PNG, WebP, GIF.');
    err.statusCode = 400;
    throw err;
  }

  const base64Body = match[2];
  const bytes = Buffer.from(base64Body, 'base64').byteLength;
  if (bytes === 0 || bytes > MAX_IMAGE_BYTES) {
    const err = new Error('Image file must be larger than 0 bytes and at most 5 MB.');
    err.statusCode = 400;
    throw err;
  }

  return { normalized, mimeType, bytes };
}

function buildSafePublicIdSlug(fileName) {
  const raw = String(fileName || 'kdwa-photo')
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${raw || 'kdwa-photo'}-${Date.now()}`;
}

export async function uploadPhotoToCloudinary({
  dataUrl,
  fileName = '',
  folder = '',
  fetchImpl = fetch,
  env = process.env,
}) {
  if (!isCloudinaryConfigured(env)) {
    const err = new Error(
      'Cloudinary credentials are not configured on the server. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.',
    );
    err.statusCode = 503;
    throw err;
  }

  const cfg = getCloudinaryConfig(env);
  const validated = validatePhotoDataUrl(dataUrl);
  const targetFolder = String(folder || cfg.defaultFolder).trim() || 'kdwa-gallery';
  const publicId = buildSafePublicIdSlug(fileName);
  const timestamp = Math.floor(Date.now() / 1000);

  const signedParams = { folder: targetFolder, public_id: publicId, timestamp };
  const signature = buildCloudinarySignature(signedParams, cfg.apiSecret);

  const body = new URLSearchParams({
    file: validated.normalized,
    api_key: cfg.apiKey,
    timestamp: String(timestamp),
    folder: targetFolder,
    public_id: publicId,
    signature,
  });

  const response = await fetchImpl(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/image/upload`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    },
  );

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload?.secure_url) {
    const err = new Error(payload?.error?.message || 'Cloudinary upload failed.');
    err.statusCode = response.status >= 400 && response.status < 500 ? 400 : 502;
    throw err;
  }

  return {
    mediaUrl: payload.secure_url,
    cloudinaryPublicId: payload.public_id || `${targetFolder}/${publicId}`,
    cloudinaryAssetId: payload.asset_id || '',
    mediaProvider: 'cloudinary',
    mediaMeta: {
      width: payload.width || undefined,
      height: payload.height || undefined,
      format: payload.format || undefined,
      bytes: payload.bytes || validated.bytes,
    },
  };
}

export function validateVideoUpload({ buffer, mimeType }) {
  const normalizedMime = String(mimeType || '')
    .trim()
    .toLowerCase();
  if (!ALLOWED_VIDEO_MIME_TYPES.has(normalizedMime)) {
    const err = new Error('Unsupported video format. Allowed formats: MP4, WebM, MOV.');
    err.statusCode = 400;
    throw err;
  }
  if (!Buffer.isBuffer(buffer) || buffer.byteLength === 0 || buffer.byteLength > MAX_VIDEO_BYTES) {
    const err = new Error('Video file must be larger than 0 bytes and at most 50 MB.');
    err.statusCode = 400;
    throw err;
  }
  return { mimeType: normalizedMime, bytes: buffer.byteLength };
}

export async function uploadVideoToCloudinary({
  buffer,
  mimeType = '',
  fileName = '',
  folder = '',
  timeoutMs = 120000,
  fetchImpl = fetch,
  env = process.env,
}) {
  if (!isCloudinaryConfigured(env)) {
    const err = new Error(
      'Cloudinary credentials are not configured on the server. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.',
    );
    err.statusCode = 503;
    throw err;
  }

  const cfg = getCloudinaryConfig(env);
  const validated = validateVideoUpload({ buffer, mimeType });
  const targetFolder = String(folder || `${cfg.defaultFolder}/videos`).trim() || 'kdwa-gallery/videos';
  const publicId = buildSafePublicIdSlug(fileName || 'kdwa-video');
  const timestamp = Math.floor(Date.now() / 1000);

  const signedParams = { folder: targetFolder, public_id: publicId, timestamp };
  const signature = buildCloudinarySignature(signedParams, cfg.apiSecret);

  const form = new FormData();
  form.append('file', new Blob([buffer], { type: validated.mimeType }), fileName || `${publicId}.mp4`);
  form.append('api_key', cfg.apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', targetFolder);
  form.append('public_id', publicId);
  form.append('signature', signature);

  const controller = typeof AbortController !== 'undefined' && timeoutMs > 0 ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  let response;
  try {
    response = await fetchImpl(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/video/upload`, {
      method: 'POST',
      body: form,
      ...(controller ? { signal: controller.signal } : {}),
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      const timeoutErr = new Error(
        'Video upload timed out. Please try again with a smaller file or stable connection.',
      );
      timeoutErr.statusCode = 504;
      throw timeoutErr;
    }
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload?.secure_url) {
    const err = new Error(payload?.error?.message || 'Cloudinary video upload failed.');
    err.statusCode = response.status >= 400 && response.status < 500 ? 400 : 502;
    throw err;
  }

  const videoCloudinaryPublicId = payload.public_id || `${targetFolder}/${publicId}`;
  const generatedThumbnailUrl = getGeneratedVideoThumbnailUrl({
    videoSource: 'cloudinary',
    videoUrl: payload.secure_url,
    videoCloudinaryPublicId,
    cloudName: cfg.cloudName,
  });

  return {
    videoUrl: payload.secure_url,
    videoSource: 'cloudinary',
    videoCloudinaryPublicId,
    videoCloudinaryAssetId: payload.asset_id || '',
    generatedThumbnailUrl,
    videoMeta: {
      width: payload.width || undefined,
      height: payload.height || undefined,
      format: payload.format || undefined,
      bytes: payload.bytes || validated.bytes,
      duration: payload.duration || undefined,
    },
  };
}

export async function destroyCloudinaryAsset({
  publicId,
  resourceType = 'image',
  fetchImpl = fetch,
  env = process.env,
}) {
  const cleanId = String(publicId || '').trim();
  if (!cleanId || !isCloudinaryConfigured(env)) {
    return { skipped: true };
  }

  const cfg = getCloudinaryConfig(env);
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = buildCloudinarySignature({ public_id: cleanId, timestamp }, cfg.apiSecret);
  const typePath = resourceType === 'video' ? 'video' : 'image';

  const body = new URLSearchParams({
    public_id: cleanId,
    api_key: cfg.apiKey,
    timestamp: String(timestamp),
    signature,
  });

  const response = await fetchImpl(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/${typePath}/destroy`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    },
  );

  const payload = await response.json().catch(() => ({}));
  return { destroyed: response.ok && payload?.result === 'ok', result: payload?.result || '' };
}
