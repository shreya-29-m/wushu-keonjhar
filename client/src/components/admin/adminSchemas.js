export function hasPermission(user, code) {
  if (!user) return false;
  if (user.role === 'platform_admin') return true;
  return Array.isArray(user.permissions) && user.permissions.includes(code);
}

export const SITE_CONFIG_SECTIONS = [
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
    key: 'heroBanner',
    label: 'Hero Banner (ONE)',
    viewPerm: 'hero.view',
    editPerm: 'hero.edit',
    fields: [
      { name: 'mainHeadline', label: 'Main Headline', type: 'text', required: true },
      { name: 'shortIntro', label: 'Short Intro', type: 'textarea', required: true },
      { name: 'backgroundPhoto', label: 'Background Photo Path', type: 'text', required: true },
      { name: 'firstButtonText', label: 'First Button Text', type: 'text', required: true },
      { name: 'firstButtonDestination', label: 'First Button Destination', type: 'text', required: true },
      { name: 'secondButtonText', label: 'Second Button Text', type: 'text', required: true },
      { name: 'secondButtonDestination', label: 'Second Button Destination', type: 'text', required: true },
    ],
  },
  {
    key: 'contactOffice',
    label: 'Contact Office (ONE)',
    viewPerm: 'contact.view',
    editPerm: 'contact.edit',
    fields: [
      { name: 'officeTitle', label: 'Office Title', type: 'text', required: true },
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

export const ADMIN_COLLECTIONS = [
  {
    key: 'news',
    label: 'News',
    permPrefix: 'news',
    titleField: 'headline',
    subtitleField: 'publishDate',
    fields: [
      { name: 'headline', label: 'Headline', type: 'text', required: true },
      { name: 'publishDate', label: 'Publish Date', type: 'date', required: true },
      {
        name: 'category',
        label: 'Category',
        type: 'select',
        options: ['Facility', 'Training', 'Selection', 'Admissions', 'Championship', 'General'],
        required: true,
      },
      {
        name: 'whereToShow',
        label: 'Where to Show',
        type: 'select',
        options: ['Live Update + News Page', 'Live Update Only', 'News Page Only'],
        required: true,
      },
      { name: 'shortSummary', label: 'Short Summary', type: 'textarea', required: true },
      { name: 'coverPhoto', label: 'Cover Photo Path', type: 'text', required: true },
    ],
  },
  {
    key: 'events',
    label: 'Events',
    permPrefix: 'events',
    titleField: 'eventTitle',
    subtitleField: 'startDate',
    fields: [
      { name: 'eventTitle', label: 'Event Title', type: 'text', required: true },
      {
        name: 'eventType',
        label: 'Event Type',
        type: 'select',
        options: ['Championship', 'Training Camp', 'Showcase'],
        required: true,
      },
      {
        name: 'ageCategory',
        label: 'Age Category',
        type: 'select',
        options: ['Sub-Junior', 'Junior', 'Senior', 'Combined'],
        required: true,
      },
      { name: 'startDate', label: 'Start Date', type: 'date', required: true },
      { name: 'endDate', label: 'End Date', type: 'date', required: false },
      { name: 'startTime', label: 'Start Time', type: 'time', required: true },
      { name: 'endTime', label: 'End Time', type: 'time', required: false },
      { name: 'venueLocation', label: 'Venue / Location', type: 'text', required: true },
      { name: 'shortDescription', label: 'Short Description', type: 'textarea', required: true },
      { name: 'eventPhoto', label: 'Event Photo Path', type: 'text', required: true },
      { name: 'buttonText', label: 'Button Text', type: 'text', required: true },
      {
        name: 'buttonDestination',
        label: 'Button Destination',
        type: 'select',
        options: ['/#contact', '/contact', '/dojos', '/events', '/gallery', '/news', '/achievements'],
        required: true,
      },
    ],
  },
  {
    key: 'dojos',
    label: 'Dojos',
    permPrefix: 'dojos',
    titleField: 'dojoName',
    subtitleField: 'townArea',
    fields: [
      { name: 'key', label: 'Map Key', type: 'text', required: true },
      { name: 'dojoName', label: 'Short Dojo Name', type: 'text', required: true },
      { name: 'fullName', label: 'Full Dojo Name', type: 'text', required: true },
      {
        name: 'townArea',
        label: 'Town / Area',
        type: 'select',
        options: ['Keonjhar Town', 'Barbil', 'Anandapur', 'Joda', 'Champua'],
        required: true,
      },
      { name: 'headCoachId', label: 'Head Coach ID', type: 'text', required: true },
      { name: 'headCoachName', label: 'Head Coach Name', type: 'text', required: true },
      { name: 'morningStartTime', label: 'Morning Start Time', type: 'time', required: false },
      { name: 'morningEndTime', label: 'Morning End Time', type: 'time', required: false },
      { name: 'eveningStartTime', label: 'Evening Start Time', type: 'time', required: false },
      { name: 'eveningEndTime', label: 'Evening End Time', type: 'time', required: false },
      { name: 'dojoPhoto', label: 'Dojo Photo Path', type: 'text', required: true },
      { name: 'fullAddress', label: 'Full Address', type: 'textarea', required: true },
      { name: 'shortMapLabel', label: 'Short Map Label', type: 'text', required: true },
    ],
  },
  {
    key: 'achievements',
    label: 'Achievements',
    permPrefix: 'achievements',
    titleField: 'athleteName',
    subtitleField: 'eventChampionshipName',
    fields: [
      { name: 'athleteName', label: 'Athlete Name', type: 'text', required: true },
      {
        name: 'ageCategory',
        label: 'Age Category',
        type: 'select',
        options: ['Sub-Junior', 'Junior', 'Senior'],
        required: true,
      },
      {
        name: 'competitionLevel',
        label: 'Competition Level',
        type: 'select',
        options: ['International', 'National', 'State'],
        required: true,
      },
      { name: 'medalWon', label: 'Medal Won', type: 'select', options: ['Gold', 'Silver', 'Bronze'], required: true },
      { name: 'eventChampionshipName', label: 'Event / Championship Name', type: 'text', required: true },
      { name: 'achievementSummary', label: 'Achievement Summary', type: 'textarea', required: true },
      { name: 'athletePhoto', label: 'Athlete Photo Path', type: 'text', required: true },
    ],
  },
  {
    key: 'members',
    label: 'Members',
    permPrefix: 'members',
    titleField: 'fullName',
    subtitleField: 'officialTitle',
    fields: [
      { name: 'fullName', label: 'Full Name', type: 'text', required: true },
      {
        name: 'roleCategory',
        label: 'Role Category',
        type: 'select',
        options: ['Executive Board', 'Head Coaches', 'Referees & Judges'],
        required: true,
      },
      { name: 'officialTitle', label: 'Official Title', type: 'text', required: true },
      { name: 'shortBio', label: 'Short Bio', type: 'textarea', required: true },
      { name: 'profilePhoto', label: 'Profile Photo Path', type: 'text', required: true },
    ],
  },
  {
    key: 'sponsors',
    label: 'Sponsors',
    permPrefix: 'sponsors',
    titleField: 'organizationName',
    subtitleField: 'organizationLogo',
    fields: [
      { name: 'organizationName', label: 'Organization Name', type: 'text', required: true },
      { name: 'organizationLogo', label: 'Organization Logo Path', type: 'text', required: true },
    ],
  },
  {
    key: 'faqs',
    label: 'FAQs',
    permPrefix: 'faqs',
    titleField: 'question',
    subtitleField: 'topic',
    fields: [
      {
        name: 'topic',
        label: 'Topic',
        type: 'select',
        options: ['Admissions', 'Training & Gear', 'Competitions', 'Safety & Rules'],
        required: true,
      },
      { name: 'question', label: 'Question', type: 'text', required: true },
      { name: 'answer', label: 'Answer', type: 'textarea', required: true },
    ],
  },
  {
    key: 'testimonials',
    label: 'Testimonials',
    permPrefix: 'testimonials',
    titleField: 'personDisplayName',
    subtitleField: 'role',
    fields: [
      { name: 'personDisplayName', label: 'Person Display Name', type: 'text', required: true },
      {
        name: 'role',
        label: 'Role',
        type: 'select',
        options: ['Athlete', 'Parent', 'Coach', 'Alumni', 'Others'],
        required: true,
      },
      { name: 'testimonial', label: 'Testimonial', type: 'textarea', required: true },
    ],
  },
  {
    key: 'gallery-albums',
    label: 'Gallery Albums',
    permPrefix: 'gallery',
    titleField: 'albumName',
    subtitleField: 'id',
    fields: [
      { name: 'albumName', label: 'Album Name', type: 'text', required: true },
      { name: 'albumCoverPhoto', label: 'Album Cover Photo Path', type: 'text', required: true },
    ],
  },
  {
    key: 'gallery-media',
    label: 'Photos & Videos',
    permPrefix: 'photos',
    titleField: 'title',
    subtitleField: 'mediaType',
    fields: [
      { name: 'albumId', label: 'Album ID', type: 'text', required: true },
      { name: 'mediaType', label: 'Media Type', type: 'select', options: ['photo', 'video'], required: true },
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'captureDate', label: 'Capture Date', type: 'date', required: true },
      { name: 'shortCaption', label: 'Short Caption', type: 'text', required: false },
      { name: 'mediaUrl', label: 'Photo / Cover Path', type: 'text', required: true },
      { name: 'videoUrl', label: 'YouTube Video URL', type: 'text', required: false },
    ],
  },
];

export function buildInitialFormState(fields) {
  const initial = {};
  for (const field of fields) {
    initial[field.name] = field.type === 'select' && field.options?.length ? field.options[0] : '';
  }
  return initial;
}

export function getVisibleAdminTabs(user) {
  const tabs = [];
  if (user?.role === 'platform_admin' || SITE_CONFIG_SECTIONS.some((sec) => hasPermission(user, sec.viewPerm))) {
    tabs.push({ id: 'site-config', label: 'Site Config', kind: 'site-config' });
  }
  for (const col of ADMIN_COLLECTIONS) {
    const canView =
      col.key === 'gallery-media'
        ? hasPermission(user, 'photos.view') || hasPermission(user, 'videos.view')
        : hasPermission(user, `${col.permPrefix}.view`);
    if (canView) {
      tabs.push({ id: col.key, label: col.label, kind: 'collection', collection: col });
    }
  }
  if (hasPermission(user, 'messages.view')) {
    tabs.push({ id: 'messages', label: 'Contact Messages', kind: 'messages' });
  }
  return tabs;
}
