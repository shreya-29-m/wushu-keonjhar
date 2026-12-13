import { useEffect, useState } from 'react';

/**
 * Resolves an async service loader and tracks loading/error state.
 */
export function useAsyncData(loader, initialValue) {
  const [state, setState] = useState({
    data: initialValue,
    error: null,
    settledFor: null,
  });

  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() => loader())
      .then((result) => {
        if (active) {
          setState({ data: result, error: null, settledFor: loader });
        }
      })
      .catch((err) => {
        if (active) {
          setState((prev) => ({
            data: prev.data,
            error: err instanceof Error ? err.message : 'Failed to load data',
            settledFor: loader,
          }));
        }
      });

    return () => {
      active = false;
    };
  }, [loader]);

  return {
    data: state.data,
    loading: state.settledFor !== loader,
    error: state.error,
  };
}

export default useAsyncData;
