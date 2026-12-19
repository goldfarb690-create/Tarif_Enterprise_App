import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { erpRouter } from './erp-routes.ts';
import { readSiteSettings } from './site-settings.ts';
import { DEFAULT_SITE_SETTINGS } from '../types/site-settings.ts';

export function createApiApp() {
  const app = express();

  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'Tarif Enterprise ERP' });
  });

  // Public storefront settings (read-only)
  app.get('/api/settings', async (_req, res) => {
    try {
      const settings = await readSiteSettings();
      res.json({ settings });
    } catch (err) {
      console.error('Failed to load site settings:', err);
      res.json({ settings: DEFAULT_SITE_SETTINGS });
    }
  });

  app.use('/api', erpRouter);

  app.use(
    (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
      console.error('Unhandled API error:', err);
      if (res.headersSent) return;
      res.status(500).json({
        error:
          'সার্ভারে অপ্রত্যাশিত সমস্যা হয়েছে। Vercel deployment logs ও DATABASE_URL যাচাই করুন।',
      });
    }
  );

  return app;
}
