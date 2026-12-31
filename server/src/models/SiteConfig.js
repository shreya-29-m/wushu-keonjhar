import mongoose from 'mongoose';
import { CMS_FIELD_LIMITS } from '../utils/fieldLimits.js';
import { isValidHttpUrl } from './validators.js';

const { Schema } = mongoose;
const SC = CMS_FIELD_LIMITS.siteConfig;

const navLinkSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true, maxlength: SC.navbar.navLinkLabel },
    to: { type: String, required: true, trim: true },
    showInPrimary: { type: Boolean, default: true },
    showInFooter: { type: Boolean, default: false },
  },
  { _id: false },
);

const pvmItemSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: SC.pvmItem.title },
    accent: { type: String, enum: ['primary', 'secondary'], default: 'primary' },
    body: { type: String, required: true, trim: true, maxlength: SC.pvmItem.body },
  },
  { _id: false },
);

const inquiryTopicSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true, maxlength: SC.inquiryTopics.label },
  },
  { _id: false },
);

const aboutContentBlockSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true, maxlength: SC.aboutContentBlock.subtitle },
    title: { type: String, required: true, trim: true, maxlength: SC.aboutContentBlock.title },
    body: { type: [String], default: [] },
    points: { type: [String], default: [] },
  },
  { _id: false },
);

const affiliatedOrgSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: SC.affiliatedOrg.name },
    role: { type: String, default: '', trim: true, maxlength: SC.affiliatedOrg.role },
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: SC.affiliatedOrg.url,
      validate: {
        validator: isValidHttpUrl,
        message: 'Affiliated organization URL must start with https:// or http://.',
      },
    },
  },
  { _id: false },
);

const siteConfigSchema = new Schema(
  {
    singletonKey: { type: String, default: 'default', unique: true },
    platformSettings: {
      sponsorsStripVisibility: {
        showSupportedBySponsorsStrip: { type: Boolean, default: true },
        heading: { type: String, default: 'Supported By:', trim: true },
      },
      homeCardCounts: {
        latestNews: {
          type: Number,
          default: 4,
          min: SC.platformSettings.latestNewsCount.min,
          max: SC.platformSettings.latestNewsCount.max,
        },
        upcomingEvents: {
          type: Number,
          default: 4,
          min: SC.platformSettings.upcomingEventsCount.min,
          max: SC.platformSettings.upcomingEventsCount.max,
        },
        videoHighlights: {
          type: Number,
          default: 3,
          min: SC.platformSettings.videoHighlightsCount.min,
          max: SC.platformSettings.videoHighlightsCount.max,
        },
        faqsPreview: {
          type: Number,
          default: 7,
          min: SC.platformSettings.faqsPreviewCount.min,
          max: SC.platformSettings.faqsPreviewCount.max,
        },
      },
    },
    branding: {
      associationLogo: { type: String, default: '', trim: true },
      associationLogoAlt: { type: String, default: '', trim: true, maxlength: SC.branding.associationLogoAlt },
      associationShortName: { type: String, required: true, trim: true, maxlength: SC.branding.associationShortName },
      associationSubtitle: { type: String, required: true, trim: true, maxlength: SC.branding.associationSubtitle },
      associationFullName: { type: String, required: true, trim: true, maxlength: SC.branding.associationFullName },
    },
    navbar: {
      primaryLinks: { type: [navLinkSchema], default: [] },
      moreLinks: { type: [navLinkSchema], default: [] },
      aboutDropdownLinks: { type: [navLinkSchema], default: undefined },
      moreButtonLabel: { type: String, default: undefined, trim: true, maxlength: SC.navbar.moreButtonLabel },
    },
    footer: {
      shortIntro: { type: String, required: true, trim: true, maxlength: SC.footer.shortIntro },
      quickLinksTitle: { type: String, default: 'Quick Links', trim: true, maxlength: SC.footer.quickLinksTitle },
      contactOfficeTitle: {
        type: String,
        default: 'Contact Office',
        trim: true,
        maxlength: SC.footer.contactOfficeTitle,
      },
      copyrightLine: { type: String, required: true, trim: true, maxlength: SC.footer.copyrightLine },
    },
    heroBanner: {
      mainHeadline: { type: String, required: true, trim: true, maxlength: SC.heroBanner.mainHeadline },
      shortIntro: { type: String, required: true, trim: true, maxlength: SC.heroBanner.shortIntro },
      backgroundPhoto: { type: String, required: true, trim: true },
      backgroundAlt: { type: String, default: '', trim: true },
      firstButtonText: { type: String, required: true, trim: true, maxlength: SC.heroBanner.firstButtonText },
      firstButtonDestination: { type: String, required: true, trim: true },
      secondButtonText: { type: String, required: true, trim: true, maxlength: SC.heroBanner.secondButtonText },
      secondButtonDestination: { type: String, required: true, trim: true },
    },
    activeAthletesCounter: {
      activeAthletesCount: { type: Number, required: true, min: SC.activeAthletesCounter.activeAthletesCount.min },
      showPlusSignNextToNumber: { type: Boolean, default: true },
      label: { type: String, default: 'Active Athletes', trim: true, maxlength: SC.activeAthletesCounter.label },
    },
    aboutWushu: {
      sectionHeading: { type: String, required: true, trim: true, maxlength: SC.aboutWushu.sectionHeading },
      simpleExplanation: { type: String, required: true, trim: true, maxlength: SC.aboutWushu.simpleExplanation },
      sidePhoto: { type: String, required: true, trim: true },
      sidePhotoAlt: { type: String, default: '', trim: true },
      style1Title: { type: String, required: true, trim: true, maxlength: SC.aboutWushu.style1Title },
      style1Explanation: { type: String, required: true, trim: true, maxlength: SC.aboutWushu.style1Explanation },
      style2Title: { type: String, required: true, trim: true, maxlength: SC.aboutWushu.style2Title },
      style2Explanation: { type: String, required: true, trim: true, maxlength: SC.aboutWushu.style2Explanation },
      detailSections: { type: [aboutContentBlockSchema], default: undefined },
    },
    aboutAssociation: {
      establishedTag: { type: String, required: true, trim: true, maxlength: SC.aboutAssociation.establishedTag },
      sectionHeading: { type: String, required: true, trim: true, maxlength: SC.aboutAssociation.sectionHeading },
      associationIntro: { type: String, required: true, trim: true, maxlength: SC.aboutAssociation.associationIntro },
      sidePhoto: { type: String, required: true, trim: true },
      sidePhotoAlt: { type: String, default: '', trim: true },
      photoCaptionTitle: { type: String, default: '', trim: true, maxlength: SC.aboutAssociation.photoCaptionTitle },
      photoCaption: { type: String, default: '', trim: true, maxlength: SC.aboutAssociation.photoCaption },
      pvmItems: { type: [pvmItemSchema], default: [] },
      detailSections: { type: [aboutContentBlockSchema], default: undefined },
      affiliatedLinks: { type: [affiliatedOrgSchema], default: undefined },
    },
    contactOffice: {
      officeTitle: { type: String, required: true, trim: true, maxlength: SC.contactOffice.officeTitle },
      officeAddressLines: {
        type: [String],
        required: true,
        validate: {
          validator: (lines) => Array.isArray(lines) && lines.length > 0 && lines.every((l) => Boolean(l?.trim())),
          message: 'At least one non-empty office address line is required.',
        },
      },
      officialEmail: { type: String, required: true, trim: true, maxlength: SC.contactOffice.officialEmail },
      officialPhone: { type: String, required: true, trim: true, maxlength: SC.contactOffice.officialPhone },
      officeHours: { type: String, required: true, trim: true, maxlength: SC.contactOffice.officeHours },
      mapPinLabel: { type: String, default: '', trim: true, maxlength: SC.contactOffice.mapPinLabel },
      mapAriaLabel: { type: String, default: 'Keonjhar Indoor Stadium location map', trim: true },
      backgroundPhoto: { type: String, default: '', trim: true },
      formTitle: { type: String, default: 'Send a Message', trim: true },
      submitButtonText: { type: String, default: 'Send Message', trim: true },
      contactHint: { type: String, default: '* Required fields. Phone number is optional.', trim: true },
    },
    leadershipSection: {
      heading: { type: String, default: 'Association Leadership Tree', trim: true },
      subtitle: { type: String, default: '', trim: true },
      backgroundPhoto: { type: String, default: '', trim: true },
      ctaText: { type: String, default: 'View Full Committee', trim: true },
      ctaTo: { type: String, default: '/members', trim: true },
    },
    inquiryTopics: { type: [inquiryTopicSchema], default: undefined },
    baselineSeedState: { type: String, enum: ['pending', 'in_progress', 'completed'], default: 'pending' },
    baselineSeedOwner: { type: String, default: null },
    baselineSeedLeaseUntil: { type: Date, default: null },
    baselineSeededAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const SiteConfig = mongoose.models.SiteConfig || mongoose.model('SiteConfig', siteConfigSchema);

export default SiteConfig;
