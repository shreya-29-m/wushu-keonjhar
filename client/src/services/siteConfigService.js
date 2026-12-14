import { ABOUT_ASSOCIATION, ABOUT_WUSHU, TESTIMONIALS } from '../data/aboutData';
import { ACHIEVEMENTS } from '../data/achievementsData';
import { DOJOS } from '../data/dojosData';
import { ACTIVE_ATHLETES_COUNTER, HERO_BANNER } from '../data/heroData';
import { MEMBERS } from '../data/membersData';
import { FOOTER_QUICK_LINKS, MORE_NAV_LINKS, NAV_LINKS } from '../data/navigationData';
import { ANNOUNCEMENTS, BRANDING, CONTACT_SECTION_CONFIG, FOOTER_DATA } from '../data/siteConfigData';
import { fetchWithFallback } from '../lib/api';

async function loadHomeOrNull() {
  return fetchWithFallback('/public/home', () => null);
}

function buildQuickLinks(primaryLinks = [], moreLinks = []) {
  const order = ['About', 'News', 'Events', 'Gallery', 'Achievements', 'Dojos'];
  return [...primaryLinks.filter((l) => l.showInFooter), ...moreLinks.filter((l) => l.showInFooter)].sort(
    (a, b) => order.indexOf(a.label) - order.indexOf(b.label),
  );
}

export async function getBranding() {
  const home = await loadHomeOrNull();
  if (home?.siteConfig?.branding) {
    return {
      ...BRANDING,
      ...home.siteConfig.branding,
      associationLogo: home.siteConfig.platformSettings?.associationLogo ?? BRANDING.associationLogo,
    };
  }
  return BRANDING;
}

export async function getNavigationLinks() {
  const home = await loadHomeOrNull();
  const navbar = home?.siteConfig?.navbar;
  if (navbar?.primaryLinks?.length) {
    const more = navbar.moreLinks || MORE_NAV_LINKS;
    return {
      primary: navbar.primaryLinks,
      more,
      footerQuickLinks: buildQuickLinks(navbar.primaryLinks, more),
    };
  }
  return {
    primary: NAV_LINKS,
    more: MORE_NAV_LINKS,
    footerQuickLinks: FOOTER_QUICK_LINKS,
  };
}

export async function getFooterData() {
  const home = await loadHomeOrNull();
  if (home?.siteConfig?.footer) {
    const contact = home.siteConfig.contactOffice || CONTACT_SECTION_CONFIG;
    const navbar = home.siteConfig.navbar;
    const addressLines = contact.officeAddressLines || FOOTER_DATA.officeAddressLines;
    return {
      ...FOOTER_DATA,
      ...home.siteConfig.footer,
      officeAddressLines: addressLines,
      officeAddress: addressLines.join(', '),
      officialEmail: contact.officialEmail || FOOTER_DATA.officialEmail,
      officialPhone: contact.officialPhone || FOOTER_DATA.officialPhone,
      quickLinks: navbar ? buildQuickLinks(navbar.primaryLinks, navbar.moreLinks) : FOOTER_QUICK_LINKS,
    };
  }
  return {
    ...FOOTER_DATA,
    quickLinks: FOOTER_QUICK_LINKS,
  };
}

export async function getContactOffice() {
  const home = await loadHomeOrNull();
  return home?.siteConfig?.contactOffice || CONTACT_SECTION_CONFIG;
}

export async function getAnnouncements() {
  const home = await loadHomeOrNull();
  return home?.announcements || ANNOUNCEMENTS;
}

export async function getHeroData() {
  const home = await loadHomeOrNull();
  if (home?.siteConfig?.heroBanner && Array.isArray(home?.stats)) {
    return {
      banner: { ...HERO_BANNER, ...home.siteConfig.heroBanner },
      stats: home.stats,
    };
  }

  const certifiedCoachesCount = MEMBERS.filter((m) => m.isCertifiedCoach).length;
  const affiliatedDojosCount = DOJOS.length;
  const totalMedalsCount = ACHIEVEMENTS.length;

  const stats = [
    {
      id: ACTIVE_ATHLETES_COUNTER.id,
      value: ACTIVE_ATHLETES_COUNTER.activeAthletesCount,
      display: `${ACTIVE_ATHLETES_COUNTER.activeAthletesCount}${ACTIVE_ATHLETES_COUNTER.showPlusSignNextToNumber ? '+' : ''}`,
      label: ACTIVE_ATHLETES_COUNTER.label,
    },
    { id: 'coaches', value: certifiedCoachesCount, display: String(certifiedCoachesCount), label: 'Certified Coaches' },
    { id: 'dojos', value: affiliatedDojosCount, display: String(affiliatedDojosCount), label: 'Affiliated Dojos' },
    { id: 'medals', value: totalMedalsCount, display: String(totalMedalsCount), label: 'State & Natl. Medals' },
  ].filter((s) => s.value > 0);

  return { banner: HERO_BANNER, stats };
}

export async function getAboutData() {
  const home = await loadHomeOrNull();
  if (home?.siteConfig?.aboutWushu && home?.siteConfig?.aboutAssociation) {
    return {
      aboutWushu: home.siteConfig.aboutWushu,
      aboutAssociation: home.siteConfig.aboutAssociation,
      testimonials: home.testimonials || [],
    };
  }

  const visibleTestimonials = TESTIMONIALS.filter((t) => t.approvedForPublication).sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );
  return {
    aboutWushu: ABOUT_WUSHU,
    aboutAssociation: ABOUT_ASSOCIATION,
    testimonials: visibleTestimonials,
  };
}
