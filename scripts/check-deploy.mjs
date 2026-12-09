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
