import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const site = 'https://viklovanjemotora.netlify.app';
const revision = process.env.GITHUB_SHA;
let last = 'No response';
for (let attempt = 0; attempt < 15; attempt++) {
  try {
    const response = await fetch(site + '/build-id.txt?rev=' + revision, {
      signal: AbortSignal.timeout(5000),
    });
    last = 'release marker HTTP ' + response.status;
    if (response.ok && (await response.text()).trim() === revision) {
      const home = await fetch(site);
      assert.equal(home.status, 200);
      assert.match(await home.text(), /Djordjevic/);
      const contact = await fetch(site + '/kontakt?tip=monofazni');
      assert.equal(contact.status, 200);
      assert.match(
        await contact.text(),
        /<option[^>]*value="monofazni"[^>]*selected/,
      );
      const robots = await fetch(site + '/robots.txt');
      assert.match(await robots.text(), /Sitemap:/);
      const apex = 'https://viklovanjemotora.rs';
      const page = await fetch(apex);
      assert.equal(page.status, 200);
      const html = await page.text();
      const icon = '/media/logo-motora.png';
      const preview = '/media/bakarni-namotaji-statora.jpg';
      assert.ok(html.includes('property="og:image" content="' + apex + preview + '"'));
      assert.ok(html.includes('href="' + icon + '"'));
      assert.ok(html.includes('src="' + icon + '"'));
      for (const [path, type] of [[icon, 'image/png'], [preview, 'image/jpeg']]) {
        const response = await fetch(apex + path);
        assert.equal(response.status, 200);
        assert.equal(response.headers.get('content-type')?.split(';')[0], type);
        const source = await readFile(new URL('../public' + path, import.meta.url));
        assert.deepEqual(Buffer.from(await response.arrayBuffer()), source);
      }
      console.log('Public homepage, logo and sharing image verified at ' + apex);
      const filename = 'google4f2f48090299a2b2.html';
      const url = 'https://viklovanjemotora.rs/' + filename;
      const verification = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(10000) });
      assert.equal(verification.status, 200, url + ' HTTP ' + verification.status);
      const original = await readFile(new URL('../public/' + filename, import.meta.url));
      assert.deepEqual(Buffer.from(await verification.arrayBuffer()), original);
      console.log('Google verification file matches the original at ' + url);
      const missing = await fetch(site + '/provera-nepostojeca-stranica');
      assert.equal(missing.status, 404);
      console.log(
        'Live Netlify deploy verified at ' + site + ' for ' + revision,
      );
      process.exit(0);
    }
  } catch (error) {
    last = error.message;
  }
  await new Promise((resolve) => setTimeout(resolve, 8000));
}
throw new Error('Public Netlify verification pending: ' + last);
