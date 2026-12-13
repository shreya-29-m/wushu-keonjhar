import { IMAGES } from './mediaUrls';

export const NEWS_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'Facility', label: 'Facility' },
  { id: 'Training', label: 'Training' },
  { id: 'Selection', label: 'Selection' },
  { id: 'Admissions', label: 'Admissions' },
];

export const NEWS_DATE_FILTERS = [
  { id: 'all', label: 'All Dates' },
  { id: '2026-12', label: 'Dec 2026' },
  { id: '2026-11', label: 'Nov 2026' },
  { id: '2026-10', label: 'Oct 2026' },
];

export const NEWS_ITEMS = [
  {
    id: 'news-winter-camp-2026',
    headline: 'Winter Camp Concludes',
    publishDate: '2026-12-04',
    category: 'Training',
    whereToShow: 'Live Update + News Page',
    shortSummary: 'Over 140 junior athletes completed the seven-day morning intensive in Keonjhar Indoor Stadium.',
    coverPhoto: IMAGES.camp,
    coverAlt: 'Winter Taolu conditioning camp',
    objectTop: false,
    actionButtonText: 'View Photos',
    actionButtonDestination: '/gallery',
  },
  {
    id: 'news-iwuf-carpets-2026',
    headline: 'New IWUF Carpets Installed',
    publishDate: '2026-11-18',
    category: 'Facility',
    whereToShow: 'Live Update + News Page',
    shortSummary:
      'Kalinga Nagar Central Dojo receives regulation shock-absorbing Taolu mats for safer jump-kick landings.',
    coverPhoto: IMAGES.dojoInterior,
    coverAlt: 'New IWUF carpets at Kalinga Nagar Dojo',
    objectTop: false,
    actionButtonText: 'Visit Dojo',
    actionButtonDestination: '/dojos',
  },
  {
    id: 'news-state-squad-2026',
    headline: 'State Squad Announced',
    publishDate: '2026-11-02',
    category: 'Selection',
    whereToShow: 'Live Update + News Page',
    shortSummary:
      'Twenty-four athletes selected to represent Keonjhar at the Odisha State Meet across Taolu and Sanda.',
    coverPhoto: IMAGES.squad,
    coverAlt: 'Keonjhar State Squad 2026',
    objectTop: true,
    actionButtonText: 'View Medalists',
    actionButtonDestination: '/achievements',
  },
  {
    id: 'news-girls-batch-2026',
    headline: 'Girls Batch Opens in Joda',
    publishDate: '2026-10-08',
    category: 'Admissions',
    whereToShow: 'Live Update + News Page',
    shortSummary: 'Morning and evening beginner sessions led by NIS-certified female coaches at Joda Youth Hall.',
    coverPhoto: IMAGES.weapons,
    coverAlt: 'Girls self-defense and Taolu intake',
    objectTop: false,
    actionButtonText: 'Dojo Timings',
    actionButtonDestination: '/dojos',
  },
];
