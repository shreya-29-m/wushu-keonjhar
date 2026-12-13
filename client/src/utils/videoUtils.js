const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;

/**
 * Validates approved YouTube URLs and converts them into a privacy-enhanced
 * youtube-nocookie.com embed URL. Rejects arbitrary external URLs.
 */
export function getYouTubeEmbedUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:') return null;

  const host = parsed.hostname.toLowerCase();
  let videoId = null;

  if (host === 'youtu.be') {
    videoId = parsed.pathname.slice(1).split('/')[0];
  } else if (host === 'www.youtube.com' || host === 'youtube.com' || host === 'm.youtube.com') {
    if (parsed.pathname === '/watch') {
      videoId = parsed.searchParams.get('v');
    } else if (parsed.pathname.startsWith('/embed/') || parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.split('/')[2];
    }
  } else if (host === 'www.youtube-nocookie.com' && parsed.pathname.startsWith('/embed/')) {
    videoId = parsed.pathname.split('/')[2];
  }

  if (!videoId || !YOUTUBE_ID_RE.test(videoId)) return null;
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
}
