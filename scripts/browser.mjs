import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const root =
  process.argv[2] || process.env.AUDIT_URL || 'http://127.0.0.1:4000';
const browser = process.env.CDP_URL
  ? await chromium.connectOverCDP(process.env.CDP_URL)
  : await chromium.launch({
      channel: process.env.BROWSER_CHANNEL || 'chrome',
      headless: true,
    });
const errors = [],
  trackers = [];
await mkdir('.tmp/screens', { recursive: true });
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error' || /NG05\d+/.test(msg.text()))
      errors.push(msg.text());
  });
  page.on('request', (req) => {
    if (/googletagmanager|google-analytics/.test(req.url()))
      trackers.push(req.url());
  });
  const xml = await (await fetch(root + '/sitemap.xml')).text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(
    (m) => new URL(m[1]).pathname,
  );
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const url of urls) {
      await page.goto(root + url, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        url + ' overflows at ' + width,
      );
      if (width === 390 || url === '/') {
        await page.addScriptTag({
          path: require.resolve('axe-core/axe.min.js'),
        });
        const results = await page.evaluate(() =>
          window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
          }),
        );
        assert.deepEqual(
          results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          [],
          url + ' accessibility at ' + width,
        );
      }
      if (url === '/' || url === '/kontakt')
        await page.screenshot({
          path:
            '.tmp/screens/' +
            (url === '/' ? 'home' : 'kontakt') +
            '-' +
            width +
            '.png',
          fullPage: true,
        });
    }
  }
  await page.goto(root);
  await page.getByRole('button', { name: 'Otvori meni' }).click();
  await page
    .getByRole('navigation', { name: 'Glavna navigacija' })
    .getByText('Cena viklovanja')
    .click();
  assert.ok(page.url().endsWith('/cenovnik'));
  await page.goto(root);
  await page.locator('summary').filter({ hasText: 'Monofazni motor' }).click();
  await page.locator('a[href="/kontakt?tip=monofazni"]').click();
  assert.equal(
    await page.locator('select[name=type]').inputValue(),
    'monofazni',
  );
  assert.ok(await page.locator('a[href^="tel:"]').count());
  assert.ok(await page.locator('a[href^="mailto:"]').count());
  await page.locator('button[type=submit]').click();
  assert.equal(
    await page.locator('form').evaluate((f) => f.checkValidity()),
    false,
  );
  await page.locator('[name=fault]').fill('Motor se zaustavlja pri radu.');
  await page.locator('[name=contact]').fill('neispravan');
  await page.locator('button[type=submit]').click();
  await page
    .getByText('Unesite ispravan telefon ili e-mail.')
    .waitFor({ timeout: 5000 })
    .catch(async (error) => {
      console.error({
        url: page.url(),
        errors,
        invalid: await page
          .locator('form :invalid')
          .evaluateAll((nodes) => nodes.map((n) => n.name)),
        feedback: await page.locator('.feedback').allTextContents(),
      });
      throw error;
    });
  assert.deepEqual(errors, []);
  assert.deepEqual(trackers, []);
  console.log(
    'Passed browser checks at 1440, 768 and 390 px, axe checks, menu, motor selection, validation, console and consent defaults.',
  );
} finally {
  await browser.close();
}
