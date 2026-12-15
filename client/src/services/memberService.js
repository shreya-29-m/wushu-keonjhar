import { LEADERSHIP_SECTION_CONFIG, MEMBERS } from '../data/membersData';
import { fetchWithFallback } from '../lib/api';
import { collectOrderedUnique } from '../utils/filterUtils';

const PREFERRED_MEMBER_ROLES = ['Executive Board', 'Head Coaches', 'Referees & Judges'];

export async function getMemberRoles(options = {}) {
  const members = await getMembers({}, options);
  return ['All Members', ...collectOrderedUnique(members, (m) => m?.roleCategory, PREFERRED_MEMBER_ROLES)];
}

export async function getMembers({ roleCategory = 'All Members' } = {}, options = {}) {
  const qs = roleCategory !== 'All Members' ? `?roleCategory=${encodeURIComponent(roleCategory)}` : '';
  const payload = await fetchWithFallback(
    `/public/members${qs}`,
    () => ({
      items: roleCategory === 'All Members' ? MEMBERS : MEMBERS.filter((m) => m.roleCategory === roleCategory),
    }),
    options,
  );
  return payload?.items || [];
}

function buildLocalHierarchy() {
  const withChildren = new Set(MEMBERS.map((m) => m.reportsTo).filter(Boolean));
  const root = MEMBERS.find((m) => m.reportsTo === null && withChildren.has(m.id)) || null;

  if (!root) {
    return { config: LEADERSHIP_SECTION_CONFIG, root: null, branches: [] };
  }

  const tier2 = MEMBERS.filter((m) => m.reportsTo === root.id);
  const branches = tier2.map((lead) => ({
    lead,
    subNodes: MEMBERS.filter((m) => m.reportsTo === lead.id),
  }));

  return {
    config: LEADERSHIP_SECTION_CONFIG,
    root,
    branches,
  };
}

export async function getLeadershipHierarchy(options = {}) {
  const payload = await fetchWithFallback('/public/members', () => ({ hierarchy: buildLocalHierarchy() }), options);
  if (payload?.hierarchy) {
    const serverConfig =
      payload.hierarchy.config && typeof payload.hierarchy.config === 'object' ? payload.hierarchy.config : {};
    return {
      ...payload.hierarchy,
      config: {
        ...LEADERSHIP_SECTION_CONFIG,
        heading: serverConfig.heading || LEADERSHIP_SECTION_CONFIG.heading,
        subtitle: serverConfig.subtitle ?? LEADERSHIP_SECTION_CONFIG.subtitle,
        backgroundPhoto: serverConfig.backgroundPhoto || LEADERSHIP_SECTION_CONFIG.backgroundPhoto,
        ctaText: serverConfig.ctaText || LEADERSHIP_SECTION_CONFIG.ctaText,
        ctaTo: LEADERSHIP_SECTION_CONFIG.ctaTo,
      },
    };
  }
  return buildLocalHierarchy();
}
