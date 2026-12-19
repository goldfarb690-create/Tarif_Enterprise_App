import type { IncomingMessage, ServerResponse } from 'http';

type ExpressApp = (req: IncomingMessage, res: ServerResponse) => unknown;

let cachedApp: ExpressApp | null = null;

async function loadApp(): Promise<ExpressApp> {
  if (cachedApp) return cachedApp;
  const mod = await import('../src/server/app.ts');
  cachedApp = mod.createApiApp() as unknown as ExpressApp;
  return cachedApp;
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
) {
  const pathname = (req.url || '').split('?')[0].replace(/\/+$/, '');

  if (pathname === '/api/health' || pathname === '/health') {
    const payload: Record<string, unknown> = {
      status: 'ok',
      service: 'Tarif Enterprise ERP',
      hasDatabaseUrl: Boolean(
        process.env.DATABASE_URL || process.env.POSTGRES_URL
      ),
      hasFirebaseProjectId: Boolean(
        process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID
      ),
      nodeVersion: process.version,
    };

    try {
      await loadApp();
      payload.apiReady = true;
    } catch (err) {
      payload.apiReady = false;
      payload.apiError = err instanceof Error ? err.message : String(err);
      payload.apiErrorCode =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : undefined;
    }

    res.statusCode = payload.apiReady ? 200 : 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(payload));
    return;
  }

  let app: ExpressApp;
  try {
    app = await loadApp();
  } catch (err) {
    console.error('Vercel API startup failure:', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(
      JSON.stringify({
        error:
          'সার্ভার API চালু করতে সমস্যা হয়েছে। /api/health ওপেন করে বিস্তারিত দেখুন।',
        detail: err instanceof Error ? err.message : String(err),
      })
    );
    return;
  }

  await new Promise<void>((resolve) => {
    const done = () => resolve();
    res.once('finish', done);
    res.once('close', done);
    try {
      app(req, res);
    } catch (err) {
      console.error('Vercel API runtime failure:', err);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(
          JSON.stringify({
            error: 'সার্ভারে অপ্রত্যাশিত সমস্যা হয়েছে।',
            detail: err instanceof Error ? err.message : String(err),
          })
        );
      }
      resolve();
    }
  });
}
