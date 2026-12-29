import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';

import { config } from './config/env.js';
import { initDatabase } from './database/database.js';
import { requireDeveloperApiKey } from './middleware/api-key.js';
import { notFound, errorHandler } from './middleware/errors.js';
import systemRoutes from './routes/system.js';
import authRoutes from './routes/auth.js';
import apiRoutes from './routes/api.js';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.disable('x-powered-by');
app.use(helmet());

app.use(cors({
  origin: config.corsOrigin === '*'
    ? '*'
    : config.corsOrigin.split(',').map(x => x.trim())
}));

app.use(express.json({ limit: '1mb' }));

app.use(rateLimit({
  windowMs: 60 * 1000,
  limit: config.rateLimit,
  standardHeaders: 'draft-8',
  legacyHeaders: false
}));

app.get('/', (req, res) => {
  res.json({
    success: true,
    name: config.name,
    creator: 'MADO',
    message: 'Welcome to MADO API CLOUD',
    documentation: '/docs',
    health: '/health',
    version: '1.0.0'
  });
});

app.use('/dashboard', express.static(path.join(__dirname, '../dashboard')));
app.use(systemRoutes);
app.use('/auth', authRoutes);

app.get('/docs', (req, res) => {
  res.json({
    success: true,
    message: 'Documentation interactive à construire.',
    openapi: '/openapi.json'
  });
});

app.get('/openapi.json', (req, res) => {
  res.json({
    openapi: '3.0.3',
    info: {
      title: 'MADO API CLOUD',
      version: '1.0.0'
    },
    paths: {
      '/auth/register': {
        post: { summary: 'Create developer account' }
      },
      '/auth/login': {
        post: { summary: 'Developer login' }
      },
      '/auth/me': {
        get: { summary: 'Get developer profile' }
      },
      '/v1/quotes': {
        get: { summary: 'Get a random quote' }
      }
    }
  });
});

app.use('/v1', requireDeveloperApiKey, apiRoutes);

app.use(notFound);
app.use(errorHandler);

await initDatabase();

app.listen(config.port, '0.0.0.0', () => {
  console.log('===================================');
  console.log('       MADO API CLOUD');
  console.log('       POWERED BY DEV TECH');
  console.log('===================================');
  console.log(`Server: http://localhost:${config.port}`);
  console.log(`Docs:   http://localhost:${config.port}/docs`);
  console.log('Developer accounts: ENABLED');
  console.log('Individual API keys: ENABLED');
  console.log('Status: RUNNING');
});
