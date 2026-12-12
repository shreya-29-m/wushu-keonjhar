import { IMAGES } from './mediaUrls';

export const CALENDAR_MONTHS = [
  {
    label: 'February 2026',
    days: 28,
    startDay: 0,
    events: {
      14: {
        title: '17th Keonjhar District Championship',
        meta: '14–16 Feb 2026',
        loc: 'Keonjhar Indoor Stadium',
      },
      15: {
        title: 'District Taolu Finals',
        meta: '15 Feb 2026',
        loc: 'Keonjhar Indoor Stadium',
      },
      16: {
        title: 'District Sanda Finals & Medals',
        meta: '16 Feb 2026',
        loc: 'Keonjhar Indoor Stadium',
      },
    },
  },
  {
    label: 'March 2026',
    days: 31,
    startDay: 0,
    events: {
      22: {
        title: 'State Sanda Training Camp (Day 1)',
        meta: '22–24 Mar 2026',
        loc: 'Barbil Sports Complex',
      },
      23: {
        title: 'State Sanda Training Camp (Day 2)',
        meta: '23 Mar 2026',
        loc: 'Barbil Sports Complex',
      },
      24: {
        title: 'State Sanda Training Camp (Closing)',
        meta: '24 Mar 2026',
        loc: 'Barbil Sports Complex',
      },
    },
  },
  {
    label: 'April 2026',
    days: 30,
    startDay: 3,
    events: {
      12: {
        title: 'Spring Taolu Conditioning Camp',
        meta: '12 Apr 2026',
        loc: 'Kalinga Nagar Central Dojo',
      },
    },
  },
  {
    label: 'May 2026',
    days: 31,
    startDay: 5,
    events: {
      9: {
        title: 'Anandapur School Outreach Meet',
        meta: '09 May 2026',
        loc: 'Anandapur Wushu Center',
      },
    },
  },
];

export const UPCOMING_EVENTS = [
  {
    meta: '14–16 Feb 2026 · Event',
    title: '17th Keonjhar District Championship',
    desc: 'Sub-junior, junior, and senior Taolu & Sanda bouts at Keonjhar Indoor Stadium.',
    image: IMAGES.championship,
    alt: 'Keonjhar District Wushu Championship arena',
    cta: 'View Schedule',
    href: '#contact',
  },
  {
    meta: '22–24 Mar 2026 · Camp',
    title: 'State Sanda Training Camp',
    desc: 'Official district conditioning and leitai sparring camp hosted at Barbil Sports Complex.',
    image: IMAGES.sanda,
    alt: 'Two Wushu Sanda athletes sparring on raised platform',
    cta: 'Camp Guidelines',
    href: '#contact',
  },
  {
    meta: '12 Apr 2026 · Camp',
    title: 'Spring Taolu Conditioning Camp',
    desc: 'Seven-day morning weapons and forms intensive for sub-junior and junior squads.',
    image: IMAGES.camp,
    alt: 'Athletes practicing Wushu stances at winter camp',
    cta: 'All Events',
    href: '#events',
  },
  {
    meta: '09 May 2026 · Showcase',
    title: 'Anandapur School Outreach Meet',
    desc: 'Open-mat Taolu demonstrations and beginner admissions for sub-junior students.',
    image: IMAGES.weapons,
    alt: 'Inter-school Wushu showcase at Anandapur',
    cta: 'Event Details',
    href: '#contact',
  },
];

export const VIDEO_HIGHLIGHTS = [
  {
    category: 'Taolu Highlight',
    shortTitle: 'Changquan Gold Routine',
    title: 'Changquan Gold Routine — Subhashree Mahanta',
    meta: 'South Asian Championship · 02:18',
    duration: '02:18',
    image: IMAGES.videoTaolu,
    alt: 'Changquan Gold Routine video highlight',
    desc: 'Full aerial jump-kick sequence and straight-sword combination from the South Asian Gold Podium.',
  },
  {
    category: 'Sanda Highlight',
    shortTitle: '65kg Sanda Leitai Finals',
    title: '65kg Sanda Leitai Finals — Barbil Complex',
    meta: 'State Sanda Camp · 03:42',
    duration: '03:42',
    image: IMAGES.sanda,
    alt: 'Sanda Leitai Finals video highlight',
    desc: 'High-intensity Sanda sparring rounds, takedown defense, and coach corner insights from Barbil.',
  },
  {
    category: 'Camp Recap',
    shortTitle: 'Winter Conditioning Camp',
    title: 'Winter Conditioning Camp Recap — 140+ Athletes',
    meta: 'Keonjhar Stadium · 01:55',
    duration: '01:55',
    image: IMAGES.camp,
    alt: 'Winter Conditioning Camp recap video',
    desc: 'Synchronized morning warm-ups, flexibility drills, and youth Taijiquan sessions across Keonjhar.',
  },
];

export const ACHIEVEMENTS = [
  {
    tier: 'International',
    name: 'Subhashree Mahanta',
    medal: 'Gold Medal · South Asian Wushu',
    desc: 'Changquan & Jianshu champion representing India from Keonjhar Town.',
    image: IMAGES.medalistFemale,
    alt: 'Subhashree Mahanta holding international gold medal',
    secondaryAccent: false,
  },
  {
    tier: 'National',
    name: 'Bikramjit Naik',
    medal: 'Silver Medal · Senior Nationals',
    desc: "Men's 65kg Sanda finalist trained at Barbil Sports Complex.",
    image: IMAGES.medalistMale,
    alt: 'Bikramjit Naik holding national championship medal',
    secondaryAccent: false,
  },
  {
    tier: 'State',
    name: 'Ananya Patra',
    medal: 'Gold Medal · Odisha State Meet',
    desc: 'Junior Taijiquan & Taijijian gold winner from Anandapur Dojo.',
    image: IMAGES.medalistJunior,
    alt: 'Ananya Patra holding state championship medal',
    secondaryAccent: false,
  },
  {
    tier: 'National',
    name: 'Rohan Behera',
    medal: 'Bronze Medal · Junior Nationals',
    desc: 'Nanquan & Nandao podium finisher from Kalinga Nagar Central Dojo.',
    image: IMAGES.medalistMale,
    alt: 'Rohan Behera holding junior national medal',
    secondaryAccent: false,
  },
  {
    tier: 'State',
    name: 'Lipsa Dehury',
    medal: "Gold Medal · Women's 52kg Sanda",
    desc: 'Undefeated in state bouts representing Joda Youth Training Hall.',
    image: IMAGES.medalistJunior,
    alt: 'Lipsa Dehury holding state gold medal',
    secondaryAccent: false,
  },
  {
    tier: 'National',
    name: 'Priyanka Munda',
    medal: "Gold Medal · Women's Qiangshu",
    desc: 'Spear & long-weapons national champion trained in Keonjhar Town.',
    image: IMAGES.medalistFemale,
    alt: 'Priyanka Munda holding national gold medal',
    secondaryAccent: true,
  },
];
