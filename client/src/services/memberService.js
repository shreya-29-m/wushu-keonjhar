import { LEADERSHIP_SECTION_CONFIG, MEMBER_ROLES, MEMBERS } from '../data/membersData';
import { fetchWithFallback } from '../lib/api';

export async function getMemberRoles() {
  return MEMBER_ROLES;
}

export async function getMembers({ roleCategory = 'All Members' } = {}) {
  const qs = roleCategory !== 'All Members' ? `?roleCategory=${encodeURIComponent(roleCategory)}` : '';
  const payload = await fetchWithFallback(`/public/members${qs}`, () => ({
    items: roleCategory === 'All Members' ? MEMBERS : MEMBERS.filter((m) => m.roleCategory === roleCategory),
  }));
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

export async function getLeadershipHierarchy() {
  const payload = await fetchWithFallback('/public/members', () => ({ hierarchy: buildLocalHierarchy() }));
  if (payload?.hierarchy) {
    return {
      config: LEADERSHIP_SECTION_CONFIG,
      ...payload.hierarchy,
    };
  }
  return buildLocalHierarchy();
}
