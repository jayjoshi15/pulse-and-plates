const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const shortDate=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric'});
const slots=['Breakfast','Lunch','Snack','Dinner'];
const plannedSlots=[0,1,3];
const workoutSlot=4;
const addOnSlots={nutstopup:5,milktopup:6,dahibowl:7};
// Lean out: trimmed grain and oil, the protein bowl and a calorie target below burn. Hold steady: full portions.
const goals={lean:'Lean out',steady:'Hold weight steady'};
const leanDeficit=500;
const cycle=[0,0,1,1,2,2,0];
const icons={
 today:'<path d="M3 12h4l2.5-5 4 10 2.5-5H21"/>',
 plan:'<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0zM8 3.5v4m4-4v4m4-4v4"/>',
 recipes:'<path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v15"/>',
 prep:'<path d="M3 5h2l2 11h12l2-8H6m3 12h.01M18 20h.01"/>',
 gym:'<path d="M3 10v4m4-7v10m10-10v10m4-7v4M7 12h10"/>',
 progress:'<path d="M4 5v15h16M7 15l4-4 3 2 5-6"/><circle cx="19" cy="7" r="1.5"/>',
 supplements:'<path d="M8 3h8v4H8zM9 7v3l-3 2v8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-8l-3-2V7M6 14h12"/>',
 tracker:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2 2 5-4"/>',
 settings:'<circle cx="12" cy="8" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/>',
 more:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
 heart:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/><path d="M7 12h2.5l1.5-2.5 2 5 1.5-2.5H17"/>',
 scale:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 10a5 5 0 0 1 7 0M12 12.5l1.6-2.6"/>',
 flame:'<path d="M12 3c.8 3 5 5.2 5 10a5 5 0 0 1-10 0c0-2.4 1.3-3.9 2.4-4.9.2 1.6.9 2.5 1.9 2.9.3-2.9-.5-5.3.7-8z"/>',
 streak:'<circle cx="12" cy="12" r="9"/><path d="m8 12.4 2.7 2.7L16 9.6"/>',
 ask:'<path d="M5 4.5h14a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2h-7.5L7 20.5V17H5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2z"/><path d="m12 7.2.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z"/>'
};
// Five tabs. Meals and Progress hold their related views behind a segmented control; the rest live under More.
const tabs={today:'Today',plan:'Meals',gym:'Gym',progress:'Progress',more:'More'};
const sections={plan:[['plan','Plan'],['recipes','Recipes'],['prep','Groceries']],progress:[['progress','Trends'],['tracker','Calendar']]};
const extras={ask:'Ask Claude',supplements:'Supplements',settings:'Settings'};
const parentOf=page=>Object.keys(sections).find(key=>sections[key].some(([sub])=>sub===page))??(Object.hasOwn(extras,page)?'more':page);
const svg=key=>'<span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24">'+icons[key]+'</svg></span>';
const main=document.querySelector('#main');
const dialog=document.querySelector('#recipe');
const fmt=new Intl.DateTimeFormat(undefined,{month:'long',year:'numeric'});
const longDate=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
const dayDate=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric'});
function dateKey(date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
function dateFrom(key){const [y,m,d]=key.split('-').map(Number);return new Date(y,m-1,d,12)}
function offset(date,n){return new Date(date.getFullYear(),date.getMonth(),date.getDate()+n,12)}
let today=dateKey(new Date());
const dayOf=date=>(date.getDay()+6)%7;
const mondayOf=date=>offset(date,-dayOf(date));
const restoreKey='pulse-and-plates:records';
const isRecord=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const everyEntry=(value,test)=>isRecord(value)&&Object.entries(value).every(([key,item])=>test(key,item));
const nonnegative=value=>Number.isFinite(value)&&value>=0;
const wholeCalories=value=>Number.isSafeInteger(value)&&value>=0;
function validCalories(entry){
 return isRecord(entry)&&Object.keys(entry).length===2&&
  (entry.intake===null||wholeCalories(entry.intake))&&
  (entry.burn===null||(wholeCalories(entry.burn)&&entry.burn>0));
}
// Daily check-in ranges. Blood pressure is stored as whole mm Hg and needs both numbers.
const checkinFields={weight:[20,400],waist:[30,250],chest:[30,250],leftArm:[10,100],rightArm:[10,100],systolic:[60,260],diastolic:[30,160],minutes:[0,1440]};
const measurements={waist:'Waist',chest:'Chest',leftArm:'Left upper arm',rightArm:'Right upper arm'};
function validCheckin(entry){
 if(!isRecord(entry))return false;
 const keys=Object.keys(entry), has=key=>Object.hasOwn(entry,key);
 return keys.length>0&&keys.every(key=>Object.hasOwn(checkinFields,key)&&Number.isFinite(entry[key])&&
   entry[key]>=checkinFields[key][0]&&entry[key]<=checkinFields[key][1])&&
  has('systolic')===has('diastolic')&&(!has('systolic')||(Number.isInteger(entry.systolic)&&Number.isInteger(entry.diastolic)&&entry.systolic>entry.diastolic))&&
  (!has('minutes')||Number.isInteger(entry.minutes));
}
const validDate=key=>typeof key==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(key)&&dateKey(dateFrom(key))===key;
const validProgramStart=value=>validDate(value)||(isRecord(value)&&Object.keys(value).length===2&&validDate(value.date)&&
 Array.isArray(value.tuesdayStarts)&&value.tuesdayStarts.every(key=>validDate(key)&&dayOf(dateFrom(key))===1));
const validBreakfast=id=>typeof id==='string'&&Object.hasOwn(recipes,id)&&recipes[id].ready&&!recipes[id].addon;
function validSet(set){
 return isRecord(set)&&Object.keys(set).length===2&&Number.isInteger(set.reps)&&set.reps>=1&&set.reps<=100&&
  (set.kg===null||(nonnegative(set.kg)&&set.kg<=500));
}
function validCalendarField(field,value){
 if(field==='scheduleVersion')return value===2;
 if(field==='breakfastId')return validBreakfast(value);
 return /^[0-7]$/.test(field)&&(value==='done'||value==='missed');
}
const recordChecks={
 'ff-anchor':validDate,
 'ff-program-start':validProgramStart,
 'ff-profile':value=>everyEntry(value,(key,number)=>['weight','height'].includes(key)&&
  (number===null||(Number.isFinite(number)&&number>0))),
 'ff-addon':value=>typeof value==='string'&&Object.hasOwn(addOnPlans,value),
 'ff-goal':value=>typeof value==='string'&&Object.hasOwn(goals,value),
 'ff-three-sets':value=>value===2||value===3,
 'ff-labels':value=>everyEntry(value,(food,fields)=>labelFoods.includes(food)&&
  everyEntry(fields,(field,number)=>['1','2','3'].includes(field)&&nonnegative(number))),
 'ff-ready-breakfasts':value=>everyEntry(value,(slot,id)=>/^[0-3]:[0-6]$/.test(slot)&&validBreakfast(id)),
 'ff-groceries':value=>everyEntry(value,(week,items)=>/^[0-3]$/.test(week)&&
  everyEntry(items,(food,checked)=>Object.hasOwn(foods,food)&&typeof checked==='boolean')),
 'ff-log':value=>everyEntry(value,(date,entry)=>validDate(date)&&everyEntry(entry,validCalendarField)),
 'ff-calories':value=>everyEntry(value,(date,entry)=>validDate(date)&&validCalories(entry)),
 'ff-checkin':value=>everyEntry(value,(date,entry)=>validDate(date)&&validCheckin(entry)),
 'ff-workout-sets':value=>everyEntry(value,(date,sets)=>validDate(date)&&
  everyEntry(sets,(lift,items)=>Object.hasOwn(lifts,lift)&&Array.isArray(items)&&items.every(validSet)))
};
function parseRecord(key,raw){
 if(typeof raw!=='string'||!Object.hasOwn(recordChecks,key))return undefined;
 try{
  const value=JSON.parse(raw);
  return recordChecks[key](value)?value:undefined;
 }catch{return undefined}
}
function restoredRecords(raw){
 try{
  const snapshot=JSON.parse(raw);
  return typeof snapshot?.id==='string'&&isRecord(snapshot.data)?snapshot:null;
 }catch{return null}
}
let openedRestore=null, reloading=false;
try{openedRestore=restoredRecords(localStorage.getItem(restoreKey))}catch{}
function read(key,fallback){
 try{
  const raw=openedRestore?openedRestore.data[key]:localStorage.getItem(key);
  return parseRecord(key,raw)??fallback;
 }catch{return fallback}
}
function save(key,data){
 try{
  const currentRestore=restoredRecords(localStorage.getItem(restoreKey));
  if(currentRestore?.id!==openedRestore?.id){reloading=true;location.reload();return false}
  const raw=JSON.stringify(data);
  if(currentRestore){
   currentRestore.data[key]=raw;
   localStorage.setItem(restoreKey,JSON.stringify(currentRestore));
  }else localStorage.setItem(key,raw);
  return true;
 }catch{return false}
}
// Another tab restored a backup: the page reloads, so don't report a failed save.
function warn(message){if(!reloading)alert(message)}
function metric(value){const number=Number(value);return Number.isFinite(number)&&number>0?number:null}
const savedProfile=read('ff-profile',{});
let profile={weight:metric(savedProfile.weight),height:metric(savedProfile.height)};
function updateProfile(){
 const labels=[profile.weight&&profile.weight+' kg',profile.height&&profile.height+' cm'].filter(Boolean);
 document.querySelector('#profile-summary').textContent=labels.join(' · ')||'On this device';
}
const savedAnchor=read('ff-anchor',null);
const anchor=savedAnchor??dateKey(mondayOf(dateFrom(today)));
if(!savedAnchor)save('ff-anchor',anchor);
function weekOf(date){
 const a=dateFrom(anchor);
 const diff=(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/86400000;
 return (Math.floor(diff/7)%4+4)%4;
}
let week=weekOf(dateFrom(today)), day=dayOf(dateFrom(today)), gymDay=day, query='', prepDays=3;
let gymMonday=mondayOf(dateFrom(today));
let selectedDate=today, month=dateFrom(today);
let log=read('ff-log',{}), groceries=read('ff-groceries',{});
let calorieLog=read('ff-calories',{});
let checkins=read('ff-checkin',{});
let labelValues=read('ff-labels',{});
let bodyGoal=read('ff-goal','steady');
applyPortions(bodyGoal==='lean');
applyLabelValues(labelValues);
const proteinPerKg=()=>bodyGoal==='lean'?1.9:1.6;
let addOn=read('ff-addon','none');
const addOnIds=()=>addOnPlans[addOn];
const savedProgram=read('ff-program-start',null);
let programStart=typeof savedProgram==='string'?savedProgram:savedProgram?.date??null;
let tuesdayStarts=savedProgram?.tuesdayStarts??[];
// Most lifts move from two sets to the listed sets in this program week: 3 by default, or 2 after an easy first week.
let threeSetsWeek=read('ff-three-sets',3);
const twoSetWeek=week12=>week12===null||week12<threeSetsWeek;
function programWeek(date){
 if(!programStart)return null;
 if(dateKey(date)<programStart)return 0;
 const start=mondayOf(dateFrom(programStart));
 return Math.floor((Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())-Date.UTC(start.getFullYear(),start.getMonth(),start.getDate()))/604800000)+1;
}
const scheduleFor=date=>dateKey(date)<scheduleChange?previousTraining:training;
const workoutForDate=date=>scheduleFor(date)[tuesdayStarts.includes(dateKey(date))?0:dayOf(date)];
let breakfastSwaps=read('ff-ready-breakfasts',{});
let workoutSets=read('ff-workout-sets',{});
const readyRecipes=Object.values(recipes).filter(recipe=>recipe.ready&&!recipe.addon);
let restEnd=0, restTotal=1, restInterval, chimeContext;
let lastPage=null, targetsShown=null, pendingCheckin=null;
let progressDays=84, bodyMetric='waist', progressLift='press';
let activeRecipe=null, portions=1, opener;
let shareDays=14, changeRequest='';
const swapKey=(w,d)=>w+':'+d;
function idsFor(w,d){
 const [breakfast,lunch,dinner]=menus[w].sets[cycle[d]];
 const swap=breakfastSwaps[swapKey(w,d)];
 return [validBreakfast(swap)?swap:breakfast,lunch,dinner];
}
const sums=ids=>[0,1,2].map(i=>ids.reduce((sum,id)=>sum+recipes[id].nutrition[i],0));
const addOnLabels={none:'None',nuts:'Nuts & banana',milk:'Milk & nuts',both:'Nuts, banana & milk',bowl:'Protein dahi bowl',bowlnuts:'Protein bowl & nuts'};
const kcalText=value=>value.toLocaleString()+' kcal';
// Planned meals for a calendar date. Older entries use four meal slots; keep their recipe titles and saved marks.
function dayPlan(key){
 const date=dateFrom(key), w=weekOf(date), d=dayOf(date), current=log[key]||{};
 const previousPlan=Boolean(log[key]&&!current.scheduleVersion);
 const ids=previousPlan?menus[w].previousSets[cycle[d]].slice():idsFor(w,d);
 if(!previousPlan&&current[0]&&validBreakfast(current.breakfastId))ids[0]=current.breakfastId;
 return {ids,mealSlots:previousPlan?[0,1,2,3]:plannedSlots,previousPlan,w,d};
}
function datedAddOns(key,previousPlan){
 if(previousPlan)return [];
 return Object.keys(addOnSlots).filter(id=>addOnIds().includes(id)||log[key]?.[addOnSlots[id]]);
}
const activeMinutes=key=>checkins[key]?.minutes??0;
function weekMinutes(monday,end=today){
 let total=0;
 for(let i=0;i<7;i++){const key=dateKey(offset(monday,i));if(key>end)break;total+=activeMinutes(key)}
 return total;
}
function readings(field,count,end=today){
 const last=dateFrom(end);
 return Array.from({length:count},(_,i)=>dateKey(offset(last,i-count+1)))
  .filter(key=>Number.isFinite(checkins[key]?.[field])).map(key=>[key,checkins[key][field]]);
}
const mean=values=>values.reduce((sum,value)=>sum+value,0)/values.length;
function weightTrend(){
 const recent=readings('weight',7), earlier=readings('weight',7,dateKey(offset(dateFrom(today),-7)));
 if(!recent.length)return null;
 const now=mean(recent.map(([,value])=>value));
 return {now,count:recent.length,change:recent.length>=2&&earlier.length>=2?now-mean(earlier.map(([,value])=>value)):null};
}
function latest(field){
 const key=Object.keys(checkins).filter(date=>date<=today&&Number.isFinite(checkins[date][field])).sort().pop();
 return key?{date:key,entry:checkins[key]}:null;
}
const bodyWeight=()=>latest('weight')?.entry.weight??profile.weight;
const kgText=value=>(Math.round(value*10)/10).toLocaleString(undefined,{minimumFractionDigits:1,maximumFractionDigits:1})+' kg';
// AHA categories describe averages of several readings, so the app labels a single reading as a range.
function bpCategory(systolic,diastolic){
 if(systolic>180||diastolic>120)return ['bad','Severe range'];
 if(systolic>=140||diastolic>=90)return ['bad','Stage 2 range'];
 if(systolic>=130||diastolic>=80)return ['warn','Stage 1 range'];
 if(systolic>=120)return ['warn','Elevated'];
 return ['good','Normal range'];
}
// Lifting limits from the AHA resistance-exercise statement, as listed under Train safely.
function trainingGate(key){
 const entry=checkins[key];
 if(!Number.isFinite(entry?.systolic))return null;
 const reading=entry.systolic+'/'+entry.diastolic+' mm Hg';
 if(entry.systolic>180||entry.diastolic>120)return {level:'exercise',reading,text:'Your logged reading for this day is '+reading+'. Skip exercise today.'+severeText};
 if(entry.diastolic>110)return {level:'exercise',reading,text:'Your logged reading for this day is '+reading+'. Skip exercise today and contact your clinician.'};
 if(entry.systolic>160||entry.diastolic>100)return {level:'lifting',reading,text:'Your logged reading for this day is '+reading+'. Skip lifting today and contact your clinician.'};
 return {level:'ok',reading,text:'Resting blood pressure logged for this day: '+reading+'.'};
}
const severeText=' Call emergency services now if you also have chest pain, shortness of breath, back pain, numbness, weakness, vision changes or trouble speaking. If you have no symptoms, wait at least one minute and measure again. If either number stays above 180 systolic or 120 diastolic, contact your clinician right away.';
function dayComplete(key){
 const entry=log[key];
 return Boolean(entry)&&(entry.scheduleVersion?plannedSlots:[0,1,2,3]).every(slot=>entry[slot]==='done');
}
function streak(){
 let date=dateFrom(today), count=0;
 if(!dayComplete(today))date=offset(date,-1);
 while(count<3660&&dayComplete(dateKey(date))){count++;date=offset(date,-1)}
 return count;
}
function groceryTotals(w,count){
 const totals={};
 for(let d=0;d<count;d++)for(const id of idsFor(w,d).concat(addOnIds()))for(const [key,g] of recipes[id].items)totals[key]=(totals[key]||0)+g;
 return totals;
}
function completedCalories(){
 const date=dateFrom(today);
 return Array.from({length:7},(_,i)=>calorieLog[dateKey(offset(date,-i-1))]).filter(Boolean);
}
const averageCalories=(entries,field)=>Math.round(entries.reduce((sum,entry)=>sum+entry[field],0)/entries.length);
function balanceText(intake,burn){
 const difference=intake-burn;
 if(!difference)return 'Intake matches estimated burn.';
 return kcalText(Math.abs(difference))+(difference>0?' above':' below')+' estimated burn.';
}
function trendText(){
 const trend=weightTrend();
 if(trend?.change==null)return '';
 const size=Math.abs(trend.change), steady=size<0.25;
 const compared=steady?'about the same as':size.toFixed(1)+' kg '+(trend.change<0?'lower':'higher')+' than';
 let advice=steady?'That’s steady, so keep your current portions.':trend.change<0
  ?'If you want to hold your weight steady, add a top-up or a little more grain.'
  :'If you want to hold your weight steady, drop a top-up or trim grain portions.';
 // Leaning out aims for roughly 0.25–0.75 kg a week, judged over two weeks.
 if(bodyGoal==='lean')advice=trend.change>-0.2
  ?'You’re not losing yet. If that holds for two weeks, trim grain by a spoonful at each meal or skip any nut or milk top-up. Keep the protein bowl.'
  :trend.change<-1?'That’s faster than about 1 kg a week. Add the nuts top-up on lifting days so your strength holds.'
  :'That’s on pace for a steady lean-out, so keep your current portions.';
 return '<p data-weight-trend>Your 7-day average weight is '+kgText(trend.now)+', '+compared+' the week before. '+advice+'</p>';
}
function planCalories(ids,kcal){
 const trend=trendText();
 const days=completedCalories().filter(entry=>entry.burn!==null);
 const link='<a href="#tracker">Log calories in the calendar</a>.';
 if(!days.length)return trend+'<p>Compare your planned intake with completed days from Apple Fitness. '+link+'</p>';
 const burn=averageCalories(days,'burn'), lean=bodyGoal==='lean', target=lean?burn-leanDeficit:burn;
 // While leaning out, only suggest add-ons that keep the protein bowl.
 const choices=Object.entries(addOnPlans).filter(([,extras])=>!lean||extras.includes('dahibowl')).map(([id,extras])=>({id,total:sums(ids.concat(extras))[0]}));
 const closest=choices.reduce((best,choice)=>Math.abs(choice.total-target)<Math.abs(best.total-target)?choice:best);
 const suggestion=closest.id===addOn?'':(closest.id==='none'?' The three meals alone':' The '+addOnLabels[closest.id].toLowerCase()+' add-on')+' gets closest at '+kcalText(closest.total)+'.';
 const gap=kcal-target, aim=lean?' Your lean-out target is about '+kcalText(target)+', '+leanDeficit+' kcal below it.':'';
 const comparison=lean?(Math.abs(gap)<50?'That matches the target.':'That is '+kcalText(Math.abs(gap))+(gap>0?' above':' below')+' the target.'):balanceText(kcal,burn);
 return trend+'<p data-plan-calories>Average daily burn over '+days.length+' of the last 7 completed days is '+kcalText(burn)+'.'+aim+' This plan has '+kcalText(kcal)+'. '+comparison+suggestion+' '+link+
  ' Wrist devices can misjudge daily burn by 20% or more, so let your weight trend decide portion changes. <a href="https://pubmed.ncbi.nlm.nih.gov/28538708/">Wearable accuracy study</a></p>';
}
// Page title with an optional action or segmented control.
const head=(title,after='')=>'<header class="page-head"><h1>'+title+'</h1>'+after+'</header>';
function segments(group){
 const page=route();
 return '<nav class="segments" aria-label="'+tabs[group]+' views">'+sections[group].map(([key,label])=>'<a href="#'+key+'"'+(key===page?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>';
}
// Collapsed sections remember whether they were open across re-renders.
const opened=new Map();
const openAttr=(id,fallback=false)=>(opened.get(id)??fallback)?' open':'';
const fold=(id,title,body,extra='')=>'<details class="fold" id="'+id+'"'+openAttr(id)+'><summary>'+title+extra+'</summary><div class="fold-body">'+body+'</div></details>';
const weekButtons=()=>'<div class="weeks" aria-label="Menu week">'+menus.map((m,i)=>'<button class="week" data-week="'+i+'" aria-pressed="'+(week===i)+'">Week '+(i+1)+'</button>').join('')+'</div>';
const dayButtons=(attribute,current)=>'<div class="days" aria-label="Day of week">'+days.map((d,i)=>'<button class="day" data-'+attribute+'="'+i+'" aria-pressed="'+(i===current)+'">'+d+'</button>').join('')+'</div>';
function card(id,slot){
 const r=recipes[id];
 const label=slot&&r.ready?slot+' · Ready to eat':slot;
 return '<button class="meal" data-recipe="'+id+'"><span>'+(label?'<span class="kicker">'+label+'</span>':'')+'<strong>'+r.name+'</strong><span class="secondary">'+r.time+' min active · '+r.nutrition[0]+' kcal</span></span><span class="pill">'+r.nutrition[1]+' g protein</span></button>';
}
function plan(){
 const ids=idsFor(week,day), extras=addOnIds(), [kcal,protein,sodium]=sums(ids.concat(extras));
 const weight=bodyWeight(), perKg=proteinPerKg(), lean=bodyGoal==='lean';
 const proteinReference=weight?'about '+Math.round(weight*perKg)+' g per day ('+perKg+' g/kg)':'about '+perKg+' g per kg of body weight per day';
 const portionNote=lean
  ?'Lean-out portions trim cooked quinoa and rice by about a third and oil by 30%, and keep every protein food the same. Average three morning weigh-ins each week and compare two-week trends: about 0.25–0.75 kg less per week is a steady pace. If your weight stops falling for two weeks, trim grain a little more. If it falls faster than 1 kg a week, add the nuts top-up on lifting days.'
  :'Food labels, recipes and wearables give estimates. Average three morning weigh-ins each week and compare two-week trends. If your weight is dropping and you want to hold it steady, use an add-on or increase grain portions. If it rises beyond your intended trend, step back down.';
 return head('Meals',segments('plan'))+
 '<section id="weekly"><div class="picker">'+weekButtons()+dayButtons('day',day)+'</div>'+
 '<p class="secondary menu-line">'+menus[week].name+(lean?' · lean-out portions':'')+(extras.length?' · with add-on':'')+'</p>'+
 '<div class="stats"><div class="stat"><strong data-energy>'+kcal.toLocaleString()+'</strong><small>kcal</small></div><div class="stat"><strong>'+protein+' g</strong><small>protein</small></div><div class="stat"><strong>'+sodium+' mg</strong><small>sodium</small></div></div>'+
 '<div class="meal-grid daily-meals">'+ids.map((id,i)=>card(id,slots[plannedSlots[i]])).join('')+extras.map(id=>card(id,'Daily add-on')).join('')+'</div>'+
 '<div class="meal-options"><div><label for="breakfast-swap">Breakfast</label><select id="breakfast-swap">'+readyRecipes.map(r=>'<option value="'+r.id+'" '+(ids[0]===r.id?'selected':'')+'>'+r.name+'</option>').join('')+'</select></div>'+
 '<div><label for="addon-select">Daily add-on</label><select id="addon-select">'+Object.keys(addOnPlans).map(key=>'<option value="'+key+'" '+(addOn===key?'selected':'')+'>'+addOnLabels[key]+(key==='none'?'':' · +'+sums(addOnPlans[key])[0]+' kcal')+'</option>').join('')+'</select></div></div></section>'+
 fold('portions','Portions and calories',planCalories(ids,kcal)+'<p>'+portionNote+'</p><p>For resistance training'+(lean?' while losing fat':'')+', '+proteinReference+' is a practical reference. '+(lean?'A higher intake helps you keep muscle in a calorie deficit.':'Gains tend to level off around that intake.')+' If you have kidney disease, ask your clinician what protein intake suits you. Replace the generic dahi, paneer, tofu, milk and roasted edamame values with your own labels in <a href="#settings">Settings</a>.</p><p>Sodium excludes added salt. A quarter teaspoon of salt adds about 580 mg of sodium. <a href="https://pubmed.ncbi.nlm.nih.gov/28698222/">Protein and resistance training review</a> · <a href="https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/sodium/how-much-sodium-should-i-eat-per-day">AHA sodium guidance</a></p>');
}
function library(){
 return head('Meals',segments('plan'))+'<input id="search" class="filter" type="search" aria-label="Find a recipe or ingredient" placeholder="Search recipes or ingredients"><div id="recipe-results" class="meal-grid" aria-live="polite"></div>';
}
function results(){
 const found=Object.values(recipes).filter(r=>(r.name+' '+r.items.map(([id])=>foods[id][0]).join(' ')).toLowerCase().includes(query.trim().toLowerCase()));
 document.querySelector('#recipe-results').innerHTML=found.length?found.map(r=>card(r.id)).join(''):'<p>No recipes match your search.</p>';
}
function prep(){
 const count=prepDays, totals=groceryTotals(week,count);
 const checked=groceries[week]||{};
 let weeklyDahi=0, breakfastDahi=0;
 for(let d=0;d<7;d++)idsFor(week,d).forEach((id,i)=>{const grams=recipes[id].items.find(([key])=>key==='dahi')?.[1]||0;weeklyDahi+=grams;if(!i)breakfastDahi+=grams});
 const items=Object.entries(totals).sort((a,b)=>foods[a[0]][0].localeCompare(foods[b[0]][0]));
 return head('Meals',segments('plan'))+
 '<div class="picker">'+weekButtons()+'<div class="inline-select"><label for="prep-days">List for</label><select id="prep-days"><option value="3" '+(count===3?'selected':'')+'>Mon–Wed</option><option value="7" '+(count===7?'selected':'')+'>Full week</option></select></div></div>'+
 '<section class="panel"><div class="card-head"><h2>Shopping list</h2><span class="fine" data-grocery-count>'+groceryCount(items.filter(([key])=>checked[key]).length,items.length)+'</span></div>'+
 '<p class="secondary">'+menus[week].name+' · '+(count===7?'full week':'Mon–Wed')+' · one person</p><div class="checklist">'+items.map(([key,g])=>'<label><input type="checkbox" data-grocery="'+key+'" '+(checked[key]?'checked':'')+'> '+foods[key][0]+' · '+g+' g'+(key==='dahi'?' (start with about '+(Math.round(g*2/100)*100).toLocaleString()+' g curd)':'')+'</label>').join('')+'</div></section>'+
 fold('prep-guide','Batch-cooking plan','<p>Grains and beans listed as cooked are weighed after cooking. The list shows strained dahi yield and includes your daily add-on.</p><ol><li><strong>Sunday.</strong> Rinse quinoa and cook it using the packet directions. Weigh it cooked and portion it for the first few lunches and dinners. Batch the dal or rajma and use no-salt-added canned beans when time is tight. Measure any salt you add.</li><li><strong>Pack breakfast as you go.</strong> Portion plain dahi and fruit. Pack the almonds, walnuts and cashews together, or measure the roasted edamame into a separate dry container. Add the topping just before eating. If you carry dahi, milk or chana to work, use an insulated bag with an ice pack.</li><li><strong>Chill cooked meals promptly.</strong> Refrigerate in shallow containers within two hours at 4°C or colder, or within one hour when the room is above 32°C. Cool rice promptly and freeze portions you won’t eat within a day. Freeze other cooked portions you won’t use within 3–4 days.</li><li><strong>Wednesday.</strong> Batch grains or beans for the rest of the week. Reheat cooked leftovers to 74°C. Air-fry or stir-fry your tofu when you want crisp edges.</li></ol><a href="https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety">USDA leftovers guidance</a>')+
 fold('dahi-guide','Homemade strained dahi','<p>This menu week uses about '+(Math.round(weeklyDahi/100)/10).toLocaleString()+' kg of strained dahi, or roughly '+(Math.round(weeklyDahi*2/1000*2)/2).toLocaleString()+' kg of curd before straining. To cut prep, use plain Greek yogurt or skyr for the breakfasts (about '+(Math.round(breakfastDahi/100)/10).toLocaleString()+' kg) and keep homemade dahi for the cooked meals.</p><ol><li>To set curd, warm pasteurized or boiled milk until lukewarm, stir in a spoonful of plain curd with active cultures and leave it covered at room temperature for 6–10 hours until set. This step is meant to happen at room temperature. Refrigerate the curd as soon as it sets. Discard a batch that smells off or shows pink, orange or fuzzy growth.</li><li>For thick dahi, start with about 750 g of fully chilled curd. Use clean equipment.</li><li>Set the clean strainer over a bowl with room for the liquid. Add the curd, cover it and refrigerate at 4°C or below.</li><li>Drain 4–8 hours for thick dahi. Weigh the yield and repeat as needed. For a realistic estimate, use your milk label and record your batch yield. Straining also removes some protein in the whey.</li><li>Store covered in the fridge, use within 3–4 days of making the curd and scoop with a clean spoon. Stir in mint, roasted cumin or lemon when serving.</li></ol>');
}
const groceryCount=(done,total)=>done+' of '+total+' checked';
function setCount(date){
 return Object.values(workoutSets[date]||{}).reduce((sum,sets)=>sum+sets.length,0);
}
function setHistory(date,key){
 const sets=(workoutSets[date]?.[key]||[]).filter(validSet);
 if(!sets.length)return '';
 return '<ol>'+sets.map(({reps,kg})=>'<li>'+reps+' reps · '+(kg===null&&key!=='pullUp'?'Body weight':loadText(key,kg))+'</li>').join('')+'</ol>'+
 '<button class="button" type="button" data-undo-set="'+key+'" data-workout-date="'+date+'">Undo last set</button>';
}
function sessionsBefore(key,date){
 return Object.keys(workoutSets).filter(day=>day<date&&workoutSets[day][key]?.some(validSet)).sort().reverse();
}
function repRange(key){
 const match=lifts[key].reps.match(/×\s*(\d+)–(\d+)/);
 return match?[Number(match[1]),Number(match[2])]:null;
}
// Assisted pull-ups add 1–2 reps a session from 3–4. At 10 reps on every set, less assistance resets the goal.
const pullUpTop=10;
function pullUpGoal(date){
 const last=sessionsBefore('pullUp',date)[0];
 if(!last)return [3,4];
 const fewest=Math.min(...workoutSets[last].pullUp.filter(validSet).map(set=>set.reps));
 return fewest>=pullUpTop?[3,4]:[Math.min(fewest+1,pullUpTop),Math.min(fewest+2,pullUpTop)];
}
function liftTarget(key,date,twoSets){
 const reps=key==='pullUp'?lifts.pullUp.reps.replace(/\d+–\d+/,pullUpGoal(date).join('–')):lifts[key].reps;
 return twoSets?reps.replace(/^3 ×/,'2 ×'):reps;
}
const loadText=(key,kg)=>kg===null?(key==='pullUp'?'no assistance':'body weight'):kg+' kg'+(key==='pullUp'?' assistance':'');
function pullUpHint(date){
 const sessions=sessionsBefore('pullUp',date);
 if(!sessions.length)return '<p class="hint" data-progress-hint>First log for this lift. Choose assistance that lets you do 3–4 clean reps with 1–2 left. Add 1–2 reps each week.</p>';
 const sets=workoutSets[sessions[0]].pullUp.filter(validSet), [low,high]=pullUpGoal(date);
 const summary='Last time, '+shortDate.format(dateFrom(sessions[0]))+': '+sets.map(set=>set.reps+' reps with '+loadText('pullUp',set.kg)).join(', ')+'.';
 const next=sets.every(set=>set.reps>=pullUpTop)
  ?'Every set reached '+pullUpTop+' reps. Use the next lower assistance step and start again at 3–4 reps.'
  :'Keep the same assistance and aim for '+low+'–'+high+' reps per set this week.';
 return '<p class="hint" data-progress-hint>'+summary+' '+next+'</p>';
}
// Double progression: add reps across the range, then the smallest load step after two sessions at the top.
function progressHint(key,date){
 const gate=trainingGate(date);
 if(gate&&gate.level!=='ok')return '';
 if(key==='pullUp')return pullUpHint(date);
 const range=repRange(key);
 if(!range)return '';
 const [low,high]=range, sessions=sessionsBefore(key,date);
 if(maintenanceLifts.includes(key))return '<p class="hint" data-progress-hint>Keep two comfortable working sets at a steady load, with at least four reps left.</p>';
 if(!sessions.length)return '<p class="hint" data-progress-hint>First log for this lift. '+(key==='pushUp'?'Choose a bench, a racked bar or the floor so you can do '+low+' clean reps with 3–4 left in reserve. Leave the load blank.':'Choose a load you can lift for '+low+' clean reps with 3–4 left in reserve.')+'</p>';
 const setsOn=day=>workoutSets[day][key].filter(validSet);
 const topLoad=day=>{
  const sets=setsOn(day), load=sets[0].kg;
  return load>0&&sets.length>=2&&sets.every(set=>set.reps>=high&&set.kg===load)?load:null;
 };
 const [last,before]=sessions;
 const summary='Last time, '+shortDate.format(dateFrom(last))+': '+setsOn(last).map(({reps,kg})=>reps+(kg===null?' reps':' × '+kg+' kg')).join(', ')+'.';
 let next='Keep this load and add a rep where you can, working toward '+high+' on every set.';
 if(key==='pushUp'&&setsOn(last).every(set=>set.kg===null))next=setsOn(last).length>=2&&setsOn(last).every(set=>set.reps>=high)
  ?'Every set reached '+high+' reps. Use a lower support, or move from a bench to the floor, and start near '+low+' reps.'
  :'Keep the same support and add a rep where you can, working toward '+high+' on every set.';
 const load=topLoad(last);
 if(load!==null)next=before&&topLoad(before)===load
  ?'Every set reached '+high+' reps in your last two sessions. If you had 2–3 reps left, make the smallest load increase and start near '+low+' reps.'
  :'Every set reached '+high+' reps. Repeat this load once more with 2–3 reps left before adding weight.';
 return '<p class="hint" data-progress-hint>'+summary+' '+next+'</p>';
}
function lastSetFor(key,date){
 const current=workoutSets[date]?.[key]?.filter(validSet)||[];
 if(current.length)return current[current.length-1];
 const previous=sessionsBefore(key,date)[0];
 if(!previous)return null;
 const sets=workoutSets[previous][key].filter(validSet);
 return sets[sets.length-1];
}
function gateBanner(key,lifting){
 const gate=trainingGate(key);
 if(gate&&(gate.level==='exercise'||(gate.level==='lifting'&&lifting)))return '<div class="alert alert-stop" role="note" data-bp-check><strong>Blood pressure check</strong><p>'+gate.text+'</p></div>';
 if(gate?.level==='lifting')return '<p class="hint" data-bp-check>Your logged reading for this day is '+gate.reading+', above the lifting limit in Train safely. Contact your clinician.</p>';
 if(gate)return '<p class="hint hint-good" data-bp-check>'+gate.text+'</p>';
 if(lifting&&key===today)return '<p class="hint" data-bp-check>Before you lift, sit quietly for 5 minutes, measure your blood pressure and add it to the <a href="#today">Today check-in</a>.</p>';
 return '';
}
function liftCard(key,date,open,twoSets){
 const lift=lifts[key], media=exerciseImages[key], previous=lastSetFor(key,date);
 const target=liftTarget(key,date,twoSets);
 return '<details class="lift" data-lift="'+key+'"'+(open?' open':'')+'><summary>'+lift.name+' <span>'+target+'</span></summary>'+
 '<div class="lift-content"><div class="set-record">'+progressHint(key,date)+'<form class="set-form" data-set-lift="'+key+'" data-workout-date="'+date+'">'+
 '<label>Reps<input name="reps" type="number" inputmode="numeric" min="1" max="100" step="1" required placeholder="'+(previous?.reps??'')+'"></label>'+
 '<label>'+(key==='pullUp'?'Assistance in kg':'Load in kg')+'<input name="load" type="number" inputmode="decimal" min="0" max="500" step="any" value="'+(previous?.kg??'')+'"></label>'+
 '<button class="button primary" type="submit">Save set</button><button class="button" type="button" data-start-rest="'+key+'">Start rest</button></form>'+
 '<div class="set-history" aria-live="polite">'+setHistory(date,key)+'</div></div>'+
 '<details class="how-to"><summary>How to do it</summary><div class="how-to-body"><div class="lift-instructions"><p class="secondary">'+lift.focus+' · Rest '+lift.rest+'</p><ol>'+
 lift.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol><a href="'+lift.guide+'" target="_blank" rel="noopener">Exercise reference</a></div>'+
 '<section class="rep-viewer" aria-label="'+lift.name+' demonstration"><canvas width="720" height="390" role="img" aria-label="Rotatable movement model for '+lift.name+'"></canvas>'+
 '<div class="rep-controls"><button type="button" class="button primary" data-rep-play aria-pressed="false">Play rep</button>'+
 '<label>Rep position<input type="range" min="0" max="100" value="0" data-rep-position></label>'+
 '<label>Camera angle<input type="range" min="-180" max="180" value="0" data-rep-angle></label></div></section>'+
 '<details class="reference-photos"><summary>Form images and credits</summary><figure><div class="exercise-frames">'+
 media.frames.map(frame=>'<a href="'+frame.source+'" target="_blank" rel="noopener"><img src="'+frame.src+'" width="'+frame.width+'" height="'+frame.height+'" alt="'+frame.alt+'" loading="lazy"></a>').join('')+
 '</div><figcaption class="fine">Images by '+media.author+' · <a href="'+media.licenseUrl+'" target="_blank" rel="noopener">'+media.license+'</a></figcaption></figure></details></div></details></div></details>';
}
function gym(){
 const date=offset(gymMonday,gymDay), dateId=dateKey(date), workout=workoutForDate(date);
 const done=log[dateId]?.[workoutSlot]==='done';
 const weekCards=days.map((name,i)=>{
  const date=offset(gymMonday,i), session=workoutForDate(date);
  const shifted=i===0&&tuesdayStarts.includes(dateKey(offset(date,1)));
  return '<button class="day workout-day" type="button" data-gym="'+i+'" aria-pressed="'+(i===gymDay)+'"><strong>'+name+' '+date.getDate()+'</strong><span>'+(shifted?'Moved to Tue':session.label)+'</span></button>';
 }).join('');
 const week12=programWeek(date);
 let phase='Start your program on <a href="#today">Today</a> or in <a href="#settings">Settings</a>.';
 if(week12!==null){
  if(week12<1)phase='Your program starts on '+shortDate.format(dateFrom(programStart))+'.';
  else phase='Program week '+week12+' · '+(twoSetWeek(week12)?'Two sets per lift, with 3–4 clean reps in reserve.':'Do the sets listed. Add reps first, then load.')+(week12%12===0?' Review your last 12 weeks with the training guide.':'');
 }
 return head('Gym','<button class="button" data-workout-today>Today</button>')+
 '<p class="secondary page-lead" data-program-week>Week of '+shortDate.format(gymMonday)+' · '+phase+'</p><div class="workout-week" aria-label="Weekly workouts">'+weekCards+'</div>'+
 '<div class="section-title workout-heading"><div><h2>'+workout.name+'</h2><p class="secondary">'+dayDate.format(date)+' · '+workout.duration+(workout.lifts.length?' · <span data-set-count>'+setCount(dateId)+' sets logged</span>':'')+'</p></div>'+
 '<div class="actions"><button class="button" data-log-workout="'+dateId+'">Open in calendar</button><button class="button primary" data-finish-workout="'+dateId+'" '+(done?'disabled':'')+'>'+(done?'Workout done':'Mark workout done')+'</button></div></div>'+
 (tuesdayStarts.includes(dateId)?'<p class="hint">Upper A is scheduled for this Tuesday to start your program.</p>':'')+
 (tuesdayStarts.includes(dateKey(offset(date,-1)))&&workout.lifts.includes('cableCurl')?'<p class="hint" data-light-arms>You trained Upper A yesterday, so keep today’s arm sets light, with 3–4 reps in reserve.</p>':'')+
 gateBanner(dateId,workout.lifts.length>0)+(workout.lifts.length?(workout.note?'<p class="secondary">'+workout.note+'</p>':'')+workout.lifts.map((key,i)=>liftCard(key,dateId,i===0,twoSetWeek(week12))).join(''):'<section class="panel"><p>'+workout.detail+'</p></section>')+
 '<p class="safety-line"><strong>Train safely.</strong> Skip lifting if your resting reading is above 160/100 mm Hg and skip exercise above 180/110. Stop if you feel dizzy. Call emergency services for chest pain or stroke symptoms.</p>'+
 fold('gym-guide','Training guide','<h3>Progression</h3><p>Warm up with 5–10 minutes of easy walking and a light set for your first press and pull. Cool down gradually. Enter load per dumbbell or as shown on the machine, and leave it blank for a body-weight set.</p><p><strong>Weeks 1–2.</strong> Do two working sets per exercise. Start at the low end of the range with 3–4 clean reps left. If week 1 felt easy, you can start the listed sets in week 2 from <a href="#settings">Settings</a>.</p><p><strong>From week 3.</strong> Do the sets listed for each lift. Add reps first. When every set reaches the top of the range twice with 2–3 reps left, make the smallest weight increase and start at the low end again. Finish arm, shoulder and ab sets 1–2 reps short of failure, never holding your breath.</p><p><strong>Pull-ups and push-ups.</strong> Start assisted pull-ups at 3–4 reps per set and add 1–2 reps a week. At 10 reps on every set, use less assistance and start again at 3–4. Do push-ups on a bench until 15 clean reps feel steady, then lower the support.</p><p><strong>Legs on Wednesday.</strong> Keep squats and Romanian deadlifts at two comfortable sets at a steady load, with at least four reps left. Build toward 150 minutes of moderate activity weekly. Walks can move to any day or be split into 10–15 minute blocks. While leaning out, aim for 8,000–10,000 steps a day.</p>'+
 '<h3>Track progress</h3><p>Average three morning weigh-ins a week. Measure your waist at the navel once a week after breathing out. Log loads and reps for each lift. Every four weeks, measure your relaxed upper arm and chest and take photos in the same light.</p><p><strong>Every 12 weeks.</strong> Compare your average weight, waist, photos and lifts with 12 weeks earlier. While leaning out, expect about 0.25–0.75 kg less each week, a smaller waist and the same or better reps and loads on presses, rows, pulldowns and curls. If you’re holding steady, aim for an average within about 1 kg of your start. Then choose your goal for the next 12 weeks in <a href="#settings">Settings</a>. Visible upper-body changes usually take several months.</p>'+
 '<h3>Train safely</h3><p>If you have high blood pressure, heart or kidney disease, or take blood pressure medicine, ask your clinician about a suitable effort and resting blood pressure limits before you start. Exhale during the effort and inhale as you return. Finish each set with reps in reserve. If you take a beta-blocker, use reps in reserve for lifting and the talk test for walking.</p><p><strong>Skip lifting and contact your clinician</strong> if your resting top number is above 160 or your bottom number is above 100 mm Hg. Skip exercise if your top number is above 180 or your bottom number is above 110. Stop if you feel dizzy or notice a racing or irregular heartbeat. <strong>Call emergency services</strong> for chest pain or pressure, severe shortness of breath, fainting, or stroke symptoms such as sudden weakness or trouble speaking.</p><a href="https://www.heart.org/en/health-topics/high-blood-pressure/changes-you-can-make-to-manage-high-blood-pressure/getting-active-to-control-high-blood-pressure">AHA exercise guidance</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/17638929/">AHA resistance exercise statement</a>');
}
function supplements(){
 const nutrients = [
  ['Vitamin B12', 'Milk, dahi and B12-fortified foods can help meet your needs. Vegetarian diets are often low in B12, so ask about a blood test. If intake or a test result is low, ask about a B12 supplement and the right dose.',
   'https://ods.od.nih.gov/factsheets/VitaminB12-Consumer/'],
  ['Vitamin D', 'Check labels for fortified milk or plant drinks. If intake is low or your clinician identifies a need, ask about vitamin D2 or vegetarian D3 and the dose that fits.',
   'https://ods.od.nih.gov/factsheets/VitaminD-Consumer/'],
  ['Iron', 'Pair dal, rajma or chana with lemon, guava or bell pepper to improve iron absorption. Take an iron supplement only if a clinician recommends it after reviewing your intake or bloodwork.',
   'https://ods.od.nih.gov/factsheets/Iron-Consumer/'],
  ['Calcium', 'Count milk, dahi and calcium-set tofu toward your intake. Check the tofu label. If your diet comes up short, ask whether a supplement makes sense.',
   'https://ods.od.nih.gov/factsheets/Calcium-Consumer/'],
  ['Omega-3 fats', 'Ground flaxseed, chia and walnuts provide omega-3 fats. Algae-based EPA and DHA are vegetarian options if you and your clinician decide a supplement is useful.',
   'https://ods.od.nih.gov/factsheets/Omega3FattyAcids-Consumer/']
 ];
 return head('Supplements')+
 '<section class="panel notice"><h2>Check your medications first</h2>'+
 '<p>Bring the supplement label to your clinician or pharmacist before starting if you take medication or have blood pressure or kidney concerns. Ask about creatine, stimulant pre-workouts, and potassium in electrolyte powders or salt substitutes. Some medications can raise blood potassium.</p>'+
 '<a href="https://ods.od.nih.gov/factsheets/Potassium-Consumer/">NIH guidance on potassium and medicines</a></section>'+
 '<div class="fold-list">'+fold('supp-creatine','Creatine monohydrate',
 '<p><strong>Optional for lifting.</strong> Creatine can help with repeated short, hard efforts such as lifting sets. It can raise scale weight through water retention.</p>'+
 '<p><strong>Typical adult amount if cleared.</strong> Take the agreed amount daily, including rest days. A common amount is 3–5 g a day. Mix plain creatine monohydrate into water or dahi. Choose a single-ingredient, third-party-tested product and check the label for added protein or stimulants.</p>'+
 '<p><strong>Kidney tests.</strong> Creatine can raise blood creatinine, a marker used to estimate kidney function. Tell whoever orders your blood tests that you take it.</p>'+
 '<a href="https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-HealthProfessional/">NIH exercise supplement guide</a>')+
 nutrients.map(([name,detail,source],i)=>fold('supp-'+i,name,'<p>'+detail+'</p><a href="'+source+'">NIH guide to '+name+'</a>')).join('')+'</div>';
}
function calorieResult(entry){
 return entry.intake!==null&&entry.burn!==null&&validCalories(entry)?balanceText(entry.intake,entry.burn):'Enter both totals to compare.';
}
function caloriesFromForm(form){
 const {intake,burn}=form.elements;
 return {intake:intake.value===''?null:intake.valueAsNumber,burn:burn.value===''?null:burn.valueAsNumber};
}
function calorieWeek(){
 const pairs=completedCalories().filter(entry=>entry.intake!==null&&entry.burn!==null);
 if(!pairs.length)return '<p class="fine">Enter both totals for a completed day to see a weekly comparison.</p>';
 const intake=averageCalories(pairs,'intake'), burn=averageCalories(pairs,'burn');
 const max=Math.max(intake,burn);
 return '<p class="fine">Daily averages from '+pairs.length+' of the last 7 completed days.</p>'+
 '<div class="calorie-chart">'+[['Eaten',intake],['Burned',burn]].map(([label,value])=>
  '<div class="calorie-row"><span>'+label+'</span><span class="calorie-bar" aria-hidden="true"><i style="width:'+Math.round(value/max*100)+'%"></i></span><strong>'+kcalText(value)+'</strong></div>'
 ).join('')+'</div><p class="fine">'+balanceText(intake,burn)+'</p>';
}
function caloriePanel(planned){
 const entry=calorieLog[selectedDate]??{intake:null,burn:null};
 return '<section id="calorie-panel" class="panel" tabindex="-1" aria-labelledby="calorie-title"><div class="card-head"><h2 id="calorie-title">Calories</h2><span class="fine">'+shortDate.format(dateFrom(selectedDate))+'</span></div>'+
 '<form id="calorie-form"><div class="set-form calorie-fields">'+
 '<label>Calories eaten (kcal)<input name="intake" type="number" min="0" step="1" inputmode="numeric" value="'+(entry.intake??'')+'"></label>'+
 '<label>Total calories burned (kcal)<input name="burn" type="number" min="1" step="1" inputmode="numeric" value="'+(entry.burn??'')+'"></label></div>'+
 '<output class="calorie-result" id="calorie-result">'+calorieResult(entry)+'</output>'+
 '<div class="actions"><button class="button primary" type="submit">Save calories</button><button class="button" type="button" data-use-plan="'+planned+'">Use plan estimate · '+kcalText(planned)+'</button></div>'+
 '<p class="fine" id="calorie-status" role="status"></p></form>'+
 '<details class="tips"><summary>Where to find these numbers</summary><p class="fine">In Apple Fitness, find <strong>Total</strong> below the Move chart for a completed day. It includes resting and active calories. Count all meals, snacks and drinks in the amount you ate.</p></details>'+
 '<div class="calorie-week"><h3>Last 7 completed days</h3>'+calorieWeek()+'</div></section>';
}
function tracker(){
 const first=new Date(month.getFullYear(),month.getMonth(),1,12);
 const last=new Date(month.getFullYear(),month.getMonth()+1,0,12);
 const date=dateFrom(selectedDate), current=log[selectedDate]||{};
 const {ids,mealSlots,previousPlan,w}=dayPlan(selectedDate);
 const addOns=datedAddOns(selectedDate,previousPlan);
 const planned=sums(ids.concat(addOns))[0];
 const monthLogs=Object.entries(log).filter(([key])=>key.slice(0,7)===dateKey(first).slice(0,7)).flatMap(([,entry])=>Object.values(entry));
 let cells=days.map(name=>'<span class="cal-head">'+name+'</span>').join('')+'<span></span>'.repeat(dayOf(first));
 for(let i=1;i<=last.getDate();i++){
  const key=dateKey(new Date(first.getFullYear(),first.getMonth(),i,12)), states=Object.values(log[key]||{});
  const done=states.filter(s=>s==='done').length, missed=states.filter(s=>s==='missed').length;
  const legacy=log[key]&&!log[key].scheduleVersion, requiredSlots=[...(legacy?[0,1,2,3]:plannedSlots),workoutSlot];
  const requiredDone=requiredSlots.filter(slot=>log[key]?.[slot]==='done').length;
  const extra=[calorieLog[key]&&'calories logged',checkins[key]&&'check-in logged'].filter(Boolean);
  cells+='<button class="cal-day" data-date="'+key+'" aria-label="'+longDate.format(dateFrom(key))+', '+done+' done, '+missed+' missed'+extra.map(text=>', '+text).join('')+'" aria-pressed="'+(key===selectedDate)+'" '+(key===today?'aria-current="date"':'')+'>'+
   '<span class="day-num'+(key>today?' future':'')+'" style="--p:'+Math.round(requiredDone/requiredSlots.length*100)+'">'+i+'</span><span class="marks" aria-hidden="true">'+(missed?'<i class="red"></i>':'')+(calorieLog[key]?'<i class="calorie-mark"></i>':'')+(checkins[key]?'<i class="checkin-mark"></i>':'')+'</span></button>';
 }
 const tasks=[...ids.map((id,i)=>[mealSlots[i],slots[mealSlots[i]],recipes[id].name]),[workoutSlot,'Workout',workoutForDate(date).name],
  ...addOns.map(id=>[addOnSlots[id],addOnLabels[id==='nutstopup'?'nuts':'milk']+' add-on',recipes[id].name])];
 const monthDone=monthLogs.filter(s=>s==='done').length, monthMissed=monthLogs.filter(s=>s==='missed').length;
 return head('Progress',segments('progress'))+
 '<div class="tracker-layout"><section class="panel"><div class="section-title"><h2>'+fmt.format(month)+'</h2><div class="actions"><button class="button" data-month="-1" aria-label="Previous month">‹</button><button class="button" data-today>Today</button><button class="button" data-month="1" aria-label="Next month">›</button></div></div><div class="calendar">'+cells+'</div>'+
 '<p class="fine cal-legend"><span class="month-summary">'+monthDone+' done · '+monthMissed+' missed</span><span aria-hidden="true"><i class="red"></i>Missed</span><span aria-hidden="true"><i class="calorie-mark"></i>Calories</span><span aria-hidden="true"><i class="checkin-mark"></i>Check-in</span></p></section>'+
 '<section class="panel"><h2>'+dayDate.format(date)+'</h2><p class="secondary">Week '+(w+1)+' · '+menus[w].name+'</p><div class="tracker-items">'+tasks.map(([i,slot,title])=>'<div class="tracker-item"><div><small class="secondary">'+slot+'</small><strong>'+title+'</strong></div><div class="actions"><button class="status" data-task="'+i+'" data-status="done" aria-label="Mark '+slot.toLowerCase()+' done" aria-pressed="'+(current[i]==='done')+'">Done</button><button class="status" data-task="'+i+'" data-status="missed" aria-label="Mark '+slot.toLowerCase()+' missed" aria-pressed="'+(current[i]==='missed')+'">Missed</button></div></div>').join('')+'</div>'+
 '<div class="actions day-actions"><button class="button" data-open-workout="'+selectedDate+'">View workout</button><button class="button" data-calorie-panel>Log calories</button></div></section></div>'+caloriePanel(planned)+
 fold('day-checkin','Check-in','<div>'+checkinForm(selectedDate)+'</div>','<small>'+checkinSummary(selectedDate)+'</small>');
}
function checkinForm(key){
 const entry=checkins[key]||{};
 const field=(name,label,attrs)=>'<label>'+label+'<input name="'+name+'" type="number" '+attrs+' value="'+(entry[name]??'')+'"></label>';
 return '<form class="checkin-form" data-checkin="'+key+'"><div class="field-grid">'+
  field('weight','Weight (kg)','inputmode="decimal" min="20" max="400" step="0.1"')+
  field('waist','Waist (cm)','inputmode="decimal" min="30" max="250" step="0.1"')+
  '<fieldset class="bp-fields"><legend>Blood pressure (mm Hg)</legend><div>'+
  field('systolic','Top (systolic)','inputmode="numeric" min="60" max="260" step="1"')+'<span aria-hidden="true">/</span>'+
  field('diastolic','Bottom (diastolic)','inputmode="numeric" min="30" max="160" step="1"')+'</div></fieldset>'+
  field('minutes','Active minutes','inputmode="numeric" min="0" max="1440" step="1"')+'</div>'+
  '<details class="measurement-fields"'+(['chest','leftArm','rightArm'].some(key=>entry[key]!==undefined)?' open':'')+'><summary>Chest and arm measurements</summary><div class="field-grid">'+
  ['chest','leftArm','rightArm'].map(key=>field(key,measurements[key]+' (cm)','inputmode="decimal" min="'+checkinFields[key][0]+'" max="'+checkinFields[key][1]+'" step="0.1"')).join('')+
  '</div><p class="fine">Measure chest across the fullest part and each upper arm at its midpoint while relaxed. Use the same tape placement and time of day each time.</p></details>'+
  '<div class="actions"><button class="button primary" type="submit">Save check-in</button></div><p class="checkin-status" role="status"></p>'+
  '<details class="tips"><summary>How to measure</summary><p class="fine">Log moderate activity you actually did, such as brisk walking. Weigh yourself in the morning after using the toilet. For blood pressure, sit with your back supported, feet flat and arm at heart height. Rest for 5 minutes, take two readings a minute apart and enter the average. <a href="https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home">AHA home monitoring guide</a></p></details></form>';
}
function checkinSummary(key){
 const entry=checkins[key];
 if(!entry)return 'Not logged yet';
 const parts=[Number.isFinite(entry.weight)&&kgText(entry.weight),Number.isFinite(entry.systolic)&&entry.systolic+'/'+entry.diastolic+' mm Hg',Number.isFinite(entry.minutes)&&entry.minutes+' min active'].filter(Boolean);
 return parts.length?parts.join(' · '):'Measurements logged';
}
function checkinMessage(entry){
 if(!Number.isFinite(entry.systolic))return 'Check-in saved.';
 const [,label]=bpCategory(entry.systolic,entry.diastolic);
 if(entry.systolic>180||entry.diastolic>120)return 'Check-in saved. This reading is in the severe range.'+severeText;
 if(entry.diastolic>110)return 'Check-in saved. This reading is above the exercise limit. Skip exercise and contact your clinician.';
 if(entry.systolic>160||entry.diastolic>100)return 'Check-in saved. This reading is above the lifting limit, so skip lifting and contact your clinician.';
 return 'Check-in saved. '+label+'. Categories describe averages of several readings, so follow the targets your clinician sets.';
}
const partOfDay=hour=>hour<5?'night':hour<12?'morning':hour<17?'afternoon':hour<21?'evening':'night';
const greetings={morning:'Good morning',afternoon:'Good afternoon',evening:'Good evening',night:'Hello'};
function todayTargets(){
 const {ids,mealSlots,previousPlan}=dayPlan(today), entry=log[today]||{}, weight=bodyWeight();
 const done=mealSlots.map(slot=>entry[slot]==='done');
 const addOns=datedAddOns(today,previousPlan), eaten=ids.filter((_,i)=>done[i]).concat(addOns.filter(id=>entry[addOnSlots[id]]==='done'));
 return [
  {key:'meals',label:'Meals',value:done.filter(Boolean).length,goal:mealSlots.length,unit:''},
  {key:'protein',label:'Protein',value:sums(eaten)[1],goal:weight?Math.round(weight*proteinPerKg()):sums(ids.concat(addOns))[1],unit:' g'},
  {key:'move',label:'Active this week',value:weekMinutes(mondayOf(dateFrom(today))),goal:150,unit:' min'}
 ];
}
function targetMeters(targets){
 const shares=targets.map(target=>target.goal>0?Math.min(100,Math.round(target.value/target.goal*100)):0);
 const from=targetsShown||shares.map(()=>0);
 targetsShown=shares;
 return '<div class="target-list">'+targets.map(({key,label,value,goal,unit},i)=>
  '<div class="target tone-'+key+'"><div class="target-label"><span>'+label+'</span><strong>'+value.toLocaleString()+' <small>/ '+goal.toLocaleString()+unit+'</small></strong></div>'+
  '<div class="target-track" role="progressbar" aria-label="'+label+'" aria-valuemin="0" aria-valuemax="'+Math.max(1,goal)+'" aria-valuenow="'+Math.min(value,goal)+'" aria-valuetext="'+value+' of '+goal+unit+'"><span style="--from:'+from[i]+'%;width:'+shares[i]+'%"></span></div></div>'
 ).join('')+'</div>';
}
function taskRow(slot,label,title,meta,open,done){
 return '<li class="task'+(done?' is-done':'')+'"><button class="check" type="button" data-today-task="'+slot+'" aria-pressed="'+done+'" aria-label="'+(slot>workoutSlot?title:label)+' done">'+
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.5 12.5 3.6 3.6L17.5 8.7"/></svg></button>'+
  '<button class="task-main" type="button" '+open+'><small>'+label+'</small><strong>'+title+'</strong><span>'+meta+'</span></button></li>';
}
function tile(icon,tone,title,value,caption,action){
 const link=action[0]==='#';
 return (link?'<a class="tile tone-'+tone+'" href="'+action+'">':'<button type="button" class="tile tone-'+tone+'" '+action+'>')+
  '<span class="tile-icon">'+svg(icon)+'</span><span class="tile-title">'+title+'</span><strong class="tile-value">'+value+'</strong><span class="tile-caption">'+caption+'</span>'+(link?'</a>':'</button>');
}
function summary(){
 const date=dateFrom(today), part=partOfDay(new Date().getHours()), week12=programWeek(date);
 const {ids,mealSlots,previousPlan}=dayPlan(today), entry=log[today]||{}, workout=workoutForDate(date);
 const sub=[menus[weekOf(date)].name,week12>=1?'Program week '+week12:null,bodyGoal==='lean'?'Lean out':null].filter(Boolean).join(' · ');
 const trend=weightTrend(), bp=latest('systolic'), days=streak();
 const yesterday=dateKey(offset(date,-1));
 const relative=key=>key===today?'today':key===yesterday?'yesterday':shortDate.format(dateFrom(key));
 const pairs=completedCalories().filter(item=>item.intake!==null&&item.burn!==null);
 const balance=pairs.length?averageCalories(pairs,'intake')-averageCalories(pairs,'burn'):null;
 const category=bp&&bpCategory(bp.entry.systolic,bp.entry.diastolic);
 let weightCaption='Log a morning weigh-in';
 if(trend)weightCaption=trend.change===null?'7-day average of '+trend.count+' weigh-in'+(trend.count===1?'':'s')
  :Math.abs(trend.change)<0.25?'Steady vs last week':(trend.change<0?'↓ ':'↑ ')+Math.abs(trend.change).toFixed(1)+' kg vs last week';
 const tiles=[
  tile('scale','neutral','Weight',trend?kgText(trend.now):'—',weightCaption,'data-focus-checkin="weight"'),
  tile('heart',category?category[0]:'neutral','Blood pressure',bp?bp.entry.systolic+'/'+bp.entry.diastolic:'—',bp?category[1]+' · '+relative(bp.date):'Log a resting reading','data-focus-checkin="systolic"'),
  tile('flame','meals','Calories',balance===null?'—':(balance>0?'+':balance<0?'−':'')+kcalText(Math.abs(balance)),balance===null?'Log yesterday’s totals':bodyGoal==='lean'?'vs burn · aim for about −'+leanDeficit:'Average vs estimated burn','data-open-date="'+yesterday+'"'),
  tile('streak','protein','Meal streak',days+' day'+(days===1?'':'s'),'Every meal marked done','#tracker')
 ];
 return '<header class="today-head sky-'+part+'"><div><p class="eyebrow">'+dayDate.format(date)+'</p><h1>'+greetings[part]+'</h1><p class="today-sub">'+sub+'</p>'+
  (programStart?'':'<button type="button" class="button start-program" data-restart-program>Start today</button><p id="program-status" role="status"></p>')+'</div>'+
  '<a class="avatar-link" href="#settings" aria-label="Profile and settings">'+svg('settings')+'</a></header>'+
  '<div class="dash-pair"><section class="card targets-card" aria-labelledby="targets-title"><div class="card-head"><h2 id="targets-title">Today’s progress</h2><a class="card-link" href="#progress">View progress</a></div>'+
  targetMeters(todayTargets())+'</section>'+
  '<section class="card" aria-labelledby="today-plan-title"><div class="card-head"><h2 id="today-plan-title">Today’s plan</h2><a class="card-link" href="#plan">All meals</a></div><ul class="task-list">'+
  ids.map((id,i)=>{const slot=mealSlots[i], r=recipes[id];return taskRow(slot,slots[slot],r.name,r.nutrition[0]+' kcal · '+r.nutrition[1]+' g protein','data-recipe="'+id+'"',entry[slot]==='done')}).join('')+
  taskRow(workoutSlot,'Workout',workout.name,workout.duration,'data-open-workout="'+today+'"',entry[workoutSlot]==='done')+
  datedAddOns(today,previousPlan).map(id=>{const r=recipes[id];return taskRow(addOnSlots[id],'Add-on',r.name,r.nutrition[0]+' kcal · '+r.nutrition[1]+' g protein','data-recipe="'+id+'"',entry[addOnSlots[id]]==='done')}).join('')+'</ul></section></div>'+
  '<div class="tile-grid">'+tiles.join('')+'</div>'+
  '<details class="fold checkin-card" id="checkin"'+openAttr('checkin')+'><summary>Daily check-in<small>'+checkinSummary(today)+'</small></summary><div class="fold-body">'+checkinForm(today)+'</div></details>';
}
const numberText=(value,decimals)=>value.toLocaleString(undefined,{minimumFractionDigits:decimals,maximumFractionDigits:decimals});
function niceStep(span){
 const raw=Math.max(span,1e-6)/3, power=10**Math.floor(Math.log10(raw)), n=raw/power;
 return (n<=1?1:n<=2?2:n<=5?5:10)*power;
}
const chartData=data=>JSON.stringify(data).replace(/"/g,'&quot;');
function chartTable(head,rows,label='Show data'){
 return '<details class="chart-data"><summary>'+label+'</summary><table><thead><tr>'+head.map(cell=>'<th scope="col">'+cell+'</th>').join('')+'</tr></thead><tbody>'+
  rows.map(cells=>'<tr>'+cells.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></details>';
}
// One y-axis per chart. The crosshair snaps to the nearest logged date; the table view repeats every value.
function lineChart(title,unit,series,guides,decimals,note,days=28){
 const start=offset(dateFrom(today),1-days), dates=[...new Set(series.flatMap(item=>item.points.map(([key])=>key)))].sort();
 const legend=series.length>1?'<span class="chart-legend">'+series.map(item=>'<span><i class="key key-'+item.cls+'"></i>'+item.name+'</span>').join('')+'</span>':'';
 const caption='<figcaption><strong>'+title+'</strong> <span class="fine">'+unit+'</span>'+legend+'</figcaption>';
 if(!dates.length)return '<figure class="chart">'+caption+'<p class="chart-empty fine">No entries in the last '+days/7+' weeks.</p></figure>';
 const values=series.flatMap(item=>item.points.map(([,value])=>value)).concat(guides.map(([value])=>value));
 let min=Math.min(...values), max=Math.max(...values);
 if(max-min<2){min-=1;max+=1}
 const step=niceStep(max-min);
 min=Math.floor(min/step)*step;max=Math.ceil(max/step)*step;
 const W=320,H=150,L=34,R=40,T=10,B=22;
 const x=key=>L+Math.round((dateFrom(key)-start)/864e5)/(days-1)*(W-L-R);
 const y=value=>T+(max-value)/(max-min)*(H-T-B);
 let plot='';
 for(let value=min;value<=max+step/2;value+=step)plot+='<line class="grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(value)+'" y2="'+y(value)+'"/><text x="'+(L-6)+'" y="'+(y(value)+3.5)+'" text-anchor="end">'+numberText(value,step<1?1:0)+'</text>';
 for(const [value,label] of guides)plot+='<line class="guide" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(value)+'" y2="'+y(value)+'"/><text class="guide-label" x="'+(W-R-2)+'" y="'+(y(value)-4)+'" text-anchor="end">'+label+'</text>';
 plot+='<text x="'+L+'" y="'+(H-5)+'">'+shortDate.format(start)+'</text><text x="'+(W-R)+'" y="'+(H-5)+'" text-anchor="end">'+shortDate.format(dateFrom(today))+'</text>';
 for(const item of series){
  const points=item.points.map(([key,value])=>[x(key),y(value),value]);
  if(points.length>1)plot+='<polyline class="line key-'+item.cls+'" points="'+points.map(([px,py])=>px+','+py).join(' ')+'"/>';
  const [px,py,value]=points[points.length-1]||[];
  if(points.length)plot+='<circle class="dot key-'+item.cls+'" cx="'+px+'" cy="'+py+'" r="4"/><text class="end-label" x="'+(px+8)+'" y="'+(py+4)+'">'+numberText(value,decimals)+'</text>';
 }
 plot+='<g class="hover"><line class="crosshair" x1="0" x2="0" y1="'+T+'" y2="'+(H-B)+'"/>'+series.map(item=>'<circle class="hover-dot key-'+item.cls+'" r="5"/>').join('')+'</g>';
 const rows=dates.map(key=>[shortDate.format(dateFrom(key)),x(key),series.map(item=>item.points.find(([date])=>date===key)?.[1]??null),series.map(item=>{const point=item.points.find(([date])=>date===key);return point?y(point[1]):null})]);
 const last=dates[dates.length-1];
 const summaryText=title+', '+dates.length+' reading'+(dates.length===1?'':'s')+' in the last '+days/7+' weeks. Latest on '+shortDate.format(dateFrom(last))+': '+series.map(item=>item.name+' '+numberText(item.points.find(([date])=>date===last)?.[1]??NaN,decimals)).join(', ')+' '+unit+'.';
 return '<figure class="chart">'+caption+'<div class="chart-plot" role="group" tabindex="0" aria-label="'+summaryText+' Use the arrow keys to read each value." data-chart="'+chartData({unit,decimals,names:series.map(item=>item.name),rows})+'">'+
  '<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+plot+'</svg><div class="chart-tip" aria-live="polite"></div></div>'+(note?'<p class="fine">'+note+'</p>':'')+
  chartTable(['Date',...series.map(item=>item.name+' ('+unit+')')],dates.map(key=>[shortDate.format(dateFrom(key)),...series.map(item=>{const point=item.points.find(([date])=>date===key);return point?numberText(point[1],decimals):'—'})]))+'</figure>';
}
function minutesChart(weeks){
 const W=320,H=150,L=34,R=12,T=16,B=22, goal=150;
 const top=Math.ceil(Math.max(goal,...weeks.map(([,minutes])=>minutes))/50)*50;
 const step=top<=200?50:niceStep(top);
 const y=value=>T+(top-value)/top*(H-T-B), slot=(W-L-R)/weeks.length, width=Math.min(24,slot*.56), base=y(0);
 let plot='';
 for(let value=0;value<=top+step/2;value+=step)plot+='<line class="grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(value)+'" y2="'+y(value)+'"/><text x="'+(L-6)+'" y="'+(y(value)+3.5)+'" text-anchor="end">'+value+'</text>';
 const rows=weeks.map(([key,minutes],i)=>{
  const left=L+slot*i+(slot-width)/2, height=base-y(minutes), r=Math.min(4,height);
  if(minutes>0)plot+='<path class="bar key-move" data-i="'+i+'" d="M'+left+' '+base+'V'+(base-height+r)+'Q'+left+' '+(base-height)+' '+(left+r)+' '+(base-height)+'H'+(left+width-r)+'Q'+(left+width)+' '+(base-height)+' '+(left+width)+' '+(base-height+r)+'V'+base+'Z"/>';
  plot+='<text x="'+(left+width/2)+'" y="'+(H-5)+'" text-anchor="middle">'+shortDate.format(dateFrom(key))+'</text>';
  if(i===weeks.length-1)plot+='<text class="end-label" x="'+(left+width/2)+'" y="'+(base-height-5)+'" text-anchor="middle">'+minutes+'</text>';
  return ['Week of '+shortDate.format(dateFrom(key)),left+width/2,[minutes],[base-height]];
 });
 plot+='<line class="guide" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(goal)+'" y2="'+y(goal)+'"/><text class="guide-label" x="'+(W-R)+'" y="'+(y(goal)-4)+'" text-anchor="end">150 goal</text>';
 const current=weeks[weeks.length-1][1];
 return '<figure class="chart"><figcaption><strong>Active minutes</strong> <span class="fine">per week</span></figcaption>'+
  '<div class="chart-plot chart-bars" role="group" tabindex="0" aria-label="Active minutes per week for the last 6 weeks. This week so far: '+current+' of 150 minutes. Use the arrow keys to read each week." data-chart="'+chartData({unit:'min',decimals:0,names:['Active'],rows})+'">'+
  '<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+plot+'</svg><div class="chart-tip" aria-live="polite"></div></div>'+
  chartTable(['Week','Active minutes'],weeks.map(([key,minutes])=>['Week of '+shortDate.format(dateFrom(key)),String(minutes)]))+'</figure>';
}
function trends(days=progressDays){
 const monday=mondayOf(dateFrom(today));
 const weeks=Array.from({length:6},(_,i)=>{const start=offset(monday,(i-5)*7);return [dateKey(start),weekMinutes(start)]});
 return '<section class="card" aria-labelledby="trends-title"><div class="card-head"><h2 id="trends-title">Weight and health</h2><button type="button" class="card-link" data-focus-checkin="weight">Log check-in</button></div><div class="chart-grid">'+
  lineChart('Weight','kg',[{name:'Weight',cls:'a',points:readings('weight',days)}],[],1,'',days)+
  lineChart('Blood pressure','mm Hg',[{name:'Top',cls:'a',points:readings('systolic',days)},{name:'Bottom',cls:'b',points:readings('diastolic',days)}],[[130,'130'],[80,'80']],0,
   'Dashed lines mark 130/80, a common treatment target. Follow the target your clinician sets.',days)+
  minutesChart(weeks)+'</div></section>';
}
function measurementTile(key,label){
 const points=readings(key,progressDays), first=points[0], recent=points[points.length-1];
 let caption='Log in a check-in';
 if(recent){
  const change=Math.round((recent[1]-first[1])*10)/10;
  caption=points.length<2?'Recorded '+shortDate.format(dateFrom(recent[0])):
   (change>0?'+':'')+numberText(change,1)+' cm since '+shortDate.format(dateFrom(first[0]));
 }
 return '<button type="button" class="measure-tile" data-measure="'+key+'" aria-pressed="'+(key===bodyMetric)+'">'+
  '<span>'+label+'</span><strong>'+(recent?numberText(recent[1],1)+' cm':'—')+'</strong><small>'+caption+'</small></button>';
}
function liftSummary(key,date){
 const sets=workoutSets[date][key].filter(validSet);
 const reps=sets.reduce((sum,set)=>sum+set.reps,0);
 const volume=sets.reduce((sum,set)=>sum+set.reps*(set.kg??0),0);
 // For assisted pull-ups, less assistance is the stronger set.
 const sign=key==='pullUp'?-1:1;
 const best=sets.reduce((best,set)=>{
  const load=sign*(set.kg??0), bestLoad=sign*(best.kg??0);
  return load>bestLoad||(load===bestLoad&&set.reps>best.reps)?set:best;
 });
 return {date,sets:sets.length,reps,volume,best};
}
function progress(){
 const end=dateKey(offset(dateFrom(today),1)), start=dateKey(offset(dateFrom(today),1-progressDays));
 const sessions=sessionsBefore(progressLift,end).filter(date=>date>=start).map(date=>liftSummary(progressLift,date));
 const points=sessions.filter(session=>session.best.kg>0).map(({date,best})=>[date,best.kg]).reverse();
 const label=measurements[bodyMetric];
 const assisted=progressLift==='pullUp';
 const formatSet=({reps,kg})=>assisted?reps+' reps · '+(kg>0?numberText(kg,1)+' kg assistance':'no assistance'):kg>0?numberText(kg,1)+' kg × '+reps:reps+' reps';
 const history=sessions.length?chartTable(['Date','Sets','Reps','Best set','kg × reps'],sessions.map(({date,sets,reps,best,volume})=>[
  shortDate.format(dateFrom(date)),String(sets),String(reps),formatSet(best),best.kg>0&&!assisted?numberText(volume,1):'—'
 ]),'Show session details'):'<p class="fine">Log sets in the gym to see your lift history.</p>';
 return head('Progress',segments('progress'))+
  '<div class="progress-filters"><label for="progress-days">Time range</label><select id="progress-days"><option value="28" '+(progressDays===28?'selected':'')+'>4 weeks</option><option value="84" '+(progressDays===84?'selected':'')+'>12 weeks</option></select></div>'+
  trends()+
  '<section class="card" aria-labelledby="measurement-title"><div class="card-head"><h2 id="measurement-title">Body measurements</h2><button type="button" class="card-link" data-focus-checkin="chest">Log measurements</button></div>'+
  (Object.keys(measurements).some(key=>readings(key,progressDays).length)
   ?'<div class="measure-grid">'+Object.entries(measurements).map(([key,name])=>measurementTile(key,name)).join('')+'</div>'+
    lineChart(label,'cm',[{name:label,cls:'a',points:readings(bodyMetric,progressDays)}],[],1,'',progressDays)
   :'<p class="secondary">No waist, chest or arm measurements in the last '+progressDays/7+' weeks.</p>')+'</section>'+
  '<section class="card" aria-labelledby="lift-history-title"><div class="card-head"><h2 id="lift-history-title">Lift history</h2><a class="card-link" href="#gym">Gym</a></div>'+
  '<div class="progress-filters"><label for="progress-lift">Exercise</label><select id="progress-lift">'+Object.entries(lifts).map(([key,lift])=>'<option value="'+key+'" '+(key===progressLift?'selected':'')+'>'+lift.name+'</option>').join('')+'</select></div>'+
  (points.length?(assisted?'<p class="fine">Lower assistance means a stronger pull-up.</p>'+lineChart('Least assistance','kg',[{name:'Assistance',cls:'a',points}],[],1,'',progressDays):lineChart('Top logged load','kg',[{name:'Load',cls:'a',points}],[],1,'',progressDays)):'')+
  history+'</section>';
}
function showChartPoint(plot,index){
 const data=JSON.parse(plot.dataset.chart), rows=data.rows;
 const i=Math.max(0,Math.min(rows.length-1,index));
 const [label,px,values,ys]=rows[i], svg=plot.querySelector('svg'), scale=svg.getBoundingClientRect().width/320;
 plot.dataset.index=i;
 plot.classList.add('active');
 const cross=plot.querySelector('.crosshair');
 if(cross){cross.setAttribute('x1',px);cross.setAttribute('x2',px)}
 plot.querySelectorAll('.hover-dot').forEach((dot,j)=>{
  if(ys[j]===null){dot.setAttribute('display','none');return}
  dot.removeAttribute('display');dot.setAttribute('cx',px);dot.setAttribute('cy',ys[j]);
 });
 plot.querySelectorAll('.bar').forEach(bar=>bar.classList.toggle('lifted',Number(bar.dataset.i)===i));
 const tip=plot.querySelector('.chart-tip');
 const heading=document.createElement('span');
 heading.className='tip-date';heading.textContent=label;
 tip.replaceChildren(heading,...values.map((value,j)=>{
  const row=document.createElement('span'), key=document.createElement('i'), number=document.createElement('strong');
  row.className='tip-row';key.className='key key-'+(plot.classList.contains('chart-bars')?'move':['a','b'][j]);
  number.textContent=value===null?'—':numberText(value,data.decimals)+' '+data.unit;
  row.append(key,number,data.names.length>1?' '+data.names[j]:'');
  return row;
 }));
 const width=plot.clientWidth, tipWidth=tip.offsetWidth;
 tip.style.left=Math.max(0,Math.min(width-tipWidth,px*scale-tipWidth/2))+'px';
}
function hideChartPoint(plot){
 plot.classList.remove('active');
 plot.querySelectorAll('.bar.lifted').forEach(bar=>bar.classList.remove('lifted'));
}
function bindChart(plot){
 const rows=JSON.parse(plot.dataset.chart).rows;
 const nearest=event=>{
  const box=plot.querySelector('svg').getBoundingClientRect(), position=(event.clientX-box.left)/box.width*320;
  return rows.reduce((best,row,i)=>Math.abs(row[1]-position)<Math.abs(rows[best][1]-position)?i:best,0);
 };
 plot.addEventListener('pointermove',event=>showChartPoint(plot,nearest(event)));
 plot.addEventListener('pointerdown',event=>showChartPoint(plot,nearest(event)));
 plot.addEventListener('pointerleave',()=>{if(document.activeElement!==plot)hideChartPoint(plot)});
 plot.addEventListener('focus',()=>showChartPoint(plot,rows.length-1));
 plot.addEventListener('blur',()=>hideChartPoint(plot));
 plot.addEventListener('keydown',event=>{
  const index=Number(plot.dataset.index??rows.length-1);
  const next={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:rows.length-1}[event.key];
  if(next===undefined)return;
  event.preventDefault();
  showChartPoint(plot,next);
 });
}
function more(){
 const profileText=[profile.weight&&profile.weight+' kg',profile.height&&profile.height+' cm'].filter(Boolean).join(' · ');
 const items=[['ask','Ask Claude','Share progress or request a change'],['supplements','Supplements','Creatine and nutrients to review'],['settings','Settings',profileText||'Profile, food labels and backups']];
 return head('More')+'<nav class="list" aria-label="More">'+items.map(([key,title,caption])=>'<a class="list-row" href="#'+key+'"><span class="list-icon">'+svg(key)+'</span><span class="list-text"><strong>'+title+'</strong><small>'+caption+'</small></span></a>').join('')+'</nav>';
}
// Ask Claude: plain-text summaries for the person's own Claude app. Built on demand; shared only when they tap.
const claudeLinks={chat:'https://claude.ai/new',code:'https://claude.ai/code'};
const escapeHtml=text=>String(text).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const shareRanges=[7,14,28];
function rangeKeys(count,end=today){
 const last=dateFrom(end);
 return Array.from({length:count},(_,i)=>dateKey(offset(last,i-count+1)));
}
const setsText=(key,sets)=>sets.map(({reps,kg})=>key==='pullUp'?reps+' reps with '+loadText(key,kg):reps+(kg===null?' reps':' × '+kg+' kg')).join(', ');
const cmText=value=>(Math.round(value*10)/10)+' cm';
function claudeSummary(count){
 const keys=rangeKeys(count), date=dateFrom(today), week12=programWeek(date), when=key=>shortDate.format(dateFrom(key));
 const lines=['Pulse & Plates summary, '+when(keys[0])+' to '+when(today)+' ('+count+' days)','',
  'Please review these records against my meal and training plan and suggest what to adjust. Keep these personal details out of the public app repository.',''];
 const plan=['meal week '+(weekOf(date)+1)+' of 4 ('+menus[weekOf(date)].name+')',week12>=1?'program week '+week12:null,'goal: '+goals[bodyGoal].toLowerCase(),'daily add-on: '+addOnLabels[addOn].toLowerCase(),
  profile.weight&&'profile weight '+profile.weight+' kg',profile.height&&'height '+profile.height+' cm'].filter(Boolean);
 lines.push('Plan: '+plan.join(', ')+'.','','Body');
 const weights=readings('weight',count), trend=weightTrend();
 if(weights.length){
  const [lastKey,lastValue]=weights[weights.length-1], [firstKey,firstValue]=weights[0];
  let text='- Weight: '+weights.length+' weigh-in'+(weights.length===1?'':'s')+', latest '+kgText(lastValue)+' on '+when(lastKey);
  if(weights.length>1)text+=', first '+kgText(firstValue)+' on '+when(firstKey);
  if(trend?.change!=null)text+='. 7-day average '+kgText(trend.now)+', '+(Math.abs(trend.change)<0.25?'about the same as':Math.abs(trend.change).toFixed(1)+' kg '+(trend.change<0?'lower':'higher')+' than')+' the week before';
  lines.push(text+'.');
 }else lines.push('- Weight: no weigh-ins logged.');
 const sizes=Object.entries(measurements).map(([field,label])=>{
  const values=readings(field,count);
  if(!values.length)return null;
  const [lastKey,lastValue]=values[values.length-1], change=values.length>1?lastValue-values[0][1]:null;
  const since=change===null?'':Math.abs(change)<0.05?' (no change since '+when(values[0][0])+')':' ('+(change>0?'+':'−')+cmText(Math.abs(change))+' since '+when(values[0][0])+')';
  return label+' '+cmText(lastValue)+' on '+when(lastKey)+since;
 }).filter(Boolean);
 lines.push('- Measurements: '+(sizes.length?sizes.join('; '):'none logged')+'.');
 const pressures=readings('systolic',count).map(([key,systolic])=>[key,systolic,checkins[key].diastolic]);
 if(pressures.length){
  const [lastKey,systolic,diastolic]=pressures[pressures.length-1];
  const average=Math.round(mean(pressures.map(item=>item[1])))+'/'+Math.round(mean(pressures.map(item=>item[2])));
  const high=pressures.filter(([,top,bottom])=>top>160||bottom>100).length;
  lines.push('- Blood pressure: '+pressures.length+' reading'+(pressures.length===1?'':'s')+', average '+average+' mm Hg, latest '+systolic+'/'+diastolic+' on '+when(lastKey)+' ('+bpCategory(systolic,diastolic)[1].toLowerCase()+')'+
   (high?'. '+high+' above the lifting limit of 160/100':'')+'.');
 }else lines.push('- Blood pressure: no readings logged.');
 let planned=0, eaten=0, empty=0, workouts=0, strength=0, strengthDone=0, minutes=0;
 for(const key of keys){
  const {mealSlots}=dayPlan(key), entry=log[key]||{}, day=workoutForDate(dateFrom(key));
  planned+=mealSlots.length;
  eaten+=mealSlots.filter(slot=>entry[slot]==='done').length;
  if(!log[key]&&!checkins[key]&&!calorieLog[key]&&!setCount(key))empty++;
  if(entry[workoutSlot]==='done')workouts++;
  if(day.lifts.length){strength++;if(entry[workoutSlot]==='done')strengthDone++}
  minutes+=activeMinutes(key);
 }
 const streakDays=streak();
 lines.push('','Meals and activity',
  '- Planned meals marked done: '+eaten+' of '+planned+(empty?' ('+empty+' day'+(empty===1?'':'s')+' with nothing logged)':'')+'.',
  '- Meal streak: '+streakDays+' day'+(streakDays===1?'':'s')+' with every meal done.',
  '- Workouts marked done: '+workouts+' of '+count+' days, including '+strengthDone+' of '+strength+' strength sessions.',
  '- Active minutes logged: '+minutes+' in total; '+weekMinutes(mondayOf(date))+' of 150 so far this week.');
 const finished=keys.filter(key=>key<today).map(key=>calorieLog[key]).filter(Boolean);
 const intakes=finished.filter(entry=>entry.intake!==null), burns=finished.filter(entry=>entry.burn!==null);
 lines.push('','Calories (completed days)');
 if(intakes.length||burns.length){
  if(intakes.length)lines.push('- Intake: average '+kcalText(averageCalories(intakes,'intake'))+' over '+intakes.length+' day'+(intakes.length===1?'':'s')+'.');
  if(burns.length)lines.push('- Estimated burn from a wrist device: average '+kcalText(averageCalories(burns,'burn'))+' over '+burns.length+' day'+(burns.length===1?'':'s')+'.');
 }else lines.push('- None logged.');
 lines.push('','Lifts (latest session in this period)');
 const liftLines=Object.keys(lifts).map(key=>{
  const day=keys.filter(item=>workoutSets[item]?.[key]?.some(validSet)).pop();
  return day&&'- '+lifts[key].name+', '+when(day)+': '+setsText(key,workoutSets[day][key].filter(validSet))+'.';
 }).filter(Boolean);
 lines.push(...(liftLines.length?liftLines:['- None logged.']));
 return lines.join('\n');
}
const changeText=request=>'Please update the Pulse & Plates app in my pulse-and-plates GitHub repository.\n\nChange: '+request+
 '\n\nRun the checks in qa/, bump the offline cache version if an app file changes, and keep personal health details out of the public repository.';
function ask(){
 return head('Ask Claude')+'<p class="secondary page-lead">Uses the Claude app you already sign in to. Nothing leaves this device until you tap Share or Copy.</p>'+
 '<div class="panels"><section class="panel" aria-labelledby="ask-progress-title"><h2 id="ask-progress-title">Talk about your progress</h2>'+
 '<p>Share a summary of your recent records, then ask what to adjust.</p>'+
 '<div class="share-range"><label for="share-days">Summary covers</label><select id="share-days">'+shareRanges.map(n=>'<option value="'+n+'"'+(n===shareDays?' selected':'')+'>Last '+n+' days</option>').join('')+'</select></div>'+
 '<div class="actions"><button class="button primary" type="button" data-share-summary>Share with Claude</button><button class="button" type="button" data-copy-summary>Copy summary</button>'+
 '<a class="button" href="'+claudeLinks.chat+'" target="_blank" rel="noopener">Open Claude</a></div><p id="summary-status" class="fine" role="status"></p>'+
 '<details class="share-preview"><summary>Preview what you’ll share</summary><pre id="summary-text" tabindex="0">'+escapeHtml(claudeSummary(shareDays))+'</pre></details>'+
 '<p class="fine">Includes weight, measurements, blood pressure, meals, workouts, calories and lift sets. If Claude isn’t in the share sheet, copy and paste instead.</p></section>'+
 '<section class="panel" aria-labelledby="ask-change-title"><h2 id="ask-change-title">Change the app</h2>'+
 '<p>Claude Code edits your GitHub repository and pushes a branch for you to merge.</p>'+
 '<form id="change-form" class="change-form"><label for="change-text">What should change?</label><textarea id="change-text" name="change" rows="4" maxlength="2000" placeholder="For example: remind me to log blood pressure on gym days">'+escapeHtml(changeRequest)+'</textarea>'+
 '<div class="actions"><button class="button primary" type="submit">Share request</button><button class="button" type="button" data-copy-request>Copy request</button>'+
 '<a class="button" href="'+claudeLinks.code+'" target="_blank" rel="noopener">Open Claude Code</a></div><p id="change-status" class="fine" role="status"></p></form>'+
 '<p class="fine">Pick the pulse-and-plates repository in Claude Code. Keep health details out of requests, because the repository is public. Merged changes appear the next time you open the app online.</p></section></div>';
}
async function copyText(text,status,done){
 try{
  await navigator.clipboard.writeText(text);
  status.textContent=done;
 }catch{status.textContent='This browser could not copy. Select the text and copy it instead.'}
}
// The share sheet lists the Claude app on iPhone. Browsers without it copy instead.
async function shareText(text,status,done,copied){
 if(navigator.share){
  try{await navigator.share({text});status.textContent=done;return}
  catch(error){if(error?.name==='AbortError'){status.textContent='Sharing cancelled.';return}}
 }
 await copyText(text,status,copied);
}
function labelField(key,index,unit){
 const value=labelValues[key]?.[index];
 return '<label>'+unit+'<input name="'+key+'-'+index+'" type="number" inputmode="decimal" min="0" step="any" placeholder="'+defaultFoods[key][index]+'" value="'+(nonnegative(value)?value:'')+'"></label>';
}
function settings(){
 return head('Settings')+
 '<div class="panels"><section class="panel"><h2>Profile</h2>'+
 '<form id="profile-form"><div class="field-grid"><label>Weight in kg<input id="weight" name="weight" type="number" inputmode="decimal" min="0.1" step="0.1" value="'+(profile.weight??'')+'"></label>'+
 '<label>Height in cm<input id="height" name="height" type="number" inputmode="decimal" min="0.1" step="0.1" value="'+(profile.height??'')+'"></label></div>'+
 '<button class="button primary" type="submit">Save profile</button><p id="profile-status" class="fine" role="status"></p></form></section>'+
 '<section class="panel"><h2>Goal and program</h2><div class="inline-select"><label for="goal-select">Goal</label><select id="goal-select">'+Object.entries(goals).map(([key,label])=>'<option value="'+key+'"'+(bodyGoal===key?' selected':'')+'>'+label+'</option>').join('')+'</select></div>'+
 '<p class="secondary" data-goal-text>'+(bodyGoal==='lean'?'Lose about 0.5 kg a week with lean-out portions, the protein dahi bowl and about 1.9 g of protein per kg.':'Hold your weight within about 1 kg with full portions and about 1.6 g of protein per kg.')+'</p><p id="goal-status" class="fine" role="status"></p>'+
 '<p class="secondary">'+(programStart?'Started '+longDate.format(dateFrom(programStart))+(programWeek(dateFrom(today))>=1?' · week '+programWeek(dateFrom(today)):'')+'. Review your progress every 12 weeks.':'Start on the day you begin lifting.')+'</p><button class="button" type="button" data-restart-program>'+(programStart?'Restart at week 1 today':'Start week 1 today')+'</button><p id="program-status" class="fine" role="status"></p>'+
 '<div class="inline-select"><label for="three-sets-select">Full sets start</label><select id="three-sets-select">'+[2,3].map(n=>'<option value="'+n+'"'+(threeSetsWeek===n?' selected':'')+'>Week '+n+'</option>').join('')+'</select></div>'+
 '<p class="fine">Choose week 2 only if week 1 felt easy: clean form, 3–4 reps left, soreness gone within 48 hours and normal blood pressure.</p><p id="three-sets-status" class="fine" role="status"></p></section>'+
 '<section class="panel"><h2>Backup</h2><p class="secondary">Records stay on this device. Safari and the Home Screen app keep separate data, so save a backup now and then.</p><div class="actions"><button class="button primary" type="button" data-export>Save a backup</button><input id="import-file" class="visually-hidden" type="file" accept="application/json,.json"><label class="button" for="import-file">Restore a backup</label></div><p id="backup-status" class="fine" role="status"></p></section></div>'+
 '<div class="fold-list">'+fold('labels','Food label values','<p class="fine">Enter values per 100 g from your own labels. Leave a box blank to keep the generic value shown. Totals, recipes and groceries update everywhere. For homemade dahi, use your milk label and batch yield.</p>'+
 '<form id="label-form" class="label-form">'+labelFoods.map(key=>'<fieldset><legend>'+defaultFoods[key][0]+'</legend>'+labelField(key,1,'kcal')+labelField(key,2,'Protein g')+labelField(key,3,'Sodium mg')+'</fieldset>').join('')+
 '<div class="actions"><button class="button primary" type="submit">Save label values</button><button class="button" type="button" data-reset-labels>Use generic values</button></div><p id="label-status" class="fine" role="status"></p></form>')+
 fold('install','Install on iPhone','<ol><li>Open Pulse &amp; Plates in Safari.</li><li>Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</li><li>Turn on <strong>Open as Web App</strong> if it appears, then tap <strong>Add</strong>.</li></ol><p>Open Pulse &amp; Plates from your Home Screen to use it like an app.</p>')+'</div>';
}
function backupData(){
 const restored=restoredRecords(localStorage.getItem(restoreKey));
 const data={};
 for(const key of Object.keys(recordChecks)){
  const raw=restored?restored.data[key]:localStorage.getItem(key);
  if(raw!=null)data[key]=raw;
 }
 return {app:'pulse-and-plates',version:1,exported:new Date().toISOString(),data};
}
async function exportBackup(){
 const status=document.querySelector('#backup-status');
 const name='pulse-and-plates-backup-'+today+'.json';
 let text;
 try{text=JSON.stringify(backupData())}catch{
  status.textContent='This browser could not read your records.';
  return;
 }
 try{
  const file=new File([text],name,{type:'application/json'});
  if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Pulse & Plates backup'});status.textContent='Backup ready to save.';return}
 }catch(error){if(error?.name==='AbortError'){status.textContent='Backup cancelled.';return}}
 const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
 const link=document.createElement('a');
 link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 status.textContent='Backup saved as '+name+'.';
}
async function importBackup(input){
 const file=input.files[0];
 input.value='';
 const status=document.querySelector('#backup-status');
 status.textContent='';
 let backup;
 try{
  backup=JSON.parse(await file.text());
  if(backup?.app!=='pulse-and-plates'||backup.version!==1||!isRecord(backup.data))throw Error('format');
  const entries=Object.entries(backup.data);
  if(!entries.length||entries.some(([key,value])=>parseRecord(key,value)===undefined))throw Error('records');
 }catch{
  status.textContent='Choose a valid Pulse & Plates backup.';
  return;
 }
 const date=typeof backup.exported==='string'?backup.exported.slice(0,10):'';
 if(!confirm('Replace the records on this device with the backup from '+(validDate(date)?date:'this file')+'?')){
  status.textContent='Restore cancelled.';
  return;
 }
 try{
  // Replace the whole record set in one write so a storage error cannot leave a partial restore.
  const id=crypto.getRandomValues(new Uint32Array(3)).join('-');
  localStorage.setItem(restoreKey,JSON.stringify({id,data:backup.data}));
 }catch{
  status.textContent='This browser could not save the restored backup. Check available storage and try again.';
  return;
 }
 try{for(const key of Object.keys(recordChecks))localStorage.removeItem(key)}catch{}
 location.reload();
}
const pages={today:summary,plan,recipes:library,prep,gym,progress,supplements,tracker,ask,settings,more};
function route(){const key=location.hash.slice(1);return Object.hasOwn(pages,key)?key:'today'}
function render(scroll=false,focus){
 const page=route(), entering=page!==lastPage;
 if(entering)targetsShown=null;
 lastPage=page;
 const parent=parentOf(page);
 const link=(key,label,current)=>'<a href="#'+key+'"'+(current?' aria-current="page"':'')+'>'+svg(key)+label+'</a>';
 document.querySelector('#nav').innerHTML=Object.entries(tabs).filter(([key])=>key!=='more').map(([key,label])=>link(key,label,parent===key)).join('')+
  '<span class="nav-gap" aria-hidden="true"></span>'+Object.entries(extras).map(([key,label])=>link(key,label,page===key)).join('');
 document.querySelector('#tabbar').innerHTML=Object.entries(tabs).map(([key,label])=>'<a href="#'+key+'"'+(parent===key?' aria-current="page"':'')+'>'+svg(key)+'<span>'+label+'</span></a>').join('');
 // New pages ease in; re-renders on the same page (a tap or a save) stay still.
 main.setAttribute('data-enter',String(entering));
 // Keep open sections open: the toggle event can arrive after a quick re-render.
 for(const fold of main.querySelectorAll('details[id]'))opened.set(fold.id,fold.open);
 main.innerHTML=pages[page]();
 updateProfile();
 if(page==='recipes'){document.querySelector('#search').value=query;results()}
 if(page==='gym')bindRepViewers(main);
 for(const plot of main.querySelectorAll('.chart-plot'))bindChart(plot);
 if(scroll)window.scrollTo(0,0);
 if(focus)main.querySelector(focus)?.focus({preventScroll:true});
}
function recipeContent(){
 const r=recipes[activeRecipe];
 document.querySelector('#recipe-content').innerHTML='<div class="kicker">'+(r.ready?'Ready to eat':'Full recipe')+'</div><h2 id="recipe-title">'+r.name+'</h2><p class="secondary">'+r.time+' min active · '+r.nutrition[0]+' kcal · '+r.nutrition[1]+' g protein · '+r.nutrition[2]+' mg sodium per serving</p><div class="actions"><button class="button" data-portion="-1" aria-label="Fewer servings" '+(portions===1?'disabled':'')+'>−</button><span class="pill" aria-live="polite">'+portions+' '+(portions===1?'serving':'servings')+'</span><button class="button" data-portion="1" aria-label="More servings" '+(portions===8?'disabled':'')+'>+</button></div><h3 class="recipe-heading">Ingredients</h3><ul class="ingredients">'+r.items.map(([key,g])=>'<li>'+g*portions+' g '+foods[key][0]+'</li>').join('')+'</ul><h3>Method</h3>'+(portions>1&&!r.ready?'<p class="fine">Scale recipe water and piece counts by '+portions+'. Cook in batches to avoid crowding, and check doneness.</p>':'')+'<ol>'+r.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol><p class="fine">Nutrition is approximate, especially for homemade dahi and paneer. Sodium excludes added salt. Use labels for packaged foods. All recipes are egg-free and contain no protein supplements.</p>';
}
function recordStatus(date,task,status){
 const entry={...(log[date]??{scheduleVersion:2})};
 if(status)entry[task]=status;
 else delete entry[task];
 if(Number(task)===0&&entry.scheduleVersion){
  if(status){
   const selected=dateFrom(date);
   entry.breakfastId=idsFor(weekOf(selected),dayOf(selected))[0];
  }else delete entry.breakfastId;
 }
 const next={...log};
 if(Object.values(entry).some(value=>value==='done'||value==='missed'))next[date]=entry;
 else delete next[date];
 if(!save('ff-log',next)){
  warn('Your browser could not save this calendar entry.');
  return false;
 }
 log=next;
 return true;
}
function saveSets(detail,date,key,sets){
 const next={...workoutSets,[date]:{...workoutSets[date],[key]:sets}};
 if(!save('ff-workout-sets',next)){
  warn('Your browser could not save this set log.');
  return false;
 }
 workoutSets=next;
 detail.querySelector('.set-history').innerHTML=setHistory(date,key);
 document.querySelector('[data-set-count]').textContent=setCount(date)+' sets logged';
 return true;
}
function updateRest(){
 const remaining=Math.max(0,Math.ceil((restEnd-Date.now())/1000));
 document.querySelector('#rest-time').textContent=remaining
  ? Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0')
  : 'Complete';
 document.querySelector('#rest-progress').setAttribute('stroke-dashoffset',String(100-Math.round(remaining/restTotal*100)));
 if(!remaining){
  clearInterval(restInterval);
  document.querySelector('#rest-label').textContent='Rest complete';
  document.querySelector('#rest-timer').setAttribute('data-state','done');
  chime();
 }
}
// iPhone Safari only plays sound from an audio context created during a tap, so create it when rest starts.
function prepareChime(){
 try{chimeContext??=new (window.AudioContext||window.webkitAudioContext)();chimeContext.resume?.()}catch{}
}
function chime(){
 try{navigator.vibrate?.([160,80,160])}catch{}
 if(!chimeContext)return;
 try{
  const start=chimeContext.currentTime+.02;
  for(const [frequency,delay] of [[880,0],[1175,.16]]){
   const tone=chimeContext.createOscillator(), gain=chimeContext.createGain();
   tone.frequency.value=frequency;
   gain.gain.setValueAtTime(.0001,start+delay);
   gain.gain.exponentialRampToValueAtTime(.18,start+delay+.02);
   gain.gain.exponentialRampToValueAtTime(.0001,start+delay+.45);
   tone.connect(gain).connect(chimeContext.destination);
   tone.start(start+delay);tone.stop(start+delay+.5);
  }
 }catch{}
}
function runRest(){
 document.querySelector('#rest-label').textContent='Rest between sets';
 document.querySelector('#rest-timer').setAttribute('data-state','running');
 document.querySelector('#rest-timer').hidden=false;
 clearInterval(restInterval);
 updateRest();
 restInterval=setInterval(updateRest,250);
}
function startRest(key){
 prepareChime();
 restTotal=Number.parseInt(lifts[key].rest,10);
 restEnd=Date.now()+restTotal*1000;
 runRest();
}
function openWorkout(date){
 gymDay=dayOf(date);
 gymMonday=mondayOf(date);
 location.hash='gym';
}
function startProgram(start=dateKey(new Date())){
 const date=dateFrom(start), monday=dateKey(mondayOf(date));
 const moveUpper=dayOf(date)===1&&log[monday]?.[workoutSlot]!=='done'&&!setCount(monday);
 const starts=moveUpper&&!tuesdayStarts.includes(start)?[...tuesdayStarts,start]:tuesdayStarts;
 if(!save('ff-program-start',{date:start,tuesdayStarts:starts})){
  document.querySelector('#program-status').textContent='This browser could not save your program start.';
  return;
 }
 programStart=start;
 tuesdayStarts=starts;
 refreshToday(start);
 if(route()!=='settings'){openWorkout(date);return}
 render(false,'[data-restart-program]');
 document.querySelector('#program-status').textContent='Week 1 starts '+longDate.format(date)+'.';
}
dialog.setAttribute('aria-labelledby','recipe-title');
dialog.addEventListener('close',()=>opener?.focus());
function focusCheckin(field){
 const input=main.querySelector('#checkin [name="'+field+'"]');
 if(!input)return;
 for(let fold=input.closest('details');fold;fold=fold.parentElement?.closest('details'))fold.open=true;
 input.scrollIntoView({block:'center',behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 input.focus({preventScroll:true});
}
document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&e.target.id)opened.set(e.target.id,e.target.open)},true);
window.addEventListener('hashchange',()=>{
 render(true);
 if(pendingCheckin){focusCheckin(pendingCheckin);pendingCheckin=null}
});
document.addEventListener('input',e=>{
 if(e.target.id==='search'){query=e.target.value;results()}
 if(e.target.id==='change-text')changeRequest=e.target.value;
 if(e.target.form?.id==='calorie-form'){
  document.querySelector('#calorie-result').textContent=calorieResult(caloriesFromForm(e.target.form));
 }
});
document.addEventListener('change',e=>{
 const {grocery}=e.target.dataset;
 if(e.target.id==='breakfast-swap'&&validBreakfast(e.target.value)){
  const next={...breakfastSwaps,[swapKey(week,day)]:e.target.value};
  if(save('ff-ready-breakfasts',next))breakfastSwaps=next;
  else warn('Your browser could not save this meal swap.');
  render(false,'#breakfast-swap');
 }
 if(e.target.id==='goal-select'&&Object.hasOwn(goals,e.target.value)){
  const next=e.target.value, saved=save('ff-goal',next);
  if(saved){
   bodyGoal=next;
   applyPortions(bodyGoal==='lean');
   applyLabelValues(labelValues);
   // Leaning out starts with the protein bowl; the add-on can still be changed on the meal plan.
   if(bodyGoal==='lean'&&!addOnIds().includes('dahibowl')&&save('ff-addon','bowl'))addOn='bowl';
  }else warn('Your browser could not save your goal.');
  render(false,'#goal-select');
  if(saved)document.querySelector('#goal-status').textContent=bodyGoal==='lean'?'Lean-out portions and the protein dahi bowl are on. Meal totals and groceries use them now.':'Full portions are back. Your daily add-on stays as you chose it.';
 }
 if(e.target.id==='three-sets-select'&&['2','3'].includes(e.target.value)){
  const next=Number(e.target.value), saved=save('ff-three-sets',next);
  if(saved)threeSetsWeek=next;
  else warn('Your browser could not save when full sets start.');
  render(false,'#three-sets-select');
  if(saved)document.querySelector('#three-sets-status').textContent='The listed sets start in week '+threeSetsWeek+'.';
 }
 if(e.target.id==='addon-select'&&Object.hasOwn(addOnPlans,e.target.value)){
  if(save('ff-addon',e.target.value))addOn=e.target.value;
  else warn('Your browser could not save this add-on.');
  render(false,'#addon-select');
 }
 if(e.target.id==='import-file'&&e.target.files?.[0])importBackup(e.target);
 if(grocery){
  const next={...groceries,[week]:{...groceries[week],[grocery]:e.target.checked}};
  if(save('ff-groceries',next)){
   groceries=next;
   const boxes=[...main.querySelectorAll('[data-grocery]')], count=main.querySelector('[data-grocery-count]');
   if(count)count.textContent=groceryCount(boxes.filter(box=>box.checked).length,boxes.length);
  }else{
   e.target.checked=Boolean(groceries[week]?.[grocery]);
   warn('Your browser could not save this checklist.');
  }
 }
 if(e.target.id==='prep-days'){prepDays=Number(e.target.value);render(false,'#prep-days')}
 if(e.target.id==='progress-days'&&[28,84].includes(Number(e.target.value))){
  progressDays=Number(e.target.value);render(false,'#progress-days');
 }
 if(e.target.id==='share-days'&&shareRanges.includes(Number(e.target.value))){
  shareDays=Number(e.target.value);render(false,'#share-days');
 }
 if(e.target.id==='progress-lift'&&Object.hasOwn(lifts,e.target.value)){
  progressLift=e.target.value;render(false,'#progress-lift');
 }
});
document.addEventListener('submit', e => {
 const key=e.target.dataset.setLift;
 if(key&&lifts[key]){
  e.preventDefault();
  const date=e.target.dataset.workoutDate;
  const values=new FormData(e.target);
  const reps=Number(values.get('reps')), rawLoad=values.get('load');
  const kg=rawLoad===''?null:Number(rawLoad);
  if(!validSet({reps,kg}))return;
  const sets=[...(workoutSets[date]?.[key]||[]),{reps,kg}];
  if(saveSets(e.target.closest('.lift'),date,key,sets))startRest(key);
  return;
 }
 if(e.target.dataset.checkin){
  e.preventDefault();
  const date=e.target.dataset.checkin, status=e.target.querySelector('.checkin-status');
  if(!validDate(date))return;
  const values=new FormData(e.target), entry={};
  for(const key of Object.keys(checkinFields)){
   const raw=values.get(key);
   if(raw!==null&&raw!=='')entry[key]=Number(raw);
  }
  if(Object.hasOwn(entry,'systolic')!==Object.hasOwn(entry,'diastolic')){status.textContent='Enter both blood pressure numbers.';return}
  if(Object.keys(entry).length&&!validCheckin(entry)){status.textContent='Check the values. The top blood pressure number must be higher than the bottom one.';return}
  const next={...checkins};
  if(Object.keys(entry).length)next[date]=entry;
  else delete next[date];
  if(!save('ff-checkin',next)){status.textContent='This browser could not save your check-in.';return}
  checkins=next;
  render(false,'[data-checkin="'+date+'"] button[type="submit"]');
  main.querySelector('[data-checkin="'+date+'"] .checkin-status').textContent=Object.keys(entry).length?checkinMessage(entry):'Check-in cleared.';
  return;
 }
 if(e.target.id==='calorie-form'){
  e.preventDefault();
  const entry=caloriesFromForm(e.target);
  if(!validCalories(entry))return;
  const next={...calorieLog};
  if(entry.intake===null&&entry.burn===null)delete next[selectedDate];
  else next[selectedDate]=entry;
  if(!save('ff-calories',next)){
   document.querySelector('#calorie-status').textContent='This browser could not save your calories.';
   return;
  }
  calorieLog=next;
  render(false,'#calorie-form button[type="submit"]');
  document.querySelector('#calorie-status').textContent='Calories saved for this date.';
  return;
 }
 if(e.target.id==='change-form'){
  e.preventDefault();
  const request=changeRequest.trim(), status=document.querySelector('#change-status');
  if(!request){status.textContent='Describe the change first.';document.querySelector('#change-text').focus();return}
  shareText(changeText(request),status,'Request shared.','Request copied. Open Claude Code, pick the repository and paste it.');
  return;
 }
 if(e.target.id==='label-form'){
  e.preventDefault();
  const values=new FormData(e.target), next={};
  for(const key of labelFoods){
   const entry={};
   for(const index of [1,2,3]){
    const raw=values.get(key+'-'+index);
    const number=raw===''||raw===null?NaN:Number(raw);
    if(Number.isFinite(number)&&number>=0)entry[index]=number;
   }
   if(Object.keys(entry).length)next[key]=entry;
  }
  const saved=save('ff-labels',next);
  if(saved){labelValues=next;applyLabelValues(labelValues)}
  document.querySelector('#label-status').textContent=saved?'Label values saved. Meal totals now use them.':'This browser could not save your label values.';
  return;
 }
 if (e.target.id !== 'profile-form') return;
 e.preventDefault();
 const values = new FormData(e.target);
 const nextProfile = {weight:metric(values.get('weight')),height:metric(values.get('height'))};
 const status = document.querySelector('#profile-status');
 if (save('ff-profile', nextProfile)) {
  profile = nextProfile;
  updateProfile();
  status.textContent = 'Profile saved on this device.';
 } else {
  status.textContent = 'This browser could not save your profile.';
 }
});
document.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button)return;
 const ds=button.dataset;
 if(ds.recipe){activeRecipe=ds.recipe;portions=1;opener=button;recipeContent();dialog.showModal();return}
 if(ds.portion){portions+=Number(ds.portion);recipeContent();(dialog.querySelector('[data-portion="'+ds.portion+'"]:enabled')||dialog.querySelector('.close')).focus();return}
 if('caloriePanel'in ds){
  const panel=document.querySelector('#calorie-panel');
  panel.scrollIntoView();
  panel.focus({preventScroll:true});
  return;
 }
 if(ds.usePlan){
  const form=document.querySelector('#calorie-form');
  form.elements.intake.value=ds.usePlan;
  document.querySelector('#calorie-result').textContent=calorieResult(caloriesFromForm(form));
  form.elements.intake.focus();
  return;
 }
 if(ds.todayTask!==undefined){
  const status=log[today]?.[ds.todayTask]==='done'?null:'done';
  if(recordStatus(today,ds.todayTask,status))render(false,'[data-today-task="'+ds.todayTask+'"]');
  return;
 }
 if(ds.focusCheckin){
  if(route()==='today')focusCheckin(ds.focusCheckin);
  else{pendingCheckin=ds.focusCheckin;location.hash='today'}
  return;
 }
 if(ds.measure&&Object.hasOwn(measurements,ds.measure)){
  bodyMetric=ds.measure;
  render(false,'[data-measure="'+bodyMetric+'"]');
  return;
 }
 if(ds.logWorkout||ds.openDate){
  selectedDate=ds.logWorkout||ds.openDate;
  month=dateFrom(selectedDate);
  location.hash='tracker';
  return;
 }
 if(ds.openWorkout){openWorkout(dateFrom(ds.openWorkout));return}
 if('workoutToday'in ds){
  gymMonday=mondayOf(dateFrom(today));
  gymDay=dayOf(dateFrom(today));
  render(false,'[data-gym="'+gymDay+'"]');
  return;
 }
 if(ds.finishWorkout){
  if(recordStatus(ds.finishWorkout,workoutSlot,'done')){
   button.disabled=true;
   button.textContent='Workout done';
  }
  return;
 }
 if(ds.startRest&&lifts[ds.startRest]){startRest(ds.startRest);return}
 if('export'in ds){exportBackup();return}
 if('shareSummary'in ds||'copySummary'in ds){
  const text=claudeSummary(shareDays), status=document.querySelector('#summary-status'), copied='Summary copied. Open Claude and paste it into a new chat.';
  if('shareSummary'in ds)shareText(text,status,'Summary shared.',copied);
  else copyText(text,status,copied);
  return;
 }
 if('copyRequest'in ds){
  const request=changeRequest.trim(), status=document.querySelector('#change-status');
  if(!request){status.textContent='Describe the change first.';document.querySelector('#change-text').focus();return}
  copyText(changeText(request),status,'Request copied. Open Claude Code, pick the repository and paste it.');
  return;
 }
 if('resetLabels'in ds){
  if(!save('ff-labels',{})){
   document.querySelector('#label-status').textContent='This browser could not reset your label values.';
   return;
  }
  labelValues={};applyLabelValues(labelValues);
  render(false,'[data-reset-labels]');
  document.querySelector('#label-status').textContent='Generic values restored.';
  return;
 }
 if('restartProgram'in ds){startProgram();return}
 if('addRest'in ds){
  const now=Date.now();
  restEnd=Math.max(restEnd,now)+15000;
  restTotal=Math.max(restTotal,Math.ceil((restEnd-now)/1000));
  runRest();
  return;
 }
 if('dismissRest'in ds){
  clearInterval(restInterval);
  restEnd=0;
  document.querySelector('#rest-timer').hidden=true;
  return;
 }
 if(ds.undoSet){
  const sets=workoutSets[ds.workoutDate]?.[ds.undoSet];
  if(sets?.length){
   const detail=button.closest('.lift');
   if(saveSets(detail,ds.workoutDate,ds.undoSet,sets.slice(0,-1)))detail.querySelector('[name="reps"]').focus();
  }
  return;
 }
 for(const [key,apply] of Object.entries({week:n=>week=n,day:n=>day=n,gym:n=>gymDay=n})){
  if(ds[key]!==undefined){apply(Number(ds[key]));render(false,'[data-'+key+'="'+ds[key]+'"]');return}
 }
 if(ds.date){selectedDate=ds.date;render(false,'[data-date="'+ds.date+'"]');return}
 if('today'in ds){selectedDate=today;month=dateFrom(today);render(false,'[data-today]');return}
 if(ds.month){month=new Date(month.getFullYear(),month.getMonth()+Number(ds.month),1,12);selectedDate=dateKey(month);render(false,'[data-month="'+ds.month+'"]');return}
 if(ds.status){
  const status=log[selectedDate]?.[ds.task]===ds.status?null:ds.status;
  recordStatus(selectedDate,ds.task,status);
  render(false,'[data-task="'+ds.task+'"][data-status="'+ds.status+'"]');
 }
});
window.addEventListener('storage',e=>{
 if(e.key!==restoreKey)return;
 const restored=restoredRecords(e.newValue);
 if(restored&&restored.id!==openedRestore?.id)location.reload();
});
// An installed iPhone app can resume days later, so move "today" forward when the date changes.
function refreshToday(now=dateKey(new Date())){
 if(now===today)return false;
 today=now;
 const date=dateFrom(today);
 week=weekOf(date);day=dayOf(date);gymDay=day;gymMonday=mondayOf(date);
 selectedDate=today;month=date;
 return true;
}
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='visible'&&refreshToday())render();
});
render();
if (document.documentElement.dataset.offline === 'enabled' && 'serviceWorker' in navigator) {
 navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Offline setup failed.', error));
}
