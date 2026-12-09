import {
  configured,
  IntakeError,
  maxPhoto,
  sendQuote,
} from '../../src/quote.ts';

export const config = {
  path: '/api/upit',
  rateLimit: {
    windowLimit: 8,
    windowSize: 900,
    aggregateBy: ['ip', 'domain'],
    action: 'rate_limit',
  },
};

function reply(request: Request, status: number, message: string) {
  const headers = {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };
  if (request.headers.get('accept')?.includes('text/html')) {
    return new Response(
      '<!doctype html><html lang="sr-Latn"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Upit za servis</title><h1>Upit za servis</h1><p>' +
        message +
        '</p><a href="/kontakt">Nazad na kontakt</a></html>',
      {
        status,
        headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' },
      },
    );
  }
  return Response.json(
    { accepted: status === 201, message },
    { status, headers },
  );
}
export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST')
    return reply(request, 405, 'Koristite obrazac za slanje upita.');
  if (!configured(process.env))
    return reply(request, 503, 'Prijem upita trenutno nije dostupan.');
  const from = request.headers.get('origin');
  if (from && from !== new URL(request.url).origin)
    return reply(request, 403, 'Slanje sa ove adrese nije dozvoljeno.');
  const type = request.headers.get('content-type') || '';
  if (!type.startsWith('multipart/form-data'))
    return reply(request, 415, 'Koristite obrazac za slanje upita.');
  const limit = maxPhoto + 32768;
  if (Number(request.headers.get('content-length')) > limit)
    return reply(request, 413, 'Datoteka je prevelika.');
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply(request, 400, 'Nedostaju podaci.');
    const chunks: Buffer[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) {
        await reader.cancel();
        return reply(request, 413, 'Datoteka je prevelika.');
      }
      chunks.push(Buffer.from(value));
    }
    let form: FormData;
    try {
      form = await new Response(new Uint8Array(Buffer.concat(chunks)), {
        headers: { 'Content-Type': type },
      }).formData();
    } catch {
      return reply(request, 400, 'Podaci nisu čitljivi.');
    }
    await sendQuote(form, process.env);
    return reply(request, 201, 'Upit je poslat.');
  } catch (error) {
    if (error instanceof IntakeError)
      return reply(request, error.status, error.message);
    return reply(request, 500, 'Slanje trenutno nije dostupno.');
  }
}
