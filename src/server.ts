import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express';
import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import { resolve } from 'node:path';
import { configured, IntakeError, maxPhoto, sendQuote } from './quote';
import { origin, pages } from './app/pages';
const app = express();
const browser = resolve(import.meta.dirname, '../browser');
const angular = new AngularNodeAppEngine();
const indexable = process.env['SITE_ENV'] === 'production';
const buckets = new Map<string, { hits: number; expires: number }>();
const period = 15 * 60_000;
setInterval(() => {
  for (const [ip, b] of buckets)
    if (b.expires <= Date.now()) buckets.delete(ip);
}, period).unref();
app.disable('x-powered-by');
app.set('trust proxy', 'loopback');
app.use((req, res, next) => {
  res.set({
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Cache-Control': 'no-cache',
  });
  if (!indexable) res.set('X-Robots-Tag', 'noindex, nofollow');
  if (req.hostname === 'www.viklovanjemotora.rs') {
    res.redirect(308, origin + req.originalUrl);
    return;
  }
  if (
    ['GET', 'HEAD'].includes(req.method) &&
    req.path !== '/' &&
    /(?:\/+$|\/index\.html$)/.test(req.path)
  ) {
    const path = req.path.replace(/\/index\.html$|\/+$/g, '') || '/';
    if (!path.startsWith('//')) {
      res.redirect(
        308,
        originFor(req) + path + req.originalUrl.slice(req.path.length),
      );
      return;
    }
  }
  next();
});
function originFor(req: Request) {
  return req.hostname === 'viklovanjemotora.rs' ? origin : '';
}
app.get('/robots.txt', (_req, res) =>
  res
    .type('text/plain')
    .send(
      indexable
        ? 'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ' +
            origin +
            '/sitemap.xml\n'
        : 'User-agent: *\nDisallow: /\n',
    ),
);
app.get('/sitemap.xml', (_req, res) =>
  res
    .type('application/xml')
    .send(
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        pages
          .map((p) => '<url><loc>' + origin + '/' + p.path + '</loc></url>')
          .join('') +
        '</urlset>',
    ),
);
function reply(req: Request, res: Response, status: number, message: string) {
  res.set('Cache-Control', 'no-store');
  if (req.accepts(['json', 'html']) === 'html') {
    res
      .status(status)
      .type('html')
      .send(
        '<!doctype html><html lang="sr-Latn"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Upit za servis</title><main><h1>Upit za servis</h1><p>' +
          message +
          '</p><a href="/kontakt">Nazad na kontakt</a></main></html>',
      );
  } else res.status(status).json({ accepted: status === 201, message });
}
app.post(
  '/api/upit',
  (req, res, next) => {
    if (!configured(process.env)) {
      reply(req, res, 503, 'Prijem upita trenutno nije dostupan.');
      return;
    }
    const from = req.get('origin');
    if (
      from &&
      from !== origin &&
      !(req.hostname === 'localhost' || req.hostname === '127.0.0.1'
        ? from === 'http://' + req.get('host')
        : false)
    ) {
      reply(req, res, 403, 'Slanje sa ove adrese nije dozvoljeno.');
      return;
    }
    const ip = req.ip ?? 'local',
      now = Date.now();
    let bucket = buckets.get(ip);
    if (!bucket || bucket.expires <= now) {
      bucket = { expires: now + period, hits: 0 };
      buckets.set(ip, bucket);
    }
    if (++bucket.hits > 8) {
      res.set('Retry-After', String(Math.ceil((bucket.expires - now) / 1000)));
      reply(req, res, 429, 'Previše pokušaja. Pokušajte ponovo kasnije.');
      return;
    }
    if (!req.is('multipart/form-data')) {
      reply(req, res, 415, 'Koristite obrazac za slanje upita.');
      return;
    }
    next();
  },
  express.raw({
    type: 'multipart/form-data',
    limit: maxPhoto + 32_768,
    inflate: false,
  }),
  async (req, res) => {
    let data: FormData;
    try {
      data = await new globalThis.Request(origin, {
        method: 'POST',
        headers: { 'Content-Type': req.get('content-type')! },
        body: new Uint8Array(req.body),
      }).formData();
    } catch {
      reply(req, res, 400, 'Podaci iz obrasca nisu čitljivi.');
      return;
    }
    try {
      await sendQuote(data, process.env);
      reply(req, res, 201, 'Upit je poslat.');
    } catch (error) {
      if (error instanceof IntakeError)
        reply(req, res, error.status, error.message);
      else throw error;
    }
  },
);
app.use('/api', (_req, res) => res.sendStatus(404));
app.get('/index.csr.html', (_req, res) => res.redirect(308, '/'));
app.use(
  express.static(browser, {
    index: false,
    redirect: false,
    dotfiles: 'deny',
    setHeaders(res, file) {
      if (/-[A-Z0-9]{8}\.(?:js|css)$/i.test(file))
        res.setHeader('Cache-Control', 'public,max-age=31536000,immutable');
      else if (/\.(woff2|webp|svg)$/.test(file))
        res.setHeader('Cache-Control', 'public,max-age=86400');
    },
  }),
);
app.use(async (req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.set('Allow', 'GET, HEAD').sendStatus(405);
    return;
  }
  if (req.path === '/kontakt') res.set('Cache-Control', 'no-store');
  const result = await angular.handle(req, {
    accepting: configured(process.env),
  });
  if (result) await writeResponseToNodeResponse(result, res);
  else next();
});
app.use(
  (
    error: { status?: number },
    req: Request,
    res: Response,
    _next: NextFunction,
  ) =>
    reply(
      req,
      res,
      error.status === 413 ? 413 : 500,
      error.status === 413
        ? 'Datoteka je prevelika.'
        : 'Zahtev trenutno ne može da se obradi.',
    ),
);
if (isMainModule(import.meta.url))
  app.listen(
    Number(process.env['PORT'] || 4000),
    process.env['HOST'] || '127.0.0.1',
  );
export const reqHandler = createNodeRequestHandler(app);
