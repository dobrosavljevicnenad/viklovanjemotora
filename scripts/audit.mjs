import assert from 'node:assert/strict';
import { parse } from 'parse5';
const base = process.env.AUDIT_URL || 'http://127.0.0.1:4000';
const origin = 'https://viklovanjemotora.rs';
const xml = await fetch(base + '/sitemap.xml');
assert.equal(xml.status, 200);
const paths = [...(await xml.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (m) => {
    const u = new URL(m[1]);
    assert.equal(u.origin, origin);
    return u.pathname;
  },
);
assert.ok(paths.includes('/kontakt') && paths.includes('/'));
assert.equal(new Set(paths).size, paths.length);
const titles = new Set(),
  descriptions = new Set(),
  links = new Set();
function walk(node, nodes) {
  if (node.tagName) nodes.push(node);
  for (const child of node.childNodes || []) walk(child, nodes);
  return nodes;
}
const attr = (node, key) => node?.attrs?.find((a) => a.name === key)?.value;
const inner = (node) =>
  node?.childNodes?.map((c) => c.value ?? inner(c)).join('') ?? '';
for (const path of paths) {
  const res = await fetch(base + path);
  assert.equal(res.status, 200, path);
  const nodes = walk(parse(await res.text()), []);
  const tags = (name) => nodes.filter((n) => n.tagName === name);
  const meta = (key, v) =>
    attr(
      tags('meta').find((m) => attr(m, key) === v),
      'content',
    );
  assert.equal(attr(tags('html')[0], 'lang'), 'sr-Latn');
  assert.equal(tags('h1').length, 1, path);
  const canonicals = tags('link').filter((n) => attr(n, 'rel') === 'canonical');
  assert.equal(canonicals.length, 1);
  assert.equal(attr(canonicals[0], 'href'), origin + path);
  const title = inner(tags('title')[0]);
  const desc = meta('name', 'description');
  assert.ok(title && desc);
  assert.ok(!titles.has(title) && !descriptions.has(desc));
  titles.add(title);
  descriptions.add(desc);
  for (const tag of ['og:title', 'og:description', 'og:image', 'og:url'])
    assert.ok(meta('property', tag), path + ' ' + tag);
  assert.equal(meta('name', 'twitter:card'), 'summary_large_image');
  const graph = JSON.parse(
    inner(
      tags('script').find((n) => attr(n, 'type') === 'application/ld+json'),
    ),
  )['@graph'];
  const org = graph.find((n) => [].concat(n['@type']).includes('Organization'));
  assert.ok(org);
  assert.ok(graph.some((n) => n['@type'] === 'WebSite'));
  if (path !== '/') {
    const crumbs = graph.find(
      (n) => n['@type'] === 'BreadcrumbList',
    ).itemListElement;
    assert.equal(crumbs.at(-1).item, origin + path);
    crumbs.forEach((c, i) => assert.equal(c.position, i + 1));
  }
  if (path.startsWith('/vodici/'))
    assert.ok(
      graph.some(
        (n) =>
          n['@type'] === 'Article' && n.headline && n.author && n.datePublished,
      ),
    );
  if (path === '/' || path === '/servis-elektromotora')
    assert.ok(graph.some((n) => n['@type'] === 'Service' && n.provider));
  for (const a of tags('a')) {
    const href = attr(a, 'href');
    if (href?.startsWith('/')) links.add(href);
  }
  for (const el of [...tags('img'), ...tags('script'), ...tags('link')]) {
    const url = attr(el, 'src') ?? attr(el, 'href');
    if (url && !url.startsWith('http'))
      links.add(new URL(url, base + '/').pathname);
  }
}
for (const path of links) {
  const res = await fetch(base + path, { method: 'HEAD', redirect: 'manual' });
  assert.equal(res.status, 200, path);
}
const robots = await (await fetch(base + '/robots.txt')).text();
const staging = robots.includes('Disallow: /\n');
const home = await fetch(base);
if (staging) assert.match(home.headers.get('x-robots-tag') || '', /noindex/);
else {
  assert.ok(!home.headers.get('x-robots-tag'));
  assert.ok(robots.includes('Sitemap: ' + origin + '/sitemap.xml'));
}
const missing = await fetch(base + '/stranica-koja-ne-postoji');
assert.equal(missing.status, 404);
assert.match(await missing.text(), /noindex/);
for (const path of ['/cenovnik/', '/cenovnik/index.html', '/index.html']) {
  const r = await fetch(base + path + '?izvor=test', { redirect: 'manual' });
  assert.equal(r.status, 308);
  assert.equal(new URL(r.headers.get('location'), base).search, '?izvor=test');
}
console.log(
  'Verified ' +
    paths.length +
    ' HTML pages, ' +
    links.size +
    ' internal link/resource targets, JSON-LD, metadata, robots, sitemap, redirects and 404. Indexing mode: ' +
    (staging ? 'staging' : 'production'),
);
