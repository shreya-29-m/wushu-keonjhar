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
import { normalizeAlbumIds } from '../utils/galleryHelpers.js';
import { applyMissingSiteConfigDefaults } from '../utils/siteConfigHelpers.js';

function createDefaultRepos() {
  return {
    getSiteConfig: () => SiteConfig.findOne({ singletonKey: 'default' }).lean(),
    getTestimonials: () => Testimonial.find({ isVisible: true }).sort({ displayOrder: 1, createdAt: 1 }).lean(),
    getNews: () => NewsItem.find({ isVisible: true }).sort({ publishDate: -1 }).lean(),
    getEvents: () => EventItem.find({ isVisible: true }).sort({ startDate: 1 }).lean(),
    getDojos: () => Dojo.find({ isVisible: true }).sort({ displayOrder: 1, dojoName: 1 }).lean(),
    getAlbums: () => GalleryAlbum.find({ isVisible: true }).sort({ createdAt: 1, albumName: 1 }).lean(),
    getMedia: () => GalleryMedia.find({ isVisible: true }).sort({ captureDate: -1 }).lean(),
    getAchievements: () => Achievement.find({ isVisible: true }).sort({ createdAt: -1 }).lean(),
    getMembers: () => Member.find({ isVisible: true }).sort({ roleCategory: 1, fullName: 1 }).lean(),
    getAllMembers: () => Member.find({}).sort({ roleCategory: 1, fullName: 1 }).lean(),
    getSponsors: () => Sponsor.find({ isVisible: true }).sort({ createdAt: 1, organizationName: 1 }).lean(),
    getFaqs: () => FaqItem.find({ isVisible: true }).sort({ openByDefault: -1, displayOrder: 1 }).lean(),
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
    const items = media
      .filter((m) => normalizeAlbumIds(m.albumIds, m.albumId).includes(album.id))
      .map((m) => ({
        ...m,
        albumIds: normalizeAlbumIds(m.albumIds, m.albumId),
        albumId: m.albumId || album.id,
      }));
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
  return [...newsItems]
    .filter((item) => item.whereToShow === 'Live Update + News Page' || item.whereToShow === 'Live Update Only')
    .sort((a, b) => String(b.publishDate || '').localeCompare(String(a.publishDate || '')))
    .slice(0, 5)
    .map((item) => ({
      id: `ann-${item.id}`,
      newsId: item.id,
      startDate: item.publishDate,
      endDate: item.publishDate,
      text: item.headline,
      href: `/news?article=${encodeURIComponent(item.id)}`,
    }));
}

const TIER_SORT_ORDER = { International: 0, National: 1, State: 2 };

function normalizeAchievement(item) {
  return {
    ...item,
    medalLine: item.medalLine?.trim() || `${item.medalWon} Medal · ${item.eventChampionshipName}`,
    athleteAlt: item.athleteAlt?.trim() || item.athleteName,
  };
}

function sortAchievementsByTier(list) {
  return [...list]
    .sort((a, b) => {
      const rankA = TIER_SORT_ORDER[a.competitionLevel] ?? 9;
      const rankB = TIER_SORT_ORDER[b.competitionLevel] ?? 9;
      if (rankA !== rankB) return rankA - rankB;
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    })
    .map(normalizeAchievement);
}

export function createPublicDataService(customRepos = {}) {
  const repos = { ...createDefaultRepos(), ...customRepos };

  return {
    async getHomeData() {
      const [config, rawTestimonials, news, events, dojos, rawAlbums, media, achievements, members, sponsors, faqs] =
        await Promise.all([
          repos.getSiteConfig(),
          repos.getTestimonials(),
          repos.getNews(),
          repos.getEvents(),
          repos.getDojos(),
          repos.getAlbums(),
          repos.getMedia(),
          repos.getAchievements(),
          repos.getMembers(),
          repos.getSponsors(),
          repos.getFaqs(),
        ]);

      const testimonials = [...rawTestimonials]
        .sort((a, b) => (a.displayOrder ?? 1) - (b.displayOrder ?? 1))
        .map((t) => ({
          ...t,
          roleDisplay: t.roleDisplay?.trim() || t.role,
        }));
      const enrichedAlbums = enrichAlbums(rawAlbums, media);
      const visibleAlbumIds = new Set(enrichedAlbums.map((a) => a.id));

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

      const todayIso = new Date().toISOString().slice(0, 10);
      const activeOrFutureEvents = events.filter((e) => (e.endDate || e.startDate || '') >= todayIso);

      const normalizedConfig = applyMissingSiteConfigDefaults(config);

      return {
        siteConfig: normalizedConfig,
        counts: { totalCoaches, totalDojos, totalMedals, medalCounts: medalSummary },
        stats,
        testimonials,
        announcements: deriveAnnouncements(news),
        latestNews: news.filter((n) => n.whereToShow !== 'Live Update Only').slice(0, countsConfig.latestNews || 4),
        upcomingEvents: activeOrFutureEvents.slice(0, countsConfig.upcomingEvents || 4),
        galleryPreviewAlbums: enrichedAlbums.slice(0, 2).map((album) => ({
          id: album.id,
          albumName: album.albumName,
          albumCoverPhoto: album.albumCoverPhoto,
          albumCoverAlt: album.albumCoverAlt || album.albumName,
          counts: album.counts,
          photosCount: album.photosCount,
          videosCount: album.videosCount,
        })),
        videoHighlights: media
          .filter(
            (m) =>
              m.mediaType === 'video' && normalizeAlbumIds(m.albumIds, m.albumId).some((id) => visibleAlbumIds.has(id)),
          )
          .slice(0, countsConfig.videoHighlights || 3)
          .map((v) => ({
            ...v,
            videoSource: v.videoSource || (v.videoCloudinaryPublicId ? 'cloudinary' : v.videoUrl ? 'youtube' : ''),
            image: v.customThumbnailUrl || v.thumbnailUrl || v.image || v.mediaUrl || '',
            alt: v.altText || v.alt || v.title || '',
            shortTitle: v.shortTitle || v.title || '',
            category: v.category || '',
            duration: v.duration || '',
            meta: v.meta || v.shortCaption || [v.category, v.duration].filter(Boolean).join(' · '),
            desc: v.desc || v.shortCaption || '',
          })),
        medalists: sortAchievementsByTier(achievements),
        leadership: {
          config: normalizedConfig?.leadershipSection || {},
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
      const [rawDojos, membersList] = await Promise.all([
        repos.getDojos(),
        customRepos.getAllMembers
          ? repos.getAllMembers()
          : customRepos.getMembers
            ? repos.getMembers()
            : repos.getAllMembers(),
      ]);
      const memberById = new Map(membersList.map((m) => [m.id, m]));
      const dojos = rawDojos.map((d) => {
        const { internalCoachNote: _internalCoachNote, ...publicFields } = d;
        const matchedMember = d.headCoachId ? memberById.get(d.headCoachId) : null;
        return {
          ...publicFields,
          headCoachName: matchedMember?.fullName || '',
          dojoAlt: d.dojoAlt?.trim() || d.fullName || d.dojoName,
          summarySchedule:
            d.summarySchedule?.trim() || (Array.isArray(d.trainingStyles) ? d.trainingStyles.join(' & ') : ''),
          pinLabel: d.pinLabel?.trim() || d.townArea || d.dojoName,
          mapPinPos: {
            left: d.mapPinPos?.left || '50%',
            top: d.mapPinPos?.top || '50%',
          },
          showOnDojosPage: d.showOnDojosPage !== false,
        };
      });
      return onlyDojosPage ? dojos.filter((d) => d.showOnDojosPage) : dojos;
    },

    async getGallery({ albumId = 'all', mediaType = 'all' } = {}) {
      const [rawAlbums, rawMedia] = await Promise.all([repos.getAlbums(), repos.getMedia()]);
      const albums = enrichAlbums(rawAlbums, rawMedia);
      const flattened = albums.flatMap((album) =>
        album.items.map((item, idx) => ({
          ...item,
          albumId: album.id,
          albumTitle: album.albumName,
          itemIndex: idx,
        })),
      );

      let media;
      if (albumId !== 'all') {
        media = flattened.filter((card) => {
          const okAlbum = card.albumId === albumId;
          const okMedia = mediaType === 'all' || card.mediaType === mediaType;
          return okAlbum && okMedia;
        });
      } else {
        const deduped = new Map();
        for (const card of flattened) {
          if (mediaType !== 'all' && card.mediaType !== mediaType) continue;
          const existing = deduped.get(card.id);
          if (!existing) {
            deduped.set(card.id, { ...card });
          } else if (!existing.albumTitle.includes(card.albumTitle)) {
            existing.albumTitle = `${existing.albumTitle} · ${card.albumTitle}`;
          }
        }
        media = Array.from(deduped.values());
      }
      return { albums, media };
    },

    async getAchievements({ tier = 'all', ageCategory = 'all' } = {}) {
      const all = sortAchievementsByTier(await repos.getAchievements());
      const items = all.filter((item) => {
        const okTier = tier === 'all' || item.competitionLevel === tier;
        const okAge = ageCategory === 'all' || item.ageCategory === ageCategory;
        return okTier && okAge;
      });
      return { items, summary: deriveMedalSummary(all) };
    },

    async getMembers({ roleCategory = 'All Members' } = {}) {
      const [all, rawConfig] = await Promise.all([repos.getMembers(), repos.getSiteConfig()]);
      const config = applyMissingSiteConfigDefaults(rawConfig);
      const items = roleCategory === 'All Members' ? all : all.filter((m) => m.roleCategory === roleCategory);
      return {
        items,
        hierarchy: {
          config: config?.leadershipSection || {},
          ...buildHierarchy(all),
        },
      };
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
