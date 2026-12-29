import { Router } from 'express';
import { config } from '../config/env.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({
    success: true,
    service: config.name,
    status: 'operational',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

router.get('/info', (req, res) => {
  res.json({
    success: true,
    name: config.name,
    creator: 'MADO',
    poweredBy: 'DEV TECH',
    version: '1.0.0',
    description: 'Multifunctional developer API platform'
  });
});

export default router;
