const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PULSE_PLATES_PLAYWRIGHT || 'playwright-core');

const root = path.resolve(__dirname,'..');
const asset = (file,encoding='utf8')=>fs.readFileSync(path.join(root,'docs',file),encoding);
const embedded = (file,mime)=>'data:'+mime+';base64,'+asset(file,'base64');

async function load(page,hash='#plan',stored={}){
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.evaluate(({hash,stored})=>{
  location.hash=hash;
  Object.defineProperty(window,'localStorage',{value:{
   getItem:key=>stored[key]??null,
   setItem:(key,value)=>{stored[key]=String(value)},
   removeItem:key=>{delete stored[key]},
   key:index=>Object.keys(stored)[index]??null,
   get length(){return Object.keys(stored).length}
  }});
 },{hash,stored});
 const index=asset('index.html');
 const scripts=Array.from(index.matchAll(/<script[^>]+src="([^"]+)"/g),match=>match[1].split('?')[0]);
 await page.setContent(index.replace(/<script\b[^>]*><\/script>/g,'')
  .replace(/<link\b[^>]*>/g,'').replace('src="icon-192.png"','src="'+embedded('icon-192.png','image/png')+'"'));
 await page.addStyleTag({content:asset('styles.css').replace(/^@import .*\n/,'')
  .replaceAll('url(hero.webp)','url('+embedded('hero.webp','image/webp')+')')});
 for(const file of scripts){
  const source=asset(file).replace(/assets\/exercises\/[A-Za-z0-9-]+\.webp/g,src=>embedded(src,'image/webp'));
  await page.addScriptTag({content:source});
 }
 assert.deepEqual(errors,[]);
 assert.equal(await page.title(),'Pulse & Plates');
 assert.equal(await page.locator('#nav a').count(),7);
 assert.equal(await page.locator('#tabbar a').count(),5);
 return errors;
}

async function walkThrough(page){
 const errors=await load(page);
 assert.equal(await page.locator('.daily-meals .meal').count(),3);
 await page.getByRole('button',{name:'Week 1',exact:true}).click();
 await page.getByRole('button',{name:'Mon',exact:true}).click();
 const daily=page.locator('.daily-meals');
 assert.match(await daily.innerText(),/Almond, walnut & cashew dahi/);
 await page.screenshot({path:path.join(root,'screenshots/meal-plan.png')});
 const energy=async()=>Number((await page.locator('[data-energy]').innerText()).replace(/\D/g,''));
 assert.equal(await energy(),1958);
 await page.getByLabel('Daily add-on',{exact:true}).selectOption('nuts');
 assert.equal(await page.locator('.daily-meals .meal').count(),4);
 assert.equal(await energy(),1958+241);
 await page.getByLabel('Daily add-on',{exact:true}).selectOption('none');
 assert.equal(await page.locator('.daily-meals .meal').count(),3);
 await page.getByLabel('Breakfast',{exact:true}).selectOption('edamamedahi');
 await daily.getByRole('button',{name:/Roasted edamame & mint dahi/}).click();
 const recipe=page.getByRole('dialog',{name:'Roasted edamame & mint dahi'});
 assert.match(await recipe.innerText(),/28 g Unsalted roasted edamame/);
 await recipe.getByRole('button',{name:'More servings'}).click();
 assert.match(await recipe.innerText(),/56 g Unsalted roasted edamame/);
 await page.keyboard.press('Escape');
 await recipe.waitFor({state:'hidden'});

 await page.locator('.segments').getByRole('link',{name:'Groceries',exact:true}).click();
 await page.getByRole('heading',{name:'Shopping list',exact:true}).waitFor();
 assert.equal(await page.locator('#nav a[aria-current]').innerText(),'Meals');
 assert.match(await page.locator('main').innerText(),/Unsalted roasted edamame · 28 g/);
 await page.getByRole('combobox').selectOption('7');
 const grocery=page.getByRole('checkbox',{name:/Plain strained dahi/});
 const counted=async()=>Number((await page.locator('[data-grocery-count]').innerText()).split(' ')[0]);
 const before=await counted();
 await grocery.check();
 assert.equal(await grocery.isChecked(),true);
 assert.equal(await counted(),before+1);
 assert.equal(await page.locator('#prep-guide').getAttribute('open'),null);

 await page.locator('#nav').getByRole('link',{name:'Gym',exact:true}).click();
 await page.locator('.workout-week button').first().waitFor();
 assert.equal(await page.locator('.workout-week button').count(),7);
 await page.locator('[data-gym="0"]').click();
 const press=page.locator('[data-lift="press"]');
 assert.equal(await press.getByLabel('Rep position').isVisible(),false);
 await press.locator('.how-to>summary').click();
 const canvas=press.locator('canvas');
 const initial=await canvas.evaluate(element=>element.toDataURL());
 await press.getByLabel('Rep position').press('End');
 assert.notEqual(await canvas.evaluate(element=>element.toDataURL()),initial);
 const finish=await canvas.evaluate(element=>element.toDataURL());
 await press.getByLabel('Camera angle').press('End');
 assert.notEqual(await canvas.evaluate(element=>element.toDataURL()),finish);
 await press.getByRole('button',{name:'Play rep'}).click();
 await page.waitForFunction(()=>Number(document.querySelector('[data-lift="press"] [data-rep-position]').value)<25);
 await press.getByRole('button',{name:'Pause rep'}).click();
 await press.getByLabel('Camera angle').press('Home');
 await press.getByLabel('Camera angle').press('ArrowRight');
 await press.locator('.reference-photos summary').click();
 const images=press.locator('.exercise-frames img');
 assert.equal(await images.count(),2);
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('[data-lift="press"] img')).every(img=>img.complete&&img.naturalWidth>0));
 await press.locator('.reference-photos summary').click();

 await press.getByLabel('Reps',{exact:true}).fill('10');
 await press.getByLabel('Load in kg').fill('12.5');
 await press.getByRole('button',{name:'Save set'}).click();
 assert.match(await press.locator('.set-history').innerText(),/10 reps · 12.5 kg/);
 assert.equal(await page.locator('#rest-timer').isVisible(),true);
 assert.match(await page.locator('#rest-time').innerText(),/1:(29|30)/);
 await page.getByRole('button',{name:'Add 15 seconds'}).click();
 assert.match(await page.locator('#rest-time').innerText(),/1:(44|45)/);
 await press.getByRole('button',{name:'Save set'}).click();
 await press.getByRole('button',{name:'Undo last set'}).click();
 assert.equal(await press.locator('.set-history li').count(),1);
 await page.getByRole('button',{name:'Dismiss',exact:true}).click();
 assert.equal(await page.locator('#rest-timer').isVisible(),false);

 for(const [day,key] of [[0,'pushdown'],[2,'overhead'],[2,'crunch'],[4,'rearFly'],[4,'lateral'],[4,'pullUp']]){
  await page.locator('[data-gym="'+day+'"]').click();
  const lift=page.locator('[data-lift="'+key+'"]');
  // The first lift of a day opens on its own.
  if(!await lift.evaluate(element=>element.open))await lift.locator('summary').first().click();
  await lift.locator('.how-to>summary').click();
  const view=lift.locator('canvas');
  const start=await view.evaluate(element=>element.toDataURL());
  await lift.getByLabel('Rep position').press('End');
  assert.notEqual(await view.evaluate(element=>element.toDataURL()),start);
  await lift.locator('.reference-photos summary').click();
  await page.waitForFunction(selector=>Array.from(document.querySelectorAll(selector+' img')).every(img=>img.complete&&img.naturalWidth>0),'[data-lift="'+key+'"]');
 }
 assert.equal(await page.locator('[data-lift]').count(),7);
 const pullUp=page.locator('[data-lift="pullUp"]');
 assert.match(await pullUp.locator('summary').first().innerText(),/Assisted pull-up\s+2 × 3–4/);
 await pullUp.getByLabel('Reps',{exact:true}).fill('4');
 await pullUp.getByLabel('Assistance in kg').fill('25');
 await pullUp.getByRole('button',{name:'Save set'}).click();
 assert.match(await pullUp.locator('.set-history').innerText(),/4 reps · 25 kg assistance/);
 await pullUp.getByRole('button',{name:'Undo last set'}).click();
 await page.getByRole('button',{name:'Dismiss',exact:true}).click();
 await page.locator('[data-gym="2"]').click();
 assert.equal(await page.locator('.workout-heading h2').innerText(),'Legs, arms & abs');
 assert.equal(await page.locator('[data-lift]').count(),6);
 await page.locator('[data-gym="4"]').click();
 assert.match(await page.locator('.workout-heading h2').innerText(),/Back & shoulders/);
 await page.screenshot({path:path.join(root,'screenshots/gym-routine.png')});
 const calendar=page.getByRole('button',{name:'Open in calendar'});
 const workoutDate=await calendar.getAttribute('data-log-workout');
 await page.getByRole('button',{name:'Mark workout done',exact:true}).click();
 await calendar.click();
 assert.equal(await page.locator('[data-date="'+workoutDate+'"]').getAttribute('aria-pressed'),'true');
 assert.equal(await page.getByRole('button',{name:'Mark workout done',exact:true}).getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('.tracker-item').count(),4);
 await page.getByRole('button',{name:'Mark breakfast missed',exact:true}).click();
 await page.getByRole('button',{name:'View workout',exact:true}).click();
 assert.match(await page.locator('.workout-heading h2').innerText(),/Back & shoulders/);

 await page.getByRole('link',{name:'Supplements',exact:true}).click();
 await page.getByRole('heading',{name:'Supplements',exact:true}).waitFor();
 await page.getByRole('link',{name:'Settings',exact:true}).click();
 await page.getByLabel('Weight in kg').fill('72.5');
 await page.getByLabel('Height in cm').fill('170');
 await page.getByRole('button',{name:'Save profile'}).click();
 assert.equal(await page.locator('#profile-summary').innerText(),'72.5 kg · 170 cm');
 await page.getByText('Food label values',{exact:true}).click();
 const labels=page.locator('#label-form');
 await labels.locator('[name="paneer-1"]').fill('280');
 await labels.locator('[name="paneer-2"]').fill('18');
 await labels.getByRole('button',{name:'Save label values'}).click();
 assert.match(await page.locator('#label-status').innerText(),/saved/);
 await page.getByRole('link',{name:'Meals',exact:true}).click();
 await page.getByRole('button',{name:'Week 1',exact:true}).click();
 await page.getByRole('button',{name:'Mon',exact:true}).click();
 assert.match(await page.locator('.daily-meals').innerText(),/781 kcal/);
 await page.locator('#nav').getByRole('link',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Use generic values'}).click();
 assert.equal(await page.locator('[name="paneer-1"]').inputValue(),'');
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Save a backup'}).click()]);
 const backup=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
 assert.equal(backup.app,'pulse-and-plates');
 assert.equal(JSON.parse(backup.data['ff-profile']).weight,72.5);
 await page.locator('#import-file').setInputFiles({name:'notes.json',mimeType:'application/json',buffer:Buffer.from('{"hello":1}')});
 await page.waitForFunction(()=>/Choose a valid Pulse/.test(document.querySelector('#backup-status').textContent));
 assert.deepEqual(errors,[]);
 const stored=await page.evaluate(()=>Object.fromEntries(
  ['ff-anchor','ff-log','ff-groceries','ff-profile','ff-ready-breakfasts','ff-workout-sets'].map(key=>[key,localStorage.getItem(key)])
 ));
 return {workoutDate,stored};
}

// Today: progress meters, task toggles, the check-in, tiles and chart tooltips on a 390 px screen.
async function todayFlow(browser){
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'en-US'});
 page.setDefaultTimeout(7000);
 const errors=await load(page,'#today');
 const meals=page.getByRole('progressbar',{name:'Meals',exact:true});
 assert.equal(await meals.getAttribute('aria-valuetext'),'0 of 3');
 const breakfast=page.getByRole('button',{name:'Breakfast done',exact:true});
 assert.equal(await breakfast.getAttribute('aria-pressed'),'false');
 await breakfast.click();
 assert.equal(await page.getByRole('button',{name:'Breakfast done',exact:true}).getAttribute('aria-pressed'),'true');
 assert.equal(await meals.getAttribute('aria-valuetext'),'1 of 3');
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.todayTask),'0');
 const checkin=page.locator('#checkin');
 assert.match(await checkin.locator('summary').first().innerText(),/Not logged yet/);
 assert.equal(await page.locator('.tile').count(),4);
 assert.equal(await page.locator('.chart').count(),0);
 await checkin.locator('summary').first().click();
 await checkin.getByLabel('Top (systolic)').fill('118');
 await checkin.getByRole('button',{name:'Save check-in'}).click();
 assert.match(await page.locator('#checkin [role="status"]').innerText(),/Enter both blood pressure numbers/);
 await checkin.getByLabel('Weight (kg)').fill('70.2');
 await checkin.getByLabel('Bottom (diastolic)').fill('76');
 await checkin.getByLabel('Active minutes').fill('30');
 await checkin.getByRole('button',{name:'Save check-in'}).click();
 assert.match(await page.locator('#checkin [role="status"]').innerText(),/Check-in saved\. Normal range/);
 assert.match(await checkin.locator('summary').first().innerText(),/70\.2 kg · 118\/76 mm Hg · 30 min active/);
 assert.match(await page.locator('.tile',{hasText:'Blood pressure'}).innerText(),/118\/76/);
 assert.match(await page.locator('.tile',{hasText:'Weight'}).first().innerText(),/70\.2 kg/);
 assert.equal(await page.getByRole('progressbar',{name:'Active this week'}).getAttribute('aria-valuetext'),'30 of 150 min');
 // A folded check-in opens when a tile asks for one of its fields.
 await checkin.locator('summary').first().click();
 assert.equal(await checkin.getByLabel('Weight (kg)').isVisible(),false);
 await page.locator('.tile',{hasText:'Weight'}).first().click();
 assert.equal(await page.evaluate(()=>document.activeElement.name),'weight');
 await page.locator('.tile',{hasText:'Blood pressure'}).click();
 assert.equal(await page.evaluate(()=>document.activeElement.name),'systolic');
 // Charts live on Progress and answer both pointer and keyboard, with a table view.
 await page.locator('#tabbar').getByRole('link',{name:'Progress',exact:true}).click();
 await page.locator('.segments [aria-current]').filter({hasText:'Trends'}).waitFor();
 const weight=page.locator('.chart-plot').first();
 await weight.scrollIntoViewIfNeeded();
 await weight.hover();
 await page.locator('.chart-plot.active .chart-tip').waitFor({state:'visible'});
 assert.match(await weight.locator('.chart-tip').innerText(),/70\.2 kg/);
 await page.locator('.chart-plot').nth(1).focus();
 assert.match(await page.locator('.chart-plot').nth(1).locator('.chart-tip').innerText(),/118 mm Hg\s+Top[\s\S]*76 mm Hg\s+Bottom/);
 await page.locator('.chart-data summary').first().click();
 assert.match(await page.locator('.chart-data table').first().innerText(),/70\.2/);
 assert.match(await page.locator('[aria-labelledby="measurement-title"]').innerText(),/No waist, chest or arm measurements/);
 await page.locator('.segments').getByRole('link',{name:'Calendar',exact:true}).click();
 await page.locator('.calendar').waitFor();
 assert.equal(await page.locator('#tabbar [aria-current]').innerText(),'Progress');
 await page.locator('#tabbar').getByRole('link',{name:'Today',exact:true}).click();
 const yesterday=await page.evaluate(()=>dateKey(offset(dateFrom(today),-1)));
 await page.locator('.tile',{hasText:'Calories'}).click();
 await page.locator('.calendar').waitFor();
 assert.equal(await page.locator('[data-date="'+yesterday+'"]').getAttribute('aria-pressed'),'true');
 await page.locator('#tabbar').getByRole('link',{name:'Today',exact:true}).click();
 await page.locator('.tile',{hasText:'Meal streak'}).click();
 await page.locator('.calendar').waitFor();
 await page.locator('#tabbar').getByRole('link',{name:'Today',exact:true}).click();
 await page.locator('.task-main[data-open-workout]').click();
 await page.getByRole('heading',{name:'Gym',exact:true}).waitFor();
 assert.equal(await page.locator('[data-gym][aria-pressed="true"]').getAttribute('data-gym'),await page.evaluate(()=>String(dayOf(dateFrom(today)))));
 await page.locator('#tabbar').getByRole('link',{name:'Today',exact:true}).click();
 await page.locator('.targets-card').waitFor();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.locator('#tabbar').getByRole('link',{name:'Gym',exact:true}).click();
 await page.locator('[data-bp-check]').waitFor();
 assert.match(await page.locator('[data-bp-check]').innerText(),/118\/76 mm Hg/);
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
 const page=await browser.newPage({viewport:{width:320,height:700},locale:'en-US'});
 page.setDefaultTimeout(7000);
 await page.clock.setFixedTime(new Date(2026,11,7,8,30));
 const requests=[];
 page.on('request',request=>{if(!/^(data|about|blob):/.test(request.url()))requests.push(request.url())});
 const errors=await load(page,'#ask',sampleRecords());
 await page.getByRole('heading',{name:'Ask Claude',exact:true}).waitFor();
 assert.equal(await page.locator('#tabbar [aria-current]').innerText(),'More');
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
 // The More page links here.
 await page.locator('#tabbar').getByRole('link',{name:'More',exact:true}).click();
 await page.getByRole('link',{name:/^Ask Claude/}).click();
 await page.getByRole('heading',{name:'Ask Claude',exact:true}).waitFor();
 assert.deepEqual(requests,[]);
 assert.deepEqual(errors,[]);
 await page.close();
}
async function screenshots(browser){
 for(const colorScheme of ['light','dark']){
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'en-US',colorScheme});
  await page.clock.setFixedTime(new Date(2026,11,7,8,30));
  const errors=await load(page,'#today',sampleRecords());
  await page.screenshot({path:path.join(root,'screenshots/today'+(colorScheme==='dark'?'-dark':'')+'.png'),animations:'disabled'});
  assert.deepEqual(errors,[]);
  await page.close();
 }
}

async function main(){
 const browser=await chromium.launch({
  executablePath:process.env.PULSE_PLATES_CHROMIUM||'/usr/bin/chromium',
  headless:true,args:['--disable-crashpad-for-testing']
 });
 try{
  const desktop=await browser.newPage({viewport:{width:1280,height:1050},locale:'en-US'});
  desktop.setDefaultTimeout(7000);
  const {workoutDate,stored}=await walkThrough(desktop);

  const mobile=await browser.newPage({viewport:{width:390,height:844},locale:'en-US'});
  mobile.setDefaultTimeout(7000);
  const errors=await load(mobile,'#tracker',stored);
  await mobile.locator('[data-date="'+workoutDate+'"]').click();
  assert.equal(await mobile.getByRole('button',{name:'Mark breakfast missed'}).getAttribute('aria-pressed'),'true');
  assert.equal(await mobile.getByRole('button',{name:'Mark workout done'}).getAttribute('aria-pressed'),'true');
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await mobile.getByRole('button',{name:'View workout',exact:true}).click();
  await mobile.locator('[data-gym="0"]').click();
  assert.match(await mobile.locator('[data-lift="press"] .set-history').innerText(),/10 reps · 12.5 kg/);
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.deepEqual(errors,[]);
  await mobile.locator('#tabbar').getByRole('link',{name:'More',exact:true}).click();
  await mobile.getByRole('heading',{name:'More',exact:true}).waitFor();
  assert.equal(await mobile.locator('#tabbar [aria-current]').innerText(),'More');
  await mobile.getByRole('link',{name:/^Settings/}).click();
  await mobile.getByRole('heading',{name:'Settings',exact:true}).waitFor();
  assert.equal(await mobile.locator('#tabbar [aria-current]').innerText(),'More');
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await todayFlow(browser);
  await askFlow(browser);
  await screenshots(browser);
  console.log('PASS: Chromium Today progress meters, task toggles, check-in, chart readouts, tab bar navigation, meal swaps and add-ons, recipes, groceries, schedule, interactive 3D models, exercise images, set logging, rest timer, calendar navigation, profile, label values, backup export, Ask Claude share and copy, and 320–390 px layouts.');
 }finally{
  await browser.close();
 }
}
main().catch(error=>{console.error(error);process.exitCode=1});
