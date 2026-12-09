import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { join, normalize } from 'node:path';
import { onPreBuild, onBuild, onEnd } from '@netlify/angular-runtime';
import intake from '../netlify/functions/upit.mts';
const toml = await readFile('netlify.toml', 'utf8');
const publish = toml.match(/^\s*publish\s*=\s*"([^"]+)"/m)?.[1];
assert.equal(publish, 'dist/viklovanjemotora/browser');
const fail = (message) => {
  throw Error(message);
};
const hook = {
  netlifyConfig: { build: { publish } },
  utils: { build: { failBuild: fail, failPlugin: fail } },
  constants: {
    IS_LOCAL: false,
    PUBLISH_DIR: normalize(publish),
    INTERNAL_EDGE_FUNCTIONS_SRC: '.tmp/netlify-verify/edge-functions',
  },
};
try {
  await onPreBuild(hook);
  await onBuild(hook);
} finally {
  await onEnd();
}
await access(
  join(
    hook.constants.INTERNAL_EDGE_FUNCTIONS_SRC,
    'angular-ssr/angular-ssr.mjs',
  ),
);
const { netlifyAppEngineHandler: handle } =
  await import('../dist/viklovanjemotora/server/server.mjs');
const request = (path) =>
  new Request('https://viklovanjemotora.netlify.app' + path);
const contact = await handle(request('/kontakt?tip=trofazni'));
assert.equal(contact.status, 200);
assert.equal(contact.headers.get('cache-control'), 'no-store');
const contactHtml = await contact.text();
assert.match(contactHtml, /Otvorite upit u e-pošti/);
assert.match(contactHtml, /<option[^>]*value="trofazni"[^>]*selected/);
const miss = await handle(request('/nepostojeca-stranica'));
assert.equal(miss.status, 404);
assert.equal((await handle(request('/kontakt/'))).status, 308);
const delegated = await handle(request('/api/upit'), {
  next: () => Promise.resolve(new Response(null, { status: 204 })),
});
assert.equal(delegated.status, 204);
delete process.env.RESEND_API_KEY;
const localRequest = new Request('http://localhost/api/upit', {
  method: 'POST',
});
assert.equal((await intake(localRequest)).status, 503);
const transport = globalThis.fetch;
try {
  Object.assign(process.env, {
    RESEND_API_KEY: 'test-only',
    QUOTE_FROM: 'sender@example.test',
    QUOTE_TO: 'staff@example.test',
  });
  globalThis.fetch = async (url) => {
    assert.equal(url, 'https://api.resend.com/emails');
    return Response.json({ id: 'local-test' });
  };
  const form = new FormData();
  form.set('contact', 'user@example.test');
  form.set('type', 'nepoznat');
  form.set('fault', 'Opis za proveru rada.');
  const result = await intake(
    new Request(localRequest.url, { method: 'POST', body: form }),
  );
  assert.equal(result.status, 201);
} finally {
  globalThis.fetch = transport;
}
console.log(
  'Netlify adapter pre-build, edge generation, SSR contact/404/redirect, function handoff, unavailable and accepted intake verified.',
);
