import { useCallback, useEffect, useRef } from 'react';

/**
 * Provides prev/next scroll controls and 8s auto-scroll for a horizontal snap carousel.
 * Pauses auto-scroll while hovered or focused.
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
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (track.scrollLeft >= maxScroll - 8) {
      track.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      track.scrollBy({ left: getStep(), behavior: 'smooth' });
    }
  }, [getStep]);

  const scrollPrev = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    if (track.scrollLeft <= 8) {
      track.scrollTo({ left: track.scrollWidth - track.clientWidth, behavior: 'smooth' });
    } else {
      track.scrollBy({ left: -getStep(), behavior: 'smooth' });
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
    timerRef.current = setInterval(scrollNext, 8000);
  }, [scrollNext, stopAuto]);

  useEffect(() => {
    startAuto();
    return stopAuto;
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
