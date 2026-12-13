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
