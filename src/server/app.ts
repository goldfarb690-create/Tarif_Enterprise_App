import express from 'express';
import { erpRouter } from './erp-routes.ts';

export function createApiApp() {
  const app = express();

  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'Tarif Enterprise ERP' });
  });

  app.use('/api', erpRouter);

  return app;
}
