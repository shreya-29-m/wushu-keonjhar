import { Router } from 'express';
import SiteConfig from '../models/SiteConfig.js';
import { BASELINE_SITE_CONFIG } from '../seed/baselineConfigData.js';
import {
  applyMissingSiteConfigDefaults,
  sanitizeAffiliatedLinks,
  sanitizeDetailSections,
  sanitizeInquiryTopics,
  sanitizeNavbarUpdate,
} from '../utils/siteConfigHelpers.js';

const SECTION_PERMISSIONS = {
  platformSettings: { platformOnly: true },
  branding: { edit: 'branding.edit', view: 'branding.view' },
  navbar: { edit: 'navbar.edit', view: 'navbar.view' },
  footer: { edit: 'footer.edit', view: 'footer.view' },
  heroBanner: { edit: 'hero.edit', view: 'hero.view' },
  activeAthletesCounter: { edit: 'athletes.edit', view: 'athletes.view' },
  aboutWushu: { edit: 'about.edit', view: 'about.view' },
  aboutAssociation: { edit: 'about.edit', view: 'about.view' },
  leadershipSection: { edit: 'members.edit', view: 'members.view' },
  contactOffice: { edit: 'contact.edit', view: 'contact.view' },
  inquiryTopics: { edit: 'contact.edit', view: 'contact.view' },
};

function canAccessSection(user, rule, mode = 'edit') {
  if (!user) return false;
  if (user.role === 'platform_admin') return true;
  if (rule.platformOnly) return false;
  return Array.isArray(user.permissions) && user.permissions.includes(rule[mode]);
}

function createDefaultConfigStore() {
  return {
    get: () =>
      SiteConfig.findOneAndUpdate(
        { singletonKey: 'default' },
        { $setOnInsert: BASELINE_SITE_CONFIG },
        { new: true, upsert: true },
      ).lean(),
    updateSection: async (section, value) => {
      const updated = await SiteConfig.findOneAndUpdate(
        { singletonKey: 'default' },
        { $set: { [section]: value } },
        { new: true, runValidators: true },
      ).lean();
      return updated;
    },
  };
}

export function createAdminSiteConfigRouter({
  requireAuth,
  configStore = createDefaultConfigStore(),
  auditLogger = null,
} = {}) {
  const router = Router();
  router.use(requireAuth);

  router.get('/site-config', async (req, res, next) => {
    try {
      const rawConfig = await configStore.get();
      if (!rawConfig) {
        return res.status(404).json({ error: 'SiteConfig not initialized.' });
      }
      const config = applyMissingSiteConfigDefaults(rawConfig);
      if (req.user.role === 'platform_admin') {
        return res.json(config);
      }
      const filtered = { singletonKey: config.singletonKey };
      for (const [section, rule] of Object.entries(SECTION_PERMISSIONS)) {
        if (!rule.platformOnly && canAccessSection(req.user, rule, 'view')) {
          filtered[section] = config[section];
        }
      }
      if (
        filtered.branding &&
        filtered.branding.associationLogo === undefined &&
        config.platformSettings?.associationLogo !== undefined
      ) {
        filtered.branding = {
          ...filtered.branding,
          associationLogo: config.platformSettings.associationLogo,
        };
      }
      return res.json(filtered);
    } catch (err) {
      return next(err);
    }
  });

  router.put('/site-config/:section', async (req, res, next) => {
    try {
      const { section } = req.params;
      const rule = SECTION_PERMISSIONS[section];
      if (!rule) {
        return res.status(404).json({ error: `Unknown site-config section: ${section}` });
      }
      if (!canAccessSection(req.user, rule, 'edit')) {
        const msg = rule.platformOnly
          ? 'Platform Admin access required for platform settings.'
          : `Permission denied: requires ${rule.edit}.`;
        return res.status(403).json({ error: msg });
      }

      const existing = await configStore.get();
      if (!existing) {
        return res.status(404).json({ error: 'SiteConfig not initialized.' });
      }

      if (section === 'inquiryTopics') {
        const cleanedTopics = sanitizeInquiryTopics(req.body);
        const updated = await configStore.updateSection('inquiryTopics', cleanedTopics);
        await auditLogger?.record({
          actor: req.user,
          action: 'site_config.update',
          targetType: 'site-config',
          targetId: section,
        });
        return res.json(applyMissingSiteConfigDefaults(updated));
      }

      const rawPayload = req.body && typeof req.body === 'object' ? { ...req.body } : {};
      delete rawPayload._id;
      delete rawPayload.createdAt;
      delete rawPayload.updatedAt;
      delete rawPayload.singletonKey;
      if (section === 'footer') {
        delete rawPayload.officeAddressLines;
        delete rawPayload.officialEmail;
        delete rawPayload.officialPhone;
        delete rawPayload.quickLinksTitle;
        delete rawPayload.contactOfficeTitle;
      }
      if (section === 'contactOffice') {
        delete rawPayload.backgroundPhoto;
        delete rawPayload.formTitle;
        delete rawPayload.submitButtonText;
        delete rawPayload.contactHint;
        delete rawPayload.mapAriaLabel;
      }
      if (section === 'leadershipSection') {
        delete rawPayload.ctaTo;
      }
      if (section === 'navbar') {
        const cleanedNavbar = sanitizeNavbarUpdate(rawPayload, existing.navbar || {});
        const updated = await configStore.updateSection('navbar', cleanedNavbar);
        await auditLogger?.record({
          actor: req.user,
          action: 'site_config.update',
          targetType: 'site-config',
          targetId: section,
        });
        return res.json(applyMissingSiteConfigDefaults(updated));
      }

      if (section === 'aboutWushu' && rawPayload.detailSections !== undefined) {
        rawPayload.detailSections = sanitizeDetailSections(rawPayload.detailSections, 'wushu-block');
      }
      if (section === 'aboutAssociation') {
        if (rawPayload.detailSections !== undefined) {
          rawPayload.detailSections = sanitizeDetailSections(rawPayload.detailSections, 'about-block');
        }
        if (rawPayload.affiliatedLinks !== undefined) {
          rawPayload.affiliatedLinks = sanitizeAffiliatedLinks(rawPayload.affiliatedLinks);
        }
      }

      const existingSection = existing[section] && typeof existing[section] === 'object' ? existing[section] : {};
      const mergedSection = { ...existingSection, ...rawPayload };

      const updated = await configStore.updateSection(section, mergedSection);
      await auditLogger?.record({
        actor: req.user,
        action: 'site_config.update',
        targetType: 'site-config',
        targetId: section,
      });
      return res.json(applyMissingSiteConfigDefaults(updated));
    } catch (err) {
      if (err?.statusCode) {
        return res.status(err.statusCode).json({ error: err.message });
      }
      if (err?.name === 'ValidationError') {
        return res.status(400).json({ error: err.message });
      }
      return next(err);
    }
  });

  return router;
}
