// Serves docs/ at the GitHub Pages project path and checks a fresh load, offline use and backup restore
// with real browser storage. Run: node qa/pages.cjs (set PULSE_PLATES_CHROMIUM and PULSE_PLATES_PLAYWRIGHT as for browser.cjs).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require(process.env.PULSE_PLATES_PLAYWRIGHT || 'playwright-core');

const docs = path.resolve(__dirname, '../docs');
const base = '/pulse-and-plates/';
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json','.json':'application/json','.md':'text/markdown'};

function serve() {
 const server = http.createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (!url.pathname.startsWith(base)) { response.writeHead(404).end(); return; }
  const relative = decodeURIComponent(url.pathname.slice(base.length)) || 'index.html';
  const file = path.resolve(docs, relative);
  if (!file.startsWith(docs) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { response.writeHead(404).end(); return; }
  response.writeHead(200, {'content-type': types[path.extname(file)] || 'application/octet-stream'});
  fs.createReadStream(file).pipe(response);
 });
 return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function main() {
 const server = await serve();
 const root = 'http://127.0.0.1:' + server.address().port + base;
 const browser = await chromium.launch({executablePath: process.env.PULSE_PLATES_CHROMIUM || '/usr/bin/chromium', headless: true});
 try {
  const context = await browser.newContext({viewport: {width: 390, height: 844}, locale: 'en-US', acceptDownloads: true});
  // Keep Google Fonts out of the test so it runs without internet access.
  await context.route(/fonts\.(googleapis|gstatic)\.com/, route => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  // Fresh load with empty storage: the page must render past the logo (the earlier `top` startup bug).
  await page.goto(root);
  await page.locator('h1').waitFor();
  assert.match(await page.locator('h1').innerText(), /Eat well/);
  assert.equal(await page.locator('.daily-meals .meal').count(), 3);

  // Service worker: registered under the project path, controls the page after a reload, and caches this version.
  const version = fs.readFileSync(path.join(docs, 'sw.js'), 'utf8').match(/const version = '(\w+)'/)[1];
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  assert.equal(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)), true);
  const caches = await page.evaluate(() => caches.keys());
  assert.deepEqual(caches, ['pulse-and-plates:' + root + ':' + version]);

  // Every view fits a 390 px screen.
  for (const view of ['plan', 'recipes', 'prep', 'gym', 'supplements', 'tracker', 'settings']) {
   await page.goto(root + '#' + view);
   await page.locator('h1').waitFor();
   assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, view);
  }

  // Log a set, then back it up.
  await page.goto(root + '#gym');
  await page.locator('[data-gym="0"]').click();
  const press = page.locator('[data-lift="press"]');
  await press.getByLabel('Reps', {exact: true}).fill('9');
  await press.getByLabel('Load in kg').fill('14');
  await press.getByRole('button', {name: 'Save set'}).click();
  await page.goto(root + '#settings');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', {name: 'Save a backup'}).click()]);
  const backupFile = await download.path();
  const backup = JSON.parse(fs.readFileSync(backupFile, 'utf8'));
  assert.equal(Object.values(JSON.parse(backup.data['ff-workout-sets']))[0].press[0].kg, 14);

  // Offline: the app shell, scripts and exercise images load from the cache.
  await context.setOffline(true);
  await page.goto(root + '#gym');
  await page.locator('[data-gym="4"]').click();
  for (const lift of await page.locator('[data-lift]').all()) await lift.evaluate(element => { element.open = true; element.querySelector('.reference-photos').open = true; element.querySelectorAll('img').forEach(img => { img.loading = 'eager'; }); });
  await page.waitForFunction(() => Array.from(document.querySelectorAll('.exercise-frames img')).every(img => img.complete && img.naturalWidth > 0));
  assert.equal(await page.locator('.exercise-frames img').count(), 10);
  await context.setOffline(false);

  // Restore: clear storage, import the backup and find the logged set again.
  await page.goto(root + '#settings');
  await page.evaluate(() => localStorage.clear());
  page.once('dialog', dialog => dialog.accept());
  await Promise.all([page.waitForEvent('load'), page.locator('#import-file').setInputFiles(backupFile)]);
  const logged = await page.evaluate(() => JSON.parse(localStorage.getItem('ff-workout-sets')));
  assert.equal(Object.values(logged)[0].press[0].reps, 9);

  assert.deepEqual(errors, []);
  console.log('PASS: GitHub Pages path over HTTP: fresh load, service worker and versioned cache, offline gym images, 390 px views, and backup export and restore.');
 } finally {
  await browser.close();
  server.close();
 }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
