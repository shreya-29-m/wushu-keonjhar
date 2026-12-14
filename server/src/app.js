import cors from 'cors';
import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import healthRouter from './routes/health.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: '100kb' }));
app.use('/api/health', healthRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
