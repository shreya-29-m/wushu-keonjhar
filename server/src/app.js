import cors from 'cors';
import express from 'express';
import { createRequireAuth } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { createAdminAuditRouter } from './routes/adminAudit.js';
import { createAdminContentRouter } from './routes/adminContent.js';
import { createAdminDojoRequestsRouter } from './routes/adminDojoRequests.js';
import { createAdminGalleryMediaRouter } from './routes/adminGalleryMedia.js';
import { createAdminMessagesRouter } from './routes/adminMessages.js';
import { createAdminSiteConfigRouter } from './routes/adminSiteConfig.js';
import { createAdminUsersRolesRouter } from './routes/adminUsersRoles.js';
import { createAuthRouter } from './routes/auth.js';
import { createContactRouter } from './routes/contact.js';
import { createDojoRequestsRouter } from './routes/dojoRequests.js';
import healthRouter from './routes/health.js';
import { createPublicRouter } from './routes/public.js';
import { createAuditLogger } from './services/auditService.js';

export function resolveTrustProxy(rawValue = process.env.TRUST_PROXY) {
  if (rawValue === undefined || rawValue === null) return false;
  if (typeof rawValue === 'boolean') return rawValue;
  if (typeof rawValue === 'number') {
    if (!Number.isInteger(rawValue) || rawValue < 0) {
      throw new Error(`Invalid TRUST_PROXY value "${rawValue}". Expected true, false, or a non-negative integer.`);
    }
    return rawValue;
  }
  const trimmed = String(rawValue).trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (lower === 'false') return false;
  if (lower === 'true') return true;
  if (/^\d+$/.test(trimmed)) {
    return Number.parseInt(trimmed, 10);
  }
  throw new Error(
    `Invalid TRUST_PROXY value "${rawValue}". Expected "true", "false", or a non-negative integer hop count.`,
  );
}

export function createApp({ publicService, contactDeps, dojoRequestDeps, authDeps, adminDeps = {}, trustProxy } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', resolveTrustProxy(trustProxy !== undefined ? trustProxy : process.env.TRUST_PROXY));
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  const requireAuth = createRequireAuth(authDeps);
  const auditLogger = adminDeps.auditLogger || createAuditLogger();

  app.use(cors({ origin: process.env.CLIENT_URL }));
  app.use('/api/admin/media/upload-photo', express.json({ limit: '7mb' }));
  app.use(
    '/api/admin/media/upload-video',
    express.raw({
      type: ['video/mp4', 'video/webm', 'video/quicktime', 'application/octet-stream'],
      limit: '50mb',
    }),
  );
  app.use(express.json({ limit: '100kb' }));
  app.use('/api/health', healthRouter);
  app.use('/api/public', createPublicRouter(publicService));
  app.use('/api/contact', createContactRouter(contactDeps));
  app.use('/api/dojo-requests', createDojoRequestsRouter(dojoRequestDeps));
  app.use('/api/auth', createAuthRouter({ ...authDeps, auditLogger: authDeps?.auditLogger || auditLogger }));
  app.use('/api/admin', createAdminAuditRouter({ requireAuth, auditLogger }));
  app.use('/api/admin', createAdminSiteConfigRouter({ requireAuth, configStore: adminDeps.configStore, auditLogger }));
  app.use(
    '/api/admin',
    createAdminMessagesRouter({ requireAuth, messagesStore: adminDeps.messagesStore, auditLogger }),
  );
  app.use(
    '/api/admin',
    createAdminDojoRequestsRouter({ requireAuth, dojoRequestStore: adminDeps.dojoRequestStore, auditLogger }),
  );
  app.use(
    '/api/admin',
    createAdminUsersRolesRouter({ requireAuth, userRoleStore: adminDeps.userRoleStore, auditLogger }),
  );
  app.use(
    '/api/admin',
    createAdminGalleryMediaRouter({
      requireAuth,
      cloudinaryDeps: adminDeps.cloudinaryDeps,
      mediaStore: adminDeps.stores?.['gallery-media'],
      auditLogger,
    }),
  );
  app.use(
    '/api/admin',
    createAdminContentRouter({
      requireAuth,
      stores: adminDeps.stores,
      configStore: adminDeps.configStore,
      cloudinaryDeps: adminDeps.cloudinaryDeps,
      auditLogger,
    }),
  );

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export default createApp();
