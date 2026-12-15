import { IMAGES } from './mediaUrls';

export const ABOUT_WUSHU = {
  id: 'kdwa-about-wushu',
  sectionHeading: 'About Wushu',
  simpleExplanation:
    'Wushu is a modern, globally recognized Chinese martial art and fitness sport. It helps students build balance, flexibility, focus, and self-confidence in a safe, coached environment—no prior experience needed.',
  sidePhoto: IMAGES.weapons,
  sidePhotoAlt: 'Traditional Wushu practice weapons and beginner training equipment',
  style1Title: '1. Forms & Movement (Taolu)',
  style1Explanation:
    'Graceful, athletic routines—similar to martial gymnastics—that improve posture, speed, and coordination without physical contact.',
  style2Title: '2. Padded Sparring (Sanda)',
  style2Explanation:
    'Point-based friendly sparring with full protective gear (headguard, gloves, chest pad) that teaches reflexes and self-defense.',
};

export const ABOUT_ASSOCIATION = {
  id: 'kdwa-about-association',
  establishedTag: 'Est. 2008 · Keonjhar, Odisha',
  sectionHeading: 'About Keonjhar District Wushu',
  associationIntro:
    'Affiliated with the Odisha State Wushu Association, we are the official district body advancing traditional Taolu forms and competitive Sanda sparring across Keonjhar.',
  sidePhoto: IMAGES.dojoInterior,
  sidePhotoAlt: 'Athletes practicing synchronized Wushu Taolu stances inside Kalinga Nagar Central Dojo',
  photoCaptionTitle: 'Taolu & Sanda Excellence',
  photoCaption: 'Keonjhar Central Dojo',
  pvmItems: [
    {
      id: 'pvm-purpose',
      title: 'Purpose',
      accent: 'primary',
      body: 'Deliver structured, safe, and accessible martial arts training to youth across every block of Keonjhar District.',
    },
    {
      id: 'pvm-vision',
      title: 'Vision',
      accent: 'secondary',
      body: 'Establish Keonjhar as a premier grassroots hub shaping disciplined athletes for state, national, and international podiums.',
    },
    {
      id: 'pvm-mission',
      title: 'Mission',
      accent: 'primary',
      body: 'Nurture talent through certified NIS coaching, IWUF-standard mats, and inclusive school outreach camps.',
    },
  ],
};

export const TESTIMONIALS = [
  {
    id: 'test-smita-mahanta',
    personDisplayName: 'Smita Mahanta',
    role: 'Parent',
    roleDisplay: 'Athlete Parent',
    testimonial:
      '“Training at Kalinga Nagar Dojo gave my daughter the discipline and confidence to win gold at the State Meet.”',
    displayOrder: 1,
    approvedForPublication: true,
  },
  {
    id: 'test-bikramjit-naik',
    personDisplayName: 'Bikramjit Naik',
    role: 'Athlete',
    roleDisplay: 'National Medalist',
    testimonial:
      '“The Sanda conditioning camps in Barbil prepared me for Senior Nationals with proper protective gear and sparring.”',
    displayOrder: 2,
    approvedForPublication: true,
  },
  {
    id: 'test-lipsa-dehury',
    personDisplayName: 'Lipsa Dehury',
    role: 'Athlete',
    roleDisplay: 'State Sanda Champion',
    testimonial:
      "“Dedicated women's coaching batches in Joda make Wushu welcoming and safe for young girls across the block.”",
    displayOrder: 3,
    approvedForPublication: true,
  },
  {
    id: 'test-rakesh-swain',
    personDisplayName: 'Rakesh Swain',
    role: 'Others',
    roleDisplay: 'School Sports Teacher',
    testimonial:
      '“Free school outreach clinics in Anandapur helped our students discover Taolu forms and build lifelong fitness.”',
    displayOrder: 4,
    approvedForPublication: true,
  },
];

export const ABOUT_PAGE_SECTIONS = [
  {
    id: 'about-background',
    title: 'Association Background & Heritage',
    subtitle: 'District Governing Body Since 2008',
    body: [
      'Founded in 2008 in Keonjhar Town, the Keonjhar District Wushu Association (KDWA) coordinates structured Wushu coaching, district championships, referee clinics, and athlete pathways across Keonjhar, Barbil, Anandapur, and Joda.',
      'Working alongside municipal sports complexes, schools, and NIS-certified instructors, KDWA supports both classical forms (Taolu) and modern protective-gear sparring (Sanda) for sub-junior, junior, and senior athletes.',
    ],
  },
  {
    id: 'about-objectives',
    title: 'Core Objectives',
    subtitle: 'Grassroots to State & National Representation',
    points: [
      'Expand safe, affordable Wushu training centers across urban towns and rural mining blocks of Keonjhar.',
      'Prepare athletes for Odisha State, East Zone, and National Wushu Championships under IWUF and WAI rules.',
      'Conduct annual coaching refreshers, judge orientation workshops, and self-defense camps for school youth and girls.',
      'Maintain transparent selection trials and merit-based squad nominations across all weight and age categories.',
    ],
  },
  {
    id: 'about-activities',
    title: 'Key Programs & Activities',
    subtitle: 'Year-Round Training Calendar',
    points: [
      'Annual Keonjhar District Wushu Championship across Changquan, Nanquan, Taijiquan, Weapons, and Sanda divisions.',
      'Seasonal intensive camps including Winter Taolu Conditioning and State Sanda preparation clinics.',
      'Inter-school Wushu outreach showcases and morning Taijiquan community fitness sessions.',
      'Safety-first sparring sessions equipped with padded mats, chest guards, headguards, and supervised refereeing.',
    ],
  },
  {
    id: 'about-achievements-highlight',
    title: 'Key Milestones & Impact',
    subtitle: 'District Sporting Progress',
    points: [
      'Continuous representation of Keonjhar athletes in the Odisha State Wushu Championship Squad.',
      'Dedicated women-focused beginner and Sanda coaching intakes active in Joda and Keonjhar Town.',
      'Regulation shock-absorbing Taolu mats and traditional practice weapons installed at district training centers.',
    ],
  },
];

export const AFFILIATED_LINKS = [
  {
    id: 'aff-iwuf',
    name: 'International Wushu Federation (IWUF)',
    role: 'Global Governing Body & Competition Rules',
    url: 'https://www.iwuf.org/',
  },
  {
    id: 'aff-wai',
    name: 'Wushu Association of India (WAI)',
    role: 'National Federation for Wushu in India',
    url: 'https://wushuassociationofindia.com/',
  },
  {
    id: 'aff-myas',
    name: 'Ministry of Youth Affairs & Sports (India)',
    role: 'National Sports Policy & Athlete Recognition',
    url: 'https://yas.nic.in/',
  },
  {
    id: 'aff-odisha-sports',
    name: 'Sports & Youth Services Dept., Govt. of Odisha',
    role: 'State Sports Infrastructure & Youth Development',
    url: 'https://sports.odisha.gov.in/',
  },
];

export const ABOUT_WUSHU_SECTIONS = [
  {
    id: 'wushu-overview',
    subtitle: 'What Is Wushu?',
    title: 'Modern Martial Art & Competitive Sport',
    body: [
      'Wushu ("martial art") is both a traditional Chinese martial discipline and a globally standardized, modern amateur sport governed internationally by the International Wushu Federation (IWUF). It integrates dynamic physical conditioning, balance, coordination, focus, and self-defense.',
    ],
  },
  {
    id: 'wushu-origin',
    subtitle: 'History & Origin',
    title: 'From Classical Traditions to Organized Sport',
    body: [
      'Rooted in centuries-old Chinese martial lineages, Wushu was systematized in the mid-20th century with standardized competition routines, weight classes, and safety rules—growing today into an official sport featured in the Asian Games and international youth championships.',
    ],
  },
  {
    id: 'wushu-styles',
    subtitle: 'Disciplines & Forms',
    title: 'Taolu, Sanda, Taijiquan & Traditional Weapons',
    points: [
      'Taolu (Forms): Choreographed solo routines emphasizing speed, jumps, flexibility, and precision across Changquan, Nanquan, and Taijiquan.',
      'Traditional Weapons: Practiced routines with cudgel (Gunshu), broadsword (Daoshu), straight sword (Jianshu), and spear (Qiangshu).',
      'Sanda (Sanshou): Full-contact point-based sparring wearing protective headguards, chest pads, gloves, and shin protection.',
    ],
  },
  {
    id: 'wushu-india-odisha',
    subtitle: 'India, Odisha & Keonjhar Growth',
    title: 'Grassroots Pathways Across District & State Arenas',
    body: [
      'Across India under the Wushu Association of India (WAI), Wushu has expanded rapidly through school championships, university sports quotas, Khelo India centers, and international medal finishes.',
      'In Odisha and Keonjhar District, KDWA brings structured IWUF-aligned coaching to sub-junior, junior, and senior athletes across Keonjhar Town, Barbil, Anandapur, and Joda—building state squad qualifiers and confident youth.',
    ],
  },
];
