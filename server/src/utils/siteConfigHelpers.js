import {
  BASELINE_ABOUT_ASSOCIATION_SECTIONS,
  BASELINE_ABOUT_WUSHU_SECTIONS,
  BASELINE_AFFILIATED_LINKS,
} from '../seed/baselineAboutData.js';
import { BASELINE_SITE_CONFIG } from '../seed/baselineConfigData.js';
import { isValidHttpUrl } from '../models/validators.js';

function createValidationError(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}

export function applyMissingSiteConfigDefaults(config) {
  if (!config || typeof config !== 'object') return config;

  const aboutWushu = config.aboutWushu
    ? {
        ...config.aboutWushu,
        detailSections:
          config.aboutWushu.detailSections === undefined
            ? BASELINE_ABOUT_WUSHU_SECTIONS
            : config.aboutWushu.detailSections,
      }
    : undefined;

  const aboutAssociation = config.aboutAssociation
    ? {
        ...config.aboutAssociation,
        detailSections:
          config.aboutAssociation.detailSections === undefined
            ? BASELINE_ABOUT_ASSOCIATION_SECTIONS
            : config.aboutAssociation.detailSections,
        affiliatedLinks:
          config.aboutAssociation.affiliatedLinks === undefined
            ? BASELINE_AFFILIATED_LINKS
            : config.aboutAssociation.affiliatedLinks,
      }
    : undefined;

  const navbar = config.navbar
    ? {
        ...config.navbar,
        aboutDropdownLinks:
          config.navbar.aboutDropdownLinks === undefined
            ? BASELINE_SITE_CONFIG.navbar.aboutDropdownLinks
            : config.navbar.aboutDropdownLinks,
        moreButtonLabel:
          config.navbar.moreButtonLabel === undefined
            ? BASELINE_SITE_CONFIG.navbar.moreButtonLabel
            : config.navbar.moreButtonLabel,
      }
    : undefined;

  const {
    baselineSeedState: _seedState,
    baselineSeedOwner: _seedOwner,
    baselineSeedLeaseUntil: _seedLease,
    baselineSeededAt: _seedAt,
    ...publicConfig
  } = config;

  return {
    ...publicConfig,
    ...(navbar !== undefined ? { navbar } : {}),
    ...(aboutWushu !== undefined ? { aboutWushu } : {}),
    ...(aboutAssociation !== undefined ? { aboutAssociation } : {}),
    ...(config.leadershipSection === undefined ? { leadershipSection: BASELINE_SITE_CONFIG.leadershipSection } : {}),
    ...(config.inquiryTopics === undefined ? { inquiryTopics: BASELINE_SITE_CONFIG.inquiryTopics } : {}),
  };
}

export function sanitizeDetailSections(rawSections, prefix = 'about-block') {
  if (!Array.isArray(rawSections)) {
    throw createValidationError('detailSections must be an array.');
  }
  const seenIds = new Set();
  return rawSections.map((item, idx) => {
    const title = String(item?.title || '').trim();
    if (!title) {
      throw createValidationError(`Content block #${idx + 1} requires a title.`);
    }
    const subtitle = String(item?.subtitle || '').trim();
    const rawId = String(item?.id || '').trim() || `${prefix}-${idx + 1}`;
    let id = rawId;
    while (seenIds.has(id)) {
      id = `${rawId}-${seenIds.size + 1}`;
    }
    seenIds.add(id);

    const body = Array.isArray(item?.body) ? item.body.map((p) => String(p || '').trim()).filter(Boolean) : [];
    const points = Array.isArray(item?.points) ? item.points.map((pt) => String(pt || '').trim()).filter(Boolean) : [];

    return { id, subtitle, title, body, points };
  });
}

export function sanitizeAffiliatedLinks(rawLinks) {
  if (!Array.isArray(rawLinks)) {
    throw createValidationError('affiliatedLinks must be an array.');
  }
  const seenIds = new Set();
  return rawLinks.map((item, idx) => {
    const name = String(item?.name || '').trim();
    if (!name) {
      throw createValidationError(`Affiliated link #${idx + 1} requires an organization name.`);
    }
    const url = String(item?.url || '').trim();
    if (!isValidHttpUrl(url)) {
      throw createValidationError(`Affiliated link "${name}" requires a valid https:// or http:// URL.`);
    }
    const role = String(item?.role || '').trim();
    const rawId = String(item?.id || '').trim() || `aff-${idx + 1}`;
    let id = rawId;
    while (seenIds.has(id)) {
      id = `${rawId}-${seenIds.size + 1}`;
    }
    seenIds.add(id);

    return { id, name, role, url };
  });
}

const PROTECTED_DOJO_TOPIC_VALUE = 'get-dojo-featured';

export function sanitizeInquiryTopics(rawTopics) {
  const list = Array.isArray(rawTopics) ? rawTopics : rawTopics?.topics;
  if (!Array.isArray(list) || list.length === 0) {
    throw createValidationError('At least one enquiry topic is required.');
  }

  const seenIds = new Set();
  const seenValues = new Set();
  const cleaned = list.map((item, idx) => {
    const label = String(item?.label || '').trim();
    if (!label) {
      throw createValidationError(`Enquiry topic #${idx + 1} requires a display label.`);
    }
    const rawValue = String(item?.value || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!rawValue) {
      throw createValidationError(`Enquiry topic "${label}" requires a valid value slug.`);
    }
    if (seenValues.has(rawValue)) {
      throw createValidationError(`Duplicate enquiry topic value "${rawValue}".`);
    }
    seenValues.add(rawValue);

    const baseId = String(item?.id || '').trim() || `topic-${rawValue}`;
    let id = baseId;
    while (seenIds.has(id)) {
      id = `${baseId}-${seenIds.size + 1}`;
    }
    seenIds.add(id);

    return { id, value: rawValue, label };
  });

  if (!seenValues.has(PROTECTED_DOJO_TOPIC_VALUE)) {
    throw createValidationError(`The protected "${PROTECTED_DOJO_TOPIC_VALUE}" topic cannot be removed.`);
  }

  return cleaned;
}

function mergeNavLabels(incomingLinks, baseLinks) {
  if (!Array.isArray(baseLinks)) return [];
  const list = Array.isArray(incomingLinks) ? incomingLinks : [];
  return baseLinks.map((baseLink, idx) => {
    const incoming = list.find((item) => item?.id === baseLink.id) || list[idx];
    const nextLabel = String(incoming?.label || '').trim();
    if (!nextLabel) {
      throw createValidationError(`Menu link "${baseLink.label}" requires a non-empty label.`);
    }
    if (nextLabel.length > 40) {
      throw createValidationError(`Menu link "${nextLabel}" must be 40 characters or fewer.`);
    }
    return {
      ...baseLink,
      label: nextLabel,
    };
  });
}

export function sanitizeNavbarUpdate(rawPayload = {}, existingNavbar = {}) {
  const basePrimary = existingNavbar?.primaryLinks?.length
    ? existingNavbar.primaryLinks
    : BASELINE_SITE_CONFIG.navbar.primaryLinks;
  const baseMore = existingNavbar?.moreLinks?.length ? existingNavbar.moreLinks : BASELINE_SITE_CONFIG.navbar.moreLinks;
  const baseAboutDropdown = existingNavbar?.aboutDropdownLinks?.length
    ? existingNavbar.aboutDropdownLinks
    : BASELINE_SITE_CONFIG.navbar.aboutDropdownLinks;

  const moreButtonLabel =
    rawPayload.moreButtonLabel !== undefined
      ? String(rawPayload.moreButtonLabel || '').trim()
      : String(existingNavbar?.moreButtonLabel || BASELINE_SITE_CONFIG.navbar.moreButtonLabel).trim();

  if (!moreButtonLabel || moreButtonLabel.length > 30) {
    throw createValidationError('More button label must be 1–30 characters.');
  }

  return {
    primaryLinks:
      rawPayload.primaryLinks !== undefined ? mergeNavLabels(rawPayload.primaryLinks, basePrimary) : basePrimary,
    moreLinks: rawPayload.moreLinks !== undefined ? mergeNavLabels(rawPayload.moreLinks, baseMore) : baseMore,
    aboutDropdownLinks:
      rawPayload.aboutDropdownLinks !== undefined
        ? mergeNavLabels(rawPayload.aboutDropdownLinks, baseAboutDropdown)
        : baseAboutDropdown,
    moreButtonLabel,
  };
}
