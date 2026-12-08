import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import sharp from 'sharp';
// This process owns its server and transport. No email can leave the test.
process.env.SITE_ENV = 'staging';
const { reqHandler } =
  await import('../dist/viklovanjemotora/server/server.mjs');
const server = createServer(reqHandler);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const root = 'http://127.0.0.1:' + server.address().port;
const network = globalThis.fetch;
let mode = 'accept',
  deliveries = 0;
globalThis.fetch = async (url, options) => {
  if (String(url) === 'https://api.resend.com/emails') {
    deliveries++;
    return mode === 'accept'
      ? Response.json({ id: 'local-receipt' })
      : Response.json({}, { status: 502 });
  }
  const target = url instanceof Request ? url.url : String(url);
  if (!target.startsWith(root + '/'))
    throw new Error('Unexpected destination in test');
  return network(url, options);
};
function quote() {
  const f = new FormData();
  f.set('contact', 'local@example.test');
  f.set('type', 'nepoznat');
  f.set('fault', 'Provera lokalnog testa.');
  return f;
}
const post = (data, headers = {}) =>
  fetch(root + '/api/upit', {
    method: 'POST',
    body: data,
    headers: { Accept: 'application/json', ...headers },
  });
try {
  delete process.env.RESEND_API_KEY;
  const off = await post(quote());
  assert.equal(off.status, 503);
  assert.equal((await off.json()).accepted, false);
  const robots = await fetch(root + '/robots.txt');
  assert.match(await robots.text(), /Disallow: \/\n/);
  const contact = await fetch(root + '/kontakt');
  assert.match(contact.headers.get('x-robots-tag'), /noindex/);
  assert.match(await contact.text(), /Otvorite upit u e-pošti/);
  Object.assign(process.env, {
    RESEND_API_KEY: 'local-test',
    QUOTE_FROM: 'local@example.test',
    QUOTE_TO: 'inbox@example.test',
  });
  const enabled = await (await fetch(root + '/kontakt')).text();
  assert.match(enabled, /type="file"/);
  assert.equal(
    (await post(quote(), { Origin: 'https://wrong.example' })).status,
    403,
  );
  const invalid = quote();
  invalid.set('contact', 'x');
  assert.equal((await post(invalid)).status, 422);
  const large = quote();
  large.set('photo', new Blob([new Uint8Array(4 * 1024 * 1024)]), 'big.png');
  assert.equal((await post(large)).status, 413);
  const valid = quote();
  const image = await sharp({
    create: { width: 2, height: 2, channels: 3, background: 'white' },
  })
    .png()
    .toBuffer();
  valid.set('photo', new Blob([image], { type: 'image/png' }), 'plocica.png');
  const ok = await post(valid);
  assert.equal(ok.status, 201);
  assert.equal((await ok.json()).accepted, true);
  assert.equal(deliveries, 1);
  mode = 'fail';
  const failed = await post(quote());
  assert.equal(failed.status, 502);
  assert.equal((await failed.json()).accepted, false);
  for (let i = 0; i < 4; i++) await post(quote());
  const limited = await post(quote());
  assert.equal(limited.status, 429);
  assert.ok(limited.headers.get('retry-after'));
  console.log(
    'Staging headers, robots, SSR intake modes, origin, validation, size, normalized photo submission, delivery failure and quota passed with isolated transport.',
  );
} finally {
  globalThis.fetch = network;
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
}
