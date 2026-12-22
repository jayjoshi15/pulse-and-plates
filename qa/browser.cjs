const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PULSE_PLATES_PLAYWRIGHT || 'playwright-core');

const http = require('node:http');

const root = path.resolve(__dirname,'..');
const docs = path.join(root,'docs');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json','.json':'application/json'};
let site = '';

// Serves docs/ on a local port. Service workers are blocked here; qa/pages.cjs covers them.
function serve(){
 const server = http.createServer((request,response)=>{
  const relative = decodeURIComponent(new URL(request.url,'http://localhost').pathname.slice(1)) || 'index.html';
  const file = path.resolve(docs,relative);
  if(!file.startsWith(docs+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()){response.writeHead(404).end();return}
  response.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(response);
 });
 return new Promise(resolve=>server.listen(0,'127.0.0.1',()=>resolve(server)));
}

async function open(browser,options){
 const page=await browser.newPage({locale:'en-US',serviceWorkers:'block',...options});
 // Shift the date to the first menu era, with time still running, so the walkthrough sees the same plan every run.
 await page.addInitScript(()=>{
  const Real=Date, shift=new Real(2026,11,9,8,30).getTime()-Real.now();
  class Shifted extends Real{constructor(...args){super(...(args.length?args:[Real.now()+shift]))}static now(){return Real.now()+shift}}
  window.Date=Shifted;
 });
 return page;
}

async function load(page,hash='#plan',stored={}){
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 // Seed the records once per tab, before the app reads them.
 await page.addInitScript(stored=>{
  if(sessionStorage.getItem('qa-seeded'))return;
  localStorage.clear();
  for(const [key,value] of Object.entries(stored))localStorage.setItem(key,value);
  sessionStorage.setItem('qa-seeded','1');
 },stored);
 await page.goto(site+hash);
 await page.locator('h1').waitFor();
 assert.deepEqual(errors,[]);
 assert.equal(await page.title(),'Pulse & Plates');
 assert.equal(await page.locator('#nav a').count(),7);
 assert.equal(await page.locator('#tabbar a').count(),4);
 return errors;
}
// Waits until every matching image has loaded and decoded, so screenshots never catch a blank frame.
async function loaded(page,selector){
 await page.waitForFunction(selector=>Array.from(document.querySelectorAll(selector)).every(img=>img.complete&&img.naturalWidth>0),selector);
 await page.evaluate(selector=>Promise.all(Array.from(document.querySelectorAll(selector),img=>img.decode())),selector);
}
const fits=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);

async function walkThrough(page){
 const errors=await load(page);
 // Meals opens in calm list view (3 rows); stepper opens the day/week picker and options switches to Photo cards.
 assert.equal(await page.locator('[data-meal-detail]').count(),3);
 await page.locator('.cal [data-cal-date="2026-12-07"]').click();
 assert.match(await page.locator('#weekly').innerText(),/Almond, walnut & cashew dahi/);
 // Switch to Photo cards view from Meal options to verify the swipeable card carousel & flip interactions.
 await page.locator('[data-meal-options]').click();
 await page.locator('#sheet [data-meal-view="cards"]').click();
 const carousel=page.locator('.carousel');
 assert.equal(await carousel.locator('.meal-card').count(),3);
 await loaded(page,'.carousel img.meal-photo');
 await page.screenshot({path:path.join(root,'screenshots/meal-plan.png'),animations:'disabled'});
 const energy=async()=>{
  await page.locator('[data-plan-nutrition]').click();
  await page.locator('#sheet [data-energy]').waitFor();
  const val=Number((await page.locator('#sheet [data-energy]').innerText()).replace(/\D/g,''));
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state:'hidden'});
  return val;
 };
 assert.equal(await energy(),1995);
 await page.locator('[data-meal-options]').click();
 await page.locator('#sheet').getByLabel('Daily add-on',{exact:true}).selectOption('nuts');
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 assert.equal(await carousel.locator('.meal-card').count(),4);
 assert.equal(await energy(),1995+241);
 await page.locator('[data-meal-options]').click();
 await page.locator('#sheet').getByLabel('Daily add-on',{exact:true}).selectOption('none');
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 assert.equal(await carousel.locator('.meal-card').count(),3);

 // Choose breakfast from a sheet of ready-to-eat options.
 await carousel.locator('[data-swap-breakfast]').click();
 const sheet=page.getByRole('dialog',{name:'Choose breakfast'});
 await sheet.waitFor();
 assert.equal(await sheet.locator('[data-choose-breakfast][aria-pressed="true"]').getAttribute('data-choose-breakfast'),'nutsdahi');
 await sheet.locator('[data-choose-breakfast="edamamedahi"]').click();
 await sheet.waitFor({state:'hidden'});
 const breakfast=carousel.locator('.meal-card').first();
 assert.match(await breakfast.locator('h3').first().innerText(),/Roasted edamame & mint dahi/);
 const withEdamame=await energy();

 // Flip a card for ingredients and method, then flip it back.
 await breakfast.locator('.face-hit').click();
 assert.match(await breakfast.getAttribute('class'),/flipped/);
 // Safari ignores backface-visibility under the glass panel, so the turned-away face must be hidden outright.
 const faces=()=>breakfast.evaluate(card=>['.front','.back'].map(s=>getComputedStyle(card.querySelector(s)).visibility).join(','));
 await page.waitForFunction(card=>getComputedStyle(card.querySelector('.front')).visibility==='hidden',await breakfast.elementHandle());
 assert.equal(await faces(),'hidden,visible');
 assert.match(await breakfast.locator('.back').innerText(),/Unsalted roasted edamame\s+28 g/);
 await page.waitForFunction(()=>document.activeElement?.matches('.back .icon-button'));
 await breakfast.getByRole('button',{name:'Back to the front of the card'}).click();
 assert.doesNotMatch(await breakfast.getAttribute('class'),/flipped/);
 await page.waitForFunction(card=>getComputedStyle(card.querySelector('.back')).visibility==='hidden',await breakfast.elementHandle());
 assert.equal(await faces(),'visible,hidden');
 await page.waitForFunction(()=>document.activeElement?.matches('.face-hit'));
 // Tapping plain text on the back flips it back too; a scroll drag or a button tap does not.
 await breakfast.locator('.face-hit').click();
 await page.waitForFunction(card=>getComputedStyle(card.querySelector('.front')).visibility==='hidden',await breakfast.elementHandle());
 await breakfast.locator('.back h3, .back li').first().click();
 assert.doesNotMatch(await breakfast.getAttribute('class'),/flipped/);
 await page.waitForFunction(card=>getComputedStyle(card.querySelector('.back')).visibility==='hidden',await breakfast.elementHandle());

 // Choose lunch for another main, then back to the planned one.
 const lunch=carousel.locator('.meal-card').nth(1);
 const planned=await lunch.locator('h3').first().innerText();
 await lunch.locator('[data-swap-meal="1"]').click();
 const lunchSheet=page.getByRole('dialog',{name:'Choose lunch'});
 await lunchSheet.waitFor();
 // Filter chips narrow the choices, and All brings them back.
 const choices=lunchSheet.locator('[data-choose-meal]:visible');
 const all=await choices.count();
 await lunchSheet.getByRole('button',{name:'Paneer',exact:true}).click();
 const paneerCount=await choices.count();
 assert.ok(paneerCount>0&&paneerCount<all,paneerCount+' of '+all);
 for(const tags of await choices.evaluateAll(nodes=>nodes.map(node=>node.dataset.tags)))assert.match(tags,/\bpaneer\b/);
 assert.equal(await lunchSheet.getByRole('button',{name:'Paneer',exact:true}).getAttribute('aria-pressed'),'true');
 await lunchSheet.getByRole('button',{name:'All',exact:true}).click();
 assert.equal(await choices.count(),all);
 assert.match(await lunchSheet.locator('[data-choose-meal][aria-pressed="false"]').first().innerText(),/[+−]\d+ g protein · [+−]\d+ kcal/);
 const other=lunchSheet.locator('[data-choose-meal][aria-pressed="false"]').first();
 const otherName=await other.locator('strong').innerText();
 await other.click();
 await lunchSheet.waitFor({state:'hidden'});
 assert.equal(await lunch.locator('h3').first().innerText(),otherName);
 await lunch.locator('[data-swap-meal="1"]').click();
 await lunchSheet.getByRole('button',{name:/On the menu/}).click();
 await lunchSheet.waitFor({state:'hidden'});
 assert.equal(await lunch.locator('h3').first().innerText(),planned);
 assert.equal(await energy(),withEdamame);

 // Cook opens the recipe in cook mode; the list view opens the full recipe.
 await breakfast.locator('[data-cook]').click();
 const recipe=page.getByRole('dialog',{name:'Roasted edamame & mint dahi'});
 await recipe.locator('.tick-list').waitFor();
 // Cook mode shows one step at a time: Get ready, then each step, with Back and Next, arrow keys and a count of ticked ingredients.
 const kicker=()=>recipe.locator('.kicker').innerText();
 assert.match(await kicker(),/get ready/i);
 assert.equal(await recipe.getByRole('button',{name:'Back',exact:true}).isDisabled(),true);
 await recipe.locator('[data-cook-tick]').first().check();
 assert.match(await recipe.locator('[data-cook-count]').innerText(),/^1 of \d+ ready$/);
 await recipe.getByRole('button',{name:'Start cooking'}).click();
 assert.match(await kicker(),/step 1 of 2/i);
 assert.match(await recipe.locator('.cook-step-text').innerText(),/^Stir diced cucumber/);
 await page.waitForFunction(()=>document.activeElement?.matches('.cook-focus'));
 await page.keyboard.press('ArrowRight');
 assert.match(await kicker(),/step 2 of 2/i);
 await page.keyboard.press('ArrowLeft');
 assert.match(await kicker(),/step 1 of 2/i);
 await recipe.getByRole('button',{name:'Next step'}).click();
 await recipe.getByRole('button',{name:'Finish'}).click();
 assert.match(await kicker(),/all done/i);
 assert.match(await recipe.locator('.cook-step-text').innerText(),/All done/);
 // Full recipe goes back to the list view, and Cook mode starts again from Get ready.
 await recipe.getByRole('button',{name:'Full recipe'}).click();
 await recipe.locator('[data-cook-start]').waitFor();
 await recipe.locator('[data-cook-start]').click();
 assert.match(await recipe.locator('[data-cook-count]').innerText(),/^0 of \d+ ready$/);
 await page.keyboard.press('Escape');
 await recipe.waitFor({state:'hidden'});
 await page.locator('[data-meal-options]').click();
 await page.locator('#sheet [data-meal-view="list"]').click();
 assert.equal(await page.locator('[data-meal-detail]').count(),3);
 await page.locator('[data-meal-detail]').first().click();
 await page.locator('#sheet [data-recipe]').click();
 assert.match(await recipe.innerText(),/28 g Unsalted roasted edamame/);
 await recipe.getByRole('button',{name:'More servings'}).click();
 assert.match(await recipe.innerText(),/56 g Unsalted roasted edamame/);
 await page.keyboard.press('Escape');
 await recipe.waitFor({state:'hidden'});
 await page.locator('[data-meal-options]').click();
 await page.locator('#sheet [data-meal-view="cards"]').click();

 await page.locator('.segments').getByRole('link',{name:'Groceries',exact:true}).click();
 await page.locator('[data-prep-range-sheet]').waitFor();
 assert.equal(await page.locator('#nav a[aria-current]').innerText(),'Meals');
 // Expand aisles to verify items, check off dahi, and move cumin to Already at home.
 await page.locator('.ui-aisle summary',{hasText:'Nuts and seeds'}).click();
 assert.match(await page.locator('main').innerText(),/Unsalted roasted edamame\s+28 g/);
 await page.locator('[data-prep-range-sheet]').click();
 await page.locator('#sheet').getByLabel('List for').selectOption('7');
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 await page.locator('.ui-aisle summary',{hasText:'Dairy and tofu'}).click();
 const grocery=page.getByRole('checkbox',{name:/Plain strained dahi/});
 const counted=async()=>Number((await page.locator('[data-grocery-count]').innerText()).split(' ')[0]);
 const before=await counted();
 await grocery.check();
 assert.equal(await grocery.isChecked(),true);
 assert.equal(await counted(),before+1);
 // Items already at home move out of the list.
 await page.locator('.ui-aisle summary',{hasText:'Spices and pantry'}).click();
 await page.locator('[data-pantry="cumin"]').click();
 assert.match(await page.locator('#pantry-home summary').innerText(),/Already at home\s*1 items/);
 await page.locator('#pantry-home summary').click();
 await page.locator('[data-pantry="cumin"]').click();
 assert.equal(await page.locator('#pantry-home').count(),0);
 await page.locator('[data-prep-options]').click();
 assert.equal(await page.locator('#sheet #prep-guide').getAttribute('open'),null);
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});

 await page.locator('#nav').getByRole('link',{name:'Gym',exact:true}).click();
 await page.locator('.workout-week button').first().waitFor();
 assert.equal(await page.locator('.workout-week button').count(),7);
 await page.locator('[data-gym="0"]').click();
 await page.locator('[data-pick-lift="press"]').click();
 const press=page.locator('#sheet [data-lift="press"]');
 await press.waitFor();
 assert.equal(await press.locator('.figure-viewer').isVisible(),false);
 await press.locator('.how-to>summary').click();
 await loaded(page,'#sheet [data-lift="press"] .figure-stage img');
 // Play and Turn swap the poster for the live figure, which moves and rotates.
 const canvas=press.locator('.figure-stage canvas');
 await press.getByRole('button',{name:'Play rep'}).click();
 await canvas.waitFor();
 assert.equal(await press.locator('.figure-stage img').isVisible(),false);
 // Read pixels directly from the preserveDrawingBuffer WebGL canvas so live rAF never stalls page.screenshot.
 const frame=()=>canvas.evaluate(el=>el.toDataURL('image/png'));
 await page.waitForTimeout(350);
 const moving=await frame();
 await page.waitForTimeout(350);
 assert.notEqual(moving,await frame());
 await press.getByRole('button',{name:'Pause'}).click();
 assert.equal(await press.locator('[data-figure-play]').getAttribute('aria-pressed'),'false');
 const paused=await frame();
 await press.getByRole('button',{name:'Turn'}).click();
 await page.waitForTimeout(100);
 assert.notEqual(paused,await frame());
 assert.ok(await press.locator('.muscle-legend li').count()>0);

 await press.getByLabel('Reps',{exact:true}).fill('10');
 await press.locator('[name="load"]').fill('12.5');
 await press.locator('form[data-set-lift] button[type="submit"]').click();
 assert.match(await press.locator('.set-history').innerText(),/10 reps · 12.5 kg/);
 assert.equal(await page.locator('#rest-timer').isVisible(),true);
 assert.match(await page.locator('#rest-time').innerText(),/1:(29|30)/);
 await page.getByRole('button',{name:'Add 15 seconds'}).click();
 assert.match(await page.locator('#rest-time').innerText(),/1:(44|45)/);
 await press.locator('form[data-set-lift] button[type="submit"]').click();
 await press.getByRole('button',{name:'Undo last set'}).click();
 assert.equal(await press.locator('.set-history li').count(),1);
 await page.getByRole('button',{name:'Dismiss',exact:true}).click();
 assert.equal(await page.locator('#rest-timer').isVisible(),false);
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});

 for(const [day,key] of [[0,'pushdown'],[2,'overhead'],[2,'crunch'],[4,'rearFly'],[4,'lateral'],[4,'smithPress'],[4,'pullUp']]){
  await page.locator('[data-gym="'+day+'"]').click();
  await page.locator('[data-pick-lift="'+key+'"]').click();
  const lift=page.locator('#sheet [data-lift="'+key+'"]');
  await lift.waitFor();
  await lift.locator('.how-to>summary').click();
  await loaded(page,'#sheet [data-lift="'+key+'"] .figure-stage img');
  assert.match(await lift.locator('.figure-stage img').getAttribute('alt'),/start and end positions/);
  if(key!=='pullUp'){
   await page.keyboard.press('Escape');
   await page.locator('#sheet').waitFor({state:'hidden'});
  }
 }
 assert.equal(await page.locator('[data-pick-lift]').count(),7);
 const pullUp=page.locator('#sheet [data-lift="pullUp"]');
 assert.match(await page.locator('#sheet .lift-sub').innerText(),/2 × 3–4/);
 await pullUp.getByLabel('Reps',{exact:true}).fill('4');
 await pullUp.locator('[name="load"]').fill('25');
 await pullUp.locator('form[data-set-lift] button[type="submit"]').click();
 assert.match(await pullUp.locator('.set-history').innerText(),/4 reps · 25 kg assistance/);
 await pullUp.getByRole('button',{name:'Undo last set'}).click();
 await page.getByRole('button',{name:'Dismiss',exact:true}).click();
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 await page.locator('[data-gym="2"]').click();
 assert.equal(await page.locator('#workout-title').innerText(),'Legs, arms & abs');
 assert.equal(await page.locator('[data-pick-lift]').count(),6);
 await page.locator('[data-gym="4"]').click();
 assert.match(await page.locator('#workout-title').innerText(),/Back & shoulders/);
 await loaded(page,'.lift-thumb');
 await page.screenshot({path:path.join(root,'screenshots/gym-routine.png'),animations:'disabled'});
 await page.getByRole('button',{name:'Mark workout done',exact:true}).click();
 await page.locator('[data-gym-options]').click();
 const calendar=page.locator('#sheet').getByRole('button',{name:'Open in calendar'});
 const workoutDate=await calendar.getAttribute('data-log-workout');
 await calendar.click();
 assert.equal(await page.locator('.cal [data-cal-date="'+workoutDate+'"]').getAttribute('aria-pressed'),'true');
 await page.locator('[data-day-sheet="meals"]').click();
 assert.equal(await page.locator('#sheet').getByRole('button',{name:'Mark workout done',exact:true}).getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#sheet .tracker-item').count(),4);
 await page.locator('#sheet').getByRole('button',{name:'Mark breakfast missed',exact:true}).click();
 await page.locator('#sheet').getByRole('button',{name:'View workout',exact:true}).click();
 assert.match(await page.locator('#workout-title').innerText(),/Back & shoulders/);

 await page.locator('#nav').getByRole('link',{name:'Supplements',exact:true}).click();
 await page.getByRole('heading',{name:'Supplements',exact:true}).waitFor();
 await page.locator('#nav').getByRole('link',{name:'Settings',exact:true}).click();
 await page.locator('[data-settings-sheet="profile"]').click();
 await page.locator('#sheet').getByLabel('Weight in kg').fill('72.5');
 await page.locator('#sheet').getByLabel('Height in cm').fill('170');
 await page.locator('#sheet').getByRole('button',{name:'Save profile'}).click();
 assert.equal(await page.locator('#profile-summary').innerText(),'72.5 kg · 170 cm');
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 await page.locator('[data-settings-sheet="labels"]').click();
 const labels=page.locator('#sheet #label-form');
 await labels.locator('[name="paneer-1"]').fill('280');
 await labels.locator('[name="paneer-2"]').fill('18');
 await labels.getByRole('button',{name:'Save label values'}).click();
 assert.match(await page.locator('#sheet #label-status').innerText(),/saved/);
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 await page.locator('#nav').getByRole('link',{name:'Meals',exact:true}).click();
 await page.locator('.cal [data-cal-date="2026-12-07"]').click();
 assert.match(await page.locator('#weekly').innerText(),/780 kcal/);
 await page.locator('#nav').getByRole('link',{name:'Settings',exact:true}).click();
 await page.locator('[data-settings-sheet="labels"]').click();
 await page.locator('#sheet').getByRole('button',{name:'Use generic values'}).click();
 assert.equal(await page.locator('#sheet [name="paneer-1"]').inputValue(),'');
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 // Pounds: log a Smith press set in lb. It saves in kg and shows in lb, then kg again after switching back.
 await page.locator('[data-settings-sheet="gym"]').click();
 await page.locator('#sheet #unit-select').selectOption('lb');
 assert.match(await page.locator('#sheet #unit-status').innerText(),/pounds/);
 assert.equal(await page.locator('#sheet').getByLabel('Smith machine (lb)').getAttribute('placeholder'),'5');
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 await page.locator('#nav').getByRole('link',{name:'Gym',exact:true}).click();
 await page.locator('[data-gym="4"]').click();
 await page.locator('[data-pick-lift="smithPress"]').click();
 const smith=page.locator('#sheet [data-lift="smithPress"]');
 await smith.waitFor();
 await smith.getByLabel('Reps',{exact:true}).fill('12');
 await smith.locator('[name="load"]').fill('50');
 await smith.locator('form[data-set-lift] button[type="submit"]').click();
 assert.match(await smith.locator('.set-history').innerText(),/12 reps · 50 lb/);
 const smithDate=await smith.locator('form').getAttribute('data-workout-date');
 assert.equal(JSON.parse(await page.evaluate(()=>localStorage.getItem('ff-workout-sets')))[smithDate].smithPress[0].kg,22.6796);
 await page.getByRole('button',{name:'Dismiss',exact:true}).click();
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 await page.locator('#nav').getByRole('link',{name:'Settings',exact:true}).click();
 await page.locator('[data-settings-sheet="gym"]').click();
 await page.locator('#sheet #unit-select').selectOption('kg');
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 await page.locator('#nav').getByRole('link',{name:'Gym',exact:true}).click();
 await page.locator('[data-gym="4"]').click();
 await page.locator('[data-pick-lift="smithPress"]').click();
 assert.match(await smith.locator('.set-history').innerText(),/12 reps · 22\.68 kg/);
 await smith.getByRole('button',{name:'Undo last set'}).click();
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 await page.locator('#nav').getByRole('link',{name:'Settings',exact:true}).click();
 await page.locator('[data-settings-sheet="backup"]').click();
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#sheet').getByRole('button',{name:'Save JSON backup'}).click()]);
 const backup=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
 assert.equal(backup.app,'pulse-and-plates');
 assert.equal(JSON.parse(backup.data['ff-profile']).weight,72.5);
 assert.deepEqual(JSON.parse(backup.data['ff-ready-breakfasts']),{'0:0':'edamamedahi'});
 await page.locator('#sheet #import-file').setInputFiles({name:'notes.json',mimeType:'application/json',buffer:Buffer.from('{"hello":1}')});
 await page.waitForFunction(()=>/Choose a valid Pulse/.test(document.querySelector('#backup-status').textContent));
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 assert.deepEqual(errors,[]);
 const stored=await page.evaluate(()=>Object.fromEntries(
  ['ff-anchor','ff-log','ff-groceries','ff-profile','ff-ready-breakfasts','ff-workout-sets'].map(key=>[key,localStorage.getItem(key)]).filter(([,value])=>value!==null)
 ));
 return {workoutDate,stored};
}

// My menu: plan a whole menu week via calm day rows + sheets, and repeat or reset the week.
async function menuFlow(browser){
 const page=await open(browser,{viewport:{width:320,height:700}});
 page.setDefaultTimeout(7000);
 const errors=await load(page,'#plan');
 await page.locator('.segments').getByRole('link',{name:'My menu',exact:true}).click();
 await page.locator('[data-week-picker]').waitFor();
 assert.equal(await page.locator('#tabbar a[aria-current]').innerText(),'Meals');
 assert.equal(await page.locator('[data-menu-day]').count(),7);
 assert.match(await page.locator('[data-week-picker]').innerText(),/Dec 7\s*–\s*13 \(this week\)/);
 assert.equal(await fits(page),true);
 // Pick Wednesday's dinner from its day sheet.
 await page.locator('[data-menu-day="2"]').click();
 const row=page.locator('#sheet [data-swap-meal="3"][data-w="0"][data-d="2"]');
 const planned=await row.locator('strong').innerText();
 await row.click();
 const sheet=page.getByRole('dialog',{name:'Choose dinner'});
 await sheet.waitFor();
 assert.match(await sheet.locator('.secondary').first().innerText(),/^Wed, menu week 1\./);
 const pick=sheet.locator('[data-choose-meal][aria-pressed="false"]').nth(1);
 const picked=await pick.locator('strong').innerText();
 await pick.click();
 await sheet.waitFor({state:'hidden'});
 assert.match(await page.locator('.ui-foot-note').innerText(),/1 picks/);
 // Confirm the updated pick inside Wednesday's day sheet.
 await page.locator('[data-menu-day="2"]').click();
 assert.equal(await row.locator('strong').innerText(),picked);
 assert.match(await row.locator('.kicker').innerText(),/dinner · your pick/i);
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 // The Plan view and Groceries follow the pick.
 await page.locator('.segments').getByRole('link',{name:'Plan',exact:true}).click();
 await page.locator('.cal [data-cal-date="2026-12-09"]').click();
 assert.match(await page.locator('#weekly').innerText(),new RegExp(picked.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
 await page.locator('.segments').getByRole('link',{name:'My menu',exact:true}).click();
 // Same breakfast every day from Week options.
 await page.locator('[data-menu-options]').click();
 await page.locator('#sheet').getByRole('button',{name:'Same breakfast every day'}).click();
 const breakfastSheet=page.getByRole('dialog',{name:'Breakfast every day'});
 await breakfastSheet.waitFor();
 const breakfast=breakfastSheet.locator('[data-choose-breakfast]').last();
 const breakfastName=await breakfast.locator('strong').innerText();
 await breakfast.click();
 await breakfastSheet.waitFor({state:'hidden'});
 await page.locator('[data-menu-day="0"]').click();
 assert.equal(await page.locator('#sheet [data-swap-breakfast] strong').innerText(),breakfastName);
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 // Repeat every week asks first, then copies week 1 into weeks 2–4.
 let question='';
 await page.locator('[data-menu-options]').click();
 page.once('dialog',dialog=>{question=dialog.message();dialog.dismiss()});
 await page.locator('#sheet').getByRole('button',{name:/Repeat week 1 every week/}).click();
 assert.match(question,/^Use the meals from menu week 1 in weeks 2, 3 and 4 too\?/);
 assert.equal(await page.locator('#menu-status').innerText(),'');
 page.once('dialog',dialog=>dialog.accept());
 await page.locator('#sheet').getByRole('button',{name:/Repeat week 1 every week/}).click();
 assert.equal(await page.locator('#menu-status').innerText(),'Weeks 2, 3 and 4 now have the same meals as week 1.');
 await page.locator('[data-week-picker]').click();
 await page.locator('#sheet [data-week="2"]').click();
 await page.locator('[data-menu-day="2"]').click();
 assert.equal(await page.locator('#sheet [data-swap-meal="3"][data-w="2"][data-d="2"] strong').innerText(),picked);
 assert.equal(await page.locator('#sheet [data-swap-breakfast] strong').innerText(),breakfastName);
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 // Back to the menu clears week 3 only.
 await page.locator('[data-menu-options]').click();
 page.once('dialog',dialog=>dialog.accept());
 await page.locator('#sheet').getByRole('button',{name:/Back to the menu/}).click();
 assert.equal(await page.locator('#menu-status').innerText(),'Menu week 3 is back to the menu.');
 assert.match(await page.locator('.ui-foot-note').innerText(),/Menu default/);
 await page.locator('[data-menu-options]').click();
 assert.equal(await page.locator('#sheet').getByRole('button',{name:/Back to the menu/}).count(),0);
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 await page.locator('[data-week-picker]').click();
 await page.locator('#sheet [data-week="0"]').click();
 await page.locator('[data-menu-day="2"]').click();
 assert.equal(await row.locator('strong').innerText(),picked);
 assert.notEqual(picked,planned);
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 // Shopping list opens Groceries for the week.
 await page.locator('[data-menu-options]').click();
 await page.locator('#sheet').getByRole('button',{name:/Shopping list/}).click();
 await page.locator('[data-prep-range-sheet]').waitFor();
 await page.locator('[data-prep-range-sheet]').click();
 assert.equal(await page.locator('#sheet #prep-days').inputValue(),'7');
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 assert.equal(await fits(page),true);
 assert.deepEqual(errors,[]);
 await page.close();
}

// Today: rings, task toggles, the check-in, tiles and chart tooltips on a 390 px screen.
async function todayFlow(browser){
 const page=await open(browser,{viewport:{width:390,height:844}});
 page.setDefaultTimeout(7000);
 const errors=await load(page,'#today');
 const ring=key=>page.locator('.ring-legend .ring-'+key+' strong');
 assert.equal(await page.locator('.ring-legend li').count(),3);
 assert.match(await ring('calories').innerText(),/^0 of [\d,]+ kcal$/);
 assert.match(await ring('protein').innerText(),/^0 of \d+ g$/);
 const breakfast=page.getByRole('button',{name:'Breakfast done',exact:true});
 assert.equal(await breakfast.getAttribute('aria-pressed'),'false');
 await breakfast.click();
 assert.equal(await page.getByRole('button',{name:'Breakfast done',exact:true}).getAttribute('aria-pressed'),'true');
 assert.match(await ring('calories').innerText(),/^[1-9][\d,]* of [\d,]+ kcal$/);
 assert.match(await ring('protein').innerText(),/^[1-9]\d* of \d+ g$/);

 assert.equal(await page.evaluate(()=>document.activeElement.dataset.todayTask),'0');
 // A done meal can't be changed; lunch and dinner each have a change button that opens their picker.
 assert.equal(await page.getByRole('button',{name:'Choose a different breakfast'}).count(),0);
 await page.getByRole('button',{name:'Choose a different dinner'}).click();
 const dinnerSheet=page.getByRole('dialog',{name:'Choose dinner'});
 await dinnerSheet.waitFor();
 const dinnerPick=dinnerSheet.locator('[data-choose-meal][aria-pressed="false"]').first();
 const dinnerName=await dinnerPick.locator('strong').innerText();
 await dinnerPick.click();
 await dinnerSheet.waitFor({state:'hidden'});
 assert.match(await page.locator('[data-today-slot="3"]').innerText(),new RegExp(dinnerName.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
 await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Choose a different dinner');
 // Cooking it from Today and marking it eaten ticks dinner.
 await page.locator('[data-today-slot="3"]').click();
 const dinnerRecipe=page.getByRole('dialog',{name:dinnerName});
 await dinnerRecipe.locator('[data-cook-start]').click();
 while(await dinnerRecipe.locator('[data-cook-go="1"]').count())await dinnerRecipe.locator('[data-cook-go="1"]').click();
 await dinnerRecipe.getByRole('button',{name:'Mark dinner as eaten'}).click();
 await page.waitForFunction(()=>document.querySelector('#cook-status')?.textContent==='Dinner is ticked off on Today.');
 assert.equal(await dinnerRecipe.locator('[data-cook-eaten]').count(),0);
 assert.equal(await page.evaluate(()=>document.activeElement?.dataset.cookClose),'');
 await dinnerRecipe.locator('[data-cook-close]').click();
 assert.equal(await page.getByRole('button',{name:'Dinner done',exact:true}).getAttribute('aria-pressed'),'true');
 await page.getByRole('button',{name:'Dinner done',exact:true}).click();
 await page.getByRole('button',{name:'Choose a different dinner'}).click();
 await dinnerSheet.getByRole('button',{name:/On the menu/}).click();
 await dinnerSheet.waitFor({state:'hidden'});
 // Extras: a quick pick counts in the calorie ring, a second tap adds a serving, a described food adds its values, and remove takes it out.
 const kcalOf=async()=>Number((await ring('calories').innerText()).split(' ')[0].replace(/,/g,''));
 const beforeExtras=await kcalOf();
 await page.locator('[data-today-sheet="extras"]').click();
 const extrasCard=page.locator('#sheet .extras-card');
 await extrasCard.getByRole('button',{name:/^Add Chai with milk and sugar/}).click();
 assert.equal(await kcalOf(),beforeExtras+85);
 assert.match(await page.locator('#sheet [data-extras-status]').innerText(),/Added chai with milk and sugar\./);
 assert.equal(await page.evaluate(()=>document.activeElement?.dataset.extraAdd),'chai');
 await page.locator('#sheet .extras-card').getByRole('button',{name:/^Add Chai with milk and sugar/}).click();
 assert.match(await page.locator('#sheet .extras-list').innerText(),/Chai with milk and sugar × 2\s+170 kcal · 5 g protein/);
 await page.locator('#sheet .extras-card summary').filter({hasText:'Something else'}).click();
 const extraForm=page.locator('#sheet .extras-card form');
 await extraForm.getByLabel('Food').fill('Masala peanuts');
 await extraForm.getByLabel('Calories (kcal)').fill('170');
 await extraForm.getByLabel('Protein (g)').fill('7');
 await extraForm.getByRole('button',{name:'Add extra'}).click();
 assert.equal(await kcalOf(),beforeExtras+340);
 assert.match(await page.locator('#sheet [data-extras-total]').innerText(),/^340 kcal · 12 g protein$/);
 await page.locator('#sheet .extras-card').getByRole('button',{name:'Remove Masala peanuts'}).click();
 await page.locator('#sheet .extras-card').getByRole('button',{name:'Remove Chai with milk and sugar'}).click();
 assert.equal(await kcalOf(),beforeExtras);
 assert.equal(await page.locator('#sheet .extras-list').count(),0);
 assert.equal(await page.evaluate(()=>localStorage.getItem('ff-extras')),'{}');
 await page.locator('#sheet [data-close-dialog="sheet"]').click();
 await page.locator('#sheet').waitFor({state:'hidden'});
 assert.ok(await fits(page));
 assert.equal(await page.locator('.cal .cal-day-pill').count(),7);
 assert.equal(await page.locator('.cal [aria-current="date"]').count(),1);
 assert.match(await page.locator('[data-today-sheet="checkin"]').innerText(),/Not logged yet/);
 assert.equal(await page.locator('[data-browse-grid]').count(),0);
 assert.equal(await page.locator('.chart').count(),0);
 // Apple Watch sheet shows setup instructions until Health numbers arrive.
 await page.locator('[data-today-sheet="watch"]').click();
 assert.match(await page.locator('#sheet .health-card').innerText(),/Bring in steps/);
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 // Daily check-in opens in a calm bottom sheet, validates BP pairs, and updates Today live.
 await page.locator('[data-today-sheet="checkin"]').click();
 const checkin=page.locator('#sheet #checkin');
 await checkin.getByLabel('Top (systolic)').fill('118');
 await checkin.getByRole('button',{name:'Save check-in'}).click();
 assert.match(await page.locator('#sheet #checkin [role="status"]').innerText(),/Enter both blood pressure numbers/);
 await checkin.getByLabel('Weight (kg)').fill('70.2');
 await checkin.getByLabel('Bottom (diastolic)').fill('76');
 await checkin.getByLabel('Active minutes').fill('30');
 await checkin.getByRole('button',{name:'Save check-in'}).click();
 assert.match(await page.locator('#sheet #checkin [role="status"]').innerText(),/Check-in saved\. Normal range/);
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 assert.match(await page.locator('[data-today-sheet="checkin"]').innerText(),/70\.2 kg · 118\/76 mm Hg · 30 min active/);
 assert.match(await page.locator('.ah-pill[data-today-view="heart"]').innerText(),/118\/76/);
 // The pills switch Today's page in place, and each page hands off to the check-in on the field it needs.
 await page.locator('.ah-pill[data-today-view="vitals"]').click();
 assert.match(await page.locator('main .hp').innerText(),/70\.2 kg/);
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.todayView),'vitals');
 await page.locator('main .button[data-sheet-checkin="weight"]').click();
 assert.equal(await page.evaluate(()=>document.activeElement.name),'weight');
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 await page.locator('.ah-pill[data-today-view="heart"]').click();
 assert.equal(await page.locator('main .bp-chart').count(),1);
 await page.locator('main .button[data-sheet-checkin="systolic"]').click();
 assert.equal(await page.evaluate(()=>document.activeElement.name),'systolic');
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 // Tapping the current tab returns to the overview.
 await page.locator('#tabbar').getByRole('link',{name:'Today',exact:true}).click();
 await page.locator('.rings-card').waitFor();
 // Pasted Health text fills the Fitness/Heart pills and Apple Watch row.
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=>'Steps: 9,412\nExercise minutes: 34\nResting heart rate: 61'}}));
 await page.locator('[data-today-sheet="watch"]').click();
 await page.locator('#sheet .health-card').getByRole('button',{name:'Paste',exact:true}).click();
 await page.waitForFunction(()=>/9,412/.test(document.querySelector('main').textContent));
 await page.keyboard.press('Escape');
 await page.locator('#sheet').waitFor({state:'hidden'});
 assert.match(await page.locator('.ah-pill[data-today-view="fitness"]').innerText(),/9,412 Steps/);
 assert.match(await page.locator('[data-today-sheet="watch"]').innerText(),/9,412 steps · 61 bpm/);
 // Charts live inside Progress detail sheets and answer both pointer and keyboard, with a table view.
 await page.locator('#tabbar').getByRole('link',{name:'Progress',exact:true}).click();
 await page.locator('.ah-pill[data-progress-view="goal"][aria-pressed="true"]').waitFor();
 await page.locator('.ah-pill[data-progress-view="body"]').click();
 const weight=page.locator('main .chart-plot[aria-label^="Weight"]');
 await weight.scrollIntoViewIfNeeded();
 await weight.hover();
 await page.locator('main .chart-plot.active .chart-tip').waitFor({state:'visible'});
 assert.match(await weight.locator('.chart-tip').innerText(),/70\.2 kg/);
 const weightFigure=page.locator('main figure.chart',{has:page.locator('.chart-plot[aria-label^="Weight"]')});
 await weightFigure.locator('.chart-data summary').click();
 assert.match(await weightFigure.locator('.chart-data table').innerText(),/70\.2/);
 assert.match(await page.locator('main .chart-plot[aria-label^="Active minutes"]').getAttribute('aria-label'),/This week so far: 34 of 150 minutes/);
 assert.match(await page.locator('main [aria-labelledby="measurement-title"]').innerText(),/No waist, chest or arm measurements/);
 await page.locator('.ah-pill[data-progress-view="bp"]').click();
 const pressure=page.locator('main .chart-plot[aria-label^="Blood pressure"]');
 await pressure.focus();
 assert.match(await pressure.locator('.chart-tip').innerText(),/118 mm Hg\s+Top[\s\S]*76 mm Hg\s+Bottom/);
 await page.locator('.ah-pill[data-progress-view="streak"]').click();
 assert.equal(await page.locator('main .heatmap').count(),1);
 await page.locator('.ah-pill[data-progress-view="calendar"]').click();
 await page.locator('.cal[data-cal="tracker"]').waitFor();
 assert.equal(await page.locator('#tabbar [aria-current]').innerText(),'Progress');
 await page.locator('#tabbar').getByRole('link',{name:'Today',exact:true}).click();
 // Another day opens in place on Today; the Today tab comes back to today.
 await page.locator('.cal [data-cal-date="2026-12-07"]').click();
 assert.equal(await page.locator('#today-plan-title').innerText(),'Monday, Dec 7');
 await page.locator('#tabbar').getByRole('link',{name:'Today',exact:true}).click();
 await page.locator('#log-button').click();
 assert.match(await page.locator('#sheet').innerText(),/^Log/);
 await page.locator('#sheet [data-close-dialog="sheet"]').click();
 await page.locator('#sheet').waitFor({state:'hidden'});
 await page.locator('.task-main[data-open-workout]').click();
 await page.getByRole('heading',{name:'Gym',exact:true}).waitFor();
 assert.equal(await page.locator('[data-gym][aria-pressed="true"]').getAttribute('data-gym'),await page.evaluate(()=>String(dayOf(dateFrom(today)))));
 await page.locator('#tabbar').getByRole('link',{name:'Today',exact:true}).click();
 await page.locator('.rings-card').waitFor();
 assert.equal(await fits(page),true);
 await page.locator('#tabbar').getByRole('link',{name:'Gym',exact:true}).click();
 await page.locator('[data-bp-check]').waitFor();
 assert.match(await page.locator('[data-bp-check]').innerText(),/BP, mm Hg\s+118\/76/);
 assert.deepEqual(errors,[]);
 await page.close();
}

// Sample data for the README screenshots. Keep it generic: no personal measurements.
function sampleRecords(){
 const key=n=>{const d=new Date(2026,11,7+n,12);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 const checkins={}, log={}, calories={};
 for(let i=-27;i<=0;i++){
  if(i%2===0)checkins[key(i)]={weight:Math.round((68.6-(i+27)*.01+((i*7+70)%5)*.06)*10)/10};
  if(i%3===0)Object.assign(checkins[key(i)]??={},{systolic:116+((i*5+90)%7),diastolic:74+((i*3+90)%5)});
  if(i<0&&i%4)Object.assign(checkins[key(i)]??={},{minutes:20+((-i*13)%25)});
  if(i<0)log[key(i)]={scheduleVersion:2,0:'done',1:'done',3:i%6?'done':'missed',4:'done'};
  if(i<0&&i>-8)calories[key(i)]={intake:2150+i*12,burn:2240};
 }
 log[key(0)]={scheduleVersion:2,0:'done',breakfastId:'nutsdahi'};
 Object.assign(checkins[key(0)]??={},{minutes:32});
 return {'ff-anchor':JSON.stringify(key(0)),'ff-program-start':JSON.stringify(key(-7)),'ff-checkin':JSON.stringify(checkins),'ff-log':JSON.stringify(log),'ff-calories':JSON.stringify(calories)};
}
// Ask Claude: Share and Copy hand plain text to the share sheet or clipboard and make no network requests.
async function askFlow(browser){
 const page=await open(browser,{viewport:{width:320,height:700}});
 page.setDefaultTimeout(7000);
 await page.clock.setFixedTime(new Date(2026,11,7,8,30));
 const requests=[];
 page.on('request',request=>{if(!/^(data|about|blob):/.test(request.url())&&!request.url().startsWith(site))requests.push(request.url())});
 const errors=await load(page,'#ask',sampleRecords());
 await page.getByRole('heading',{name:'Ask Claude',exact:true}).waitFor();
 assert.equal(await page.locator('#tabbar [aria-current]').count(),0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.equal(await page.getByRole('link',{name:'Open Claude',exact:true}).getAttribute('href'),'https://claude.ai/new');
 assert.equal(await page.getByRole('link',{name:'Open Claude Code',exact:true}).getAttribute('href'),'https://claude.ai/code');
 const status=async(selector,text)=>page.waitForFunction(([selector,text])=>document.querySelector(selector).textContent===text,[selector,text]);
 // Without a share sheet, Share copies the same text the preview shows.
 await page.evaluate(()=>{
  window.copied=[];window.shared=[];
  Object.defineProperty(navigator,'share',{configurable:true,value:undefined});
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.copied.push(text)}}});
 });
 await page.getByRole('button',{name:'Share with Claude'}).click();
 await status('#summary-status','Summary copied. Open Claude and paste it into a new chat.');
 const copied=await page.evaluate(()=>window.copied[0]);
 assert.match(copied,/^Pulse & Plates summary, Nov 24 to Dec 7 \(14 days\)/);
 assert.match(copied,/Blood pressure: \d+ readings, average \d+\/\d+ mm Hg/);
 assert.match(copied,/Workouts marked done: 13 of 14 days/);
 assert.equal(copied,await page.locator('#summary-text').textContent());
 await page.locator('.share-preview summary').click();
 assert.equal(await page.locator('#summary-text').isVisible(),true);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 // With a share sheet, only plain text goes to it.
 await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.shared.push(data)}}));
 await page.getByLabel('Summary covers').selectOption('7');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'share-days');
 await page.getByRole('button',{name:'Share with Claude'}).click();
 await status('#summary-status','Summary shared.');
 const sent=await page.evaluate(()=>window.shared[0]);
 assert.deepEqual(Object.keys(sent),['text']);
 assert.match(sent.text,/^Pulse & Plates summary, Dec 1 to Dec 7 \(7 days\)/);
 await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw new DOMException('Cancelled','AbortError')}}));
 await page.getByRole('button',{name:'Share with Claude'}).click();
 await status('#summary-status','Sharing cancelled.');
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('Denied')}}}));
 await page.getByRole('button',{name:'Copy summary'}).click();
 await status('#summary-status','This browser could not copy. Select the text and copy it instead.');
 // A change request needs text, keeps it through a re-render, and copies or shares it.
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.copied.push(text)}}}));
 await page.getByRole('button',{name:'Copy request'}).click();
 assert.equal(await page.locator('#change-status').innerText(),'Describe the change first.');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'change-text');
 const request='Add a reminder to stretch on recovery days';
 await page.getByLabel('What should change?').fill(request);
 await page.getByLabel('Summary covers').selectOption('28');
 assert.equal(await page.getByLabel('What should change?').inputValue(),request);
 await page.getByRole('button',{name:'Copy request'}).click();
 await status('#change-status','Request copied. Open Claude Code, pick the repository and paste it.');
 assert.match(await page.evaluate(()=>window.copied.at(-1)),new RegExp('Change: '+request+'\\n'));
 await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.shared.push(data)}}));
 await page.getByRole('button',{name:'Share request'}).click();
 await status('#change-status','Request shared.');
 assert.match(await page.evaluate(()=>window.shared.at(-1).text),/^Please update the Pulse & Plates app/);
 // The profile menu links here.
 await page.locator('#tabbar').getByRole('link',{name:'Today',exact:true}).click();
 await page.getByRole('button',{name:/^Profile, supplements/}).click();
 const menu=page.getByRole('dialog',{name:'My profile'});
 await menu.getByRole('link',{name:/^Ask Claude/}).click();
 await page.getByRole('heading',{name:'Ask Claude',exact:true}).waitFor();
 await menu.waitFor({state:'hidden'});
 assert.deepEqual(requests,[]);
 assert.deepEqual(errors,[]);
 await page.close();
}
async function screenshots(browser){
 for(const colorScheme of ['light','dark']){
  const page=await open(browser,{viewport:{width:390,height:844},deviceScaleFactor:2,colorScheme});
  await page.clock.setFixedTime(new Date(2026,11,7,8,30));
  // Dark OLED is the default; Light is a choice saved in Settings.
  const errors=await load(page,'#today',{...sampleRecords(),...(colorScheme==='light'?{'ff-theme':'"light"'}:{})});
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),colorScheme);
  await page.screenshot({path:path.join(root,'screenshots/today'+(colorScheme==='dark'?'-dark':'')+'.png'),animations:'disabled'});
  if(colorScheme==='dark'){
   await page.locator('#tabbar').getByRole('link',{name:'Meals',exact:true}).click();
   await loaded(page,'.ui-row-thumb img.meal-photo');
   await page.screenshot({path:path.join(root,'screenshots/meal-cards.png'),animations:'disabled'});
   await page.locator('#tabbar').getByRole('link',{name:'Gym',exact:true}).click();
   await page.locator('[data-focus-start]').click();
   await loaded(page,'#focus img');
   // The watch nudge shows until the first set; after Save set the rest bar sits fully above the footer.
   await page.getByText('Start Traditional Strength Training on your Apple Watch').waitFor();
   await page.locator('#focus').locator('form[data-set-lift] button[type="submit"]').click();
   const rest=page.locator('#focus .focus-rest');
   await rest.waitFor();
   // Measure once the slide-in animation has settled.
   await rest.evaluate(element=>Promise.all(element.getAnimations().filter(animation=>animation.animationName==='pop').map(animation=>animation.finished)));
   const box=await rest.boundingBox(), foot=await page.locator('#focus footer, #focus .focus-foot').last().boundingBox(), vh=page.viewportSize().height;
   assert.ok(box.y>=0&&box.y+box.height<=Math.min(vh,foot.y)+1,'rest bar clipped: '+JSON.stringify({box,foot,vh}));
   await page.screenshot({path:path.join(root,'screenshots/focus-mode.png'),animations:'disabled'});
  }
  assert.deepEqual(errors,[]);
  await page.close();
 }
}

// v50 HIG & interaction regression suite: real finger tracking, scroll fade shield, rapid reopen, Focus Mode rest bounds, form drafts, tab scroll restoration, Back closes dialogs, top-layer toast, Light tab tint & glass modes.
async function v50AuditFlow(browser){
 const page=await open(browser,{viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 page.setDefaultTimeout(7000);
 await page.clock.setFixedTime(new Date(2026,11,7,9,0));
 const errors=await load(page,'#today',sampleRecords());
 await page.locator('.rings-card').waitFor();
 // P1-4 & P1-5: Active tab tint in Dark and Light, and distinct Clear/Balanced/Tinted glass modes on .tabbar.
 const tabInfo=()=>page.evaluate(()=>{
  const a=document.querySelector('#tabbar a[aria-current]'), b=document.querySelector('#tabbar a:not([aria-current])'), bar=document.querySelector('#tabbar');
  const cb=getComputedStyle(bar);
  return {active:getComputedStyle(a).color,inactive:getComputedStyle(b).color,bg:cb.backgroundColor+'|'+cb.backgroundImage};
 });
 const darkTab=await tabInfo();
 assert.notEqual(darkTab.active,darkTab.inactive,'Dark active tab must differ from inactive');
 const glassBgs=new Set();
 for(const mode of ['balanced','clear','tinted']){
  await page.evaluate(m=>{if(m==='balanced')delete document.documentElement.dataset.glass;else document.documentElement.dataset.glass=m},mode);
  glassBgs.add((await tabInfo()).bg);
 }
 assert.equal(glassBgs.size,3,'Clear, Balanced and Tinted glass modes must produce distinct .tabbar backgrounds');
 await page.evaluate(()=>{delete document.documentElement.dataset.glass;document.documentElement.dataset.theme='light'});
 const lightTab=await tabInfo();
 assert.notEqual(lightTab.active,lightTab.inactive,'Light active tab must differ from inactive');
 await page.evaluate(()=>{document.documentElement.dataset.theme='dark'});

 // P0-1: Pull-to-dismiss moves the sheet 1:1 with the finger (not frozen by animation fill-mode); slow 70px drag snaps back.
 await page.locator('[data-today-sheet="checkin"]').click();
 await page.locator('#sheet[open]').waitFor();
 await page.waitForTimeout(420);
 const dragCheck=await page.evaluate(async()=>{
  const dlg=document.querySelector('#sheet');
  const top0=dlg.getBoundingClientRect().top;
  const fire=(type,y)=>{
   const t={clientX:195,clientY:y};
   const ev=new Event(type,{bubbles:true,cancelable:true});
   Object.defineProperty(ev,'touches',{value:type==='touchend'?[]:[t]});
   Object.defineProperty(ev,'changedTouches',{value:[t]});
   dlg.dispatchEvent(ev);
  };
  fire('touchstart',top0+20);
  await new Promise(r=>setTimeout(r,260));
  fire('touchmove',top0+90);
  const topMid=dlg.getBoundingClientRect().top;
  fire('touchend',top0+90);
  await new Promise(r=>setTimeout(r,280));
  return {delta:Math.round(topMid-top0),stillOpen:dlg.open,afterTop:Math.round(dlg.getBoundingClientRect().top),top0:Math.round(top0)};
 });
 assert.ok(dragCheck.delta>=60&&dragCheck.delta<=80,'Sheet should track 70px drag 1:1, got '+dragCheck.delta);
 assert.equal(dragCheck.stillOpen,true,'70px slow drag should snap back on a tall sheet');

 // P0-2: Sheet chrome fade is hidden at scroll 0 and fades in when scrolled.
 const fade0=await page.evaluate(()=>getComputedStyle(document.querySelector('#sheet .sheet-chrome'),'::before').opacity);
 assert.equal(fade0,'0','Sheet title fade must be hidden at scroll 0');
 await page.locator('#sheet .measurement-fields summary').click();
 await page.evaluate(()=>{const s=document.querySelector('#sheet');s.scrollTop=40;s.dispatchEvent(new Event('scroll'))});
 await page.waitForTimeout(220);
 const fade1=await page.evaluate(()=>getComputedStyle(document.querySelector('#sheet .sheet-chrome'),'::before').opacity);
 assert.equal(fade1,'1','Sheet title fade must appear once scrolled');
 await page.evaluate(()=>{const s=document.querySelector('#sheet');s.scrollTop=0;s.dispatchEvent(new Event('scroll'))});

 // P0-5: Unsaved check-in edits persist in memory across sheet close and reopen.
 await page.locator('#sheet #checkin').getByLabel('Weight (kg)').fill('71.1');
 await page.locator('#sheet [data-close-dialog="sheet"]').click();
 await page.locator('#sheet').waitFor({state:'hidden'});
 await page.locator('[data-today-sheet="checkin"]').click();
 await page.locator('#sheet[open]').waitFor();
 assert.equal(await page.locator('#sheet #checkin').getByLabel('Weight (kg)').inputValue(),'71.1','Unsaved weight draft should survive sheet reopen');

 // P0-3: Rapid close + reopen at 40, 120 and 200 ms must stay open (no stale animationend self-close).
 for(const delay of [40,120,200]){
  await page.evaluate(ms=>new Promise(resolve=>{
   closeSheet();
   setTimeout(()=>{document.querySelector('[data-today-sheet="checkin"]').click();resolve()},ms);
  }),delay);
  await page.waitForTimeout(550);
  assert.equal(await page.evaluate(()=>document.querySelector('#sheet').open),true,'Sheet reopened after '+delay+'ms must stay open');
 }
 await page.locator('#sheet [data-close-dialog="sheet"]').click();
 await page.locator('#sheet').waitFor({state:'hidden'});

 // P1-2: Scroll position is preserved per tab and tapping active tab scrolls to top.
 const scrolledY=await page.evaluate(()=>{window.scrollTo(0,260);return Math.round(window.scrollY)});
 assert.ok(scrolledY>=150,'Today should be scrollable before switching tabs');
 await page.locator('#tabbar').getByRole('link',{name:'Gym',exact:true}).click();
 await page.getByRole('heading',{name:'Gym',exact:true}).waitFor();
 await page.locator('#tabbar').getByRole('link',{name:'Today',exact:true}).click();
 await page.locator('.rings-card').waitFor();
 await page.waitForTimeout(80);
 const restoredY=await page.evaluate(()=>Math.round(window.scrollY));
 assert.ok(Math.abs(restoredY-scrolledY)<=24,'Today scroll should restore (~'+scrolledY+'), got '+restoredY);
 await page.locator('#tabbar').getByRole('link',{name:'Today',exact:true}).click();
 await page.waitForFunction(()=>Math.round(window.scrollY)===0);

 // P1-1: Browser Back closes an open recipe dialog without leaving it stuck over the previous route.
 await page.locator('#tabbar').getByRole('link',{name:'Meals',exact:true}).click();
 await page.locator('[data-meal-detail]').first().click();
 await page.locator('#sheet [data-recipe]').click();
 await page.locator('#recipe[open]').waitFor();
 await page.goBack();
 await page.locator('#recipe').waitFor({state:'hidden'});

 // P0-4, P1-1, P1-3, P1-6: Focus Mode keeps Save set + steppers visible during rest across phone sizes, keeps keyboard down on open, shows toasts in top layer, and closes on Back.
 await page.locator('#tabbar').getByRole('link',{name:'Gym',exact:true}).click();
 await page.locator('[data-gym="0"]').click();
 await page.locator('[data-focus-start]').click();
 await page.locator('#focus[open]').waitFor();
 assert.notEqual(await page.evaluate(()=>document.activeElement?.name||''),'reps','Opening Focus Mode must not focus reps input');
 await page.locator('#focus [data-focus-form] [name="load"]').fill('12');
 await page.locator('#focus [data-focus-form] button[type="submit"]').click();
 await page.waitForFunction(()=>document.querySelector('#focus')?.hasAttribute('data-rest-phase'));
 for(const vp of [{width:390,height:844},{width:375,height:667},{width:320,height:693},{width:320,height:568},{width:844,height:390}]){
  await page.setViewportSize(vp);
  await page.waitForTimeout(60);
  const vis=await page.evaluate(()=>{
   const body=document.querySelector('#focus .focus-body').getBoundingClientRect();
   const save=document.querySelector('#focus .gs-save-pill').getBoundingClientRect();
   const reps=document.querySelector('#focus [name="reps"]').getBoundingClientRect();
   return {bodyBottom:Math.round(body.bottom),saveBottom:Math.round(save.bottom),repsBottom:Math.round(reps.bottom),saveTop:Math.round(save.top),bodyTop:Math.round(body.top)};
  });
  assert.ok(vis.saveBottom<=vis.bodyBottom+2&&vis.saveTop>=vis.bodyTop-2,'Save set must sit inside .focus-body at '+vp.width+'x'+vp.height+': '+JSON.stringify(vis));
  assert.ok(vis.repsBottom<=vis.bodyBottom+2,'Steppers must sit inside .focus-body at '+vp.width+'x'+vp.height+': '+JSON.stringify(vis));
 }
 await page.setViewportSize({width:390,height:844});
 // P1-3: Toast rendered inside open Focus Mode dialog so it sits in the top layer above Focus Mode.
 await page.evaluate(()=>toast('New PR — 14 kg × 10'));
 const toastInFocus=await page.evaluate(()=>{
  const t=document.querySelector('#toast'), f=document.querySelector('#focus');
  return Boolean(t&&f&&f.contains(t));
 });
 assert.equal(toastInFocus,true,'Toast must mount inside open Focus Mode dialog');
 // Back closes the workout queue first and keeps the workout open, then closes Focus Mode.
 await page.locator('[data-focus-queue]').click();
 await page.locator('#sheet[open]').waitFor();
 await page.goBack();
 await page.locator('#sheet').waitFor({state:'hidden'});
 assert.equal(await page.evaluate(()=>document.querySelector('#focus').open),true,'Back must not close the workout under the queue');
 await page.goBack();
 await page.locator('#focus').waitFor({state:'hidden'});
 assert.deepEqual(errors,[]);
 await page.close();
}

// v51: drafts never overwrite newer records or change units, a real new best is announced, and the first Play rep uses the 3D athlete.
// v60: food search and saved foods, About you, the goal check, sync states, the CSV round trip and the content security policy.
async function v60Flow(browser){
 for(const [width,theme] of [[320,'dark'],[393,'light'],[430,'dark']]){
  const page=await open(browser,{viewport:{width,height:852},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(9000);
  const blocked=[];
  page.on('console',message=>{if(/Content Security Policy/i.test(message.text()))blocked.push(message.text())});
  const errors=await load(page,'#today',{'ff-theme':JSON.stringify(theme)});
  const saved=key=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key), sheet=page.locator('#sheet');
  // Colour contrast of every visible text node against the solid colour behind it.
  const faint=()=>page.evaluate(theme=>{
   const parse=text=>{const n=text.match(/[\d.]+/g).map(Number);return [n[0],n[1],n[2],n[3]??1]}, mix=(top,under)=>top.slice(0,3).map((v,i)=>v*top[3]+under[i]*(1-top[3])).concat(1);
   const lum=c=>{const [r,g,b]=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
   const out=new Set(), scope=document.querySelector('dialog[open]')||document.querySelector('main');
   for(const el of scope.querySelectorAll('.macros *,.avoid-note *,.sync-list *,.coach-card *,.goal-groups *,.food-results *,.food-kcal,.avoid-fields *,.hp-p-goal .ui-row *')){
    if(!el.offsetParent||![...el.childNodes].some(node=>node.nodeType===3&&node.data.trim()))continue;
    const layers=[];for(let at=el;at;at=at.parentElement){const style=getComputedStyle(at);if(style.backgroundImage!=='none'&&!/^(BODY|HTML)$/.test(at.tagName))break;layers.push(parse(style.backgroundColor))}
    let under=theme==='light'?[242,242,247,1]:[0,0,0,1];
    for(const layer of layers.reverse())under=mix(layer,under);
    const text=mix(parse(getComputedStyle(el).color),under), a=lum(text), b=lum(under), ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    if(ratio<4.5)out.add(el.className+' '+el.textContent.trim().slice(0,24)+' '+ratio.toFixed(2));
   }
   return [...out];
  },theme);
  const small=()=>page.evaluate(()=>[...document.querySelectorAll('#sheet :is(button,input:not([type=checkbox]),select,.check-row)')].filter(el=>el.offsetParent&&!el.closest('.visually-hidden,.close,.ruler-wrap')&&!el.matches('.dial-toggle')).filter(el=>el.getBoundingClientRect().height<43.5).map(el=>el.outerHTML.slice(0,80)));
  // About you: an estimate appears, foods to avoid are flagged, and both survive a reload.
  await page.evaluate(()=>{location.hash='settings'});
  await page.locator('[data-settings-sheet="profile"]').click();
  await sheet.getByLabel('Weight in kg').fill('80');await sheet.getByLabel('Height in cm').fill('180');await sheet.getByLabel('Birth year').fill('1996');
  await sheet.getByLabel('Sex, for the formula').selectOption('male');await sheet.getByLabel('Usual day, with training').selectOption('moderate');await sheet.getByLabel('Soy').check();
  assert.deepEqual(await small(),[]);
  await sheet.getByRole('button',{name:'Save profile'}).click();
  await sheet.locator('[data-estimate]',{hasText:'about 3,050 kcal'}).waitFor();
  assert.deepEqual(await saved('ff-about'),{birthYear:1996,sex:'male',activity:'moderate',avoid:['soy']});
  assert.deepEqual(await faint(),[]);
  await page.keyboard.press('Escape');await sheet.waitFor({state:'hidden'});
  // The goal: choosing it changes the target straight away.
  await page.locator('[data-settings-sheet="goal"]').click();
  await sheet.getByLabel('Goal',{exact:true}).selectOption('build');
  await page.waitForFunction(()=>calorieTarget().target===2850);
  await page.keyboard.press('Escape');await sheet.waitFor({state:'hidden'});
  // Search, weigh, add and undo a food, all from the + button.
  await page.locator('#log-button').click();await sheet.locator('[data-quick-add]').click();
  await sheet.getByLabel('Find a food').fill('greek yog');
  await sheet.locator('[data-food-pick="i:dahi"]').click();
  await sheet.getByLabel('Grams',{exact:true}).fill('200');
  await sheet.locator('.food-kcal',{hasText:'146'}).waitFor();
  assert.deepEqual(await faint(),[]);
  await sheet.getByRole('button',{name:'Add to today'}).click();
  assert.deepEqual(Object.values(await saved('ff-extras'))[0],[{name:'Plain strained dahi, 200 g',kcal:146,protein:16,carbs:9,fat:5,fiber:0}]);
  await page.locator('#log-button').click();await sheet.locator('[data-quick-add]').click();
  const form=sheet.locator('[data-quick-form]');
  await form.getByLabel('Calories (kcal)').fill('210');await form.getByLabel('Protein (g)').fill('20');await form.getByLabel('Name').fill('Protein bar');await form.getByLabel('Save to my foods').check();
  assert.deepEqual(await small(),[]);
  await form.getByRole('button',{name:'Add'}).click();
  await page.locator('#log-button').click();await sheet.locator('[data-quick-add]').click();
  await sheet.locator('[data-food-pick^="m:"]',{hasText:'Protein bar'}).waitFor();
  await page.keyboard.press('Escape');await sheet.waitFor({state:'hidden'});
  await page.evaluate(()=>{location.hash='today'});
  await page.locator('[data-today-sheet="extras"]').click();
  await sheet.locator('[data-extra-remove="0"]').click();
  await page.locator('[data-toast-action]').click();
  assert.equal(Object.values(await saved('ff-extras'))[0].length,2);
  await page.keyboard.press('Escape');await sheet.waitFor({state:'hidden'});
  // Meals show all four macros and the flag, and nothing scrolls sideways.
  await page.evaluate(()=>{location.hash='plan'});
  await page.locator('main .macros').first().waitFor();
  assert.equal(await page.locator('main .hp-plan .macros').first().locator('li').count(),4);
  assert.equal(await fits(page),true,'Meals '+width);assert.deepEqual(await faint(),[]);
  // A sync with a blank and a zero says so, reading by reading.
  await page.evaluate(()=>{location.hash='sync?steps=0&kcal=2092%20kJ&hrv=&rhr=60'});
  await page.waitForFunction(()=>lastSync?.got.length===3);
  await page.evaluate(()=>openSheet(todaySheet('watch'),null));
  assert.deepEqual(await page.locator('#sheet [data-sync-state]').evaluateAll(list=>list.map(el=>el.dataset.syncState)),['zero','none','today','today','blank','none']);
  assert.match(await page.locator('#sheet .sync-list').innerText(),/500 kcal/);assert.deepEqual(await faint(),[]);
  await page.keyboard.press('Escape');await sheet.waitFor({state:'hidden'});
  // Goal page: every muscle opens its own charts, and the charts answer the keyboard.
  await page.evaluate(()=>{workoutSets={};for(let w=0;w<6;w++)workoutSets[dateKey(offset(dateFrom(today),-7*w-1))]={press:[{reps:10,kg:30-w}],curl:[{reps:10,kg:12-w*.5}],cableCrunch:[{reps:12,kg:30-w}]};progressView='goal';location.hash='progress'});
  await page.locator('.hp-p-goal').waitFor();
  for(const group of ['Biceps','Triceps','Core','Back','Shoulders','Legs','Chest']){
   await page.locator('.goal-groups [data-goal-group="'+group+'"]').click();
   await page.locator('main .chart-plot[aria-label^="'+group+' sets"]').waitFor();
  }
  await page.locator('main .chart-plot[aria-label^="Chest strength"]').focus();
  assert.match(await page.locator('main .chart-plot[aria-label^="Chest strength"] .chart-tip').innerText(),/\d/);
  assert.equal(await fits(page),true,'Goal '+width);assert.deepEqual(await faint(),[]);
  // The workout CSV comes back exactly as it was, twice.
  const trip=await page.evaluate(async()=>{
   const before={'2026-11-02':{pushUp:[{reps:12,kg:null},{reps:10,kg:null}],press:[{reps:10,kg:20,kind:'w'},{reps:9,kg:22}]},'2026-11-04':{sidePlank:[{reps:30,kg:null}]}};
   workoutSets=structuredClone(before);let csv='';const Real=Blob;window.Blob=function(parts,options){csv=parts[0];return new Real(parts,options)};exportWorkoutCsv();window.Blob=Real;
   workoutSets={};const run=()=>importWorkoutCsv({files:[{text:async()=>csv}],value:''});await run();await run();
   return JSON.stringify(workoutSets)===JSON.stringify(before);
  });
  assert.equal(trip,true);
  assert.deepEqual(blocked,[]);assert.deepEqual(errors,[]);
  await page.close();
 }
}
// v59: everything can be logged from the + button on any page, and the five-day plan runs in a real browser.
async function v59Flow(browser){
 for(const [width,theme] of [[320,'dark'],[390,'light'],[430,'dark'],[1280,'light']]){
  const page=await open(browser,{viewport:{width,height:844},isMobile:width<760,hasTouch:width<760});
  page.setDefaultTimeout(9000);
  const errors=await load(page,'#today',{'ff-theme':JSON.stringify(theme),'ff-program-start':'"2026-11-30"','ff-checkin':'{"2026-12-08":{"weight":70.4,"waist":80}}'});
  const saved=key=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const small=scope=>page.evaluate(scope=>[...document.querySelectorAll(scope+' :is(button,input,summary)')].filter(el=>el.offsetParent&&!el.closest('.visually-hidden,.close')).map(el=>[el.getBoundingClientRect(),el]).filter(([b])=>b.height<43.5||b.width<43.5).map(([b,el])=>el.outerHTML.slice(0,90)+' '+Math.round(b.width)+'x'+Math.round(b.height)),scope);
  // The + button clears the tab bar and is there on every page.
  for(const hash of ['plan','menu','recipes','prep','gym','progress','tracker','settings','supplements','today']){
   await page.evaluate(hash=>{location.hash=hash},hash);
   await page.waitForFunction(hash=>route()===hash,hash);
   const gap=await page.evaluate(()=>{const a=document.querySelector('#tabbar').getBoundingClientRect(),b=document.querySelector('#log-button').getBoundingClientRect();return [a.width?b.left-a.right:9,innerWidth-b.right]});
   assert.ok(gap[0]>=4&&gap[1]>=8,hash+' '+width+' '+gap);
   assert.equal(await fits(page),true,hash+' '+width);
  }
  await page.locator('#log-button').click();
  await page.locator('#sheet .log-list').waitFor();
  await page.waitForTimeout(500);
  assert.deepEqual(await small('#sheet'),[],'Log sheet targets at '+width);
  assert.equal(await page.evaluate(()=>{const s=document.querySelector('#sheet');return s.scrollWidth<=s.clientWidth}),true,'Log sheet sideways '+width);
  await page.locator('#sheet .log-row').first().click();
  await page.locator('#sheet .log-row.is-done').waitFor();
  assert.equal(await page.locator('main .task.is-done').count(),1);
  await page.locator('#sheet [data-water-add="250"]').click();
  await page.locator('#sheet [data-water-add="250"]').click();
  await page.locator('#sheet [data-water-add="-250"]').click();
  assert.equal((await saved('ff-water'))['2026-12-09'].ml,250);
  // Weight: starts at the last value, steps by 0.1, keeps earlier days and other readings.
  await page.locator('#sheet [data-log-field="weight"]').click();
  assert.equal(await page.locator('#sheet [name="weight"]').inputValue(),'70.4');
  await page.locator('#sheet').getByRole('button',{name:'Less: Weight (kg)'}).click();
  await page.locator('#sheet .log-form [type="submit"]').click();
  await page.locator('#sheet [data-log-status]').waitFor();
  assert.match(await page.locator('#sheet [data-log-status]').innerText(),/Weight saved: 70\.3 kg/);
  // Blood pressure: starts empty, rejects a swapped pair, and shows the lifting limit when it applies.
  await page.locator('#sheet [data-log-field="bp"]').click();
  assert.equal(await page.locator('#sheet [name="systolic"]').inputValue(),'');
  await page.locator('#sheet [name="systolic"]').fill('80');
  await page.locator('#sheet [name="diastolic"]').fill('120');
  await page.locator('#sheet .log-form [type="submit"]').click();
  assert.match(await page.locator('#sheet [data-log-error]').innerText(),/top number must be higher/);
  await page.locator('#sheet [name="systolic"]').fill('166');
  await page.locator('#sheet [name="diastolic"]').fill('96');
  await page.locator('#sheet .log-form [type="submit"]').click();
  assert.match(await page.locator('#sheet [data-log-status]').innerText(),/above the lifting limit, so skip lifting/);
  assert.deepEqual((await saved('ff-checkin'))['2026-12-09'],{weight:70.3,systolic:166,diastolic:96});
  assert.deepEqual((await saved('ff-checkin'))['2026-12-08'],{weight:70.4,waist:80});
  // Back returns to Log, extras open from it, and Escape closes.
  await page.locator('#sheet [data-log-field="sleep"]').click();
  await page.locator('#sheet .log-back').click();
  await page.locator('#sheet .log-list').waitFor();
  await page.locator('#sheet [data-quick-add]').click();
  await page.locator('#sheet [data-quick-preset="shake"]').click();
  await page.locator('#sheet').waitFor({state:'hidden'});
  assert.equal((await saved('ff-extras'))['2026-12-09'].length,1);
  // An exercise is one tap from its set log, starting from sensible values.
  await page.evaluate(()=>{checkins={};location.hash='gym'});
  await page.locator('[data-pick-lift]').first().click();
  const lift=page.locator('#sheet .lift');
  await lift.waitFor();
  await page.waitForTimeout(500);
  assert.deepEqual(await small('#sheet .set-form'),[],'Set form targets at '+width);
  await lift.getByRole('button',{name:'More: Reps'}).click();
  await lift.locator('[name="load"]').fill('12');
  await lift.locator('[data-set-save]').click();
  assert.match(await lift.locator('.set-history').innerText(),/reps · 12 kg/);
  const label=await lift.locator('[data-set-save]').innerText();
  assert.match(label,/^Save (set 2 of \d|an extra set)$/);
  await lift.getByRole('button',{name:'Undo last set'}).click();
  assert.match(await lift.locator('[data-set-save]').innerText(),/^Save set 1 of \d$/);
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state:'hidden'});
  // Start workout from Log opens Focus Mode from another page.
  await page.evaluate(()=>{clearInterval(restInterval);document.querySelector('#rest-timer').hidden=true;location.hash='progress'});
  await page.locator('#log-button').click();
  await page.locator('#sheet [data-log-workout-start]').click();
  await page.locator('#focus[open] .focus-title').waitFor();
  assert.equal(await page.evaluate(()=>route()),'gym');
  await page.locator('#focus [data-focus-close]').first().click();
  await page.locator('#focus').waitFor({state:'hidden'});
  // The five-day week in the calendar strip.
  await page.evaluate(()=>{gymMonday=dateFrom('2026-12-28');gymDay=0;render()});
  assert.equal(await page.locator('.workout-week .has-lift').count(),5);
  for(const [d,name,count] of [[0,'Chest, triceps & abs',6],[1,'Back & biceps',5],[2,'Legs & core',6],[3,'Recovery',0],[4,'Upper chest, shoulders & arms',5],[5,'Legs, back & core, lighter',5],[6,'Recovery',0]]){
   await page.locator('[data-gym="'+d+'"]').click();
   assert.equal(await page.locator('#workout-title').innerText(),name);
   assert.equal(await page.locator('[data-pick-lift]').count(),count);
   assert.equal(await fits(page),true);
  }
  // The same calendar on every page: Day, Week and Month fit, targets are large enough, and a day opens from each.
  for(const [hash,kind] of [['today','today'],['plan','plan'],['gym','gym'],['tracker','tracker']]){
   await page.evaluate(hash=>{location.hash=hash},hash);
   await page.locator('.cal[data-cal="'+kind+'"]').waitFor();
   await page.evaluate(()=>{goToDate('2026-12-29');render()});
   for(const scope of ['week','month','day']){
    await page.locator('[data-cal-scope="'+scope+'"]').click();
    await page.locator('[data-cal-scope="'+scope+'"][aria-pressed="true"]').waitFor();
    assert.equal(await fits(page),true,kind+' '+scope+' '+width);
    const cut=await page.evaluate(()=>[...document.querySelectorAll('.cal-title strong,.cal-word,.cal-scope button')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.textContent));
    assert.deepEqual(cut,[],kind+' '+scope+' '+width);
    const narrow=width<375?36:44, bad=await page.evaluate(min=>[...document.querySelectorAll('.cal button')].filter(el=>{const b=el.getBoundingClientRect();return b.height<43.5||b.width<min-.5}).map(el=>el.className+' '+Math.round(el.getBoundingClientRect().width)),narrow);
    assert.deepEqual(bad,[],kind+' '+scope+' '+width);
   }
   await page.locator('[data-cal-scope="week"]').click();
   await page.locator('.cal-row[data-cal-date="2026-12-30"]').click();
   await page.locator('.cal [data-cal-date="2026-12-30"][aria-pressed="true"]').waitFor();
   await page.locator('[data-cal-step="1"]').click();
   await page.locator('.cal [data-cal-date="2027-01-06"][aria-pressed="true"]').waitFor();
   await page.locator('[data-cal-today]').click();
   await page.locator('.cal [aria-current="date"][aria-pressed="true"]').waitFor();
  }
  assert.deepEqual(errors,[]);
  await page.close();
 }
}
async function v51Flow(browser){
 const page=await open(browser,{viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 page.setDefaultTimeout(9000);
 const logs=[];
 page.on('console',message=>{if(message.type()==='error')logs.push(message.text())});
 const errors=await load(page,'#today',{...sampleRecords(),'ff-profile':'{"weight":70,"height":170}','ff-workout-sets':'{"2026-12-02":{"press":[{"reps":8,"kg":10}]}}'});
 const close=async()=>{await page.locator('#sheet .close').click();await page.locator('#sheet').waitFor({state:'hidden'})};
 // Draft the weight, log a walk elsewhere, come back and save: both must survive.
 await page.locator('[data-today-sheet="checkin"]').click();
 await page.locator('#sheet [name="weight"]').fill('68.4');
 await close();
 const minutes=await page.evaluate(()=>{addMinutes(today,30);return checkins[today].minutes});
 await page.locator('[data-today-sheet="checkin"]').click();
 assert.equal(await page.locator('#sheet [name="weight"]').inputValue(),'68.4');
 assert.equal(await page.locator('#sheet [name="minutes"]').inputValue(),String(minutes));
 await page.locator('#sheet').getByRole('button',{name:'Save check-in'}).click();
 assert.deepEqual(await page.evaluate(()=>[checkins[today].weight,checkins[today].minutes]),[68.4,minutes]);
 await close();
 // A kilogram draft must not come back as pounds.
 await page.evaluate(()=>{location.hash='settings'});
 await page.locator('[data-settings-sheet="profile"]').click();
 await page.locator('#sheet #height').fill('171');
 await close();
 await page.locator('[data-settings-sheet="gym"]').click();
 await page.locator('#unit-select').selectOption('lb');
 await close();
 await page.locator('[data-settings-sheet="profile"]').click();
 assert.equal(await page.locator('#sheet #weight').inputValue(),'154.3');
 await page.locator('#sheet').getByRole('button',{name:'Save profile'}).click();
 assert.ok(Math.abs(await page.evaluate(()=>profile.weight)-70)<.1);
 await close();
 // Use generic values clears typed values too.
 await page.locator('[data-settings-sheet="labels"]').click();
 await page.locator('#sheet [name="paneer-1"]').fill('999');
 await page.locator('#sheet').getByRole('button',{name:'Use generic values'}).click();
 assert.equal(await page.locator('#sheet [name="paneer-1"]').inputValue(),'');
 await close();
 await page.evaluate(()=>{location.hash='gym'});
 await page.locator('[data-gym="2"]').click();
 await page.evaluate(()=>{gymDay=0;gymMonday=mondayOf(dateFrom(today));render()});
 // First Play rep in this launch: the real athlete, no WebGL errors, and it plays again after going back to the poster.
 await page.locator('[data-pick-lift="press"]').click();
 await page.locator('#sheet .how-to>summary').click();
 const canvas=page.locator('#sheet .figure-viewer canvas');
 for(let round=0;round<2;round++){
  await page.locator('#sheet [data-figure-play]').click();
  await canvas.waitFor({state:'visible'});
  assert.equal(await page.evaluate(()=>Boolean(document.querySelector('#sheet .figure-viewer canvas').getContext('webgl2'))),true,'Play rep must use the 3D athlete');
  await page.locator('#sheet [data-figure-poster]').click();
  await canvas.waitFor({state:'hidden'});
 }
 await close();
 // A new best saved in Focus Mode is shown above it, not wiped by the redraw.
 await page.locator('[data-focus-start]').click();
 await page.locator('#focus [name="load"]').fill('60');
 await page.locator('#focus [name="reps"]').fill('10');
 await page.locator('#focus').locator('form[data-set-lift] button[type="submit"]').click();
 await page.locator('#focus #toast').waitFor({state:'visible'});
 assert.match(await page.locator('#focus #toast').innerText(),/New PR/);
 // Large text: the ring legend never sits under the rings, and nothing runs off the side.
 await page.locator('#focus [data-focus-close]').first().click();
 await page.locator('#focus').waitFor({state:'hidden'});
 await page.waitForFunction(()=>!history.state?.ffFocus);
 await page.locator('#tabbar').getByRole('link',{name:'Today',exact:true}).click();
 await page.locator('.rings-card').waitFor();
 for(const width of [375,390,320])for(const size of [24,32]){
  await page.setViewportSize({width,height:844});
  const clash=await page.evaluate(size=>{
   document.documentElement.style.fontSize=size+'px';
   const ring=document.querySelector('.rings').getBoundingClientRect();
   const under=[...document.querySelectorAll('.ring-legend strong')].some(el=>{const range=document.createRange();range.selectNodeContents(el);const r=range.getBoundingClientRect();return r.right>ring.left+1&&r.left<ring.right&&r.bottom>ring.top&&r.top<ring.bottom});
   const card=document.querySelector('.rings-card').getBoundingClientRect();
   return {under,wide:card.right>innerWidth};
  },size);
  assert.deepEqual(clash,{under:false,wide:false},width+' px at '+size+' px text');
 }
 assert.deepEqual(logs.filter(text=>/WebGL/.test(text)),[]);
 assert.deepEqual(errors,[]);
 await page.close();
}

// v52: the large-graphic pages on Meals, Gym and Progress.
async function v52Flow(browser){
 for(const [width,height] of [[390,844],[375,667],[320,693]]){
  const page=await open(browser,{viewport:{width,height},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(8000);
  await page.clock.setFixedTime(new Date(2026,11,7,9,0));
  const errors=await load(page,'#gym',sampleRecords());
  // Start must be reachable without scrolling, clear of the tab bar, on every phone.
  const start=await page.locator('[data-focus-start]').boundingBox(), tabs=await page.locator('#tabbar').boundingBox();
  if(height>=800)assert.ok(start.y+start.height<=tabs.y,'Start workout sits under the tab bar at '+width+'x'+height);
  assert.equal(await fits(page),true);
  // Progress pills switch in place; every page has one title and stays within the screen.
  await page.evaluate(()=>{location.hash='progress'});
  for(const view of ['body','bp','lifts','muscle','streak','target','longevity','goal']){
   await page.locator('.ah-pill[data-progress-view="'+view+'"]').click();
   await page.locator('.ah-pill[data-progress-view="'+view+'"][aria-pressed="true"]').waitFor();
   assert.equal(await page.locator('main .hp-title').count(),1,view);
   const wide=await page.evaluate(()=>[...document.querySelectorAll('main *')].filter(el=>{const r=el.getBoundingClientRect();return r.width&&r.right>innerWidth+1&&!el.closest('.ah-pill-rail,.hp-swipe,.hp-figure,.chart-data,svg')}).map(el=>el.className||el.tagName));
   assert.deepEqual(wide,[],view+' at '+width);
  }
  // Tapping Progress again returns to its first page; Calendar is in the same row.
  await page.locator('.ah-pill[data-progress-view="bp"]').click();
  await page.locator('#tabbar').getByRole('link',{name:'Progress',exact:true}).click();
  await page.locator('.ah-pill[data-progress-view="goal"][aria-pressed="true"]').waitFor();
  await page.locator('.ah-pill[data-progress-view="calendar"]').click();
  await page.locator('.cal[data-cal="tracker"]').waitFor();
  await page.locator('.ah-pill[data-progress-view="streak"]').click();
  await page.locator('.hp-p-streak').waitFor();
  // Meals: the plate shows the next uneaten meal, and ticking groceries updates the ring.
  await page.evaluate(()=>{location.hash='plan'});
  assert.equal(await page.locator('.hp-plan .hp-title').innerText(),'Lunch Is Next');
  // Meals: swiping or tapping a row changes the picture, title and button together; tapping the picture opens it.
  const picked=kind=>page.evaluate(kind=>({row:[...document.querySelectorAll('[data-hero-pick="'+kind+'"]')].findIndex(el=>el.getAttribute('aria-pressed')==='true'),slide:[...document.querySelectorAll('.hp-slide')].findIndex(el=>el.classList.contains('is-on')),centred:(()=>{const s=document.querySelector('.hp-swipe'),o=document.querySelector('.hp-slide.is-on');return Math.abs(o.offsetLeft+o.offsetWidth/2-s.clientWidth/2-s.scrollLeft)<8})()}),kind);
  await page.evaluate(()=>{const s=document.querySelector('.hp-swipe'),o=s.children[2];s.scrollTo({left:o.offsetLeft+o.offsetWidth/2-s.clientWidth/2})});
  await page.waitForFunction(()=>{const s=document.querySelector('.hp-swipe'),o=s.children[2];return /Dinner/.test(document.querySelector('.hp-title').textContent)&&Math.abs(o.offsetLeft+o.offsetWidth/2-s.clientWidth/2-s.scrollLeft)<8});
  assert.deepEqual(await picked('plan'),{row:2,slide:2,centred:true});
  assert.match(await page.locator('[data-hero-panel="plan"] .primary').innerText(),/dinner/i);
  await page.locator('[data-hero-pick="plan"]').first().click();
  await page.waitForFunction(()=>{const s=document.querySelector('.hp-swipe'),o=s.children[0];return Math.abs(o.offsetLeft+o.offsetWidth/2-s.clientWidth/2-s.scrollLeft)<8});
  assert.equal((await picked('plan')).slide,0);
  assert.equal(await page.locator('.hp-plan .hp-title').innerText(),'Breakfast Is Done');
  await page.locator('.hp-slide.is-on').click();
  await page.locator('#sheet[open] [data-recipe]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#sheet').waitFor({state:'hidden'});
  // Gym: a chosen exercise comes to the top and Start opens that exercise; closing goes back to the next one.
  await page.evaluate(()=>{location.hash='gym'});
  const picture=await page.locator('.hp-slide.is-on .hp-figure').boundingBox();
  assert.ok(picture.width>=width*.75&&picture.height>=150,'Exercise picture too small: '+JSON.stringify(picture));
  await page.evaluate(()=>selectHero('gym',3));
  await page.waitForFunction(()=>{const s=document.querySelector('.hp-swipe'),o=s.children[3];return Math.abs(o.offsetLeft+o.offsetWidth/2-s.clientWidth/2-s.scrollLeft)<8});
  const lift=await page.locator('[data-pick-lift]').nth(3).getAttribute('data-pick-lift');
  assert.equal(await page.locator('.hp-slide.is-on').getAttribute('data-lift-sheet'),lift);
  assert.equal((await page.locator('[data-focus-start]').innerText()).trim(),'Start this exercise');
  await page.locator('[data-focus-start]').click();
  assert.equal(await page.evaluate(()=>focusSession.keys[focusSession.index]),lift);
  await page.locator('#focus [data-focus-close]').first().click();
  await page.locator('#focus').waitFor({state:'hidden'});
  await page.waitForFunction(()=>!history.state?.ffFocus&&document.querySelector('[data-pick-lift]').classList.contains('is-picked'));
  await page.evaluate(()=>{location.hash='prep'});
  const left=()=>page.locator('.hp-groceries .hp-ring strong').innerText().then(Number);
  const before=await left();
  await page.locator('.ui-aisle summary').first().click();
  await page.locator('.grocery label').first().click();
  assert.equal(await left(),before-1);
  await page.evaluate(()=>{location.hash='menu'});
  await page.locator('[data-menu-bar="2"]').click();
  await page.locator('#sheet[open]').waitFor();
  assert.deepEqual(errors,[]);
  await page.close();
 }
}

async function main(){
 const server=await serve();
 site='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({
  executablePath:process.env.PULSE_PLATES_CHROMIUM||'/usr/bin/chromium',
  headless:true
 });
 try{
  const desktop=await open(browser,{viewport:{width:1280,height:1050}});
  desktop.setDefaultTimeout(7000);
  const {workoutDate,stored}=await walkThrough(desktop);

  const mobile=await open(browser,{viewport:{width:390,height:844}});
  mobile.setDefaultTimeout(7000);
  const errors=await load(mobile,'#tracker',stored);
  await mobile.locator('.cal [data-cal-date="'+workoutDate+'"]').click();
  await mobile.locator('[data-day-sheet="meals"]').click();
  assert.equal(await mobile.locator('#sheet').getByRole('button',{name:'Mark breakfast missed'}).getAttribute('aria-pressed'),'true');
  assert.equal(await mobile.locator('#sheet').getByRole('button',{name:'Mark workout done'}).getAttribute('aria-pressed'),'true');
  assert.equal(await fits(mobile),true);
  await mobile.locator('#sheet').getByRole('button',{name:'View workout',exact:true}).click();
  await mobile.locator('[data-gym="0"]').click();
  await mobile.locator('[data-pick-lift="press"]').click();
  assert.match(await mobile.locator('#sheet [data-lift="press"] .set-history').innerText(),/10 reps · 12.5 kg/);
  await mobile.keyboard.press('Escape');
  await mobile.locator('#sheet').waitFor({state:'hidden'});
  assert.equal(await fits(mobile),true);
  // The breakfast swap carried over in the records.
  await mobile.locator('#tabbar').getByRole('link',{name:'Meals',exact:true}).click();
  await mobile.locator('.cal [data-cal-date="2026-12-07"]').click();
  assert.match(await mobile.locator('[data-meal-detail]').first().innerText(),/Roasted edamame & mint dahi/);
  assert.equal(await fits(mobile),true);
  assert.deepEqual(errors,[]);
  // Supplements, Ask Claude and Settings sit in the profile menu on phones.
  await mobile.getByRole('button',{name:/^Profile, supplements/}).click();
  const menu=mobile.getByRole('dialog',{name:'My profile'});
  assert.match(await menu.innerText(),/72\.5 kg · 170 cm/);
  await menu.getByRole('link',{name:/^Settings/}).click();
  await mobile.getByRole('heading',{name:'Settings',exact:true}).waitFor();
  await menu.waitFor({state:'hidden'});
  assert.equal(await mobile.locator('#tabbar [aria-current]').count(),0);
  assert.equal(await fits(mobile),true);
  // Scroll & bottom-bar regression: fixed tabbar must not use transform, must not move during scroll, and sheets must lock background scroll and dismiss on backdrop tap.
  await mobile.locator('#tabbar').getByRole('link',{name:'Today',exact:true}).click();
  await mobile.locator('.rings-card').waitFor();
  const scrollReg=await mobile.evaluate(async()=>{
   const tab=document.querySelector('#tabbar'), cs=getComputedStyle(tab);
   const r0=tab.getBoundingClientRect();
   window.scrollTo(0,Math.max(0,document.documentElement.scrollHeight-innerHeight));
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   const r1=tab.getBoundingClientRect();
   window.scrollTo(0,0);
   return {pos:cs.position,transform:cs.transform,top0:Math.round(r0.top),top1:Math.round(r1.top),left0:Math.round(r0.left),left1:Math.round(r1.left)};
  });
  assert.equal(scrollReg.pos,'fixed');
  assert.equal(scrollReg.transform,'none');
  assert.equal(scrollReg.top0,scrollReg.top1);
  assert.equal(scrollReg.left0,scrollReg.left1);
  await mobile.locator('#tabbar').getByRole('link',{name:'Meals',exact:true}).click();
  await mobile.locator('[data-meal-options]').click();
  await mobile.locator('#sheet[open]').waitFor();
  assert.equal(await mobile.evaluate(()=>getComputedStyle(document.body).overflow),'hidden');
  await mobile.mouse.click(10,10);
  await mobile.locator('#sheet').waitFor({state:'hidden'});
  assert.equal(await mobile.evaluate(()=>document.body.classList.contains('sheet-open')),false);
  await menuFlow(browser);
  await todayFlow(browser);
  await askFlow(browser);
  await v50AuditFlow(browser);
  await v51Flow(browser);
  await v59Flow(browser);
  await v60Flow(browser);
  await v52Flow(browser);
  await screenshots(browser);
  console.log('PASS: Chromium Today rings, week strip, task toggles, check-in, Health paste, chart readouts, heatmap, four-tab bar and profile menu, meal cards with photos, flip, breakfast and lunch pickers with filter chips, choosing from Today, the My menu week planner with same breakfast, repeat and reset, step-by-step cook mode with arrow keys and Mark as eaten, list view, add-ons, recipes, groceries with pantry, schedule, live 3D figures and posters, set logging in kg and lb, rest timer, calendar navigation, profile, label values, backup export, Ask Claude share and copy, and 320–1280 px layouts.');
 }finally{
  await browser.close();
  server.close();
 }
}
main().catch(error=>{console.error(error);process.exitCode=1});
