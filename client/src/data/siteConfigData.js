import { IMAGES } from './mediaUrls';

export const BRANDING = {
  id: 'kdwa-branding',
  associationShortName: 'Keonjhar Wushu',
  associationSubtitle: 'District Association',
  associationFullName: 'Keonjhar District Wushu Association',
  associationLogo: IMAGES.emblem,
};

const OFFICE_ADDRESS_LINES = ['Keonjhar Indoor Stadium, Mining Road', 'Keonjhar, Odisha 758001'];
const OFFICE_EMAIL = 'contact@keonjharwushu.org';
const OFFICE_PHONE = '+91 6766 254 810';

export const FOOTER_DATA = {
  id: 'kdwa-footer',
  shortIntro:
    'Dedicated to grassroots martial arts development, certified coaching, and fair play across Keonjhar District.',
  officeAddressLines: OFFICE_ADDRESS_LINES,
  officeAddress: OFFICE_ADDRESS_LINES.join(', '),
  officialEmail: OFFICE_EMAIL,
  officialPhone: OFFICE_PHONE,
  quickLinksTitle: 'Quick Links',
  contactOfficeTitle: 'Contact Office',
  copyrightLine: '© 2026 Keonjhar District Wushu Association. Affiliated to Odisha State Wushu Association.',
};

export const SPONSORS_STRIP_VISIBILITY = {
  id: 'kdwa-sponsors-visibility',
  showSupportedBySponsorsStrip: true,
  heading: 'Supported By:',
};

export const CONTACT_SECTION_CONFIG = {
  id: 'kdwa-contact-office',
  officeTitle: 'District Headquarters',
  officeAddressLines: OFFICE_ADDRESS_LINES,
  officialEmail: OFFICE_EMAIL,
  officialPhone: OFFICE_PHONE,
  officeHours: 'Mon–Sat · 06:00–10:00 & 16:30–19:30',
  mapPinLabel: 'Mining Road · Keonjhar',
  mapAriaLabel: 'Keonjhar Indoor Stadium location map',
  backgroundPhoto: IMAGES.dojoInterior,
  formTitle: 'Send a Message',
  submitButtonText: 'Send Message',
  contactHint: '* Required fields. Phone number is optional.',
};

export const ANNOUNCEMENTS = [
  {
    id: 'ann-winter-camp-2026',
    newsId: 'news-winter-camp-2026',
    startDate: '2026-12-04',
    endDate: '2026-12-04',
    text: 'Winter Camp Concludes · Over 140 junior athletes complete seven-day Keonjhar intensive',
    href: '/news?article=news-winter-camp-2026',
  },
  {
    id: 'ann-iwuf-carpets-2026',
    newsId: 'news-iwuf-carpets-2026',
    startDate: '2026-11-18',
    endDate: '2026-11-18',
    text: 'New IWUF Carpets Installed at Kalinga Nagar Central Dojo for safer Taolu landings',
    href: '/news?article=news-iwuf-carpets-2026',
  },
  {
    id: 'ann-state-squad-2026',
    newsId: 'news-state-squad-2026',
    startDate: '2026-11-02',
    endDate: '2026-11-02',
    text: 'State Squad Announced · 24 Keonjhar athletes selected for Odisha State Wushu Meet',
    href: '/news?article=news-state-squad-2026',
  },
  {
    id: 'ann-girls-batch-2026',
    newsId: 'news-girls-batch-2026',
    startDate: '2026-10-08',
    endDate: '2026-10-08',
    text: 'Girls Batch Opens in Joda · Morning & evening beginner sessions led by NIS coaches',
    href: '/news?article=news-girls-batch-2026',
  },
];
