export default function VideoPlayOverlay({ size = 'md' }) {
  const circleSize = size === 'sm' ? 'w-8 h-8' : 'w-12 h-12';
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-6 h-6';

  return (
    <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <span
        className={`${circleSize} rounded-full bg-black/65 text-white flex items-center justify-center shadow-md ring-1 ring-white/25 transition-all duration-state-change group-hover:bg-black/80 group-hover:scale-105`}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className={`${iconSize} translate-x-0.5`}>
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
    </span>
  );
}
