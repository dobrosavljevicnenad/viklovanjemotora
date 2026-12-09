import { writeFile } from 'node:fs/promises';
import { pages, origin } from '../src/app/pages.ts';
const dir = 'dist/viklovanjemotora/browser/';
const production = process.env.CONTEXT === 'production';
await writeFile(
  dir + 'robots.txt',
  production
    ? 'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ' +
        origin +
        '/sitemap.xml\n'
    : 'User-agent: *\nDisallow: /\n',
);
await writeFile(
  dir + 'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    pages
      .map((p) => '<url><loc>' + origin + '/' + p.path + '</loc></url>')
      .join('') +
    '</urlset>\n',
);
await writeFile(
  dir + '_headers',
  production ? '' : '/*\n  X-Robots-Tag: noindex, nofollow\n',
);
await writeFile(
  dir + '_redirects',
  pages
    .map(
      (p) =>
        (p.path ? '/' + p.path : '') +
        '/index.html ' +
        (p.path ? '/' + p.path : '/') +
        ' 301!',
    )
    .join('\n') + '\n/index.csr.html / 301!\n',
);
if (/^[0-9a-f]{40}$/.test(process.env.COMMIT_REF || ''))
  await writeFile(dir + 'build-id.txt', process.env.COMMIT_REF + '\n');
