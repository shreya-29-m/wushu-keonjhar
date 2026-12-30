const EMPTY_LIMIT = { maxLength: undefined, min: undefined, max: undefined };

const SITE_CONFIG_NESTED_MAP = {
  aboutAssociation: {
    purposeBody: ['pvmItem', 'body'],
    visionBody: ['pvmItem', 'body'],
    missionBody: ['pvmItem', 'body'],
  },
  inquiryTopics: {
    label: ['inquiryTopics', 'label'],
  },
};

function normalizeLimitEntry(entry) {
  if (typeof entry === 'number' && Number.isFinite(entry) && entry > 0) {
    return { maxLength: entry, min: undefined, max: undefined };
  }
  if (entry && typeof entry === 'object') {
    const maxLength =
      typeof entry.maxLength === 'number'
        ? entry.maxLength
        : typeof entry.max === 'number' && typeof entry.min !== 'number'
          ? entry.max
          : undefined;
    return {
      maxLength,
      min: typeof entry.min === 'number' ? entry.min : undefined,
      max: typeof entry.max === 'number' ? entry.max : undefined,
    };
  }
  return EMPTY_LIMIT;
}

export function getFieldLimit(fieldLimits, scope, fieldName) {
  if (!fieldLimits || typeof fieldLimits !== 'object' || !scope || !fieldName) {
    return EMPTY_LIMIT;
  }

  const directSection = fieldLimits[scope];
  if (directSection && typeof directSection === 'object' && fieldName in directSection) {
    return normalizeLimitEntry(directSection[fieldName]);
  }

  const siteConfig = fieldLimits.siteConfig;
  if (!siteConfig || typeof siteConfig !== 'object') {
    return EMPTY_LIMIT;
  }

  const nestedTarget = SITE_CONFIG_NESTED_MAP[scope]?.[fieldName];
  if (nestedTarget) {
    const [nestedGroup, nestedField] = nestedTarget;
    if (siteConfig[nestedGroup] && nestedField in siteConfig[nestedGroup]) {
      return normalizeLimitEntry(siteConfig[nestedGroup][nestedField]);
    }
  }

  const scSection = siteConfig[scope];
  if (scSection && typeof scSection === 'object' && fieldName in scSection) {
    return normalizeLimitEntry(scSection[fieldName]);
  }

  return EMPTY_LIMIT;
}
