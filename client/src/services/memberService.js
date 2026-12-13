import { LEADERSHIP_SECTION_CONFIG, MEMBER_ROLES, MEMBERS } from '../data/membersData';

export async function getMemberRoles() {
  return MEMBER_ROLES;
}

export async function getMembers({ roleCategory = 'All Members' } = {}) {
  if (roleCategory === 'All Members') return MEMBERS;
  return MEMBERS.filter((m) => m.roleCategory === roleCategory);
}

export async function getLeadershipHierarchy() {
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
