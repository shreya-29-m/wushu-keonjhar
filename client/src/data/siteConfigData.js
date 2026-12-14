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
    startDate: '2026-12-04',
    endDate: '2026-12-04',
    text: 'Winter Taolu Conditioning Camp concludes with 140+ athletes in Keonjhar',
    href: '/#news',
  },
  {
    id: 'ann-17th-champ-2026',
    startDate: '2026-02-14',
    endDate: '2026-02-16',
    text: '17th Keonjhar District Wushu Championship registrations open at Kalinga Nagar Dojo',
    href: '/#events',
  },
  {
    id: 'ann-sanda-camp-2026',
    startDate: '2026-03-22',
    endDate: '2026-03-24',
    text: 'State Sanda Training Camp hosted at Barbil Sports Complex',
    href: '/#events',
  },
  {
    id: 'ann-state-squad-2026',
    startDate: '2026-11-02',
    endDate: '2026-11-02',
    text: '24 Keonjhar athletes selected for the Odisha State Wushu Championship Squad',
    href: '/#news',
  },
];
