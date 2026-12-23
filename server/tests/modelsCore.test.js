import assert from 'node:assert/strict';
import test from 'node:test';
import EventItem from '../src/models/EventItem.js';
import FaqItem from '../src/models/FaqItem.js';
import NewsItem from '../src/models/NewsItem.js';
import SiteConfig from '../src/models/SiteConfig.js';
import Testimonial from '../src/models/Testimonial.js';

function createValidSiteConfig() {
  return new SiteConfig({
    branding: {
      associationShortName: 'Keonjhar Wushu',
      associationSubtitle: 'District Association',
      associationFullName: 'Keonjhar District Wushu Association',
    },
    footer: {
      shortIntro: 'Advancing Wushu across Keonjhar.',
      copyrightLine: '© 2026 Keonjhar District Wushu Association.',
    },
    heroBanner: {
      mainHeadline: 'Discipline, Heritage & Martial Excellence',
      shortIntro: 'Training across Keonjhar District.',
      backgroundPhoto: 'home/hero-taolu-group.webp',
      firstButtonText: 'Explore Events',
      firstButtonDestination: '/events',
      secondButtonText: 'Explore Dojos',
      secondButtonDestination: '/dojos',
    },
    activeAthletesCounter: { activeAthletesCount: 480, showPlusSignNextToNumber: true },
    aboutWushu: {
      sectionHeading: 'About Wushu',
      simpleExplanation: 'Modern Chinese martial art.',
      sidePhoto: 'about/wushu-practice-weapons.webp',
      style1Title: 'Taolu',
      style1Explanation: 'Forms.',
      style2Title: 'Sanda',
      style2Explanation: 'Sparring.',
    },
    aboutAssociation: {
      establishedTag: 'Est. 2008',
      sectionHeading: 'About KDWA',
      associationIntro: 'District Wushu body.',
      sidePhoto: 'dojos/kalinga-nagar-central-dojo.webp',
      photoCaptionTitle: 'Taolu & Sanda Excellence',
      photoCaption: 'Keonjhar Central Dojo',
    },
    contactOffice: {
      officeTitle: 'District Headquarters',
      officeAddressLines: ['Keonjhar Indoor Stadium', 'Keonjhar, Odisha 758001'],
      officialEmail: 'contact@keonjharwushu.org',
      officialPhone: '+91 6766 254 810',
      officeHours: 'Mon-Sat 06:00-10:00',
    },
  });
}

test('SiteConfig validates required blocks and rejects empty officeAddressLines', async () => {
  await createValidSiteConfig().validate();

  const bad = createValidSiteConfig();
  bad.contactOffice.officeAddressLines = [];
  await assert.rejects(
    () => bad.validate(),
    (err) => Boolean(err?.errors['contactOffice.officeAddressLines']),
  );
});

test('Testimonial accepts custom roles, requires non-empty role, and defaults isVisible to true', async () => {
  const doc = new Testimonial({
    id: 'test-1',
    personDisplayName: 'Smita Mahanta',
    role: 'Parent',
    testimonial: 'Great coaching.',
  });
  await doc.validate();
  assert.equal(doc.isVisible, true);

  const customRole = new Testimonial({
    id: 'test-custom',
    personDisplayName: 'Test',
    role: 'Volunteer',
    testimonial: 'Great.',
  });
  await customRole.validate();

  const invalid = new Testimonial({
    id: 'test-2',
    personDisplayName: 'Test',
    role: '',
    testimonial: 'Great.',
  });
  await assert.rejects(
    () => invalid.validate(),
    (err) => Boolean(err?.errors.role),
  );
});

test('NewsItem enforces ISO YYYY-MM-DD publishDate and allowed category/whereToShow enums', async () => {
  const valid = new NewsItem({
    id: 'news-1',
    headline: 'Camp Concludes',
    publishDate: '2026-12-04',
    category: 'Training',
    whereToShow: 'Live Update + News Page',
    shortSummary: '140 athletes participated.',
    coverPhoto: 'news/winter-taolu-camp.webp',
  });
  await valid.validate();

  const badDate = new NewsItem({
    id: 'news-2',
    headline: 'Bad Date',
    publishDate: '04-12-2026',
    category: 'Training',
    shortSummary: 'Summary.',
    coverPhoto: 'news/winter-taolu-camp.webp',
  });
  await assert.rejects(
    () => badDate.validate(),
    (err) => Boolean(err?.errors.publishDate),
  );
});

test('EventItem validates ISO dates, 24h HH:MM times, and enums', async () => {
  const valid = new EventItem({
    id: 'ev-1',
    eventTitle: 'District Championship',
    eventType: 'Championship',
    ageCategory: 'Combined',
    startDate: '2026-02-14',
    endDate: '2026-02-16',
    startTime: '08:00',
    endTime: '18:00',
    venueLocation: 'Keonjhar Indoor Stadium',
    shortDescription: 'Annual meet.',
    eventPhoto: 'events/district-championship-arena.webp',
    buttonText: 'View Schedule',
    buttonDestination: '/#contact',
  });
  await valid.validate();

  const badTime = new EventItem({
    id: 'ev-2',
    eventTitle: 'Bad Time',
    eventType: 'Showcase',
    ageCategory: 'Junior',
    startDate: '2026-05-09',
    startTime: '25:99',
    venueLocation: 'Hall',
    shortDescription: 'Desc',
    eventPhoto: 'events/sanda-sparring-camp.webp',
    buttonText: 'Details',
    buttonDestination: '/events',
  });
  await assert.rejects(
    () => badTime.validate(),
    (err) => Boolean(err?.errors.startTime),
  );
});

test('FaqItem accepts custom topics, requires non-empty topic, and defaults isVisible to true', async () => {
  const valid = new FaqItem({
    id: 'faq-1',
    topic: 'Admissions',
    question: 'What age groups can join?',
    answer: 'From age 6.',
    openByDefault: true,
  });
  await valid.validate();
  assert.equal(valid.isVisible, true);

  const customTopic = new FaqItem({
    id: 'faq-custom',
    topic: 'Fees & Scholarships',
    question: 'Q?',
    answer: 'A.',
  });
  await customTopic.validate();

  const invalid = new FaqItem({
    id: 'faq-2',
    topic: '',
    question: 'Q?',
    answer: 'A.',
  });
  await assert.rejects(
    () => invalid.validate(),
    (err) => Boolean(err?.errors.topic),
  );
});
