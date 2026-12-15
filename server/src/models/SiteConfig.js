import mongoose from 'mongoose';
import { isValidHttpUrl } from './validators.js';

const { Schema } = mongoose;

const navLinkSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true, maxlength: 40 },
    to: { type: String, required: true, trim: true },
    showInPrimary: { type: Boolean, default: true },
    showInFooter: { type: Boolean, default: false },
  },
  { _id: false },
);

const pvmItemSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 40 },
    accent: { type: String, enum: ['primary', 'secondary'], default: 'primary' },
    body: { type: String, required: true, trim: true, maxlength: 400 },
  },
  { _id: false },
);

const inquiryTopicSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true, maxlength: 100 },
  },
  { _id: false },
);

const aboutContentBlockSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true, maxlength: 120 },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    body: { type: [String], default: [] },
    points: { type: [String], default: [] },
  },
  { _id: false },
);

const affiliatedOrgSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 140 },
    role: { type: String, default: '', trim: true, maxlength: 180 },
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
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
        latestNews: { type: Number, default: 4, min: 1, max: 12 },
        upcomingEvents: { type: Number, default: 4, min: 1, max: 12 },
        videoHighlights: { type: Number, default: 3, min: 1, max: 12 },
        faqsPreview: { type: Number, default: 7, min: 1, max: 20 },
      },
    },
    branding: {
      associationLogo: { type: String, default: '', trim: true },
      associationLogoAlt: { type: String, default: '', trim: true, maxlength: 160 },
      associationShortName: { type: String, required: true, trim: true, maxlength: 60 },
      associationSubtitle: { type: String, required: true, trim: true, maxlength: 60 },
      associationFullName: { type: String, required: true, trim: true, maxlength: 120 },
    },
    navbar: {
      primaryLinks: { type: [navLinkSchema], default: [] },
      moreLinks: { type: [navLinkSchema], default: [] },
      aboutDropdownLinks: { type: [navLinkSchema], default: undefined },
      moreButtonLabel: { type: String, default: undefined, trim: true, maxlength: 30 },
    },
    footer: {
      shortIntro: { type: String, required: true, trim: true, maxlength: 400 },
      quickLinksTitle: { type: String, default: 'Quick Links', trim: true, maxlength: 60 },
      contactOfficeTitle: { type: String, default: 'Contact Office', trim: true, maxlength: 60 },
      copyrightLine: { type: String, required: true, trim: true, maxlength: 200 },
    },
    heroBanner: {
      mainHeadline: { type: String, required: true, trim: true, maxlength: 160 },
      shortIntro: { type: String, required: true, trim: true, maxlength: 500 },
      backgroundPhoto: { type: String, required: true, trim: true },
      backgroundAlt: { type: String, default: '', trim: true },
      firstButtonText: { type: String, required: true, trim: true, maxlength: 50 },
      firstButtonDestination: { type: String, required: true, trim: true },
      secondButtonText: { type: String, required: true, trim: true, maxlength: 50 },
      secondButtonDestination: { type: String, required: true, trim: true },
    },
    activeAthletesCounter: {
      activeAthletesCount: { type: Number, required: true, min: 0 },
      showPlusSignNextToNumber: { type: Boolean, default: true },
      label: { type: String, default: 'Active Athletes', trim: true, maxlength: 60 },
    },
    aboutWushu: {
      sectionHeading: { type: String, required: true, trim: true, maxlength: 100 },
      simpleExplanation: { type: String, required: true, trim: true, maxlength: 800 },
      sidePhoto: { type: String, required: true, trim: true },
      sidePhotoAlt: { type: String, default: '', trim: true },
      style1Title: { type: String, required: true, trim: true, maxlength: 100 },
      style1Explanation: { type: String, required: true, trim: true, maxlength: 500 },
      style2Title: { type: String, required: true, trim: true, maxlength: 100 },
      style2Explanation: { type: String, required: true, trim: true, maxlength: 500 },
      detailSections: { type: [aboutContentBlockSchema], default: undefined },
    },
    aboutAssociation: {
      establishedTag: { type: String, required: true, trim: true, maxlength: 80 },
      sectionHeading: { type: String, required: true, trim: true, maxlength: 100 },
      associationIntro: { type: String, required: true, trim: true, maxlength: 800 },
      sidePhoto: { type: String, required: true, trim: true },
      sidePhotoAlt: { type: String, default: '', trim: true },
      photoCaptionTitle: { type: String, default: '', trim: true, maxlength: 100 },
      photoCaption: { type: String, default: '', trim: true, maxlength: 100 },
      pvmItems: { type: [pvmItemSchema], default: [] },
      detailSections: { type: [aboutContentBlockSchema], default: undefined },
      affiliatedLinks: { type: [affiliatedOrgSchema], default: undefined },
    },
    contactOffice: {
      officeTitle: { type: String, required: true, trim: true, maxlength: 100 },
      officeAddressLines: {
        type: [String],
        required: true,
        validate: {
          validator: (lines) => Array.isArray(lines) && lines.length > 0 && lines.every((l) => Boolean(l?.trim())),
          message: 'At least one non-empty office address line is required.',
        },
      },
      officialEmail: { type: String, required: true, trim: true, maxlength: 120 },
      officialPhone: { type: String, required: true, trim: true, maxlength: 30 },
      officeHours: { type: String, required: true, trim: true, maxlength: 120 },
      mapPinLabel: { type: String, default: '', trim: true, maxlength: 80 },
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
  },
  { timestamps: true },
);

const SiteConfig = mongoose.models.SiteConfig || mongoose.model('SiteConfig', siteConfigSchema);

export default SiteConfig;
