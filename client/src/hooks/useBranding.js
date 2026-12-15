import { useCallback, useEffect, useState } from 'react';
import { getBranding } from '../services/siteConfigService';

export function useBranding(initialValue) {
  const [branding, setBranding] = useState(initialValue);

  const load = useCallback(() => {
    let active = true;
    getBranding()
      .then((data) => {
        if (active && data) {
          setBranding(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const cleanup = load();
    if (typeof window === 'undefined') return cleanup;
    const onRefresh = () => load();
    window.addEventListener('kdwa:branding-updated', onRefresh);
    return () => {
      cleanup();
      window.removeEventListener('kdwa:branding-updated', onRefresh);
    };
  }, [load]);

  return branding;
}
