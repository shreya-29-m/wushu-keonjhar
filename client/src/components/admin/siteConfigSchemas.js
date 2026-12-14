export const SITE_CONFIG_SECTIONS = [
  {
    key: 'platformSettings',
    label: 'Platform Settings (Owner)',
    platformOnly: true,
    fields: [
      { name: 'associationLogo', label: 'Association Logo Path', type: 'text', required: false },
      { name: 'showSupportedBySponsorsStrip', label: 'Show Supported By / Sponsors Strip', type: 'checkbox' },
      { name: 'sponsorsStripHeading', label: 'Sponsors Strip Heading', type: 'text', required: true },
      { name: 'latestNewsCount', label: 'Home Latest News Count', type: 'number', required: true },
      { name: 'upcomingEventsCount', label: 'Home Upcoming Events Count', type: 'number', required: true },
      { name: 'videoHighlightsCount', label: 'Home Video Highlights Count', type: 'number', required: true },
      { name: 'faqsPreviewCount', label: 'Home FAQs Preview Count', type: 'number', required: true },
    ],
  },
  {
    key: 'branding',
    label: 'Branding (ONE)',
    viewPerm: 'branding.view',
    editPerm: 'branding.edit',
    fields: [
      { name: 'associationShortName', label: 'Association Short Name', type: 'text', required: true },
      { name: 'associationSubtitle', label: 'Association Subtitle', type: 'text', required: true },
      { name: 'associationFullName', label: 'Association Full Name', type: 'text', required: true },
    ],
  },
  {
    key: 'navbar',
    label: 'Navbar Labels (ONE)',
    viewPerm: 'navbar.view',
    editPerm: 'navbar.edit',
    fields: [
      { name: 'primaryLabels', label: 'Primary Menu Labels (one per line)', type: 'lines', required: true },
      { name: 'moreLabels', label: 'More Dropdown Labels (one per line)', type: 'lines', required: true },
    ],
  },
  {
    key: 'heroBanner',
    label: 'Hero Banner (ONE)',
    viewPerm: 'hero.view',
    editPerm: 'hero.edit',
    fields: [
      { name: 'mainHeadline', label: 'Main Headline', type: 'text', required: true },
      { name: 'shortIntro', label: 'Short Intro', type: 'textarea', required: true },
      { name: 'backgroundPhoto', label: 'Background Photo Path', type: 'text', required: true },
      { name: 'backgroundAlt', label: 'Background Photo Alt Text', type: 'text', required: false },
      { name: 'firstButtonText', label: 'First Button Text', type: 'text', required: true },
      { name: 'firstButtonDestination', label: 'First Button Destination', type: 'text', required: true },
      { name: 'secondButtonText', label: 'Second Button Text', type: 'text', required: true },
      { name: 'secondButtonDestination', label: 'Second Button Destination', type: 'text', required: true },
    ],
  },
  {
    key: 'activeAthletesCounter',
    label: 'Active Athletes (ONE)',
    viewPerm: 'athletes.view',
    editPerm: 'athletes.edit',
    fields: [
      { name: 'activeAthletesCount', label: 'Active Athletes Count', type: 'number', required: true },
      { name: 'showPlusSignNextToNumber', label: 'Show "+" Next to Count', type: 'checkbox' },
      { name: 'label', label: 'Counter Label', type: 'text', required: true },
    ],
  },
  {
    key: 'aboutWushu',
    label: 'About Wushu (ONE)',
    viewPerm: 'about.view',
    editPerm: 'about.edit',
    fields: [
      { name: 'sectionHeading', label: 'Section Heading', type: 'text', required: true },
      { name: 'simpleExplanation', label: 'Simple Explanation', type: 'textarea', required: true },
      { name: 'sidePhoto', label: 'Side Photo Path', type: 'text', required: true },
      { name: 'style1Title', label: 'Style 1 Title', type: 'text', required: true },
      { name: 'style1Explanation', label: 'Style 1 Explanation', type: 'textarea', required: true },
      { name: 'style2Title', label: 'Style 2 Title', type: 'text', required: true },
      { name: 'style2Explanation', label: 'Style 2 Explanation', type: 'textarea', required: true },
    ],
  },
  {
    key: 'aboutAssociation',
    label: 'About KDWA (ONE)',
    viewPerm: 'about.view',
    editPerm: 'about.edit',
    fields: [
      { name: 'establishedTag', label: 'Established Tag', type: 'text', required: true },
      { name: 'sectionHeading', label: 'Section Heading', type: 'text', required: true },
      { name: 'associationIntro', label: 'Association Intro', type: 'textarea', required: true },
      { name: 'sidePhoto', label: 'Side Photo Path', type: 'text', required: true },
      { name: 'photoCaptionTitle', label: 'Photo Caption Title', type: 'text', required: false },
      { name: 'photoCaption', label: 'Photo Caption', type: 'text', required: false },
    ],
  },
  {
    key: 'contactOffice',
    label: 'Contact Office (ONE)',
    viewPerm: 'contact.view',
    editPerm: 'contact.edit',
    fields: [
      { name: 'officeTitle', label: 'Office Title', type: 'text', required: true },
      { name: 'officeAddressLines', label: 'Office Address Lines (one per line)', type: 'lines', required: true },
      { name: 'officialEmail', label: 'Official Email', type: 'text', required: true },
      { name: 'officialPhone', label: 'Official Phone', type: 'text', required: true },
      { name: 'officeHours', label: 'Office Hours', type: 'text', required: true },
      { name: 'mapPinLabel', label: 'Map Pin Label', type: 'text', required: false },
    ],
  },
  {
    key: 'footer',
    label: 'Footer (ONE)',
    viewPerm: 'footer.view',
    editPerm: 'footer.edit',
    fields: [
      { name: 'shortIntro', label: 'Short Intro', type: 'textarea', required: true },
      { name: 'copyrightLine', label: 'Copyright Line', type: 'text', required: true },
    ],
  },
];

export function siteConfigSectionToForm(sectionKey, raw = {}) {
  if (sectionKey === 'platformSettings') {
    return {
      associationLogo: raw.associationLogo || '',
      showSupportedBySponsorsStrip: raw.sponsorsStripVisibility?.showSupportedBySponsorsStrip !== false,
      sponsorsStripHeading: raw.sponsorsStripVisibility?.heading || 'Supported By:',
      latestNewsCount: raw.homeCardCounts?.latestNews ?? 4,
      upcomingEventsCount: raw.homeCardCounts?.upcomingEvents ?? 4,
      videoHighlightsCount: raw.homeCardCounts?.videoHighlights ?? 3,
      faqsPreviewCount: raw.homeCardCounts?.faqsPreview ?? 7,
    };
  }
  if (sectionKey === 'navbar') {
    return {
      primaryLabels: (raw.primaryLinks || []).map((l) => l.label),
      moreLabels: (raw.moreLinks || []).map((l) => l.label),
    };
  }
  return { ...raw };
}

export function siteConfigFormToPayload(sectionKey, form = {}, existing = {}) {
  if (sectionKey === 'platformSettings') {
    return {
      associationLogo: String(form.associationLogo || '').trim(),
      sponsorsStripVisibility: {
        showSupportedBySponsorsStrip: Boolean(form.showSupportedBySponsorsStrip),
        heading: String(form.sponsorsStripHeading || 'Supported By:').trim(),
      },
      homeCardCounts: {
        latestNews: Number(form.latestNewsCount || 4),
        upcomingEvents: Number(form.upcomingEventsCount || 4),
        videoHighlights: Number(form.videoHighlightsCount || 3),
        faqsPreview: Number(form.faqsPreviewCount || 7),
      },
    };
  }
  if (sectionKey === 'navbar') {
    const primaryLabels = Array.isArray(form.primaryLabels) ? form.primaryLabels : [];
    const moreLabels = Array.isArray(form.moreLabels) ? form.moreLabels : [];
    return {
      primaryLinks: (existing.primaryLinks || []).map((link, idx) => ({
        ...link,
        label: String(primaryLabels[idx] || link.label).trim() || link.label,
      })),
      moreLinks: (existing.moreLinks || []).map((link, idx) => ({
        ...link,
        label: String(moreLabels[idx] || link.label).trim() || link.label,
      })),
    };
  }
  if (sectionKey === 'contactOffice') {
    const lines = Array.isArray(form.officeAddressLines)
      ? form.officeAddressLines.map((l) => l.trim()).filter(Boolean)
      : existing.officeAddressLines || [];
    return { ...form, officeAddressLines: lines };
  }
  return { ...form };
}
