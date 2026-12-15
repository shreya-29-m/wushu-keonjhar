import {
  BASELINE_ABOUT_ASSOCIATION_SECTIONS,
  BASELINE_ABOUT_WUSHU_SECTIONS,
  BASELINE_AFFILIATED_LINKS,
} from './baselineAboutData.js';

export const BASELINE_SITE_CONFIG = {
  singletonKey: 'default',
  platformSettings: {
    sponsorsStripVisibility: {
      showSupportedBySponsorsStrip: true,
      heading: 'Supported By:',
    },
    homeCardCounts: {
      latestNews: 4,
      upcomingEvents: 4,
      videoHighlights: 3,
      faqsPreview: 7,
    },
  },
  branding: {
    associationLogo: 'home/kdwa-emblem.svg',
    associationShortName: 'Keonjhar Wushu',
    associationSubtitle: 'District Association',
    associationFullName: 'Keonjhar District Wushu Association',
  },
  navbar: {
    primaryLinks: [
      { id: 'nav-home', label: 'Home', to: '/', showInPrimary: true, showInFooter: false },
      { id: 'nav-about', label: 'About', to: '/#about', showInPrimary: true, showInFooter: true },
      { id: 'nav-news', label: 'News', to: '/news', showInPrimary: true, showInFooter: true },
      { id: 'nav-events', label: 'Events', to: '/events', showInPrimary: true, showInFooter: true },
      { id: 'nav-gallery', label: 'Gallery', to: '/gallery', showInPrimary: true, showInFooter: true },
      { id: 'nav-dojos', label: 'Dojos', to: '/dojos', showInPrimary: true, showInFooter: true },
      { id: 'nav-members', label: 'Members', to: '/members', showInPrimary: true, showInFooter: false },
    ],
    moreLinks: [
      { id: 'nav-achievements', label: 'Achievements', to: '/achievements', showInFooter: true },
      { id: 'nav-faqs', label: 'FAQs', to: '/faqs', showInFooter: false },
      { id: 'nav-contact', label: 'Contact', to: '/contact', showInFooter: false },
    ],
    aboutDropdownLinks: [
      {
        id: 'nav-about-association',
        label: 'About the Association',
        to: '/about#about-association',
        showInPrimary: true,
        showInFooter: false,
      },
      {
        id: 'nav-about-wushu',
        label: 'About Wushu',
        to: '/about#about-wushu',
        showInPrimary: true,
        showInFooter: false,
      },
    ],
    moreButtonLabel: 'More',
  },
  footer: {
    shortIntro:
      'Dedicated to grassroots martial arts development, certified coaching, and fair play across Keonjhar District.',
    quickLinksTitle: 'Quick Links',
    contactOfficeTitle: 'Contact Office',
    copyrightLine: '© 2026 Keonjhar District Wushu Association. Affiliated to Odisha State Wushu Association.',
  },
  heroBanner: {
    mainHeadline: 'Discipline, Heritage & Martial Excellence',
    shortIntro:
      'Nurturing champions across Keonjhar District through traditional Taolu forms and competitive Sanda sparring. Affiliated with the Odisha State Wushu Association since 2008.',
    backgroundPhoto: 'home/hero-taolu-group.webp',
    backgroundAlt: 'Keonjhar Wushu athletes performing synchronized Taolu forms',
    firstButtonText: 'Explore Events',
    firstButtonDestination: '/events',
    secondButtonText: 'Explore Dojos',
    secondButtonDestination: '/dojos',
  },
  activeAthletesCounter: {
    activeAthletesCount: 480,
    showPlusSignNextToNumber: true,
    label: 'Active Athletes',
  },
  aboutWushu: {
    sectionHeading: 'About Wushu',
    simpleExplanation:
      'Wushu is a modern, globally recognized Chinese martial art and fitness sport. It helps students build balance, flexibility, focus, and self-confidence in a safe, coached environment—no prior experience needed.',
    sidePhoto: 'about/wushu-practice-weapons.webp',
    sidePhotoAlt: 'Traditional Wushu practice weapons and beginner training equipment',
    style1Title: '1. Forms & Movement (Taolu)',
    style1Explanation:
      'Graceful, athletic routines—similar to martial gymnastics—that improve posture, speed, and coordination without physical contact.',
    style2Title: '2. Padded Sparring (Sanda)',
    style2Explanation:
      'Point-based friendly sparring with full protective gear (headguard, gloves, chest pad) that teaches reflexes and self-defense.',
    detailSections: BASELINE_ABOUT_WUSHU_SECTIONS,
  },
  aboutAssociation: {
    establishedTag: 'Est. 2008 · Keonjhar, Odisha',
    sectionHeading: 'About Keonjhar District Wushu',
    associationIntro:
      'Affiliated with the Odisha State Wushu Association, we are the official district body advancing traditional Taolu forms and competitive Sanda sparring across Keonjhar.',
    sidePhoto: 'dojos/kalinga-nagar-central-dojo.webp',
    sidePhotoAlt: 'Athletes practicing synchronized Wushu Taolu stances inside Kalinga Nagar Central Dojo',
    photoCaptionTitle: 'Taolu & Sanda Excellence',
    photoCaption: 'Keonjhar Central Dojo',
    detailSections: BASELINE_ABOUT_ASSOCIATION_SECTIONS,
    affiliatedLinks: BASELINE_AFFILIATED_LINKS,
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
  },
  contactOffice: {
    officeTitle: 'District Headquarters',
    officeAddressLines: ['Keonjhar Indoor Stadium, Mining Road', 'Keonjhar, Odisha 758001'],
    officialEmail: 'contact@keonjharwushu.org',
    officialPhone: '+91 6766 254 810',
    officeHours: 'Mon–Sat · 06:00–10:00 & 16:30–19:30',
    mapPinLabel: 'Mining Road · Keonjhar',
    mapAriaLabel: 'Keonjhar Indoor Stadium location map',
    backgroundPhoto: 'dojos/kalinga-nagar-central-dojo.webp',
    formTitle: 'Send a Message',
    submitButtonText: 'Send Message',
    contactHint: '* Required fields. Phone number is optional.',
  },
  leadershipSection: {
    heading: 'Association Leadership Tree',
    subtitle:
      'Organizational hierarchy guiding Wushu governance, Taolu forms, and Sanda training across Keonjhar District.',
    backgroundPhoto: 'home/keonjhar-forest-backdrop.webp',
    ctaText: 'View Full Committee',
    ctaTo: '/members',
  },
  inquiryTopics: [
    { id: 'topic-dojo-featured', value: 'get-dojo-featured', label: 'Get Your Dojo Featured' },
    { id: 'topic-admission-camp', value: 'admission-camp', label: 'Dojo Admission & Introductory Session' },
    { id: 'topic-championship-camp', value: 'championship-camp', label: 'District Championship & Sanda Camp' },
    { id: 'topic-coaching', value: 'coaching-officiating', label: 'Coaching & Officiating Certification' },
    { id: 'topic-sponsorship', value: 'sponsorship-outreach', label: 'Sponsorship & School Outreach' },
    { id: 'topic-general', value: 'general', label: 'General Inquiry' },
  ],
};

export const BASELINE_TESTIMONIALS = [
  {
    id: 'test-smita-mahanta',
    personDisplayName: 'Smita Mahanta',
    role: 'Parent',
    roleDisplay: 'Athlete Parent',
    testimonial:
      '“Training at Kalinga Nagar Dojo gave my daughter the discipline and confidence to win gold at the State Meet.”',
    displayOrder: 1,
    isVisible: true,
  },
  {
    id: 'test-bikramjit-naik',
    personDisplayName: 'Bikramjit Naik',
    role: 'Athlete',
    roleDisplay: 'National Medalist',
    testimonial:
      '“The Sanda conditioning camps in Barbil prepared me for Senior Nationals with proper protective gear and sparring.”',
    displayOrder: 2,
    isVisible: true,
  },
  {
    id: 'test-lipsa-dehury',
    personDisplayName: 'Lipsa Dehury',
    role: 'Athlete',
    roleDisplay: 'State Sanda Champion',
    testimonial:
      "“Dedicated women's coaching batches in Joda make Wushu welcoming and safe for young girls across the block.”",
    displayOrder: 3,
    isVisible: true,
  },
  {
    id: 'test-rakesh-swain',
    personDisplayName: 'Rakesh Swain',
    role: 'Others',
    roleDisplay: 'School Sports Teacher',
    testimonial:
      '“Free school outreach clinics in Anandapur helped our students discover Taolu forms and build lifelong fitness.”',
    displayOrder: 4,
    isVisible: true,
  },
];

export const BASELINE_FAQS = [
  {
    id: 'faq-age-groups',
    topic: 'Admissions',
    question: 'What age groups can join Wushu training in Keonjhar?',
    answer:
      'Sub-junior athletes can start from age 6, with structured Junior (12–17) and Senior (18+) batches across both Taolu forms and Sanda sparring.',
    openByDefault: true,
    displayOrder: 1,
    isVisible: true,
  },
  {
    id: 'faq-gear',
    topic: 'Training & Gear',
    question: 'Do beginners need to bring their own weapons or sparring gear?',
    answer:
      'No. All affiliated dojos provide shared practice staffs, broadswords, and protective Sanda pads during your introductory month.',
    openByDefault: false,
    displayOrder: 2,
    isVisible: true,
  },
  {
    id: 'faq-selection',
    topic: 'Competitions',
    question: 'How are athletes selected for the Odisha State Championship?',
    answer:
      'Athletes qualify through the annual Keonjhar District Championship and official district Sanda training camps held each spring.',
    openByDefault: false,
    displayOrder: 3,
    isVisible: true,
  },
  {
    id: 'faq-girls-batches',
    topic: 'Safety & Rules',
    question: 'Are there dedicated coaching batches for girls and women?',
    answer:
      "Yes. Every dojo runs morning and evening sessions with certified female coaches and dedicated women's Taolu and Sanda groups.",
    openByDefault: false,
    displayOrder: 4,
    isVisible: true,
  },
  {
    id: 'faq-admission-docs',
    topic: 'Admissions',
    question: 'What documents are needed for dojo admission?',
    answer:
      'Bring two passport photos, an age-proof copy (birth certificate or Aadhaar), and a basic medical fitness note to any affiliated dojo desk.',
    openByDefault: false,
    displayOrder: 5,
    isVisible: true,
  },
  {
    id: 'faq-sports-quotas',
    topic: 'Competitions',
    question: 'Are district medals recognized for school and college sports quotas?',
    answer:
      'Yes. Keonjhar District Wushu Association is affiliated with the Odisha State Wushu Association and Wushu Association of India, making state and national certificates valid for sports quotas.',
    openByDefault: false,
    displayOrder: 6,
    isVisible: true,
  },
  {
    id: 'faq-dojo-affiliation',
    topic: 'Admissions',
    question: 'How can a local school or club affiliate a new Wushu dojo?',
    answer:
      'Select “Get Your Dojo Featured” in the Contact Us dropdown below and share your training hall address, coach credentials, and schedule.',
    openByDefault: false,
    displayOrder: 7,
    isVisible: true,
  },
];
