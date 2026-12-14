import { SPONSORS_STRIP_VISIBILITY } from '../data/siteConfigData';
import { SPONSORS } from '../data/sponsorsData';
import { fetchWithFallback } from '../lib/api';

export async function getSponsorsStrip() {
  return fetchWithFallback('/public/sponsors', () => {
    const visibleSponsors = SPONSORS.filter((s) => s.showOnWebsite);
    return {
      visible: SPONSORS_STRIP_VISIBILITY.showSupportedBySponsorsStrip && visibleSponsors.length > 0,
      heading: SPONSORS_STRIP_VISIBILITY.heading,
      sponsors: visibleSponsors,
    };
  });
}
