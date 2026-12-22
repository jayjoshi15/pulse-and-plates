const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const docs = path.join(__dirname,'../docs');
const storage = new Map([['ff-anchor',JSON.stringify('2026-12-07')]]);
const source = ['data.js','training.js','figure.js','coach.js','app.js'].map(file=>fs.readFileSync(path.join(docs,file),'utf8')).join('\n');
function setup(hash) {
 const listeners = {};
 const nodes = new Map();
 const node = key => {
  if(!nodes.has(key))nodes.set(key,{
   innerHTML:'',dataset:{},classList:{add(){},remove(){},toggle(){}},focus(){},remove(){},setAttribute(){},addEventListener(){},close(){this.open=false},
   showModal(){this.open=true},querySelector:node,querySelectorAll(){return []}
  });
  return nodes.get(key);
 };
 // A fixed clock keeps the checks repeatable: Wednesday 9 December 2026, 8:30, before the Gujarati menus began.
 const FixedDate=class extends Date{constructor(...args){super(...(args.length?args:[2026,11,9,8,30]))}static now(){return new Date(2026,11,9,8,30).getTime()}};
 const context = vm.createContext({
  Date:FixedDate,console,URLSearchParams,window:{addEventListener(){},scrollTo(){}},location:{hash},
  document:{documentElement:{dataset:{}},querySelector:node,querySelectorAll:()=>[],addEventListener:(k,v)=>listeners[k]=v},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
  FormData:class{constructor(form){this.form=form}get(key){return this.form.values[key]??null}},
  alert:message=>{throw Error(message)},
  setInterval:()=>0,clearInterval(){},setTimeout:()=>0,clearTimeout(){}
 });
 const run = code => vm.runInContext(code,context);
 run(source);
 return {run,node,listeners,click:dataset=>listeners.click({target:{closest:()=>({dataset})}})};
}
// The app opens on Today, with progress meters, today's tasks and the check-in.
const home=setup('');
assert.equal(home.run('route()'),'today');
assert.match(home.node('#main').innerHTML,/Today’s progress/);
assert.match(home.node('#main').innerHTML,/data-today-sheet="checkin"/);
assert.match(home.run("todaySheet('checkin')"),/data-checkin="/);
// Today's meal rows carry the meal's thumbnail; the workout row doesn't.
assert.equal((home.node('#main').innerHTML.match(/<span class="meal-thumb task-thumb"><img class="meal-photo" src="assets\/meals\/thumbs\/\w+\.webp"/g)||[]).length,3);
assert.match(home.node('#main').innerHTML,/<button class="task-main" type="button" data-open-workout="[^"]+"><span class="task-text">/);
assert.equal((home.node('#tabbar').innerHTML.match(/<a /g)||[]).length,4);
assert.equal((home.node('#nav').innerHTML.match(/<a /g)||[]).length,7);
assert.match(home.node('#tabbar').innerHTML,/href="#today" aria-current="page"/);
for(const label of ['Today','Meals','Gym','Progress'])assert.match(home.node('#tabbar').innerHTML,new RegExp('<span>'+label+'</span>'));
// Every page title carries the profile button, which opens the menu sheet with supplements, Ask Claude and settings.
assert.match(home.node('#main').innerHTML,/data-open-menu aria-label="Profile, supplements, Ask Claude and settings"/);
home.click({openMenu:''});
assert.equal(home.node('#sheet').open,true);
for(const link of ['#supplements','#ask','#settings'])assert.match(home.node('#sheet-content').innerHTML,new RegExp('href="'+link+'"'));
// Sub-views highlight their parent tab and show the segmented control; the extras mark only the sidebar.
for(const [hash,parent,segment] of [['#recipes','plan','Recipes'],['#prep','plan','Groceries'],['#settings',null,null]]){
 const view=setup(hash);
 if(parent)assert.match(view.node('#tabbar').innerHTML,new RegExp('href="#'+parent+'" aria-current="page"'),hash);
 else{assert.doesNotMatch(view.node('#tabbar').innerHTML,/aria-current/,hash);assert.match(view.node('#nav').innerHTML,/href="#settings" aria-current="page"/)}
 if(segment)assert.match(view.node('#main').innerHTML,new RegExp('aria-current="page">'+segment+'</a>'),hash);
}
// Calendar shares the Progress pill row instead of a second control.
const calendarView=setup('#tracker');
assert.match(calendarView.node('#tabbar').innerHTML,/href="#progress" aria-current="page"/);
assert.match(calendarView.node('#main').innerHTML,/data-progress-view="calendar" aria-pressed="true"/);
assert.doesNotMatch(calendarView.node('#main').innerHTML,/class="segments"/);
// Long guidance stays folded in sheets, and a folded section remembers being opened.
assert.doesNotMatch(home.node('#main').innerHTML,/class="chart"/);
assert.match(home.node('#main').innerHTML,/data-today-sheet="checkin"[\s\S]*Daily check-in/);
home.listeners.toggle({target:{tagName:'DETAILS',id:'health-setup',open:true}});
assert.match(home.run("todaySheet('watch')"),/id="health-setup" open>/);
assert.equal(home.run("route.call(null,location.hash='#more')"),'more');
home.run("location.hash=''");
const app=setup('#plan');
assert.equal(app.run('Object.keys(recipes).length'),43);
assert.equal(app.run('Object.values(recipes).filter(r=>r.ready&&!r.addon).length'),3);
assert.equal(app.run('breakfastRecipes.length'),8);
app.run(`
 for(const recipe of Object.values(recipes)){
  if(recipe.items.some(([id,g])=>!foods[id]||g<=0)||recipe.steps.length<2||recipe.nutrition.some(n=>!Number.isFinite(n)||n<=0))throw Error(recipe.id);
  if(recipe.items.some(([id])=>id==='tofu')&&!/Air-fry|stir-fry/i.test(recipe.steps.join(' ')))throw Error('Tofu cooking method');
 }
 for(let w=0;w<4;w++){
  for(let d=0;d<7;d++){
   for(const earlier of [true,false]){
    const ids=idsFor(w,d,earlier);
    if(ids.length!==3||!validBreakfast(ids[0])||(earlier&&!recipes[ids[0]].ready)||ids.slice(1).some(id=>!recipes[id]||recipes[id].ready||recipes[id].breakfast||recipes[id].addon))throw Error('Three-meal schedule');
   }
  }
 }
 if(training.length!==7||training.filter(day=>day.lifts.length).length!==5||threeDayTraining.filter(day=>day.lifts.length).length!==3)throw Error('Weekly schedule');
 if(!threeDayTraining[0].lifts.includes('pushdown')||!threeDayTraining[4].lifts.includes('lateral'))throw Error('Arm and shoulder work');
 if(!['overhead','cableCurl','lateral','crunch'].every(key=>decemberTraining[2].lifts.includes(key)))throw Error('December legs day');
 if(!['squat','hinge','splitSquat','calf','overhead','cableCurl','crunch','plank'].every(key=>threeDayTraining[2].lifts.includes(key))||!threeDayTraining[4].lifts.includes('rearFly')||!threeDayTraining[0].lifts.includes('legRaise'))throw Error('Arms, shoulders and abs');
 for(const key of new Set(training.concat(threeDayTraining,decemberTraining,previousTraining).flatMap(day=>day.lifts).concat(Object.keys(lifts)))){
  if(lifts[key]?.steps?.length!==3||!figureModels[key]||!liftMuscles[key]?.[0].length||!liftMuscles[key][0].every(group=>muscleNames[group]))throw Error('Missing exercise guide '+key);
  const motion=figureModels[key]();
  if(JSON.stringify(motion.from)===JSON.stringify(motion.to))throw Error('Movement has identical poses');
 }
 if(!maintenanceLifts.every(key=>lifts[key].reps.startsWith('2 ×')))throw Error('Maintenance sets');
 if(Object.values(lifts).some(lift=>!/^[23] × \\d+–\\d+/.test(lift.reps)))throw Error('Set counts');
`);
const weeklySets=JSON.parse(app.run(`const sets={};for(const day of threeDayTraining)for(const key of day.lifts){const group={press:'chest',fly:'chest',incline:'chest',machinePress:'chest',smithPress:'chest',cableFly:'chest',kneeRaise:'abs',row:'back',pulldown:'back',cable:'back',curl:'biceps',cableCurl:'biceps',hammer:'biceps',pushUp:'chest',pullUp:'back',pushdown:'triceps',overhead:'triceps',lateral:'side delts',rearFly:'rear delts',crunch:'abs',legRaise:'abs',squat:'legs',hinge:'legs',splitSquat:'legs',legPress:'legs',calf:'calves',plank:'abs'}[key];sets[group]=(sets[group]||0)+Number(lifts[key].reps[0])}JSON.stringify(sets)`));
assert.deepEqual(weeklySets,{chest:13,back:12,biceps:9,triceps:6,'side delts':3,'rear delts':3,abs:9,legs:8,calves:2});
assert.equal(app.run("workoutForDate(dateFrom('2026-12-02'))===previousTraining[2]"),true);
assert.equal(app.run("workoutForDate(dateFrom('2026-12-09'))===decemberTraining[2]"),true);
// From trainingChange (2026-12-21) the new plan applies: legs twice a week and more core work. Earlier days keep theirs.
assert.equal(app.run("workoutForDate(dateFrom('2026-12-16'))===decemberTraining[2]&&workoutForDate(dateFrom('2026-12-21'))===threeDayTraining[0]"),true);
assert.equal(app.run("workoutForDate(dateFrom('2026-12-22'))===training[1]&&workoutForDate(dateFrom('2026-12-23'))===training[2]&&workoutForDate(dateFrom('2026-12-25'))===training[4]"),true);
assert.equal(app.run("workoutForDate(dateFrom('2026-12-07')).lifts.includes('legRaise')"),false);
// The gym plan: a Smith machine press replaces the machine chest press. Cable fly and captain's chair knee raises are swaps.
assert.equal(app.run("decemberTraining[4].lifts.join()"),'pullUp,incline,cable,smithPress,lateral,rearFly,hammer');
assert.equal(app.run("threeDayTraining[4].lifts.join()"),'pullUp,incline,cable,smithPress,lateral,rearFly,hammer,legPress');
assert.equal(app.run("previousTraining[4].lifts.includes('machinePress')&&!training.some(day=>day.lifts.includes('machinePress'))"),true);
assert.equal(app.run("equipmentOf('smithPress')+','+equipmentOf('cableFly')+','+equipmentOf('kneeRaise')"),'smith,cable,bodyweight');
assert.equal(app.run("swapOptions('smithPress').join()+' / '+swapOptions('fly').join()+' / '+swapOptions('legRaise').join()"),'press,incline,machinePress,pushUp / pecDeck,cableFly,lowFly / crunch,plank,kneeRaise,cableCrunch');
assert.match(app.run("liftSwapSheet('smithPress','2026-12-11')"),/Smith machine bench press<\/strong><small>Chest · Smith machine · Planned/);
assert.match(app.run("liftSwapSheet('legRaise','2026-12-07')"),/Captain’s chair knee raise<\/strong><small>Lower abs · Body weight/);
assert.match(app.run("threeDayTraining[4].note"),/With no assisted pull-up machine, choose Band or Slow lowering once and later weeks keep it/);
// Meals open as a calm inset-grouped list by default; Photo cards view is one tap away in Meal options.
assert.equal((app.node('#main').innerHTML.match(/data-meal-detail="/g)||[]).length,3);
app.click({mealView:'cards'});
assert.equal((app.node('#main').innerHTML.match(/class="meal-card/g)||[]).length,3);
assert.match(app.node('#main').innerHTML,/data-carousel/);
assert.equal((app.node('#main').innerHTML.match(/data-dot="/g)||[]).length,3);
app.click({mealView:'list'});
assert.equal((app.node('#main').innerHTML.match(/data-meal-detail="/g)||[]).length,3);
app.click({mealView:'cards'});
app.click({week:'0'});
app.click({day:'0'});
assert.match(app.node('#main').innerHTML,/Almond, walnut & cashew dahi/);
app.click({swapBreakfast:''});
assert.match(app.node('#sheet-content').innerHTML,/Choose breakfast/);
assert.equal((app.node('#sheet-content').innerHTML.match(/data-choose-breakfast="/g)||[]).length,8);
app.click({chooseBreakfast:'edamamedahi'});
assert.equal(app.node('#sheet').open,false);
assert.match(app.node('#main').innerHTML,/Roasted edamame & mint dahi/);
assert.equal(app.run('idsFor(0,0)[0]'),'edamamedahi');
assert.equal(setup('#plan').run('idsFor(0,0)[0]'),'edamamedahi');
// Dal chillas with paneer are cooked breakfast swaps. They keep their oil when leaning out or trimming.
{
 const before=storage.get('ff-ready-breakfasts');
 const chilla=setup('#plan');
 const ids=['moongchilla','masoorchilla','toorchilla'];
 assert.equal(chilla.run("JSON.stringify(['moongchilla','masoorchilla','toorchilla'].map(id=>recipes[id].nutrition))"),'[[606,44,143],[614,44,138],[603,42,145]]');
 assert.equal(chilla.run("['moongchilla','masoorchilla','toorchilla'].every(id=>recipes[id].breakfast&&!recipes[id].ready&&recipes[id].items.some(([key])=>key==='paneer')&&!recipes[id].items.some(([key])=>key==='tofu'))"),true);
 chilla.click({week:'1'});
 chilla.click({day:'2'});
 chilla.click({swapBreakfast:''});
 const sheet=chilla.node('#sheet-content').innerHTML;
 assert.equal((sheet.match(/data-choose-breakfast="/g)||[]).length,8);
 assert.match(sheet,/Dal chillas need the dal soaked first/);
 assert.match(sheet,/Toor dal paneer chilla<\/strong><small>603 kcal · 42 g protein · 25 min<\/small><em class="option-change[^"]*">[+−±]\d+ g protein · [+−±]\d+ kcal<\/em>/);
 assert.match(sheet,/Lemon chana dahi chaat<\/strong><small>556 kcal · 38 g protein · no cooking/);
 // Filter chips for breakfasts with matches only; the chosen breakfast shows no change line.
 assert.match(sheet,/data-pick-filter="ready"/);
 assert.match(sheet,/data-pick-filter="gujarati"/);
 assert.match(sheet,/aria-pressed="true"><span class="meal-thumb">[\s\S]*?<\/small><\/span><\/button>/);
 chilla.click({chooseBreakfast:'toorchilla'});
 assert.equal(chilla.node('#sheet').open,false);
 assert.equal(chilla.run('idsFor(1,2)[0]'),'toorchilla');
 assert.match(storage.get('ff-ready-breakfasts'),/"1:2":"toorchilla"/);
 assert.match(chilla.run("mealActionSheet('toorchilla','0',false)"),/data-cook="toorchilla"[\s\S]*Start cook mode/);
 // Neither auto trim nor lean-out portions change a breakfast.
 assert.equal(chilla.run("trims('toorchilla',true)"),false);
 chilla.run('applyPortions(true)');
 assert.equal(chilla.run("JSON.stringify(recipes.toorchilla.items.find(([key])=>key==='oil'))"),'["oil",4]');
 chilla.run('applyPortions(false)');
 // The dry dals sit with the beans in the grocery list, and the method steps get a timer.
 assert.equal(chilla.run("aisleOf('toor')+'|'+aisleOf('masoordal')"),'Beans, grains and flour|Beans, grains and flour');
 assert.equal(chilla.run("groceryTotals(1,7).toor"),70);
 assert.match(chilla.run("recipes.moongchilla.steps.join(' ')"),/soak it in plenty of water for 3–4 hours.*Cook for 2–3 minutes/);
 // Saved swaps, calendar snapshots and backups accept the chillas but not other cooked meals.
 for(const id of ids)assert.equal(chilla.run("validBreakfast('"+id+"')"),true);
 for(const id of ['moong','kadhi','dahibowl'])assert.equal(chilla.run("validBreakfast('"+id+"')"),false);
 assert.equal(chilla.run("JSON.stringify(parseRecord('ff-ready-breakfasts','{\"0:1\":\"masoorchilla\"}'))"),'{"0:1":"masoorchilla"}');
 assert.equal(chilla.run("parseRecord('ff-ready-breakfasts','{\"0:1\":\"kadhi\"}')"),undefined);
 if(before===undefined)storage.delete('ff-ready-breakfasts');else storage.set('ff-ready-breakfasts',before);
}
// Default Monday matches the hand-checked totals, and the add-on changes them.
assert.equal(JSON.stringify(setup('#plan').run("sums(['nutsdahi','lemonquinoa','crispquinoa'])")),'[1995,118,348]');
app.listeners.change({target:{dataset:{},id:'addon-select',value:'milk'}});
assert.match(app.node('#main').innerHTML,/Milk &amp; measured nuts top-up|Milk & measured nuts top-up/);
assert.match(app.run('planOptionsSheet()'),/value="milk" selected/);
assert.equal(setup('#plan').run('addOn'),'milk');
app.listeners.change({target:{dataset:{},id:'addon-select',value:'unknown'}});
assert.equal(app.run('addOn'),'milk');
// Label values replace the generic food values and recalculate recipes.
assert.equal(JSON.stringify(app.run("applyLabelValues({paneer:{1:280,2:18}});recipes.lemonquinoa.nutrition")),'[780,43,72]');
assert.equal(JSON.stringify(app.run("applyLabelValues({});recipes.lemonquinoa.nutrition")),'[753,41,72]');
storage.set('ff-labels',JSON.stringify({tofu:{2:10}}));
assert.equal(setup('#plan').run('recipes.crispquinoa.nutrition[1]'),33);
storage.delete('ff-labels');
// Lean out trims cooked grain and oil, adds the protein bowl, raises the protein target and aims 500 kcal below burn.
const savedAddOn=storage.get('ff-addon');
const lean=setup('#settings');
lean.listeners.change({target:{dataset:{},id:'goal-select',value:'lean'}});
assert.equal(lean.run('bodyGoal'),'lean');
assert.equal(storage.get('ff-goal'),'"lean"');
assert.equal(lean.run('addOn'),'bowl');
assert.equal(JSON.stringify(lean.run("recipes.lemonquinoa.items.filter(([key])=>['quinoa','oil','paneer','masoor'].includes(key))")),'[["masoor",190],["paneer",65],["quinoa",95],["oil",7]]');
assert.equal(JSON.stringify(lean.run('recipes.nutsdahi.nutrition')),'[537,35,212]');
assert.equal(JSON.stringify(lean.run('recipes.dahibowl.nutrition')),'[309,25,81]');
// The whey shake add-on: one 30 g scoop, its own calendar slot, and offered while leaning out.
assert.equal(JSON.stringify(lean.run('recipes.wheyshake.nutrition')),'[111,26,60]');
assert.equal(lean.run("JSON.stringify([addOnPlans.shake,addOnPlans.bowlshake,addOnSlots.wheyshake])"),'[["wheyshake"],["dahibowl","wheyshake"],8]');
assert.equal(lean.run("[validCalendarField('8','done'),validCalendarField('9','done')].join()"),'true,false');
assert.equal(lean.run("leanAddOn(['wheyshake'])&&leanAddOn(['dahibowl'])&&!leanAddOn(['nutstopup'])"),true);
const leanDays=JSON.parse(lean.run("const leanTotals=[];for(let w=0;w<4;w++)for(let d=0;d<7;d++)leanTotals.push(sums(menus[w].sets[cycle[d]].concat(addOnIds())));JSON.stringify(leanTotals)"));
assert.ok(leanDays.every(([kcal,protein])=>kcal>=1900&&kcal<=2450&&protein>=135&&protein<=170),JSON.stringify(leanDays));
assert.match(lean.run("settingsSheet('goal')"),/<option value="lean" selected>Lean out<\/option>[\s\S]*Lose about 0\.5 kg a week/);
const leanPlan=setup('#plan');
assert.equal(leanPlan.run('bodyGoal'),'lean');
assert.match(leanPlan.node('#main').innerHTML,/North Indian classics/);
assert.match(leanPlan.node('#main').innerHTML,/Jeera dahi protein bowl/);
assert.match(leanPlan.run('planOptionsSheet()'),/Lean-out portions trim cooked rice\/quinoa/);
leanPlan.run("today='2026-12-07';calorieLog={'2026-12-06':{intake:2000,burn:2600}};profile={weight:75,height:null};checkins={}");
assert.match(leanPlan.run('planNutritionSheet()'),/about 143 g per day \(1\.9 g\/kg\)/);
assert.match(leanPlan.run('planCalories(idsFor(0,1),2080)'),/Your lean-out target is about 2,100 kcal, 500 kcal below it\. This plan has 2,080 kcal\. That matches the target\./);
assert.match(leanPlan.run('planCalories(idsFor(0,1),2400)'),/That is 300 kcal above the target\./);
leanPlan.run("checkins={'2026-11-28':{weight:75.4},'2026-11-30':{weight:75.4},'2026-12-05':{weight:74.8},'2026-12-06':{weight:74.8}}");
assert.match(leanPlan.run('trendText()'),/on pace for a steady lean-out/);
leanPlan.run("checkins['2026-12-05'].weight=75.4;checkins['2026-12-06'].weight=75.3");
assert.match(leanPlan.run('trendText()'),/not losing yet.*Keep the protein bowl/);
leanPlan.run("checkins['2026-12-05'].weight=74;checkins['2026-12-06'].weight=74.1");
assert.match(leanPlan.run('trendText()'),/faster than about 1 kg a week/);
lean.listeners.change({target:{dataset:{},id:'goal-select',value:'steady'}});
assert.equal(JSON.stringify(lean.run('recipes.lemonquinoa.nutrition')),'[753,41,72]');
assert.equal(lean.run('addOn'),'bowl');
lean.listeners.change({target:{dataset:{},id:'goal-select',value:'bulk'}});
assert.equal(lean.run('bodyGoal'),'steady');
storage.delete('ff-goal');
storage.set('ff-addon',savedAddOn);
// The calendar names each add-on by its own label, and one logged set reads in the singular.
const addOnDay=setup('#tracker');
addOnDay.run("addOn='bowlnuts';log={};render()");
const addOnSheetHtml=addOnDay.run("trackerDaySheet('meals')");
assert.match(addOnSheetHtml,/Protein dahi bowl add-on/);
assert.match(addOnSheetHtml,/Nuts (&amp;|&) banana add-on/);
assert.doesNotMatch(addOnSheetHtml,/Milk (&amp;|&) nuts add-on/);
// Uncooked weights: cooked grains and legumes show the dry amount in recipes, cook mode, meal cards and groceries.
assert.equal(app.run("dryGrams('masoor',230)"),95);
assert.equal(app.run("dryGrams('rice',165)"),55);
assert.equal(app.run("dryGrams('chana',230)"),90);
assert.equal(app.run("dryGrams('edamame',100)"),null);
assert.equal(app.run("dryGrams('paneer',100)"),null);
// Shopping rows lead with what to buy: dry grains and beans, with the cooked amount as a note.
assert.equal(app.run("groceryLabel('quinoa',300)"),'Dry quinoa · 100 g (makes about 300 g cooked)');
assert.equal(app.run("groceryLabel('dahi',700)"),app.run("foods.dahi[0]")+' · 700 g (or about 1.4 kg curd to strain at home)');
assert.equal(app.run("groceryLabel('paneer',1615)"),app.run("foods.paneer[0]")+' · 1.6 kg');
assert.equal(app.run("massText(3200)"),'3.2 kg');
assert.equal(app.run("massText(2010)"),'2 kg');
assert.equal(app.run("massText(450)"),'450 g');
assert.equal(app.run("dryNote('rajma',220)"),' (about 85 g dried rajma)');
// Extras: listed foods by servings or described foods, validated, counted in the rings, the plan estimate and the summary.
for(const [value,valid] of [['{"2026-12-09":[{"food":"chai"},{"food":"banana","n":2}]}',true],['{"2026-12-09":[{"name":"Samosa","kcal":260,"protein":4.5}]}',true],
 ['{"2026-12-09":[{"food":"pizza"}]}',false],['{"2026-12-09":[{"food":"chai","n":0}]}',false],['{"2026-12-09":[{"food":"chai","n":1.3}]}',false],
 ['{"2026-12-09":[{"name":"","kcal":10,"protein":0}]}',false],['{"2026-12-09":[{"name":"Cake","kcal":-5,"protein":0}]}',false],
 ['{"2026-12-09":[{"name":"Cake","kcal":300,"protein":2,"extra":1}]}',false],['{"bad":[]}',false]])
 assert.equal(app.run("parseRecord('ff-extras',"+JSON.stringify(value)+")!==undefined"),valid,value);
const extraDay=setup('#today');
extraDay.run("log={};extraLog={[today]:[{food:'chai'},{food:'banana',n:2},{name:'Samosa',kcal:260,protein:4.5}]};render()");
assert.deepEqual(JSON.parse(extraDay.run("JSON.stringify(extraSums(today))")),[555,9.6]);
assert.match(extraDay.run("JSON.stringify(ringData()[0])"),/"value":555/);
assert.match(extraDay.run("JSON.stringify(ringData()[2])"),/"value":10/);
assert.match(extraDay.node('#main').innerHTML,/data-today-sheet="extras"[\s\S]*Extras \(3\)[\s\S]*555 kcal · 9\.6 g protein/);
const extraTodayHtml=extraDay.run("todaySheet('extras')");
assert.match(extraTodayHtml,/<h2 id="extras-title-[\d-]+">Extras<\/h2><span class="fine" data-extras-total>555 kcal · 9.6 g protein/);
assert.match(extraTodayHtml,/Banana × 2<\/strong><small>210 kcal · 2.6 g protein/);
assert.match(extraTodayHtml,/data-extra-add="chai"/);
assert.match(extraTodayHtml,/data-extra-add="proteinmilk"/);
extraDay.click({extraAdd:'proteinmilk',extraDate:extraDay.run('today')});
assert.match(extraDay.run("todaySheet('extras')"),/High-protein milk shake<\/strong><small>230 kcal · 38 g protein/);
extraDay.run("extraLog={[today]:[{food:'chai'},{food:'banana',n:2},{name:'Samosa',kcal:260,protein:4.5}]};render()");
assert.match(extraDay.run("claudeSummary(7)"),/Extras \(outside the plan\)\n- [A-Z][a-z]{2} \d+: Chai with milk and sugar, Banana × 2, Samosa \(555 kcal, 9.6 g protein\)\./);
extraDay.run("location.hash='#tracker';selectedDate=today;render()");
const extraCalHtml=extraDay.run("trackerDaySheet('calories')");
assert.match(extraCalHtml,/class="card extras-card"/);
const planEstimate=Number((extraCalHtml.match(/data-use-plan="(\d+)"/)||[])[1]);
assert.equal(planEstimate,Number(extraDay.run("sums(dayPlan(today).ids.concat(datedAddOns(today,false)))[0]"))+555);
// Limits: a 21st serving and a 41st entry are refused with a message, and nothing invalid is saved.
extraDay.run("location.hash='#today';extraLog={[today]:[{food:'chai',n:20}]};render()");
extraDay.click({extraAdd:'chai',extraDate:extraDay.run('today')});
assert.equal(extraDay.run("extraLog[today][0].n"),20);
assert.match(extraDay.run("document.querySelector('[data-extras-status]')?.textContent||lastStatus||''").toString()+'',/20 servings is the most|^$/);
extraDay.run("extraLog={[today]:Array.from({length:40},(_,i)=>({name:'Item '+i,kcal:10,protein:0}))};render()");
extraDay.click({extraAdd:'banana',extraDate:extraDay.run('today')});
assert.equal(extraDay.run("extraLog[today].length"),40);
extraDay.run("extraLog={};render()");
assert.match(extraDay.run("claudeSummary(7)"),/Extras \(outside the plan\)\n- None logged\./);
// The meal-plan anchor cannot start the lifting program.
assert.equal(app.run("programWeek(dateFrom('2027-03-01'))"),null);
const settings=setup('#settings');
settings.run("startProgram('2026-12-07')");
assert.equal(settings.run("programWeek(dateFrom('2026-12-07'))"),1);
assert.equal(settings.run("programWeek(dateFrom('2027-02-28'))"),12);
assert.equal(settings.run("programWeek(dateFrom('2027-03-01'))"),13);
assert.equal(setup('#gym').run('programStart'),'2026-12-07');
const mondayProgram=storage.get('ff-program-start');
settings.run("startProgram('2026-12-08')");
assert.equal(settings.run('programStart'),'2026-12-08');
assert.equal(settings.run("programWeek(dateFrom('2026-12-07'))"),0);
assert.equal(settings.run("programWeek(dateFrom('2026-12-08'))"),1);
assert.equal(settings.run("programWeek(dateFrom('2026-12-14'))"),2);
assert.equal(settings.run("workoutForDate(dateFrom('2026-12-08'))===decemberTraining[0]"),true);
assert.equal(settings.run("workoutForDate(dateFrom('2026-12-11'))===decemberTraining[4]"),true);
assert.equal(setup('#gym').run("workoutForDate(dateFrom('2026-12-08'))===decemberTraining[0]"),true);
settings.run("log['2026-12-14']={scheduleVersion:2,4:'done'};startProgram('2026-12-15')");
assert.equal(settings.run("workoutForDate(dateFrom('2026-12-15'))===decemberTraining[1]"),true);
assert.equal(settings.run("workoutForDate(dateFrom('2026-12-08'))===decemberTraining[0]"),true);
storage.set('ff-program-start',mondayProgram);
// Use exactly the seven completed dates, without today's partial entry.
const calories=setup('#plan');
calories.run(`today='2026-12-07';calorieLog={
 '2026-11-29':{intake:2900,burn:3050},'2026-11-30':{intake:2100,burn:2200},
 '2026-12-06':{intake:null,burn:2300},'2026-12-07':{intake:null,burn:1400}
}`);
assert.equal(calories.run('completedCalories().length'),2);
assert.equal(calories.run("averageCalories(completedCalories(),'burn')"),2250);
assert.match(calories.run('calorieWeek()'),/1 of the last 7 completed days/);
app.click({recipe:'edamamedahi'});
assert.equal(app.node('#recipe').open,true);
assert.match(app.node('#recipe-content').innerHTML,/28 g Unsalted roasted edamame/);
app.click({portion:'1'});
assert.match(app.node('#recipe-content').innerHTML,/56 g Unsalted roasted edamame/);
const library=setup('#recipes');
library.listeners.input({target:{id:'search',value:'tofu'}});
assert.equal((library.node('#recipe-results').innerHTML.match(/data-recipe=/g)||[]).length,18);
const prep=setup('#prep');
prep.click({week:'0'});
assert.match(prep.node('#main').innerHTML,/grocery-name">Unsalted roasted edamame<\/span><span class="grocery-amount">28 g</);
// Mon–Wed with the milk add-on: Monday was swapped to the edamame bowl above, so 250 g breakfast milk on Tuesday plus 3 × 250 g add-on milk.
assert.match(prep.node('#main').innerHTML,/grocery-name">Plain low-fat milk<\/span><span class="grocery-amount">1 kg</);
assert.match(prep.node('#main').innerHTML,/curd to strain at home/);
assert.match(prep.run('prepOptionsSheet()'),/This menu week uses about 3.3 kg of strained dahi, or roughly 6.5 kg of curd/);
prep.listeners.change({target:{id:'prep-days',value:'7',dataset:{}}});
assert.match(prep.run('prepRangeSheet()'),/North Indian classics · full week/);
prep.listeners.change({target:{dataset:{grocery:'dahi'},checked:true}});
const prepReload=setup('#prep');
prepReload.click({week:'0'});
assert.match(prepReload.node('#main').innerHTML,/data-grocery="dahi" checked/);
// Mixed dal is offered only as a swap: valid, listed in the lunch and dinner sheets, and never on a set menu.
assert.ok(prepReload.run("validMain('mixeddal')&&!menus.some(m=>m.sets.flat().includes('mixeddal'))"));
assert.deepStrictEqual(JSON.parse(prepReload.run("JSON.stringify(recipes.mixeddal.nutrition)")),[876,47,85]);
assert.match(prepReload.run("mealSwapSheet(1)"),/data-choose-meal="mixeddal"/);
assert.match(prepReload.run("mealSwapSheet(3)"),/Tomato mixed dal with paneer and rice/);
assert.equal(prepReload.run("dryGrams('mixdal',230)"),80);
assert.equal(prepReload.run("aisleOf('mixdal')"),'Beans, grains and flour');
assert.ok(prepReload.run("recordChecks['ff-meal-swaps']({'0:2:1':'mixeddal'})"));
// From 14 December 2026 the quick Gujarati-style menus apply. Earlier days keep their earlier menus and swaps.
{
 const guj=setup('#plan');
 guj.run("today='2026-12-15';week=weekOf(dateFrom(today));day=dayOf(dateFrom(today));render()");
 assert.equal(guj.run('week'),0);
 assert.equal(guj.run('currentMenus()[0].name'),'Gujarati-style quick week');
 assert.deepStrictEqual(JSON.parse(guj.run('JSON.stringify(idsFor(0,1))')),['khaman','khichdikadhi','tametapaneer']);
 assert.match(guj.node('#main').innerHTML,/Quick microwave khaman with mint dahi/);
 assert.match(guj.node('#main').innerHTML,/Gujarati-style quick week/);
 // Every menu has Gujarati-style meals, all six new dishes appear, and nothing takes over 30 minutes.
 const used=JSON.parse(guj.run('JSON.stringify([...new Set(menus.flatMap(m=>m.sets.flat()))])'));
 for(const id of ['khaman','bhurji','khichdikadhi','magpaneer','dalpaneer','tametapaneer'])assert.ok(used.includes(id),id);
 assert.ok(guj.run('[...new Set(menus.flatMap(m=>m.sets.flat()))].every(id=>recipes[id].time<=30)'));
 for(const id of ['thepla','handvo','undhiyu','daldhokli','ringanolo'])assert.equal(guj.run(`'${id}' in recipes`),false);
 assert.ok(JSON.parse(guj.run("JSON.stringify(menus.map(m=>m.sets.flat().filter(id=>['khaman','khichdikadhi','magpaneer','dalpaneer','tametapaneer'].includes(id)).length))")).every(n=>n>=2));
 // An earlier day keeps its earlier menu, name and swaps.
 guj.run("log={'2026-12-09':{scheduleVersion:2,1:'done'}}");
 assert.equal(guj.run("dayPlan('2026-12-09').ids.includes('bhurji')"),false);
 assert.equal(guj.run("dayPlan('2026-12-16').ids[0]"),'bhurji');
 // Swaps made now go to the new store, so earlier swaps never cover the Gujarati menus.
 const earlierSwaps=storage.get('ff-meal-swaps');
 guj.click({chooseMeal:'mixeddal',slot:'1'});
 assert.equal(storage.get('ff-meal-swaps'),earlierSwaps);
 assert.equal(storage.get('ff-meal-swaps-2'),'{"0:1:1":"mixeddal"}');
 assert.equal(guj.run('idsFor(0,1)[1]'),'mixeddal');
 guj.click({chooseMeal:'khichdikadhi',slot:'1'});
 assert.equal(storage.get('ff-meal-swaps-2'),'{}');
 guj.click({chooseBreakfast:'bhurji'});
 assert.equal(storage.get('ff-breakfasts-2'),'{"0:1":"bhurji"}');
 // Picking the menu's own breakfast clears the swap, as it does for lunch and dinner.
 guj.click({chooseBreakfast:'khaman'});
 assert.equal(storage.get('ff-breakfasts-2'),'{}');
 // A picker opened from Today carries its own menu week and day, whatever day Meals shows.
 guj.click({chooseMeal:'palak',slot:'3',w:'2',d:'4'});
 assert.equal(storage.get('ff-meal-swaps-2'),'{"2:4:3":"palak"}');
 guj.click({chooseBreakfast:'bhurji',w:'3',d:'6'});
 assert.equal(storage.get('ff-breakfasts-2'),'{"3:6":"bhurji"}');
 // Out-of-range days fall back to the day open on Meals.
 guj.click({chooseBreakfast:'chanadahi',w:'9',d:'1'});
 assert.equal(storage.get('ff-breakfasts-2'),'{"3:6":"bhurji","0:1":"chanadahi"}');
 assert.ok(guj.run("recordChecks['ff-breakfasts-2']({'0:1':'bhurji'})&&!recordChecks['ff-breakfasts-2']({'0:1':'dalpaneer'})"));
 storage.delete('ff-breakfasts-2');storage.delete('ff-meal-swaps-2');
 // Fruit salt carries the khaman sodium; new pantry items sit in their aisles.
 assert.ok(guj.run('recipes.khaman.nutrition[2]')>=500);
 assert.equal(guj.run("aisleOf('mag')==='Beans, grains and flour'&&aisleOf('jaggery')==='Spices and pantry'&&aisleOf('eno')==='Spices and pantry'"),true);
 assert.equal(guj.run("dryGrams('mag',200)"),60);
}
// Week 1 can start tomorrow: today becomes a day off and the start shows in Settings.
{
 const savedStart=storage.get('ff-program-start');
 const restart=setup('#today');
 restart.run("today='2026-12-14';programStart='2026-12-01';log={};workoutSets={};startProgram('2026-12-15');render()");
 assert.equal(restart.run('programStart'),'2026-12-15');
 assert.equal(JSON.parse(storage.get('ff-program-start')).date,'2026-12-15');
 assert.deepStrictEqual(JSON.parse(storage.get('ff-program-start')).tuesdayStarts,['2026-12-15']);
 assert.match(restart.node('#main').innerHTML,/<h2 id="day-off-title">Day off<\/h2><p class="secondary">Week 1 starts Tuesday, December 15/);
 assert.equal(restart.run('programWeek(dateFrom("2026-12-14"))'),0);
 assert.equal(restart.run('programWeek(dateFrom("2026-12-15"))'),1);
 // The Monday before a Tuesday start is a day off in Gym and on Today, not Upper A.
 assert.equal(restart.run("workoutForDate(dateFrom('2026-12-14')).name"),'Day off');
 assert.equal(restart.run("workoutForDate(dateFrom('2026-12-15')).name"),restart.run('decemberTraining[0].name'));
 assert.doesNotMatch(restart.node('#main').innerHTML,/of 16 sets/);
 restart.run("location.hash='#gym';gymMonday=dateFrom('2026-12-14');gymDay=0;render()");
 assert.match(restart.node('#main').innerHTML,/Day off/);
 assert.doesNotMatch(restart.node('#main').innerHTML,/Upper A · Chest/);
 restart.run("location.hash='#settings';render()");
 const restartGoal=restart.run("settingsSheet('goal')");
 assert.match(restartGoal,/Week 1 starts Tuesday, December 15/);
 assert.match(restartGoal,/data-restart-program="tomorrow">Restart tomorrow/);
 restart.run("today='2026-12-15';location.hash='#today';render()");
 assert.doesNotMatch(restart.node('#main').innerHTML,/day-off-title/);
 if(savedStart===undefined)storage.delete('ff-program-start');else storage.set('ff-program-start',savedStart);
}
// Month: all four menu weeks, no week picker, its own ticks, and totals equal the four weeks added up.
prepReload.listeners.change({target:{id:'prep-days',value:'28',dataset:{}}});
const monthHtml=prepReload.node('#main').innerHTML;
const monthRange=prepReload.run('prepRangeSheet()');
assert.match(monthRange,/All 4 menu weeks, 28 days/);
assert.match(monthRange,/<option value="28" selected>Month<\/option>/);
assert.doesNotMatch(monthRange,/data-week="1"/);
assert.doesNotMatch(monthHtml,/data-grocery="dahi" checked/);
assert.match(prepReload.run('prepOptionsSheet()'),/This month uses about/);
assert.match(prepReload.run('groceryText()'),/^Groceries · Month · month, all 4 menu weeks\n/);
assert.deepStrictEqual(JSON.parse(prepReload.run('JSON.stringify(groceryTotals(0,28))')),JSON.parse(prepReload.run('JSON.stringify([0,1,2,3].map(w=>groceryTotals(w,7)).reduce((sum,t)=>{for(const [k,g] of Object.entries(t))sum[k]=(sum[k]||0)+g;return sum},{}))')));
assert.match(monthHtml,/<span class="grocery-name">Dry quinoa<small>makes about [\d.,]+ k?g cooked<\/small><\/span><span class="grocery-amount">[\d.,]+ k?g<\/span>/);
assert.match(monthHtml,/class="icon-button home-toggle" data-pantry="quinoa" aria-pressed="false" aria-label="I have Dry quinoa at home"/);
assert.doesNotMatch(monthHtml,/Have at home<\/button>/);
prepReload.listeners.change({target:{dataset:{grocery:'quinoa'},checked:true}});
assert.deepStrictEqual(JSON.parse(prepReload.run("localStorage.getItem('ff-groceries')")),{0:{dahi:true},month:{quinoa:true}});
assert.ok(prepReload.run("recordChecks['ff-groceries']({month:{quinoa:true},3:{dahi:false}})"));
assert.ok(!prepReload.run("recordChecks['ff-groceries']({year:{quinoa:true}})"));
prepReload.listeners.change({target:{id:'prep-days',value:'7',dataset:{}}});
assert.match(prepReload.node('#main').innerHTML,/data-grocery="dahi" checked/);
assert.doesNotMatch(prepReload.node('#main').innerHTML,/data-grocery="quinoa" checked/);
const gym=setup('#gym');
gym.run("gymMonday=dateFrom('2026-12-07')");
gym.click({gym:'2'});
assert.match(gym.node('#main').innerHTML,/Legs, arms & abs/);
assert.match(gym.node('#main').innerHTML,/Goblet squat/);
assert.match(gym.node('#main').innerHTML,/2 × 8–12/);
for(const name of ['Overhead cable triceps extension','Cable biceps curl','Dumbbell lateral raise','Weighted crunch'])assert.match(gym.node('#main').innerHTML,new RegExp(name+'<\\/span><span class="ui-row-sub">2 × '));
assert.doesNotMatch(gym.node('#main').innerHTML,/data-light-arms/);
gym.click({gym:'0'});
assert.match(gym.node('#main').innerHTML,/Upper A · Chest &amp; arms focus|Upper A · Chest & arms focus/);
assert.match(gym.node('#main').innerHTML,/Cable triceps pushdown/);
assert.match(gym.run("gymOptionsSheet('2026-12-07')"),/Program week 1 · Two sets per lift/);
assert.doesNotMatch(gym.node('#main').innerHTML,/Lying leg raise/);
assert.match(gym.run("gymOptionsSheet('2026-12-07')"),/top number is above 160 or your bottom number is above 100/);
assert.match(gym.node('#main').innerHTML,/Dumbbell biceps curl/);
assert.match(gym.node('#main').innerHTML,/Cable triceps pushdown<\/span><span class="ui-row-sub">2 × 10–15/);
gym.click({gym:'4'});
assert.match(gym.node('#main').innerHTML,/Upper B · Back & shoulders focus/);
assert.match(gym.node('#main').innerHTML,/Dumbbell lateral raise/);
assert.match(gym.node('#main').innerHTML,/Dumbbell lateral raise<\/span><span class="ui-row-sub">2 × 12–20/);
assert.match(gym.node('#main').innerHTML,/Dumbbell hammer curl/);
assert.match(gym.node('#main').innerHTML,/Cable rear delt fly<\/span><span class="ui-row-sub">2 × 12–20 per side/);
// Logging comes first in each lift detail sheet; the how-to, guide and full safety text are folded, with safety text in Gym options.
const pullSheet=gym.run("liftDetailSheet('pullUp','2026-12-11')");
const gymOpts=gym.run("gymOptionsSheet('2026-12-11')");
assert.match(pullSheet,/Play rep/);
assert.match(pullSheet,/Save set/);
assert.ok(pullSheet.indexOf('data-set-lift="pullUp"')<pullSheet.indexOf('data-figure="pullUp"'));
// Upper B opens with assisted pull-ups at 3–4 reps, logged as assistance.
assert.match(gym.node('#main').innerHTML,/Assisted pull-up<\/span><span class="ui-row-sub">2 × 3–4/);
assert.match(pullSheet,/Assistance in kg/);
assert.match(pullSheet,/Choose assistance that lets you do 3–4 clean reps/);
assert.doesNotMatch(gym.node('#main').innerHTML,/data-lift-sheet="pulldown"/);
assert.match(pullSheet,/<details class="how-to"><summary>How to do it<\/summary>/);
assert.match(gymOpts,/<p class="safety-line"><strong>Train safely\.<\/strong> Skip lifting if your resting reading is above 160\/100 mm Hg and skip exercise above 180\/110/);
assert.match(gymOpts,/<details class="fold" id="gym-guide"><summary>Training guide<\/summary>/);
assert.doesNotMatch(gymOpts,/id="gym-guide" open/);

// From week 3 the listed sets apply; the count keeps going past week 12 with a review every 12 weeks.
gym.run("gymMonday=dateFrom('2026-12-21')");
gym.click({gym:'0'});
assert.match(gym.run("gymOptionsSheet('2026-12-21')"),/Program week 3 · Do the sets listed/);
assert.match(gym.node('#main').innerHTML,/Flat dumbbell chest press<\/span><span class="ui-row-sub">3 × 8–12/);
assert.match(gym.node('#main').innerHTML,/Dumbbell chest fly<\/span><span class="ui-row-sub">2 × 12–15/);
assert.match(gym.node('#main').innerHTML,/Lying leg raise<\/span><span class="ui-row-sub">3 × 8–15/);
gym.run("gymMonday=dateFrom('2027-02-22')");
gym.click({gym:'0'});
// Weeks 6, 12, 18… are light weeks: two sets per lift at the working weight.
assert.match(gym.run("gymOptionsSheet('2027-02-22')"),/Program week 12 · Light week: two sets per lift at your working weight, so you recover before the next block\. Review your last 12 weeks/);
assert.match(gym.node('#main').innerHTML,/Flat dumbbell chest press<\/span><span class="ui-row-sub">2 × 8–12/);
assert.equal(gym.run("[5,6,7,12,18].map(lightWeek).join()"),'false,true,false,true,true');
gym.run("gymMonday=dateFrom('2027-02-15')");
gym.click({gym:'0'});
assert.match(gym.run("gymOptionsSheet('2027-02-15')"),/Program week 11 · Do the sets listed\. Add reps first, then load\./);
gym.run("gymMonday=dateFrom('2027-03-01')");
gym.click({gym:'0'});
assert.match(gym.run("gymOptionsSheet('2027-03-01')"),/Program week 13 · /);
assert.doesNotMatch(gym.node('#main').innerHTML,/complete|of 12/);
// Upper A adds push-ups before the arm work.
gym.run("gymMonday=dateFrom('2026-12-14')");
gym.click({gym:'0'});
assert.match(gym.node('#main').innerHTML,/Push-up<\/span><span class="ui-row-sub">2 × 6–15/);
assert.match(gym.run("liftDetailSheet('pushUp','2026-12-14')"),/Choose a bench, a racked bar or the floor/);
assert.ok(gym.node('#main').innerHTML.indexOf('data-lift-sheet="fly"')<gym.node('#main').innerHTML.indexOf('data-lift-sheet="pushUp"'));
assert.ok(gym.node('#main').innerHTML.indexOf('data-lift-sheet="pushUp"')<gym.node('#main').innerHTML.indexOf('data-lift-sheet="curl"'));
// Full sets can start in week 2 after an easy first week; week 3 stays the default.
gym.run("gymMonday=dateFrom('2026-12-14')");
gym.click({gym:'0'});
assert.match(gym.run("gymOptionsSheet('2026-12-14')"),/Program week 2 · Two sets per lift/);
const threeSets=setup('#settings');
assert.match(threeSets.run("settingsSheet('goal')"),/<label for="three-sets-select">Full sets start<\/label>/);
assert.match(threeSets.run("settingsSheet('goal')"),/<option value="3" selected>Week 3/);
threeSets.listeners.change({target:{id:'three-sets-select',value:'4',dataset:{}}});
assert.equal(storage.has('ff-three-sets'),false);
threeSets.listeners.change({target:{id:'three-sets-select',value:'2',dataset:{}}});
assert.equal(storage.get('ff-three-sets'),'2');
assert.match(threeSets.run("settingsSheet('goal')"),/<option value="2" selected>Week 2/);
const weekTwo=setup('#gym');
weekTwo.run("gymMonday=dateFrom('2026-12-14')");
weekTwo.click({gym:'0'});
assert.match(weekTwo.run("gymOptionsSheet('2026-12-14')"),/Program week 2 · Do the sets listed/);
assert.match(weekTwo.node('#main').innerHTML,/Push-up<\/span><span class="ui-row-sub">3 × 6–15/);
weekTwo.run("gymMonday=dateFrom('2026-12-07')");
weekTwo.click({gym:'4'});
assert.match(weekTwo.run("gymOptionsSheet('2026-12-11')"),/Program week 1 · Two sets per lift/);
assert.match(weekTwo.node('#main').innerHTML,/Assisted pull-up<\/span><span class="ui-row-sub">2 × 3–4/);
assert.equal(weekTwo.run("parseRecord('ff-three-sets','5')"),undefined);
storage.delete('ff-three-sets');
// Assisted pull-ups add 1–2 reps a week from the fewest reps last time, and reset to 3–4 with less assistance at 10.
const basics=setup('#gym');
basics.run("workoutSets={'2026-12-11':{pullUp:[{reps:4,kg:25},{reps:3,kg:25}],pushUp:[{reps:15,kg:null},{reps:15,kg:null}]}}");
assert.equal(basics.run("pullUpGoal('2026-12-18').join('-')"),'4-5');
assert.equal(basics.run("liftTarget('pullUp','2026-12-18',3)"),'3 × 4–5');
assert.match(basics.run("progressHint('pullUp','2026-12-18')"),/4 reps with 25 kg assistance, 3 reps with 25 kg assistance\. Keep the same assistance and aim for 4–5 reps per set this week/);
assert.match(basics.run("progressHint('pushUp','2026-12-18')"),/Every set reached 15 reps\. Use a lower support/);
basics.run("workoutSets['2026-12-11'].pullUp=[{reps:9,kg:25},{reps:9,kg:25}]");
assert.equal(basics.run("pullUpGoal('2026-12-18').join('-')"),'10-10');
basics.run("workoutSets['2026-12-11'].pullUp=[{reps:10,kg:25},{reps:11,kg:25},{reps:10,kg:25}]");
assert.equal(basics.run("pullUpGoal('2026-12-18').join('-')"),'3-4');
assert.match(basics.run("progressHint('pullUp','2026-12-18')"),/Use the next lower assistance step \(about 20 kg\) and start again at 3–4 reps/);
basics.run("workoutSets['2026-12-11'].pullUp=[{reps:5,kg:20},{reps:6,kg:15},{reps:4,kg:null}]");
assert.deepEqual(JSON.parse(basics.run("JSON.stringify(liftSummary('pullUp','2026-12-11').best)")),{reps:4,kg:null});
assert.match(basics.run("setsText('pullUp',workoutSets['2026-12-11'].pullUp)"),/5 reps with 20 kg assistance, 6 reps with 15 kg assistance, 4 reps with no assistance/);
assert.match(basics.run("setHistory('2026-12-11','pullUp')"),/4 reps · no assistance/);
assert.match(basics.run("setHistory('2026-12-11','pushUp')"),/15 reps · Body weight/);
// Dates before the schedule change keep the workout they were logged against.
gym.run("gymMonday=dateFrom('2026-11-30')");
gym.click({gym:'2'});
assert.match(gym.node('#main').innerHTML,/Legs & core maintenance/);
assert.match(gym.node('#main').innerHTML,/Bird dog/);
// After a Tuesday start, the Wednesday arm work stays light.
gym.run("tuesdayStarts=['2026-12-08'];gymMonday=dateFrom('2026-12-07')");
gym.click({gym:'2'});
assert.match(gym.node('#main').innerHTML,/data-light-arms/);
gym.run("tuesdayStarts=[]");
const oldDate='2026-12-04';
storage.set('ff-log',JSON.stringify({[oldDate]:{2:'done',3:'missed'}}));
const old=setup('#tracker');
old.click({date:oldDate});
assert.match(old.run("trackerDaySheet('meals')"),/Mark snack done" aria-pressed="true"/);
assert.match(old.run("trackerDaySheet('meals')"),/Mark dinner missed" aria-pressed="true"/);
assert.match(old.run("trackerDaySheet('meals')"),/Mint chaas & edamame/);
storage.delete('ff-log');
const track=setup('#tracker');
track.click({date:'2026-12-07'});
assert.doesNotMatch(track.run("trackerDaySheet('meals')"),/Mark snack/);
assert.match(track.run("trackerDaySheet('meals')"),/Roasted edamame & mint dahi/);
track.click({task:'0',status:'done'});
track.click({task:'4',status:'missed'});
assert.match(track.run("trackerDaySheet('meals')"),/1 done · 1 missed/);
assert.equal(JSON.parse(storage.get('ff-log'))['2026-12-07'].breakfastId,'edamamedahi');
app.click({chooseBreakfast:'nutsdahi'});
const reload=setup('#tracker');
reload.click({date:'2026-12-07'});
assert.match(reload.run("trackerDaySheet('meals')"),/Roasted edamame & mint dahi/);
assert.match(reload.run("trackerDaySheet('meals')"),/Mark workout missed" aria-pressed="true"/);
reload.click({task:'4',status:'missed'});
assert.match(reload.run("trackerDaySheet('meals')"),/1 done · 0 missed/);
reload.click({calScope:'month',calKind:'tracker'});
reload.click({calStep:'1',calKind:'tracker'});
assert.match(reload.node('#main').innerHTML,/<strong>Jan 2027<\/strong>/);
reload.run("goToDate('2028-01-31');render()");
reload.click({calStep:'1',calKind:'tracker'});
assert.equal(reload.run('selectedDate'),'2028-02-29');
assert.match(reload.node('#main').innerHTML,/data-date="2028-02-29"[^>]*aria-pressed="true"/);

// Daily check-in: ranges, paired blood pressure and the lifting limits.
// Cook mode: one step at a time, a timer where a step names minutes, swipe-free Back/Next, and ticking the right Today row at the end.
{
 const cook=setup('#today');
 const plan=JSON.parse(cook.run('JSON.stringify(dayPlan(today))'));
 const dinner=plan.ids[plan.mealSlots.indexOf(3)];
 const steps=JSON.parse(cook.run('JSON.stringify(recipes['+JSON.stringify(dinner)+'].steps)'));
 const content=()=>cook.node('#recipe-content').innerHTML;
 // Opened from Today's dinner row, then switched into cook mode.
 cook.click({recipe:dinner,todaySlot:'3'});
 assert.equal(cook.run('cookSlot'),3);
 cook.click({cookStart:''});
 assert.equal(cook.run('cooking'),true);
 assert.match(content(),/class="cook-mode"/);
 assert.match(content(),/Get ready · screen stays on/);
 assert.match(content(),/Get your ingredients ready <small class="fine" data-cook-count>0 of \d+ ready<\/small>/);
 assert.match(content(),/data-cook-go="-1" disabled>Back/);
 assert.match(content(),/data-cook-go="1">Start cooking/);
 assert.match(content(),/role="progressbar"[^>]*aria-valuemax="\d+" aria-valuenow="1" aria-valuetext="Get ready"/);
 // Each step shows alone; a step that names minutes offers its timer.
 for(let at=0;at<steps.length;at++){
  cook.click({cookGo:'1'});
  assert.equal(cook.run('cookStep'),at);
  assert.match(content(),new RegExp('Step '+(at+1)+' of '+steps.length));
  assert.ok(content().includes('<p class="cook-step-text cook-focus" tabindex="-1">'+steps[at]+'</p>'),'step '+at);
  const minutes=steps[at].match(/(\d+)(?:–\d+)?\s*(?:minutes|min)\b/)?.[1];
  if(minutes)assert.match(content(),new RegExp('data-cook-timer="'+minutes*60+'" data-step-index="'+at+'">[\\s\\S]*?Start '+minutes+'-minute timer'));
  else assert.doesNotMatch(content(),/data-cook-timer=/);
  assert.match(content(),at===steps.length-1?/data-cook-go="1">Finish/:/data-cook-go="1">Next step/);
 }
 // A running timer stays visible while moving between steps, and Stop clears it.
 const timed=steps.findIndex(step=>/\d+\s*(?:minutes|min)\b/.test(step));
 if(timed>=0){
  cook.run('cookStep='+timed+';recipeContent()');
  cook.click({cookTimer:'600',stepIndex:String(timed)});
  assert.match(content(),new RegExp('<span>Step '+(timed+1)+' timer</span><strong role="timer" data-timer-bar>10:00</strong>'));
  assert.match(content(),/Restart \d+-minute timer/);
  cook.click({cookGo:'-1'});
  assert.match(content(),/data-timer-bar/);
  cook.click({timerStop:''});
  assert.doesNotMatch(content(),/data-timer-bar/);
  cook.run('cookStep='+(steps.length-1)+';recipeContent()');
 }
 // Back never goes before Get ready, and Next never goes past the end.
 cook.click({cookGo:'1'});
 assert.equal(cook.run('cookStep'),steps.length);
 cook.click({cookGo:'1'});
 assert.equal(cook.run('cookStep'),steps.length);
 assert.match(content(),/All done · screen stays on/);
 assert.match(content(),/data-cook-eaten="3">[\s\S]*?Mark dinner as eaten/);
 assert.match(content(),/data-cook-close>Close/);
 // Marking it eaten ticks dinner, the row it was opened from, and nothing else.
 cook.click({cookEaten:'3'});
 assert.equal(cook.run("log[today][3]"),'done');
 assert.equal(cook.run("log[today][1]"),undefined);
 cook.run('recipeContent()');
 assert.match(content(),/<p class="secondary" id="cook-status" role="status">Dinner is ticked off on Today\.<\/p>/);
 assert.doesNotMatch(content(),/data-cook-eaten/);
 // A stale button for a slot that doesn't match the recipe changes nothing.
 cook.click({cookEaten:'1'});
 assert.equal(cook.run("log[today][1]"),undefined);
 // Full recipe leaves cook mode; opening the recipe again starts at Get ready.
 cook.click({cookStop:''});
 assert.equal(cook.run('cooking'),false);
 assert.equal(cook.run('cookStep'),-1);
 assert.doesNotMatch(content(),/class="cook-mode"/);
 // From the Cook button there's no Today row, so the first planned slot not yet done is ticked.
 cook.click({cook:dinner});
 assert.equal(cook.run('cookSlot'),null);
 assert.equal(cook.run('todaySlotFor('+JSON.stringify(dinner)+')'),3);
 assert.equal(cook.run("todaySlotFor('no-such-recipe')"),null);
 // Read aloud stays off where speech isn't available.
 assert.doesNotMatch(content(),/data-read-aloud/);
 assert.equal(cook.run("cookText(recipes["+JSON.stringify(dinner)+"],[])"),'Get ready. You need .');
}
// My menu: a whole menu week on one screen. Picks are the same swaps as Choose, so Today and Groceries follow them.
{
 const saved=new Map(storage);
 const m=setup('#menu');
 m.run("today='2026-12-15';week=weekOf(dateFrom(today));day=dayOf(dateFrom(today));globalThis.confirm=()=>true;render()");
 const html=()=>m.node('#main').innerHTML;
 const ids=(w,d)=>JSON.parse(m.run('JSON.stringify(idsFor('+w+','+d+'))'));
 assert.equal(m.run('route()'),'menu');
 assert.match(html(),/<a href="#menu" aria-current="page">My menu<\/a>/);
 assert.match(m.node('#tabbar').innerHTML,/href="#plan" aria-current="page"/);
 assert.match(html(),/Week 1 of 4[\s\S]*Gujarati-style quick week/);
 assert.match(html(),/Dec 14\s*–\s*20 \(this week\)|Dec 14–Dec 20 \(this week\)/);
 assert.equal((html().match(/data-menu-day="/g)||[]).length,7);
 const daySheets=[0,1,2,3,4,5,6].map(d=>m.run('menuDaySheet(0,'+d+')')).join('');
 assert.equal((daySheets.match(/class="planner-row" data-swap-/g)||[]).length,21);
 for(let d=0;d<7;d++)for(const attr of ['data-swap-breakfast','data-swap-meal="1"','data-swap-meal="3"'])assert.ok(daySheets.includes(attr+' data-w="0" data-d="'+d+'"'),attr+' '+d);
 assert.match(daySheets,/<h3 id="planner-0">Monday <small>Dec 14<\/small><\/h3><span class="planner-past">Past<\/span>/);
 assert.match(daySheets,/<h3 id="planner-1">Tuesday <small>Dec 15<\/small><\/h3><span class="pill">Today<\/span>/);
 assert.match(html(),/Menu default/);
 assert.match(html(),/Average a day: <strong>[\d,]+ kcal<\/strong> · <strong>\d+ g protein<\/strong>/);
 assert.doesNotMatch(m.run('menuOptionsSheet()'),/data-reset-week/);
 for(const action of ['data-week-breakfast="0"','data-copy-week="0"','data-prep-week'])assert.ok(m.run('menuOptionsSheet()').includes(action),action);
 // Choosing a meal from a row saves the swap, marks it as your pick and puts focus back on that row.
 m.click({swapMeal:'1',w:'0',d:'2'});
 assert.match(m.node('#sheet-content').innerHTML,/<h2 id="sheet-title">Choose lunch<\/h2><p class="secondary">Wed, menu week 1\./);
 m.run("sheetOpener={dataset:{swapMeal:'1',w:'0',d:'2'}}");
 m.click({chooseMeal:'palak',slot:'1',w:'0',d:'2'});
 assert.equal(ids(0,2)[1],'palak');
 assert.match(m.run('menuDaySheet(0,2)'),/<span class="kicker">Lunch · <span class="planner-tag picked">Your pick<\/span><\/span><strong>Garlic palak paneer &amp; quinoa<\/strong>|<span class="kicker">Lunch · <span class="planner-tag picked">Your pick<\/span><\/span><strong>Garlic palak paneer & quinoa<\/strong>/);
 assert.match(html(),/1 picks/);
 assert.match(m.run('menuOptionsSheet()'),/data-reset-week="0">Back to the menu/);
 // Same breakfast every day covers all seven days, and picking a day's own menu breakfast stores no swap for it.
 m.click({weekBreakfast:'0'});
 const weekSheet=m.node('#sheet-content').innerHTML;
 assert.match(weekSheet,/<h2 id="sheet-title">Breakfast every day<\/h2>/);
 assert.match(weekSheet,/data-choose-breakfast="bhurji" data-w="0" data-d="0" data-all/);
 m.click({chooseBreakfast:'bhurji',w:'0',d:'0',all:''});
 for(let d=0;d<7;d++)assert.equal(ids(0,d)[0],'bhurji',String(d));
 const planned=JSON.parse(m.run("JSON.stringify(menus[0].sets.map(set=>set[0]))"));
 const storedBreakfasts=JSON.parse(storage.get('ff-breakfasts-2'));
 for(let d=0;d<7;d++)assert.equal(storedBreakfasts['0:'+d],planned[[0,0,1,1,2,2,0][d]]==='bhurji'?undefined:'bhurji');
 m.click({weekBreakfast:'0'});
 assert.match(m.node('#sheet-content').innerHTML,/data-choose-breakfast="bhurji" data-w="0" data-d="0" data-all data-tags="[a-z ]*" aria-pressed="true"/);
 // Repeat every week copies week 1 into the others; saying no to the question changes nothing.
 m.run('globalThis.confirm=()=>false');
 m.click({copyWeek:'0'});
 assert.notDeepStrictEqual(ids(2,2),ids(0,2));
 m.run('globalThis.confirm=()=>true');
 m.click({copyWeek:'0'});
 for(const w of [1,2,3])for(let d=0;d<7;d++)assert.deepStrictEqual(ids(w,d),ids(0,d),w+':'+d);
 assert.match(m.node('#menu-status').textContent??'',/Weeks 2, 3 and 4 now have the same meals as week 1\./);
 // Back to the menu clears one week's picks only.
 m.click({resetWeek:'2'});
 assert.ok(!Object.keys(JSON.parse(storage.get('ff-breakfasts-2'))).some(key=>key.startsWith('2:')));
 assert.ok(!Object.keys(JSON.parse(storage.get('ff-meal-swaps-2'))).some(key=>key.startsWith('2:')));
 assert.deepStrictEqual(ids(2,0),JSON.parse(m.run("JSON.stringify(menus[2].sets[0])")));
 assert.equal(ids(1,2)[1],'palak');
 for(const bad of ['4','-1','x'])m.click({copyWeek:bad}),m.click({resetWeek:bad}),m.click({weekBreakfast:bad});
 // A ticked lunch keeps the meal that was eaten, even after a new pick, and its row is locked.
 m.run("recordStatus(today,1,'done')");
 const eatenLunch=ids(0,1)[1];
 assert.equal(m.run("log[today].lunchId"),eatenLunch);
 m.click({chooseMeal:'tikka',slot:'1',w:'0',d:'1'});
 assert.equal(ids(0,1)[1],'tikka');
 assert.equal(JSON.parse(m.run('JSON.stringify(dayPlan(today).ids)'))[1],eatenLunch);
 m.run("render()");
 const tueSheet=m.run('menuDaySheet(0,1)');
 assert.doesNotMatch(tueSheet,/data-swap-meal="1" data-w="0" data-d="1"/);
 assert.match(tueSheet,/<div class="planner-row eaten">[\s\S]*?Lunch · <span class="planner-tag">Eaten<\/span>/);
 m.run("recordStatus(today,1,null)");
 assert.equal(m.run("log[today]?.lunchId"),undefined);
 assert.equal(JSON.parse(m.run('JSON.stringify(dayPlan(today).ids)'))[1],'tikka');
 assert.ok(m.run("validCalendarField('lunchId','palak')&&validCalendarField('dinnerId','tikka')"));
 assert.ok(!m.run("validCalendarField('lunchId','khaman')||validCalendarField('dinnerId','nope')"));
 assert.ok(m.run("recordChecks['ff-log']({'2026-12-15':{1:'done',lunchId:'palak',scheduleVersion:2}})"));
 assert.ok(!m.run("recordChecks['ff-log']({'2026-12-15':{1:'done',lunchId:'bhurji',scheduleVersion:2}})"));
 // Shopping list opens Groceries for the whole menu week.
 m.click({prepWeek:''});
 assert.equal(m.run('prepDays'),7);
 assert.equal(m.run('location.hash'),'#prep');
 storage.clear();for(const [key,value] of saved)storage.set(key,value);
}
const today=setup('#today');
today.run("today='2026-12-07';selectedDate=today;checkins={};log={};workoutSets={};profile={weight:null,height:null}");
for(const [entry,valid] of [
 [{weight:74.6},true],[{systolic:128,diastolic:82},true],[{minutes:30,waist:84.5},true],[{chest:98,leftArm:32.5,rightArm:33},true],[{chest:0},false],
 [{},false],[{systolic:128},false],[{systolic:80,diastolic:90},false],[{weight:5},false],[{minutes:12.5},false],[{pulse:60},false],[{systolic:128.5,diastolic:82},false]
])assert.equal(today.run('validCheckin('+JSON.stringify(entry)+')'),valid,JSON.stringify(entry));
assert.equal(today.run(`parseRecord('ff-checkin',JSON.stringify({'2026-12-07':{weight:74.6}}))!==undefined`),true);
assert.equal(today.run(`parseRecord('ff-checkin',JSON.stringify({'2026-02-30':{weight:74.6}}))`),undefined);
assert.equal(today.run("JSON.stringify(bpCategory(118,76))"),'["good","Normal range"]');
assert.equal(today.run("bpCategory(126,78)[1]"),'Elevated');
assert.equal(today.run("bpCategory(134,82)[1]"),'Stage 1 range');
assert.equal(today.run("bpCategory(142,88)[1]"),'Stage 2 range');
assert.equal(today.run("bpCategory(185,100)[1]"),'Severe range');
today.run("checkins={'2026-12-07':{systolic:158,diastolic:98},'2026-12-08':{systolic:162,diastolic:96},'2026-12-09':{systolic:150,diastolic:112}}");
assert.equal(today.run("trainingGate('2026-12-07').level"),'ok');
assert.match(today.run("trainingGate('2026-12-08').text"),/Skip lifting/);
assert.match(today.run("trainingGate('2026-12-09').text"),/Skip exercise/);
assert.equal(today.run("trainingGate('2026-12-10')"),null);
assert.match(today.run("gateBanner('2026-12-08',true)"),/alert-stop/);
assert.match(today.run("gateBanner('2026-12-08',false)"),/above the lifting limit/);
assert.doesNotMatch(today.run("gateBanner('2026-12-08',false)"),/Skip/);
assert.match(today.run("gateBanner('2026-12-09',false)"),/Skip exercise/);
assert.match(today.run("gateBanner('2026-12-07',true)"),/158\/98/);
assert.match(today.run("checkins={};gateBanner('2026-12-07',true)"),/Before you lift/);
// Check-ins save through the form and drive the weight trend, protein target and plan advice.
const form=(values)=>({dataset:{checkin:'2026-12-07'},values,querySelector:()=>({textContent:''})});
today.listeners.submit({target:form({weight:'74.6',systolic:'128',diastolic:''}),preventDefault(){}});
assert.equal(storage.get('ff-checkin'),undefined);
today.listeners.submit({target:form({weight:'74.6',waist:'',systolic:'128',diastolic:'82',minutes:''}),preventDefault(){}});
assert.deepEqual(JSON.parse(storage.get('ff-checkin')),{'2026-12-07':{weight:74.6,systolic:128,diastolic:82}});
assert.equal(setup('#today').run("checkins['2026-12-07'].systolic"),128);
assert.match(today.run('checkinMessage({systolic:186,diastolic:100})'),/severe range.*emergency services/);
assert.match(today.run('checkinMessage({systolic:165,diastolic:90})'),/skip lifting/);
assert.match(today.run('checkinMessage({systolic:150,diastolic:115})'),/Skip exercise/);
today.run(`checkins={
 '2026-11-24':{weight:75.4},'2026-11-26':{weight:75.2},'2026-11-29':{weight:75.3},
 '2026-12-01':{weight:74.8},'2026-12-03':{weight:74.7},'2026-12-06':{weight:74.6}
}`);
assert.equal(today.run('weightTrend().change.toFixed(2)'),'-0.60');
assert.equal(today.run('bodyWeight()'),74.6);
assert.match(today.run('trendText()'),/74\.7 kg, 0\.6 kg lower than the week before\. If you want to hold your weight steady, add a top-up/);
assert.match(today.run("planCalories(idsFor(0,0),1958)"),/data-weight-trend/);
today.run("checkins['2026-12-06']={weight:75.6};checkins['2026-12-05']={weight:75.5}");
assert.match(today.run('trendText()'),/about the same as the week before/);
// Check-ins count actual active minutes, and only eaten meals and extras contribute to protein.
today.run("today='2026-12-09';addOn='none';checkins={'2026-12-07':{minutes:35}};log={'2026-12-08':{scheduleVersion:2,4:'done'}}");
assert.equal(today.run('activeMinutes("2026-12-08")'),0);
assert.equal(today.run('weekMinutes(dateFrom("2026-12-07"))'),35);
today.run("checkins['2026-12-08']={minutes:10}");
assert.equal(today.run('weekMinutes(dateFrom("2026-12-07"))'),45);
today.run("location.hash='#today';render()");
today.click({todayTask:'0'});
assert.equal(today.run("log['2026-12-09'][0]"),'done');
assert.equal(today.run("JSON.stringify(todayTargets().map(target=>[target.value,target.goal]))"),
 JSON.stringify([[1,3],[today.run("recipes[dayPlan(today).ids[0]].nutrition[1]"),today.run("sums(dayPlan(today).ids)[1]")],[45,150]]));
assert.equal(today.run("profile.weight=80;todayTargets()[1].goal"),128);
assert.equal(today.run("bodyGoal='lean';const leanTarget=todayTargets()[1].goal;bodyGoal='steady';leanTarget"),152);
today.run('profile.weight=null');
assert.match(today.node('#main').innerHTML,/aria-label="Breakfast done" aria-pressed|data-today-task="0" aria-pressed="true"/);
today.click({todayTask:'0'});
assert.equal(today.run("log['2026-12-09']"),undefined);
today.run("addOn='nuts'");
today.click({todayTask:'5'});
assert.equal(today.run('todayTargets()[0].value'),0);
assert.equal(today.run('todayTargets()[1].value'),6);
assert.equal(today.run("addOn='none';todayTargets()[1].value"),6);
// Streak counts consecutive days with every planned meal done, today included once it is complete.
today.run(`log={'2026-12-06':{scheduleVersion:2,0:'done',1:'done',3:'done'},'2026-12-07':{scheduleVersion:2,0:'done',1:'done',3:'done'},'2026-12-08':{scheduleVersion:2,0:'done',1:'done',3:'done',4:'missed'},'2026-12-09':{scheduleVersion:2,0:'done'}}`);
assert.equal(today.run('streak()'),3);
today.run("log['2026-12-09']={scheduleVersion:2,0:'done',1:'done',3:'done'}");
assert.equal(today.run('streak()'),4);
today.run("log['2026-12-05']={2:'done',0:'done',1:'done',3:'done'}");
assert.equal(today.run('streak()'),5);
// Progression hints follow the double-progression rule from the 12-week plan.
today.run("workoutSets={}");
assert.match(today.run("progressHint('press','2026-12-09')"),/First log for this lift.*8 clean reps/);
today.run("workoutSets={'2026-12-02':{press:[{reps:10,kg:12.5},{reps:9,kg:12.5}]}}");
assert.match(today.run("progressHint('press','2026-12-09')"),/Last time, Dec 2: 10 × 12.5 kg, 9 × 12.5 kg\. Keep this load/);
assert.equal(today.run("lastSetFor('press','2026-12-09').kg"),12.5);
today.run("workoutSets['2026-12-05']={press:[{reps:12,kg:12.5},{reps:12,kg:12.5}]}");
assert.match(today.run("progressHint('press','2026-12-09')"),/Repeat this load once more/);
today.run("workoutSets['2026-12-02']={press:[{reps:12,kg:12.5},{reps:13,kg:12.5}]}");
assert.match(today.run("progressHint('press','2026-12-09')"),/make the smallest load increase to 14 kg and start near 8 reps/);
assert.deepEqual(JSON.parse(today.run("JSON.stringify(liftSummary('press','2026-12-02'))")),
 {date:'2026-12-02',sets:2,reps:25,volume:312.5,best:{reps:13,kg:12.5}});
today.run("workoutSets['2026-12-02'].press.pop()");
assert.doesNotMatch(today.run("progressHint('press','2026-12-09')"),/make the smallest load increase/);
today.run("workoutSets['2026-12-02'].press.push({reps:12,kg:10})");
assert.doesNotMatch(today.run("progressHint('press','2026-12-09')"),/make the smallest load increase/);
assert.match(today.run("progressHint('squat','2026-12-09')"),/steady load/);
assert.match(today.run("progressHint('overhead','2026-12-09')"),/First log for this lift.*10 clean reps/);
assert.match(today.run("progressHint('row','2026-12-09')"),/10 clean reps/);
assert.equal(today.run("lastSetFor('row','2026-12-09')"),null);
// Charts: a one-axis line chart with a table view, and the minutes chart with the 150-minute goal.
today.run("checkins={'2026-12-01':{weight:74.8,systolic:128,diastolic:82},'2026-12-08':{weight:74.6,systolic:124,diastolic:80,minutes:40}}");
const trendsHtml=today.run('trends(28)');
assert.match(trendsHtml,/Weight, 2 readings in the last 4 weeks\. Latest on Dec 8: Weigh-in 74\.6, 7-day average 74\.6 kg/);
assert.match(trendsHtml,/Blood pressure, 2 readings.*Top 124, Bottom 80 mm Hg/);
assert.match(trendsHtml,/This week so far: 40 of 150 minutes/);
assert.match(trendsHtml,/<th scope="col">Top \(mm Hg\)<\/th>/);
assert.match(today.run("lineChart('Waist','cm',[{name:'Waist',cls:'a',points:[]}],[],1)"),/No entries in the last 4 weeks/);
today.run("checkins['2026-10-08']={chest:96,leftArm:31};checkins['2026-12-08'].chest=98.5");
assert.match(today.run("measurementTile('chest','Chest')"),/\+2\.5 cm since Oct 8/);
assert.match(today.run("progressDays=28;measurementTile('chest','Chest')"),/Recorded Dec 8/);
assert.match(today.run("progressDetailSheet('body')"),/class="measure-grid"/);
today.run("const kept=checkins;checkins={'2026-12-08':{weight:74.6}}");
assert.match(today.run("progressDetailSheet('body')"),/No waist, chest or arm measurements in the last 4 weeks\./);
assert.doesNotMatch(today.run("progressDetailSheet('body')"),/measure-grid/);
assert.match(today.run("progressDetailSheet('body')"),/Weight, 1 reading in the last 4 weeks/);
today.run("checkins=kept");
assert.match(today.run("settingsSheet('labels')"),/<form id="label-form"/);
assert.match(today.run("settingsSheet('goal')"),/<h2 id="sheet-title">Goal &amp; program<\/h2>[\s\S]*<option value="steady" selected>Hold weight steady/);
assert.match(today.run('supplementGuidesSheet()'),/<details class="fold" id="supp-creatine"><summary>Creatine monohydrate<\/summary>/);
// The shopping list counts checked items.
today.run("week=0;prepDays=3;groceries={}");
const items=today.run('Object.keys(groceryTotals(0,3)).length');
assert.match(today.run('prep()'),new RegExp('data-grocery-count>0 of '+items+' checked'));
today.run("groceries={0:{dahi:true}}");
assert.match(today.run('prep()'),new RegExp('data-grocery-count>1 of '+items+' checked'));
assert.match(today.run('more()'),/Settings/);
assert.match(today.run('more()'),/href="#ask"/);
// Ask Claude: the shared summary covers the chosen days and only the records in them.
today.run(`today='2026-12-09';addOn='nuts';programStart='2026-11-30';profile={weight:72,height:null};
 checkins={'2026-11-20':{weight:80,systolic:170,diastolic:105},'2026-11-30':{weight:72.4,waist:86,systolic:132,diastolic:84},'2026-12-02':{weight:72.2,minutes:30},
  '2026-12-05':{weight:72,systolic:164,diastolic:96,waist:85.4},'2026-12-08':{weight:71.9,minutes:40,systolic:126,diastolic:80,chest:98}};
 log={'2026-12-07':{scheduleVersion:2,0:'done',1:'done',3:'done',4:'done'},'2026-12-08':{scheduleVersion:2,0:'done',1:'done',3:'done',4:'done'},'2026-12-09':{scheduleVersion:2,0:'done'}};
 calorieLog={'2026-12-07':{intake:2100,burn:2300},'2026-12-08':{intake:2200,burn:null},'2026-12-09':{intake:900,burn:1000}};
 workoutSets={'2026-11-30':{press:[{reps:8,kg:10}]},'2026-12-07':{press:[{reps:10,kg:12.5},{reps:9,kg:12.5}],curl:[{reps:12,kg:null}]}};`);
const shared=today.run('claudeSummary(14)');
assert.match(shared,/^Pulse & Plates summary, Nov 26 to Dec 9 \(14 days\)/);
assert.match(shared,/Keep these personal details out of the public app repository/);
assert.match(shared,/Plan: meal week \d of 4 \([^)]+\), program week 2, goal: hold weight steady, daily add-on: nuts & banana, profile weight 72 kg\./);
assert.match(shared,/Weight: 4 weigh-ins, latest 71\.9 kg on Dec 8, first 72\.4 kg on Nov 30\. 7-day average 72\.0 kg, 0\.4 kg lower than the week before\./);
assert.match(shared,/Waist 85\.4 cm on Dec 5 \(−0\.6 cm since Nov 30\); Chest 98 cm on Dec 8\./);
assert.match(shared,/Blood pressure: 3 readings, average 141\/87 mm Hg, latest 126\/80 on Dec 8 \(stage 1 range\)\. 1 above the lifting limit of 160\/100\./);
assert.match(shared,/Planned meals marked done: 7 of 42 \(8 days with nothing logged\)\./);
assert.match(shared,/Meal streak: 2 days/);
assert.match(shared,/Workouts marked done: 2 of 14 days, including 1 of 6 strength sessions\./);
assert.match(shared,/Active minutes logged: 70 in total; 40 of 150 so far this week\./);
assert.match(shared,/Intake: average 2,150 kcal over 2 days\.\n- Estimated burn from a wrist device: average 2,300 kcal over 1 day\./);
assert.match(shared,/Flat dumbbell chest press, Dec 7: 10 × 12\.5 kg, 9 × 12\.5 kg\.\n- [^\n]*curl[^\n]*, Dec 7: 12 reps\./i);
assert.doesNotMatch(shared,/80\.0 kg|170\/105|undefined|NaN|null/);
const week=today.run('claudeSummary(7)');
assert.match(week,/^Pulse & Plates summary, Dec 3 to Dec 9 \(7 days\)/);
assert.match(week,/Weight: 2 weigh-ins, latest 71\.9 kg on Dec 8, first 72\.0 kg on Dec 5/);
assert.match(week,/Measurements: Waist 85\.4 cm on Dec 5; Chest 98 cm on Dec 8\./);
assert.match(week,/Lifts \(latest session in this period\)\n- Flat dumbbell chest press, Dec 7/);
today.run("checkins={};log={};calorieLog={};workoutSets={};programStart=null;profile={weight:null,height:null}");
const empty=today.run('claudeSummary(7)');
for(const line of [/Weight: no weigh-ins logged/,/Measurements: none logged/,/Blood pressure: no readings logged/,/0 of 21 \(7 days with nothing logged\)/,/Calories \(completed days\)\n- None logged\./,/Lifts \(latest session in this period\)\n- None logged\./])assert.match(empty,line);
assert.doesNotMatch(empty,/program week|profile weight|NaN|undefined/);
// The page escapes what it shows, and the range control re-renders the preview.
today.run("location.hash='#ask';changeRequest='<img src=x onerror=alert(1)> & more'");
today.run('render()');
const askHtml=today.node('#main').innerHTML;
assert.match(askHtml,/<h1>Ask Claude<\/h1>/);
assert.match(askHtml,/&lt;img src=x onerror=alert\(1\)&gt; &amp; more<\/textarea>/);
assert.match(askHtml,/href="https:\/\/claude\.ai\/new" target="_blank" rel="noopener"/);
assert.match(askHtml,/href="https:\/\/claude\.ai\/code" target="_blank" rel="noopener"/);
assert.match(askHtml,/<option value="14" selected>/);
assert.match(askHtml,/<pre id="summary-text" tabindex="0">Pulse &amp; Plates summary, Nov 26 to Dec 9 \(14 days\)/);
today.listeners.change({target:{dataset:{},id:'share-days',value:'28'}});
assert.equal(today.run('shareDays'),28);
assert.match(today.node('#main').innerHTML,/<option value="28" selected>[\s\S]*\(28 days\)/);
today.listeners.change({target:{dataset:{},id:'share-days',value:'5'}});
assert.equal(today.run('shareDays'),28);
assert.match(today.run("changeText('Add a reminder')"),/pulse-and-plates GitHub repository\.\n\nChange: Add a reminder\n\n.*keep personal health details out of the public repository/);
assert.equal(today.run("escapeHtml('<a href=\"x\">&</a>')"),'&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
today.run("changeRequest='';shareDays=14;location.hash='#today'");
storage.delete('ff-checkin');

// Auto trim: more than 150 kcal over the target halves grain and oil at lunch and dinner, then lightens breakfast.
storage.set('ff-goal','"lean"');storage.set('ff-addon','"bowl"');
const trim=setup('#plan');
assert.equal(trim.run("JSON.stringify([dayMenu(0,0,1900).base.slice(0,2),dayMenu(0,0,1900).totals.slice(0,2)])"),'[[2117,137],[2027,135]]');
assert.equal(trim.run("JSON.stringify(dayMenu(0,0,1500).totals.slice(0,2))"),'[1925,136]');
assert.equal(trim.run("dayMenu(0,0,1500).ids.join()"),'edamamedahi,lemonquinoa,crispquinoa');
assert.equal(trim.run("dayMenu(0,0,1900).ids[0]"),'nutsdahi');
assert.equal(trim.run("dayMenu(0,0,1970).trim"),false);
assert.equal(trim.run("JSON.stringify(mealItems('lemonquinoa',true).filter(([key])=>key==='quinoa'||key==='oil'))"),'[["quinoa",75],["oil",5]]');
trim.click({trimToggle:''});
assert.equal(storage.get('ff-trim'),'"off"');
assert.equal(trim.run("dayMenu(0,0,1500).trim"),false);
trim.click({trimToggle:''});
assert.equal(storage.get('ff-trim'),'"auto"');
assert.equal(trim.run("parseRecord('ff-trim','\"sometimes\"')"),undefined);
// A logged burn sets the target. The plan card lists each trim and the groceries shrink with it.
// Calorie cycling: Monday (a lifting day) aims 140 kcal higher and Tuesday (a walk day) 105 kcal lower.
trim.run("today='2026-12-08';checkins={};calorieLog={};for(let i=1;i<=10;i++)calorieLog[dateKey(offset(dateFrom(today),-i))]={intake:null,burn:2300};week=0;day=1;render()");
assert.equal(trim.run("JSON.stringify((({target,tdee,source})=>[target,tdee,source])(calorieTarget()))"),'[1800,2300,"burn"]');
const trimmedPlan=trim.run('planNutritionSheet()');
assert.match(trimmedPlan,/<small>Target<\/small><strong>1,695<\/strong><span>kcal<\/span>/);
assert.match(trimmedPlan,/data-cycle>Walk or rest day: 105 kcal below your daily average\. The week still adds up to your average target\./);
assert.deepEqual(JSON.parse(trim.run("JSON.stringify([0,1,2,3,4,5,6].map(d=>dayMenu(0,d).target))")),[1940,1695,1940,1695,1940,1695,1695]);
assert.equal(trim.run("[0,1,2,3,4,5,6].reduce((sum,d)=>sum+dayTarget(1800,d),0)"),1800*7);
assert.equal(trim.run("dayTarget(1550,0)"),1550);
assert.equal(trim.run("dayMenu(0,0).trim"),true); // The lean Monday plans 2,117 kcal, more than 150 over its 1,940 lifting-day target.
assert.match(trimmedPlan,/<li>.*?<span>Half the quinoa, rice and oil at lunch and dinner<\/span><strong>−90 kcal<\/strong><\/li>/);
assert.match(trim.run('planOptionsSheet()'),/role="switch" data-trim-toggle aria-labelledby="trim-label" aria-checked="true"/);
assert.match(trimmedPlan,/lean-out portions · with add-on · trimmed to target/);
const groceryTrim=trim.run("const trimmed=groceryTotals(0,3);trimMode='off';const full=groceryTotals(0,3);trimMode='auto';JSON.stringify([trimmed.quinoa,full.quinoa,trimmed.oil,full.oil])");
assert.deepEqual(JSON.parse(groceryTrim),[495,640,34,47]);
// The protein gap names the add-on that closes it for the fewest calories.
trim.run("bodyGoal='steady';addOn='none';profile={weight:80,height:null}");
assert.match(trim.run("proteinGap(dayMenu(0,0,null),proteinGoal())"),/16 g short of your 128 g protein goal\. The whey protein shake add-on adds 26 g protein and 111 kcal\. <button type="button" class="link-button" data-set-addon="shake">Use it<\/button>/);
trim.click({setAddon:'shake'});
assert.equal(storage.get('ff-addon'),'"shake"');
assert.match(trim.run("proteinGap(dayMenu(0,0,null),proteinGoal())"),/covers your 128 g protein goal/);
trim.run("bodyGoal='lean';profile={weight:null,height:null};calorieLog={}");
// Lunch and dinner swap from a sheet; choosing the planned meal again clears the swap.
trim.run("week=0;day=0;render()");
trim.click({swapMeal:'1'});
assert.match(trim.node('#sheet-content').innerHTML,/<h2 id="sheet-title">Choose lunch<\/h2>/);
assert.match(trim.node('#sheet-content').innerHTML,/data-choose-meal="lemonquinoa" data-slot="1" data-w="0" data-d="0" data-tags="[a-z ]*" aria-pressed="true"/);
trim.click({chooseMeal:'palak',slot:'1'});
assert.equal(storage.get('ff-meal-swaps'),'{"0:0:1":"palak"}');
assert.equal(trim.run('idsFor(0,0).join()'),'nutsdahi,palak,crispquinoa');
assert.ok(trim.run('groceryTotals(0,1).spinach')>0);
assert.equal(setup('#plan').run('idsFor(0,0)[1]'),'palak');
trim.click({chooseMeal:'nutsdahi',slot:'1'});
assert.equal(storage.get('ff-meal-swaps'),'{"0:0:1":"palak"}');
trim.click({chooseMeal:'lemonquinoa',slot:'1'});
assert.equal(storage.get('ff-meal-swaps'),'{}');
for(const [value,valid] of [['{"0:0:3":"rajma"}',true],['{"0:0:2":"rajma"}',false],['{"0:0:1":"nutsdahi"}',false],['{"4:0:1":"rajma"}',false]])
 assert.equal(trim.run("parseRecord('ff-meal-swaps',"+JSON.stringify(value)+")!==undefined"),valid,value);
// Cards flip to the recipe and stay flipped across re-renders; the list view keeps the same meals.
trim.click({mealView:'cards'});
trim.click({flip:'1:lemonquinoa'});
assert.equal(trim.run("flipped.has('1:lemonquinoa')"),true);
trim.run('render()');
assert.match(trim.node('#main').innerHTML,/<article class="meal-card flipped" data-meal-card="1:lemonquinoa"/);
assert.match(trim.node('#main').innerHTML,/data-meal-card="1:lemonquinoa"[^>]*><div class="flip-inner"><div class="face front" inert>/);
trim.click({flip:'1:lemonquinoa'});
assert.equal(trim.run("flipped.has('1:lemonquinoa')"),false);
trim.click({mealView:'list'});
assert.match(trim.run("mealCard({id:'palak',slot:3,label:'Dinner'},false,2,3)"),/<img class="meal-photo" src="assets\/meals\/palak\.webp" width="800" height="800" alt="Garlic palak paneer over quinoa with lemon" decoding="async">/);
assert.doesNotMatch(trim.run("mealCard({id:'palak',slot:3,label:'Dinner'},false,2,3)"),/Photo of a similar dish by/);
// Groceries group by aisle, skip what is at home and share as plain text.
trim.run("location.hash='#prep';prepDays=3;render()");
assert.match(trim.node('#main').innerHTML,/<summary>Produce<small>[\s\S]*<summary>Dairy and tofu<small>/);
trim.click({pantry:'cumin'});
assert.equal(storage.get('ff-pantry'),'{"cumin":true}');
assert.match(trim.node('#main').innerHTML,/<details class="ui-aisle" id="pantry-home"><summary>Already at home<small>1 items<\/small><\/summary>/);
assert.doesNotMatch(trim.run('groceryText()'),/Ground cumin/);
assert.match(trim.run('groceryText()'),/^Groceries · North Indian classics · Mon–Wed\n\nProduce\n- /);
trim.click({pantry:'cumin'});
assert.equal(storage.get('ff-pantry'),'{}');
assert.equal(trim.run("parseRecord('ff-pantry','{\"cumin\":false}')"),undefined);
trim.run("location.hash='#plan'");
storage.delete('ff-goal');storage.delete('ff-addon');storage.delete('ff-trim');storage.delete('ff-pantry');storage.delete('ff-meal-swaps');
// Adaptive target: with two weeks of intake and weigh-ins, maintenance comes from the weight trend.
const target=setup('#today');
target.run("today='2026-12-22';bodyGoal='steady';calorieLog={};checkins={};for(let i=1;i<=21;i++){const key=dateKey(offset(dateFrom(today),-i));calorieLog[key]={intake:2200,burn:2600};if(i%3===0)checkins[key]={weight:Math.round((80-0.05*(21-i))*100)/100}}");
assert.equal(target.run("JSON.stringify((({target,tdee,source,fast})=>[target,tdee,source,fast])(calorieTarget()))"),'[2590,2590,"trend",false]');
target.run("bodyGoal='lean'");
assert.equal(target.run('calorieTarget().target'),2090);
target.run("for(const key of Object.keys(checkins))checkins[key].weight=Math.round((checkins[key].weight-(80-checkins[key].weight)*2)*100)/100");
assert.equal(target.run("JSON.stringify((({target,tdee,fast})=>[target,tdee,fast])(calorieTarget()))"),'[3100,3350,true]');
target.run("calorieLog={};checkins={}");
assert.equal(target.run('calorieTarget()'),null);
assert.match(target.run('targetText(null)'),/About you in Settings/);
target.run("bodyGoal='steady'");
// Legs move to three sets from week 5 unless blood pressure or week-4 reps say to wait.
const legs=setup('#gym');
legs.run("programStart='2026-11-02';checkins={};workoutSets={}");
assert.equal(legs.run("programWeek(dateFrom('2026-11-25'))"),4);
assert.equal(legs.run("JSON.stringify(legSets('2026-12-02',5))"),'{"sets":3,"reason":"ready"}');
assert.equal(legs.run("setsFor('squat','2026-12-02',5)"),3);
assert.equal(legs.run("legSets('2026-11-25',4).sets"),2);
legs.run("checkins={'2026-11-25':{systolic:142,diastolic:84}}");
assert.equal(legs.run("legSets('2026-12-02',5).reason"),'bp');
assert.equal(legs.run("legSets('2026-12-16',7).reason"),'ready');
legs.run("checkins={};workoutSets={'2026-11-25':{squat:[{reps:10,kg:16},{reps:7,kg:16}]}}");
assert.equal(legs.run("legSets('2026-12-02',5).reason"),'reps');
assert.equal(legs.run("setsFor('squat','2026-12-09',6)"),2);
assert.equal(legs.run("setsFor('press','2026-12-09',6)"),2);
assert.equal(legs.run("setsFor('press','2026-12-16',7)"),3);
legs.run("workoutSets={}");
// Double progression: two sessions at the top of the range add the smallest step for the equipment; two stalls drop about 10%.
const dp=setup('#gym');
dp.run("equipment={};workoutSets={'2026-12-02':{press:[{reps:12,kg:16},{reps:12,kg:16},{reps:12,kg:16}]},'2026-12-05':{press:[{reps:12,kg:16},{reps:12,kg:16},{reps:12,kg:16}]}}");
assert.equal(dp.run("JSON.stringify((({kg,reason})=>[kg,reason])(liftAdvice('press','2026-12-09')))"),'[18,"up"]');
dp.run("equipment={dumbbell:2.5}");
assert.equal(dp.run("liftAdvice('press','2026-12-09').kg"),17.5);
dp.run("equipment={};workoutSets={'2026-12-02':{pulldown:[{reps:7,kg:50},{reps:6,kg:50}]},'2026-12-05':{pulldown:[{reps:8,kg:50},{reps:6,kg:50}]}}");
assert.equal(dp.run("JSON.stringify((({kg,reason})=>[kg,reason])(liftAdvice('pulldown','2026-12-09')))"),'[45,"down"]');
assert.match(dp.run("liftAdvice('pulldown','2026-12-09').text"),/Two sessions in a row had a set below 10 reps at 50 kg\. Drop about 10% to 45 kg/);
assert.equal(dp.run("liftAdvice('squat','2026-12-09').reason"),'steady');
assert.equal(dp.run("liftAdvice('plank','2026-12-09').reason"),'time');
for(const [value,valid] of [['{"dumbbell":2.5,"machine":5}',true],['{"dumbbell":0}',false],['{"barbell":2.5}',false],['{"cable":25}',false]])
 assert.equal(dp.run("parseRecord('ff-equipment',"+JSON.stringify(value)+")!==undefined"),valid,value);
// Warm-ups for the first push and first pull: 8 reps at about 45% and 5 at about 70% of the working load.
dp.run("workoutSets={'2026-12-02':{press:[{reps:10,kg:20},{reps:9,kg:20}]}}");
assert.match(dp.run("warmupFor('press','2026-12-07',liftsFor('2026-12-07',decemberTraining[0]))"),/8 × 10 kg, then 5 × 14 kg\. Rest a minute, then start your working sets at 20 kg\./);
assert.equal(dp.run("warmupFor('curl','2026-12-07',liftsFor('2026-12-07',decemberTraining[0]))"),'');
// Personal bests: a set beats the best score from earlier sessions; the first session sets no record.
dp.run("workoutSets={'2026-12-02':{press:[{reps:10,kg:20}]}}");
assert.equal(dp.run("JSON.stringify(bestMarks('press','2026-12-09',[{reps:11,kg:20},{reps:8,kg:20}]))"),'[true,false]');
assert.equal(dp.run("JSON.stringify(bestMarks('row','2026-12-09',[{reps:11,kg:20}]))"),'[false]');
dp.run("workoutSets['2026-12-09']={press:[{reps:11,kg:20}]}");
assert.match(dp.run("setHistory('2026-12-09','press')"),/<span class="best-badge">New best<\/span>/);
// Pull-ups record how they were done; band and slow-lowering sets never count toward assistance records.
dp.run("workoutSets={'2026-12-04':{pullUp:[{reps:6,kg:30}]}};pullUpLog={}");
dp.click({pullupType:'negative',workoutDate:'2026-12-11'});
assert.equal(storage.get('ff-pullup-type'),'{"2026-12-11":"negative"}');
assert.equal(dp.run("pullUpType('2026-12-11')+','+pullUpType('2026-12-04')+','+pullUpTopFor('negative')+','+pullUpTopFor('band')"),'negative,machine,6,10');
assert.equal(dp.run("JSON.stringify(bestMarks('pullUp','2026-12-11',[{reps:10,kg:0}]))"),'[false]');
dp.click({pullupType:'machine',workoutDate:'2026-12-11'});
assert.equal(storage.get('ff-pullup-type'),'{"2026-12-11":"machine"}');
assert.equal(dp.run("parseRecord('ff-pullup-type','{\"2026-12-11\":\"rope\"}')"),undefined);
// A day with no sets follows the latest earlier choice. Days logged before the choice existed stay machine days.
dp.click({pullupType:'negative',workoutDate:'2026-12-11'});
assert.equal(dp.run("pullUpType('2026-12-18')+','+pullUpType('2026-12-04')+','+pullUpType('2026-12-01')"),'negative,machine,machine');
// The first set fixes the day's type, so a later choice on an earlier day never changes it.
const storedSets=storage.get('ff-workout-sets');
const setForm=(key,date,values)=>({dataset:{setLift:key,workoutDate:date},values,closest:()=>null});
dp.listeners.submit({target:setForm('pullUp','2026-12-18',{reps:'4',load:''}),preventDefault(){}});
assert.equal(storage.get('ff-pullup-type'),'{"2026-12-11":"negative","2026-12-18":"negative"}');
dp.click({pullupType:'band',workoutDate:'2026-12-11'});
assert.equal(dp.run("pullUpType('2026-12-18')+','+pullUpType('2026-12-25')"),'negative,negative');
assert.match(dp.run("setHistory('2026-12-18','pullUp')"),/4 reps · slow lowering/);
storage.delete('ff-pullup-type');
dp.run("pullUpLog={}");
// Lifting units: loads stay saved in kg. Pounds show, take and round to pound steps, and switching back converts.
dp.run("equipment={};equipmentLb={};loadUnit='lb';workoutSets={'2026-12-02':{press:[{reps:12,kg:11.3398},{reps:12,kg:11.3398}]},'2026-12-05':{press:[{reps:12,kg:11.34},{reps:12,kg:11.3398}]}}");
assert.equal(dp.run("JSON.stringify((({kg,reason})=>[toUnit(kg),reason])(liftAdvice('press','2026-12-09')))"),'[30,"up"]');
assert.match(dp.run("liftAdvice('press','2026-12-09').text"),/12 × 25 lb, 12 × 25 lb\..*increase to 30 lb and start near 8 reps/);
assert.match(dp.run("warmupFor('press','2026-12-07',liftsFor('2026-12-07',decemberTraining[0]))"),/8 × 15 lb, then 5 × 20 lb\. Rest a minute, then start your working sets at 30 lb\./);
dp.run("equipmentLb={dumbbell:2.5}");
assert.equal(dp.run("toUnit(liftAdvice('press','2026-12-09').kg)+','+unitStep('press')+','+unitStep('smithPress')+','+unitStep('pulldown')+','+unitStep('pushUp')"),'27.5,2.5,5,10,1');
dp.listeners.submit({target:setForm('press','2026-12-09',{reps:'10',load:'27.5'}),preventDefault(){}});
assert.deepEqual(JSON.parse(storage.get('ff-workout-sets'))['2026-12-09'].press,[{reps:10,kg:12.4738}]);
assert.equal(dp.run("setLabel('press',{reps:10,kg:12.4738},'2026-12-09')+' / '+loadText('pullUp',22.6796,'2026-12-04')+' / '+setsText('curl',[{reps:12,kg:9.0718},{reps:8,kg:null}])"),'10 reps · 27.5 lb / 50 lb assistance / 12 × 20 lb, 8 reps');
assert.match(dp.run("stepper('load','Load lb',25,unitStep('smithPress'))"),/data-step="-5"[\s\S]*max="1100"[\s\S]*data-step="5"/);
dp.run("gymMonday=dateFrom('2026-12-07');gymDay=0;location.hash='#gym';render()");
assert.match(dp.run("liftDetailSheet('press','2026-12-07')"),/>Load in lb<\/label>[\s\S]*name="load" type="number" inputmode="decimal"[^>]*min="0" max="1100"/);
dp.run("loadUnit='kg'");
assert.equal(dp.run("setLabel('press',{reps:10,kg:12.4738},'2026-12-09')+' / '+unitStep('press')+' / '+unitStep('smithPress')"),'10 reps · 12.47 kg / 2 / 2.5');
dp.run("restEnd=0");
if(storedSets===undefined)storage.delete('ff-workout-sets');else storage.set('ff-workout-sets',storedSets);
for(const [key,value,valid] of [['ff-load-unit','"lb"',true],['ff-load-unit','"stone"',false],['ff-equipment-lb','{"dumbbell":5,"smith":5}',true],['ff-equipment-lb','{"dumbbell":50}',false],['ff-equipment-lb','{"barbell":5}',false],['ff-equipment','{"smith":1.25}',true]])
 assert.equal(dp.run("parseRecord('"+key+"',"+JSON.stringify(value)+")!==undefined"),valid,key+' '+value);
// Settings switch the unit, and kilogram and pound steps are saved apart.
const units=setup('#settings');
assert.match(units.run("settingsSheet('gym')"),/<select id="unit-select"><option value="kg" selected>Kilograms \(kg\)<\/option><option value="lb">Pounds \(lb\)<\/option><\/select>/);
assert.match(units.run("settingsSheet('gym')"),/Smith machine \(kg\)<input name="smith"[^>]*placeholder="2.5"/);
units.listeners.change({target:{id:'unit-select',value:'lb',dataset:{}}});
assert.equal(storage.get('ff-load-unit'),'"lb"');
assert.match(units.run("settingsSheet('gym')"),/Dumbbells \(lb\)<input name="dumbbell"[^>]*placeholder="5"/);
const storedSteps=storage.get('ff-equipment');
units.listeners.submit({target:{id:'equipment-form',dataset:{},values:{dumbbell:'2.5',machine:'',cable:'5',smith:'60'}},preventDefault(){}});
assert.equal(storage.get('ff-equipment-lb'),'{"dumbbell":2.5,"cable":5}');
assert.equal(storage.get('ff-equipment'),storedSteps);
units.listeners.change({target:{id:'unit-select',value:'kg',dataset:{}}});
assert.equal(storage.get('ff-load-unit'),'"kg"');
storage.delete('ff-load-unit');storage.delete('ff-equipment-lb');
// Swap an exercise for the day: sets log under the exercise done, and swapping back clears it.
dp.run("workoutSets={};gymMonday=dateFrom('2026-12-07');gymDay=0;location.hash='#gym';render()");
dp.click({swapLift:'press',workoutDate:'2026-12-07'});
assert.match(dp.node('#sheet-content').innerHTML,/data-choose-lift="machinePress" data-original="press" data-workout-date="2026-12-07" aria-pressed="false"/);
dp.click({chooseLift:'machinePress',original:'press',workoutDate:'2026-12-07'});
assert.equal(storage.get('ff-lift-swaps'),'{"2026-12-07":{"press":"machinePress"}}');
assert.match(dp.node('#main').innerHTML,/data-lift-sheet="machinePress"[\s\S]*Swapped from Flat dumbbell chest press/);
assert.doesNotMatch(dp.node('#main').innerHTML,/data-lift-sheet="press"/);
dp.click({chooseLift:'squat',original:'press',workoutDate:'2026-12-07'});
assert.equal(storage.get('ff-lift-swaps'),'{"2026-12-07":{"press":"machinePress"}}');
dp.click({chooseLift:'press',original:'press',workoutDate:'2026-12-07'});
assert.equal(storage.get('ff-lift-swaps'),'{}');
assert.equal(dp.run("parseRecord('ff-lift-swaps','{\"2026-12-07\":{\"press\":\"squat\"}}')"),undefined);
// Focus Mode: one lift per screen; supersets alternate without rest, and the last set opens the summary.
dp.run("gymMonday=dateFrom('2026-12-07');workoutSets={}");
dp.click({focusStart:'2026-12-09'});
assert.equal(dp.node('#focus').open,true);
const session=JSON.parse(dp.run("JSON.stringify({keys:focusSession.keys,mates:focusSession.mates,sets:focusSession.sets})"));
const overhead=session.keys.indexOf('overhead'), cableCurl=session.keys.indexOf('cableCurl');
assert.equal(session.mates[overhead],cableCurl);
assert.equal(session.mates[cableCurl],overhead);
assert.match(dp.node('#focus').innerHTML,/Exercise 1 of 6[\s\S]*<h2 class="focus-title" id="focus-title">Goblet squat<\/h2>/);
dp.run("focusSession.index="+overhead+";renderFocus()");
assert.match(dp.node('#focus').innerHTML,/Superset A1 · then Cable biceps curl/);
dp.run("workoutSets['2026-12-09']={overhead:[{reps:12,kg:15}]};afterFocusSet('overhead',null)");
assert.equal(dp.run('focusSession.index'),cableCurl);
assert.equal(dp.run('restEnd>Date.now()'),false);
dp.run("workoutSets['2026-12-09'].cableCurl=[{reps:12,kg:15}];afterFocusSet('cableCurl',null)");
assert.equal(dp.run('focusSession.index'),overhead);
assert.equal(dp.run('restEnd>Date.now()'),true);
dp.run("stopRest();for(const key of focusSession.keys)workoutSets['2026-12-09'][key]=Array.from({length:3},()=>({reps:12,kg:10}));afterFocusSet('crunch','Weighted crunch: 12 × 10 kg')");
assert.match(dp.node('#focus').innerHTML,/Session complete[\s\S]*<h3>.*New bests<\/h3><ul class="best-list"><li>Weighted crunch: Weighted crunch: 12 × 10 kg<\/li>/);
dp.click({focusClose:''});
assert.equal(dp.run('focusSession'),null);
dp.run("stopRest();workoutSets={}");
// iPhone Health: shortcut text fills steps and resting heart rate, and exercise minutes count as active minutes.
const health=setup('#today');
assert.equal(health.run("JSON.stringify(parseHealth('Steps: 8,421\\nExercise: 32\\nResting HR: 61'))"),'{"steps":8421,"minutes":32,"restingHR":61}');
assert.equal(health.run("JSON.stringify(parseHealth('Steps: 10.204 Exercise: 45.6 Resting HR: 58.4'))"),'{"steps":10204,"minutes":46,"restingHR":58}');
assert.equal(health.run("JSON.stringify(parseHealth('2026-12-05 Steps: 7000'))"),'{"steps":7000,"minutes":null,"restingHR":null,"date":"2026-12-05"}');
health.run("checkins={};healthLog={}");
assert.equal(health.run("saveHealth('Steps: 8421\\nExercise: 32\\nResting HR: 61')"),true);
assert.deepEqual(JSON.parse(storage.get('ff-health')),{[health.run('today')]:{steps:8421,restingHR:61}});
assert.equal(health.run('checkins[today].minutes'),32);
assert.match(health.node('#main').innerHTML,/8,421 Steps[\s\S]*61 BPM/);
assert.match(health.node('#main').innerHTML,/data-today-sheet="watch"[\s\S]*8,421 steps · 61 bpm/);
assert.doesNotMatch(health.run("todaySheet('watch')"),/Bring in steps/);
// Yesterday's steps never pass as today's. The Apple Watch sheet shows them with their date.
health.run("healthLog={[dateKey(offset(dateFrom(today),-1))]:{steps:9100}};render()");
assert.doesNotMatch(health.node('#main').innerHTML,/9,100/);
assert.match(health.node('#main').innerHTML,/data-today-sheet="watch"[\s\S]*Not synced today/);
assert.match(health.run("todaySheet('watch')"),/<strong>Steps<\/strong><small>Not updated today · last 9,100 on Dec 8/);
// With no Health numbers yet, the Apple Watch sheet explains what it brings in and names each Health sample.
health.run("healthLog={};render()");
assert.match(health.node('#main').innerHTML,/data-today-sheet="watch"[\s\S]*Sync with iPhone Shortcut/);
const watchSheetHtml=health.run("todaySheet('watch')");
assert.match(watchSheetHtml,/Apple Watch<\/h2>[\s\S]*Bring in steps, exercise minutes, active energy, resting heart rate, HRV and sleep/);
// The shortcut guide names each Health sample, the #sync link and the Wake-Up alarm automation.
for(const text of ['Find Health Samples','Exercise Minutes','Active Energy','Resting Heart Rate','Heart Rate Variability','Sleep Analysis','#sync?steps=[Steps]&amp;ex=[Exercise]&amp;kcal=[Energy]&amp;rhr=[Resting HR]&amp;hrv=[HRV]&amp;sleep=[Sleep]','Open URLs','When my Wake-Up alarm is stopped'])
 assert.ok(watchSheetHtml.includes(text),text);
assert.equal(health.run("saveHealth('hello')"),false);
for(const [value,valid] of [['{"2026-12-07":{"steps":8000,"restingHR":60}}',true],['{"2026-12-07":{"steps":-1}}',false],['{"2026-12-07":{"restingHR":300}}',false],['{"2026-12-07":{"mood":3}}',false],
 ['{"2026-12-07":{"hrv":45,"activeKcal":520}}',true],['{"2026-12-07":{"hrv":0}}',false],['{"2026-12-07":{"hrv":45.5}}',false],['{"2026-12-07":{"activeKcal":20000}}',false]])
 assert.equal(health.run("parseRecord('ff-health',"+JSON.stringify(value)+")!==undefined"),valid,value);
storage.delete('ff-health');storage.delete('ff-checkin');
// Apple Watch #sync: any subset of fields, units and thousands separators, sleep in hours, minutes or seconds.
const sync=setup('#today');
assert.equal(sync.run("JSON.stringify(parseSync('sync?steps=9%2C412&ex=34&kcal=520.6&rhr=58%20bpm&hrv=46&sleep=7.45'))"),'{"steps":9412,"restingHR":58,"hrv":46,"activeKcal":521,"minutes":34,"sleep":7.5}');
assert.equal(sync.run("JSON.stringify(parseSync('#sync?sleep=450%20min'))"),'{"sleep":7.5}');
assert.equal(sync.run("JSON.stringify(parseSync('sync?sleep=27000'))"),'{"sleep":7.5}');
assert.equal(sync.run("JSON.stringify(parseSync('sync?sleep=7h&steps=abc&rhr=10&hrv=400&ex=2000'))"),'{"sleep":7}');
assert.equal(sync.run("JSON.stringify(parseSync('sync?sleep=0&date=2026-12-08'))"),'{"date":"2026-12-08"}');
assert.equal(sync.run("JSON.stringify(parseSync('sync?steps=8000&date=2026-02-30'))"),'{"steps":8000}');
// Opening the link saves to today, swaps the hash for #today and confirms with a toast.
storage.delete('ff-health');storage.delete('ff-checkin');
const opened=setup('#sync?steps=9412&ex=34&kcal=520&rhr=58&hrv=46&sleep=7.4');
assert.equal(opened.run('location.hash'),'today');
assert.equal(opened.run('route()'),'today');
assert.deepEqual(JSON.parse(storage.get('ff-health')),{'2026-12-09':{steps:9412,restingHR:58,hrv:46,activeKcal:520}});
assert.deepEqual(JSON.parse(storage.get('ff-checkin')),{'2026-12-09':{minutes:34,sleep:7.4}});
assert.equal(opened.node('#toast').textContent,'Synced from Apple Watch: 9,412 steps · 34 exercise minutes · 520 active kcal · resting 58 bpm · HRV 46 ms · 7.4 h sleep.');
assert.match(opened.node('#main').innerHTML,/data-today-view="sleep" aria-pressed="false"[\s\S]*Great/);
opened.click({todayView:'sleep'});
assert.match(opened.node('#main').innerHTML,/hp-sleep[\s\S]*7\.4 h/);
opened.click({todayView:'overview'});
// A morning run with lower running totals keeps the higher same-day numbers; pasted text replaces them.
opened.run("location.hash='#sync?steps=300&ex=2&kcal=40';handleSync()");
assert.deepEqual(JSON.parse(storage.get('ff-health'))['2026-12-09'],{steps:9412,restingHR:58,hrv:46,activeKcal:520});
assert.equal(JSON.parse(storage.get('ff-checkin'))['2026-12-09'].minutes,34);
opened.run("location.hash='#sync?foo=1';handleSync()");
assert.equal(opened.node('#toast').textContent,'Nothing to sync. Check the link in your Shortcut.');
assert.equal(opened.run("saveHealth('https://example.test/pulse-and-plates/#sync?steps=10000&amp;sleep=8')"),true);
assert.equal(JSON.parse(storage.get('ff-health'))['2026-12-09'].steps,10000);
assert.equal(opened.run("JSON.stringify(parseHealth('Steps: 8421\\nHRV: 41 ms\\nSleep: 6.5 h\\nActive energy: 512'))"),'{"steps":8421,"minutes":null,"restingHR":null,"hrv":41,"activeKcal":512,"sleep":6.5}');
// Readiness: sleep, resting heart rate and HRV against a 14-day baseline, and blood pressure.
opened.run("healthLog={};checkins={};for(let i=1;i<=7;i++)healthLog[dateKey(offset(dateFrom(today),-i))]={restingHR:58,hrv:50}");
assert.equal(opened.run('readiness()'),null);
opened.run("checkins[today]={sleep:7.6};healthLog[today]={restingHR:57,hrv:52}");
assert.equal(opened.run('readiness().level'),'push');
opened.run("checkins[today]={sleep:6.4};healthLog[today]={restingHR:66,hrv:50}");
assert.equal(opened.run('readiness().level'),'steady');
assert.match(opened.run('readinessLine()'),/data-readiness="steady" data-today-view="readiness"/);
assert.match(opened.run("readiness().reasons.join()"),/Resting HR 66 \(\+8\)/);
assert.match(opened.run('readinessPage()'),/Resting heart rate<\/span><span class="ui-row-sub status-bad">Lowered your score/);
opened.run("checkins[today]={sleep:5.5};healthLog[today]={restingHR:66,hrv:38}");
assert.equal(opened.run('readiness().level'),'recover');
assert.match(opened.run("readiness().reasons.join()"),/HRV 38 ms \(−24%\)/);
opened.run("checkins[today]={sleep:8,systolic:165,diastolic:95};healthLog[today]={}");
assert.equal(opened.run('readiness().level'),'recover');
assert.match(opened.run('readiness().text'),/above the lifting limit: skip lifting/);
opened.run("render()");
// Above the lifting limit, the overview warns and the Readiness and Heart pages both say to skip lifting.
assert.match(opened.node('#main').innerHTML,/HIGH BLOOD PRESSURE NOTICE[\s\S]*Skip lifting today/);
assert.match(opened.run('readinessPage()'),/gauge-recover[\s\S]*above the lifting limit: skip lifting/);
opened.click({todayView:'heart'});
assert.match(opened.node('#main').innerHTML,/Blood Pressure Is High[\s\S]*Skip lifting today and contact your clinician/);
opened.run("checkins[today]={systolic:185,diastolic:95};render()");
assert.match(opened.node('#main').innerHTML,/Severe Blood Pressure Reading[\s\S]*Skip exercise today\.[\s\S]*Call emergency services now/);
opened.run("checkins[today]={sleep:8,systolic:165,diastolic:95}");
opened.click({todayView:'overview'});
opened.run("location.hash='#gym';render()");
assert.match(opened.node('#main').innerHTML,/data-readiness="recover"/);
storage.delete('ff-health');storage.delete('ff-checkin');
// Sleep check-in: a number of hours from 0 to 24, shown in the check-in summary.
for(const [value,valid] of [['{"2026-12-07":{"sleep":7.5}}',true],['{"2026-12-07":{"sleep":25}}',false],['{"2026-12-07":{"sleep":-1}}',false]])
 assert.equal(opened.run("parseRecord('ff-checkin',"+JSON.stringify(value)+")!==undefined"),valid,value);
assert.equal(opened.run("checkins={[today]:{weight:75,sleep:6.8}};checkinSummary(today)"),'75.0 kg · 6.8 h sleep');
opened.run("location.hash='#today';checkins={};render()");
assert.match(opened.run("todaySheet('checkin')"),/<input name="sleep" type="number" inputmode="decimal" min="0" max="24" step="0\.1" value="">/);
opened.click({todayView:'sleep'});
assert.match(opened.node('#main').innerHTML,/No Sleep Logged Yet[\s\S]*Log last night’s sleep/);
// Today: three rings, the week strip, the weekly check-in and a backup reminder when records exist without a recent backup.
const rings=setup('#today');
rings.run("checkins={};log={};calorieLog={};workoutSets={};backupAt=null;savedRings=programStart;programStart=null;render()");
assert.equal((rings.node('#main').innerHTML.match(/class="ring-track ring-/g)||[]).length,3);
assert.match(rings.node('#main').innerHTML,/class="cal" data-cal="today"/);
assert.match(rings.node('#main').innerHTML,/cal-day-pill[^"]* is-today"[^>]*aria-pressed="true" aria-current="date"><small aria-hidden="true">W<\/small><span class="visually-hidden">Wednesday, December <\/span><strong>9<\/strong>/);
// Today: every meal not yet ticked has a change button for today's menu week and day.
assert.equal((rings.node('#main').innerHTML.match(/class="icon-button task-change" data-swap-(meal="[13]"|breakfast) data-w="\d" data-d="\d" aria-label="Choose a different (breakfast|lunch|dinner)"/g)||[]).length,3);
// The Health list comes after Today's plan.
assert.ok(rings.node('#main').innerHTML.indexOf('data-today-sheet="checkin"')>rings.node('#main').innerHTML.indexOf('class="task-list"'));
assert.match(rings.node('#main').innerHTML,/data-today-sheet="weekly"[\s\S]*Last week[\s\S]*\d+ of \d+ workouts · \d+ min/);
// Last week's review leaves out days before the program and hides when the program starts this week.
rings.run("programStart=dateKey(offset(mondayOf(dateFrom(today)),-3));render()");
const wkSheet1=rings.run("todaySheet('weekly')");
assert.match(wkSheet1,/Workouts<\/dt><dd>0 of 1</);
assert.match(wkSheet1,/Meals done<\/dt><dd>0 of 9</);
assert.match(wkSheet1,/Aim for every lifting day this week\./);
// Walking advice: within 10 minutes of 150 counts as met; otherwise the gap is rounded up to 5 minutes.
rings.run("var savedMinutes=weekMinutes;weekMinutes=()=>149;log={[programStart]:{[workoutSlot]:'done'}};render()");
assert.match(rings.run("todaySheet('weekly')"),/Strong week\. Keep the same plan\./);
rings.run("weekMinutes=()=>97;render()");
assert.match(rings.run("todaySheet('weekly')"),/Add about 55 minutes of brisk walking this week\./);
rings.run("weekMinutes=savedMinutes;log={};render()");
// Charts: every axis label sits inside the chart, and target lines are labelled on the axis, away from the latest reading.
const minutesSvg=rings.run("minutesChart([['2026-11-02',40],['2026-11-09',120],['2026-11-16',210],['2026-11-23',90],['2026-11-30',160],['2026-12-07',30]])");
assert.ok([...minutesSvg.matchAll(/<text[^>]* y="(-?[\d.]+)"/g)].every(([,y])=>Number(y)>=8),'An axis label sits above the chart');
assert.match(minutesSvg,/>300<\/text>/);
const bpSvg=rings.run("lineChart('Blood pressure','mm Hg',[{name:'Top',cls:'a',points:[[today,138]]},{name:'Bottom',cls:'b',points:[[today,84]]}],[[130,'130'],[80,'80']],0,'',28)");
assert.equal((bpSvg.match(/class="guide-label" x="28"/g)||[]).length,2);
assert.equal((bpSvg.match(/>80<\/text>/g)||[]).length,1);
// Two latest values close together get labels at least 14 units apart.
const closeSvg=rings.run("lineChart('Weight','kg',[{name:'Weigh-in',cls:'a',points:[[dateKey(offset(dateFrom(today),-3)),75.4],[today,74.8]]},{name:'7-day average',cls:'trend',points:[[dateKey(offset(dateFrom(today),-3)),75.2],[today,75]]}],[],1,'',28)");
const endYs=[...closeSvg.matchAll(/class="end-label" x="[\d.]+" y="(-?[\d.]+)"/g)].map(([,y])=>Number(y));
assert.equal(endYs.length,2);
assert.ok(Math.abs(endYs[0]-endYs[1])>=13.9,'Latest-value labels overlap');
// Calorie bars turn red only when a day is more than 10% over target.
rings.run("var savedCalories=calorieLog,savedTarget=calorieTarget;calorieTarget=()=>({target:2100,source:'trend'});calorieLog={[dateKey(offset(dateFrom(today),-1))]:{intake:3200},[dateKey(offset(dateFrom(today),-2))]:{intake:1900}}");
const calorieSvg=rings.run('calorieBars()');
rings.run("calorieLog=savedCalories;calorieTarget=savedTarget");
assert.equal((calorieSvg.match(/class="bar key-cal over"/g)||[]).length,1);
assert.match(calorieSvg,/key-over"><\/i>Over/);
assert.equal((calorieSvg.match(/class="bar key-cal/g)||[]).length,2);
rings.run("programStart=today;render()");
assert.doesNotMatch(rings.node('#main').innerHTML,/weekly-title/);
rings.run("programStart=savedRings;render()");
assert.doesNotMatch(rings.node('#main').innerHTML,/data-backup-reminder/);
rings.run("log={[today]:{scheduleVersion:2,0:'done'}};render()");
assert.equal((rings.node('#main').innerHTML.match(/task-change/g)||[]).length,2);
assert.doesNotMatch(rings.node('#main').innerHTML,/Choose a different breakfast/);
// A few days of records don't need a backup nudge yet; a week of them does.
assert.doesNotMatch(rings.node('#main').innerHTML,/data-backup-reminder/);
rings.run("log={[dateKey(offset(dateFrom(today),-7))]:{scheduleVersion:2,0:'done'},[today]:{scheduleVersion:2,0:'done'}};render()");
assert.match(rings.node('#main').innerHTML,/data-backup-reminder[\s\S]*No backup saved yet/);
// The backup nudge sits at the end of Today, after the daily check-in row.
assert.ok(rings.node('#main').innerHTML.indexOf('data-backup-reminder')>rings.node('#main').innerHTML.indexOf('data-today-sheet="checkin"'));
assert.match(rings.node('#main').innerHTML,/class="ring-fill ring-calories"/);
rings.run("backupAt=dateKey(offset(dateFrom(today),-3));render()");
assert.doesNotMatch(rings.node('#main').innerHTML,/data-backup-reminder/);
assert.equal(rings.run("parseRecord('ff-backup-at','\"2026-13-01\"')"),undefined);
assert.match(rings.run('heatmap()'),/12-week consistency/);
assert.equal((rings.run('heatmap()').match(/<div class="heatmap" [^>]*>(.*?)<\/div>/)[1].match(/<i class="(l\d|future)"/g)||[]).length,84);

const scope='https://example.test/pulse-and-plates/';
const worker=vm.createContext({self:{registration:{scope},addEventListener(){}},URL});
vm.runInContext(fs.readFileSync(path.join(docs,'sw.js'),'utf8'),worker);
const cached=vm.runInContext('Array.from(assets)',worker);
// Every exercise poster and all 43 meal photos + thumbnails exist and are cached for offline use.
const images=JSON.parse(app.run("JSON.stringify(Object.keys(lifts).map(key=>'assets/figures/'+key+'.webp').concat(Object.keys(mealPhotos).map(id=>'assets/meals/'+(mealPhotos[id].file||id)+'.webp')))"));
assert.equal(images.length,app.run('Object.keys(lifts).length')+43);
assert.equal(app.run("Object.keys(recipes).every(id=>mealPhotos[id]&&mealPhotos[id].alt&&mealPhotos[id].width===800&&mealPhotos[id].height===800)"),true);
assert.equal(app.run("Object.keys(mealPhotos).every(id=>Boolean(recipes[id]))"),true);
assert.equal(app.run("photoCredit('palak')"),'');
assert.equal(app.run("photoCredit('milktopup')"),'');
assert.match(app.run("mealArt('crispy')"),/^<img class="meal-photo" src="assets\/meals\/acharitofu\.webp" width="800" height="800" alt="[^"]+" decoding="async">$/);
assert.match(app.run("mealArt('crispy','thumb')"),/^<img class="meal-photo" src="assets\/meals\/thumbs\/acharitofu\.webp" width="192" height="192" alt="[^"]+" decoding="async">$/);
assert.match(app.run("mealArt('milktopup')"),/^<img class="meal-photo" src="assets\/meals\/milknuts\.webp" width="800" height="800" alt="[^"]+" decoding="async">$/);
assert.match(app.run("mealArt('milktopup','thumb')"),/^<img class="meal-photo" src="assets\/meals\/thumbs\/milknuts\.webp" width="192" height="192" alt="[^"]+" decoding="async">$/);
assert.equal(app.run("Object.keys(recipes).every(id=>!/class=\"meal-art\"/.test(mealArt(id)+mealArt(id,'thumb')))"),true);
// Each meal photo also has a small square thumbnail for lists, cached too and loaded without lazy loading.
for(const file of JSON.parse(app.run("JSON.stringify(Object.keys(mealPhotos).map(id=>mealPhotos[id].file||id))")))images.push('assets/meals/thumbs/'+file+'.webp');
for(const file of images){
 assert.ok(fs.existsSync(path.join(docs,file)),file);
 assert.ok(cached.includes(scope+file),'Offline asset '+file);
}
assert.match(app.run("mealArt('palak','thumb')"),/^<img class="meal-photo" src="assets\/meals\/thumbs\/palak\.webp" width="192" height="192" alt="[^"]+" decoding="async">$/);
assert.doesNotMatch(app.run("mealArt('palak','thumb')+mealArt('palak')"),/loading=/);
assert.match(app.run("mealArt('palak')"),/src="assets\/meals\/palak\.webp" width="800" height="800"/);
for(const id of ['khaman','bhurji','khichdikadhi','magpaneer','dalpaneer','tametapaneer']){
 assert.match(app.run("mealArt('"+id+"','thumb')"),new RegExp('^<img class="meal-photo" src="assets/meals/thumbs/'+id+'\\.webp" width="192" height="192" alt="[^"]+" decoding="async">$'));
 assert.match(app.run("mealArt('"+id+"')"),new RegExp('^<img class="meal-photo" src="assets/meals/'+id+'\\.webp" width="800" height="800" alt="[^"]+" decoding="async">$'));
}
for(const file of fs.readdirSync(path.join(docs,'assets/meals/thumbs')))assert.ok(fs.existsSync(path.join(docs,'assets/meals',file)),'Thumbnail without a photo: '+file);
const version=vm.runInContext('version',worker);
const html=fs.readFileSync(path.join(docs,'index.html'),'utf8');
const queries=[...html.matchAll(/\?v=(\w+)/g)].map(match=>match[1]);
assert.equal(queries.length,6);
assert.ok(queries.every(query=>query===version),'index.html ?v= must match the service worker version');
assert.doesNotMatch(html,/athlete3d\.js/,'index.html must not eagerly load athlete3d.js');
for(const file of ['data','training','figure','athlete3d','coach','app'])assert.ok(cached.includes(scope+file+'.js?v='+version));
assert.ok(cached.includes(scope+'assets/athlete.glb'));
assert.ok(cached.includes(scope+'styles.css?v='+version));

// Appearance: Dark OLED by default. Light and System persist, apply before render and travel in backups.
const look=setup('#settings');
assert.equal(look.run('theme'),'dark');
assert.equal(look.run('document.documentElement.dataset.theme'),'dark');
assert.match(look.run("settingsSheet('display')"),/<div class="segmented theme-picker" role="radiogroup" aria-label="Appearance"><button type="button" role="radio" data-theme-choice="dark" aria-checked="true">Dark OLED<\/button><button type="button" role="radio" data-theme-choice="light" aria-checked="false">Light<\/button><button type="button" role="radio" data-theme-choice="system" aria-checked="false">System<\/button>/);
look.click({themeChoice:'light'});
assert.equal(storage.get('ff-theme'),'"light"');
assert.equal(look.run('document.documentElement.dataset.theme'),'light');
assert.equal(look.node('meta[name=theme-color]').content,'#f2f2f7');
assert.match(look.run("settingsSheet('display')"),/data-theme-choice="light" aria-checked="true"/);
assert.equal(setup('#today').run('document.documentElement.dataset.theme'),'light');
assert.equal(JSON.parse(look.run('JSON.stringify(backupData())')).data['ff-theme'],'"light"');
look.click({themeChoice:'system'});
assert.equal(storage.get('ff-theme'),'"system"');
assert.equal(look.run('document.documentElement.dataset.theme'),'dark');
look.click({themeChoice:'dark'});
assert.equal(look.node('meta[name=theme-color]').content,'#000000');
for(const [value,valid] of [['"dark"',true],['"light"',true],['"system"',true],['"sepia"',false],['1',false]])
 assert.equal(look.run("parseRecord('ff-theme',"+JSON.stringify(value)+")!==undefined"),valid,value);
storage.delete('ff-theme');
// Assisted pull-ups: the lift card footer names Machine, Band or Slow lowering, following the picker.
const pull=setup('#gym');
pull.run("programStart='2026-12-07';pullUpLog={};workoutSets={};gymMonday=dateFrom('2026-12-07');gymDay=4;render()");
assert.match(pull.run("liftDetailSheet('pullUp','2026-12-11')"),/data-lift-foot>Machine · Rest 90–120 sec<\/span>/);
pull.click({pullupType:'band',workoutDate:'2026-12-11'});
assert.match(pull.run("liftDetailSheet('pullUp','2026-12-11')"),/data-lift-foot>Band · Rest 90–120 sec<\/span>/);
pull.click({pullupType:'negative',workoutDate:'2026-12-11'});
assert.match(pull.run("liftDetailSheet('pullUp','2026-12-11')"),/data-lift-foot>Slow lowering · Rest 90–120 sec<\/span>/);
assert.match(pull.run("liftDetailSheet('row','2026-12-11')"),/data-lift-foot>Dumbbells · Rest/);
storage.delete('ff-pullup-type');
// Effort on the final set steers progression: easy at the top goes up after one session, max holds, and two max
// sessions without more reps drop about 10%.
const ef=setup('#gym');
ef.run("equipment={};effortLog={};workoutSets={'2026-12-05':{press:[{reps:12,kg:16},{reps:12,kg:16},{reps:12,kg:16}]}}");
assert.equal(ef.run("liftAdvice('press','2026-12-09').reason"),'repeat');
ef.run("effortLog={'2026-12-05':{press:'easy'}}");
assert.equal(ef.run("JSON.stringify((({kg,reason})=>[kg,reason])(liftAdvice('press','2026-12-09')))"),'[18,"up"]');
assert.match(ef.run("liftAdvice('press','2026-12-09').text"),/your last set felt easy\. Make the smallest load increase to 18 kg/);
ef.run("workoutSets['2026-12-02']={press:[{reps:12,kg:16},{reps:12,kg:16},{reps:12,kg:16}]};effortLog={'2026-12-05':{press:'max'}}");
assert.equal(ef.run("JSON.stringify((({kg,reason})=>[kg,reason])(liftAdvice('press','2026-12-09')))"),'[16,"hold"]');
assert.match(ef.run("liftAdvice('press','2026-12-09').text"),/felt like a max effort\. Keep 16 kg until it feels solid/);
ef.run("effortLog={'2026-12-05':{press:'solid'}}");
assert.equal(ef.run("liftAdvice('press','2026-12-09').reason"),'up');
ef.run("workoutSets={'2026-12-02':{press:[{reps:10,kg:16},{reps:9,kg:16},{reps:8,kg:16}]},'2026-12-05':{press:[{reps:10,kg:16},{reps:9,kg:16},{reps:7,kg:16}]}};effortLog={'2026-12-02':{press:'max'},'2026-12-05':{press:'max'}}");
assert.equal(ef.run("JSON.stringify((({kg,reason})=>[kg,reason])(liftAdvice('press','2026-12-09')))"),'[14,"down"]');
ef.run("effortLog={'2026-12-05':{press:'max'}}");
assert.equal(ef.run("JSON.stringify((({kg,reason})=>[kg,reason])(liftAdvice('press','2026-12-09')))"),'[16,"hold"]');
for(const [value,valid] of [['{"2026-12-05":{"press":"easy"}}',true],['{"2026-12-05":{"press":"hard"}}',false],['{"2026-12-05":{"lunge":"max"}}',false],['{"2026-13-05":{"press":"max"}}',false]])
 assert.equal(ef.run("parseRecord('ff-effort',"+JSON.stringify(value)+")!==undefined"),valid,value);
// Focus Mode: the Watch nudge shows until the first save; the effort chips appear on a lift's final set and save with it.
ef.run("programStart='2026-12-07';workoutSets={};effortLog={};expressLog={};reschedule={}");
ef.click({focusStart:'2026-12-09'});
assert.match(ef.node('#focus').innerHTML,/data-watch-nudge>.*Start <strong>Traditional Strength Training<\/strong> on your Apple Watch for live HR &amp; rings\./);
assert.doesNotMatch(ef.node('#focus').innerHTML,/data-effort-pick/);
ef.run("workoutSets['2026-12-09']={squat:[{reps:10,kg:16}]};renderFocus()");
assert.match(ef.node('#focus').innerHTML,/<legend>Last set: how hard was it\?<\/legend>[\s\S]*data-effort="easy" aria-pressed="false"><strong>Easy<\/strong><small>3\+ reps left<\/small>/);
ef.click({effort:'solid'});
assert.equal(ef.run('focusSession.effort'),'solid');
ef.listeners.submit({target:{dataset:{setLift:'squat',workoutDate:'2026-12-09',focusForm:''},values:{reps:'10',load:'16'},closest:()=>null},preventDefault(){}});
assert.equal(storage.get('ff-effort'),'{"2026-12-09":{"squat":"solid"}}');
assert.equal(ef.run('focusSession.effort'),null);
assert.doesNotMatch(ef.node('#focus').innerHTML,/data-watch-nudge/);
// The rest bar sits outside the scrolling body, above Previous and Next, so it is never scrolled out of view.
assert.match(ef.node('#focus').innerHTML,/<\/div><div class="focus-rest" data-focus-rest><svg[\s\S]*<\/div><footer class="focus-foot">/);
ef.click({focusClose:''});
ef.run("stopRest();workoutSets={};effortLog={}");
storage.delete('ff-effort');storage.delete('ff-workout-sets');
// Express (25 min): four lifts at two sets, the first push and pull paired; logged lifts stay.
const ex=setup('#gym');
ex.run("programStart='2026-11-23';workoutSets={};expressLog={};reschedule={};gymMonday=dateFrom('2026-12-14');gymDay=0;render()");
assert.equal(ex.run("sessionPlan('2026-12-14').keys.length"),8);
ex.click({expressToggle:'2026-12-14'});
assert.equal(storage.get('ff-express'),'{"2026-12-14":true}');
assert.deepEqual(JSON.parse(ex.run("JSON.stringify((({keys,sets,mates})=>({keys,sets,mates}))(sessionPlan('2026-12-14')))")),{keys:['press','row','curl','pushdown'],sets:[2,2,2,2],mates:[1,0,3,2]});
assert.match(ex.node('#main').innerHTML,/About 25 min[\s\S]*4 exercises/);
assert.match(ex.run("gymOptionsSheet('2026-12-14')"),/data-express-toggle="2026-12-14" aria-labelledby="express-label" aria-checked="true"/);
assert.deepEqual(JSON.parse(ex.run("JSON.stringify(expressPick(decemberTraining[4].lifts,decemberTraining[4].lifts,'2026-12-11'))")),[0,1,4,5]);
assert.deepEqual(JSON.parse(ex.run("JSON.stringify(expressPick(decemberTraining[2].lifts,decemberTraining[2].lifts,'2026-12-09'))")),[0,1,2,3]);
ex.run("workoutSets={'2026-12-14':{fly:[{reps:12,kg:8}]}}");
assert.ok(ex.run("sessionPlan('2026-12-14').keys.includes('fly')"));
ex.run("workoutSets={}");
ex.click({expressToggle:'2026-12-14'});
assert.equal(storage.get('ff-express'),'{}');
assert.equal(ex.run("parseRecord('ff-express','{\"2026-12-14\":false}')"),undefined);
// Missed lifting day: Shift week moves it to today and slides the rest of the week; Travel swaps in body weight.
ex.run("today='2026-12-09';log={};workoutSets={};reschedule={};gymMonday=dateFrom('2026-12-07');gymDay=2;render()");
assert.equal(ex.run('missedDay()'),'2026-12-07');
assert.match(ex.node('#main').innerHTML,/<h2 id="missed-title">Missed Upper A\?<\/h2>[\s\S]*data-shift-week="2026-12-07">Shift week<\/button><button type="button" class="button" data-travel-today="2026-12-07">Travel bodyweight<\/button>/);
ex.click({shiftWeek:'2026-12-07'});
assert.deepEqual(JSON.parse(storage.get('ff-reschedule')),{'2026-12-07':'moved','2026-12-09':0,'2026-12-10':1,'2026-12-11':2,'2026-12-12':3,'2026-12-13':4});
assert.equal(ex.run("workoutForDate(dateFrom('2026-12-09')).name"),'Upper A · Chest & arms focus');
assert.equal(ex.run("workoutForDate(dateFrom('2026-12-13')).name"),'Upper B · Back & shoulders focus');
assert.equal(ex.run("workoutForDate(dateFrom('2026-12-07')).label"),'Moved');
assert.equal(ex.run('missedDay()'),null);
assert.match(ex.node('#main').innerHTML,/This week is shifted\. <button type="button" class="link-button" data-undo-shift>Undo<\/button>/);
ex.click({undoShift:''});
assert.equal(storage.get('ff-reschedule'),'{}');
ex.click({travelToday:'2026-12-07'});
assert.deepEqual(JSON.parse(storage.get('ff-reschedule')),{'2026-12-07':'moved','2026-12-09':'travel'});
assert.deepEqual(JSON.parse(ex.run("JSON.stringify(sessionPlan('2026-12-09').keys)")),['pushUp','splitSquat','gluteBridge','plank','birdDog','legRaise']);
assert.match(ex.node('#main').innerHTML,/<h2 class="hp-title" id="workout-title">Travel · Body-weight circuit<\/h2>/);
ex.click({travelToggle:'2026-12-09'});
assert.deepEqual(JSON.parse(storage.get('ff-reschedule')),{'2026-12-07':'moved'});
for(const [value,valid] of [['{"2026-12-07":"moved"}',true],['{"2026-12-07":3}',true],['{"2026-12-07":7}',false],['{"2026-12-07":"skip"}',false]])
 assert.equal(ex.run("parseRecord('ff-reschedule',"+JSON.stringify(value)+")!==undefined"),valid,value);
ex.run("reschedule={}");storage.delete('ff-reschedule');storage.delete('ff-express');
// Sets per muscle this week: logged sets count for the main muscle and half for helpers, and swaps move the bars.
ex.run("expressLog={};reschedule={};liftSwaps={};workoutSets={'2026-12-07':{press:[{reps:10,kg:16},{reps:10,kg:16}],curl:[{reps:12,kg:8}]}}");
const muscles=JSON.parse(ex.run('JSON.stringify(muscleSets(dateFrom("2026-12-07")))'));
assert.deepEqual(muscles.done,{Chest:2,Back:0,Legs:0,Shoulders:1,Biceps:1,Triceps:1,Core:0});
assert.equal(muscles.planned.Chest,10);
ex.run("liftSwaps={'2026-12-07':{fly:'pecDeck'}}");
assert.equal(JSON.parse(ex.run('JSON.stringify(muscleSets(dateFrom("2026-12-07")))')).planned.Chest,10);
ex.run("location.hash='#progress';render()");
assert.match(ex.run("progressDetailSheet('muscle')"),/<h2 id="muscle-title">Sets per muscle<\/h2>[\s\S]*data-muscle="Chest">2<small> of /);
ex.run("workoutSets={};liftSwaps={}");
// Quick add on Meals: presets and a custom entry land in today's extras and in Plan vs target.
storage.delete('ff-extras');
const qa=setup('#plan');
assert.match(qa.run('planOptionsSheet()'),/data-quick-add>\+ Quick add/);
qa.click({quickAdd:''});
assert.match(qa.node('#sheet-content').innerHTML,/data-quick-preset="shake"><span><strong>Protein shake<\/strong><small>1 scoop whey in water · 120 kcal · 24 g protein/);
qa.click({quickPreset:'shake'});
qa.click({quickPreset:'restaurant'});
qa.listeners.submit({target:{dataset:{extraForm:'2026-12-09',quickForm:''},values:{name:'',kcal:'150',protein:'12.5'}},preventDefault(){}});
assert.deepEqual(JSON.parse(storage.get('ff-extras')),{'2026-12-09':[{name:'Protein shake',kcal:120,protein:24},{name:'Restaurant meal',kcal:900,protein:30},{name:'Quick add',kcal:150,protein:12.5}]});
assert.equal(qa.run('JSON.stringify(extraSums(today))'),'[1170,66.5]');
assert.equal(qa.node('#toast').textContent,'Added Quick add: 150 kcal · 12.5 g protein to today.');
qa.run("week=weekOf(dateFrom(today));day=dayOf(dateFrom(today));render()");
const planned=qa.run('dayMenu(week,day).totals[0]');
assert.match(qa.run('planNutritionSheet()'),new RegExp('<strong data-energy>'+(planned+1170).toLocaleString('en-US')+'</strong>'));
assert.match(qa.run('planNutritionSheet()'),/Includes 1,170 kcal of extras today\./);
assert.equal(qa.run("(()=>{const withExtras=ringData()[0].value;const saved=extraLog;extraLog={};const without=ringData()[0].value;extraLog=saved;return withExtras-without})()"),1170);
storage.delete('ff-extras');
// Micronutrient watchlist: fibre, iron, B12, calcium and sodium from the day's meals, plus ticked supplements.
qa.run("extraLog={};supps={};render()");
assert.match(qa.run('planNutritionSheet()'),/<summary>Micronutrient watchlist<small>/);
const micro=JSON.parse(qa.run("JSON.stringify(microTotals(['moongchilla'],false))"));
assert.ok(micro.fiber>5&&micro.iron>3&&micro.calcium>300&&micro.b12>0.5&&micro.sodium>0,JSON.stringify(micro));
// A dairy-free meal on its own is low in B12; ticking a B12 supplement marks it covered.
qa.run("vegan=Object.values(recipes).find(r=>!r.items.some(([key])=>['paneer','dahi','milk'].includes(key))).id");
assert.match(qa.run("microCard({ids:[vegan],extras:[],trim:false})"),/<small>Low: [^<]*Vitamin B12[\s\S]*class="micro micro-low"><span class="micro-name">Vitamin B12/);
qa.click({supp:'b12'});
assert.equal(storage.get('ff-supps'),'{"b12":true}');
assert.match(qa.run("microCard({ids:[vegan],extras:[],trim:false})"),/class="micro micro-supp"><span class="micro-name">Vitamin B12<\/span>[\s\S]*?\+ supplement/);
assert.equal(qa.run("parseRecord('ff-supps','{\"zinc\":true}')"),undefined);
// Water: +250 and +500 ml a tap; creatine appears beside it once Supplements lists it.
qa.run("location.hash='#today';render()");
assert.match(qa.node('#main').innerHTML,/data-water>0 of 2\.5 L<\/p>/);
assert.doesNotMatch(qa.node('#main').innerHTML,/data-creatine/);
qa.click({waterAdd:'250'});qa.click({waterAdd:'500'});
assert.equal(storage.get('ff-water'),'{"2026-12-09":{"ml":750}}');
assert.match(qa.node('#main').innerHTML,/data-water>0\.75 of 2\.5 L<\/p>/);
qa.click({supp:'creatine'});
qa.run("location.hash='#today';render()");
qa.click({creatine:''});
assert.equal(storage.get('ff-water'),'{"2026-12-09":{"ml":750,"creatine":true}}');
assert.match(qa.node('#main').innerHTML,/data-creatine aria-pressed="true">Creatine ✓/);
for(const [value,valid] of [['{"2026-12-09":{"ml":750}}',true],['{"2026-12-09":{"ml":-5}}',false],['{"2026-12-09":{}}',false],['{"2026-12-09":{"creatine":false}}',false]])
 assert.equal(qa.run("parseRecord('ff-water',"+JSON.stringify(value)+")!==undefined"),valid,value);
storage.delete('ff-water');storage.delete('ff-supps');
// Batch prep: cook, prep and chop once for the days on the list, with the meals that use each item.
const bp=setup('#prep');
bp.run("week=0;prepDays=3;render()");
assert.match(bp.node('#main').innerHTML,/data-prep-view="batch" aria-pressed="false">Batch prep/);
bp.click({prepView:'batch'});
const batch=bp.node('#main').innerHTML;
assert.match(batch,/<h2 id="batch-title">Batch prep<\/h2>/);
assert.match(batch,/<summary>Cook once<small>[\s\S]*?<ul class="batch-list"><li><label><input type="checkbox" data-batch-item="quinoa"><span class="batch-text"><strong>Cook \d+ g dry quinoa → about [\d.]+ k?g cooked<\/strong><small>\d meals?: /);
assert.match(batch,/<summary>Prep protein<small>[\s\S]*Cube \d+ g paneer/);
assert.doesNotMatch(batch,/grocery-card/);

// Phase 1 + Phase 2 additions: water undo + custom goal, recipe filters + favorites, interactive batch prep, richer Ask Claude, and Settings app info.
const p2=setup('#today');
p2.click({waterAdd:'500'});
assert.equal(storage.get('ff-water'),'{"2026-12-09":{"ml":500}}');
assert.match(p2.node('#main').innerHTML,/data-water-add="-250"/);
p2.click({waterAdd:'-250'});
assert.equal(storage.get('ff-water'),'{"2026-12-09":{"ml":250}}');
p2.click({waterAdd:'-250'});
assert.equal(storage.get('ff-water'),'{}');
assert.equal(p2.run("parseRecord('ff-water-goal','3000')"),3000);
assert.equal(p2.run("parseRecord('ff-water-goal','500')"),undefined);
const rec=setup('#recipes');
rec.click({favRecipe:'khaman'});
assert.equal(storage.get('ff-favs'),'{"khaman":true}');
rec.click({recipeFilter:'fav'});
assert.equal((rec.node('#recipe-results').innerHTML.match(/data-recipe=/g)||[]).length,1);
assert.match(rec.node('#recipe-results').innerHTML,/data-recipe="khaman"/);
rec.click({recipeBrowse:'all-browse'});
assert.equal((rec.node('#recipe-results').innerHTML.match(/data-recipe=/g)||[]).length,43);
const st=setup('#settings');
assert.match(st.run("settingsSheet('about')"),/Offline cache<\/span><strong>v61<\/strong>/);

// v45: Expert nutrition review upgrades — Eno sodium, paneer B12, masoor/chana yields, flax+berries dahibowl, Calcium UL & 38g fibre / 2000mg Na watchlist.
{
 const v45=setup('#plan');
 assert.equal(v45.run('foods.eno[3]'),17050);
 assert.ok(v45.run('recipes.khaman.nutrition[2]')>=780);
 assert.equal(v45.run('micros.paneer[3]'),0.35);
 assert.equal(v45.run("aisleOf('berries')+'|'+aisleOf('flax')"),'Produce|Nuts and seeds');
 assert.equal(v45.run("microTargets.find(t=>t[0]==='fiber')[2]"),38);
 assert.equal(v45.run("microTargets.find(t=>t[0]==='sodium')[2]"),2000);
 // Calcium > 2,500 mg UL triggers high warning; every active lean menu day stays below 2,500 mg UL and includes fruit.
 assert.match(v45.run("microCard({ids:['palak','tikka','bhurji','crispy'],extras:[],trim:false})"),/Over 2,500 mg UL/);
 const maxCal=v45.run("applyPortions(true);Math.max(...menus.flatMap(m=>m.sets.map(s=>microTotals(s.concat(['dahibowl']),false).calcium)))");
 assert.ok(maxCal<=2500,'Peak calcium exceeded 2500 mg UL: '+maxCal);
 v45.click({supp:'omega3'});
 assert.equal(storage.get('ff-supps'),'{"omega3":true}');
 storage.delete('ff-supps');
}

// v44: iOS 27.3 0-10 Readiness score, 6-Petal Longevity Flower, Gym Strength Focus HUD & Liquid Glass mode.
{
 const v44=setup('#today');
 v44.run("today='2026-12-15';goToDate(today);checkins={'2026-12-15':{weight:72.5,systolic:118,diastolic:76,sleep:8.0},'2026-12-14':{weight:72.8,sleep:7.5}};healthLog={'2026-12-15':{steps:9800,restingHR:60}};log={'2026-12-15':{scheduleVersion:2,0:'done',1:'done',3:'done',4:'done'}};render(false)");
 const r=JSON.parse(v44.run('JSON.stringify(readiness("2026-12-15"))'));
 assert.ok(Number.isInteger(r.score)&&r.score>=8&&r.score<=10,JSON.stringify(r));
 assert.equal(r.label,'Go for it');
 assert.match(v44.node('#main').innerHTML,/data-today-view="readiness"[\s\S]*Go for it/);
 assert.ok(r.factors.length===3&&r.factors.every(f=>[-1,0,1].includes(f.effect)),JSON.stringify(r.factors));
 assert.match(v44.node('#main').innerHTML,/class="rail-grid"/);
 const lon=JSON.parse(v44.run('JSON.stringify(longevityData())'));
 assert.equal(lon.pillars.length,6);
 assert.ok(lon.overall>=70&&lon.overall<=100,JSON.stringify(lon));
 assert.match(v44.run('longevityCard()'),/Longevity · 28-Day Vitality[\s\S]*lon-flower[\s\S]*data-longevity-pillar/);
 // Liquid Glass mode toggle
 assert.equal(v44.run("parseRecord('ff-glass','\"clear\"')"),'clear');
 assert.equal(v44.run("parseRecord('ff-glass','\"opaque\"')"),undefined);
 v44.run("location.hash='#settings';render(false)");
 v44.click({glassChoice:'clear'});
 assert.equal(storage.get('ff-glass'),'"clear"');
 assert.equal(v44.run('document.documentElement.dataset.glass'),'clear');
 v44.click({glassChoice:'balanced'});
 // Focus Mode Gym Strength HUD + Queue sheet (Monday 2026-12-14 is a lifting day)
 v44.run("openFocus('2026-12-14')");
 assert.match(v44.node('#focus').innerHTML,/gs-hud[\s\S]*gs-hero[\s\S]*gs-scrubber[\s\S]*stepper gs-pill[\s\S]*gs-stopwatch/);
 assert.match(v44.run('focusQueueSheet()'),/Workout queue &amp; options[\s\S]*data-focus-jump="0"/);
 v44.run("closeFocus();checkins={};healthLog={};log={}");
 storage.delete('ff-glass');
}
assert.doesNotMatch(st.node('#main').innerHTML,/Wikimedia Commons/);
// v43: Clinical priority (BP in Vitals + Hero recovery), Domain Detail sheets, View Transitions & minimalist tabs.
{
 const v43=setup('#today');
 v43.run("today='2026-12-15';checkins={'2026-12-15':{weight:72.5,systolic:144,diastolic:92,sleep:5.2}};healthLog={'2026-12-15':{steps:9500,restingHR:62}};render(false)");
 const html=v43.node('#main').innerHTML;
 assert.match(html,/Take It Easy/);
 assert.match(v43.run("goToDate(today);render(false);document.querySelector('#main').innerHTML"),/2 Outliers/);
 for(const [view,rx] of [['sleep',/A Short Night/],['heart',/Blood Pressure Is High/],['vitals',/2 Vitals Are Outside the Range/]]){
  v43.click({todayView:view});
  assert.match(v43.node('#main').innerHTML,rx,view);
 }
 v43.run("dismissedAlert='';checkins={};healthLog={}");
}
// v42: Apple Health iOS 26.4 Liquid Glass pills, clinical yellow alert card, 3-zone Fitness/Heart/Sleep/Vitals cards & Vitals typical band.
{
 const ah=setup('#today');
 ah.run("today='2026-12-15';goToDate(today);checkins={'2026-12-15':{weight:72.5,systolic:146,diastolic:94,sleep:5.2,minutes:35}};healthLog={'2026-12-15':{steps:9200,restingHR:62}};render(false)");
 const h=ah.node('#main').innerHTML;
 assert.match(h,/class="ah-pill-rail"/);
 assert.match(h,/HIGH BLOOD PRESSURE NOTICE/);
 assert.match(h,/data-today-view="heart"[\s\S]*ah-heart-art/);
 ah.click({todayView:'sleep'});
 assert.match(ah.node('#main').innerHTML,/ah-sleep-ring[\s\S]*ah-sleep-bars/);
 ah.click({todayView:'vitals'});
 assert.match(ah.node('#main').innerHTML,/ah-vitals-band[\s\S]*ah-v-typical/);
 ah.click({todayView:'overview'});
 assert.match(h,/ah-disclaimer/);
 ah.click({dismissAlert:'bp:2026-12-15'});
 assert.doesNotMatch(ah.node('#main').innerHTML,/HIGH BLOOD PRESSURE NOTICE/);
 ah.run("dismissedAlert='';checkins={};healthLog={}");
}
// v41: 2–3 day bulk cooking prep (any start day, scaled dish cards, time saved, 1-tap bulk repeat, bulk grocery window).
{
 const bk=setup('#prep');
 assert.match(bk.run('prepRangeSheet()'),/<option value="2" >/);
 assert.match(bk.run('prepRangeSheet()'),/data-prep-start="3"/);
 bk.listeners.change({target:{id:'prep-days',value:'2',dataset:{}}});
 bk.click({prepStart:'3'});
 assert.equal(bk.run("periodText(2,3)"),'Thu–Fri (2 days)');
 assert.ok(bk.run("Object.keys(groceryTotals(0,2,3)).length")>0);
 bk.click({prepView:'batch'});
 const bHtml=bk.node('#main').innerHTML;
 assert.match(bHtml,/bulk-hero[\s\S]*Time saved[\s\S]*Boxes/);
 assert.match(bHtml,/data-recipe-batch="[^"]+" data-batch-servings="\d+"/);
 assert.match(bk.run("batchText()"),/Bulk cooking prep · /);
 // Bulk-repeat Day 1 mains across a 3-day window collapses lunch & dinner into 2 batched pots (3x each).
 bk.listeners.change({target:{id:'prep-days',value:'3',dataset:{}}});
 bk.click({prepStart:'0'});
 const beforeMains=bk.run("batchPlan(0,3,0).uniqueMains");
 assert.ok(beforeMains>=3,'Expected >=3 unique mains before bulk repeat');
 bk.click({bulkRepeat:''});
 assert.equal(bk.run("batchPlan(0,3,0).uniqueMains"),2);
 storage.delete('ff-meal-swaps-v2');storage.delete('ff-meal-swaps');storage.delete('ff-ready-breakfasts-v2');storage.delete('ff-ready-breakfasts');
}
// v40: Clear set-kind labels + full lb support across gym loads, body weight, check-in dial, profile and charts.
{
 assert.match(st.run("setKindRow('w')"),/>Warm-up<\/button>[\s\S]*>Drop<\/button>[\s\S]*>Failure<\/button>[\s\S]*Warm-up: lighter prep set/);
 st.run("loadUnit='lb';profile={weight:72.5,height:170};updateProfile()");
 assert.equal(st.node('#profile-summary').textContent,'159.8 lb · 170 cm');
 assert.match(st.run("checkinForm('2026-12-09')"),/Weight \(lb\)/);
 assert.match(st.run("settingsSheet('profile')"),/Weight in lb[\s\S]*value="159\.8"/);
 assert.match(st.run("toolsSheet()"),/max="1100"[^>]*value="135"/);
 st.run("checkins={'2026-12-09':{weight:72.5}}");
 assert.equal(st.run("checkinSummary('2026-12-09')"),'159.8 lb');
 assert.match(st.run("trends(28)"),/<strong>Weight<\/strong> <span class="fine">lb<\/span>/);
 st.run("loadUnit='kg';checkins={};profile={weight:null,height:null};updateProfile()");
}
// Phase 1 (v39): set kinds (W/D/F), warm-up exclusion, pinned setup notes, pin stacks, Smith plates, History sheet & plank hold stopwatch.
{
 assert.equal(st.run("validSet({reps:10,kg:20})"),true);
 assert.equal(st.run("validSet({reps:8,kg:10,kind:'w'})"),true);
 assert.equal(st.run("validSet({reps:10,kg:20,kind:'d'})"),true);
 assert.equal(st.run("validSet({reps:10,kg:20,kind:'f'})"),true);
 assert.equal(st.run("validSet({reps:10,kg:20,kind:'x'})"),false);
 assert.equal(st.run("workingSets([{reps:8,kg:10,kind:'w'},{reps:10,kg:20}]).length"),1);
 assert.deepStrictEqual(JSON.parse(st.run("JSON.stringify(platesPerSide(40))")),[[20,'blue']]);
 assert.deepStrictEqual(JSON.parse(st.run("JSON.stringify(platesPerSide(35))")),[[15,'yellow'],[2.5,'slate']]);
 assert.match(st.run("plateBarHtml('smithPress',40)"),/plate-blue">20<\/i>/);
 st.run("weightStacks={pulldown:[15,22.5,30,37.5]}");
 assert.equal(st.run("stackStep('pulldown',22.5,1)"),30);
 assert.equal(st.run("stackStep('pulldown',22.5,-1)"),15);
 assert.equal(st.run("parseRecord('ff-lift-notes','{\"press\":\"Bench notch 3\"}')!==undefined"),true);
 assert.equal(st.run("parseRecord('ff-stacks','{\"pulldown\":[15,22.5,30]}')!==undefined"),true);
 assert.match(st.run("holdStopwatchHtml('plank','2026-12-09')"),/data-hold-start="plank"/);
 assert.match(st.run("liftHistorySheet('press','2026-12-09')"),/Pinned setup note/);
 st.run("weightStacks={}");
 // Phase 2 + Phase 3: regression trendlines, dual-stem BP, 3D muscle atlas & recovery, day-off streak bridge, places, AI meal paste, tools, milestones & recap.
 assert.equal(st.run("fitTrend([['2026-12-01',75],['2026-12-08',74.5],['2026-12-15',74]]).slopePerWeek"),-0.5);
 assert.equal(st.run("fitTrend([['2026-12-01',75],['2026-12-08',75.05],['2026-12-15',75]]).flat"),true);
 st.run("checkins={'2026-12-07':{systolic:118,diastolic:76},'2026-12-09':{systolic:124,diastolic:80}}");
 assert.match(st.run("bpChart(28)"),/Normal <strong>1\/2<\/strong>[\s\S]*bp-stem/);
 st.run("checkins={}");
 assert.equal(st.run("muscleHeatArray('recovery').length"),16);
 assert.match(st.run("muscleCard()"),/data-atlas-canvas/);
 assert.match(st.run("milestonesCard()"),/Milestones/);
 assert.match(st.run("recapSheet()"),/Monthly recap/);
 assert.match(st.run("toolsSheet(60,8,0)"),/Estimated 1RM/);
 assert.deepStrictEqual(JSON.parse(st.run("JSON.stringify(parseAiMeal('Paneer wrap — 460 kcal, 32g protein'))")),{name:'Paneer wrap',kcal:460,protein:32});
 assert.equal(st.run("parseAiMeal('no numbers here')"),null);
 assert.equal(st.run("parseRecord('ff-days-off','{\"2026-12-09\":\"travel\"}')!==undefined"),true);
 assert.equal(st.run("parseRecord('ff-days-off','{\"2026-12-09\":\"party\"}')"),undefined);
 assert.equal(st.run("parseRecord('ff-muscle-goals','{\"Chest\":14}')!==undefined"),true);
 assert.equal(st.run("parseRecord('ff-session-feel','{\"2026-12-09\":{\"stars\":4.5,\"strain\":4}}')!==undefined"),true);
 // Day-off pass bridges streak across an unlogged rest/travel day.
 st.run("today='2026-12-09';log={'2026-12-07':{scheduleVersion:2,0:'done',1:'done',3:'done'},'2026-12-09':{scheduleVersion:2,0:'done',1:'done',3:'done'}};daysOff={'2026-12-08':'travel'}");
 assert.equal(st.run("streak()"),2);
 st.run("daysOff={};log={}");
}
// 3D exercise viewer: hypertrophy rep tempo curve, arc kinematics, and upgraded controls.
assert.equal(st.run("repTempo(0.16,false).label"),'Drive · Exhale');
assert.equal(st.run("repTempo(0.38,false).t"),1);
assert.equal(st.run("repTempo(0.38,false).label"),'Peak hold');
assert.equal(st.run("repTempo(0.65,false).label"),'Lower slowly · Inhale');
assert.equal(st.run("repTempo(0.95,false).t"),0);
assert.equal(st.run("repTempo(0.5,true).label"),'Hold steady · Breathe');
const fv=st.run("figureViewer('press')");
assert.match(fv,/data-figure-play/);
assert.match(fv,/data-figure-slow/);
assert.match(fv,/data-figure-orbit/);
assert.match(fv,/data-figure-turn/);
assert.match(fv,/data-figure-poster/);
assert.match(fv,/data-figure-phase/);
assert.match(fv,/data-figure-hint/);
storage.delete('ff-favs');storage.delete('ff-water');storage.delete('ff-water-goal');storage.delete('ff-batch-prep');
bp.click({prepView:'list'});
assert.match(bp.node('#main').innerHTML,/grocery-card/);

// v46: Calm iOS HIG redesign — steppers, progressive-disclosure sheets, inset grouped lists & live open-sheet refresh.
{
 const calm=setup('#plan');
 // Meals -> Plan stepper advances/rewinds days and opens picker/options/nutrition/meal action sheets.
 const startDay=calm.run('day'), startWeek=calm.run('week');
 calm.click({calDate:calm.run('dateKey(offset(dateFrom(planDate()),1))'),calKind:'plan'});
 assert.equal(calm.run('day'),(startDay+1)%7);
 calm.click({calToday:'',calKind:'plan'});
 assert.equal(calm.run('day'),startDay);
 assert.equal(calm.run('week'),startWeek);
 calm.click({mealOptions:''});
 assert.match(calm.node('#sheet-content').innerHTML,/Meal options[\s\S]*data-quick-add[\s\S]*data-meal-view=/);
 calm.click({planNutrition:''});
 assert.match(calm.node('#sheet-content').innerHTML,/Nutrition &amp; targets[\s\S]*Plan vs target/);
 const firstMeal=calm.run('idsFor(week,day)[0]');
 calm.click({mealDetail:firstMeal,mealSlot:'0'});
 assert.match(calm.node('#sheet-content').innerHTML,/data-cook=/);
 // My menu week stepper & day sheet.
 calm.run("location.hash='#menu';render()");
 calm.click({weekStep:'1'});
 assert.equal(calm.run('week'),(startWeek+1)%4);
 calm.click({weekStep:'-1'});
 calm.click({weekPicker:''});
 assert.match(calm.node('#sheet-content').innerHTML,/Choose menu week/);
 calm.click({menuDay:'0'});
 assert.match(calm.node('#sheet-content').innerHTML,/Monday · Week/);
 calm.click({menuOptions:''});
 assert.match(calm.node('#sheet-content').innerHTML,/Same breakfast every day/);
 // Recipes Browse collections & filter sheet.
 calm.run("location.hash='#recipes';query='';recipeFilter='all';recipesAll=false;render()");
 assert.match(calm.node('#recipe-results').innerHTML,/Collections[\s\S]*data-recipe-browse="gujarati"/);
 calm.click({recipeFilterSheet:''});
 assert.match(calm.node('#sheet-content').innerHTML,/Filter recipes/);
 calm.click({recipeBrowse:'gujarati'});
 assert.equal((calm.node('#recipe-results').innerHTML.match(/data-recipe=/g)||[]).length,6);
 calm.click({recipeReset:''});
 assert.match(calm.node('#recipe-results').innerHTML,/Collections/);
 // Groceries range & options sheets.
 calm.run("location.hash='#prep';render()");
 calm.click({prepRangeSheet:''});
 assert.match(calm.node('#sheet-content').innerHTML,/Shopping &amp; prep range/);
 calm.click({prepOptions:''});
 assert.match(calm.node('#sheet-content').innerHTML,/Grocery options[\s\S]*Batch-cooking &amp; food safety/);
 // Gym collapsed lift rows open full detail sheet; options sheet holds unit/express/places/guide.
 calm.run("location.hash='#gym';gymMonday=dateFrom('2026-12-07');gymDay=0;render()");
 calm.click({liftSheet:'press',workoutDate:'2026-12-07'});
 assert.match(calm.node('#sheet-content').innerHTML,/Flat dumbbell chest press[\s\S]*data-set-lift="press"/);
 calm.click({gymOptions:''});
 assert.match(calm.node('#sheet-content').innerHTML,/Gym options[\s\S]*Training guide/);
 // Progress pills switch the page in place; Calendar week stepper & month/day/options sheets.
 calm.run("location.hash='#progress';render()");
 for(const sec of ['longevity','body','bp','lifts','muscle','streak','target']){
  calm.run('closeSheet(true)');
  calm.click({progressView:sec});
  const shown=calm.node('#main').innerHTML;
  assert.equal(calm.node('#sheet').open,false,sec);
  assert.match(shown,new RegExp('data-progress-view="'+sec+'" aria-pressed="true"'));
  assert.match(shown,new RegExp('class="hp hp-p-'+sec+'[\\s\\S]*<h2 class="hp-title"'));
  assert.doesNotMatch(shown,/id="sheet-title"/,sec);
 }
 calm.click({progressOptions:''});
 assert.match(calm.node('#sheet-content').innerHTML,/Progress options/);
 calm.run("location.hash='#tracker';selectedDate='2026-12-09';render()");
 calm.click({calStep:'1',calKind:'tracker'});
 assert.equal(calm.run('selectedDate'),'2026-12-16');
 calm.click({calStep:'-1',calKind:'tracker'});
 assert.equal(calm.run('selectedDate'),'2026-12-09');
 calm.click({calScope:'month',calKind:'tracker'});
 assert.match(calm.node('#main').innerHTML,/class="calendar"/);
 for(const kind of ['meals','calories','checkin']){
  calm.click({daySheet:kind});
  assert.equal(calm.node('#sheet').open,true);
 }
 calm.click({trackerOptions:''});
 assert.match(calm.node('#sheet-content').innerHTML,/Calendar options/);
 // Settings 7 grouped rows & Supplements guides sheet.
 calm.run("location.hash='#settings';render()");
 for(const sec of ['profile','goal','gym','display','labels','backup','about']){
  calm.click({settingsSheet:sec});
  assert.equal(calm.node('#sheet').open,true);
  assert.match(calm.node('#sheet-content').innerHTML,/<h2 id="sheet-title">/);
 }
 calm.run("location.hash='#supplements';render()");
 calm.click({suppGuides:''});
 assert.match(calm.node('#sheet-content').innerHTML,/Safety &amp; nutrient guides/);
 calm.run('closeSheet(true)');
}

// v48: Calm Today (contextual For You card, Today sheets, quick-action deep links & smooth dialog close).
{
 const v48=setup('#today');
 // The plan leads Today. Each health page is one tap away, and none of them is repeated as a card.
 {
  const html=v48.node('#main').innerHTML;
  assert.doesNotMatch(html,/data-browse-grid|ah-for-you|data-today-options/);
  assert.ok(html.indexOf('class="task-list"')<html.indexOf('class="rail-grid"'));
  assert.equal((html.match(/data-today-view="(readiness|sleep|heart|vitals)"/g)||[]).length,4);
 }
 // Every Today sheet section opens cleanly and carries its exact controls.
 for(const [sec,rx] of [['checkin',/data-checkin="/],['extras',/class="card extras-card"/],['weekly',/Last week/],['watch',/id="health-form"/]]){
  v48.click({todaySheet:sec});
  assert.equal(v48.node('#sheet').open,true,sec);
  assert.match(v48.node('#sheet-content').innerHTML,rx,sec);
 }
 v48.click({closeDialog:'sheet'});
 // The pills switch Today's page in place: one selected pill, one page title, no sheet.
 for(const view of ['fitness','readiness','sleep','heart','vitals']){
  v48.click({todayView:view});
  const shown=v48.node('#main').innerHTML;
  assert.equal(v48.node('#sheet').open,false,view);
  assert.match(shown,new RegExp('data-today-view="'+view+'" aria-pressed="true"'));
  assert.equal((shown.match(/aria-pressed="true"/g)||[]).length,1,view);
  assert.equal((shown.match(/<h1/g)||[]).length,1,view);
  assert.match(shown,new RegExp('class="hp hp-'+view));
 }
 v48.click({todayView:'nonsense'});
 assert.equal(v48.run('todayView'),'vitals');
 v48.click({todayView:'overview'});
 assert.match(v48.node('#main').innerHTML,/class="task-list"/);
 assert.equal(v48.node('#sheet').open,false);
 // Quick-action deep links (#checkin, #quick-add, #cook).
 const qaCheckin=setup('#checkin');
 assert.equal(qaCheckin.node('#sheet').open,true);
 assert.match(qaCheckin.node('#sheet-content').innerHTML,/Daily check-in/);
 const qaQuick=setup('#quick-add');
 assert.equal(qaQuick.node('#sheet').open,true);
 assert.match(qaQuick.node('#sheet-content').innerHTML,/Quick add/);
 const qaCook=setup('#cook');
 assert.equal(qaCook.node('#recipe').open,true);
 assert.match(qaCook.node('#recipe-content').innerHTML,/cook-mode/);
 // v49 Apple HIG micro-craft checks: no duplicate "mm Hg mm Hg", off-tab Back nav, 2:1 lift poster class, crisp SVG chevrons & non-truncating Settings labels.
 const g49=setup('#gym');
 g49.run("checkins={[today]:{systolic:118,diastolic:76}};gymDay=dayOf(dateFrom(today));render()");
 assert.doesNotMatch(g49.node('#main').innerHTML,/mm Hg mm Hg/);
 assert.match(g49.node('#main').innerHTML,/data-bp-check><dt>BP, mm Hg<\/dt><dd>118\/76<\/dd>/);
 // Gym leads with the next exercise, and Start comes before the numbers.
 assert.match(g49.node('#main').innerHTML,/data-hero-swipe="gym"[\s\S]*hp-figure[\s\S]*id="workout-title"[\s\S]*data-focus-start[\s\S]*data-set-count/);
 assert.match(g49.node('#main').innerHTML,/ui-row-thumb is-lift/);
 assert.match(g49.node('#main').innerHTML,/ui-hero is-lift/);
 const s49=setup('#settings');
 assert.match(s49.node('#main').innerHTML,/data-nav-back/);
 assert.match(s49.node('#main').innerHTML,/ui-row-chev" aria-hidden="true"><svg/);
 assert.doesNotMatch(s49.node('#main').innerHTML,/Hold weight steady/);
 // v50 Section 6 static & interaction guards (CSS custom properties, >=11px type floor, dialog fill-mode, lazy 3D, split SW caches, #start-workout deep link).
 const cssText=fs.readFileSync(path.join(docs,'styles.css'),'utf8');
 const cssDefs=new Set([...cssText.matchAll(/(?:^|[{;\s])(--[a-z0-9-]+)\s*:/gi)].map(m=>m[1]));
 const inlineVars=new Set(['--sheet-drag-dim','--tab-i','--pc','--p']);
 const undefinedVars=[...new Set([...cssText.matchAll(/var\(\s*(--[a-z0-9-]+)(?:\s*,|\s*\))/gi)].map(m=>m[1]).filter(v=>!cssDefs.has(v)&&!inlineVars.has(v)))];
 assert.deepEqual(undefinedVars,[],'Undefined CSS custom properties: '+undefinedVars.join(', '));
 const tinyFonts=[];
 for(const m of cssText.matchAll(/font-size\s*:\s*([0-9]*\.?[0-9]+)(rem|px)/gi)){
  const px=m[2].toLowerCase()==='rem'?parseFloat(m[1])*16:parseFloat(m[1]);
  if(px<11)tinyFonts.push(m[0]);
 }
 assert.deepEqual(tinyFonts,[],'Font sizes below 11px (.6875rem): '+tinyFonts.join(', '));
 const badDialogFill=[...cssText.matchAll(/dialog(?:\.[a-z]+)?\[open\][^}]*animation:[^;}]*(both|forwards)/gi)].map(m=>m[0]);
 assert.deepEqual(badDialogFill,[],'dialog[open] must use backwards fill so inline drag transforms work');
 assert.ok(vm.runInContext('Array.isArray(coreAssets)&&Array.isArray(mediaAssets)&&typeof mediaCacheName==="string"',worker),'sw.js must split core and media caches');
 // A release must show on the next open: GitHub Pages lets browsers reuse the old page for 10 minutes otherwise.
 const swText=fs.readFileSync(path.join(docs,'sw.js'),'utf8'), appText=fs.readFileSync(path.join(docs,'app.js'),'utf8');
 assert.match(swText,/request\.mode === 'navigate'[\s\S]{0,260}cache: 'no-cache'/);
 assert.match(appText,/visibilitychange[\s\S]{0,160}checkForUpdate\(\)/);
 const qaWorkout=setup('#start-workout');
 assert.equal(qaWorkout.node('#focus').open,true);
}

// Dahi check: while dahi uses the generic strained value, Plan vs target says how much protein comes from it, how
// much lower the day could be with home-set dahi, and links to the labels sheet. Entering a dahi label hides it.
// Paneer defaults to an average of store-bought brands, so it is not part of the check.
{
 const dairy=setup('#meals');
 assert.equal(dairy.run('JSON.stringify(foods.paneer)'),'["Paneer",238,14.6,35]');
 const menu=JSON.parse(dairy.run('JSON.stringify(dayMenu(week,day))'));
 let grams=0;
 for(const id of menu.ids.concat(menu.extras))for(const [key,g] of JSON.parse(dairy.run(`JSON.stringify(mealItems('${id}',${JSON.stringify(menu.trim)}))`)))if(key==='dahi')grams+=g;
 const sheet=dairy.run('planNutritionSheet()');
 assert.match(sheet,new RegExp('data-dairy-check>'+Math.round(grams*8/100)+' g of this plan’s protein comes from '+grams+' g of dahi\\. It assumes strained dahi at 8 g protein per 100 g\\. Home-set dahi has about 3\\.5 g, so the day could be up to '+Math.round(grams*4.5/100)+' g lower\\. Strain it or use plain Greek yogurt\\.'));
 assert.match(sheet,/data-settings-sheet="labels">Enter your label</);
 dairy.run("labelValues={paneer:{2:14}};applyLabelValues(labelValues)");
 assert.match(dairy.run('planNutritionSheet()'),/data-dairy-check/);
 dairy.run("labelValues={dahi:{2:10}};applyLabelValues(labelValues)");
 assert.doesNotMatch(dairy.run('planNutritionSheet()'),/data-dairy-check/);
 dairy.run("labelValues={};applyLabelValues(labelValues)");
 // Every paneer dish that now includes tofu cooks it first, and the paneer recipes still carry their protein.
 for(const id of ['tikka','palak','peas','kadai','tametapaneer','dalpaneer'])assert.match(dairy.run(`recipes.${id}.steps.join(' ')`),/stir-fry|air-fry/i);
 assert.equal(dairy.run("JSON.stringify(['peas','kadai','tikka'].map(id=>recipes[id].nutrition[1]))"),'[53,55,51]');
}
// The new plan: split squats and leg press follow the leg set rules (two sets early, three from week 5 unless blood
// pressure holds them), and Express still picks four lifts on both new days.
{
 const legs=setup('#gym');
 legs.run("startProgram('2026-12-21')");
 assert.equal(legs.run("setsFor('splitSquat','2026-12-23',1)+','+setsFor('legPress','2026-12-25',1)+','+setsFor('plank','2026-12-23',1)"),'2,2,2');
 assert.equal(legs.run("setsFor('splitSquat','2027-01-20',5)+','+setsFor('legPress','2027-01-22',5)"),'3,3');
 legs.run("checkins['2027-01-19']={systolic:142,diastolic:88}");
 assert.equal(legs.run("setsFor('splitSquat','2027-01-20',5)+','+setsFor('legPress','2027-01-22',5)"),'2,2');
 for(const [d,date] of [[2,'2026-12-23'],[4,'2026-12-25']])assert.equal(JSON.parse(legs.run(`JSON.stringify(expressPick(threeDayTraining[${d}].lifts,threeDayTraining[${d}].lifts,'${date}'))`)).length,4);
}
// Mark workout done, then Undo: the same button switches between the two, and undo keeps the logged sets.
{
 const undo=setup('#gym');
 const D=undo.run('gymDayInfo().dateId'), esc=D.replace(/-/g,'\\-');
 undo.run("workoutSets['"+D+"']={squat:[{reps:10,kg:20}]};log={}");
 assert.match(undo.run("gymPanel()"),new RegExp('data-finish-workout="'+esc+'">Mark workout done<'));
 undo.click({finishWorkout:D});
 assert.equal(undo.run("log['"+D+"'][workoutSlot]"),'done');
 assert.match(storage.get('ff-log'),new RegExp('"'+esc+'":\\{[^}]*"done"'));
 assert.match(undo.run("gymPanel()"),new RegExp('data-undo-finish="'+esc+'" aria-label="Workout done\\. Undo">.*Done · Undo<'));
 assert.doesNotMatch(undo.run("gymPanel()"),/ disabled/);
 undo.click({undoFinish:D});
 assert.equal(undo.run("log['"+D+"']?.[workoutSlot]??'none'"),'none');
 assert.equal(undo.run("workoutSets['"+D+"'].squat.length"),1);
 assert.match(undo.run("gymPanel()"),new RegExp('data-finish-workout="'+esc+'">Mark workout done<'));
 assert.match(undo.run("finishButton('"+D+"',true,true)"),/class="button primary" data-undo-finish/);
}
// An installed app that resumes on a later day moves "today" forward.
const resumed=setup('#gym');
resumed.run("today='2026-12-01';selectedDate=today;document.visibilityState='visible'");
resumed.listeners.visibilitychange();
assert.equal(resumed.run('today'),resumed.run('dateKey(new Date())'));
assert.equal(resumed.run('selectedDate'),resumed.run('today'));
// v61: five strength days from Tuesday 2026-12-22, with recovery on Thursday and Sunday.
{
 const five=setup('#gym');
 const on=date=>five.run("workoutForDate(dateFrom('"+date+"')).name");
 assert.equal(five.run("workoutForDate(dateFrom('2026-12-21'))===threeDayTraining[0]&&workoutForDate(dateFrom('2026-12-22'))===training[1]&&workoutForDate(dateFrom('2026-12-28'))===training[0]"),true);
 assert.deepEqual(['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03'].map(on),
  ['Chest, triceps & abs','Back & biceps','Legs & core','Recovery','Upper chest, shoulders & arms','Legs, back & core, lighter','Recovery']);
 // The goal muscles get 10 or more weekly sets on at least two days, and nothing else falls below its earlier plan by more than two.
 five.run("programStart='2026-12-07';workoutSets={};log={};reschedule={};expressLog={};tuesdayStarts=[]");
 const before={Chest:13,Shoulders:11.5,Triceps:11.5,Back:13.5,Biceps:15,Core:10,Legs:10}, [after]=['2027-01-25'].map(monday=>JSON.parse(five.run("JSON.stringify(muscleSets(dateFrom('"+monday+"')).planned)")));
 for(const group of Object.keys(before))assert.ok(after[group]>=before[group]-2,group+' '+before[group]+' to '+after[group]);
 for(const group of ['Chest','Biceps','Triceps','Core']){
  assert.ok(after[group]>=10&&after[group]<=20,group+' '+after[group]);
  assert.ok(five.run("training.filter(day=>day.lifts.some(key=>(muscleWork[key]||{})['"+group+"']>=.5)).length")>=2,group+' frequency');
 }
 // Every exercise is known, no day has more than six, and Express still picks four.
 for(const d of [0,1,2,4,5]){
  assert.ok(five.run("training["+d+"].lifts.every(key=>lifts[key])&&training["+d+"].lifts.length<=6"));
  assert.equal(five.run("expressPick(training["+d+"].lifts,training["+d+"].lifts,'2027-01-01').length"),4,'express '+d);
 }
 // Calories: three-day weeks keep +140/-105, five-day weeks use +60/-150, both add up to the flat target, and no day drops below 1,500.
 for(const [now,cycle] of [['2026-12-15',[140,-105]],['2026-12-22',[60,-150]],['2026-12-29',[60,-150]]]){
  five.run("today='"+now+"'");
  assert.deepEqual(JSON.parse(five.run('JSON.stringify(cycleOffsets())')),cycle);
  assert.equal(five.run('[0,1,2,3,4,5,6].reduce((sum,d)=>sum+dayTarget(2200,d),0)'),2200*7);
  assert.ok(five.run('[1500,1550,1604,1605,1649,1650,1700].every(t=>[0,1,2,3,4,5,6].every(d=>dayTarget(t,d)>=1500))'));
 }
 // Next week's menu already plans for five days while this week keeps three.
 five.run("today='2026-12-15'");
 // The week that changes on its Tuesday: five strength days, and a missed Monday moves to Tuesday with the rest in order.
 assert.equal(five.run("[0,1,2,3,4,5,6].filter(i=>workoutForDate(offset(dateFrom('2026-12-21'),i)).lifts.length).length"),5);
 assert.equal(five.run('liftingWeekday(1,weekOf(dateFrom(today)))+"/"+liftingWeekday(1,(weekOf(dateFrom(today))+1)%4)'),'false/true');
 // Shift week keeps the workouts in order through Saturday and Sunday as recovery.
 const shift=(now,missed,state='{}')=>{five.run("today='"+now+"';reschedule="+state+";shiftWeek('"+missed+"')");return JSON.parse(five.run('JSON.stringify(reschedule)'))};
 assert.deepEqual(shift('2026-12-29','2026-12-28'),{'2026-12-28':'moved','2026-12-29':0,'2026-12-30':1,'2026-12-31':2,'2027-01-01':4,'2027-01-02':5,'2027-01-03':6});
 assert.deepEqual(shift('2026-12-31','2026-12-30'),{'2026-12-30':'moved','2026-12-31':2,'2027-01-01':4,'2027-01-02':5,'2027-01-03':6});
 assert.deepEqual(shift('2027-01-03','2027-01-02'),{'2027-01-02':'moved','2027-01-03':5});
 assert.deepEqual(shift('2026-12-22','2026-12-21'),{'2026-12-21':'moved','2026-12-22':0,'2026-12-23':1,'2026-12-24':2,'2026-12-25':4,'2026-12-26':5,'2026-12-27':6});
 // A second miss in a shifted week carries on from the shifted order.
 const twice=shift('2026-12-30','2026-12-29',JSON.stringify(shift('2026-12-29','2026-12-28')));
 assert.deepEqual([twice['2026-12-30'],twice['2026-12-31'],twice['2027-01-01'],twice['2027-01-02'],twice['2027-01-03']],[0,1,2,4,6]);
 // A Tuesday start keeps all five workouts by using Thursday's recovery day.
 five.run("reschedule={};tuesdayStarts=['2027-01-05'];today='2027-01-05'");
 assert.deepEqual(['2027-01-04','2027-01-05','2027-01-06','2027-01-07','2027-01-08','2027-01-09','2027-01-10'].map(on),
  ['Day off','Chest, triceps & abs','Back & biceps','Legs & core','Upper chest, shoulders & arms','Legs, back & core, lighter','Recovery']);
 assert.match(five.run("workoutForDate(dateFrom('2027-01-04')).detail"),/starts tomorrow with Chest, triceps & abs\./);
 // Longevity compares lifting days with what the schedule planned: 12 in 28 days before, 20 once five days have run for four weeks.
 five.run("tuesdayStarts=[];today='2026-12-27';log={'2026-12-23':{scheduleVersion:2,4:'done'}}");
 assert.match(five.run('JSON.stringify(longevityData())'),/goal 14\)/);
 five.run("today='2027-01-24';log={'2027-01-22':{scheduleVersion:2,4:'done'}}");
 assert.match(five.run('JSON.stringify(longevityData())'),/goal 20\)/);
}
// v59: the Log sheet records everything from any page and keeps other readings.
{
 for(const page of ['#today','#plan','#gym','#progress']){
  const l=setup(page);
  l.click({logOpen:''});
  const html=l.node('#sheet-content').innerHTML;
  assert.match(html,/<h2 id="sheet-title">Log<\/h2>/);
  assert.equal((html.match(/data-today-task="/g)||[]).length+(html.match(/data-log-workout-start/g)||[]).length,4,page);
  for(const field of ['weight','bp','sleep','minutes'])assert.match(html,new RegExp('data-log-field="'+field+'"'));
  assert.match(html,/data-quick-add[\s\S]*data-today-sheet="checkin"/);
 }
 const l=setup('#today');
 l.click({logOpen:''});l.click({todayTask:'0'});
 assert.match(l.node('#sheet-content').innerHTML,/class="log-row is-done" data-today-task="0" aria-pressed="true"/);
 l.click({waterAdd:'250'});
 assert.match(l.node('#sheet-content').innerHTML,/0\.25 of 2\.5 L/);
 // Weight starts from the last value; blood pressure never does.
 l.run("checkins={'2026-12-08':{weight:71.4,systolic:119,diastolic:77}}");
 assert.match(l.run("logFieldSheet('weight')"),/name="weight"[^>]*value="71\.4"/);
 assert.match(l.run("logFieldSheet('bp')"),/name="systolic"[^>]*value=""/);
}
// v59: one calendar on Today, Meals, Gym and Progress, with Day, Week and Month and one shared date.
{
 storage.clear();
 const c=setup('#gym'), html=()=>c.node('#main').innerHTML, go=(page)=>c.run("location.hash='#"+page+"';render()");
 c.run("today='2026-12-29';goToDate(today);programStart='2026-12-07';render()");
 for(const [page,kind] of [['gym','gym'],['plan','plan'],['tracker','tracker'],['today','today']]){
  go(page);
  assert.equal((html().match(/class="cal" data-cal="/g)||[]).length,1,page);
  assert.equal((html().match(/data-cal-scope="/g)||[]).length,3,page);
  assert.equal((html().match(/cal-day-pill/g)||[]).length,7,page);
  c.click({calScope:'week',calKind:kind});
  assert.equal((html().match(/class="ui-row cal-row/g)||[]).length,7,page+' week');
  assert.match(html(),/<strong>Dec 28–Jan 3<\/strong>/);
  c.click({calScope:'month',calKind:kind});
  assert.equal((html().match(/class="cal-day"/g)||[]).length,31,page+' month');
  c.click({calScope:'day',calKind:kind});
 }
 // The chosen date follows from page to page, and Today always opens on today.
 go('gym');c.click({calDate:'2027-01-01',calKind:'gym'});
 assert.match(html(),/id="workout-title">Upper chest, shoulders & arms/);
 go('plan');
 assert.match(html(),/Friday, January 1/);
 assert.match(html(),new RegExp(c.run("recipes[dayPlan('2027-01-01').ids[1]].name").replace(/[()+&]/g,'.')));
 go('tracker');assert.equal(c.run('selectedDate'),'2027-01-01');
 go('today');assert.equal(c.run('viewDate'),'2026-12-29');
 // Tapping a day in Week opens it, and in Month shows it under the grid.
 go('gym');c.click({calScope:'week',calKind:'gym'});
 assert.match(html(),/Chest, triceps & abs[\s\S]*Flat dumbbell chest press[\s\S]*Recovery/);
 c.click({calDate:'2026-12-30',calKind:'gym',calOpen:''});
 assert.match(html(),/id="workout-title">Legs & core/);
 c.click({calScope:'month',calKind:'gym'});c.click({calDate:'2026-12-28',calKind:'gym'});
 assert.match(html(),/class="cal-day-head"[\s\S]*Monday, December 28[\s\S]*data-lift-sheet="press"/);
 // Every day of six years of months renders for every page, including leap days and both menu changes.
 for(const kind of ['plan','gym','tracker','today'])for(let m=0;m<72;m++){
  const key=(2025+Math.floor(m/12))+'-'+String(m%12+1).padStart(2,'0')+'-01';
  const out=c.run("monthGrid('"+kind+"','"+key+"')");
  assert.doesNotMatch(out,/undefined|NaN|null/,kind+' '+key);
  assert.equal((out.match(/class="cal-day"/g)||[]).length,new Date(2025+Math.floor(m/12),m%12+1,0).getDate());
 }
 for(const start of ['2026-11-16','2026-12-07','2026-12-14','2026-12-21','2026-12-28','2027-02-22'])for(const kind of ['plan','gym','tracker','today']){
  c.run("goToDate('"+start+"')");assert.doesNotMatch(c.run("weekList('"+kind+"')"),/undefined|NaN/,kind+' '+start);
 }
 // Month steps clamp the day: 31 January goes to 28 February, then 28 March.
 c.run("goToDate('2027-01-31');calScope.gym='month'");c.run("stepCalendar('gym',1)");assert.equal(c.run('viewDate'),'2027-02-28');
 // Another day's plan ticks that day, not today, and days ahead cannot be ticked.
 c.run("log={};today='2026-12-29';calScope.today='day';goToDate(today);location.hash='#today';render()");
 c.click({calDate:'2026-12-28',calKind:'today'});
 assert.match(html(),/data-task-date="2026-12-28" data-today-task="0"/);
 c.click({todayTask:'0',taskDate:'2026-12-28'});
 assert.deepEqual(JSON.parse(c.run('JSON.stringify([Object.keys(log),log["2026-12-28"][0]])')),[['2026-12-28'],'done']);
 c.click({calDate:'2026-12-31',calKind:'today'});
 assert.match(html(),/data-task-date="2026-12-31" disabled data-today-task="0"/);
 assert.doesNotMatch(html(),/data-day-sheet="checkin"/);
 // Bad values from the page are ignored.
 c.click({calDate:'2026-02-30',calKind:'gym'});c.click({calScope:'decade',calKind:'gym'});
 assert.equal(c.run('viewDate'),'2026-12-31');
}
// v60: food values, goals, estimates, food search, honest health readings, muscle groups and the goal check.
{
 storage.clear();
 const a=setup('#today'), json=code=>JSON.parse(a.run('JSON.stringify('+code+')'));
 // Every food has carbohydrate, fat and fibre, and 4-4-9 energy agrees with its calories once fibre is allowed for.
 for(const key of json('Object.keys(foods)')){
  const [kcal,protein,carbs,fat,fiber]=json("[foods['"+key+"'][1],foods['"+key+"'][2],...carbsAndFat['"+key+"'],micros['"+key+"'][0]]");
  for(const value of [carbs,fat,fiber])assert.ok(Number.isFinite(value)&&value>=0&&value<=100,key);
  assert.ok(fiber<=carbs+.01,key+' fibre is part of carbohydrate');
 }
 for(const id of json('Object.keys(recipes)')){
  const [kcal,protein]=json("recipes['"+id+"'].nutrition"), [carbs,fat,fiber]=json("mealMacros('"+id+"',false)"), share=(protein*4+carbs*4+fat*9)/kcal;
  assert.ok(share>.94&&share<1.12,id+' energy '+share);assert.ok(fiber<=carbs,id);
 }
 // Every day of the four menus, trimmed or not: day totals equal the sum of the meals shown.
 for(let w=0;w<4;w++)for(let d=0;d<7;d++)for(const target of ['null','1700']){
  const day=json('(()=>{const m=dayMenu('+w+','+d+','+target+',false);return {totals:m.totals,macros:macroSums(m.ids,m.trim),meals:m.ids.map(id=>[...mealNutrition(id,m.trim),...mealMacros(id,m.trim)])}})()');
  for(let i=0;i<3;i++)assert.equal(day.totals[i],day.meals.reduce((sum,meal)=>sum+meal[i],0));
  for(let i=0;i<3;i++)assert.equal(day.macros[i],day.meals.reduce((sum,meal)=>sum+meal[3+i],0));
 }
 // Goals and the labelled estimate. 80 kg, 180 cm, born 1996, male, moderate: 10×80+6.25×180−5×30+5 = 1,780; ×1.7 = 3,026, shown as 3,050.
 assert.equal(a.run('calorieTarget()'),null);
 a.run("profile={weight:80,height:180};about={birthYear:1996,sex:'male',activity:'moderate'};checkins={};calorieLog={}");
 assert.deepEqual(json('estimateMaintenance()'),{kcal:3050,method:'Mifflin–St Jeor'});
 assert.deepEqual(json("Object.keys(goals).map(key=>{bodyGoal=key;const t=calorieTarget();return [key,t.target,t.source,proteinGoal()]})"),[['build',2850,'estimate',160],['gain',3250,'estimate',144],['lean',2550,'estimate',152],['steady',3050,'estimate',128]]);
 a.run("bodyGoal='build'");
 assert.match(a.run('targetText(calorieTarget())'),/^Estimate: you burn about 3,050 kcal a day[\s\S]*200 kcal below it/);
 a.run("about={...about,bodyFat:20}");assert.deepEqual(json('estimateMaintenance()'),{kcal:3000,method:'Katch–McArdle'});
 a.run("about={activity:'low'}");assert.equal(a.run('estimateMaintenance()'),null);assert.deepEqual(json('aboutMissing()'),['birth year','sex']);
 // No deficit under 18 or with a low weight for height, and never a target under 1,500.
 a.run("about={birthYear:2010,sex:'male',activity:'low'}");assert.equal(a.run('calorieTarget().offset'),0);assert.match(a.run('targetText(calorieTarget())'),/under 18/);
 a.run("about={birthYear:1990,sex:'female',activity:'low'};profile={weight:48,height:170};bodyGoal='lean'");assert.equal(a.run('calorieTarget().offset'),0);assert.match(a.run('coachAdvice().text'),/low for your height/);
 a.run("profile={weight:50,height:150}");assert.equal(a.run('calorieTarget().target'),1500);
 // Macro targets add back up to the calorie target, inside the adult ranges for protein (10–35%) and fat (20–35%).
 a.run("profile={weight:75,height:175};bodyGoal='build'");
 for(const kcal of [1500,1800,2200,2600,3200]){
  const t=json('macroTargets('+kcal+')'), energy=t.protein*4+t.carbs*4+t.fat*9;
  assert.ok(Math.abs(energy-kcal)<=10,kcal+' '+energy);assert.ok(t.fat*9/kcal>=.2&&t.fat*9/kcal<=.35);if(kcal>=1800)assert.ok(t.protein*4/kcal<=.35);
 }
 assert.deepEqual(json("[{},{sex:'female',birthYear:1990},{sex:'female',birthYear:1960},{sex:'male',birthYear:1960}].map(x=>{about=x;return fiberTarget()})"),[38,25,21,30]);
 // Food flags.
 a.run("about={avoid:['nuts','soy']}");
 assert.deepEqual(json("[avoidsIn('nutsdahi'),avoidsIn('rajma'),avoidsIn('crispy')]"),[['tree nuts'],[],['soy']]);
 assert.match(a.run("mealSwapSheet(1,0,0)"),/Contains soy/);
 assert.ok(a.run("mealSwapSheet(1,0,0).indexOf('data-choose-meal=\"rajma\"')<mealSwapSheet(1,0,0).indexOf('data-choose-meal=\"crispquinoa\"')"));
 for(const group of json('Object.keys(avoidGroups)'))for(const key of json("avoidGroups['"+group+"'][1]"))assert.ok(a.run("Object.hasOwn(foods,'"+key+"')"),key);
 a.run('about={}');
 // Food search, portions and saved foods.
 assert.equal(json("searchFoods('greek yogurt')")[0],'i:dahi');assert.equal(json("searchFoods('paneer')")[0],'i:paneer');assert.deepEqual(json("searchFoods('zzz')"),[]);assert.deepEqual(json("searchFoods('')"),[]);
 assert.deepEqual(json("foodPortion('i:paneer',50)"),{name:'Paneer, 50 g',kcal:119,protein:7.3,carbs:2,fat:9.1,fiber:0});
 assert.equal(a.run("validExtra(foodPortion('i:paneer',50))"),true);
 a.run("savedFoods={f1:{name:'<b>Bar</b>',kcal:200,protein:20}}");
 assert.doesNotMatch(a.run("foodResults('bar')+foodSheet('m:f1')"),/<b>Bar/);
 assert.equal(a.run("foodEntry('i:constructor')"),null);
 for(const [ok,value] of [[true,{f1:{name:'x',kcal:1,protein:0}}],[false,{bad:{name:'x',kcal:1,protein:0}}],[false,{f1:{name:'x',kcal:-1,protein:0}}],[false,{f1:{name:'x',kcal:1}}],[false,{f1:{name:'x',kcal:1,protein:0,evil:1}}]])assert.equal(a.run('validSavedFoods('+JSON.stringify(value)+')'),ok);
 // Extras without carbs or fat are reported as unknown, never as zero.
 a.run("extraLog={[today]:[{name:'Mystery',kcal:300,protein:5},{food:'chai',n:2}]}");
 assert.deepEqual(json('extraMacros(today)'),{carbs:24,fat:6,fiber:0,unknown:1});assert.match(a.run('unknownNote(extraMacros(today).unknown)'),/1 extra has no carb or fat value/);
 a.run('extraLog={}');assert.equal(a.run('eatenOn(today).logged'),false);
 // Apple Health: kilojoules convert, blanks are not zeros, zeros are kept, and each reading has a source and time.
 for(const [text,kcal] of [['2,092 kJ',500],['2092kj',500],['520',520],['520 kcal',520],['520 Cal',520]])assert.equal(json("parseSync('sync?kcal="+encodeURIComponent(text)+"')").activeKcal,kcal,text);
 assert.equal(json("parseHealth('Active Energy: 2092 kJ')").activeKcal,500);
 a.run("healthLog={};checkins={};healthMeta={};lastSync=null;location.hash='#sync?steps=0&hrv=&rhr=58';handleSync()");
 assert.deepEqual(json("Object.keys(syncedFields).map(field=>[field,syncState(field).state])"),[['steps','zero'],['minutes','none'],['activeKcal','none'],['restingHR','today'],['hrv','blank'],['sleep','none']]);
 assert.deepEqual(json('Object.keys(healthMeta[today])'),['steps','restingHR']);assert.equal(a.run('healthMeta[today].steps.from'),'shortcut');
 assert.match(a.run("syncState('restingHR').note"),/^Today · Shortcut, /);
 a.run("healthLog={'2026-12-02':{steps:9000}};healthMeta={};lastSync=null");assert.equal(a.run("syncState('steps').state"),'old');
 assert.equal(a.run("recordChecks['ff-health-meta']({'2026-12-09':{steps:{at:1,from:'nowhere'}}})"),false);
 a.run("saveHealth('Steps: 5000')");assert.equal(a.run('healthMeta[today].steps.from'),'paste');
 // The heart score uses only what was logged.
 assert.deepEqual(json("[{r:90},{b:[115,75]},{r:90,b:[115,75]}].map(x=>{healthLog=x.r?{[today]:{restingHR:x.r}}:{};checkins=x.b?{[today]:{systolic:x.b[0],diastolic:x.b[1]}}:{};return longevityData().pillars[0].score})"),[52,95,74]);
 // Vitals: your own range after seven readings, a named general range before, and unfinished daily totals are never flagged.
 a.run("checkins={};healthLog={};for(let i=1;i<=10;i++)healthLog[dateKey(offset(dateFrom(today),-i))]={restingHR:58+i%3};healthLog[today]={restingHR:72,steps:300};waterLog={[today]:{ml:250}}");
 const vit=()=>json("vitalsData(null,latestHealth('restingHR'),null,sleepScoreData(),{date:today,value:300})");
 assert.deepEqual(vit().outliers.map(item=>item.key),['hr']);assert.match(vit().items[0].detail,/Your usual 54–64/);
 a.run("for(const key of Object.keys(healthLog))if(key!==today)delete healthLog[key]");
 assert.equal(vit().outliers.length,0);assert.match(vit().items[0].detail,/General range 50–85/);
 // Sleep: a short night never grades as Great.
 for(const [hours,grade] of [[5.5,'Low'],[6.6,'OK'],[7.6,'Great']]){a.run("checkins={};for(let i=0;i<7;i++)checkins[dateKey(offset(dateFrom(today),-i))]={sleep:"+hours+"}");assert.equal(a.run('sleepScoreData().grade'),grade,hours+' h')}
 // The Muscles pill and its page count the same week.
 a.run("today='2026-12-09';checkins={};workoutSets={'2026-12-07':{press:[{reps:10,kg:20},{reps:10,kg:20}]},'2026-12-09':{curl:[{reps:10,kg:8}]}};programStart=null;reschedule={}");
 const pill=a.run('progressRail()').match(/data-progress-view="muscle"[\s\S]*?<strong>(\d+) of (\d+) sets/), page=a.run("progressPage('muscle')").match(/<strong>(\d+)<\/strong><small>of (\d+) sets/);
 assert.deepEqual(pill.slice(1),page.slice(1));
 // Muscle goals saved for Arms still count, shared between biceps and triceps.
 a.run("muscleGoals={Arms:16}");assert.deepEqual(json("['Biceps','Triceps','Chest'].map(muscleGoal)"),[8,8,12]);assert.equal(a.run("recordChecks['ff-muscle-goals']({Arms:16})"),true);a.run('muscleGoals={}');
 // Strength index: each lift against its own start, and a new exercise joins at the current level without moving it.
 a.run("today='2026-12-29';workoutSets={'2026-12-01':{curl:[{reps:10,kg:10}]},'2026-12-08':{curl:[{reps:10,kg:11}]},'2026-12-15':{inclineCurl:[{reps:10,kg:6}]},'2026-12-22':{inclineCurl:[{reps:10,kg:6.6}]}}");
 assert.deepEqual(json("strengthIndex('Biceps')"),[['2026-12-01',100],['2026-12-08',110],['2026-12-15',110],['2026-12-22',115.5]]);
 assert.deepEqual(json("strengthIndex('Chest')"),[]);
 // Verdicts tell muscle gain from weight loss, and need real data.
 const say=()=>a.run('goalVerdict().key');
 a.run("checkins={};workoutSets={}");assert.equal(say(),'none');
 const build=(lift,waist,arm,weight)=>a.run("checkins={};workoutSets={};bodyGoal='build';for(let w=0;w<10;w++){const key=dateKey(offset(dateFrom('2026-10-24'),w*7));checkins[key]={weight:75+("+weight+")*w,waist:86+("+waist+")*w,leftArm:33+("+arm+")*w,rightArm:33+("+arm+")*w,chest:98};workoutSets[key]={press:[{reps:10,kg:20*(1+("+lift+")*w)}],curl:[{reps:10,kg:10*(1+("+lift+")*w)}],pushdown:[{reps:10,kg:20*(1+("+lift+")*w)}]}}");
 for(const [args,key] of [[[.02,-.3,.1,-.05],'both'],[[.02,.3,.1,.2],'waist'],[[.02,0,.1,0],'muscle'],[[0,-.3,0,-.5],'loss'],[[0,0,0,0],'steady']]){build(...args);assert.equal(say(),key,args.join())}
 // Advice puts blood pressure first and explains itself.
 build(.02,-.3,.1,-.05);a.run("checkins['2026-12-29']={systolic:170,diastolic:95}");assert.equal(a.run('coachAdvice().title'),'Blood pressure first');
 build(.02,-.3,.1,-1);a.run("log={};programStart='2026-12-28';extraLog={}");assert.equal(a.run('coachAdvice().title'),'Eat a little more');assert.match(a.run('coachAdvice().why'),/losing 1\.5% of your weight a week/);
 for(const goal of json('Object.keys(goals)')){a.run("bodyGoal='"+goal+"';progressView='goal';location.hash='#progress'");a.run('render()');assert.doesNotMatch(a.node('#main').innerHTML,/undefined|NaN|\[object/,goal)}
 a.click({goalGroup:'Core'});assert.equal(a.run('goalGroup'),'Core');a.click({goalGroup:'Nope'});assert.equal(a.run('goalGroup'),'Core');
 // CSV: body-weight sets and warm-ups survive a round trip, a second import adds nothing, and unclear names are skipped.
 assert.deepEqual(json(`csvCells('a,"b, ""c""",,d')`),['a','b, "c"','','d']);
 assert.deepEqual(json("['Push-up','Bench Press (Barbell)','row','Dumbbell biceps curl','curl','Press','Leg press'].map(csvLift)"),['pushUp',null,'row','curl','curl','press','legPress']);
 // The plan pairs cable curls with pushdowns on Friday and keeps the older pairs.
 a.run("programStart='2026-11-02';workoutSets={};expressLog={};reschedule={}");
 assert.deepEqual(json("sessionPlan('2027-01-01').mates"),[null,2,1,4,3]);assert.deepEqual(json("sessionPlan('2026-12-09').mates.filter(x=>x!==null).length"),2);
 // New exercises have figures, posters, cache entries and working progression.
 const worker=fs.readFileSync(path.join(docs,'sw.js'),'utf8');
 for(const key of ['lowFly','inclineCurl','cableCrunch','pallof','sidePlank']){
  assert.ok(fs.existsSync(path.join(docs,'assets/figures',key+'.webp')));assert.ok(worker.includes('/figures/'+key+'.webp'));
  assert.equal(a.run("liftAdvice('"+key+"','2027-01-08').reason"),key==='sidePlank'?'time':'first');
 }
 // The page may only load from and send to its own site, and the one inline script matches its hash.
 {
  const page=fs.readFileSync(path.join(docs,'index.html'),'utf8'), policy=page.match(/Content-Security-Policy" content="([^"]+)"/)[1], inline=page.match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.ok(policy.includes("'sha256-"+require('node:crypto').createHash('sha256').update(inline).digest('base64')+"'"),'Update the script hash in index.html');
  assert.doesNotMatch(policy,/https?:|\*|unsafe-eval'(?<!wasm-unsafe-eval')/);assert.match(policy,/form-action 'none'/);
 }
 storage.clear();
}
console.log('PASS: Today progress, actual active minutes, checked add-ons, check-in validation, measurements and load volume, progression hints, health guidance, meal planning, the lean-out goal, the weekly set volume and schedule change, push-ups and assisted pull-ups, the full-sets start week, ongoing program weeks, workout details, offline assets, legacy logs, the Ask Claude summary, auto trim and grocery scaling, meal and lift swaps, flip cards, credited meal photos, the adaptive calorie target, legs at three sets, light weeks, double progression, warm-ups, personal bests, pull-up types that carry forward, kg and lb loads, the gym plan with Smith press and new swaps, Focus Mode, Health paste, the Today rings, choosing meals, the My menu week planner, step-by-step cook mode the four-tab layout with folded guidance, and food values, goals, estimates, food search, honest health readings and the goal check.');
