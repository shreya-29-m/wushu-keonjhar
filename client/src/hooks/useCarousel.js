import { useCallback, useEffect, useRef } from 'react';

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Provides prev/next scroll controls and 8s auto-scroll for a horizontal snap carousel.
 * Pauses auto-scroll while hovered or focused and disables auto-scroll for reduced-motion users.
 */
export function useCarousel() {
  const trackRef = useRef(null);
  const timerRef = useRef(null);

  const getStep = useCallback(() => {
    const track = trackRef.current;
    if (!track || !track.firstElementChild) return 320;
    const style = window.getComputedStyle(track);
    const gap = parseFloat(style.columnGap || style.gap || '24') || 24;
    return track.firstElementChild.getBoundingClientRect().width + gap;
  }, []);

  const scrollNext = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (track.scrollLeft >= maxScroll - 8) {
      track.scrollTo({ left: 0, behavior });
    } else {
      track.scrollBy({ left: getStep(), behavior });
    }
  }, [getStep]);

  const scrollPrev = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
    if (track.scrollLeft <= 8) {
      track.scrollTo({ left: track.scrollWidth - track.clientWidth, behavior });
    } else {
      track.scrollBy({ left: -getStep(), behavior });
    }
  }, [getStep]);

  const stopAuto = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startAuto = useCallback(() => {
    stopAuto();
    if (prefersReducedMotion()) return;
    timerRef.current = setInterval(scrollNext, 8000);
  }, [scrollNext, stopAuto]);

  useEffect(() => {
    startAuto();
    if (typeof window === 'undefined' || !window.matchMedia) return stopAuto;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      if (media.matches) stopAuto();
      else startAuto();
    };
    media.addEventListener('change', onChange);
    return () => {
      stopAuto();
      media.removeEventListener('change', onChange);
    };
  }, [startAuto, stopAuto]);

  const handlePrev = useCallback(() => {
    scrollPrev();
    startAuto();
  }, [scrollPrev, startAuto]);

  const handleNext = useCallback(() => {
    scrollNext();
    startAuto();
  }, [scrollNext, startAuto]);

  return {
    trackRef,
    handlePrev,
    handleNext,
    pauseAuto: stopAuto,
    resumeAuto: startAuto,
  };
}
