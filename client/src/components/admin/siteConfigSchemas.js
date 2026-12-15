export const SITE_CONFIG_SECTIONS = [
  {
    key: 'platformSettings',
    label: 'Display & Strip Controls',
    platformOnly: true,
    fields: [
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
    label: 'Branding & Logo',
    viewPerm: 'branding.view',
    editPerm: 'branding.edit',
    fields: [
      {
        name: 'associationLogo',
        label: 'Association Logo Path',
        type: 'text',
        required: false,
        allowUpload: true,
        uploadPurpose: 'branding',
      },
      { name: 'associationLogoAlt', label: 'Association Logo Alt Text', type: 'text', required: false },
      { name: 'associationShortName', label: 'Association Short Name', type: 'text', required: true },
      { name: 'associationSubtitle', label: 'Association Subtitle', type: 'text', required: true },
      { name: 'associationFullName', label: 'Association Full Name', type: 'text', required: true },
    ],
  },
  {
    key: 'navbar',
    label: 'Menu Labels',
    viewPerm: 'navbar.view',
    editPerm: 'navbar.edit',
    fields: [
      { name: 'primaryLabels', label: 'Primary Menu Labels (one per line)', type: 'lines', required: true },
      { name: 'moreLabels', label: 'More Dropdown Labels (one per line)', type: 'lines', required: true },
      {
        name: 'aboutDropdownLabels',
        label: 'About Submenu Labels (one per line — Association, Wushu)',
        type: 'lines',
        required: true,
      },
      { name: 'moreButtonLabel', label: 'More Dropdown Button Label', type: 'text', required: true },
    ],
  },
  {
    key: 'heroBanner',
    label: 'Hero Banner',
    viewPerm: 'hero.view',
    editPerm: 'hero.edit',
    fields: [
      { name: 'mainHeadline', label: 'Main Headline', type: 'text', required: true },
      { name: 'shortIntro', label: 'Short Intro', type: 'textarea', required: true },
      { name: 'backgroundPhoto', label: 'Background Photo Path', type: 'text', required: true, allowUpload: true },
      { name: 'backgroundAlt', label: 'Background Photo Alt Text', type: 'text', required: false },
      { name: 'firstButtonText', label: 'First Button Text', type: 'text', required: true },
      { name: 'firstButtonDestination', label: 'First Button Destination', type: 'text', required: true },
      { name: 'secondButtonText', label: 'Second Button Text', type: 'text', required: true },
      { name: 'secondButtonDestination', label: 'Second Button Destination', type: 'text', required: true },
    ],
  },
  {
    key: 'activeAthletesCounter',
    label: 'Athletes Counter',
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
    label: 'About Wushu',
    viewPerm: 'about.view',
    editPerm: 'about.edit',
    fields: [
      { name: 'sectionHeading', label: 'Section Heading', type: 'text', required: true },
      { name: 'simpleExplanation', label: 'Simple Explanation', type: 'textarea', required: true },
      { name: 'sidePhoto', label: 'Side Photo Path', type: 'text', required: true, allowUpload: true },
      { name: 'sidePhotoAlt', label: 'Side Photo Alt Text', type: 'text', required: false },
      { name: 'style1Title', label: 'Style 1 Title', type: 'text', required: true },
      { name: 'style1Explanation', label: 'Style 1 Explanation', type: 'textarea', required: true },
      { name: 'style2Title', label: 'Style 2 Title', type: 'text', required: true },
      { name: 'style2Explanation', label: 'Style 2 Explanation', type: 'textarea', required: true },
      {
        name: 'detailSections',
        label: 'About Page — Wushu Content Blocks',
        type: 'aboutBlocks',
        itemPrefix: 'wushu-block',
      },
    ],
  },
  {
    key: 'aboutAssociation',
    label: 'About Association',
    viewPerm: 'about.view',
    editPerm: 'about.edit',
    fields: [
      { name: 'establishedTag', label: 'Established Tag', type: 'text', required: true },
      { name: 'sectionHeading', label: 'Section Heading', type: 'text', required: true },
      { name: 'associationIntro', label: 'Association Intro', type: 'textarea', required: true },
      { name: 'sidePhoto', label: 'Side Photo Path', type: 'text', required: true, allowUpload: true },
      { name: 'sidePhotoAlt', label: 'Side Photo Alt Text', type: 'text', required: false },
      { name: 'photoCaptionTitle', label: 'Photo Caption Title', type: 'text', required: false },
      { name: 'photoCaption', label: 'Photo Caption', type: 'text', required: false },
      { name: 'purposeBody', label: 'Purpose (Dropdown 1)', type: 'textarea', required: true },
      { name: 'visionBody', label: 'Vision (Dropdown 2)', type: 'textarea', required: true },
      { name: 'missionBody', label: 'Mission (Dropdown 3)', type: 'textarea', required: true },
      {
        name: 'detailSections',
        label: 'About Page — Association Content Blocks',
        type: 'aboutBlocks',
        itemPrefix: 'about-block',
      },
      {
        name: 'affiliatedLinks',
        label: 'About Page — Official & Affiliated Organizations',
        type: 'affiliatedLinks',
      },
    ],
  },
  {
    key: 'leadershipSection',
    label: 'Leadership Tree',
    viewPerm: 'members.view',
    editPerm: 'members.edit',
    fields: [
      { name: 'heading', label: 'Section Heading', type: 'text', required: true },
      { name: 'subtitle', label: 'Section Subtitle', type: 'textarea', required: false },
      { name: 'backgroundPhoto', label: 'Background Photo Path', type: 'text', required: false, allowUpload: true },
      { name: 'ctaText', label: 'Directory Button Text', type: 'text', required: true },
    ],
  },
  {
    key: 'contactOffice',
    label: 'Contact Details',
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
    key: 'inquiryTopics',
    label: 'Enquiry Topics',
    viewPerm: 'contact.view',
    editPerm: 'contact.edit',
    fields: [{ name: 'topics', label: 'Contact Us Inquiry Dropdown Topics', type: 'inquiryTopics' }],
  },
  {
    key: 'footer',
    label: 'Footer',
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
      showSupportedBySponsorsStrip: raw.sponsorsStripVisibility?.showSupportedBySponsorsStrip !== false,
      sponsorsStripHeading: raw.sponsorsStripVisibility?.heading || 'Supported By:',
      latestNewsCount: raw.homeCardCounts?.latestNews ?? 4,
      upcomingEventsCount: raw.homeCardCounts?.upcomingEvents ?? 4,
      videoHighlightsCount: raw.homeCardCounts?.videoHighlights ?? 3,
      faqsPreviewCount: raw.homeCardCounts?.faqsPreview ?? 7,
    };
  }
  if (sectionKey === 'navbar') {
    const aboutLinks = Array.isArray(raw.aboutDropdownLinks) ? raw.aboutDropdownLinks : [];
    return {
      primaryLabels: (raw.primaryLinks || []).map((l) => l.label),
      moreLabels: (raw.moreLinks || []).map((l) => l.label),
      aboutDropdownLabels:
        aboutLinks.length > 0 ? aboutLinks.map((l) => l.label) : ['About the Association', 'About Wushu'],
      moreButtonLabel: raw.moreButtonLabel || 'More',
    };
  }
  if (sectionKey === 'aboutAssociation') {
    const pvm = Array.isArray(raw.pvmItems) ? raw.pvmItems : [];
    const byId = (id, title) => pvm.find((item) => item.id === id || item.title === title)?.body || '';
    return {
      ...raw,
      purposeBody: byId('pvm-purpose', 'Purpose'),
      visionBody: byId('pvm-vision', 'Vision'),
      missionBody: byId('pvm-mission', 'Mission'),
    };
  }
  if (sectionKey === 'inquiryTopics') {
    const topics = Array.isArray(raw) ? raw : Array.isArray(raw?.topics) ? raw.topics : [];
    return { topics };
  }
  return { ...raw };
}

function cleanDetailSections(rawSections = []) {
  if (!Array.isArray(rawSections)) return undefined;
  return rawSections.map((block, idx) => ({
    id: String(block?.id || `about-block-${idx + 1}`).trim(),
    subtitle: String(block?.subtitle || '').trim(),
    title: String(block?.title || '').trim(),
    body: Array.isArray(block?.body) ? block.body.map((p) => String(p || '').trim()).filter(Boolean) : [],
    points: Array.isArray(block?.points) ? block.points.map((pt) => String(pt || '').trim()).filter(Boolean) : [],
  }));
}

function cleanAffiliatedLinks(rawLinks = []) {
  if (!Array.isArray(rawLinks)) return undefined;
  return rawLinks.map((org, idx) => ({
    id: String(org?.id || `aff-${idx + 1}`).trim(),
    name: String(org?.name || '').trim(),
    role: String(org?.role || '').trim(),
    url: String(org?.url || '').trim(),
  }));
}

export function siteConfigFormToPayload(sectionKey, form = {}, existing = {}) {
  if (sectionKey === 'platformSettings') {
    return {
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
    const aboutLabels = Array.isArray(form.aboutDropdownLabels) ? form.aboutDropdownLabels : [];
    const baseAbout =
      Array.isArray(existing.aboutDropdownLinks) && existing.aboutDropdownLinks.length > 0
        ? existing.aboutDropdownLinks
        : [
            { id: 'nav-about-association', label: 'About the Association', to: '/about#about-association' },
            { id: 'nav-about-wushu', label: 'About Wushu', to: '/about#about-wushu' },
          ];
    return {
      primaryLinks: (existing.primaryLinks || []).map((link, idx) => ({
        ...link,
        label: String(primaryLabels[idx] || link.label).trim() || link.label,
      })),
      moreLinks: (existing.moreLinks || []).map((link, idx) => ({
        ...link,
        label: String(moreLabels[idx] || link.label).trim() || link.label,
      })),
      aboutDropdownLinks: baseAbout.map((link, idx) => ({
        ...link,
        label: String(aboutLabels[idx] || link.label).trim() || link.label,
      })),
      moreButtonLabel: String(form.moreButtonLabel || existing.moreButtonLabel || 'More').trim() || 'More',
    };
  }
  if (sectionKey === 'leadershipSection') {
    const next = { ...form };
    delete next.ctaTo;
    return next;
  }
  if (sectionKey === 'contactOffice') {
    const lines = Array.isArray(form.officeAddressLines)
      ? form.officeAddressLines.map((l) => l.trim()).filter(Boolean)
      : existing.officeAddressLines || [];
    return { ...form, officeAddressLines: lines };
  }
  if (sectionKey === 'aboutWushu') {
    const next = { ...form };
    if (form.detailSections !== undefined) {
      next.detailSections = cleanDetailSections(form.detailSections);
    }
    return next;
  }
  if (sectionKey === 'aboutAssociation') {
    const next = { ...form };
    delete next.purposeBody;
    delete next.visionBody;
    delete next.missionBody;
    if (form.detailSections !== undefined) {
      next.detailSections = cleanDetailSections(form.detailSections);
    }
    if (form.affiliatedLinks !== undefined) {
      next.affiliatedLinks = cleanAffiliatedLinks(form.affiliatedLinks);
    }
    const prevPvm = Array.isArray(existing.pvmItems) ? existing.pvmItems : [];
    const pick = (id, title, accent, body) => {
      const prev = prevPvm.find((item) => item.id === id || item.title === title);
      return {
        id: prev?.id || id,
        title: prev?.title || title,
        accent: prev?.accent || accent,
        body: String(body ?? prev?.body ?? '').trim(),
      };
    };
    return {
      ...next,
      pvmItems: [
        pick('pvm-purpose', 'Purpose', 'primary', form.purposeBody),
        pick('pvm-vision', 'Vision', 'secondary', form.visionBody),
        pick('pvm-mission', 'Mission', 'primary', form.missionBody),
      ],
    };
  }
  if (sectionKey === 'inquiryTopics') {
    const topics = Array.isArray(form.topics) ? form.topics : [];
    return {
      topics: topics.map((t, idx) => ({
        id: String(t?.id || `topic-${idx + 1}`).trim(),
        value: String(t?.value || '').trim(),
        label: String(t?.label || '').trim(),
      })),
    };
  }
  return { ...form };
}
