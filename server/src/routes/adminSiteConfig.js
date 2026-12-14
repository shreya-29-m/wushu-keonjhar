import { Router } from 'express';
import SiteConfig from '../models/SiteConfig.js';

const SECTION_PERMISSIONS = {
  platformSettings: { platformOnly: true },
  branding: { edit: 'branding.edit', view: 'branding.view' },
  navbar: { edit: 'navbar.edit', view: 'navbar.view' },
  footer: { edit: 'footer.edit', view: 'footer.view' },
  heroBanner: { edit: 'hero.edit', view: 'hero.view' },
  activeAthletesCounter: { edit: 'athletes.edit', view: 'athletes.view' },
  aboutWushu: { edit: 'about.edit', view: 'about.view' },
  aboutAssociation: { edit: 'about.edit', view: 'about.view' },
  contactOffice: { edit: 'contact.edit', view: 'contact.view' },
  leadershipSection: { edit: 'members.edit', view: 'members.view' },
};

function canAccessSection(user, rule, mode = 'edit') {
  if (!user) return false;
  if (user.role === 'platform_admin') return true;
  if (rule.platformOnly) return false;
  return Array.isArray(user.permissions) && user.permissions.includes(rule[mode]);
}

function createDefaultConfigStore() {
  return {
    get: () => SiteConfig.findOne({ singletonKey: 'default' }).lean(),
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

export function createAdminSiteConfigRouter({ requireAuth, configStore = createDefaultConfigStore() } = {}) {
  const router = Router();
  router.use(requireAuth);

  router.get('/site-config', async (req, res, next) => {
    try {
      const config = await configStore.get();
      if (!config) {
        return res.status(404).json({ error: 'SiteConfig not initialized.' });
      }
      if (req.user.role === 'platform_admin') {
        return res.json(config);
      }
      const filtered = { singletonKey: config.singletonKey };
      for (const [section, rule] of Object.entries(SECTION_PERMISSIONS)) {
        if (!rule.platformOnly && canAccessSection(req.user, rule, 'view')) {
          filtered[section] = config[section];
        }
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

      const rawPayload = req.body && typeof req.body === 'object' ? { ...req.body } : {};
      delete rawPayload._id;
      delete rawPayload.createdAt;
      delete rawPayload.updatedAt;
      delete rawPayload.singletonKey;
      if (section === 'footer') {
        delete rawPayload.officeAddressLines;
        delete rawPayload.officialEmail;
        delete rawPayload.officialPhone;
      }

      const existingSection = existing[section] && typeof existing[section] === 'object' ? existing[section] : {};
      const mergedSection = { ...existingSection, ...rawPayload };

      const updated = await configStore.updateSection(section, mergedSection);
      return res.json(updated);
    } catch (err) {
      if (err?.name === 'ValidationError') {
        return res.status(400).json({ error: err.message });
      }
      return next(err);
    }
  });

  return router;
}
