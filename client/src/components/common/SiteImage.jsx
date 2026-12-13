import { getImageUrl } from '../../services/mediaService';

export default function SiteImage({
  src,
  alt = '',
  priority = false,
  width,
  height,
  className = '',
  decorative = false,
  ...rest
}) {
  const resolvedSrc = getImageUrl(src);

  return (
    <img
      src={resolvedSrc}
      alt={decorative ? '' : alt}
      aria-hidden={decorative ? 'true' : undefined}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      width={width}
      height={height}
      className={className}
      {...rest}
    />
  );
}
