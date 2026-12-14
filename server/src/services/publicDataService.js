import Achievement from '../models/Achievement.js';
import Dojo from '../models/Dojo.js';
import EventItem from '../models/EventItem.js';
import FaqItem from '../models/FaqItem.js';
import GalleryAlbum from '../models/GalleryAlbum.js';
import GalleryMedia from '../models/GalleryMedia.js';
import Member from '../models/Member.js';
import NewsItem from '../models/NewsItem.js';
import SiteConfig from '../models/SiteConfig.js';
import Sponsor from '../models/Sponsor.js';
import Testimonial from '../models/Testimonial.js';

function createDefaultRepos() {
  return {
    getSiteConfig: () => SiteConfig.findOne({ singletonKey: 'default' }).lean(),
    getTestimonials: () => Testimonial.find({ isVisible: true }).sort({ displayOrder: 1 }).lean(),
    getNews: () => NewsItem.find({ isVisible: true }).sort({ publishDate: -1 }).lean(),
    getEvents: () => EventItem.find({ isVisible: true }).sort({ startDate: 1 }).lean(),
    getDojos: () => Dojo.find({ isVisible: true }).lean(),
    getAlbums: () => GalleryAlbum.find({ isVisible: true }).lean(),
    getMedia: () => GalleryMedia.find({ isVisible: true }).lean(),
    getAchievements: () => Achievement.find({ isVisible: true }).lean(),
    getMembers: () => Member.find({ isVisible: true }).lean(),
    getSponsors: () => Sponsor.find({ isVisible: true }).lean(),
    getFaqs: () => FaqItem.find({ isVisible: true }).sort({ displayOrder: 1 }).lean(),
  };
}

function buildHierarchy(members) {
  const withChildren = new Set(members.map((m) => m.reportsTo).filter(Boolean));
  const root = members.find((m) => m.reportsTo === null && withChildren.has(m.id)) || null;
  if (!root) return { root: null, branches: [] };

  const tier2 = members.filter((m) => m.reportsTo === root.id);
  const branches = tier2.map((lead) => ({
    lead,
    subNodes: members.filter((m) => m.reportsTo === lead.id),
  }));
  return { root, branches };
}

function deriveMedalSummary(achievements) {
  const tiers = [
    { id: 'ms-intl', level: 'International', label: 'International Podiums' },
    { id: 'ms-natl', level: 'National', label: 'National Medals' },
    { id: 'ms-state', level: 'State', label: 'State Titles' },
  ];
  return tiers.map(({ id, level, label }) => ({
    id,
    label,
    count: achievements.filter((a) => a.competitionLevel === level).length,
  }));
}

function enrichAlbums(albums, media) {
  return albums.map((album) => {
    const items = media.filter((m) => m.albumId === album.id);
    const photosCount = items.filter((m) => m.mediaType === 'photo').length;
    const videosCount = items.filter((m) => m.mediaType === 'video').length;
    return {
      ...album,
      items,
      photosCount,
      videosCount,
      counts: `${photosCount} Photos · ${videosCount} ${videosCount === 1 ? 'Video' : 'Videos'}`,
    };
  });
}

function deriveAnnouncements(newsItems) {
  return newsItems
    .filter((item) => item.whereToShow === 'Live Update + News Page' || item.whereToShow === 'Live Update Only')
    .map((item) => ({
      id: `ann-${item.id}`,
      startDate: item.publishDate,
      endDate: item.publishDate,
      text: item.headline,
      href: '/#news',
    }));
}

export function createPublicDataService(customRepos = {}) {
  const repos = { ...createDefaultRepos(), ...customRepos };

  return {
    async getHomeData() {
      const [config, testimonials, news, events, dojos, media, achievements, members, sponsors, faqs] =
        await Promise.all([
          repos.getSiteConfig(),
          repos.getTestimonials(),
          repos.getNews(),
          repos.getEvents(),
          repos.getDojos(),
          repos.getMedia(),
          repos.getAchievements(),
          repos.getMembers(),
          repos.getSponsors(),
          repos.getFaqs(),
        ]);

      const countsConfig = config?.platformSettings?.homeCardCounts || {};
      const totalCoaches = members.filter((m) => m.isCertifiedCoach).length;
      const totalDojos = dojos.length;
      const medalSummary = deriveMedalSummary(achievements);
      const totalMedals = achievements.length;

      const athletesCounter = config?.activeAthletesCounter || {
        activeAthletesCount: 0,
        showPlusSignNextToNumber: false,
        label: 'Active Athletes',
      };

      const stats = [
        {
          id: 'athletes',
          value: athletesCounter.activeAthletesCount,
          display: `${athletesCounter.activeAthletesCount}${athletesCounter.showPlusSignNextToNumber ? '+' : ''}`,
          label: athletesCounter.label || 'Active Athletes',
        },
        { id: 'coaches', value: totalCoaches, display: String(totalCoaches), label: 'Certified Coaches' },
        { id: 'dojos', value: totalDojos, display: String(totalDojos), label: 'Affiliated Dojos' },
        { id: 'medals', value: totalMedals, display: String(totalMedals), label: 'State & Natl. Medals' },
      ].filter((s) => s.value > 0);

      const stripConfig = config?.platformSettings?.sponsorsStripVisibility || {
        showSupportedBySponsorsStrip: true,
        heading: 'Supported By:',
      };

      return {
        siteConfig: config,
        counts: { totalCoaches, totalDojos, totalMedals, medalCounts: medalSummary },
        stats,
        testimonials,
        announcements: deriveAnnouncements(news),
        latestNews: news.filter((n) => n.whereToShow !== 'Live Update Only').slice(0, countsConfig.latestNews || 4),
        upcomingEvents: events.slice(0, countsConfig.upcomingEvents || 4),
        videoHighlights: media
          .filter((m) => m.mediaType === 'video')
          .slice(0, countsConfig.videoHighlights || 3)
          .map((v) => ({
            ...v,
            image: v.image || v.mediaUrl || '',
            alt: v.alt || v.title || '',
            shortTitle: v.shortTitle || v.title || '',
          })),
        medalists: achievements,
        leadership: {
          config: config?.leadershipSection || {},
          ...buildHierarchy(members),
        },
        sponsors: {
          visible: Boolean(stripConfig.showSupportedBySponsorsStrip && sponsors.length > 0),
          heading: stripConfig.heading || 'Supported By:',
          sponsors,
        },
        faqsPreview: faqs.slice(0, countsConfig.faqsPreview || 7),
      };
    },

    async getNews({ category = 'all', month = 'all', query = '' } = {}) {
      const items = await repos.getNews();
      const q = String(query).trim().toLowerCase();
      return items
        .filter((item) => item.whereToShow !== 'Live Update Only')
        .filter((item) => {
          const okCat = category === 'all' || item.category.toLowerCase() === String(category).toLowerCase();
          const okMonth = month === 'all' || item.publishDate.startsWith(String(month));
          const okQ =
            !q ||
            item.headline.toLowerCase().includes(q) ||
            item.shortSummary.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q) ||
            item.publishDate.includes(q);
          return okCat && okMonth && okQ;
        });
    },

    async getEvents({ eventType = 'all', ageCategory = 'all', query = '' } = {}) {
      const events = await repos.getEvents();
      const q = String(query).trim().toLowerCase();
      return events.filter((ev) => {
        const okType = eventType === 'all' || ev.eventType === eventType;
        const okAge = ageCategory === 'all' || ev.ageCategory === ageCategory;
        const okQ =
          !q ||
          ev.eventTitle.toLowerCase().includes(q) ||
          ev.shortDescription.toLowerCase().includes(q) ||
          ev.venueLocation.toLowerCase().includes(q);
        return okType && okAge && okQ;
      });
    },

    async getDojos({ onlyDojosPage = false } = {}) {
      const dojos = await repos.getDojos();
      return onlyDojosPage ? dojos.filter((d) => d.showOnDojosPage) : dojos;
    },

    async getGallery({ albumId = 'all', mediaType = 'all' } = {}) {
      const [rawAlbums, rawMedia] = await Promise.all([repos.getAlbums(), repos.getMedia()]);
      const albums = enrichAlbums(rawAlbums, rawMedia);
      const media = albums
        .flatMap((album) =>
          album.items.map((item, idx) => ({
            ...item,
            albumId: album.id,
            albumTitle: album.albumName,
            itemIndex: idx,
          })),
        )
        .filter((card) => {
          const okAlbum = albumId === 'all' || card.albumId === albumId;
          const okMedia = mediaType === 'all' || card.mediaType === mediaType;
          return okAlbum && okMedia;
        });
      return { albums, media };
    },

    async getAchievements({ tier = 'all', ageCategory = 'all' } = {}) {
      const all = await repos.getAchievements();
      const items = all.filter((item) => {
        const okTier = tier === 'all' || item.competitionLevel === tier;
        const okAge = ageCategory === 'all' || item.ageCategory === ageCategory;
        return okTier && okAge;
      });
      return { items, summary: deriveMedalSummary(all) };
    },

    async getMembers({ roleCategory = 'All Members' } = {}) {
      const all = await repos.getMembers();
      const items = roleCategory === 'All Members' ? all : all.filter((m) => m.roleCategory === roleCategory);
      return { items, hierarchy: buildHierarchy(all) };
    },

    async getFaqs({ topic = 'All Topics', query = '' } = {}) {
      const faqs = await repos.getFaqs();
      const q = String(query).trim().toLowerCase();
      return faqs.filter((item) => {
        const okTopic = topic === 'All Topics' || item.topic === topic;
        const okQ = !q || item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q);
        return okTopic && okQ;
      });
    },

    async getSponsors() {
      const [config, sponsors] = await Promise.all([repos.getSiteConfig(), repos.getSponsors()]);
      const stripConfig = config?.platformSettings?.sponsorsStripVisibility || {
        showSupportedBySponsorsStrip: true,
        heading: 'Supported By:',
      };
      return {
        visible: Boolean(stripConfig.showSupportedBySponsorsStrip && sponsors.length > 0),
        heading: stripConfig.heading || 'Supported By:',
        sponsors,
      };
    },
  };
}
