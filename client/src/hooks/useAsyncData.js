import { useCallback, useEffect, useState } from 'react';

/**
 * Resolves an async service loader and tracks loading/error state with retry support.
 */
export function useAsyncData(loader, initialValue) {
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState({
    data: initialValue,
    error: null,
    settledLoader: null,
    settledRetry: -1,
  });

  const retry = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
    setRetryCount((count) => count + 1);
  }, []);

  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() => loader())
      .then((result) => {
        if (active) {
          setState({ data: result, error: null, settledLoader: loader, settledRetry: retryCount });
        }
      })
      .catch((err) => {
        if (active) {
          setState((prev) => ({
            data: prev.data,
            error: err instanceof Error ? err.message : 'Failed to load data',
            settledLoader: loader,
            settledRetry: retryCount,
          }));
        }
      });

    return () => {
      active = false;
    };
  }, [loader, retryCount]);

  const isSettled = state.settledLoader === loader && state.settledRetry === retryCount;

  return {
    data: state.data,
    loading: !isSettled,
    error: isSettled ? state.error : null,
    retry,
  };
}

export default useAsyncData;
