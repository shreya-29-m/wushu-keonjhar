import cors from 'cors';
import express from 'express';
import { createRequireAuth } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { createAdminContentRouter } from './routes/adminContent.js';
import { createAdminMessagesRouter } from './routes/adminMessages.js';
import { createAdminSiteConfigRouter } from './routes/adminSiteConfig.js';
import { createAuthRouter } from './routes/auth.js';
import { createContactRouter } from './routes/contact.js';
import healthRouter from './routes/health.js';
import { createPublicRouter } from './routes/public.js';

export function createApp({ publicService, contactDeps, authDeps, adminDeps = {} } = {}) {
  const app = express();
  app.set('trust proxy', 1);
  const requireAuth = createRequireAuth(authDeps);

  app.use(cors({ origin: process.env.CLIENT_URL }));
  app.use(express.json({ limit: '100kb' }));
  app.use('/api/health', healthRouter);
  app.use('/api/public', createPublicRouter(publicService));
  app.use('/api/contact', createContactRouter(contactDeps));
  app.use('/api/auth', createAuthRouter(authDeps));
  app.use('/api/admin', createAdminSiteConfigRouter({ requireAuth, configStore: adminDeps.configStore }));
  app.use('/api/admin', createAdminMessagesRouter({ requireAuth, messagesStore: adminDeps.messagesStore }));
  app.use('/api/admin', createAdminContentRouter({ requireAuth, stores: adminDeps.stores }));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export default createApp();
