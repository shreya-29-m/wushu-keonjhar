import { Router } from 'express';
import { requirePermission } from '../middleware/auth.js';

export function createAdminAuditRouter({ requireAuth, auditLogger } = {}) {
  const router = Router();
  router.use(requireAuth);

  router.get('/audit-logs', requirePermission('audit.view'), async (req, res, next) => {
    try {
      const result = await auditLogger.list(req.query || {});
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  });

  router.all('/audit-logs', (_req, res) =>
    res.status(403).json({ error: 'Audit logs are append-only and cannot be modified or deleted.' }),
  );
  router.all('/audit-logs/:id', (_req, res) =>
    res.status(403).json({ error: 'Audit logs are append-only and cannot be modified or deleted.' }),
  );

  return router;
}
