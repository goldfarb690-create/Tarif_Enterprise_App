import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { erpRouter } from './erp-routes.ts';

export function createApiApp() {
  const app = express();

  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'Tarif Enterprise ERP' });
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
