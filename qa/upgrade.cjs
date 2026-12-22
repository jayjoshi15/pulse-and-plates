// Installs the previously published build, records data with it, then deploys the working tree at the same
// address. Records must survive the service-worker upgrade unchanged, the old cache must go, and the new build
// must reopen offline. Run: node qa/upgrade.cjs [git ref] (default origin/main, or PULSE_PLATES_BASE).
// Set PULSE_PLATES_CHROMIUM and PULSE_PLATES_PLAYWRIGHT as for browser.cjs.
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require(process.env.PULSE_PLATES_PLAYWRIGHT || 'playwright-core');

const repo = path.resolve(__dirname, '..');
const current = path.join(repo, 'docs');
const base = process.argv[2] || process.env.PULSE_PLATES_BASE || 'origin/main';
const prefix = '/pulse-and-plates/';
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};

const previous = fs.mkdtempSync(path.join(os.tmpdir(), 'pulse-plates-previous-'));
execFileSync('sh', ['-c', 'git -C "$1" archive "$2" docs | tar -x -C "$3"', 'archive', repo, base, previous]);
let docs = path.join(previous, 'docs');
let trackUpgrade = false;
const upgradePhotoFetches = [];

const server = http.createServer((request, response) => {
 const url = new URL(request.url, 'http://localhost');
 if (!url.pathname.startsWith(prefix)) { response.writeHead(404).end(); return; }
 const rel = decodeURIComponent(url.pathname.slice(prefix.length)) || 'index.html';
 // Photos new in this build have to be downloaded; ones the old build already had must come from the cache.
 if (trackUpgrade && /^assets\/(meals|figures)\/.*\.webp$/.test(rel) && fs.existsSync(path.join(previous, 'docs', rel))) upgradePhotoFetches.push(rel);
 const file = path.resolve(docs, rel);
 if (!file.startsWith(docs + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { response.writeHead(404).end(); return; }
 response.writeHead(200, {'content-type': types[path.extname(file)] || 'application/octet-stream'});
 fs.createReadStream(file).pipe(response);
});

async function main() {
 await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
 const root = 'http://127.0.0.1:' + server.address().port + prefix;
 const browser = await chromium.launch({executablePath: process.env.PULSE_PLATES_CHROMIUM || '/usr/bin/chromium', headless: true});
 try {
  const context = await browser.newContext({viewport: {width: 390, height: 844}, locale: 'en-US', timezoneId: 'UTC'});
  await context.route(/fonts\.(googleapis|gstatic)\.com/, route => route.abort());
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date('2026-12-07T12:00:00Z'));
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  await page.goto(root);
  await page.evaluate(() => navigator.serviceWorker.ready);
  const oldCaches = await page.evaluate(() => caches.keys());
  // Record shapes written by earlier releases, including a four-meal calendar entry, plus a set logged in the old UI.
  await page.evaluate(() => {
   localStorage.setItem('ff-log', JSON.stringify({'2026-11-20':{0:'done',2:'done',4:'missed'},'2026-12-01':{scheduleVersion:2,0:'done',breakfastId:'nutsdahi',4:'done'}}));
   localStorage.setItem('ff-profile', JSON.stringify({weight:70,height:172}));
   localStorage.setItem('ff-addon', JSON.stringify('milk'));
   localStorage.setItem('ff-labels', JSON.stringify({paneer:{1:280,2:18}}));
   localStorage.setItem('ff-program-start', JSON.stringify('2026-11-30'));
   localStorage.setItem('ff-groceries', JSON.stringify({0:{dahi:true}}));
   localStorage.setItem('ff-checkin', JSON.stringify({'2026-12-06':{weight:70.1,waist:81.5,minutes:35}}));
  });
  await page.goto(root + '#gym');
  await page.locator('[data-gym="0"]').click();
  if (await page.locator('[data-lift-sheet="press"]').count()) await page.locator('[data-lift-sheet="press"]').first().click();
  const press = page.locator('[data-lift="press"]');
  await press.getByLabel('Reps', {exact: true}).fill('11');
  await press.locator('[name="load"]').fill('15');
  await press.locator('form[data-set-lift] button[type="submit"]').click();
  if (await page.locator('#sheet[open]').count()) { await page.keyboard.press('Escape'); await page.locator('#sheet').waitFor({state: 'hidden'}); }
  const records = () => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).sort().map(key => [key, localStorage.getItem(key)])));
  const before = await records();

  // Deploy the working tree at the same address. The new worker installs, takes over, reuses cached media without re-downloading unchanged photos, and clears the old shell cache.
  docs = current;
  trackUpgrade = true;
  const swSrc = fs.readFileSync(path.join(current, 'sw.js'), 'utf8');
  const version = swSrc.match(/const version = '(\w+)'/)[1];
  const mediaVersion = swSrc.match(/const mediaVersion = '(\w+)'/)?.[1];
  const expectedCaches = ['pulse-and-plates:' + root + ':' + version, ...(mediaVersion ? ['pulse-and-plates:' + root + ':media:' + mediaVersion] : [])].sort();
  await page.reload();
  const upgraded = name => name.endsWith(':' + version);
  for (let tries = 0; tries < 40; tries++) {
   const names = (await page.evaluate(() => caches.keys())).sort();
   if (names.length === expectedCaches.length && names.every((n, i) => n === expectedCaches[i])) break;
   await new Promise(resolve => setTimeout(resolve, 250));
  }
  await page.reload();
  assert.deepEqual(await records(), before);
  const newCaches = (await page.evaluate(() => caches.keys())).sort();
  assert.deepEqual(newCaches, expectedCaches);
  assert.ok(!oldCaches.some(upgraded), 'The base build must use an older cache version');
  // Only pictures that are new or redrawn since the old release may download again, and a redrawn one must replace the old copy.
  const changed = file => !fs.existsSync(path.join(previous, 'docs', file)) || !fs.readFileSync(path.join(previous, 'docs', file)).equals(fs.readFileSync(path.join(current, file)));
  const refetched = upgradePhotoFetches;
  assert.deepEqual(refetched.filter(file => !changed(file)), [], 'Upgrade must reuse unchanged cached photos instead of re-downloading');
  for (const file of fs.readdirSync(path.join(current, 'assets/figures')).map(name => 'assets/figures/' + name).filter(changed)) {
   const size = await page.evaluate(async url => { for (let i = 0; i < 40; i++) { const hit = await caches.match(url); if (hit) return (await hit.arrayBuffer()).byteLength; await new Promise(resolve => setTimeout(resolve, 250)); } return 0; }, root + file);
   assert.equal(size, fs.statSync(path.join(current, file)).size, file + ' still shows the old picture after the update');
  }
  trackUpgrade = false;

  await page.goto(root + '#settings');
  assert.equal(await page.locator('#profile-summary').innerText(), '70 kg · 172 cm');
  await page.locator('[data-settings-sheet="labels"]').click();
  assert.equal(await page.locator('#sheet [name="paneer-1"]').inputValue(), '280');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.goto(root + '#plan');
  await page.locator('[data-meal-options]').click();
  assert.equal(await page.locator('#sheet #addon-select').inputValue(), 'milk');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.goto(root + '#tracker');
  await page.locator('[data-cal-scope="month"]').click();
  await page.locator('[data-cal-step="-1"]').click();
  await page.locator('.cal [data-date="2026-11-20"]').click();
  await page.locator('[data-day-sheet="meals"]').click();
  assert.equal(await page.locator('#sheet').getByRole('button', {name: 'Mark snack done'}).getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#sheet').getByRole('button', {name: 'Mark workout missed'}).getAttribute('aria-pressed'), 'true');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.goto(root + '#gym');
  // The date chosen in Calendar carries over to Gym; the calendar's Today goes back to this week.
  await page.locator('[data-cal-today]').click();
  await page.locator('[data-gym="0"]').click();
  assert.match(await page.locator('[data-program-week]').innerText(), /Program week 2/i);
  await page.locator('[data-lift-sheet="press"]').first().click();
  assert.match(await page.locator('#sheet [data-lift="press"] .set-history').innerText(), /11 reps · 15 kg/);
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  // After switching to pounds, the old kg set shows in lb, and the saved set itself stays in kg.
  await page.goto(root + '#settings');
  await page.locator('[data-settings-sheet="gym"]').click();
  await page.locator('#sheet #unit-select').selectOption('lb');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.goto(root + '#gym');
  await page.locator('[data-gym="0"]').click();
  await page.locator('[data-lift-sheet="press"]').first().click();
  assert.match(await page.locator('#sheet [data-lift="press"] .set-history').innerText(), /11 reps · 33\.1 lb/);
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem('ff-workout-sets')))['2026-12-07'].press[0].kg, 15);
  await page.goto(root);
  await page.locator('.rings-card').waitFor();
  await page.getByRole('link',{name:'Progress',exact:true}).first().click();
  await page.locator('.ah-pill[data-progress-view="body"]').click();
  await page.locator('main [data-measure="waist"]').waitFor();
  assert.match(await page.locator('main [data-measure="waist"]').innerText(),/81\.5 cm/);
  await page.goto(root);

  await context.setOffline(true);
  await page.reload();
  await page.locator('.rings-card').waitFor();
  await page.goto(root + '#plan');
  await page.locator('.ui-row-thumb img.meal-photo').first().waitFor();
  assert.ok(await page.locator('.ui-row-thumb img.meal-photo').first().evaluate(img => img.complete && img.naturalWidth > 0), 'Meal photos open offline');
  await context.setOffline(false);
  assert.deepEqual(errors, []);
  console.log('PASS: upgraded from ' + base + ' (' + oldCaches.map(name => name.split(':').pop()).join(', ') + ') to cache ' + version + ' with every record unchanged, legacy calendar marks, label values, add-on, set history and program week intact, kg sets shown in lb after a unit switch, and an offline reopen.');
 } finally {
  await browser.close();
  server.close();
  fs.rmSync(previous, {recursive: true, force: true});
 }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
