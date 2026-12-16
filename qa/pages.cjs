// Serves docs/ at the GitHub Pages project path and checks a fresh load, offline use and backup restore
// with real browser storage. Run: node qa/pages.cjs (set PULSE_PLATES_CHROMIUM and PULSE_PLATES_PLAYWRIGHT as for browser.cjs).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require(process.env.PULSE_PLATES_PLAYWRIGHT || 'playwright-core');

const docs = path.resolve(__dirname, '../docs');
const base = '/pulse-and-plates/';
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json','.json':'application/json','.md':'text/markdown','.glb':'model/gltf-binary'};

let stallNav = false;
const stalledResponses = [];
function serve() {
 const server = http.createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (!url.pathname.startsWith(base)) { response.writeHead(404).end(); return; }
  const relative = decodeURIComponent(url.pathname.slice(base.length)) || 'index.html';
  if (stallNav && relative === 'index.html') { stalledResponses.push(response); return; }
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
  const context = await browser.newContext({viewport: {width: 390, height: 844}, locale: 'en-US', timezoneId: 'UTC', acceptDownloads: true});
  // The app is self-contained: no fonts, scripts or images from other hosts.
  const external = [];
  context.on('request', request => { if (!request.url().startsWith(root) && !request.url().startsWith('data:') && !request.url().startsWith('blob:')) external.push(request.url()); });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date('2026-12-07T12:00:00Z'));
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  // Fresh load opens Today with three base meals, the workout, three rings and the four-tab bar.
  await page.goto(root);
  await page.locator('h1').waitFor();
  assert.match(await page.locator('h1').innerText(), /Good afternoon/);
  assert.equal(await page.locator('.task').count(), 4);
  assert.equal(await page.locator('.rings-card .ring-legend li').count(), 3);
  assert.equal(await page.locator('.week-strip .strip-day').count(), 7);
  assert.equal(await page.locator('.week-strip [aria-current="date"]').getAttribute('data-open-date'), '2026-12-07');
  assert.equal(await page.locator('#tabbar a').count(), 4);
  assert.equal(await page.locator('#tabbar a[aria-current]').innerText(), 'Today');

  // Service worker: registered under the project path, controls the page after a reload, and caches core + media versions.
  const swSrc = fs.readFileSync(path.join(docs, 'sw.js'), 'utf8');
  const version = swSrc.match(/const version = '(\w+)'/)[1];
  const mediaVersion = swSrc.match(/const mediaVersion = '(\w+)'/)[1];
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  assert.equal(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)), true);
  const caches = (await page.evaluate(() => caches.keys())).sort();
  assert.deepEqual(caches, ['pulse-and-plates:' + root + ':' + version, 'pulse-and-plates:' + root + ':media:' + mediaVersion].sort());

  // Every view fits a 390 px screen.
  for (const view of ['today', 'plan', 'recipes', 'prep', 'gym', 'progress', 'supplements', 'tracker', 'ask', 'settings', 'more']) {
   await page.goto(root + '#' + view);
   await page.locator('h1').waitFor();
   assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, view);
  }

  // Log a set, then back it up.
  await page.goto(root + '#gym');
  await page.locator('[data-gym="0"]').click();
  await page.locator('[data-lift-sheet="press"]').click();
  const press = page.locator('#sheet [data-lift="press"]');
  await press.getByLabel('Reps', {exact: true}).fill('9');
  await press.getByLabel('Load in kg').fill('14');
  await press.getByRole('button', {name: 'Save set'}).click();
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.locator('[data-gym-options]').click();
  await page.locator('#sheet').getByRole('button', {name: 'Open in calendar'}).click();
  await page.locator('[data-day-sheet="meals"]').click();
  await page.locator('#sheet').getByRole('button', {name: 'Mark lunch missed', exact: true}).click();
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});

  // Record a completed day, then keep the partial current day out of the average.
  await page.locator('[data-cal-month-sheet]').click();
  await page.locator('#sheet .cal-day[data-date="2026-12-06"]').click();
  await page.locator('[data-day-sheet="calories"]').click();
  const eaten = page.locator('#sheet').getByLabel('Calories eaten (kcal)', {exact: true});
  const burned = page.locator('#sheet').getByLabel('Total calories burned (kcal)', {exact: true});
  const saveCalories = page.locator('#sheet').getByRole('button', {name: 'Save calories', exact: true});
  await page.locator('#sheet').getByRole('button', {name: /Use plan estimate/}).click();
  assert.ok(Number(await eaten.inputValue()) > 0);
  await eaten.fill('2100');
  await burned.fill('2200');
  assert.match(await page.locator('#sheet #calorie-result').innerText(), /100 kcal below/);
  await saveCalories.click();
  assert.match(await page.locator('#sheet .calorie-week').innerText(), /1 of the last 7 completed days/);
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.locator('[data-cal-month-sheet]').click();
  await page.locator('#sheet .cal-day[data-date="2026-12-07"]').click();
  await page.locator('[data-day-sheet="calories"]').click();
  await burned.fill('1000');
  await saveCalories.click();
  assert.match(await page.locator('#sheet #calorie-result').innerText(), /Enter both totals/);
  assert.match(await page.locator('#sheet .calorie-week').innerText(), /2,200 kcal/);
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.goto(root + '#plan');
  await page.locator('[data-plan-picker]').click();
  await page.locator('#sheet').getByRole('button', {name: 'Week 1', exact: true}).click();
  await page.locator('#sheet').getByRole('button', {name: 'Mon', exact: true}).click();
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.locator('[data-plan-nutrition]').click();
  assert.match(await page.locator('#sheet [data-plan-calories]').innerText(), /This plan has 1,958 kcal\. That is 242 kcal below the target\./);
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.locator('[data-meal-options]').click();
  await page.locator('#sheet').getByLabel('Daily add-on', {exact: true}).selectOption('nuts');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.locator('[data-plan-nutrition]').click();
  assert.match(await page.locator('#sheet [data-plan-calories]').innerText(), /This plan has 2,199 kcal\. That matches the target\./);
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.locator('[data-meal-options]').click();
  await page.locator('#sheet').getByLabel('Daily add-on', {exact: true}).selectOption('none');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});

  // A check-in saved on Today persists, appears on the calendar date and in the trends.
  await page.goto(root + '#today');
  await page.locator('[data-today-sheet="checkin"]').click();
  const checkin = page.locator('#sheet #checkin');
  await checkin.getByLabel('Weight (kg)').fill('70.4');
  await checkin.getByLabel('Top (systolic)').fill('121');
  await checkin.getByLabel('Bottom (diastolic)').fill('79');
  await checkin.getByText('Chest and arm measurements', {exact:true}).click();
  await checkin.getByLabel('Chest (cm)', {exact:true}).fill('94.5');
  await checkin.getByLabel('Left upper arm (cm)', {exact:true}).fill('31');
  await checkin.getByLabel('Right upper arm (cm)', {exact:true}).fill('31.5');
  await checkin.getByRole('button', {name: 'Save check-in'}).click();
  await page.waitForFunction(() => /Check-in saved\. Elevated/.test(document.querySelector('#sheet #checkin [role="status"]').textContent));
  assert.equal(await checkin.locator('.checkin-status').isVisible(), true);
  await page.reload();
  assert.match(await page.locator('[data-today-sheet="checkin"]').innerText(), /70\.4 kg · 121\/79 mm Hg/);
  await page.locator('[data-today-sheet="checkin"]').click();
  assert.equal(await page.locator('#sheet #checkin').getByLabel('Weight (kg)').inputValue(), '70.4');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.locator('#tabbar a[href="#progress"]').click();
  await page.locator('[data-progress-sheet="bp"]').click();
  assert.match(await page.locator('#sheet .chart-plot[aria-label^="Blood pressure"]').getAttribute('aria-label'), /Top 121, Bottom 79 mm Hg/);
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.locator('[data-progress-sheet="body"]').click();
  await page.locator('#sheet [data-measure="chest"]').click();
  assert.match(await page.locator('#sheet [data-measure="chest"]').innerText(), /94\.5 cm/);
  assert.match(await page.locator('#sheet .chart-plot[aria-label^="Chest"]').getAttribute('aria-label'), /Chest 94\.5 cm/);
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.locator('[data-progress-options]').click();
  await page.locator('#sheet').getByLabel('Time range').selectOption('28');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.locator('[data-progress-sheet="bp"]').click();
  assert.match(await page.locator('#sheet .chart-plot[aria-label^="Blood pressure"]').getAttribute('aria-label'), /in the last 4 weeks/);
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.setViewportSize({width:320,height:760});
  await page.locator('[data-progress-sheet="lifts"]').click();
  const history = page.locator('#sheet [aria-labelledby="lift-history-title"]');
  const liftData = history.locator('.chart-data').filter({has: page.locator('th', {hasText: 'kg × reps'})}).last();
  await liftData.locator('summary').click();
  assert.match(await liftData.locator('table').innerText(), /14\.0 kg × 9\s+126\.0/);
  await history.locator('#bests summary').click();
  assert.match(await history.locator('#bests table').innerText(), /Flat dumbbell chest press\s+9 reps · 14 kg\s+Dec 7/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.setViewportSize({width:390,height:844});
  await page.locator('[data-progress-sheet="body"]').click();
  await page.locator('#sheet').getByRole('button', {name:'Log measurements', exact:true}).click();
  await page.waitForFunction(() => document.activeElement.name==='chest');
  await page.goto(root + '#tracker');
  await page.locator('.cal-day[data-date="2026-12-07"]').click();
  await page.locator('[data-day-sheet="checkin"]').click();
  assert.equal(await page.locator('#sheet [data-checkin="2026-12-07"]').getByLabel('Top (systolic)').inputValue(), '121');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});

  await page.goto(root + '#settings');
  await page.locator('[data-settings-sheet="profile"]').click();
  await page.locator('#sheet').getByLabel('Weight in kg').fill('72.5');
  await page.locator('#sheet').getByRole('button', {name: 'Save profile'}).click();
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.locator('[data-settings-sheet="backup"]').click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#sheet').getByRole('button', {name: 'Save JSON backup'}).click()]);
  const backupFile = await download.path();
  const backup = JSON.parse(fs.readFileSync(backupFile, 'utf8'));
  assert.equal(Object.values(JSON.parse(backup.data['ff-workout-sets']))[0].press[0].kg, 14);
  assert.deepEqual(JSON.parse(backup.data['ff-calories'])['2026-12-06'], {intake:2100,burn:2200});
  assert.deepEqual(JSON.parse(backup.data['ff-checkin'])['2026-12-07'], {weight:70.4,chest:94.5,leftArm:31,rightArm:31.5,systolic:121,diastolic:79});
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});

  // Offline: the app shell, scripts, figure posters and meal photos load from the cache.
  await context.setOffline(true);
  await page.goto(root + '#gym');
  await page.reload();
  await page.locator('h1').waitFor();
  await page.locator('[data-gym="4"]').click();
  const liftCount = await page.locator('[data-lift-sheet]').count();
  assert.equal(liftCount, 7);
  await page.locator('[data-lift-sheet="pullUp"]').click();
  await page.locator('#sheet .how-to>summary').click();
  await page.waitForFunction(() => Array.from(document.querySelectorAll('#sheet .figure-stage img')).every(img => img.complete && img.naturalWidth > 0));
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  const offlineFiles = [
   ...['figures', 'meals'].flatMap(folder => fs.readdirSync(path.join(docs, 'assets', folder)).filter(name => name.endsWith('.webp')).map(name => 'assets/' + folder + '/' + name)),
   ...fs.readdirSync(path.join(docs, 'assets', 'meals', 'thumbs')).filter(name => name.endsWith('.webp')).map(name => 'assets/meals/thumbs/' + name),
  ];
  const offlineImages = await page.evaluate(async files => Promise.all(files.map(file => fetch(file).then(response => response.ok, () => false))), offlineFiles);
  assert.equal(offlineFiles.length, 116);
  assert.ok(offlineImages.every(Boolean), JSON.stringify(offlineImages));
  await context.setOffline(false);

  // Reject structurally invalid backups before changing any saved records.
  await page.goto(root + '#settings');
  await page.locator('[data-settings-sheet="backup"]').click();
  const stored = () => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  const before = await stored();
  const upload = data => page.locator('#sheet #import-file').setInputFiles({
   name: 'restore-test.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({...backup, data})),
  });
  for (const invalid of [
   {'ff-anchor':'12345'},
   {'ff-program-start':JSON.stringify('2026-02-30')},
   {'ff-program-start':JSON.stringify({date:'2026-12-08',tuesdayStarts:['2026-12-07']})},
   {'ff-labels':JSON.stringify({paneer:{1:'unknown'}})},
   {'ff-workout-sets':JSON.stringify({'2026-12-07':{press:[{reps:9,kg:'unknown'}]}})},
   {'ff-calories':JSON.stringify({'2026-12-06':{intake:2100,burn:-1}})},
   {'ff-checkin':JSON.stringify({'2026-12-07':{systolic:121}})},
   {'ff-checkin':JSON.stringify({'2026-12-07':{leftArm:'unknown'}})},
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
  await page.locator('[data-settings-sheet="backup"]').click();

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
  await other.locator('[data-settings-sheet="profile"]').click();
  assert.equal(await other.locator('#sheet').getByLabel('Weight in kg').inputValue(), '81');
  await page.locator('[data-settings-sheet="profile"]').click();
  assert.equal(await page.locator('#sheet').getByLabel('Weight in kg').inputValue(), '81');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  assert.equal(await page.evaluate(() => localStorage.getItem('qa-unrelated')), 'keep');
  await other.close();

  // Program dates and subsequent writes persist after a restore.
  await page.locator('[data-settings-sheet="goal"]').click();
  await page.locator('#sheet').getByRole('button', {name: 'Start week 1 today'}).click();
  await page.goto(root + '#gym');
  await page.reload();
  await page.locator('[data-gym="0"]').click();
  assert.match(await page.locator('[data-program-week]').innerText(), /Program week 1/i);
  await page.locator('[data-lift-sheet="press"]').click();
  assert.match(await press.locator('.set-history').innerText(), /9 reps · 14 kg/);
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.locator('[data-gym-options]').click();
  await page.locator('#sheet').getByRole('button', {name: 'Open in calendar'}).click();
  await page.locator('[data-day-sheet="meals"]').click();
  assert.equal(await page.locator('#sheet').getByRole('button', {name: 'Mark lunch missed', exact: true}).getAttribute('aria-pressed'), 'true');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.locator('[data-day-sheet="calories"]').click();
  assert.equal(await burned.inputValue(), '1000');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});
  await page.locator('[data-cal-month-sheet]').click();
  await page.locator('#sheet .cal-day[data-date="2026-12-06"]').click();
  await page.locator('[data-day-sheet="calories"]').click();
  assert.equal(await eaten.inputValue(), '2100');
  assert.match(await page.locator('#sheet #calorie-result').innerText(), /100 kcal below/);
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});

  await page.locator('[data-cal-month-sheet]').click();
  await page.locator('#sheet .cal-day[data-date="2026-12-07"]').click();
  await page.locator('[data-day-sheet="checkin"]').click();
  assert.equal(await page.locator('#sheet [data-checkin="2026-12-07"]').getByLabel('Weight (kg)').inputValue(), '70.4');
  await page.locator('#sheet').getByText('Chest and arm measurements', {exact:true}).click();
  assert.equal(await page.locator('#sheet').getByLabel('Right upper arm (cm)', {exact:true}).inputValue(), '31.5');
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state: 'hidden'});

  // P1-8 & P1-10: Today must not fetch Three.js on cold launch; Play rep lazy-loads it and works offline; stalled network falls back to cached shell within 3s.
  {
   const seen3d = [];
   const onReq = req => { if (/three\.module|athlete3d|athlete\.glb/i.test(req.url())) seen3d.push(req.url()); };
   page.on('request', onReq);
   await page.goto(root + '#today');
   await page.locator('.rings-card').waitFor();
   assert.equal(seen3d.length, 0, 'Today must not eagerly load Three.js or athlete3d: ' + seen3d.join(', '));
   page.off('request', onReq);

   // Play rep lazy-loads athlete3d.js on first demand.
   await page.goto(root + '#gym');
   await page.locator('[data-gym="0"]').click();
   await page.locator('[data-lift-sheet="press"]').click();
   await page.locator('#sheet .how-to>summary').click();
   await page.locator('#sheet [data-figure-play]').click();
   await page.waitForFunction(() => typeof window.createAthlete3D === 'function');
   await page.keyboard.press('Escape');
   await page.locator('#sheet').waitFor({state: 'hidden'});

   // Stalled network on navigation falls back to cached shell inside ~2.5s (assert <= 4.5s).
   const stallPage = await context.newPage();
   stallNav = true;
   try {
    const t0 = Date.now();
    await stallPage.goto(root, {waitUntil: 'domcontentloaded', timeout: 8000});
    await stallPage.locator('h1').waitFor({timeout: 5000});
    const elapsed = Date.now() - t0;
    assert.ok(elapsed >= 2000 && elapsed < 4500, 'Cached shell should appear after ~2.5s timeout on stalled network, took ' + elapsed + 'ms');
   } finally {
    stallNav = false;
    while (stalledResponses.length) { try { stalledResponses.pop().destroy(); } catch {} }
    await stallPage.close();
   }
  }

  // A Tuesday start uses the phone's date for the workout and the calendar log.
  const starter = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'en-US',timezoneId:'UTC'});
  const starterErrors = [];
  starter.on('pageerror', error => starterErrors.push(error.message));
  await starter.clock.setFixedTime(new Date('2026-12-08T12:00:00Z'));
  await starter.goto(root);
  await starter.getByRole('button', {name:'Start week 1 today',exact:true}).tap();
  assert.match(await starter.locator('[data-program-week]').innerText(), /Program week 1/i);
  assert.match(await starter.locator('.ui-hero').innerText(), /Tuesday, December 8[\s\S]*Upper A · Chest & arms focus[\s\S]*50–60 min · 8 exercises/i);
  assert.equal(await starter.locator('[data-lift-sheet]').count(), 8);
  assert.match(await starter.locator('[data-lift-sheet="pushUp"]').innerText(), /Push-up[\s\S]*2 × 6–15/);
  assert.match(await starter.locator('[data-lift-sheet="legRaise"]').innerText(), /Lying leg raise[\s\S]*2 × 8–15/);
  assert.match(await starter.locator('[data-gym="0"]').getAttribute('aria-label'), /Moved to Tuesday/);
  await starter.locator('[data-lift-sheet="press"]').tap();
  const firstLift = starter.locator('#sheet [data-lift="press"]');
  await firstLift.getByLabel('Reps', {exact:true}).fill('8');
  await firstLift.getByLabel('Load in kg').fill('12');
  await firstLift.getByRole('button', {name:'Save set',exact:true}).click();
  await starter.keyboard.press('Escape');
  await starter.locator('#sheet').waitFor({state: 'hidden'});
  await starter.locator('[data-gym-options]').tap();
  await starter.locator('#sheet').getByRole('button', {name:'Open in calendar',exact:true}).tap();
  assert.equal(await starter.locator('.cal-day[data-date="2026-12-08"]').getAttribute('aria-pressed'), 'true');
  await starter.locator('[data-day-sheet="meals"]').tap();
  assert.match(await starter.locator('#sheet .tracker-items').innerText(), /Upper A/);
  await starter.locator('#sheet').getByRole('button', {name:'Mark workout done',exact:true}).click();
  await starter.reload();
  await starter.locator('[data-day-sheet="meals"]').tap();
  assert.equal(await starter.locator('#sheet').getByRole('button', {name:'Mark workout done',exact:true}).getAttribute('aria-pressed'), 'true');
  await starter.locator('#sheet').getByRole('button', {name:'View workout',exact:true}).click();
  await starter.locator('[data-lift-sheet="press"]').tap();
  assert.match(await firstLift.locator('.set-history').innerText(), /8 reps · 12 kg/);
  await starter.keyboard.press('Escape');
  await starter.locator('#sheet').waitFor({state: 'hidden'});
  await starter.goto(root + '#settings');
  await starter.locator('[data-settings-sheet="goal"]').tap();
  assert.match(await starter.locator('#sheet').getByText(/^Started /).innerText(), /Started Tuesday, December 8, 2026 · week 1/);
  // Choosing Lean out applies trimmed portions and the protein bowl, and survives a reload.
  await starter.locator('#sheet').getByLabel('Goal', {exact:true}).selectOption('lean');
  assert.match(await starter.locator('#sheet #goal-status').innerText(), /Lean-out portions and the protein dahi bowl are on/);
  await starter.reload();
  await starter.locator('[data-settings-sheet="goal"]').tap();
  assert.equal(await starter.locator('#sheet').getByLabel('Goal', {exact:true}).inputValue(), 'lean');
  await starter.keyboard.press('Escape');
  await starter.locator('#sheet').waitFor({state: 'hidden'});
  await starter.goto(root + '#plan');
  assert.match(await starter.locator('#weekly').innerText(), /Jeera dahi protein bowl/);
  await starter.locator('[data-plan-nutrition]').tap();
  assert.match(await starter.locator('#sheet').innerText(), /lean-out portions · with add-on/);
  await starter.keyboard.press('Escape');
  await starter.locator('#sheet').waitFor({state: 'hidden'});
  await starter.locator('[data-meal-options]').tap();
  assert.equal(await starter.locator('#sheet').getByLabel('Daily add-on', {exact:true}).inputValue(), 'bowl');
  await starter.keyboard.press('Escape');
  await starter.locator('#sheet').waitFor({state: 'hidden'});
  await starter.goto(root);
  assert.match(await starter.locator('.today-sub').innerText(), /Program week 1 · Lean out/);
  // The Wednesday after a Tuesday start keeps the arm work light.
  await starter.goto(root + '#gym');
  await starter.locator('[data-gym="2"]').click();
  await starter.locator('[data-light-arms]').waitFor();
  assert.deepEqual(starterErrors, []);
  await starter.close();

  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log('PASS: Pages install, Tuesday program start and calendar logging, check-ins, offline reload, responsive views, calorie comparison, and atomic backup restore.');
 } finally {
  await browser?.close();
  server.close();
 }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
