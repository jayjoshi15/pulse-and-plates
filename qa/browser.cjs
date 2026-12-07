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
  .replace('url(hero.webp)','url('+embedded('hero.webp','image/webp')+')')});
 for(const file of scripts){
  const source=asset(file).replace(/assets\/exercises\/[A-Za-z0-9-]+\.webp/g,src=>embedded(src,'image/webp'));
  await page.addScriptTag({content:source});
 }
 assert.deepEqual(errors,[]);
 assert.equal(await page.title(),'Pulse & Plates');
 assert.equal(await page.locator('#nav a').count(),7);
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
 const energy=async()=>Number((await page.locator('.stat strong').nth(1).innerText()).replace(/\D/g,''));
 assert.equal(await energy(),1958);
 await page.getByLabel('Daily add-on for steady weight').selectOption('nuts');
 assert.equal(await page.locator('.daily-meals .meal').count(),4);
 assert.equal(await energy(),1958+241);
 await page.getByLabel('Daily add-on for steady weight').selectOption('none');
 assert.equal(await page.locator('.daily-meals .meal').count(),3);
 await page.getByLabel('Ready-to-eat breakfast').selectOption('edamamedahi');
 await daily.getByRole('button',{name:/Roasted edamame & mint dahi/}).click();
 const recipe=page.getByRole('dialog',{name:'Roasted edamame & mint dahi'});
 assert.match(await recipe.innerText(),/28 g Unsalted roasted edamame/);
 await recipe.getByRole('button',{name:'More servings'}).click();
 assert.match(await recipe.innerText(),/56 g Unsalted roasted edamame/);
 await page.keyboard.press('Escape');
 await recipe.waitFor({state:'hidden'});

 await page.getByRole('link',{name:'Prep & groceries',exact:true}).click();
 await page.getByRole('heading',{name:'Prep & groceries',exact:true}).waitFor();
 assert.match(await page.locator('main').innerText(),/Unsalted roasted edamame · 28 g/);
 await page.getByRole('combobox').selectOption('7');
 const grocery=page.getByRole('checkbox',{name:/Plain strained dahi/});
 await grocery.check();
 assert.equal(await grocery.isChecked(),true);

 await page.getByRole('link',{name:'Gym routine',exact:true}).click();
 await page.locator('.workout-week button').first().waitFor();
 assert.equal(await page.locator('.workout-week button').count(),7);
 await page.locator('[data-gym="0"]').click();
 const press=page.locator('[data-lift="press"]');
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
 await press.getByRole('button',{name:'Save set'}).click();
 await press.getByRole('button',{name:'Undo last set'}).click();
 assert.equal(await press.locator('.set-history li').count(),1);
 await page.getByRole('button',{name:'Dismiss',exact:true}).click();
 assert.equal(await page.locator('#rest-timer').isVisible(),false);

 for(const [day,key] of [[0,'pushdown'],[4,'lateral']]){
  await page.locator('[data-gym="'+day+'"]').click();
  const lift=page.locator('[data-lift="'+key+'"]');
  await lift.locator('summary').first().click();
  const view=lift.locator('canvas');
  const start=await view.evaluate(element=>element.toDataURL());
  await lift.getByLabel('Rep position').press('End');
  assert.notEqual(await view.evaluate(element=>element.toDataURL()),start);
  await lift.locator('.reference-photos summary').click();
  await page.waitForFunction(selector=>Array.from(document.querySelectorAll(selector+' img')).every(img=>img.complete&&img.naturalWidth>0),'[data-lift="'+key+'"]');
 }
 assert.equal(await page.locator('[data-lift]').count(),6);
 await page.locator('[data-gym="2"]').click();
 assert.equal(await page.locator('.workout-heading h2').innerText(),'Legs & core maintenance');
 assert.equal(await page.locator('[data-lift]').count(),4);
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
 await page.getByRole('link',{name:'App settings',exact:true}).click();
 await page.getByLabel('Weight in kg').fill('72.5');
 await page.getByLabel('Height in cm').fill('170');
 await page.getByRole('button',{name:'Save profile'}).click();
 assert.equal(await page.locator('#profile-summary').innerText(),'72.5 kg · 170 cm');
 const labels=page.locator('#label-form');
 await labels.locator('[name="paneer-1"]').fill('280');
 await labels.locator('[name="paneer-2"]').fill('18');
 await labels.getByRole('button',{name:'Save label values'}).click();
 assert.match(await page.locator('#label-status').innerText(),/saved/);
 await page.getByRole('link',{name:'Meal plan',exact:true}).click();
 await page.getByRole('button',{name:'Week 1',exact:true}).click();
 await page.getByRole('button',{name:'Mon',exact:true}).click();
 assert.match(await page.locator('.daily-meals').innerText(),/781 kcal/);
 await page.locator('#nav').getByRole('link',{name:'App settings',exact:true}).click();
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
  await mobile.locator('#nav').getByRole('link',{name:'App settings',exact:true}).click();
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  console.log('PASS: Chromium meal swaps and add-ons, recipes, groceries, schedule, rotating and playing the 3D models (including the new pushdown and lateral raise), credited images, set logging, rest timer, calendar navigation, profile, label values, backup export and 390 px layout.');
 }finally{
  await browser.close();
 }
}
main().catch(error=>{console.error(error);process.exitCode=1});
