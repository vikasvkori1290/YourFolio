import { rateLimit } from 'express-rate-limit';
import { fileURLToPath } from 'node:url';
import { session, requireUser } from './middleware/session.js';
import { errorHandler } from './middleware/errors.js';

import express from 'express';
import cookies from 'cookie-parser';
import auth from './routes/auth.js';
import portfolios from './routes/portfolios.js';
import imports from './routes/imports.js';
export const app = express();
if (process.env.VERCEL === '1') app.set('trust proxy', 1);
app.use(cookies(), express.json({ limit: '128kb' }));
app.use(
  '/api',
  rateLimit({ windowMs: 60000, limit: 150 }),
  session,
  auth,
  portfolios,
  requireUser,
  imports,
);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Route not found' }));
app.use(errorHandler);
if (process.env.VERCEL !== '1') {
  const dist = fileURLToPath(new URL('../../frontend/dist/', import.meta.url));
  app.use(express.static(dist));
  app.get('/{*path}', (_, res) => res.sendFile('index.html', { root: dist }));
}
