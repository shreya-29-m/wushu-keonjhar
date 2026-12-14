import cors from 'cors';
import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { createContactRouter } from './routes/contact.js';
import healthRouter from './routes/health.js';
import { createPublicRouter } from './routes/public.js';

export function createApp({ publicService, contactDeps } = {}) {
  const app = express();

  app.use(cors({ origin: process.env.CLIENT_URL }));
  app.use(express.json({ limit: '100kb' }));
  app.use('/api/health', healthRouter);
  app.use('/api/public', createPublicRouter(publicService));
  app.use('/api/contact', createContactRouter(contactDeps));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export default createApp();
