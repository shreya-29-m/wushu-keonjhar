import assert from 'node:assert/strict';
import test from 'node:test';
import mongoose from 'mongoose';
import Achievement from '../src/models/Achievement.js';
import Dojo from '../src/models/Dojo.js';
import GalleryAlbum from '../src/models/GalleryAlbum.js';
import GalleryMedia from '../src/models/GalleryMedia.js';
import Member from '../src/models/Member.js';
import NewsItem from '../src/models/NewsItem.js';
import Sponsor from '../src/models/Sponsor.js';

test('Dojo validates townArea, trainingStyles, 24h times, and allows incomplete hidden drafts without headCoachName', async () => {
  const valid = new Dojo({
    id: 'dojo-kalinga-nagar',
    key: 'keonjhar',
    dojoName: 'Kalinga Nagar Dojo',
    fullName: 'Kalinga Nagar Central Dojo',
    townArea: 'Keonjhar Town',
    headCoach: new mongoose.Types.ObjectId(),
    headCoachId: 'member-debashis-mohanty',
    trainingStyles: ['Taolu', 'Weapons'],
    morningStartTime: '06:00',
    morningEndTime: '08:00',
    dojoPhoto: 'dojos/kalinga-nagar-central-dojo.webp',
    fullAddress: 'Keonjhar Indoor Stadium, Mining Road',
    shortMapLabel: 'Mining Road',
  });
  await valid.validate();
  assert.equal(valid.toObject().headCoachName, undefined);

  const hiddenDraft = new Dojo({
    id: 'dojo-draft-1',
    key: 'draft-1',
    dojoName: 'Draft Dojo',
    fullName: 'Draft Dojo',
    townArea: 'Champua',
    fullAddress: 'Main Road, Champua',
    isVisible: false,
  });
  await hiddenDraft.validate();

  const noStyles = new Dojo({
    id: 'dojo-bad',
    key: 'bad',
    dojoName: 'Bad Dojo',
    fullName: 'Bad Dojo Full',
    townArea: 'Keonjhar Town',
    headCoachId: 'member-1',
    trainingStyles: [],
    dojoPhoto: 'dojos/barbil-sports-complex.webp',
    fullAddress: 'Address',
    shortMapLabel: 'Pin',
  });
  await assert.rejects(
    () => noStyles.validate(),
    (err) => Boolean(err?.errors.trainingStyles),
  );
});

test('GalleryAlbum and GalleryMedia validate media types and ISO captureDate', async () => {
  const album = new GalleryAlbum({
    id: 'championships',
    albumName: 'District Championships',
    albumCoverPhoto: 'events/district-championship-arena.webp',
  });
  await album.validate();

  const media = new GalleryMedia({
    id: 'gal-1',
    album: album._id,
    albumId: 'championships',
    mediaType: 'video',
    title: 'Changquan Gold Routine',
    captureDate: '2026-02-15',
    mediaUrl: 'gallery/changquan-taolu-routine.webp',
    videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
  });
  await media.validate();

  const invalidVideoUrl = new GalleryMedia({
    id: 'gal-evil',
    albumId: 'championships',
    mediaType: 'video',
    title: 'Bad Embed',
    captureDate: '2026-02-15',
    mediaUrl: 'gallery/changquan-taolu-routine.webp',
    videoUrl: 'https://evil.example.com/embed/123',
  });
  await assert.rejects(
    () => invalidVideoUrl.validate(),
    (err) => Boolean(err?.errors.videoUrl),
  );

  const invalidType = new GalleryMedia({
    id: 'gal-2',
    albumId: 'championships',
    mediaType: 'audio',
    title: 'Invalid',
    captureDate: '2026-02-15',
    mediaUrl: 'gallery/changquan-taolu-routine.webp',
  });
  await assert.rejects(
    () => invalidType.validate(),
    (err) => Boolean(err?.errors.mediaType),
  );
});

test('Achievement validates required fields and accepts custom categories', async () => {
  const valid = new Achievement({
    id: 'ach-1',
    athleteName: 'Subhashree Mahanta',
    ageCategory: 'Senior',
    competitionLevel: 'International',
    medalWon: 'Gold',
    eventChampionshipName: 'South Asian Wushu',
    achievementSummary: 'Gold medalist.',
    athletePhoto: 'achievements/medalist-female-taolu.webp',
  });
  await valid.validate();

  const customMedal = new Achievement({
    id: 'ach-2',
    athleteName: 'Athlete',
    ageCategory: 'Masters',
    competitionLevel: 'District',
    medalWon: 'Participation',
    eventChampionshipName: 'Meet',
    achievementSummary: 'Summary',
    athletePhoto: 'achievements/medalist-male-sanda.webp',
  });
  await customMedal.validate();

  const missingMedal = new Achievement({
    id: 'ach-3',
    athleteName: 'Athlete',
    ageCategory: 'Junior',
    competitionLevel: 'State',
    medalWon: '',
    eventChampionshipName: 'Meet',
    achievementSummary: 'Summary',
    athletePhoto: 'achievements/medalist-male-sanda.webp',
  });
  await assert.rejects(
    () => missingMedal.validate(),
    (err) => Boolean(err?.errors.medalWon),
  );
});

test('Member validates roleCategory and optional reportsTo / assignedDojo links', async () => {
  const valid = new Member({
    id: 'member-debashis-mohanty',
    fullName: 'Debashis Mohanty',
    roleCategory: 'Executive Board',
    officialTitle: 'General Secretary',
    reportsTo: null,
    assignedDojo: 'dojo-kalinga-nagar',
    shortBio: 'District Head',
    profilePhoto: 'achievements/medalist-male-sanda.webp',
    isCertifiedCoach: true,
  });
  await valid.validate();

  const customRole = new Member({
    id: 'member-custom',
    fullName: 'Test Member',
    roleCategory: 'Medical Team',
    officialTitle: 'Physiotherapist',
    shortBio: 'Bio',
    profilePhoto: 'achievements/medalist-male-sanda.webp',
  });
  await customRole.validate();

  const missingRole = new Member({
    id: 'member-bad',
    fullName: 'Test Member',
    roleCategory: '',
    officialTitle: 'Title',
    shortBio: 'Bio',
    profilePhoto: 'achievements/medalist-male-sanda.webp',
  });
  await assert.rejects(
    () => missingRole.validate(),
    (err) => Boolean(err?.errors.roleCategory),
  );
});

test('Sponsor validates required fields and uses isVisible without showOnWebsite', async () => {
  const valid = new Sponsor({
    id: 'sponsor-oswa',
    organizationName: 'Odisha State Wushu',
    organizationLogo: '/images/sponsors/oswa.svg',
  });
  await valid.validate();
  assert.equal(valid.isVisible, true);
});

test('NewsItem allows empty coverPhoto and optional fullContent', async () => {
  const withoutImage = new NewsItem({
    id: 'news-text-only-2026',
    headline: 'District Trial Schedule Update',
    publishDate: '2026-12-15',
    category: 'General',
    whereToShow: 'News Page Only',
    shortSummary: 'Athletes reporting for trials must carry district ID cards.',
    fullContent: 'Detailed schedule posted for sub-junior, junior, and senior categories.',
    coverPhoto: '',
  });
  await withoutImage.validate();
  assert.equal(withoutImage.coverPhoto, '');

  for (const validDest of ['', '/dojos', '/#contact', '/events?event=ev-1', 'https://www.iwuf.org/']) {
    const okNews = new NewsItem({
      id: 'news-dest-ok',
      headline: 'Valid Link Bulletin',
      publishDate: '2026-12-15',
      category: 'General',
      whereToShow: 'News Page Only',
      shortSummary: 'Summary.',
      actionButtonDestination: validDest,
    });
    await okNews.validate();
  }

  for (const badDest of ['javascript:alert(1)', 'data:text/html,hi', '//evil.com', '/admin', 'ftp://files.org']) {
    const badNews = new NewsItem({
      id: 'news-dest-bad',
      headline: 'Unsafe Link Bulletin',
      publishDate: '2026-12-15',
      category: 'General',
      whereToShow: 'News Page Only',
      shortSummary: 'Summary.',
      actionButtonDestination: badDest,
    });
    await assert.rejects(
      () => badNews.validate(),
      (err) => Boolean(err?.errors.actionButtonDestination),
    );
  }
});
