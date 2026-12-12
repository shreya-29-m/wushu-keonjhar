import { IMAGES } from './mediaUrls';

export const NEWS_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'facility', label: 'Facility' },
  { id: 'training', label: 'Training' },
  { id: 'selection', label: 'Selection' },
  { id: 'admissions', label: 'Admissions' },
];

export const NEWS_ITEMS = [
  {
    id: 'iwuf-carpets',
    category: 'facility',
    meta: '18 Nov 2026 · Facility',
    title: 'New IWUF Carpets Installed',
    summary:
      'Kalinga Nagar Central Dojo receives regulation shock-absorbing Taolu mats for safer jump-kick landings.',
    image: IMAGES.dojoInterior,
    alt: 'New IWUF carpets at Kalinga Nagar Dojo',
    objectTop: false,
  },
  {
    id: 'winter-camp',
    category: 'training',
    meta: '04 Dec 2026 · Training',
    title: 'Winter Camp Concludes',
    summary:
      'Over 140 junior athletes completed the seven-day morning intensive in Keonjhar Indoor Stadium.',
    image: IMAGES.camp,
    alt: 'Winter Taolu conditioning camp',
    objectTop: false,
  },
  {
    id: 'state-squad',
    category: 'selection',
    meta: '02 Nov 2026 · Selection',
    title: 'State Squad Announced',
    summary:
      'Twenty-four athletes selected to represent Keonjhar at the Odisha State Meet across Taolu and Sanda.',
    image: IMAGES.squad,
    alt: 'Keonjhar State Squad 2026',
    objectTop: true,
  },
  {
    id: 'girls-batch',
    category: 'admissions',
    meta: '08 Oct 2026 · Admissions',
    title: 'Girls Batch Opens in Joda',
    summary:
      'Morning and evening beginner sessions led by NIS-certified female coaches at Joda Youth Hall.',
    image: IMAGES.weapons,
    alt: 'Girls self-defense and Taolu intake',
    objectTop: false,
  },
];

export const DOJO_DETAILS = {
  all: {
    tag: 'Keonjhar District Network',
    name: '4 Affiliated Training Halls',
    meta: 'Click any pin on the Keonjhar map or use the dropdown to inspect timings & coaches.',
  },
  keonjhar: {
    tag: 'Keonjhar Town · Head Coach: Debashis Mohanty',
    name: 'Kalinga Nagar Central Dojo',
    meta: 'Keonjhar Indoor Stadium · 06:00–08:00 & 17:00–19:30 · Taolu & Weapons',
  },
  barbil: {
    tag: 'Barbil · Head Coach: Rajeshwar Munda',
    name: 'Barbil Sports Complex Dojo',
    meta: 'Barbil Mining Area · 05:30–07:30 & 16:30–19:00 · Sanda & Conditioning',
  },
  anandapur: {
    tag: 'Anandapur · Head Coach: Susmita Panda',
    name: 'Anandapur Wushu Center',
    meta: 'Anandapur Hall · 06:00–08:00 & 17:00–18:30 · Taijiquan & Youth',
  },
  joda: {
    tag: 'Joda · Head Coach: Satyajit Nayak',
    name: 'Joda Youth Training Hall',
    meta: 'Joda Block · 16:30–18:30 · Women’s Sanda & Basics',
  },
};

export const DOJO_CARDS = [
  {
    key: 'keonjhar',
    tag: 'Dojo · Keonjhar Town',
    title: 'Kalinga Nagar Dojo',
    meta: 'Taolu & Weapons · 06:00–08:00',
    image: IMAGES.dojoInterior,
    alt: 'Kalinga Nagar Central Dojo interior with mats and weapon racks',
    isSecondaryTag: false,
    href: '#contact',
    objectTop: false,
  },
  {
    key: 'barbil',
    tag: 'Dojo · Barbil',
    title: 'Barbil Sports Dojo',
    meta: 'Sanda & Conditioning · 05:30–07:30',
    image: IMAGES.barbil,
    alt: 'Barbil Mining Area Wushu training hall',
    isSecondaryTag: false,
    href: '#contact',
    objectTop: false,
  },
  {
    key: 'anandapur',
    tag: 'Activity · Gallery',
    title: 'Morning Park Taiji',
    meta: 'Community Fitness & Stances',
    image: IMAGES.camp,
    alt: 'Morning Park Taiji & Wellness session',
    isSecondaryTag: true,
    href: '#gallery',
    objectTop: false,
  },
  {
    key: 'joda',
    tag: 'Activity · Gallery',
    title: 'School Outreach Demo',
    meta: 'Youth Self-Defense & Squad',
    image: IMAGES.squad,
    alt: 'Keonjhar School Self-Defense & Youth Outreach',
    isSecondaryTag: true,
    href: '#gallery',
    objectTop: true,
  },
  {
    key: 'anandapur',
    tag: 'Dojo · Anandapur',
    title: 'Anandapur Wushu Center',
    meta: 'Taijiquan & Youth · 06:00–08:00',
    image: IMAGES.weapons,
    alt: 'Anandapur Wushu Center training floor',
    isSecondaryTag: false,
    href: '#contact',
    objectTop: false,
  },
  {
    key: 'joda',
    tag: 'Dojo · Joda',
    title: 'Joda Youth Hall',
    meta: "Women's Sanda & Basics · 16:30–18:30",
    image: IMAGES.barbil,
    alt: 'Joda Youth Training Hall sparring mats',
    isSecondaryTag: false,
    href: '#contact',
    objectTop: false,
  },
];
