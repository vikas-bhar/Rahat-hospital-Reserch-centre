import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express, { Request, Response, NextFunction } from 'express';
import sbiepayInitiate from './api/sbiepay/initiate';
import sbiepayCallback from './api/sbiepay/callback';
import sbiepayStatus from './api/sbiepay/status';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProduction = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT) || 3000;
const host = '0.0.0.0';

const PRODUCTION_CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline' https://apis.google.com https://www.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https: http:; frame-src 'self' https://maps.google.com https://www.google.com https://*.firebaseapp.com; connect-src 'self' https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com; form-action 'self' https://test.sbiepay.sbi https://www.sbiepay.sbi; object-src 'none'; base-uri 'self'";

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline security headers (apply strict CSP & framing rules in production so dev iframe stays compatible)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

    if (isProduction) {
      res.setHeader('X-Frame-Options', 'SAMEORIGIN');
      res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
      res.setHeader('Content-Security-Policy', PRODUCTION_CSP);
    }
    next();
  });

  // Health check for Hostinger / container readiness
  app.get('/api/health', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true });
  });

  // Official SBIePay API routes (both /api/sbiepay/* and /api/payment/* aliases)
  // Note: handlers read the raw stream safely with a 16 KB cap in _crypto.ts
  app.all('/api/sbiepay/initiate', (req: Request, res: Response) => sbiepayInitiate(req, res));
  app.all('/api/sbiepay/callback', (req: Request, res: Response) => sbiepayCallback(req, res));
  app.all('/api/sbiepay/status', (req: Request, res: Response) => sbiepayStatus(req, res));

  app.all('/api/payment/initiate', (req: Request, res: Response) => sbiepayInitiate(req, res));
  app.all('/api/payment/callback', (req: Request, res: Response) => sbiepayCallback(req, res));
  app.all('/api/payment/status', (req: Request, res: Response) => sbiepayStatus(req, res));

  const distDir = path.resolve(__dirname, 'dist');
  const distIndex = path.join(distDir, 'index.html');

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distIndex)) {
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '1y',
        immutable: true,
      })
    );
    app.use(
      express.static(distDir, {
        index: false,
      })
    );
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/') || path.extname(req.path)) {
        return next();
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(distIndex);
    });
  } else {
    app.use((_req: Request, res: Response) => {
      res.status(503).send('Production build not found. Run "npm run build" before starting the server.');
    });
  }

  app.listen(port, host, () => {
    console.log(`Raahat Hospital server running at http://${host}:${port} (${isProduction ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
