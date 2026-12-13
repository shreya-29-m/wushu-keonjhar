import { ABOUT_ASSOCIATION, ABOUT_WUSHU, TESTIMONIALS } from '../data/aboutData';
import { ACHIEVEMENTS } from '../data/achievementsData';
import { DOJOS } from '../data/dojosData';
import { ACTIVE_ATHLETES_COUNTER, HERO_BANNER } from '../data/heroData';
import { MEMBERS } from '../data/membersData';
import { FOOTER_QUICK_LINKS, MORE_NAV_LINKS, NAV_LINKS } from '../data/navigationData';
import { ANNOUNCEMENTS, BRANDING, CONTACT_SECTION_CONFIG, FOOTER_DATA } from '../data/siteConfigData';

export async function getBranding() {
  return BRANDING;
}

export async function getNavigationLinks() {
  return {
    primary: NAV_LINKS,
    more: MORE_NAV_LINKS,
    footerQuickLinks: FOOTER_QUICK_LINKS,
  };
}

export async function getFooterData() {
  return {
    ...FOOTER_DATA,
    quickLinks: FOOTER_QUICK_LINKS,
  };
}

export async function getContactOffice() {
  return CONTACT_SECTION_CONFIG;
}

export async function getAnnouncements() {
  return ANNOUNCEMENTS;
}

export async function getHeroData() {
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
    {
      id: 'coaches',
      value: certifiedCoachesCount,
      display: String(certifiedCoachesCount),
      label: 'Certified Coaches',
    },
    {
      id: 'dojos',
      value: affiliatedDojosCount,
      display: String(affiliatedDojosCount),
      label: 'Affiliated Dojos',
    },
    {
      id: 'medals',
      value: totalMedalsCount,
      display: String(totalMedalsCount),
      label: 'State & Natl. Medals',
    },
  ].filter((s) => s.value > 0);

  return {
    banner: HERO_BANNER,
    stats,
  };
}

export async function getAboutData() {
  const approvedTestimonials = TESTIMONIALS.filter((t) => t.approvedForPublication).sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );
  return {
    aboutWushu: ABOUT_WUSHU,
    aboutAssociation: ABOUT_ASSOCIATION,
    testimonials: approvedTestimonials,
  };
}
