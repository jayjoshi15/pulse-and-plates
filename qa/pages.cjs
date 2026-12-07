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
  if (!file.startsWith(docs + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { response.writeHead(404).end(); return; }
  response.writeHead(200, {'content-type': types[path.extname(file)] || 'application/octet-stream'});
  fs.createReadStream(file).pipe(response);
 });
 return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function main() {
 const server = await serve();
 const root = 'http://127.0.0.1:' + server.address().port + base;
 let browser;
 try {
  browser = await chromium.launch({executablePath: process.env.PULSE_PLATES_CHROMIUM || '/usr/bin/chromium', headless: true});
  const context = await browser.newContext({viewport: {width: 390, height: 844}, locale: 'en-US', acceptDownloads: true});
  // Keep Google Fonts out of the test so it runs without internet access.
  await context.route(/fonts\.(googleapis|gstatic)\.com/, route => route.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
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
  await page.getByRole('button', {name: 'Open in calendar'}).click();
  await page.getByRole('button', {name: 'Mark lunch missed', exact: true}).click();
  await page.goto(root + '#settings');
  await page.getByLabel('Weight in kg').fill('72.5');
  await page.getByRole('button', {name: 'Save profile'}).click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', {name: 'Save a backup'}).click()]);
  const backupFile = await download.path();
  const backup = JSON.parse(fs.readFileSync(backupFile, 'utf8'));
  assert.equal(Object.values(JSON.parse(backup.data['ff-workout-sets']))[0].press[0].kg, 14);

  // Offline: the app shell, scripts and exercise images load from the cache.
  await context.setOffline(true);
  await page.goto(root + '#gym');
  await page.reload();
  await page.locator('h1').waitFor();
  await page.locator('[data-gym="4"]').click();
  for (const lift of await page.locator('[data-lift]').all()) await lift.evaluate(element => { element.open = true; element.querySelector('.reference-photos').open = true; element.querySelectorAll('img').forEach(img => { img.loading = 'eager'; }); });
  await page.waitForFunction(() => Array.from(document.querySelectorAll('.exercise-frames img')).every(img => img.complete && img.naturalWidth > 0));
  assert.equal(await page.locator('.exercise-frames img').count(), 10);
  await context.setOffline(false);

  // Reject structurally invalid backups before changing any saved records.
  await page.goto(root + '#settings');
  const stored = () => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  const before = await stored();
  const upload = data => page.locator('#import-file').setInputFiles({
   name: 'restore-test.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({...backup, data})),
  });
  for (const invalid of [
   {'ff-anchor':'12345'},
   {'ff-program-start':JSON.stringify('2026-02-30')},
   {'ff-labels':JSON.stringify({paneer:{1:'unknown'}})},
   {'ff-workout-sets':JSON.stringify({'2026-12-07':{press:[{reps:9,kg:'unknown'}]}})},
  ]) {
   await upload({...backup.data, ...invalid});
   await page.waitForFunction(() => /Choose a valid Pulse/.test(document.querySelector('#backup-status').textContent));
   assert.deepEqual(await stored(), before);
  }

  // Simulate a quota error at the write. The existing profile, calendar and sets must survive.
  await page.evaluate(() => {
   const setItem = Storage.prototype.setItem;
   Storage.prototype.setItem = function(key, value) {
    if (key === 'pulse-and-plates:records') throw new DOMException('Test quota failure', 'QuotaExceededError');
    return setItem.call(this, key, value);
   };
  });
  page.once('dialog', dialog => dialog.accept());
  await upload({...backup.data, 'ff-profile':JSON.stringify({weight:81,height:null})});
  await page.waitForFunction(() => /could not save the restored backup/.test(document.querySelector('#backup-status').textContent));
  assert.deepEqual(await stored(), before);
  await page.reload();

  // A successful restore replaces the app records and updates another open tab.
  await page.evaluate(() => localStorage.setItem('qa-unrelated', 'keep'));
  const other = await context.newPage();
  await other.goto(root + '#settings');
  page.once('dialog', dialog => dialog.accept());
  await Promise.all([
   other.waitForEvent('load'),
   page.waitForEvent('load'),
   upload({...backup.data, 'ff-profile':JSON.stringify({weight:81,height:null})}),
  ]);
  assert.equal(await other.getByLabel('Weight in kg').inputValue(), '81');
  assert.equal(await page.getByLabel('Weight in kg').inputValue(), '81');
  assert.equal(await page.evaluate(() => localStorage.getItem('qa-unrelated')), 'keep');
  await other.close();

  // Program dates and subsequent writes persist after a restore.
  await page.getByRole('button', {name: 'Start week 1 this week'}).click();
  await page.goto(root + '#gym');
  await page.reload();
  await page.locator('[data-gym="0"]').click();
  assert.match(await page.locator('[data-program-week]').innerText(), /Program week 1 of 12/);
  assert.match(await press.locator('.set-history').innerText(), /9 reps · 14 kg/);
  await page.getByRole('button', {name: 'Open in calendar'}).click();
  assert.equal(await page.getByRole('button', {name: 'Mark lunch missed', exact: true}).getAttribute('aria-pressed'), 'true');

  assert.deepEqual(errors, []);
  console.log('PASS: GitHub Pages path, offline reload and images, 390 px views, backup export and restore, rejection of invalid records, quota recovery, cross-tab refresh, and saves after restore.');
 } finally {
  await browser?.close();
  server.close();
 }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
