import { IMAGES } from './mediaUrls';

export const EVENT_TYPES = [
  { id: 'all', label: 'All Events' },
  { id: 'Championship', label: 'Championships' },
  { id: 'Training Camp', label: 'Training Camps' },
];

export const EVENT_AGE_CATEGORIES = [
  { id: 'all', label: 'All Ages' },
  { id: 'Sub-Junior', label: 'Sub-Junior' },
  { id: 'Junior', label: 'Junior' },
  { id: 'Senior', label: 'Senior' },
  { id: 'Combined', label: 'Combined' },
];

export const EVENTS = [
  {
    id: 'event-17th-district-champ-2026',
    eventTitle: '17th Keonjhar District Championship',
    eventType: 'Championship',
    ageCategory: 'Combined',
    startDate: '2026-02-14',
    endDate: '2026-02-16',
    startTime: '08:00',
    endTime: '18:00',
    venueLocation: 'Keonjhar Indoor Stadium',
    shortDescription: 'Sub-junior, junior, and senior Taolu & Sanda bouts at Keonjhar Indoor Stadium.',
    schedule:
      'Day 1 (14 Feb): Weigh-ins, athlete check-in, and Sub-Junior Taolu preliminaries · Day 2 (15 Feb): Junior & Senior Taolu Finals · Day 3 (16 Feb): Sanda Finals and Medal Ceremony.',
    guidelines:
      'Participants must bring age-proof ID, two passport photos, and clean mouthguard/groin guard for Sanda bouts; chest guards and headguards are provided by KDWA.',
    registrationInfo:
      'Register through your affiliated Keonjhar dojo coach or contact the District Office 7 days before opening day.',
    eventPhoto: IMAGES.championship,
    eventAlt: 'Keonjhar District Wushu Championship arena',
    buttonText: 'View Details',
    buttonDestination: '/events',
    calendarEntries: [
      { day: 14, title: '17th Keonjhar District Championship', meta: '14–16 Feb 2026' },
      { day: 15, title: 'District Taolu Finals', meta: '15 Feb 2026' },
      { day: 16, title: 'District Sanda Finals & Medals', meta: '16 Feb 2026' },
    ],
  },
  {
    id: 'event-state-sanda-camp-2026',
    eventTitle: 'State Sanda Training Camp',
    eventType: 'Training Camp',
    ageCategory: 'Senior',
    startDate: '2026-03-22',
    endDate: '2026-03-24',
    startTime: '06:00',
    endTime: '17:30',
    venueLocation: 'Barbil Sports Complex',
    shortDescription: 'Official district conditioning and leitai sparring camp hosted at Barbil Sports Complex.',
    schedule:
      'Morning (06:00–08:30): Roadwork, pad drills, and take-down mechanics · Evening (15:30–17:30): Controlled leitai sparring and scoring clinic.',
    guidelines:
      'Open to Junior & Senior district probables with coach endorsement; medical fitness certificate required on arrival.',
    registrationInfo: 'Submit squad nominations through Barbil Sports Complex or District Headquarters desk.',
    eventPhoto: IMAGES.sanda,
    eventAlt: 'Two Wushu Sanda athletes sparring on raised platform',
    buttonText: 'View Details',
    buttonDestination: '/events',
    calendarEntries: [
      { day: 22, title: 'State Sanda Training Camp (Day 1)', meta: '22–24 Mar 2026' },
      { day: 23, title: 'State Sanda Training Camp (Day 2)', meta: '23 Mar 2026' },
      { day: 24, title: 'State Sanda Training Camp (Closing)', meta: '24 Mar 2026' },
    ],
  },
  {
    id: 'event-spring-taolu-camp-2026',
    eventTitle: 'Spring Taolu Conditioning Camp',
    eventType: 'Training Camp',
    ageCategory: 'Sub-Junior',
    startDate: '2026-04-12',
    endDate: '2026-04-12',
    startTime: '06:30',
    endTime: '11:30',
    venueLocation: 'Kalinga Nagar Central Dojo',
    shortDescription: 'Seven-day morning weapons and forms intensive for sub-junior and junior squads.',
    schedule:
      '06:30–08:00: Stance & flexibility drills · 08:30–10:15: Changquan & Nanquan compulsory forms · 10:30–11:30: Short-weapon handling & posture feedback.',
    guidelines:
      'Bring flat training shoes and water bottle; practice staffs and broadswords are available at the dojo rack.',
    registrationInfo: 'Walk-in registration at Kalinga Nagar Central Dojo 30 minutes before start time.',
    eventPhoto: IMAGES.camp,
    eventAlt: 'Athletes practicing Wushu stances at winter camp',
    buttonText: 'View Details',
    buttonDestination: '/events',
    calendarEntries: [{ day: 12, title: 'Spring Taolu Conditioning Camp', meta: '12 Apr 2026' }],
  },
  {
    id: 'event-anandapur-outreach-2026',
    eventTitle: 'Anandapur School Outreach Meet',
    eventType: 'Showcase',
    ageCategory: 'Junior',
    startDate: '2026-05-09',
    endDate: '2026-05-09',
    startTime: '09:00',
    endTime: '14:00',
    venueLocation: 'Anandapur Wushu Center',
    shortDescription: 'Open-mat Taolu demonstrations and beginner admissions for sub-junior students.',
    schedule:
      '09:00–10:30: School team assembly & Taolu demonstration · 10:45–12:30: Guided introductory basics · 12:30–14:00: Parent Q&A and admission desk.',
    guidelines: 'Students aged 6–16 welcome in comfortable sportswear; no prior martial arts experience required.',
    registrationInfo: 'School sports teachers or parents may register students at Anandapur Hall or via Contact.',
    eventPhoto: IMAGES.weapons,
    eventAlt: 'Inter-school Wushu showcase at Anandapur',
    buttonText: 'View Details',
    buttonDestination: '/events',
    calendarEntries: [{ day: 9, title: 'Anandapur School Outreach Meet', meta: '09 May 2026' }],
  },
];
