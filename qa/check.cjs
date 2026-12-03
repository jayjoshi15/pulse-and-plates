const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const path=require('node:path');
const storage=new Map();
function setup(hash){
 const listeners={};
 const nodes=new Map();
 const node=key=>{
  if(!nodes.has(key))nodes.set(key,{innerHTML:'',focus(){},setAttribute(){},addEventListener(){},showModal(){this.open=true},querySelector:node});
  return nodes.get(key);
 };
 const ctx=vm.createContext({console,
  window:{addEventListener(){},scrollTo(){}},location:{hash},
  document:{documentElement:{dataset:{}},querySelector:node,addEventListener:(k,v)=>listeners[k]=v},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
  alert:msg=>{throw Error(msg)}
 });
 const run=code=>vm.runInContext(code,ctx);
 run(fs.readFileSync(path.join(__dirname,'../docs/data.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'../docs/app.js'),'utf8'));
 const click=dataset=>listeners.click({target:{closest:()=>({dataset})}});
 return {run,node,click,listeners};
}
const app=setup('#plan');
assert.equal(app.run('Object.keys(recipes).length'),22);
app.run(`
 for (const recipe of Object.values(recipes)) {
   if (recipe.items.some(([id,g])=>!foods[id]||g<=0) || recipe.steps.length<2 || recipe.nutrition.some(n=>!Number.isFinite(n)||n<=0)) throw Error(recipe.id);
   if (recipe.items.some(([id])=>id==='tofu') && !/Air-fry|stir-fry/i.test(recipe.steps.join(' '))) throw Error('Tofu method');
 }
 for (let weekIndex=0;weekIndex<4;weekIndex++){
  for (let dayIndex=0;dayIndex<7;dayIndex++){
   const ids=idsFor(weekIndex,dayIndex);
   if(ids.length!==4 || ids.some(id=>!recipes[id]))throw Error('Invalid day');
  }
 }
 if(training.length!==7 || training.filter(item=>item[2].length).length!==3 || training.some(item=>item[2].some(key=>!lifts[key])))throw Error('Invalid gym split');
`);
assert.match(app.node('#main').innerHTML,/Planned protein/);
app.click({week:'1'}); assert.match(app.node('#main').innerHTML,/Tangy tawa week/);
app.click({day:'2'}); assert.match(app.node('#main').innerHTML,/Tamarind lobia/);
app.click({recipe:'tikka'}); assert.equal(app.node('#recipe').open,true);
assert.match(app.node('#recipe-content').innerHTML,/140 g Reduced-fat/);
app.click({portion:'1'}); assert.match(app.node('#recipe-content').innerHTML,/280 g Reduced-fat/);
const library=setup('#recipes'); library.listeners.input({target:{id:'search',value:'tofu'}});
assert.equal((library.node('#recipe-results').innerHTML.match(/data-recipe=/g)||[]).length,3);
const prep=setup('#prep'); prep.listeners.change({target:{id:'prep-days',value:'7',dataset:{}}});
assert.match(prep.node('#main').innerHTML,/7 days/);
prep.listeners.change({target:{dataset:{grocery:'dahi'},checked:true}});
assert.match(setup('#prep').node('#main').innerHTML,/data-grocery="dahi" checked/);
const gym=setup('#gym'); gym.click({gym:'2'}); assert.match(gym.node('#main').innerHTML,/Goblet box squat/); assert.match(gym.node('#main').innerHTML,/2 × 8–12/);
assert.match(gym.node('#main').innerHTML,/Legs & core maintenance/);
assert.match(gym.node('#main').innerHTML,/stop with at least 4 reps in reserve/);
gym.run(`
 for (const key of training[2][2]) {
   if (!lifts[key][1].startsWith('2 ×')) throw Error('Maintenance set count changed: '+key);
 }
`);
gym.click({gym:'0'}); assert.match(gym.node('#main').innerHTML,/Upper A · Chest focus/); assert.match(gym.node('#main').innerHTML,/Dumbbell biceps curl/);
gym.click({gym:'4'}); assert.match(gym.node('#main').innerHTML,/Upper B · Back & biceps focus/); assert.match(gym.node('#main').innerHTML,/Dumbbell hammer curl/);
const track=setup('#tracker');
track.click({date:'2026-12-04'});
assert.match(track.node('#main').innerHTML,/Upper B · Back & biceps focus/);
 track.click({date:'2026-12-01'});
track.click({task:'0',status:'done'}); track.click({task:'4',status:'missed'});
assert.match(track.node('#main').innerHTML,/1 done · 1 missed/);
const reload=setup('#tracker');reload.click({date:'2026-12-01'});
assert.match(reload.node('#main').innerHTML,/Mark workout missed" aria-pressed="true"/);
reload.click({task:'4',status:'missed'});
assert.match(reload.node('#main').innerHTML,/1 done · 0 missed/);
reload.click({month:'1'});assert.match(reload.node('#main').innerHTML,/January 2027/);
reload.run("month=dateFrom('2028-02-01');render()");assert.match(reload.node('#main').innerHTML,/data-date="2028-02-29"/);
reload.click({today:''});assert.match(reload.node('#main').innerHTML,/aria-current="date"/);
console.log('PASS: 22 recipe data checks, 28 menus, all gym references, week/day navigation, scaling, ingredient search, groceries and persistence, calendar tracking/reload/clear, month rollover and leap day.');
console.log(app.run('JSON.stringify(menus.map(m=>m.sets.map(sums)))'));
