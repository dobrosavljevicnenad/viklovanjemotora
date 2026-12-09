import { AngularAppEngine, createRequestHandler } from '@angular/ssr';
import {
  getAllowedHosts,
  getTrustProxyHeaders,
} from '@netlify/angular-runtime/app-engine.js';
import { origin } from './app/pages';

const engine = new AngularAppEngine({
  allowedHosts: [
    ...(process.env['NETLIFY'] || process.env['DEPLOY_ID']
      ? getAllowedHosts()
      : []),
    'viklovanjemotora.rs',
    'viklovanjemotora.netlify.app',
    'localhost',
    '127.0.0.1',
  ],
  trustProxyHeaders: getTrustProxyHeaders(),
});
interface EdgeContext {
  next(): Promise<Response>;
}
declare const Netlify:
  { env: { get(name: string): string | undefined } } | undefined;

export async function netlifyAppEngineHandler(
  request: Request,
  context?: EdgeContext,
): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname === '/api/upit') {
    if (context) return context.next();
    return Response.json(
      { accepted: false, message: 'Prijem upita trenutno nije dostupan.' },
      { status: 503 },
    );
  }
  if (url.hostname === 'www.viklovanjemotora.rs')
    return Response.redirect(origin + url.pathname + url.search, 301);
  if (
    url.pathname !== '/' &&
    (url.pathname.endsWith('/') || url.pathname.endsWith('/index.html'))
  ) {
    url.pathname = url.pathname.replace(/\/index\.html$|\/+$/g, '') || '/';
    return Response.redirect(url, 308);
  }
  const accepting =
    typeof Netlify !== 'undefined' &&
    ['RESEND_API_KEY', 'QUOTE_FROM', 'QUOTE_TO'].every((key) =>
      Boolean(Netlify.env.get(key)),
    );
  const result = await engine.handle(request, { accepting });
  const response = new Response(result?.body ?? null, {
    status: result?.status ?? 404,
    headers: result?.headers,
  });
  if (url.hostname !== 'viklovanjemotora.rs')
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  if (url.pathname === '/kontakt')
    response.headers.set('Cache-Control', 'no-store');
  return response;
}
export const reqHandler = createRequestHandler(netlifyAppEngineHandler);
