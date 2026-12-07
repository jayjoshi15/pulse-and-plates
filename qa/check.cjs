const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const docs = path.join(__dirname,'../docs');
const storage = new Map([['ff-anchor',JSON.stringify('2026-12-07')]]);
const source = ['data.js','training.js','motion.js','app.js'].map(file=>fs.readFileSync(path.join(docs,file),'utf8')).join('\n');
function setup(hash) {
 const listeners = {};
 const nodes = new Map();
 const node = key => {
  if(!nodes.has(key))nodes.set(key,{
   innerHTML:'',focus(){},setAttribute(){},addEventListener(){},
   showModal(){this.open=true},querySelector:node,querySelectorAll(){return []}
  });
  return nodes.get(key);
 };
 const context = vm.createContext({
  console,window:{addEventListener(){},scrollTo(){}},location:{hash},
  document:{documentElement:{dataset:{}},querySelector:node,addEventListener:(k,v)=>listeners[k]=v},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
  alert:message=>{throw Error(message)}
 });
 const run = code => vm.runInContext(code,context);
 run(source);
 return {run,node,listeners,click:dataset=>listeners.click({target:{closest:()=>({dataset})}})};
}
const app=setup('#plan');
assert.equal(app.run('Object.keys(recipes).length'),29);
app.run(`
 for(const recipe of Object.values(recipes)){
  if(recipe.items.some(([id,g])=>!foods[id]||g<=0)||recipe.steps.length<2||recipe.nutrition.some(n=>!Number.isFinite(n)||n<=0))throw Error(recipe.id);
  if(recipe.items.some(([id])=>id==='tofu')&&!/Air-fry|stir-fry/i.test(recipe.steps.join(' ')))throw Error('Tofu cooking method');
 }
 for(let w=0;w<4;w++){
  for(let d=0;d<7;d++){
   const ids=idsFor(w,d);
   if(ids.length!==3||!recipes[ids[0]].ready||ids.slice(1).some(id=>!recipes[id]||recipes[id].ready))throw Error('Three-meal schedule');
  }
 }
 if(training.length!==7||training.filter(day=>day.lifts.length).length!==3)throw Error('Weekly schedule');
 for(const day of training)for(const key of day.lifts){
  if(!lifts[key]?.guide||!exerciseImages[key]?.frames.length||!motionViews[key])throw Error('Missing exercise guide '+key);
  const motion=motionViews[key]();
  if(JSON.stringify(motion.from)===JSON.stringify(motion.to))throw Error('Movement has identical poses');
 }
 if(!training[2].lifts.every(key=>lifts[key].reps.startsWith('2 ×')))throw Error('Maintenance sets');
`);
assert.equal((app.node('#main').innerHTML.match(/class="meal" /g)||[]).length,3);
app.click({week:'0'});
app.click({day:'0'});
assert.match(app.node('#main').innerHTML,/Almond, walnut & cashew dahi/);
app.listeners.change({target:{dataset:{},id:'breakfast-swap',value:'edamamedahi'}});
assert.match(app.node('#main').innerHTML,/Roasted edamame & mint dahi/);
assert.equal(app.run('idsFor(0,0)[0]'),'edamamedahi');
assert.equal(setup('#plan').run('idsFor(0,0)[0]'),'edamamedahi');
app.click({recipe:'edamamedahi'});
assert.equal(app.node('#recipe').open,true);
assert.match(app.node('#recipe-content').innerHTML,/28 g Unsalted roasted edamame/);
app.click({portion:'1'});
assert.match(app.node('#recipe-content').innerHTML,/56 g Unsalted roasted edamame/);
const library=setup('#recipes');
library.listeners.input({target:{id:'search',value:'tofu'}});
assert.equal((library.node('#recipe-results').innerHTML.match(/data-recipe=/g)||[]).length,5);
const prep=setup('#prep');
prep.click({week:'0'});
assert.match(prep.node('#main').innerHTML,/Unsalted roasted edamame · 28 g/);
prep.listeners.change({target:{id:'prep-days',value:'7',dataset:{}}});
assert.match(prep.node('#main').innerHTML,/7 days/);
prep.listeners.change({target:{dataset:{grocery:'dahi'},checked:true}});
const prepReload=setup('#prep');
prepReload.click({week:'0'});
assert.match(prepReload.node('#main').innerHTML,/data-grocery="dahi" checked/);
const gym=setup('#gym');
gym.click({gym:'2'});
assert.match(gym.node('#main').innerHTML,/Legs & core maintenance/);
assert.match(gym.node('#main').innerHTML,/Goblet squat/);
assert.match(gym.node('#main').innerHTML,/2 × 8–12/);
gym.click({gym:'0'});
assert.match(gym.node('#main').innerHTML,/Upper A · Chest focus/);
assert.match(gym.node('#main').innerHTML,/Dumbbell biceps curl/);
gym.click({gym:'4'});
assert.match(gym.node('#main').innerHTML,/Upper B · Back & biceps focus/);
assert.match(gym.node('#main').innerHTML,/Dumbbell hammer curl/);
assert.match(gym.node('#main').innerHTML,/Play rep/);
assert.match(gym.node('#main').innerHTML,/Save set/);

const oldDate='2026-12-04';
storage.set('ff-log',JSON.stringify({[oldDate]:{2:'done',3:'missed'}}));
const old=setup('#tracker');
old.click({date:oldDate});
assert.match(old.node('#main').innerHTML,/Mark snack done" aria-pressed="true"/);
assert.match(old.node('#main').innerHTML,/Mark dinner missed" aria-pressed="true"/);
assert.match(old.node('#main').innerHTML,/Mint chaas & edamame/);
storage.delete('ff-log');
const track=setup('#tracker');
track.click({date:'2026-12-07'});
assert.doesNotMatch(track.node('#main').innerHTML,/Mark snack/);
assert.match(track.node('#main').innerHTML,/Roasted edamame & mint dahi/);
track.click({task:'0',status:'done'});
track.click({task:'4',status:'missed'});
assert.match(track.node('#main').innerHTML,/1 done · 1 missed/);
assert.equal(JSON.parse(storage.get('ff-log'))['2026-12-07'].breakfastId,'edamamedahi');
app.listeners.change({target:{dataset:{},id:'breakfast-swap',value:'nutsdahi'}});
const reload=setup('#tracker');
reload.click({date:'2026-12-07'});
assert.match(reload.node('#main').innerHTML,/Roasted edamame & mint dahi/);
assert.match(reload.node('#main').innerHTML,/Mark workout missed" aria-pressed="true"/);
reload.click({task:'4',status:'missed'});
assert.match(reload.node('#main').innerHTML,/1 done · 0 missed/);
reload.click({month:'1'});
assert.match(reload.node('#main').innerHTML,/January 2027/);
reload.run("month=dateFrom('2028-02-01');render()");
assert.match(reload.node('#main').innerHTML,/data-date="2028-02-29"/);

const scope='https://example.test/pulse-and-plates/';
const worker=vm.createContext({self:{registration:{scope},addEventListener(){}},URL});
vm.runInContext(fs.readFileSync(path.join(docs,'sw.js'),'utf8'),worker);
const cached=vm.runInContext('Array.from(assets)',worker);
const images=app.run('Object.values(exerciseImages).flatMap(asset=>asset.frames.map(frame=>frame.src))');
for(const file of images){
 assert.ok(fs.existsSync(path.join(docs,file)),file);
 assert.ok(cached.includes(scope+file),'Offline asset '+file);
}
for(const file of ['data','training','motion','app'])assert.ok(cached.includes(scope+file+'.js?v=4'));
console.log('PASS: 29 recipes, 28 three-meal days, meal swaps and updated groceries, workout details, exercise media, and new and legacy calendar entries.');
