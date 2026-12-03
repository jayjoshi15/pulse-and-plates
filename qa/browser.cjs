const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PULSE_PLATES_PLAYWRIGHT || 'playwright-core');

const root = path.resolve(__dirname, '..');
const asset = (file, encoding = 'utf8') => fs.readFileSync(path.join(root, 'docs', file), encoding);
const embedded = (file, mime) => 'data:' + mime + ';base64,' + asset(file, 'base64');

async function load(page, hash = '#plan', stored = {}) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.evaluate(({ hash, stored }) => {
    location.hash = hash;
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: key => stored[key] ?? null,
        setItem: (key, value) => { stored[key] = String(value); }
      }
    });
  }, { hash, stored });
  const html = asset('index.html')
    .replace(/<script\b[^>]*><\/script>/g, '')
    .replace(/<link\b[^>]*>/g, '')
    .replace('src="icon-192.png"', 'src="' + embedded('icon-192.png', 'image/png') + '"');
  const css = asset('styles.css')
    .replace(/^@import .*\n/, '')
    .replace('url(hero.webp)', 'url(' + embedded('hero.webp', 'image/webp') + ')');
  await page.setContent(html);
  await page.addStyleTag({ content: css });
  await page.addScriptTag({ content: asset('data.js') });
  await page.addScriptTag({ content: asset('app.js') });
  assert.deepEqual(errors, []);
  assert.equal(await page.title(), 'Pulse & Plates');
  assert.equal(await page.locator('#nav a').count(), 7);
  return errors;
}

async function walkThrough(page) {
  const errors = await load(page);
  assert.match(await page.locator('main h1').innerText(), /Eat well/);
  assert.equal(await page.locator('.meal').count(), 4);
  await page.screenshot({path: path.join(root, 'screenshots/meal-plan.png')});

  await page.getByRole('button', { name: 'Week 2', exact: true }).click();
  await page.getByRole('button', { name: 'Wed', exact: true }).click();
  await page.getByRole('button', { name: /Tamarind lobia/ }).waitFor();

  await page.getByRole('link', { name: 'Recipes', exact: true }).click();
  await page.getByRole('searchbox').fill('tofu');
  assert.equal(await page.locator('.meal').count(), 3);
  await page.getByRole('button', { name: /Air-fried achari tofu/ }).click();
  const recipe = page.getByRole('dialog', { name: 'Air-fried achari tofu bowl' });
  assert.match(await recipe.innerText(), /210 g Firm plain tofu/);
  await recipe.getByRole('button', { name: 'More servings' }).click();
  assert.match(await recipe.innerText(), /420 g Firm plain tofu/);
  await page.keyboard.press('Escape');
  await recipe.waitFor({ state: 'hidden' });

  await page.getByRole('link', { name: 'Prep & groceries', exact: true }).click();
  await page.getByRole('combobox').selectOption('7');
  assert.match(await page.locator('main').innerText(), /7 days/);
  const grocery = page.getByRole('checkbox', { name: /Plain strained dahi/ });
  await grocery.check();
  assert.equal(await grocery.isChecked(), true);

  await page.getByRole('link', { name: 'Gym routine', exact: true }).click();
  await page.getByRole('button', { name: 'Mon', exact: true }).click();
  assert.match(await page.locator('main').innerText(), /Dumbbell biceps curl/);
  await page.getByRole('button', { name: 'Wed', exact: true }).click();
  assert.equal(await page.locator('main h2').innerText(), 'Legs & core maintenance');
  assert.match(await page.locator('main').innerText(), /stop with at least 4 reps in reserve/);
  await page.getByRole('button', { name: 'Fri', exact: true }).click();
  assert.match(await page.locator('main h2').innerText(), /Back & biceps focus/);
  await page.locator('summary').filter({hasText:'Dumbbell hammer curl'}).click();
  assert.equal(await page.getByText(/Hold your palms facing one another/).isVisible(), true);
  await page.screenshot({path: path.join(root, 'screenshots/gym-routine.png')});

  await page.getByRole('link', { name: 'Supplement guide', exact: true }).click();
  assert.equal(await page.locator('main h1').innerText(), 'Supplements');
  assert.match(await page.locator('main').innerText(), /3–5 g a day/);
  assert.equal(await page.getByRole('link', { name: 'NIH guide to Vitamin B12', exact: true }).count(), 1);

  await page.getByRole('link', { name: 'Calendar tracker', exact: true }).click();
  const friday = page.getByRole('button', {name:/^Friday,/}).first();
  await friday.click();
  assert.match(await page.locator('.tracker-items').innerText(), /Upper B · Back & biceps focus/);
  const done = page.getByRole('button', { name: 'Mark breakfast done' });
  const missed = page.getByRole('button', { name: 'Mark workout missed' });
  await done.click();
  await missed.click();
  assert.match(await page.locator('.month-summary').innerText(), /1 done · 1 missed/);
  const date = await friday.getAttribute('data-date');

  await page.getByRole('link', { name: 'App settings', exact: true }).click();
  await page.getByLabel('Weight in kg').fill('72.5');
  await page.getByLabel('Height in cm').fill('170');
  await page.getByRole('button', { name: 'Save profile' }).click();
  assert.equal(await page.locator('#profile-summary').innerText(), '72.5 kg · 170 cm');
  assert.match(await page.getByRole('status').innerText(), /saved on this device/);
  assert.deepEqual(errors, []);
  const stored = await page.evaluate(() => Object.fromEntries(
    ['ff-anchor','ff-log','ff-groceries','ff-profile'].map(key => [key, localStorage.getItem(key)])
  ));
  return { date, stored };
}

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.PULSE_PLATES_CHROMIUM || '/usr/bin/chromium',
    headless: true,
    args: ['--disable-crashpad-for-testing']
  });
  try {
    const desktop = await browser.newPage({viewport:{width:1280,height:860}, locale:'en-US'});
    desktop.setDefaultTimeout(5000);
    const { date, stored } = await walkThrough(desktop);

    const mobile = await browser.newPage({viewport:{width:390,height:844}, locale:'en-US'});
    mobile.setDefaultTimeout(5000);
    await load(mobile, '#tracker', stored);
    await mobile.locator('[data-date="' + date + '"]').click();
    assert.equal(await mobile.getByRole('button', {name:'Mark breakfast done'}).getAttribute('aria-pressed'), 'true');
    const missed = mobile.getByRole('button', {name:'Mark workout missed'});
    assert.equal(await missed.getAttribute('aria-pressed'), 'true');
    await missed.click();
    assert.match(await mobile.locator('.month-summary').innerText(), /1 done · 0 missed/);
    assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await mobile.getByRole('link', { name: 'Supplements', exact: true }).click();
    assert.equal(await mobile.locator('main h1').innerText(), 'Supplements');
    assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    console.log('PASS: Chromium startup, recipes, groceries, upper-body and maintenance workouts, supplements, calendar, profile, and 390 px layout.');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
