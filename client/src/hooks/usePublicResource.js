import { useCallback, useState } from 'react';
import { useAsyncData } from './useAsyncData';

/**
 * Loads a public resource through a service/API loader with static fallback tracking.
 */
export function usePublicResource(loader, initialValue, fallbackLoader) {
  const [fallbackError, setFallbackError] = useState(null);

  const wrappedLoader = useCallback(async () => {
    setFallbackError(null);
    try {
      return await loader();
    } catch (err) {
      if (typeof fallbackLoader === 'function') {
        setFallbackError(err instanceof Error ? err.message : 'Switched to offline fallback data.');
        return fallbackLoader();
      }
      throw err;
    }
  }, [loader, fallbackLoader]);

  const state = useAsyncData(wrappedLoader, initialValue);
  return {
    ...state,
    isFallback: Boolean(fallbackError),
    fallbackError,
  };
}

export default usePublicResource;
