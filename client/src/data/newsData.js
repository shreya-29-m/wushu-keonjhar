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
    fullContent:
      'Over 140 sub-junior and junior Wushu athletes from across Keonjhar Town, Barbil, Anandapur, and Joda completed the seven-day winter conditioning intensive at Keonjhar Indoor Stadium.\n\nLed by NIS-certified district coaches, morning sessions focused on foundational Changquan stances, flexibility, safe jump-kick landings, and padded Sanda footwork ahead of the 2026–27 competitive season.',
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
    fullContent:
      'Kalinga Nagar Central Dojo has installed regulation International Wushu Federation (IWUF) shock-absorbing Taolu carpets across its primary training floor at Keonjhar Indoor Stadium.\n\nThe cushioned surface reduces ankle and knee impact during aerial kicks and weapons routines, enabling district athletes to train under competition-standard conditions year-round.',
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
    fullContent:
      'Following district trials held at Mining Road Indoor Stadium, twenty-four athletes have been named to the official Keonjhar District squad for the upcoming Odisha State Wushu Championship.\n\nSelected sub-junior, junior, and senior competitors will attend weekend tactical camps across Taolu forms, traditional weapons, and weight-class Sanda bouts.',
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
    fullContent:
      'Keonjhar District Wushu Association has opened dedicated beginner and intermediate batches for girls and young women at Joda Youth Training Hall.\n\nSessions cover core self-defense, Taolu flexibility, and non-contact agility drills with shared beginner protective gear provided for new entrants.',
    coverPhoto: IMAGES.weapons,
    coverAlt: 'Girls self-defense and Taolu intake',
    objectTop: false,
    actionButtonText: 'Dojo Timings',
    actionButtonDestination: '/dojos',
  },
];
