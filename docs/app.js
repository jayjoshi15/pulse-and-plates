const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const dayNames=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const shortDate=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric'});
const slots=['Breakfast','Lunch','Snack','Dinner'];
const plannedSlots=[0,1,3];
const workoutSlot=4;
const addOnSlots={nutstopup:5,milktopup:6,dahibowl:7,wheyshake:8};
// Add-ons that keep protein high while leaning out.
const leanAddOn=list=>list.includes('dahibowl')||list.includes('wheyshake');
// Lean out: trimmed grain and oil, the protein bowl and a calorie target below burn. Hold steady: full portions.
const cycle=[0,0,1,1,2,2,0];
const icons={
 today:'<path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z"/><path d="M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z"/>',
 plan:'<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0zM8 3.5v4m4-4v4m4-4v4"/>',
 recipes:'<path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v15"/>',
 prep:'<path d="M3 5h2l2 11h12l2-8H6m3 12h.01M18 20h.01"/>',
 gym:'<path d="M3 10v4m4-7v10m10-10v10m4-7v4M7 12h10"/>',
 progress:'<path d="M5 20V11m7 9V4m7 16v-7"/>',
 supplements:'<path d="M8 3h8v4H8zM9 7v3l-3 2v8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-8l-3-2V7M6 14h12"/>',
 tracker:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2 2 5-4"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 person:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/>',
 more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h10"/>',
 heart:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/>',
 scale:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 10a5 5 0 0 1 7 0M12 12.5l1.6-2.6"/>',
 flame:'<path d="M12 3c.8 3 5 5.2 5 10a5 5 0 0 1-10 0c0-2.4 1.3-3.9 2.4-4.9.2 1.6.9 2.5 1.9 2.9.3-2.9-.5-5.3.7-8z"/>',
 streak:'<circle cx="12" cy="12" r="9"/><path d="m8 12.4 2.7 2.7L16 9.6"/>',
 steps:'<path d="M8 3c1.7 0 2.5 1.8 2.5 4S9.4 11 8 11 5.5 9.2 5.5 7 6.3 3 8 3zM6 13h4v2a2 2 0 0 1-4 0zm10-7c1.7 0 2.5 1.8 2.5 4s-1.1 4-2.5 4-2.5-1.8-2.5-4 .8-4 2.5-4zm-2 10h4v2a2 2 0 0 1-4 0z"/>',
 walk:'<circle cx="13" cy="4.5" r="1.8"/><path d="m9 21 2.5-6.5 2.5 2.5V21m-6-9 2-4 3 1 2 3 2.5 1M11 9l-1.5 5.5"/>',
 alert:'<path d="M12 4 3 19.5h18z"/><path d="M12 10v4.5m0 2.4v.01"/>',
 target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>',
 play:'<path d="M8 5.5v13l10.5-6.5z"/>',
 speaker:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
 swap:'<path d="M7 7h12l-3.5-3.5M17 17H5l3.5 3.5"/>',
 chevron:'<path d="m9 5 7 7-7 7"/>',
 repeat:'<path d="M17 2.5 20.5 6 17 9.5"/><path d="M3.5 11V9a3 3 0 0 1 3-3h17M7 21.5 3.5 18 7 14.5"/><path d="M20.5 13v2a3 3 0 0 1-3 3h-14"/>',
 check:'<path d="m5.5 12.5 4.2 4.2L18.5 8"/>',
 share:'<path d="M12 3v12m-4.5-7.5L12 3l4.5 4.5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
 timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/>',
 cook:'<path d="M4 11h16v2a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7zM2 11h2m16 0h2M9 4c-1 1.5 1 2.5 0 4m4-4c-1 1.5 1 2.5 0 4m4-4c-1 1.5 1 2.5 0 4"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4M12 13v4m-4 3h8l-1-3H9z"/>',
 home:'<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5M10 20v-5.5h4V20"/>',
 cloud:'<path d="M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 8.5a4.8 4.8 0 0 1-.5 9.5z"/><path d="M12 11v5m-2.2-2.2L12 16l2.2-2.2"/>',
 ask:'<path d="M5 4.5h14a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2h-7.5L7 20.5V17H5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2z"/><path d="m12 7.2.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z"/>',
 moon:'<path d="M19.5 14.6A7.8 7.8 0 0 1 9.4 4.5a7.8 7.8 0 1 0 10.1 10.1z"/>',
 drop:'<path d="M12 3.5s-6 6.6-6 11a6 6 0 0 0 12 0c0-4.4-6-11-6-11z"/>',
 watch:'<rect x="6.5" y="6" width="11" height="12" rx="3.2"/><path d="m9 6 .6-2.5h4.8L15 6M9 18l.6 2.5h4.8L15 18M12 9.5V12l1.6 1"/>',
 bolt:'<path d="M13 3 5.5 13.2H12L11 21l7.5-10.2H12z"/>',
 star:'<path d="m12 3.5 2.7 5.5 6 .9-4.4 4.2 1 6-5.3-2.8-5.3 2.8 1-6-4.4-4.2 6-.9z"/>',
 refresh:'<path d="M20 11a8 8 0 1 0 2 5.3M20 4v7h-7"/>',
 history:'<path d="M3.5 12a8.5 8.5 0 1 0 2.3-5.8L3.5 8.5M3.5 4v4.5H8M12 7.5V12l3 2"/>',
 pin:'<path d="M12 17v4.5M8 4h8l-1.5 5 2.5 3.5H7L9.5 9z"/>',
 stack:'<path d="M4 7.5 12 3.5l8 4-8 4-8-4zm0 4.5 8 4 8-4M4 16.5l8 4 8-4"/>',
 mute:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5m0-5-5 5"/>',
};
const tabFilled={
 today:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="4.8" fill="currentColor" stroke="none"/>',
 plan:'<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0z" fill="currentColor" stroke="none"/><path d="M8 3.5v4m4-4v4m4-4v4" fill="none" stroke="currentColor" stroke-width="2"/>',
 gym:'<rect x="2.2" y="9" width="2.4" height="6" rx="1" fill="currentColor" stroke="none"/><rect x="5.8" y="6.2" width="2.8" height="11.6" rx="1.2" fill="currentColor" stroke="none"/><rect x="15.4" y="6.2" width="2.8" height="11.6" rx="1.2" fill="currentColor" stroke="none"/><rect x="19.4" y="9" width="2.4" height="6" rx="1" fill="currentColor" stroke="none"/><path d="M8.6 12h6.8" fill="none" stroke="currentColor" stroke-width="2.4"/>',
 progress:'<rect x="3.5" y="10.5" width="3.8" height="9.5" rx="1.4" fill="currentColor" stroke="none"/><rect x="10.1" y="4" width="3.8" height="16" rx="1.4" fill="currentColor" stroke="none"/><rect x="16.7" y="12.5" width="3.8" height="7.5" rx="1.4" fill="currentColor" stroke="none"/>',
};
// Four tabs. Meals and Progress hold related views behind a segmented control; Supplements, Ask Claude and
// Settings open from the profile button.
const tabs={today:'Today',plan:'Meals',gym:'Gym',progress:'Progress'};
const sections={plan:[['plan','Plan'],['menu','My menu'],['recipes','Recipes'],['prep','Groceries']],progress:[['progress','Trends'],['tracker','Calendar']]};
const extras={supplements:'Supplements',ask:'Ask Claude',settings:'Settings'};
const parentOf=page=>Object.keys(sections).find(key=>sections[key].some(([sub])=>sub===page))??(Object.hasOwn(extras,page)?'more':page);
const svg=(key,filled=false)=>'<span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24">'+(filled&&tabFilled[key]?tabFilled[key]:icons[key])+'</svg></span>';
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
const checkinFields={weight:[20,400],waist:[30,250],chest:[30,250],leftArm:[10,100],rightArm:[10,100],systolic:[60,260],diastolic:[30,160],minutes:[0,1440],sleep:[0,24],energy:[1,5],hunger:[1,5]};
const measurements={waist:'Waist',chest:'Chest',leftArm:'Left upper arm',rightArm:'Right upper arm'};
function validCheckin(entry){
 if(!isRecord(entry))return false;
 const keys=Object.keys(entry), has=key=>Object.hasOwn(entry,key);
 return keys.length>0&&keys.every(key=>Object.hasOwn(checkinFields,key)&&Number.isFinite(entry[key])&&
   entry[key]>=checkinFields[key][0]&&entry[key]<=checkinFields[key][1])&&
  has('systolic')===has('diastolic')&&(!has('systolic')||(Number.isInteger(entry.systolic)&&Number.isInteger(entry.diastolic)&&entry.systolic>entry.diastolic))&&
  ['minutes','energy','hunger'].every(key=>!has(key)||Number.isInteger(entry[key]));
}
const validDate=key=>typeof key==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(key)&&dateKey(dateFrom(key))===key;
const validProgramStart=value=>validDate(value)||(isRecord(value)&&Object.keys(value).length===2&&validDate(value.date)&&
 Array.isArray(value.tuesdayStarts)&&value.tuesdayStarts.every(key=>validDate(key)&&dayOf(dateFrom(key))===1));
// Breakfast swaps: the ready-to-eat breakfasts and the cooked dal chillas.
const validBreakfast=id=>typeof id==='string'&&Object.hasOwn(recipes,id)&&Boolean(recipes[id].ready||recipes[id].breakfast)&&!recipes[id].addon;
const setKinds={w:'Warm-up',d:'Drop',f:'Failure'};
function validSet(set){
 if(!isRecord(set))return false;
 const keys=Object.keys(set);
 if(keys.length<2||keys.length>3||!keys.every(k=>k==='reps'||k==='kg'||k==='kind'))return false;
 if(keys.length===3&&!Object.hasOwn(setKinds,set.kind))return false;
 return Number.isInteger(set.reps)&&set.reps>=1&&set.reps<=100&&
  (set.kg===null||(nonnegative(set.kg)&&set.kg<=500));
}
const workingSets=sets=>(sets||[]).filter(set=>validSet(set)&&set.kind!=='w');
function validCalendarField(field,value){
 if(field==='scheduleVersion')return value===2;
 if(field==='breakfastId')return validBreakfast(value);
 if(field==='lunchId'||field==='dinnerId')return validMain(value);
 return /^[0-8]$/.test(field)&&(value==='done'||value==='missed');
}
const healthRanges={steps:[0,100000],restingHR:[25,220],hrv:[1,300],activeKcal:[0,10000]};
const validHealth=entry=>isRecord(entry)&&Object.keys(entry).length>0&&Object.entries(entry).every(([key,value])=>
 Object.hasOwn(healthRanges,key)&&Number.isInteger(value)&&value>=healthRanges[key][0]&&value<=healthRanges[key][1]);
// Where a Health reading came from and when it was saved, kept beside the reading so older records stay valid.
const syncedFields={steps:'Steps',minutes:'Exercise minutes',activeKcal:'Active energy',restingHR:'Resting heart rate',hrv:'Heart rate variability',sleep:'Sleep'};
const healthSources={shortcut:'Shortcut',paste:'pasted text'};
// Lunch and dinner swaps pick from the cooked meals in this and the earlier menus.
const mainChoices=[...new Set([...menus.flatMap(menu=>menu.sets.flatMap(set=>set.slice(1))),...earlierMenus.flatMap(menu=>[...menu.sets.flatMap(set=>set.slice(1)),...menu.previousSets.flatMap(set=>[set[1],set[3]])]),...swapOnlyMains])];
const validMain=id=>typeof id==='string'&&mainChoices.includes(id);
const pullUpTypes={
 machine:{label:'Machine',steps:['Kneel or stand on the assistance pad and set the weight. More weight means more help.','Pull your elbows down toward your ribs until your chin clears the bar.','Lower all the way to straight arms. Enter the assistance as the load.']},
 band:{label:'Band',steps:['Loop a band over the bar, pull it through itself and place one knee or foot in the loop.','Pull until your chin clears the bar, then lower slowly to straight arms.','Log the reps. Use a thinner band when every set reaches 10 reps.']},
 negative:{label:'Slow lowering',steps:['Step up on a bench or box so your chin is over the bar.','Take your feet off and lower yourself as slowly as you can, aiming for 3–5 seconds.','Step back up and repeat. Log each lowering as one rep.']}
};
// Appearance: Dark OLED by default. The <head> script applies it before first paint; this keeps it in step.
const themes={dark:'Dark OLED',light:'Light',system:'System'};
// Effort on the final set of a lift: reps left in reserve. It steers the next load suggestion.
// Supplements you take: the micronutrient watchlist counts B12, calcium and iron from them, and the hydration pill
// reminds you about creatine.
const supplementChecks={creatine:'Creatine',b12:'Vitamin B12',d:'Vitamin D',omega3:'Algal Omega-3',calcium:'Calcium',iron:'Iron'};
const efforts={easy:['Easy','3+ reps left'],solid:['Solid','1–2 reps left'],max:['Max','no reps left']};
const recordChecks={
 'ff-anchor':validDate,
 'ff-program-start':validProgramStart,
 'ff-about':validAbout,
 'ff-foods':validSavedFoods,
 'ff-health-meta':value=>everyEntry(value,(date,fields)=>validDate(date)&&everyEntry(fields,(field,item)=>Object.hasOwn(syncedFields,field)&&isRecord(item)&&Object.keys(item).length===2&&Number.isSafeInteger(item.at)&&item.at>0&&Object.hasOwn(healthSources,item.from))),
 'ff-sync':value=>isRecord(value)&&Object.keys(value).length===3&&Number.isSafeInteger(value.at)&&value.at>0&&['got','empty'].every(key=>Array.isArray(value[key])&&value[key].every(field=>Object.hasOwn(syncedFields,field))),
 'ff-profile':value=>everyEntry(value,(key,number)=>['weight','height'].includes(key)&&
  (number===null||(Number.isFinite(number)&&number>0))),
 'ff-addon':value=>typeof value==='string'&&Object.hasOwn(addOnPlans,value),
 'ff-goal':value=>typeof value==='string'&&Object.hasOwn(goals,value),
 'ff-three-sets':value=>value===2||value===3,
 'ff-labels':value=>everyEntry(value,(food,fields)=>labelFoods.includes(food)&&
  everyEntry(fields,(field,number)=>['1','2','3'].includes(field)&&nonnegative(number))),
 'ff-ready-breakfasts':value=>everyEntry(value,(slot,id)=>/^[0-3]:[0-6]$/.test(slot)&&validBreakfast(id)),
 'ff-breakfasts-2':value=>everyEntry(value,(slot,id)=>/^[0-3]:[0-6]$/.test(slot)&&validBreakfast(id)),
 'ff-groceries':value=>everyEntry(value,(week,items)=>/^([0-3]|month)$/.test(week)&&
  everyEntry(items,(food,checked)=>Object.hasOwn(foods,food)&&typeof checked==='boolean')),
 'ff-log':value=>everyEntry(value,(date,entry)=>validDate(date)&&everyEntry(entry,validCalendarField)),
 'ff-calories':value=>everyEntry(value,(date,entry)=>validDate(date)&&validCalories(entry)),
 'ff-checkin':value=>everyEntry(value,(date,entry)=>validDate(date)&&validCheckin(entry)),
 'ff-workout-sets':value=>everyEntry(value,(date,sets)=>validDate(date)&&
  everyEntry(sets,(lift,items)=>Object.hasOwn(lifts,lift)&&Array.isArray(items)&&items.every(validSet))),
 'ff-health':value=>everyEntry(value,(date,entry)=>validDate(date)&&validHealth(entry)),
 'ff-extras':value=>everyEntry(value,(date,items)=>validDate(date)&&Array.isArray(items)&&items.length<=40&&items.every(validExtra)),
 'ff-equipment':value=>everyEntry(value,(type,step)=>Object.hasOwn(equipmentSteps,type)&&Number.isFinite(step)&&step>0&&step<=20),
 'ff-lift-swaps':value=>everyEntry(value,(date,swaps)=>validDate(date)&&
  everyEntry(swaps,(from,to)=>Object.hasOwn(lifts,from)&&swapOptions(from).includes(to))),
 'ff-meal-swaps':value=>everyEntry(value,(slot,id)=>/^[0-3]:[0-6]:[13]$/.test(slot)&&validMain(id)),
 'ff-meal-swaps-2':value=>everyEntry(value,(slot,id)=>/^[0-3]:[0-6]:[13]$/.test(slot)&&validMain(id)),
 'ff-trim':value=>value==='auto'||value==='off',
 'ff-backup-at':validDate,
 'ff-pantry':value=>everyEntry(value,(food,have)=>Object.hasOwn(foods,food)&&have===true),
 'ff-pullup-type':value=>everyEntry(value,(date,type)=>validDate(date)&&Object.hasOwn(pullUpTypes,type)),
 'ff-load-unit':value=>value==='kg'||value==='lb',
 'ff-theme':value=>Object.hasOwn(themes,value),
 'ff-glass':value=>['clear','balanced','tinted'].includes(value),
 'ff-effort':value=>everyEntry(value,(date,day)=>validDate(date)&&everyEntry(day,(lift,effort)=>Object.hasOwn(lifts,lift)&&Object.hasOwn(efforts,effort))),
 'ff-express':value=>everyEntry(value,(date,on)=>validDate(date)&&on===true),
 'ff-water':value=>everyEntry(value,(date,day)=>validDate(date)&&isRecord(day)&&Object.keys(day).length>0&&Object.entries(day).every(([key,item])=>
  (key==='ml'&&Number.isInteger(item)&&item>=0&&item<=10000)||(key==='creatine'&&item===true))),
 'ff-water-goal':value=>Number.isInteger(value)&&value>=1000&&value<=6000,
 'ff-favs':value=>everyEntry(value,(id,on)=>Object.hasOwn(recipes,id)&&on===true),
 'ff-batch-prep':value=>everyEntry(value,(w,items)=>/^[0-3]$/.test(w)&&everyEntry(items,(k,done)=>(Object.hasOwn(foods,k)||(k.startsWith('dish:')&&Object.hasOwn(recipes,k.slice(5))))&&typeof done==='boolean')),
 'ff-supps':value=>everyEntry(value,(key,on)=>Object.hasOwn(supplementChecks,key)&&on===true),
 'ff-reschedule':value=>everyEntry(value,(date,plan)=>validDate(date)&&(plan==='moved'||plan==='travel'||(Number.isInteger(plan)&&plan>=0&&plan<=6))),
 'ff-equipment-lb':value=>everyEntry(value,(type,step)=>Object.hasOwn(equipmentStepsLb,type)&&Number.isFinite(step)&&step>0&&step<=45),
 'ff-lift-notes':value=>everyEntry(value,(lift,text)=>Object.hasOwn(lifts,lift)&&typeof text==='string'&&text.trim().length>0&&text.length<=200),
 'ff-stacks':value=>everyEntry(value,(lift,arr)=>Object.hasOwn(lifts,lift)&&Array.isArray(arr)&&arr.length>0&&arr.length<=60&&arr.every(n=>Number.isFinite(n)&&n>0&&n<=500)),
 'ff-sound':value=>value==='on'||value==='off',
 'ff-voice':value=>value==='on'||value==='off',
 'ff-days-off':value=>everyEntry(value,(date,reason)=>validDate(date)&&['rest','sick','travel','injury'].includes(reason)),
 'ff-muscle-goals':value=>everyEntry(value,(group,n)=>[...setGroups,'Arms'].includes(group)&&Number.isInteger(n)&&n>=2&&n<=30),
 'ff-places':value=>isRecord(value)&&(value.active===null||typeof value.active==='string')&&Array.isArray(value.list)&&value.list.length<=8&&
  value.list.every(p=>isRecord(p)&&typeof p.id==='string'&&p.id.length>0&&p.id.length<=30&&typeof p.name==='string'&&p.name.trim().length>0&&p.name.length<=40&&
   Array.isArray(p.equipment)&&p.equipment.every(eq=>['dumbbell','machine','cable','smith','bodyweight'].includes(eq))),
 'ff-session-feel':value=>everyEntry(value,(date,f)=>validDate(date)&&isRecord(f)&&Object.keys(f).length>0&&Object.entries(f).every(([k,v])=>
  (k==='stars'&&Number.isFinite(v)&&v>=0.5&&v<=5&&Math.round(v*2)===v*2)||((k==='strain'||k==='energy')&&Number.isInteger(v)&&v>=1&&v<=5)))
};
// An extra is a listed food and a number of servings, or a food you describe with its calories and protein.
function validExtra(item){
 if(!item||typeof item!=='object'||Array.isArray(item))return false;
 const servings=item.n===undefined||(Number.isFinite(item.n)&&item.n>0&&item.n<=20&&Math.round(item.n*2)===item.n*2);
 if(item.food!==undefined)return Object.keys(item).every(key=>['food','n'].includes(key))&&typeof item.food==='string'&&Object.hasOwn(extraFoods,item.food)&&servings;
 return Object.keys(item).every(key=>['name','kcal','protein','n','carbs','fat','fiber'].includes(key))&&typeof item.name==='string'&&item.name.trim().length>0&&item.name.length<=60&&
  Number.isInteger(item.kcal)&&item.kcal>=0&&item.kcal<=3000&&Number.isFinite(item.protein)&&item.protein>=0&&item.protein<=300&&servings&&
  ['carbs','fat','fiber'].every(key=>item[key]===undefined||(Number.isFinite(item[key])&&item[key]>=0&&item[key]<=500));
}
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
 const weightLabel=profile.weight?(inLb()?numberText(unitOf(profile.weight),1)+' lb':profile.weight+' kg'):null;
 const labels=[weightLabel,profile.height&&profile.height+' cm'].filter(Boolean);
 document.querySelector('#profile-summary').textContent=labels.join(' · ')||'On this device';
}
const savedAnchor=read('ff-anchor',null);
const anchor=savedAnchor??dateKey(mondayOf(dateFrom(today)));
if(!savedAnchor)save('ff-anchor',anchor);
// From menuChange every device follows the same four-week rotation, with week 1 in the week of menuChange.
const earlierEra=key=>key<menuChange;
const menusFor=earlier=>earlier?earlierMenus:menus;
const currentMenus=()=>menusFor(earlierEra(today));
function weekOf(date){
 const a=dateFrom(earlierEra(dateKey(date))?anchor:menuChange);
 const diff=(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/86400000;
 return (Math.floor(diff/7)%4+4)%4;
}
let week=weekOf(dateFrom(today)), day=dayOf(dateFrom(today)), gymDay=day, query='', prepDays=3, prepStart=0, prepView='list';
let gymMonday=mondayOf(dateFrom(today));
let selectedDate=today, month=dateFrom(today);
let log=read('ff-log',{}), groceries=read('ff-groceries',{});
let calorieLog=read('ff-calories',{});
let checkins=read('ff-checkin',{});
let labelValues=read('ff-labels',{});
let bodyGoal=read('ff-goal','steady');
applyPortions(bodyGoal==='lean');
applyLabelValues(labelValues);
let about=read('ff-about',{}), savedFoods=read('ff-foods',{}), healthMeta=read('ff-health-meta',{}), lastSync=read('ff-sync',null);
const proteinPerKg=()=>goalPlans[bodyGoal].perKg;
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
const scheduleFor=date=>{const key=dateKey(date);return key<scheduleChange?previousTraining:key<trainingChange?decemberTraining:key<fiveDayChange?threeDayTraining:training};
// The routine day a date starts from, before Shift week or travel. After a Tuesday start, Monday's workout moves to
// Tuesday; in the five-day plan the next two follow it and use up Thursday's recovery day.
function baseIndex(date){
 const d=dayOf(date), key=dateKey(date);
 if(tuesdayStarts.includes(key))return 0;
 return scheduleFor(date)===training&&(d===2||d===3)&&tuesdayStarts.includes(dateKey(offset(date,1-d)))?d-1:d;
}
// A body-weight circuit for travel days or a missed gym session: no equipment, loads left blank.
const travelWorkout={name:'Travel · Body-weight circuit',label:'Body weight',duration:'20–25 min',lifts:['pushUp','splitSquat','gluteBridge','plank','birdDog','legRaise'],
 note:'No equipment needed: leave the load blank. Rest about 60 seconds between exercises and keep 2–3 reps in reserve.'};
// Shift week and travel days override a date first. When week 1 starts on a Tuesday, its Monday is a day off
// unless a workout was already logged on it.
function workoutForDate(date){
 const key=dateKey(date), schedule=scheduleFor(date), moved=reschedule[key];
 if(moved==='travel')return travelWorkout;
 if(moved==='moved')return {...schedule[6],name:'Moved',label:'Moved',detail:'This workout moved to later in the week. Take an easy walk if you feel like it.'};
 if(Number.isInteger(moved))return schedule[moved];
 if(dayOf(date)===0&&tuesdayStarts.includes(dateKey(offset(date,1)))&&log[key]?.[workoutSlot]!=='done')
  return {...schedule[6],name:'Day off',label:'Day off',detail:'Your program starts tomorrow with '+schedule[0].name.split(' · ')[0]+'. Rest today: take an easy walk and get to bed early.'};
 return schedule[baseIndex(date)];
}
// Swaps are saved per menu era, so earlier swaps keep describing earlier days and do not replace the new menus.
const swapStores={true:['ff-ready-breakfasts','ff-meal-swaps'],false:['ff-breakfasts-2','ff-meal-swaps-2']};
const swaps={true:{breakfast:read('ff-ready-breakfasts',{}),main:read('ff-meal-swaps',{})},false:{breakfast:read('ff-breakfasts-2',{}),main:read('ff-meal-swaps-2',{})}};
let workoutSets=read('ff-workout-sets',{});
const breakfastRecipes=Object.values(recipes).filter(recipe=>validBreakfast(recipe.id));
let restEnd=0, restTotal=1, restInterval, chimeContext;
let lastPage=null, targetsShown=null, pendingCheckin=null;
let progressDays=84, bodyMetric='waist', progressLift='press';
let activeRecipe=null, portions=1, opener;
let shareDays=14, changeRequest='';
const swapKey=(w,d)=>w+':'+d;
let healthLog=read('ff-health',{});
let extraLog=read('ff-extras',{});
let equipment=read('ff-equipment',{});
let equipmentLb=read('ff-equipment-lb',{});
let loadUnit=read('ff-load-unit','kg');
let liftSwaps=read('ff-lift-swaps',{});
let trimMode=read('ff-trim','auto');
let backupAt=read('ff-backup-at',null);
let pantry=read('ff-pantry',{});
let pullUpLog=read('ff-pullup-type',{});
let theme=read('ff-theme','dark'), glassMode=read('ff-glass','balanced');
const glassModes={clear:'Clear',balanced:'Balanced',tinted:'Tinted'};
let effortLog=read('ff-effort',{}), expressLog=read('ff-express',{}), reschedule=read('ff-reschedule',{}), waterLog=read('ff-water',{}), supps=read('ff-supps',{});
let waterGoalMl=read('ff-water-goal',2500), favRecipes=read('ff-favs',{}), batchPrepLog=read('ff-batch-prep',{}), recipeFilter='all';
let liftNotes=read('ff-lift-notes',{}), weightStacks=read('ff-stacks',{}), soundPref=read('ff-sound','on'), voiceCoach=read('ff-voice','off');
let daysOff=read('ff-days-off',{}), muscleGoals=read('ff-muscle-goals',{}), gymPlaces=read('ff-places',{active:null,list:[]}), sessionFeel=read('ff-session-feel',{});
let restLastBeep=-1, holdState=null, lastChimeAt=0;
let muscleMapMode='volume', muscleMapYaw=18, muscleMapFocus=null, muscleMapSpin=false, muscleMapInst=null, liftMetric='load';
const lightQuery=window.matchMedia?.('(prefers-color-scheme: light)');
function applyTheme(){
 const shown=theme==='light'||(theme==='system'&&lightQuery?.matches)?'light':'dark', root=document.documentElement;
 root.dataset.theme=shown;
 root.dataset.glass=glassMode;
 const scheme=document.querySelector('meta[name=color-scheme]'), bar=document.querySelector('meta[name=theme-color]');
 if(scheme)scheme.content=shown;
 if(bar)bar.content=shown==='light'?'#f2f2f7':'#000000';
}
applyTheme();
lightQuery?.addEventListener?.('change',()=>{if(theme==='system')applyTheme()});
let mealView='list', recipesAll=false, activeSheet=null, carouselAt=null, activeTrim=false, cooking=false, cookTicks=new Set(), cookTimer=null, cookStep=-1, cookSlot=null, readAloud=false;
let focusSession=null, wakeLock=null;
const flipped=new Set();
const mealSwapKey=(w,d,slot)=>w+':'+d+':'+slot;
function idsFor(w,d,earlier=earlierEra(today)){
 const [breakfast,lunch,dinner]=menusFor(earlier)[w].sets[cycle[d]];
 const swap=swaps[earlier].breakfast[swapKey(w,d)];
 const main=(slot,id)=>{const choice=swaps[earlier].main[mealSwapKey(w,d,slot)];return validMain(choice)?choice:id};
 return [validBreakfast(swap)?swap:breakfast,main(1,lunch),main(3,dinner)];
}
const sums=ids=>[0,1,2].map(i=>ids.reduce((sum,id)=>sum+recipes[id].nutrition[i],0));
const addOnLabels={none:'None',nuts:'Nuts & banana',milk:'Milk & nuts',both:'Nuts, banana & milk',bowl:'Protein dahi bowl',bowlnuts:'Protein bowl & nuts',shake:'Whey protein shake',bowlshake:'Protein bowl & shake'};
const kcalText=value=>value.toLocaleString()+' kcal';
// Auto trim: when a day's plan is more than 150 kcal over the calorie target, cooked grain and oil drop to half
// at lunch and dinner. If the day is still over, an almond dahi breakfast becomes the lighter roasted edamame dahi.
const trimLimit=150, halfFoods=['quinoa','rice','oil'];
const trimmedItems=id=>recipes[id].baseItems.map(([key,g])=>halfFoods.includes(key)?[key,key==='oil'?Math.round(g/2):Math.round(g/10)*5]:[key,g]);
const trims=(id,trim)=>Boolean(trim)&&!recipes[id].ready&&!recipes[id].breakfast&&!recipes[id].addon;
const mealItems=(id,trim)=>trims(id,trim)?trimmedItems(id):recipes[id].items;
const mealNutrition=(id,trim)=>trims(id,trim)?nutritionOf(trimmedItems(id)):recipes[id].nutrition;
const menuSums=(ids,trim)=>[0,1,2].map(i=>ids.reduce((sum,id)=>sum+mealNutrition(id,trim)[i],0));
// Calorie cycling: lifting days get more and the other days less, so the week adds up to the same total: +140 and −105
// with three lifting days, +60 and −150 with five. Near the 1,500 kcal floor the target stays flat.
// w is a menu week: the current one, or the next time it comes round.
// A week is read from its Sunday, so a plan that starts midweek counts for that whole week.
const cycleSchedule=(w=weekOf(dateFrom(today)))=>scheduleFor(offset(mondayOf(dateFrom(today)),((w-weekOf(dateFrom(today))+4)%4)*7+6));
const liftingWeekday=(d,w)=>cycleSchedule(w)[d].lifts.length>0;
const cycleOffsets=w=>cycleSchedule(w).filter(item=>item.lifts.length).length===5?[60,-150]:[140,-105];
const cycleOffset=(d,w)=>cycleOffsets(w)[liftingWeekday(d,w)?0:1];
const dayTarget=(target,d,w)=>!target||target+cycleOffsets(w)[1]<1500?target??null:target+cycleOffset(d,w);
function dayMenu(w,d,target=dayTarget(calorieTarget()?.target,d,w),earlier=earlierEra(today)){
 const ids=idsFor(w,d,earlier), extras=addOnIds(), base=sums(ids.concat(extras));
 const menu={ids,extras,trim:false,swapped:null,base,totals:base,changes:[],target:target??null};
 if(trimMode!=='auto'||!target||base[0]-target<=trimLimit)return menu;
 menu.trim=true;
 menu.totals=menuSums(ids.concat(extras),true);
 menu.changes.push(['Half the quinoa, rice and oil at lunch and dinner',base[0]-menu.totals[0]]);
 if(menu.totals[0]-target>trimLimit&&ids[0]==='nutsdahi'){
  const lighter=['edamamedahi',...ids.slice(1)], totals=menuSums(lighter.concat(extras),true);
  menu.changes.push(['Roasted edamame dahi instead of the almond dahi',menu.totals[0]-totals[0]]);
  menu.ids=lighter;menu.swapped='nutsdahi';menu.totals=totals;
 }
 return menu;
}
// Planned meals for a calendar date. Older entries use four meal slots; keep their recipe titles and saved marks.
function dayPlan(key){
 const date=dateFrom(key), w=weekOf(date), d=dayOf(date), current=log[key]||{};
 const previousPlan=Boolean(log[key]&&!current.scheduleVersion);
 const menu=previousPlan?null:dayMenu(w,d,undefined,earlierEra(key));
 const ids=previousPlan?earlierMenus[w].previousSets[cycle[d]].slice():menu.ids.slice();
 if(!previousPlan&&current[0]&&validBreakfast(current.breakfastId))ids[0]=current.breakfastId;
 // A ticked lunch or dinner keeps the meal it was, even after a later pick for that menu day.
 if(!previousPlan&&current[1]==='done'&&validMain(current.lunchId))ids[1]=current.lunchId;
 if(!previousPlan&&current[3]==='done'&&validMain(current.dinnerId))ids[2]=current.dinnerId;
 return {ids,mealSlots:previousPlan?[0,1,2,3]:plannedSlots,previousPlan,w,d,trim:Boolean(menu?.trim)};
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
const hoursText=value=>(Math.round(value*10)/10).toLocaleString(undefined,{maximumFractionDigits:1})+' h';
const kgText=value=>(Math.round(unitOf(value)*10)/10).toLocaleString(undefined,{minimumFractionDigits:1,maximumFractionDigits:1})+' '+loadUnit;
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
 let date=dateFrom(today), count=0, steps=0;
 if(!dayComplete(today)&&!daysOff[today])date=offset(date,-1);
 while(steps<3660){
  const k=dateKey(date);
  if(dayComplete(k)){count++;steps++;date=offset(date,-1);continue}
  if(daysOff[k]){steps++;date=offset(date,-1);continue}
  break;
 }
 return count;
}
// Groceries & bulk prep follow each day's swaps and trims, plus the daily add-on.
// count is 2 or 3 (starting at startDay, wrapping across weeks), 7 (one menu week) or 28 (all four menu weeks).
function prepWindow(w,count,start=0){
 const out=[];
 for(let n=0;n<count;n++){
  if(count===28)out.push([Math.floor(n/7),n%7]);
  else if(count===7)out.push([w,n]);
  else{const off=start+n;out.push([(w+Math.floor(off/7))%4,off%7])}
 }
 return out;
}
function groceryTotals(w,count,start=0){
 const totals={}, target=calorieTarget()?.target;
 for(const [wk,d] of prepWindow(w,count,start)){
  const menu=dayMenu(wk,d,dayTarget(target,d,wk));
  for(const id of menu.ids.concat(menu.extras))for(const [key,g] of mealItems(id,menu.trim))totals[key]=(totals[key]||0)+g;
 }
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
 const size=Math.abs(unitOf(trend.change)), steady=Math.abs(trend.change)<0.25;
 const compared=steady?'about the same as':size.toFixed(1)+' '+loadUnit+' '+(trend.change<0?'lower':'higher')+' than';
 let advice=steady?'That’s steady, so keep your current portions.':trend.change<0
  ?'If you want to hold your weight steady, add a top-up or a little more grain.'
  :'If you want to hold your weight steady, drop a top-up or trim grain portions.';
 // Leaning out aims for roughly 0.25–0.75 kg a week, judged over two weeks.
 if(bodyGoal==='lean')advice=trend.change>-0.2
  ?'You’re not losing yet. If that holds for two weeks, trim grain by a spoonful at each meal or skip any nut or milk top-up. Keep the protein bowl.'
  :trend.change<-1?'That’s faster than about '+(inLb()?'2 lb':'1 kg')+' a week. Add the nuts top-up on lifting days so your strength holds.'
  :'That’s on pace for a steady lean-out, so keep your current portions.';
 if(bodyGoal==='build')advice=trend.change>.1*trend.now/100?'That’s a gain, so trim a spoonful of grain or oil at one meal if your waist is growing too.'
  :trend.change<-.5*trend.now/100?'That’s fast for building muscle. Add a little grain or fruit around training.':'That suits building muscle while your waist comes down.';
 if(bodyGoal==='gain')advice=trend.change<.1*trend.now/100?'To gain muscle faster, add a top-up or a little more grain.':trend.change>.5*trend.now/100?'That’s fast, so some of it is likely fat. Trim grain slightly.':'That’s a good pace for gaining muscle.';
 return '<p data-weight-trend>Your 7-day average weight is '+kgText(trend.now)+', '+compared+' the week before. '+advice+'</p>';
}
const daysBetween=(from,to)=>Math.round((dateFrom(to)-dateFrom(from))/864e5);
function weightSlope(points){
 const xs=points.map(([key])=>daysBetween(points[0][0],key)), ys=points.map(([,value])=>value);
 const mx=mean(xs), my=mean(ys), spread=xs.reduce((sum,x)=>sum+(x-mx)**2,0);
 return spread?xs.reduce((sum,x,i)=>sum+(x-mx)*(ys[i]-my),0)/spread:0;
}
// Adaptive calorie target. With 14 or more days of logged intake and weigh-ins spread over at least 14 days in the
// last 3 weeks, burn = average intake minus the weight slope × 7,700 kcal per kg, the energy-balance approach behind
// MacroFactor and The Hacker's Diet. Until then it uses the burn logged from a wrist device.
// With neither, it uses the labelled estimate from About you (coach.js).
// Leaning out aims 500 kcal below burn, eases to 250 if weight falls faster than 1% a week and never goes below 1,500.
function calorieTarget(){
 const keys=rangeKeys(21,dateKey(offset(dateFrom(today),-1)));
 const intakes=keys.map(key=>calorieLog[key]?.intake).filter(value=>Number.isFinite(value));
 const weighed=keys.filter(key=>Number.isFinite(checkins[key]?.weight)).map(key=>[key,checkins[key].weight]);
 let tdee, source, slope=null;
 if(intakes.length>=14&&weighed.length>=4&&daysBetween(weighed[0][0],weighed[weighed.length-1][0])>=14){
  slope=weightSlope(weighed);
  tdee=Math.round((mean(intakes)-slope*7700)/10)*10;
  source='trend';
 }else{
  const burns=completedCalories().filter(entry=>entry.burn!==null);
  if(burns.length){tdee=averageCalories(burns,'burn');source='burn'}
  else{
   const estimate=estimateMaintenance();
   if(!estimate)return null;
   tdee=estimate.kcal;source='estimate';
  }
 }
 const weight=bodyWeight(), limit=bodyGoal==='build'?.007:.01, fast=slope!==null&&weight>0&&slope*7<-limit*weight, planned=goalPlans[bodyGoal].offset;
 // Losing too fast eases the deficit: half of it when leaning out, all of it when building. Some people get no deficit at all.
 const eased=planned<0&&deficitBlock()?0:planned<0&&fast?(bodyGoal==='lean'?-250:0):planned;
 const aim=tdee+eased;
 return {target:Math.max(1500,aim),tdee,source,slope,fast,floor:aim<1500,intakeDays:intakes.length,offset:eased};
}
function targetText(goal){
 if(!goal)return 'Fill in About you in Settings for a first estimate, or log calories eaten and burned in the calendar.';
 const basis=goal.source==='trend'
  ?'From '+goal.intakeDays+' days of logged intake and your weight trend, you burn about '+kcalText(goal.tdee)+' a day.'
  :goal.source==='estimate'?'Estimate: you burn about '+kcalText(goal.tdee)+' a day, from the '+estimateMaintenance().method+' formula. It can be off by 10% or more. After 3 weeks of logged intake and weigh-ins, your own trend replaces it.'
  :'Your wrist device puts your average daily burn at '+kcalText(goal.tdee)+'. After 3 weeks of logged intake and weigh-ins, the target follows your weight trend instead.';
 if(deficitBlock()&&goalPlans[bodyGoal].offset<0)return basis+' '+deficitBlock();
 if(bodyGoal==='steady')return basis+' To hold steady, aim for about the same.';
 if(bodyGoal==='gain')return basis+' To gain muscle faster, aim for about '+kcalText(goal.target)+', '+goal.offset+' kcal above it.';
 if(bodyGoal==='build')return basis+(goal.floor?' Your target stays at 1,500 kcal, the lowest this app suggests.':goal.fast?' You’re losing weight too fast to build muscle well, so your target is maintenance for now.':' To build muscle while your waist comes down, aim for about '+kcalText(goal.target)+', '+-goal.offset+' kcal below it.');
 if(goal.floor)return basis+' Your lean-out target stays at 1,500 kcal, the lowest this app suggests.';
 if(goal.fast)return basis+' You’re losing more than 1% of your weight a week, so your target eases to about '+kcalText(goal.target)+', 250 kcal below it.';
 return basis+' Your lean-out target is about '+kcalText(goal.target)+', '+-goal.offset+' kcal below it.';
}
function planCalories(ids,kcal){
 const trend=trendText(), goal=calorieTarget();
 const link='<a href="#tracker">Log calories in the calendar</a>.';
 if(!goal)return trend+'<p>Compare your planned intake with completed days from Apple Fitness. '+link+'</p>';
 const lean=bodyGoal==='lean', target=goal.target;
 // While leaning out, only suggest add-ons that keep the protein bowl or shake.
 const choices=Object.entries(addOnPlans).filter(([,extras])=>!lean||leanAddOn(extras)).map(([id,extras])=>({id,total:sums(ids.concat(extras))[0]}));
 const closest=choices.reduce((best,choice)=>Math.abs(choice.total-target)<Math.abs(best.total-target)?choice:best);
 const suggestion=closest.id===addOn?'':(closest.id==='none'?' The three meals alone':' The '+addOnLabels[closest.id].toLowerCase()+' add-on')+' gets closest at '+kcalText(closest.total)+'.';
 const gap=kcal-target;
 const comparison=Math.abs(gap)<50?'That matches the target.':'That is '+kcalText(Math.abs(gap))+(gap>0?' above':' below')+' the target.';
 return trend+'<p data-plan-calories>'+targetText(goal)+' This plan has '+kcalText(kcal)+'. '+comparison+suggestion+' '+link+
  ' Wrist devices can misjudge daily burn by 20% or more, so let your weight trend decide portion changes. <a href="https://pubmed.ncbi.nlm.nih.gov/28538708/">Wearable accuracy study</a></p>';
}
// Page title with the profile button and an optional segmented control.
const avatar=()=>'<button type="button" class="avatar-button" data-open-menu aria-label="Profile, supplements, Ask Claude and settings">'+svg('person')+'</button>';
const chevRight='<span class="ui-row-chev" aria-hidden="true"><svg viewBox="0 0 12 20"><path d="M2.5 3.5 9 10l-6.5 6.5"/></svg></span>';
const chevDown='<svg class="ui-caret" viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 1.75 6 6.25l4.5-4.5"/></svg>';
const backNav=()=>Object.hasOwn(extras,route())?'<button type="button" class="ui-back-btn" data-nav-back><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M9.5 3.5 3 10l6.5 6.5"/></svg><span>Back</span></button>':'';
const head=(title,after='',action='')=>'<header class="page-head">'+backNav()+'<div class="title-row"><h1>'+title+'</h1><div class="title-actions">'+action+avatar()+'</div></div>'+after+'</header>';
function segments(group){
 const page=route();
 return '<nav class="segments" aria-label="'+tabs[group]+' views">'+sections[group].map(([key,label])=>'<a href="#'+key+'"'+(key===page?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>';
}
// Collapsed sections remember whether they were open across re-renders.
const opened=new Map();
const openAttr=(id,fallback=false)=>(opened.get(id)??fallback)?' open':'';
const fold=(id,title,body,extra='')=>'<details class="fold" id="'+id+'"'+openAttr(id)+'><summary>'+title+extra+'</summary><div class="fold-body">'+body+'</div></details>';
const weekButtons=()=>'<div class="weeks" aria-label="Menu week">'+currentMenus().map((m,i)=>'<button class="week" data-week="'+i+'" aria-pressed="'+(week===i)+'">Week '+(i+1)+'</button>').join('')+'</div>';
const dayButtons=(attribute,current)=>'<div class="days" aria-label="Day of week">'+days.map((d,i)=>'<button class="day" data-'+attribute+'="'+i+'" aria-pressed="'+(i===current)+'">'+d+'</button>').join('')+'</div>';
const photoOf=id=>typeof mealPhotos==='object'&&Object.hasOwn(mealPhotos,id)?mealPhotos[id]:null;
// Thumbnails use small square copies, loaded straight away: lists such as My menu and the meal pickers show
// dozens at once, and full-size photos there use enough memory that iPhone Safari can leave some blank.
function mealArt(id,size='card'){
 const photo=photoOf(id);
 if(!photo)return '<span class="meal-art" aria-hidden="true"></span>';
 const file=photo.file||id;
 if(size==='thumb')return '<img class="meal-photo" src="assets/meals/thumbs/'+file+'.webp" width="192" height="192" alt="'+escapeHtml(photo.alt)+'" decoding="async">';
 return '<img class="meal-photo" src="assets/meals/'+file+'.webp" width="'+photo.width+'" height="'+photo.height+'" alt="'+escapeHtml(photo.alt)+'" decoding="async">';
}
function photoCredit(id){
 const photo=photoOf(id);
 return photo&&photo.author&&photo.source&&photo.licenseUrl?'<p class="credit">Photo of a similar dish by <a href="'+photo.source+'" target="_blank" rel="noopener">'+escapeHtml(photo.author)+'</a>, <a href="'+photo.licenseUrl+'" target="_blank" rel="noopener">'+photo.license+'</a>'+(photo.changed?'. Cropped.':'')+'</p>':'';
}
function card(id,slot,trim=false){
 const r=recipes[id], [kcal,protein]=mealNutrition(id,trim);
 const label=slot&&r.ready?slot+' · Ready to eat':slot;
 return '<button class="meal" data-recipe="'+id+'"'+(trims(id,trim)?' data-trim':'')+'><span class="meal-thumb">'+mealArt(id,'thumb')+'</span><span class="meal-text">'+(label?'<span class="kicker">'+label+'</span>':'')+'<strong>'+r.name+'</strong><span class="secondary">'+r.time+' min active · '+kcal+' kcal</span></span><span class="pill">'+protein+' g protein</span></button>';
}
// Meals for the selected day, with the slot used to save swaps and calendar marks.
function dayMeals(menu){
 return menu.ids.map((id,i)=>({id,slot:plannedSlots[i],label:slots[plannedSlots[i]]})).concat(menu.extras.map(id=>({id,slot:addOnSlots[id],label:'Add-on'})));
}
const currentMealSlot=()=>{const now=new Date(), hour=now.getHours()+now.getMinutes()/60;return hour<10.5?0:hour<16?1:3};
function mealCard({id,slot,label},trim,index,count){
 const r=recipes[id], [kcal,protein]=mealNutrition(id,trim), key=slot+':'+id, open=flipped.has(key);
 const swap=slot===0?'<button type="button" class="glass-button" data-swap-breakfast aria-label="Choose a different breakfast">'+svg('swap')+'Choose</button>':
  slot===1||slot===3?'<button type="button" class="glass-button" data-swap-meal="'+slot+'" aria-label="Choose a different '+slots[slot].toLowerCase()+'">'+svg('swap')+'Choose</button>':'';
 return '<article class="meal-card'+(open?' flipped':'')+'" data-meal-card="'+key+'" aria-roledescription="slide" aria-label="'+(index+1)+' of '+count+': '+label+'">'+
  '<div class="flip-inner"><div class="face front"'+(open?' inert':'')+'>'+mealArt(id)+
  '<button type="button" class="face-hit" data-flip="'+key+'" aria-expanded="'+open+'" aria-label="Show ingredients and method for '+r.name+'"></button>'+
  '<div class="glass-panel"><span class="kicker">'+label+(r.ready?' · Ready to eat':'')+'</span><h3>'+r.name+'</h3>'+avoidNote(id)+
  '<p class="meal-meta"><span>'+r.time+' min</span><span>'+kcal+' kcal</span><span class="protein">'+protein+' g protein</span></p>'+
  '<div class="glass-actions">'+swap+'<button type="button" class="glass-button" data-cook="'+id+'"'+(trims(id,trim)?' data-trim':'')+'>'+svg('cook')+(r.ready?'Prepare':'Cook')+'</button></div></div></div>'+
  '<div class="face back"'+(open?'':' inert')+'><div class="back-head"><span class="kicker">'+label+' · '+kcal+' kcal · '+protein+' g protein</span>'+
  '<button type="button" class="icon-button" data-flip="'+key+'" aria-label="Back to the front of the card">'+svg('close')+'</button></div><h3>'+r.name+'</h3>'+mealMacroRow(id,trim)+
  (trims(id,trim)?'<p class="fine">Trimmed for your target: half the grain and oil.</p>':'')+
  '<h4>Ingredients</h4><ul class="ingredients compact">'+mealItems(id,trim).map(([food,g])=>'<li><span>'+foods[food][0]+'</span><span>'+g+' g'+(dryGrams(food,g)?'<small class="dry">'+dryGrams(food,g)+' g dry</small>':'')+'</span></li>').join('')+'</ul>'+
  '<h4>Method</h4><ol class="steps compact">'+r.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol>'+photoCredit(id)+'</div></div></article>';
}
function mealCarousel(meals,trim,start){
 return '<div class="carousel" data-carousel data-start="'+start+'" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Meals for the day. Swipe or use the arrow keys.">'+
  meals.map((meal,i)=>mealCard(meal,trim,i,meals.length)).join('')+'</div>'+
  '<div class="dots" role="group" aria-label="Go to a meal">'+meals.map((meal,i)=>'<button type="button" class="dot" data-dot="'+i+'" aria-label="'+meal.label+'" aria-current="'+(i===start)+'"></button>').join('')+'</div>';
}
const viewToggle=()=>'<div class="view-toggle" role="group" aria-label="Meal view">'+[['cards','Cards'],['list','List']].map(([key,label])=>
 '<button type="button" data-meal-view="'+key+'" aria-pressed="'+(mealView===key)+'">'+label+'</button>').join('')+'</div>';
const proteinGoal=()=>{const weight=bodyWeight();return weight?Math.round(weight*proteinPerKg()):null};
// Suggest the add-on that closes a protein gap for the fewest calories; leaning out keeps the protein bowl.
function proteinGap(menu,goal){
 if(!goal)return '';
 const short=goal-menu.totals[1];
 if(short<=5)return '<p class="hint hint-good" data-protein-gap>This plan covers your '+goal+' g protein goal.</p>';
 const current=sums(addOnIds()), lean=bodyGoal==='lean';
 const options=Object.entries(addOnPlans).filter(([id,list])=>id!==addOn&&(!lean||leanAddOn(list)))
  .map(([id,list])=>{const extra=sums(list);return {id,gain:extra[1]-current[1],kcal:extra[0]-current[0]}}).filter(option=>option.gain>0);
 const best=options.filter(option=>option.gain>=short).sort((a,b)=>a.kcal-b.kcal)[0]||options.sort((a,b)=>b.gain-a.gain)[0];
 const text=short+' g short of your '+goal+' g protein goal.';
 if(!best)return '<p class="hint" data-protein-gap>'+text+' Add 150 g of dahi or 25 g of roasted edamame.</p>';
 return '<p class="hint" data-protein-gap>'+text+' The '+addOnLabels[best.id].toLowerCase()+' add-on adds '+best.gain+' g protein and '+(best.kcal<0?'saves '+(-best.kcal):best.kcal)+' kcal. '+
  '<button type="button" class="link-button" data-set-addon="'+best.id+'">Use it</button></p>';
}
// Dahi check: the plan's protein leans on strained dahi (8 g protein per 100 g). While dahi uses the generic value,
// show how much protein depends on it and how much lower the day could be with home-set dahi (about 3.5 g per 100 g),
// so the owner enters their own label. Paneer's generic value is already a store-bought average.
const homeDahiProtein=3.5;
function dairyCheck(menu){
 if(nonnegative(labelValues.dahi?.[2]))return '';
 let grams=0;
 for(const id of menu.ids.concat(menu.extras))for(const [key,g] of mealItems(id,menu.trim))if(key==='dahi')grams+=g;
 const fromDahi=Math.round(foods.dahi[2]*grams/100), drop=Math.round(Math.max(0,foods.dahi[2]-homeDahiProtein)*grams/100);
 if(drop<5)return '';
 return '<p class="hint" data-dairy-check>'+fromDahi+' g of this plan’s protein comes from '+grams+' g of dahi. It assumes strained dahi at '+foods.dahi[2]+' g protein per 100 g. '+
  'Home-set dahi has about 3.5 g, so the day could be up to '+drop+' g lower. Strain it or use plain Greek yogurt. '+
  '<button type="button" class="link-button" data-settings-sheet="labels">Enter your label</button></p>';
}
function macroCard(menu,date){
 const [carbs,fat,fiber]=macroSums(menu.ids.concat(menu.extras),menu.trim), extra=date?extraMacros(date):{carbs:0,fat:0,fiber:0,unknown:0};
 const values={protein:Math.round(menu.totals[1]+(date?extraSums(date)[1]:0)),carbs:Math.round(carbs+extra.carbs),fat:Math.round(fat+extra.fat),fiber:Math.round(fiber+extra.fiber)};
 return macroRow(values,macroTargets(menu.target??menu.totals[0]),'Planned nutrition for the day')+unknownNote(extra.unknown);
}
function targetCard(menu,goal,extras=[0,0],date=null){
 const kcal=menu.totals[0]+extras[0], protein=Math.round(menu.totals[1]+extras[1]), sodium=menu.totals[2], target=menu.target, share=target?Math.min(100,Math.round(kcal/target*100)):0, gap=target?kcal-target:0;
 const status=!target?'Fill in About you in Settings to set a target.':Math.abs(gap)<=trimLimit?'Within '+trimLimit+' kcal of your target.':gap>0?kcalText(gap)+' over your target.':kcalText(-gap)+' under your target.';
 return '<section class="card plan-target" aria-labelledby="target-title"><div class="card-head"><h2 id="target-title">Plan vs target</h2><span class="badge">'+goals[bodyGoal]+'</span></div>'+
  '<div class="versus"><div><small>Planned</small><strong data-energy>'+kcal.toLocaleString()+'</strong><span>kcal</span></div><div><small>Target</small><strong>'+(target?target.toLocaleString():'—')+'</strong><span>kcal</span></div>'+
  '<div><small>Protein</small><strong>'+protein+' g</strong><span>'+(goal?'of '+goal+' g':'planned')+'</span></div></div>'+
  (target?'<div class="meter'+(gap>trimLimit?' over':'')+'" role="img" aria-label="Plan is '+share+'% of the target"><span style="width:'+share+'%"></span></div>':'')+
  macroCard(menu,date)+
  '<p class="status-line" data-target-status>'+status+(extras[0]?' Includes '+kcalText(extras[0])+' of extras today.':'')+' Sodium '+sodium.toLocaleString()+' mg before added salt.</p>'+
  (target&&target-cycleOffset(day,week)>=1500&&calorieTarget()?'<p class="fine" data-cycle>'+(liftingWeekday(day,week)?'Lifting day: '+cycleOffsets(week)[0]+' kcal above your daily average.':'Walk or rest day: '+-cycleOffsets(week)[1]+' kcal below your daily average.')+' The week still adds up to your average target.</p>':'')+
  (menu.changes.length?'<ul class="changes" data-trim-changes>'+menu.changes.map(([text,saved])=>'<li>'+svg('check')+'<span>'+text+'</span><strong>−'+saved+' kcal</strong></li>').join('')+'</ul>':'')+
  proteinGap(menu,goal)+dairyCheck(menu)+
  '<div class="switch-row"><span><strong id="trim-label">Auto trim</strong><small>Over target by more than '+trimLimit+' kcal? Halve grain and oil first, then lighten breakfast.</small></span>'+
  '<button type="button" class="switch" role="switch" data-trim-toggle aria-labelledby="trim-label" aria-checked="'+(trimMode==='auto')+'"><span></span></button></div></section>';
}
// Quick add: four presets for food outside the plan, saved as today's extras so they count in the rings,
// Plan vs target and the calendar's plan estimate, which feeds the adaptive calorie target.
const quickPresets=[['shake','Protein shake','1 scoop whey in water',120,24],['restaurant','Restaurant meal','a typical plate, estimate',900,30],['yogurt','Greek yogurt','170 g plain 0%',100,17]];
const quickAddButton=()=>'<button type="button" class="button small quick-add" data-quick-add>+ Quick add</button>';
// Parse a meal description pasted from Claude or ChatGPT (e.g. "Paneer bhurji wrap — 460 kcal, 32g protein").
function parseAiMeal(raw){
 const text=String(raw||'').trim();
 if(!text)return null;
 const kcalMatch=text.match(/(\d{2,4})\s*(?:k?cal|calories)\b/i);
 const protMatch=text.match(/(\d{1,3}(?:\.\d)?)\s*g?\s*(?:of\s+)?protein\b/i)||text.match(/protein[:\s]+(\d{1,3}(?:\.\d)?)\s*g?\b/i);
 if(!kcalMatch)return null;
 const kcal=Math.min(3000,Math.max(0,Math.round(Number(kcalMatch[1]))));
 const protein=protMatch?Math.min(300,Math.max(0,Math.round(Number(protMatch[1])*10)/10)):0;
 let name=text.split(/[\n—–\-:|,(]/)[0].replace(/\b\d+\s*(?:k?cal|calories|g\s*protein)\b/gi,'').trim();
 if(!name||name.length<2)name='AI logged meal';
 return {name:name.slice(0,60),kcal,protein};
}
function quickAddSheet(){
 return '<h2 id="sheet-title">Extra food</h2><p class="secondary">Food outside the plan, added to today.</p>'+
  '<label class="food-search">Find a food<input type="search" data-food-search autocomplete="off" enterkeyhint="search" placeholder="Paneer, banana, dal…"></label><div data-food-results aria-live="polite">'+foodResults('')+'</div><h3>Quick add</h3><div class="option-list">'+
  quickPresets.map(([id,name,serving,kcal,protein])=>'<button type="button" class="option" data-quick-preset="'+id+'"><span><strong>'+name+'</strong><small>'+serving+' · '+kcal+' kcal · '+protein+' g protein</small></span></button>').join('')+'</div>'+
  '<form class="ai-paste-form" data-ai-meal-form><h3>Paste AI meal</h3><p class="fine">Paste a line from Claude or ChatGPT (e.g. “Paneer wrap — 460 kcal, 32 g protein”).</p>'+
  '<div class="pin-note-row"><input name="ai" type="text" maxlength="240" placeholder="Dish name — 450 kcal, 30g protein" required><button type="submit" class="button">Log</button></div></form>'+
  '<form class="extra-form quick-form" data-extra-form="'+today+'" data-quick-form><h3>Custom</h3><div class="field-grid">'+
  '<label>Calories (kcal)<input name="kcal" type="number" min="0" max="3000" step="1" inputmode="numeric" required></label>'+
  '<label>Protein (g)<input name="protein" type="number" min="0" max="300" step="0.1" inputmode="decimal" value="0"></label>'+
  [['carbs','Carbs'],['fat','Fat'],['fiber','Fibre']].map(([key,label])=>'<label>'+label+' (g, optional)<input name="'+key+'" type="number" min="0" max="'+savedFoodFields[key]+'" step="0.1" inputmode="decimal"></label>').join('')+
  '<label class="wide">Name<input name="name" type="text" maxlength="60" autocomplete="off" placeholder="Quick add"></label>'+
  '<label class="wide check-row"><input name="keep" type="checkbox"> Save to my foods</label></div>'+
  '<div class="actions"><button class="button primary" type="submit">Add</button></div></form><p class="fine" role="status" data-extras-status></p>';
}
// Micronutrient watchlist for a menu day: planned meals and add-ons, plus the supplements ticked in Supplements.
// Targets are adult reference intakes; iron uses 1.8 times the usual amount because plant iron is absorbed less well.
const microTargets=[['fiber','Fibre',38,'g','min'],['iron','Iron',14,'mg','min'],['b12','Vitamin B12',2.4,'µg','min'],['calcium','Calcium',1000,'mg','min',2500],['sodium','Sodium',2000,'mg','max']];
// Fibre and iron references depend on age and sex, from About you; without it they use the higher fibre value.
const microTarget=(key,usual)=>key==='fiber'?fiberTarget():key==='iron'&&about.sex==='female'&&(ageNow()??0)<=50?32:usual;
function microTotals(ids,trim){
 const total={fiber:0,iron:0,calcium:0,b12:0,sodium:0};
 for(const id of ids)for(const [key,g] of mealItems(id,trim)){
  const [fiber,iron,calcium,b12]=micros[key]||[0,0,0,0];
  total.fiber+=fiber*g/100;total.iron+=iron*g/100;total.calcium+=calcium*g/100;total.b12+=b12*g/100;total.sodium+=foods[key][3]*g/100;
 }
 return total;
}
function microCard(menu){
 const total=microTotals(menu.ids.concat(menu.extras),menu.trim);
 const covered={b12:supps.b12,calcium:supps.calcium,iron:supps.iron};
 const rows=microTargets.map(([key,name,usual,unit,kind,ul])=>{
  const target=microTarget(key,usual);
  const value=total[key], share=Math.min(100,Math.round(value/target*100)), shown=numberText(value,value<10?1:0)+' '+unit;
  const overUl=Boolean(ul&&value>ul);
  const status=overUl?'high':kind==='max'?(value>target?'high':value>target*.65?'ok':'good'):covered[key]?'supp':value>=target?'good':value>=target*.7?'ok':'low';
  const note=overUl?'Over '+ul.toLocaleString()+' '+unit+' UL':{good:kind==='max'?'Well under':'Covered',ok:kind==='max'?'Moderate':'Close',low:'Low',high:'High',supp:'+ supplement'}[status];
  return '<li class="micro micro-'+status+'"><span class="micro-name">'+name+'</span><span class="micro-bar" aria-hidden="true"><i style="width:'+share+'%"></i></span><span class="micro-value">'+shown+'<small>'+note+'</small></span></li>';
 }).join('');
 return '<details class="fold micro-card" id="micro"'+openAttr('micro')+'><summary>Micronutrient watchlist<small>'+microSummary(total,covered)+'</small></summary><div class="fold-body"><ul class="micro-list" data-micros>'+rows+'</ul>'+
  '<p class="fine">From this day’s planned meals and add-on, before added salt, plus supplements ticked in <a href="#supplements">Supplements</a>. Daily references: fibre '+fiberTarget()+' g, iron '+microTarget('iron',14)+' mg (vegetarian), B12 2.4 µg, calcium 1,000–2,500 mg and sodium under 2,000 mg total. Keep chai/coffee 1 hour away from dal or spinach, and use iodized table salt.</p></div></details>';
}
function microSummary(total,covered){
 const low=microTargets.filter(([key,,target,,kind])=>kind==='min'&&!covered[key]&&total[key]<microTarget(key,target)*.7).map(([,name])=>name);
 return low.length?'Low: '+low.join(', '):'Nothing low';
}
function quickAdd(item){
 const items=[...(extraLog[today]||[]),item];
 if(items.length>40){extrasStatus('Today has 40 extras, the most a day can hold.');return}
 const next={...extraLog,[today]:items};
 if(!save('ff-extras',next)){extrasStatus('Your browser could not save this extra.');return}
 extraLog=next;
 closeSheet();
 render(false);
 toast('Added '+item.name+': '+kcalText(item.kcal)+' · '+gramsText(item.protein)+' to today.');
}
const moreButton=(attr,label='More options',dot=false)=>'<button type="button" class="icon-button ui-more-btn" '+attr+' aria-label="'+label+'">'+svg('more')+(dot?'<i class="ui-dot" aria-hidden="true"></i>':'')+'</button>';
function planOptionsSheet(){
 const menu=dayMenu(week,day), lean=bodyGoal==='lean';
 return '<h2 id="sheet-title">Meal options</h2>'+
  '<div class="sheet-actions"><button type="button" class="button" data-quick-add>+ Quick add extra</button>'+
  '<button type="button" class="button" data-open-bulk-prep>'+svg('cook')+'Bulk prep (2–3 days)</button>'+
  '<button type="button" class="button" data-meal-view="'+(mealView==='cards'?'list':'cards')+'">Switch to '+(mealView==='cards'?'List':'Photo cards')+' view</button></div>'+
  '<div class="sheet-section"><div class="inline-select"><label for="addon-select">Daily add-on</label><select id="addon-select">'+Object.keys(addOnPlans).map(key=>'<option value="'+key+'" '+(addOn===key?'selected':'')+'>'+addOnLabels[key]+(key==='none'?'':' · +'+sums(addOnPlans[key])[0]+' kcal')+'</option>').join('')+'</select></div>'+
  '<div class="switch-row"><span><strong id="trim-label">Auto trim</strong><small>Over target by more than '+trimLimit+' kcal? Halve grain and oil first.</small></span>'+
  '<button type="button" class="switch" role="switch" data-trim-toggle aria-labelledby="trim-label" aria-checked="'+(trimMode==='auto')+'"><span></span></button></div>'+
  '<p class="fine" style="margin-top:8px">'+(lean?'Lean-out portions trim cooked rice/quinoa by 35% and oil by 30%, keeping protein foods unchanged.':'Holding steady uses full portions. Change goal in Settings.')+'</p></div>';
}
function planNutritionSheet(){
 const date=planDate(), menu=menuOn(date), goal=proteinGoal();
 const lean=bodyGoal==='lean', perKg=proteinPerKg(), weight=bodyWeight();
 const proteinReference=weight?'about '+Math.round(weight*perKg)+' g per day ('+perKg+' g/kg)':'about '+perKg+' g per kg per day';
 const portionNote=(lean?'lean-out portions':'full portions')+(menu.extras.length?' · with add-on':'')+(menu.trim?' · trimmed to target':'');
 return '<h2 id="sheet-title">Nutrition &amp; targets</h2><p class="secondary">'+dayNames[day]+' · '+portionNote+'</p>'+
  targetCard(menu,goal,extraSums(date),date)+microCard(menu)+
  '<div class="fold-list">'+fold('training-food','Eating around training',trainingFood(menu))+'</div>'+
  '<div class="sheet-section">'+planCalories(menu.ids,menu.totals[0])+'<p class="fine">For resistance training'+(lean?' while losing fat':'')+', '+proteinReference+' is a practical reference. Sodium excludes added salt. Replace generic dairy/paneer values in <a href="#settings">Settings</a>.</p></div>';
}
// Timing matters less than the day's total, so this points to meals already on the plan.
function trainingFood(menu){
 const weight=bodyWeight(), dose=weight?Math.max(20,Math.min(40,Math.round(weight*.3)))+' g':'20–40 g', meals=menu.ids.map((id,i)=>[slots[plannedSlots[i]],mealNutrition(id,menu.trim)[1],mealMacros(id,menu.trim)[0]]);
 return '<p><strong>Before:</strong> eat a normal meal 1–3 hours ahead. '+meals.map(([name,,carbs])=>name+' has '+carbs+' g of carbs').join(', ')+'. If you train more than 3 hours after eating, a banana about 45 minutes before is enough.</p>'+
  '<p><strong>After:</strong> have about '+dose+' of protein within a few hours. '+meals.map(([name,protein])=>name+' has '+protein+' g').join(', ')+'. A whey shake is handy when your next meal is far off.</p>'+
  '<p><strong>Across the day:</strong> spread protein over 3–4 meals. The daily total matters most. <a href="https://pubmed.ncbi.nlm.nih.gov/28642676/">ISSN protein position stand</a></p>'+
  '<p class="fine">Drink to thirst and more on training days. Never cut water to look leaner.</p>';
}
function mealActionSheet(id,slot,trim){
 const r=recipes[id], [kcal,protein]=mealNutrition(id,trim), isAddon=slot==='addon';
 const slotNum=isAddon?null:Number(slot);
 return '<div class="recipe-photo is-wide">'+mealArt(id)+'</div>'+
  '<h2 id="sheet-title">'+r.name+'</h2><p class="secondary">'+kcal+' kcal · '+protein+' g protein · '+(r.ready?'No cooking':r.time+' min')+(trims(id,trim)?' · Trimmed':'')+'</p>'+mealMacroRow(id,trim)+avoidNote(id)+
  '<div class="sheet-actions"><button type="button" class="button primary" data-cook="'+id+'"'+(trim?' data-trim':'')+'>'+svg('cook')+(r.ready?'Assemble step-by-step':'Start cook mode')+'</button>'+
  '<button type="button" class="button" data-recipe="'+id+'"'+(trim?' data-trim':'')+'>Full recipe &amp; servings</button>'+
  (isAddon?'':'<button type="button" class="button" '+(slotNum===0?'data-swap-breakfast':'data-swap-meal="'+slotNum+'"')+'>'+svg('swap')+'Choose a different '+slots[slotNum].toLowerCase()+'</button>')+'</div>';
}
// The picture row on Plan and Gym. Swiping it, or tapping a row below, chooses what the title and buttons act on;
// tapping the picture opens it. The choice belongs to one day and clears when the page is left.
let heroPick={gym:null,plan:null};
const pickedIndex=(kind,key,fallback,count)=>heroPick[kind]?.key===key&&heroPick[kind].index<count?heroPick[kind].index:fallback;
function heroSwipe(kind,slides,index,label){
 return '<div class="hp-swipe hp-swipe-'+kind+'" data-hero-swipe="'+kind+'" data-start="'+index+'" role="group" aria-label="'+label+'">'+slides.join('')+'</div>'+
  (slides.length>1?'<div class="hp-dots" aria-hidden="true">'+slides.map((_,i)=>'<i'+(i===index?' class="on"':'')+'></i>').join('')+'</div>':'');
}
// One calendar for every page. Day shows a date in full, Week lists its seven days and Month shows the grid with the
// chosen day underneath. The date is shared, so it stays the same from Meals to Gym to Calendar; Today starts on today.
let viewDate=today;
const calScope={today:'day',plan:'day',gym:'day',tracker:'day'}, calScopes={day:'Day',week:'Week',month:'Month'};
function goToDate(key){
 const date=dateFrom(key);
 viewDate=key;week=weekOf(date);day=dayOf(date);gymDay=day;gymMonday=mondayOf(date);selectedDate=key;month=date;
}
// Meals can also be opened by menu week, which means the next time that week comes round.
function planDate(){
 const date=dateFrom(viewDate);
 return weekOf(date)===week&&dayOf(date)===day?viewDate:dateKey(offset(menuWeekStart(week).monday,day));
}
const calDate=kind=>kind==='plan'?planDate():kind==='gym'?dateKey(offset(gymMonday,gymDay)):kind==='tracker'?selectedDate:viewDate;
// The menu for a date, with the meals that were ticked then in place of later picks.
function menuOn(key){
 const {ids,previousPlan,w,d}=dayPlan(key), menu=dayMenu(w,d,undefined,earlierEra(key));
 if(previousPlan||ids.join()===menu.ids.join())return menu;
 const all=ids.concat(menu.extras);
 return {...menu,ids,base:sums(all),totals:menuSums(all,menu.trim),changes:[]};
}
function dayProgress(key){
 const {ids,mealSlots}=dayPlan(key), entry=log[key]||{}, workout=workoutForDate(dateFrom(key));
 return {meals:mealSlots.filter(slot=>entry[slot]==='done').length,planned:ids.length,workout,lifted:entry[workoutSlot]==='done',missed:entry[workoutSlot]==='missed'};
}
const calendarWords={'Shoulders':'Delts','Recovery':'Rest','Body':'Travel','Day':'Off'};
const workoutWord=workout=>{const word=workout.label.split(/[ ,&]/)[0];return calendarWords[word]??word};
// VoiceOver reads "Tuesday, December 29, Back & biceps", built around the number that is shown.
const spokenDay=(date,number,info)=>'<span class="visually-hidden">'+dayNames[dayOf(date)]+', '+date.toLocaleDateString(undefined,{month:'long'})+' </span>'+number+'<span class="visually-hidden">'+info+'</span>';
function weekTitle(monday){
 const end=offset(monday,6), part=date=>date.toLocaleDateString(undefined,{month:'short',day:'numeric'});
 return part(monday)+'–'+(end.getMonth()===monday.getMonth()?end.getDate():part(end));
}
function calendarBar(kind){
 const key=calDate(kind), date=dateFrom(key), scope=calScope[kind], monday=mondayOf(date), monthly=scope==='month', unit=monthly?'month':'week';
 const title=scope==='week'?weekTitle(monday):date.toLocaleDateString(undefined,{month:'short',year:'numeric'});
 const pills=scope!=='day'?'':'<div class="ui-day-strip'+(kind==='gym'?' workout-week':'')+'" role="group" aria-label="'+({plan:'Meals',gym:'Weekly workouts'}[kind]??'Days')+'">'+days.map((name,i)=>{
  const d=offset(monday,i), k=dateKey(d), {workout,lifted}=dayProgress(k), eaten=dayComplete(k);
  const mark=kind==='gym'?(workout.lifts.length?' has-lift':'')+(lifted?' is-done':''):kind==='plan'?(eaten?' is-done':''):eaten||lifted?' is-done':'';
  const moved=kind==='gym'&&i===0&&tuesdayStarts.includes(dateKey(offset(d,1)));
  const info=kind==='gym'?', '+(moved?'Moved to Tuesday':workout.label)+(lifted?', done':''):(eaten?', meals done':'')+(kind!=='plan'&&lifted?', workout done':'');
  return '<button type="button" class="ui-day-pill cal-day-pill'+mark+(k===today?' is-today':'')+'" data-cal-kind="'+kind+'" data-cal-date="'+k+'"'+(kind==='gym'?' data-gym="'+i+'"':'')+' aria-pressed="'+(k===key)+'"'+(k===today?' aria-current="date"':'')+'>'+
   '<small aria-hidden="true">'+name.slice(0,1)+'</small>'+spokenDay(d,'<strong>'+d.getDate()+'</strong>',info)+'<i aria-hidden="true"></i></button>';
 }).join('')+'</div>';
 return '<section class="cal" data-cal="'+kind+'" aria-label="Calendar"><div class="cal-bar"><button type="button" class="cal-nav" data-cal-step="-1" data-cal-kind="'+kind+'" aria-label="Previous '+unit+'">'+calArrow(-1)+'</button>'+
  '<button type="button" class="cal-title" data-cal-today data-cal-kind="'+kind+'"'+(key===today?' disabled':'')+'><strong>'+title+'</strong>'+(key===today?'':'<small><span class="visually-hidden">Go to </span>Today</small>')+'</button>'+
  '<button type="button" class="cal-nav" data-cal-step="1" data-cal-kind="'+kind+'" aria-label="Next '+unit+'">'+calArrow(1)+'</button>'+
  '<div class="cal-scope" role="group" aria-label="View">'+Object.entries(calScopes).map(([id,label])=>'<button type="button" data-cal-scope="'+id+'" data-cal-kind="'+kind+'" aria-pressed="'+(id===scope)+'">'+label+'</button>').join('')+'</div></div>'+
  pills+(monthly?monthGrid(kind,key):'')+'</section>';
}
const calArrow=dir=>'<svg viewBox="0 0 12 20" aria-hidden="true"><path d="'+(dir<0?'M9.5 3.5 3 10l6.5 6.5':'M2.5 3.5 9 10l-6.5 6.5')+'"/></svg>';
function monthGrid(kind,selected){
 const date=dateFrom(selected), first=new Date(date.getFullYear(),date.getMonth(),1,12), count=new Date(date.getFullYear(),date.getMonth()+1,0,12).getDate();
 let cells=days.map(name=>'<span class="cal-head" aria-hidden="true">'+name.slice(0,1)+'</span>').join('')+'<span></span>'.repeat(dayOf(first));
 for(let i=1;i<=count;i++){
  const d=new Date(first.getFullYear(),first.getMonth(),i,12), key=dateKey(d), {meals,planned,workout,lifted,missed}=dayProgress(key);
  const anyMissed=Object.values(log[key]||{}).includes('missed');
  const share=kind==='gym'?lifted?100:0:kind==='plan'?meals/planned*100:(meals+(lifted?1:0))/(planned+1)*100;
  const marks=kind==='gym'?'<span class="cal-word'+(workout.lifts.length?' is-lift':'')+'" aria-hidden="true">'+workoutWord(workout)+'</span>'
   :'<span class="marks" aria-hidden="true">'+(kind==='plan'?'':(anyMissed?'<i class="red"></i>':'')+(daysOff[key]?'<i class="off-mark"></i>':'')+(calorieLog[key]?'<i class="calorie-mark"></i>':'')+(checkins[key]?'<i class="checkin-mark"></i>':''))+'</span>';
  const info=kind==='gym'?workout.label+(lifted?', done':missed?', missed':''):meals+' of '+planned+' meals done'+(kind==='plan'?'':', '+workout.label+(lifted?' done':'')+(anyMissed?', something missed':''));
  cells+='<button type="button" class="cal-day" data-cal-kind="'+kind+'" data-cal-date="'+key+'"'+(kind==='tracker'?' data-date="'+key+'"':'')+' aria-pressed="'+(key===selected)+'"'+(key===today?' aria-current="date"':'')+'>'+
   spokenDay(d,'<span class="day-num'+(key>today?' future':'')+'" style="--p:'+Math.round(share)+'">'+i+'</span>',', '+info)+marks+'</button>';
 }
 const legend=kind==='gym'||kind==='plan'?'':'<p class="fine cal-legend" aria-hidden="true"><span><i class="red"></i>Missed</span><span><i class="off-mark"></i>Day off</span><span><i class="calorie-mark"></i>Calories</span><span><i class="checkin-mark"></i>Check-in</span></p>';
 return '<div class="calendar">'+cells+'</div>'+legend;
}
function periodSummary(kind,keys){
 const past=keys.filter(key=>key<=today), all=past.map(dayProgress);
 if(!past.length)return kind==='gym'?keys.filter(key=>workoutForDate(dateFrom(key)).lifts.length).length+' strength days planned':'Nothing to log yet';
 const lifting=past.filter((_,i)=>all[i].workout.lifts.length), lifted=past.filter((_,i)=>all[i].workout.lifts.length&&(all[i].lifted||setCount(past[i])>0)).length;
 const planned=keys.filter(key=>workoutForDate(dateFrom(key)).lifts.length).length;
 const mealText=all.reduce((sum,item)=>sum+item.meals,0)+' of '+keys.reduce((sum,key)=>sum+dayPlan(key).ids.length,0)+' meals eaten';
 const liftText=lifted+' of '+planned+' strength days done';
 return kind==='gym'?liftText:kind==='plan'?mealText:mealText+' · '+liftText;
}
const dateBlock=key=>'<span class="cal-date'+(key===today?' is-today':'')+'"><small>'+days[dayOf(dateFrom(key))]+'</small><strong>'+dateFrom(key).getDate()+'</strong></span>';
function weekList(kind){
 const monday=mondayOf(dateFrom(calDate(kind))), keys=days.map((_,i)=>dateKey(offset(monday,i)));
 return '<p class="cal-summary">'+periodSummary(kind,keys)+'</p><div class="ui-list cal-week-list">'+keys.map(key=>{
  const {meals,planned,workout,lifted}=dayProgress(key), session=kind==='plan'?null:sessionPlan(key);
  let title, sub, value;
  if(kind==='plan'){
   const menu=menuOn(key);
   title=menu.ids.map(id=>'<span>'+recipes[id].name+'</span>').join('');
   sub=kcalText(menu.totals[0])+' · '+Math.round(menu.totals[1])+' g protein';value=meals?meals+' of '+planned:'';
  }else{
   const total=session.sets.reduce((sum,n)=>sum+n,0), done=setCount(key), lifting=session.keys.length;
   title=workout.name;
   sub=kind==='gym'?(lifting?session.keys.map(lift=>lifts[lift].name).join(', '):workout.duration):meals+' of '+planned+' meals'+(checkins[key]?' · Checked in':'');
   value=lifted?'Done':done?done+' of '+total+' sets':lifting?total+' sets':'Rest';
  }
  return '<button type="button" class="ui-row cal-row'+(kind==='plan'?' is-meals':'')+'" data-cal-kind="'+kind+'" data-cal-date="'+key+'" data-cal-open>'+dateBlock(key)+
   '<span class="ui-row-body"><span class="ui-row-title">'+title+'</span><span class="ui-row-sub">'+sub+'</span></span><span class="ui-row-val">'+value+'</span>'+chevRight+'</button>';
 }).join('')+'</div>';
}
function mealRows(key){
 const menu=menuOn(key), {ids,mealSlots,previousPlan}=dayPlan(key), entry=log[key]||{};
 return ids.map((id,i)=>[id,mealSlots[i],slots[mealSlots[i]],mealSlots[i]]).concat(previousPlan?[]:menu.extras.map(id=>[id,'addon','Add-on',addOnSlots[id]])).map(([id,slot,label,mark])=>{
  const recipe=recipes[id], [kcal,protein]=mealNutrition(id,menu.trim), done=entry[mark]==='done';
  return '<button type="button" class="ui-row'+(done?' is-done':'')+'" data-meal-detail="'+id+'" data-meal-slot="'+slot+'"'+(menu.trim?' data-trim':'')+'><span class="ui-row-thumb">'+mealArt(id,'thumb')+'</span><span class="ui-row-body"><span class="ui-row-kicker">'+label+'</span><span class="ui-row-title">'+recipe.name+'</span><span class="ui-row-sub">'+(recipe.ready?'No cooking':recipe.time+' min')+' · '+protein+' g protein</span></span><span class="ui-row-val">'+(done?'Eaten':kcal+' kcal')+'</span>'+chevRight+'</button>';
 }).join('');
}
// The chosen day under the month grid: the same rows as the Day view.
function monthDay(kind){
 const key=calDate(kind), date=dateFrom(key), workout=workoutForDate(date), first=new Date(date.getFullYear(),date.getMonth(),1,12);
 const keys=Array.from({length:new Date(date.getFullYear(),date.getMonth()+1,0,12).getDate()},(_,i)=>dateKey(offset(first,i)));
 const rows=kind==='gym'?liftRows(key,-1)||'<div class="ui-row"><span class="ui-row-ic tone-nutrition" aria-hidden="true">'+svg('walk')+'</span><span class="ui-row-body"><span class="ui-row-title">'+workout.name+'</span><span class="ui-row-sub">'+workout.detail+'</span></span></div>':mealRows(key);
 return '<p class="cal-summary">'+periodSummary(kind,keys)+'</p><div class="cal-day-head"><div><h2>'+dayDate.format(date)+'</h2><p class="secondary">'+(kind==='gym'?workout.name+' · '+workout.duration:currentMenusOn(key)[weekOf(date)].name)+'</p></div>'+
  '<button type="button" class="button small" data-cal-open data-cal-kind="'+kind+'" data-cal-date="'+key+'">Open day</button></div><div class="ui-list" role="region" aria-label="'+(kind==='gym'?'Exercises':'Meals')+'">'+rows+'</div>';
}
const currentMenusOn=key=>menusFor(earlierEra(key));
function stepCalendar(kind,step){
 const date=dateFrom(calDate(kind));
 if(calScope[kind]!=='month'){goToDate(dateKey(offset(date,step*7)));return}
 const last=new Date(date.getFullYear(),date.getMonth()+step+1,0,12).getDate();
 goToDate(dateKey(new Date(date.getFullYear(),date.getMonth()+step,Math.min(date.getDate(),last),12)));
}
function planDay(){
 const date=planDate(), menu=menuOn(date), meals=dayMeals(menu), isToday=date===today, entry=log[date]||{};
 const isDone=meal=>entry[meal.label==='Add-on'?addOnSlots[meal.id]:meal.slot]==='done';
 const now=isToday?Math.max(0,meals.findIndex(meal=>meal.slot===currentMealSlot())):0;
 // The next meal is the first one not eaten, starting from the current time of day.
 const later=meals.findIndex((meal,i)=>i>=now&&!isDone(meal)), any=meals.findIndex(meal=>!isDone(meal)), next=later>=0?later:any;
 const key=week+':'+day;
 return {date,menu,meals,isToday,isDone,next,key,index:pickedIndex('plan',key,isToday?Math.max(0,next):0,meals.length)};
}
function planPanel(info=planDay()){
 const {date,menu,meals,isToday,isDone,next,index,key}=info, meal=meals[index], r=recipes[meal.id], [kcal,protein]=mealNutrition(meal.id,menu.trim), done=isDone(meal);
 const title=isToday&&next<0&&heroPick.plan?.key!==key?'All Meals Done':done?meal.label+' Is Done':isToday?(index===next?meal.label+' Is Next':'Today’s '+meal.label):dayNames[day]+'’s '+meal.label;
 return '<h2 class="hp-title" id="hp-title">'+title+'</h2><p class="hp-lead">'+r.name+' · '+(r.ready?'no cooking':r.time+' min')+' · '+kcal+'\u00a0kcal · '+protein+'\u00a0g\u00a0protein</p>'+mealMacroRow(meal.id,menu.trim)+avoidNote(meal.id)+
  '<div class="ui-hero-actions"><button type="button" class="button primary" data-cook="'+meal.id+'"'+(menu.trim?' data-trim':'')+'>'+svg('cook')+(r.ready?'Assemble ':'Cook ')+meal.label.toLowerCase()+'</button>'+
  (meal.label==='Add-on'||done||date<today?'':'<button type="button" class="button" '+(meal.slot===0?'data-swap-breakfast':'data-swap-meal="'+meal.slot+'"')+' aria-label="Swap '+meal.label.toLowerCase()+'">'+svg('swap')+'Swap</button>')+'</div>';
}
function plan(){
 const title=head('Meals',segments('plan'),moreButton('data-meal-options','Meal options')), bar=calendarBar('plan');
 if(calScope.plan==='week')return title+bar+weekList('plan');
 if(calScope.plan==='month')return title+bar+monthDay('plan');
 const info=planDay(), {date,menu,meals,isToday}=info, goal=proteinGoal();
 const [extraKcal,extraPro]=extraSums(date);
 const totalKcal=menu.totals[0]+extraKcal, totalPro=Math.round(menu.totals[1]+extraPro);
 const micro=microTotals(menu.ids.concat(menu.extras),menu.trim);
 const covered={b12:supps.b12,calcium:supps.calcium,iron:supps.iron};
 const lowNote=microSummary(micro,covered);
 const {isDone,index,key:viewKey}=info;
 const start=carouselAt?.key===viewKey?Math.min(carouselAt.index,meals.length-1):isToday?Math.max(0,meals.findIndex(meal=>meal.slot===currentMealSlot())):0;
 const plates=meals.map((meal,i)=>'<button type="button" class="hp-slide'+(i===index?' is-on':'')+'" data-meal-detail="'+meal.id+'" data-meal-slot="'+(meal.label==='Add-on'?'addon':meal.slot)+'"'+(menu.trim?' data-trim':'')+' tabindex="'+(i===index?0:-1)+'">'+
  '<span class="hp-plate'+(isDone(meal)?' is-done':'')+'"><span>'+mealArt(meal.id)+'</span>'+(isDone(meal)?'<b aria-hidden="true">'+svg('check')+'</b>':'')+'</span><span class="visually-hidden">Open '+meal.label.toLowerCase()+': '+recipes[meal.id].name+(isDone(meal)?', eaten':'')+'</span></button>');
 const stat=(label,value,note)=>'<div><dt>'+label+'</dt><dd>'+value+(note?'<small>'+note+'</small>':'')+'</dd></div>';
 const kicker='<p class="kicker plan-kicker">'+(isToday?'Today':dayDate.format(dateFrom(date)))+' · Week '+(week+1)+' · '+currentMenusOn(date)[week].name+(menu.trim?' · Trimmed':'')+'</p>';
 const hero='<section class="hp hp-plan" aria-label="Meal pictures for '+dayNames[day]+'">'+heroSwipe('plan',plates,index,'Pictures of '+(isToday?'today’s':dayNames[day]+'’s')+' meals')+kicker+'<div data-hero-panel="plan" aria-live="polite">'+planPanel(info)+'</div>'+
  '<dl class="hp-stats">'+stat('Planned for the day',kcalText(totalKcal),menu.target?'Target '+kcalText(menu.target):'')+'</dl>'+macroCard(menu,date)+'</section>';
 const listRows=meals.map((meal,i)=>{
  const r=recipes[meal.id], [kcal,protein]=mealNutrition(meal.id,menu.trim);
  return '<button type="button" class="ui-row ui-pick'+(isDone(meal)?' is-done':'')+'" data-hero-pick="plan" data-index="'+i+'" aria-pressed="'+(i===index)+'">'+
   '<span class="ui-row-thumb">'+mealArt(meal.id,'thumb')+'</span>'+
   '<span class="ui-row-body"><span class="ui-row-kicker">'+meal.label+'</span><span class="ui-row-title">'+r.name+'</span><span class="ui-row-sub">'+(r.ready?'No cooking':r.time+' min')+' · '+protein+' g protein</span></span>'+
   '<span class="ui-row-val">'+(isDone(meal)?'Eaten':kcal+' kcal')+'</span></button>';
 }).join('');
 return title+bar+
 '<section id="weekly" data-swipe-day="plan">'+(mealView==='cards'?kicker:'')+
 (mealView==='cards'?'<h2 class="visually-hidden">Meals for '+dayNames[day]+'</h2>'+mealCarousel(meals,menu.trim,start):hero+'<div class="ui-list" role="region" aria-label="Meals for '+dayNames[day]+'">'+listRows+'</div>')+
 '<div class="ui-list"><button type="button" class="ui-row" data-plan-nutrition>'+
 '<span class="ui-row-ic tone-nutrition" aria-hidden="true">'+svg('flame')+'</span>'+
 '<span class="ui-row-body"><span class="ui-row-title">Nutrition details</span><span class="ui-row-sub">'+kcalText(totalKcal)+' · '+totalPro+' g protein · '+lowNote+'</span></span>'+
 chevRight+'</button></div></section>';
}
// Picker filters. A recipe can match several; chips with no matching recipes are left out.
const gujaratiStyle=['khaman','bhurji','khichdikadhi','magpaneer','dalpaneer','tametapaneer'];
const pulses=['chana','rajma','lobia','masoor','mixdal','moong','masoordal','toor','mag'];
const pickFilters=[
 ['quick','Under 20 min',r=>r.ready||r.time<20],
 ['paneer','Paneer',r=>r.items.some(([key])=>key==='paneer')],
 ['soy','Tofu & edamame',r=>r.items.some(([key])=>['tofu','edamame','dryedamame'].includes(key))],
 ['dal','Dal & beans',r=>r.items.some(([key])=>pulses.includes(key))],
 ['gujarati','Gujarati-style',r=>gujaratiStyle.includes(r.id)],
 ['ready','No cooking',r=>Boolean(r.ready)]
];
const pickTags=id=>pickFilters.filter(([,,test])=>test(recipes[id])).map(([key])=>key);
const signed=(value,unit)=>(value>0?'+':value<0?'−':'±')+Math.abs(value)+unit;
function optionRow(id,attrs,pressed,tag,current){
 const r=recipes[id], [kcal,protein]=r.nutrition;
 // Compared with the meal chosen now, so the effect on the day's totals is clear before picking.
 const change=current&&current!==id?'<em class="option-change'+(protein>=recipes[current].nutrition[1]?' up':'')+'">'+signed(protein-recipes[current].nutrition[1],' g protein')+' · '+signed(kcal-recipes[current].nutrition[0],' kcal')+'</em>':'';
 return '<button type="button" class="option" '+attrs+' data-tags="'+pickTags(id).join(' ')+'" aria-pressed="'+pressed+'"><span class="meal-thumb">'+mealArt(id,'thumb')+'</span><span><strong>'+r.name+'</strong><small>'+kcal+' kcal · '+protein+' g protein · '+(r.ready?'no cooking':r.time+' min')+(tag?' · '+tag:'')+'</small>'+(avoidsIn(id).length?'<em class="option-change avoid">Contains '+listText(avoidsIn(id))+'</em>':'')+change+'</span></button>';
}
function pickChips(ids){
 const chips=pickFilters.filter(([key])=>ids.some(id=>pickTags(id).includes(key)));
 return '<div class="pick-filters" role="group" aria-label="Filter meals"><button type="button" class="chip" data-pick-filter="all" aria-pressed="true">All</button>'+
  chips.map(([key,label])=>'<button type="button" class="chip" data-pick-filter="'+key+'" aria-pressed="false">'+label+'</button>').join('')+'</div>';
}
const pickNote=(w,d)=>days[d]+', menu week '+(w+1)+'. Your pick replaces the menu suggestion for this day and repeats every 4 weeks. Totals and groceries update to match.';
function mealSwapSheet(slot,w=week,d=day){
 const index=slot===1?1:2, current=idsFor(w,d)[index], planned=currentMenus()[w].sets[cycle[d]][index];
 const thisWeek=new Set(currentMenus()[w].sets.flatMap(set=>set.slice(1)));
 const choices=mainChoices.slice().sort((a,b)=>avoidsIn(a).length-avoidsIn(b).length||(b===planned)-(a===planned)||thisWeek.has(b)-thisWeek.has(a)||recipes[b].nutrition[1]-recipes[a].nutrition[1]);
 return '<h2 id="sheet-title">Choose '+slots[slot].toLowerCase()+'</h2><p class="secondary">'+pickNote(w,d)+'</p>'+pickChips(choices)+'<div class="option-list">'+
  choices.map(id=>optionRow(id,'data-choose-meal="'+id+'" data-slot="'+slot+'" data-w="'+w+'" data-d="'+d+'"',id===current,id===planned?'On the menu':thisWeek.has(id)?'This menu week':'',current)).join('')+'</div>'+
  '<p class="fine pick-empty" hidden>No meals match this filter.</p>';
}
function breakfastSheet(w=week,d=day){
 const current=idsFor(w,d)[0], planned=currentMenus()[w].sets[cycle[d]][0];
 const choices=breakfastRecipes.map(r=>r.id).sort((a,b)=>avoidsIn(a).length-avoidsIn(b).length||(b===planned)-(a===planned));
 return '<h2 id="sheet-title">Choose breakfast</h2><p class="secondary">'+pickNote(w,d)+' Dal chillas need the dal soaked first.</p>'+pickChips(choices)+'<div class="option-list">'+
  choices.map(id=>optionRow(id,'data-choose-breakfast="'+id+'" data-w="'+w+'" data-d="'+d+'"',id===current,id===planned?'On the menu':'',current)).join('')+'</div>'+
  '<p class="fine pick-empty" hidden>No breakfasts match this filter.</p>';
}
// The menu week and day a picker button refers to: its own data, or the day open on Meals.
function pickDay(ds){
 const w=Number(ds.w), d=Number(ds.d);
 return Number.isInteger(w)&&w>=0&&w<4&&Number.isInteger(d)&&d>=0&&d<7&&ds.w!==undefined&&ds.d!==undefined?[w,d]:[week,day];
}
// My menu: a whole menu week on one screen. Each pick is the same swap Choose makes on a meal card,
// so Today, Meals and Groceries follow it, and it comes back when this menu week does, every 4 weeks.
const plannerSlots=[[0,'Breakfast'],[1,'Lunch'],[3,'Dinner']];
const dateRange=(from,to)=>typeof shortDate.formatRange==='function'?shortDate.formatRange(from,to):shortDate.format(from)+'–'+shortDate.format(to);
function menuWeekStart(w){
 const now=dateFrom(today), ahead=(w-weekOf(now)+4)%4;
 return {monday:offset(mondayOf(now),ahead*7),ahead};
}
const weekPicks=w=>days.reduce((count,_,d)=>{const planned=currentMenus()[w].sets[cycle[d]];return count+idsFor(w,d).filter((id,i)=>id!==planned[i]).length},0);
function plannerRow(w,d,slot,label,id,planned,eaten){
 const r=recipes[id], [kcal,protein]=r.nutrition;
 const tag=eaten?' · <span class="planner-tag">Eaten</span>':id===planned?'':' · <span class="planner-tag picked">Your pick</span>';
 const inner='<span class="meal-thumb">'+mealArt(id,'thumb')+'</span><span class="planner-text"><span class="kicker">'+label+tag+'</span><strong>'+r.name+'</strong><small>'+kcal+' kcal · '+protein+' g protein · '+(r.ready?'no cooking':r.time+' min')+'</small></span>';
 if(eaten)return '<div class="planner-row eaten">'+inner+'</div>';
 return '<button type="button" class="planner-row" '+(slot===0?'data-swap-breakfast':'data-swap-meal="'+slot+'"')+' data-w="'+w+'" data-d="'+d+'">'+inner+
  '<span class="visually-hidden">. Choose a different '+label.toLowerCase()+'</span>'+svg('chevron')+'</button>';
}
function plannerDay(w,d,monday,ahead,goal){
 const date=offset(monday,d), key=dateKey(date), entry=log[key]||{}, menu=dayMenu(w,d), planned=currentMenus()[w].sets[cycle[d]];
 const eaten=slot=>ahead===0&&entry[slot]==='done';
 const recorded=ahead===0&&plannerSlots.some(([slot])=>eaten(slot))?dayPlan(key).ids:null;
 const ids=plannerSlots.map(([slot],i)=>eaten(slot)&&recorded?recorded[i]:idsFor(w,d)[i]);
 const [kcal,protein]=menuSums(ids.concat(menu.extras),menu.trim);
 const low=goal&&protein<goal-5;
 const when=key===today?'<span class="pill">Today</span>':key<today?'<span class="planner-past">Past</span>':'';
 return '<section class="card planner-day'+(key<today?' past':'')+'" aria-labelledby="planner-'+d+'"><div class="planner-head"><h3 id="planner-'+d+'">'+dayNames[d]+' <small>'+shortDate.format(date)+'</small></h3>'+when+'</div>'+
  '<p class="planner-total'+(low?' low':'')+'">'+kcalText(kcal)+' · '+protein+' g protein'+(low?' · below your '+goal+' g':'')+(menu.extras.length?' · with add-on':'')+'</p>'+
  '<div class="planner-rows">'+plannerSlots.map(([slot,label],i)=>plannerRow(w,d,slot,label,ids[i],planned[i],eaten(slot))).join('')+'</div></section>';
}
function weekPickerSheet(){
 return '<h2 id="sheet-title">Choose menu week</h2><div class="option-list">'+currentMenus().map((m,i)=>'<button type="button" class="option" data-week="'+i+'" aria-pressed="'+(week===i)+'"><span><strong>Week '+(i+1)+' · '+m.name+'</strong><small>'+m.note+'</small></span></button>').join('')+'</div>';
}
function menuOptionsSheet(){
 const picks=weekPicks(week);
 return '<h2 id="sheet-title">Menu week '+(week+1)+' options</h2><div class="sheet-actions">'+
  '<button type="button" class="button" data-week-breakfast="'+week+'">'+svg('swap')+'Same breakfast every day</button>'+
  '<button type="button" class="button" data-copy-week="'+week+'">'+svg('repeat')+'Repeat week '+(week+1)+' every week</button>'+
  (picks?'<button type="button" class="button" data-reset-week="'+week+'">Back to the menu ('+picks+' picks)</button>':'')+
  '<button type="button" class="button" data-prep-week>'+svg('prep')+'Shopping list for this week</button>'+
  '<button type="button" class="button" data-quick-add>+ Quick add extra</button></div>';
}
function menuDaySheet(w,d){
 const {monday,ahead}=menuWeekStart(w), goal=proteinGoal();
 return '<h2 id="sheet-title">'+dayNames[d]+' · Week '+(w+1)+'</h2><p class="secondary">Tap any meal to swap it. Swaps repeat every 4 weeks.</p>'+plannerDay(w,d,monday,ahead,goal);
}
function myMenu(){
 const {monday,ahead}=menuWeekStart(week), goal=proteinGoal(), picks=weekPicks(week);
 const totals=days.map((_,d)=>dayMenu(week,d).totals), average=i=>Math.round(totals.reduce((sum,t)=>sum+t[i],0)/7);
 const menuAddOn=days.some((_,d)=>dayMenu(week,d).extras.length);
 const when=['this week','next week','in 2 weeks','in 3 weeks'][ahead], top=Math.max(goal||0,...totals.map(t=>t[1]))*1.08;
 const rows=days.map((name,d)=>{
  const date=offset(monday,d), key=dateKey(date), entry=log[key]||{}, menu=dayMenu(week,d);
  const eaten=slot=>ahead===0&&entry[slot]==='done';
  const recorded=ahead===0&&plannerSlots.some(([slot])=>eaten(slot))?dayPlan(key).ids:null;
  const ids=plannerSlots.map(([slot],i)=>eaten(slot)&&recorded?recorded[i]:idsFor(week,d)[i]);
  const [kcal,protein]=menuSums(ids.concat(menu.extras),menu.trim);
  const short=id=>recipes[id].name.split(/ with | & | and |,/i)[0];
  return '<button type="button" class="ui-row" data-menu-day="'+d+'">'+
   '<span class="ui-row-body"><span class="ui-row-title">'+name+' '+date.getDate()+(key===today?' · Today':'')+'</span>'+
   '<span class="ui-row-sub">'+ids.map(short).join(' · ')+'</span></span>'+
   '<span class="ui-row-val">'+kcal+' · '+protein+'g</span>'+chevRight+'</button>';
 }).join('');
 return head('Meals',segments('plan'),moreButton('data-menu-options','Week options',picks>0))+
  '<div class="ui-stepper"><button type="button" class="ui-stepper-nav" data-week-step="-1" aria-label="Previous week">‹</button>'+
  '<button type="button" class="ui-stepper-mid" data-week-picker><strong>Week '+(week+1)+' of 4'+chevDown+'</strong><small>'+currentMenus()[week].name+' · '+dateRange(monday,offset(monday,6))+' ('+when+')</small></button>'+
  '<button type="button" class="ui-stepper-nav" data-week-step="1" aria-label="Next week">›</button></div>'+
  heroPage('menu',{level:2,art:'<div class="hp-week">'+(goal?'<span class="hp-goal" style="bottom:'+Math.min(96,goal/top*100).toFixed(1)+'%"><small>Goal '+goal+' g</small></span>':'')+totals.map((t,d)=>{
    const menu=dayMenu(week,d), parts=menu.ids.map(id=>mealNutrition(id,menu.trim)[1]), extra=Math.max(0,t[1]-parts.reduce((a,b)=>a+b,0));
    return '<button type="button" data-menu-bar="'+d+'" aria-label="'+dayNames[d]+', '+Math.round(t[1])+' g protein: breakfast '+parts[0]+', lunch '+parts[1]+', dinner '+parts[2]+'"><i style="height:'+(t[1]/top*100).toFixed(1)+'%">'+[extra,parts[2],parts[1],parts[0]].map((grams,n)=>grams>.5?'<b class="part-'+(3-n)+'" style="flex:'+grams+'"></b>':'').join('')+'</i></button>';
   }).join('')+'</div><div class="hp-days hp-days-full" aria-hidden="true">'+days.map(name=>'<span>'+name.slice(0,1)+'</span>').join('')+'</div><p class="hp-key">'+['Breakfast','Lunch','Dinner'].map((name,n)=>'<span><b class="part-'+n+'"></b>'+name+'</span>').join('')+(menuAddOn?'<span><b class="part-3"></b>Add-on</span>':'')+'</p>',
   title:average(1)+' g of Protein a Day',lead:goal?totals.filter(t=>Math.round(t[1])>=goal).length+' of 7 days reach your '+goal+' g goal, at about '+kcalText(average(0))+' a day.':'About '+kcalText(average(0))+' a day on average.'})+
  '<div class="ui-list" role="region" aria-label="Days in menu week '+(week+1)+'">'+rows+'</div>'+
  '<p class="ui-foot-note"><span>Average a day: <strong>'+kcalText(average(0))+'</strong> · <strong>'+average(1)+' g protein</strong></span><span>'+(picks?picks+' picks':'Menu default')+'</span></p>'+
  '<p class="fine" id="menu-status" role="status"></p>';
}
function saveMenuPicks(breakfast,main){
 const era=earlierEra(today);
 if(!saveChoice(swapStores[era][0],breakfast,'Your browser could not save your menu.'))return false;
 swaps[era].breakfast=breakfast;
 if(!saveChoice(swapStores[era][1],main,'Your browser could not save your menu.'))return false;
 swaps[era].main=main;
 return true;
}
function menuStatus(text,focus){
 render(false,focus);
 const status=main.querySelector('#menu-status');
 if(status)status.textContent=text;
}
// Copies a menu week's meals into the other three, so the same week repeats.
function copyMenuWeek(w){
 const others=[0,1,2,3].filter(n=>n!==w).map(n=>n+1);
 if(!confirm('Use the meals from menu week '+(w+1)+' in weeks '+others.slice(0,2).join(', ')+' and '+others[2]+' too? This replaces any picks in those weeks.'))return;
 const era=earlierEra(today), breakfast={...swaps[era].breakfast}, main={...swaps[era].main};
 const place=(store,key,id,planned)=>{if(id===planned)delete store[key];else store[key]=id};
 for(let other=0;other<4;other++){
  if(other===w)continue;
  for(let d=0;d<7;d++){
   const ids=idsFor(w,d), planned=currentMenus()[other].sets[cycle[d]];
   place(breakfast,swapKey(other,d),ids[0],planned[0]);
   place(main,mealSwapKey(other,d,1),ids[1],planned[1]);
   place(main,mealSwapKey(other,d,3),ids[2],planned[2]);
  }
 }
 if(saveMenuPicks(breakfast,main)){if(sheet.open)closeSheet(false);menuStatus('Weeks '+others.slice(0,2).join(', ')+' and '+others[2]+' now have the same meals as week '+(w+1)+'.','[data-menu-options]')}
}
function resetMenuWeek(w){
 if(!confirm('Clear your picks for menu week '+(w+1)+' and go back to the menu?'))return;
 const era=earlierEra(today), keep=store=>Object.fromEntries(Object.entries(store).filter(([key])=>!key.startsWith(w+':')));
 if(saveMenuPicks(keep(swaps[era].breakfast),keep(swaps[era].main))){if(sheet.open)closeSheet(false);menuStatus('Menu week '+(w+1)+' is back to the menu.','[data-menu-options]')}
}
function weekBreakfastSheet(w){
 const ids=days.map((_,d)=>idsFor(w,d)[0]), same=ids.every(id=>id===ids[0])?ids[0]:null;
 const choices=breakfastRecipes.map(r=>r.id);
 return '<h2 id="sheet-title">Breakfast every day</h2><p class="secondary">Sets breakfast for all 7 days of menu week '+(w+1)+'. You can still change one day afterwards. Dal chillas need the dal soaked first.</p>'+pickChips(choices)+
  '<div class="option-list">'+choices.map(id=>optionRow(id,'data-choose-breakfast="'+id+'" data-w="'+w+'" data-d="0" data-all',id===same,'',null)).join('')+'</div>'+
  '<p class="fine pick-empty" hidden>No breakfasts match this filter.</p>';
}
function recipeFilterSheet(){
 const favCount=Object.keys(favRecipes).length;
 const chips=[['all','All '+Object.keys(recipes).length+' recipes'],['fav','★ Favorites ('+favCount+')'],...pickFilters.map(([key,label])=>[key,label])];
 return '<h2 id="sheet-title">Filter recipes</h2><div class="option-list">'+
  chips.map(([key,label])=>'<button type="button" class="option" data-recipe-filter="'+key+'" aria-pressed="'+(recipeFilter===key)+'"><span><strong>'+label+'</strong></span></button>').join('')+'</div>';
}
function library(){
 const activeLabel=recipeFilter==='all'?'Filter':recipeFilter==='fav'?'★ Favorites':(pickFilters.find(([k])=>k===recipeFilter)?.[1]||'Filter');
 return head('Meals',segments('plan'),moreButton('data-quick-add','Quick add extra'))+
  '<div class="ui-search-bar"><input id="search" class="filter" type="search" aria-label="Find a recipe or ingredient" placeholder="Search '+Object.keys(recipes).length+' recipes">'+
  '<button type="button" class="ui-filter-btn" data-recipe-filter-sheet aria-pressed="'+(recipeFilter!=='all')+'">'+activeLabel+chevDown+'</button></div>'+
  '<div id="recipe-results" aria-live="polite"></div>';
}
function results(){
 const q=query.trim().toLowerCase(), box=document.querySelector('#recipe-results');
 if(!box)return;
 if(!q&&recipeFilter==='all'&&!recipesAll){
  const all=Object.values(recipes), favN=Object.keys(favRecipes).length;
  const cats=[
   ['fav','Favorites',favN,'star','tone-warn'],
   ['gujarati','Gujarati-style quick',all.filter(r=>pickTags(r.id).includes('gujarati')).length,'cook','tone-nutrition'],
   ['quick','Under 20 minutes',all.filter(r=>pickTags(r.id).includes('quick')).length,'timer','tone-blue'],
   ['paneer','Paneer dishes',all.filter(r=>pickTags(r.id).includes('paneer')).length,'flame','tone-activity'],
   ['soy','Tofu & edamame',all.filter(r=>pickTags(r.id).includes('soy')).length,'plan','tone-nutrition'],
   ['dal','Dal & beans',all.filter(r=>pickTags(r.id).includes('dal')).length,'recipes','tone-body'],
   ['all-browse','All recipes',all.length,'recipes','']
  ];
  box.innerHTML='<p class="ui-group-label">Collections</p><div class="ui-list">'+cats.map(([key,label,count,ic,tone])=>
   '<button type="button" class="ui-row" data-recipe-browse="'+key+'"><span class="ui-row-ic '+tone+'" aria-hidden="true">'+svg(ic)+'</span>'+
   '<span class="ui-row-body"><span class="ui-row-title">'+label+'</span></span>'+
   '<span class="ui-row-val">'+count+'</span>'+chevRight+'</button>').join('')+'</div>';
  return;
 }
 const found=Object.values(recipes).filter(r=>{
  if(recipeFilter==='fav'&&!favRecipes[r.id])return false;
  if(recipeFilter!=='all'&&recipeFilter!=='fav'&&!pickTags(r.id).includes(recipeFilter))return false;
  return !q||(r.name+' '+r.items.map(([id])=>foods[id][0]).join(' ')).toLowerCase().includes(q);
 }).sort((a,b)=>(Boolean(favRecipes[b.id])-Boolean(favRecipes[a.id])));
 const heading=(recipeFilter!=='all'||recipesAll)&&!q?'<div class="ui-foot-note"><span>'+found.length+' recipe'+(found.length===1?'':'s')+'</span><button type="button" class="link-button" data-recipe-reset>All collections</button></div>':'';
 box.innerHTML=heading+(found.length?'<div class="ui-list">'+found.map(r=>{
  const [kcal,protein]=r.nutrition;
  return '<button type="button" class="ui-row" data-recipe="'+r.id+'">'+
   '<span class="ui-row-thumb">'+mealArt(r.id,'thumb')+'</span>'+
   '<span class="ui-row-body"><span class="ui-row-title">'+(favRecipes[r.id]?'★ ':'')+r.name+'</span><span class="ui-row-sub">'+(r.ready?'No cooking':r.time+' min')+' · '+protein+' g protein</span></span>'+
   '<span class="ui-row-val">'+kcal+' kcal</span>'+chevRight+'</button>';
 }).join('')+'</div>':'<div class="ui-empty"><strong>No matching recipes</strong><p>'+(recipeFilter==='fav'?'Open any recipe and tap Save to build your favorites list.':'Try another ingredient or clear the filter.')+'</p><button type="button" class="button" data-recipe-reset>Back to collections</button></div>');
}
const aisles=[
 ['Produce',['onion','tomato','cucumber','spinach','pepper','carrot','cabbage','peas','mango','apple','banana','berries','lemon','ginger','garlic','chilli','mint','cilantro']],
 ['Dairy and tofu',['dahi','milk','paneer','tofu']],
 ['Beans, grains and flour',['chana','rajma','lobia','masoor','mixdal','moong','masoordal','toor','edamame','quinoa','rice','oats','atta','besan','ragi','mag']],
 ['Nuts and seeds',['almond','walnut','cashew','peanut','pumpkin','sesame','dryedamame','flax']],
 ['Spices and pantry',['oil','cumin','turmeric','paprika','coriander','garam','tamarind','cinnamon','cardamom','cocoa','mustard','jaggery','eno']]
];
const aisleOf=key=>(aisles.find(([,keys])=>keys.includes(key))||aisles[aisles.length-1])[0];
const dryNote=(key,g)=>dryGrams(key,g)?' (about '+dryGrams(key,g)+' g '+dryFoods[key][1]+')':'';
// Grams up to 1 kg, then kg with one decimal.
const massText=g=>g>=1000?numberText(Math.round(g/100)/10,g%1000<50||g%1000>=950?0:1)+' kg':Math.round(g)+' g';
const capital=text=>text[0].toUpperCase()+text.slice(1);
// A shopping row: what to buy, how much, and a note. Cooked grains and beans are bought dry.
function groceryParts(key,g){
 if(dryGrams(key,g))return [capital(dryFoods[key][1]),massText(dryGrams(key,g)),'makes about '+massText(g)+' cooked'];
 if(key==='dahi')return [foods[key][0],massText(g),'or about '+massText(Math.round(g*2/100)*100)+' curd to strain at home'];
 return [foods[key][0],massText(g),''];
}
const groceryLabel=(key,g)=>{const [name,amount,note]=groceryParts(key,g);return name+' · '+amount+(note?' ('+note+')':'')};
// The month list keeps its own ticks, so ticking it does not tick a week's list.
const groceryKey=()=>prepDays===28?'month':week;
const periodText=(count,start=prepStart)=>count===28?'month, all 4 menu weeks':count===7?'full week':count===3&&start===0?'Mon–Wed':days[start%7]+'–'+days[(start+count-1)%7]+' ('+count+' days)';
const listName=()=>prepDays===28?'Month':currentMenus()[week].name;
function groceryList(){
 const totals=groceryTotals(week,prepDays,prepDays<=3?prepStart:0);
 const items=Object.entries(totals).sort((a,b)=>foods[a[0]][0].localeCompare(foods[b[0]][0]));
 return {items,toBuy:items.filter(([key])=>!pantry[key]),home:items.filter(([key])=>pantry[key])};
}
function groceryText(){
 const {toBuy}=groceryList();
 return ['Groceries · '+listName()+' · '+periodText(prepDays,prepDays<=3?prepStart:0),...aisles.flatMap(([name])=>{
  const list=toBuy.filter(([key])=>aisleOf(key)===name);
  return list.length?['',name,...list.map(([key,g])=>'- '+groceryLabel(key,g))]:[];
 })].join('\n');
}
// Batch prep: what to cook, prep and chop once for 2–3 days (or a week), with scaled dishes & time saved.
const batchGroups=[
 ['Cook once',['quinoa','rice','masoor','mixdal','mag','chana','rajma','lobia','edamame']],
 ['Prep protein',['paneer','tofu','dahi']],
 ['Chop ahead',['onion','tomato','pepper','carrot','cabbage','spinach','ginger','garlic','chilli','cilantro','mint']]
];
const batchPhaseMeta={
 'Cook once':'Step 1 · Start hands-off pots & pressure cooker first',
 'Prep protein':'Step 2 · Prep protein while pots simmer',
 'Chop ahead':'Step 3 · One cutting board — chop once for every dish'
};
function batchTask(key,g){
 if(dryGrams(key,g))return 'Cook '+massText(dryGrams(key,g))+' '+dryFoods[key][1]+' → about '+massText(g)+' cooked';
 if(key==='edamame')return 'Boil '+massText(g)+' frozen shelled edamame for 4–5 min';
 if(key==='paneer')return 'Cube '+massText(g)+' paneer';
 if(key==='tofu')return 'Press and cube '+massText(g)+' tofu';
 if(key==='dahi')return 'Strain about '+massText(Math.round(g*2/100)*100)+' curd → '+massText(g)+' strained dahi';
 return 'Chop '+massText(g)+' '+foods[key][0].toLowerCase();
}
function dishPrepNote(r){
 const keys=r.items.map(([k])=>k);
 if(r.ready)return 'No stove needed · assemble fresh in '+r.time+' min';
 if(keys.includes('atta'))return 'Batch the curry/filling · make fresh tawa roti in 5 min';
 if(keys.includes('tofu'))return 'Air-fry or crisp tofu fresh (or re-crisp 4 min)';
 if(keys.includes('dahi'))return 'Pack hot base in boxes · keep dahi chilled separately';
 return 'Pack in airtight boxes · fridge 3–4 days';
}
function batchPlan(w=week,count=prepDays===28?7:prepDays,start=prepDays<=3?prepStart:0){
 const totals={}, uses={}, dishMap={}, target=calorieTarget()?.target;
 const win=prepWindow(w,count,start);
 const slotNames=['Breakfast','Lunch','Dinner'];
 const mainSet=new Set();
 for(const [wk,d] of win){
  const menu=dayMenu(wk,d,dayTarget(target,d,wk));
  menu.ids.forEach((id,idx)=>{
   const r=recipes[id];
   if(!r)return;
   if(idx>0)mainSet.add(id);
   const entry=dishMap[id]??={id,name:r.name,time:r.time,ready:Boolean(r.ready),count:0,slots:[],trim:false,note:dishPrepNote(r)};
   entry.count++;
   entry.slots.push(days[d]+' '+slotNames[idx]);
   if(menu.trim)entry.trim=true;
  });
  for(const id of menu.ids.concat(menu.extras))for(const [key,g] of mealItems(id,menu.trim)){
   if(!batchGroups.some(([,keys])=>keys.includes(key)))continue;
   totals[key]=(totals[key]||0)+g;
   (uses[key]??=new Set()).add(recipes[id].name);
  }
 }
 const dishes=Object.values(dishMap);
 const cooked=dishes.filter(x=>!x.ready).sort((a,b)=>b.count-a.count||b.time-a.time);
 const ready=dishes.filter(x=>x.ready).sort((a,b)=>b.count-a.count);
 const freshMin=cooked.reduce((s,d)=>s+d.time*d.count,0);
 const scaledSum=cooked.reduce((s,d)=>s+d.time+(d.count-1)*Math.round(d.time*0.18),0);
 const bulkMin=cooked.length?Math.min(freshMin,Math.max(15,Math.round(scaledSum*(cooked.length>1?0.68:0.9)))):0;
 const savedMin=Math.max(0,freshMin-bulkMin);
 const boxes=cooked.reduce((s,d)=>s+d.count,0);
 return {count,start,win,totals,uses,cooked,ready,freshMin,bulkMin,savedMin,boxes,uniqueMains:mainSet.size};
}
function batchText(){
 const p=batchPlan(), range=periodText(p.count,p.start);
 const lines=['Bulk cooking prep · '+currentMenus()[week].name+' · '+range,
  '1 session (~'+p.bulkMin+' min) saves ~'+p.savedMin+' min across '+p.boxes+' cooked meals',''];
 if(p.cooked.length){
  lines.push('Dishes to batch-cook:');
  for(const d of p.cooked)lines.push('- '+d.count+'× '+d.name+' ('+d.slots.join(', ')+') — '+d.note);
  lines.push('');
 }
 for(const [name,keys] of batchGroups){
  const list=keys.filter(k=>p.totals[k]);
  if(!list.length)continue;
  lines.push(name+':');
  for(const k of list)lines.push('- '+batchTask(k,p.totals[k]));
  lines.push('');
 }
 return lines.join('\n').trim();
}
function bulkRepeatWindow(){
 const count=prepDays===2?2:3, win=prepWindow(week,count,prepStart);
 if(win.length<2)return;
 const [w0,d0]=win[0], base=idsFor(w0,d0);
 const era=earlierEra(today), main={...swaps[era].main};
 const setMain=(wk,d,slot,id)=>{
  const planned=currentMenus()[wk].sets[cycle[d]][slot===1?1:2];
  if(id===planned)delete main[mealSwapKey(wk,d,slot)];
  else main[mealSwapKey(wk,d,slot)]=id;
 };
 for(let i=1;i<win.length;i++){
  const [wk,d]=win[i];
  setMain(wk,d,1,base[1]);
  setMain(wk,d,3,base[2]);
 }
 if(saveMenuPicks({...swaps[era].breakfast},main)){
  render(false,'[data-prep-view="batch"]');
  toast('Repeated '+days[d0]+'’s lunch & dinner across '+count+' days ('+count+'× each).',{icon:'cook',tone:'accent'});
 }
}
function prepRangeSheet(){
 const count=prepDays;
 const desc=count===28?'All 4 menu weeks, 28 days':currentMenus()[week].name+' · '+periodText(count,count<=3?prepStart:0);
 return '<h2 id="sheet-title">Shopping &amp; prep range</h2><p class="secondary">'+desc+'</p>'+
  '<div class="inline-select" style="margin-top:10px"><label for="prep-days">List for</label><select id="prep-days">'+
  '<option value="2" '+(count===2?'selected':'')+'>2 days</option>'+
  '<option value="3" '+(count===3?'selected':'')+'>'+(prepStart===0?'Mon–Wed':'3 days')+'</option>'+
  '<option value="7" '+(count===7?'selected':'')+'>Full week (7 days)</option>'+
  '<option value="28" '+(count===28?'selected':'')+'>Month</option></select></div>'+
  (count===28?'':'<div class="sheet-section"><p class="fine">Menu week</p><div class="picker">'+weekButtons()+'</div></div>')+
  (count<=3?'<div class="sheet-section"><p class="fine">Start day</p><div class="day-pills"><button type="button" class="chip accent-chip" data-prep-start-today>From today</button>'+days.map((name,i)=>'<button type="button" class="chip" data-prep-start="'+i+'" aria-pressed="'+(prepStart===i)+'">'+name+'</button>').join('')+'</div></div>':'');
}
function prepOptionsSheet(){
 const count=prepDays, checked=groceries[groceryKey()]||{}, {toBuy}=groceryList();
 const checkedBuy=toBuy.filter(([key])=>checked[key]).length;
 const batchChecked=Object.keys(batchPrepLog[week]||{}).length;
 const weeklyDahi=groceryTotals(week,count===28?28:7).dahi||0;
 const dahiNote=weeklyDahi?'<p>'+(count===28?'This month uses':'This menu week uses')+' about '+(Math.round(weeklyDahi/100)/10).toLocaleString()+' kg of strained dahi, or roughly '+(Math.round(weeklyDahi*2/1000*2)/2).toLocaleString()+' kg of curd before straining.</p>':'';
 return '<h2 id="sheet-title">'+(prepView==='batch'?'Batch prep options':'Grocery options')+'</h2><div class="sheet-actions">'+
  (prepView==='batch'
   ?'<button type="button" class="button" data-share-batch>'+svg('share')+'Share prep plan</button>'+(batchChecked?'<button type="button" class="button" data-batch-clear>Clear prep ticks</button>':'')
   :'<button type="button" class="button" data-share-list>'+svg('share')+'Share grocery list</button>'+(checkedBuy?'<button type="button" class="button" data-grocery-clear>Clear checked items</button>':''))+
  '<button type="button" class="button" data-quick-add>+ Quick add extra</button></div>'+
  '<div class="sheet-section">'+
  fold('prep-guide','Batch-cooking &amp; food safety','<p>Cool cooked rice, grains and dal promptly in shallow containers within 1–2 hours at 4°C or below. Eat refrigerated leftovers within 3 days and reheat to 74°C. Freeze portions for later in the week.</p><a href="https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety" target="_blank" rel="noopener">USDA leftovers guidance</a>')+
  fold('dahi-guide','Homemade strained dahi',dahiNote+'<p>Strain chilled curd in a covered strainer inside the refrigerator (4°C or below) for 4–8 hours and use within 3 days, or swap for plain 0% Greek yogurt for higher protein and faster prep.</p>')+
  '</div><p class="fine" id="list-status" role="status"></p><p class="fine" id="batch-status" role="status"></p>';
}
function batchPrep(){
 const p=batchPlan(), checked=batchPrepLog[week]||{};
 const rawKeys=batchGroups.flatMap(([,keys])=>keys.filter(key=>p.totals[key]));
 const dishKeys=p.cooked.map(d=>'dish:'+d.id);
 const allKeys=rawKeys.concat(dishKeys);
 const doneCount=allKeys.filter(key=>checked[key]).length;
 const rangeLabel=p.count===7?'Full week':periodText(p.count,p.start);
 const eatBy=dayDate.format(offset(dateFrom(today),Math.min(3,p.count)));
 const canShortcut=p.count<=3&&p.uniqueMains>2;
 const firstDayName=days[p.start%7];
 const dishRows=p.cooked.length?'<details class="ui-aisle" id="batch-dishes"'+openAttr('batch-dishes')+'><summary>Dishes to batch-cook<small>'+p.cooked.length+' dishes</small></summary><div class="ui-aisle-body"><div class="bulk-dishes">'+p.cooked.map(d=>'<article class="bulk-dish">'+
  '<span class="meal-thumb">'+mealArt(d.id,'thumb')+'</span><div class="bulk-dish-body"><div class="bulk-dish-head"><strong>'+d.name+'</strong><span class="batch-mult">'+d.count+'×</span></div>'+
  '<small class="bulk-slots">'+d.slots.join(' · ')+'</small></div>'+
  '<button type="button" class="button small" data-recipe-batch="'+d.id+'" data-batch-servings="'+d.count+'"'+(d.trim?' data-trim':'')+'>'+d.count+'× recipe</button></article>').join('')+'</div></div></details>':'';
 const phaseRows=batchGroups.map(([name,keys],idx)=>{
  const list=keys.filter(key=>p.totals[key]);if(!list.length)return '';
  const done=list.filter(k=>checked[k]).length, id='batch-g-'+idx;
  return '<details class="ui-aisle" id="'+id+'"'+openAttr(id)+'><summary>'+name+'<small>'+done+'/'+list.length+'</small></summary><div class="ui-aisle-body"><ul class="batch-list">'+list.map(key=>{const meals=[...p.uses[key]];
   return '<li><label><input type="checkbox" data-batch-item="'+key+'"'+(checked[key]?' checked':'')+'><span class="batch-text"><strong>'+batchTask(key,p.totals[key])+'</strong><small>'+meals.length+' meal'+(meals.length===1?'':'s')+': '+meals.slice(0,3).join(', ')+(meals.length>3?' +'+(meals.length-3):'')+'</small></span></label></li>'}).join('')+'</ul></div></details>';
 }).join('');
 const boxRows=p.cooked.length?'<details class="ui-aisle" id="batch-box"'+openAttr('batch-box')+'><summary>Cook &amp; box portions<small>'+p.cooked.filter(d=>checked['dish:'+d.id]).length+'/'+p.cooked.length+'</small></summary><div class="ui-aisle-body"><ul class="batch-list">'+p.cooked.map(d=>{const k='dish:'+d.id;
  return '<li><label><input type="checkbox" data-batch-item="'+k+'"'+(checked[k]?' checked':'')+'><span class="batch-text"><strong>Cook '+d.count+'× '+d.name+' → '+d.count+' box'+(d.count===1?'':'es')+'</strong><small>'+d.slots.join(', ')+'</small></span></label></li>'}).join('')+'</ul></div></details>':'';
 return '<section class="ui-hero batch-card" aria-labelledby="batch-title"><div class="card-head"><h2 id="batch-title">Batch prep</h2><span class="fine" data-batch-count>'+doneCount+' of '+allKeys.length+' done</span></div>'+
  '<div class="bulk-hero"><div class="bulk-stat"><span>One session</span><strong>~'+p.bulkMin+' min</strong><small>vs '+p.freshMin+' min</small></div>'+
  '<div class="bulk-stat accent"><span>Time saved</span><strong>'+(p.savedMin?p.savedMin+' min':'—')+'</strong><small>'+(p.freshMin?Math.round(p.savedMin/p.freshMin*100)+'% less':'No-cook')+'</small></div>'+
  '<div class="bulk-stat"><span>Boxes</span><strong>'+p.boxes+'</strong><small>By '+eatBy+'</small></div></div>'+
  (canShortcut?'<button type="button" class="button primary" data-bulk-repeat>Repeat '+firstDayName+' mains ('+p.count+'× · 2 pots)</button>':'')+'</section>'+
  '<div class="ui-list">'+dishRows+phaseRows+boxRows+'</div>'+
  '<p class="ui-foot-note"><span>'+rangeLabel+' · cool cooked grains/dal within 1 hr, eat within 3 days.</span></p><p class="fine" id="batch-status" role="status"></p>';
}
const prepToggle=()=>'<div class="view-toggle prep-toggle" role="group" aria-label="Groceries view">'+[['list','Groceries'],['batch','Batch prep']].map(([key,label])=>
 '<button type="button" data-prep-view="'+key+'" aria-pressed="'+(prepView===key)+'">'+label+'</button>').join('')+'</div>';
function prep(){
 const count=prepDays, checked=groceries[groceryKey()]||{}, {toBuy,home}=groceryList();
 const row=([key,g])=>{
  const [name,amount,note]=groceryParts(key,g);
  return '<li class="grocery'+(pantry[key]?' at-home':'')+'"><label><input type="checkbox" data-grocery="'+key+'" '+(checked[key]?'checked':'')+'> <span class="grocery-name">'+name+(note?'<small>'+note+'</small>':'')+'</span><span class="grocery-amount">'+amount+'</span></label>'+
   '<button type="button" class="icon-button home-toggle" data-pantry="'+key+'" aria-pressed="'+Boolean(pantry[key])+'" aria-label="'+(pantry[key]?'Move '+name+' back to the list':'I have '+name+' at home')+'" title="'+(pantry[key]?'Back to the list':'Have at home')+'">'+svg('home')+'</button></li>';
 };
 const checkedBuy=toBuy.filter(([key])=>checked[key]).length;
 const rangeShort=count===28?'Month (28d)':count===7?'Week '+(week+1):periodText(count,prepStart);
 const aisleRows=aisles.map(([name],idx)=>{
  const list=toBuy.filter(([key])=>aisleOf(key)===name);
  if(!list.length)return '';
  const left=list.filter(([k])=>!checked[k]).length, id='aisle-'+idx;
  return '<details class="ui-aisle" id="'+id+'"'+openAttr(id)+'><summary>'+name+'<small>'+left+' of '+list.length+' left</small></summary><div class="ui-aisle-body"><ul class="checklist">'+list.map(row).join('')+'</ul></div></details>';
 }).join('');
 const homeRow=home.length?'<details class="ui-aisle" id="pantry-home"'+openAttr('pantry-home')+'><summary>Already at home<small>'+home.length+' items</small></summary><div class="ui-aisle-body"><ul class="checklist">'+home.map(row).join('')+'</ul></div></details>':'';
 return head('Meals',segments('plan'),moreButton('data-prep-options','List options'))+
 '<div class="ui-bar-row">'+prepToggle()+'<button type="button" class="ui-range-btn" data-prep-range-sheet>'+rangeShort+chevDown+'</button></div>'+
 (prepView==='batch'?batchPrep():groceryHero(checkedBuy,toBuy.length,rangeShort)+
 '<div class="ui-list grocery-card" role="region" aria-label="Shopping list by aisle">'+(aisleRows||'<div class="ui-empty"><strong>Everything is at home</strong><p>Open Already at home below to move items back to your list.</p></div>')+homeRow+'</div>'+
 '<p class="ui-foot-note"><span data-grocery-count>'+groceryCount(checkedBuy,toBuy.length)+'</span><span>Tap an aisle to check off items</span></p><p class="fine" id="list-status" role="status"></p>');
}
function groceryHero(done,total,range){
 const left=total-done;
 return heroPage('groceries',{level:2,art:ringArt(total?done/total:1,left,left===1?'item left':'items left','nutrition'),title:!total?'Nothing to Buy':!left?'Shopping Done':done?'Keep Going':total+(total===1?' Thing':' Things')+' to Buy',lead:!total?'Everything on this list is already at home.':'For '+range.replace(' (28d)','')+'. '+(left?'Open an aisle to tick things off.':'Everything on the list is ticked.')});
}
const groceryCount=(done,total)=>done+' of '+total+' checked';
function setCount(date){
 return Object.values(workoutSets[date]||{}).reduce((sum,sets)=>sum+sets.length,0);
}
// Pull-up sets record how they were done. Days logged before the choice existed were machine sessions.
// A day with no sets yet follows the latest earlier choice, so a gym without an assisted machine needs one tap.
function pullUpType(date){
 if(pullUpLog[date])return pullUpLog[date];
 if(workoutSets[date]?.pullUp?.length)return 'machine';
 const earlier=Object.keys(pullUpLog).filter(day=>day<date).sort().pop();
 return earlier?pullUpLog[earlier]:'machine';
}
function sessionsBefore(key,date,type){
 return Object.keys(workoutSets).filter(day=>day<date&&workoutSets[day][key]?.some(validSet)&&(!type||key!=='pullUp'||pullUpType(day)===type)).sort().reverse();
}
// Strength score for personal bests: estimated one-rep max (Epley) for loaded sets, reps for body-weight sets.
// Assisted pull-ups count machine sessions only, where less assistance is stronger.
function setScore(key,set){
 if(key==='pullUp')return -(set.kg??0)*100+set.reps;
 return set.kg>0?set.kg*(1+set.reps/30):set.reps;
}
function bestScore(key,date){
 let best=null;
 for(const day of sessionsBefore(key,date,key==='pullUp'?'machine':undefined))
  for(const set of workingSets(workoutSets[day][key])){const score=setScore(key,set);if(best===null||score>best)best=score}
 return best;
}
// Marks each working set that beat every earlier working set, once there is history to beat.
function bestMarks(key,date,sets){
 let best=key==='pullUp'&&pullUpType(date)!=='machine'?null:bestScore(key,date);
 return sets.map(set=>{
  if(best===null||set.kind==='w')return false;
  const score=setScore(key,set), beat=score>best;
  if(beat)best=score;
  return beat;
 });
}
const setKindBadge=kind=>kind&&setKinds[kind]?'<span class="set-kind-pill kind-'+kind+'" title="'+setKinds[kind]+'">'+setKinds[kind]+'</span> ':'';
const setLabel=(key,set,date)=>set.reps+' reps · '+(set.kg===null&&key!=='pullUp'?'Body weight':loadText(key,set.kg,date));
function setHistory(date,key){
 const sets=(workoutSets[date]?.[key]||[]).filter(validSet);
 if(!sets.length)return '';
 const marks=bestMarks(key,date,sets);
 return '<ol>'+sets.map((set,i)=>'<li>'+setKindBadge(set.kind)+setLabel(key,set,date)+(marks[i]?' <span class="best-badge">New best</span>':'')+'</li>').join('')+'</ol>'+
 '<button class="button" type="button" data-undo-set="'+key+'" data-workout-date="'+date+'">Undo last set</button>';
}
function repRange(key){
 const match=lifts[key].reps.match(/×\s*(\d+)–(\d+)/);
 return match?[Number(match[1]),Number(match[2])]:null;
}
// Assisted pull-ups add 1–2 reps a session from 3–4. At the top on every set, less help resets the goal.
const pullUpTop=10;
const pullUpTopFor=type=>type==='negative'?6:pullUpTop;
function pullUpGoal(date){
 const type=pullUpType(date), top=pullUpTopFor(type), last=sessionsBefore('pullUp',date,type)[0];
 if(!last)return [3,4];
 const fewest=Math.min(...workoutSets[last].pullUp.filter(validSet).map(set=>set.reps));
 return fewest>=top?[3,4]:[Math.min(fewest+1,top),Math.min(fewest+2,top)];
}
const setCountOf=reps=>Number(reps.match(/^(\d+) ×/)?.[1]??2);
function liftTarget(key,date,sets=setCountOf(lifts[key].reps)){
 const reps=key==='pullUp'?lifts.pullUp.reps.replace(/\d+–\d+/,pullUpGoal(date).join('–'))+(pullUpType(date)==='negative'?' slow lowerings':''):lifts[key].reps;
 return reps.replace(/^\d+ ×/,sets+' ×');
}
function loadText(key,kg,date){
 if(key!=='pullUp')return kg===null?'body weight':loadShown(kg);
 const type=date?pullUpType(date):'machine';
 if(type==='band')return 'band';
 if(type==='negative')return 'slow lowering';
 return kg===null?'no assistance':loadShown(kg)+' assistance';
}
const lightWeek=week12=>week12!==null&&week12>0&&week12%6===0;
// Legs move to three sets from week 5, unless a week-4 leg set fell below 8 reps or the latest blood pressure
// reading in the last two weeks is 140/90 or higher. Light weeks and the first weeks stay at two.
function legBpHold(dateId){
 const from=dateKey(offset(dateFrom(dateId),-14));
 const key=Object.keys(checkins).filter(day=>day<=dateId&&day>=from&&Number.isFinite(checkins[day].systolic)).sort().pop();
 return Boolean(key)&&(checkins[key].systolic>=140||checkins[key].diastolic>=90);
}
const weekFourLegMiss=()=>Object.keys(workoutSets).some(day=>programWeek(dateFrom(day))===4&&
 legLifts.some(key=>(workoutSets[day][key]||[]).some(set=>validSet(set)&&set.reps<8)));
function legSets(dateId,week12){
 if(week12===null||week12<5)return {sets:2,reason:'early'};
 if(legBpHold(dateId))return {sets:2,reason:'bp'};
 if(weekFourLegMiss())return {sets:2,reason:'reps'};
 return {sets:3,reason:'ready'};
}
function setsFor(key,dateId,week12){
 const listed=setCountOf(lifts[key].reps);
 if(twoSetWeek(week12)||lightWeek(week12))return Math.min(2,listed);
 if(legLifts.includes(key))return legSets(dateId,week12).sets;
 return listed;
}
// Lifting loads are always saved in kg. The lb setting converts what you see and type, and uses pound steps.
const kgPerLb=0.45359237;
const inLb=()=>loadUnit==='lb';
const unitOf=kg=>inLb()?kg/kgPerLb:kg;
const toUnit=kg=>inLb()?Math.round(kg/kgPerLb*10)/10:Math.round(kg*100)/100;
const fromUnit=value=>inLb()?Math.round(value*kgPerLb*10000)/10000:value;
const loadShown=kg=>toUnit(kg)+' '+loadUnit;
const loadValue=kg=>typeof kg==='number'?toUnit(kg):'';
const loadMax=()=>inLb()?1100:500;
// Loads typed in different units can differ by a rounding error, so compare them within 0.02 kg.
const sameLoad=(a,b)=>typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<.02;
// The smallest load step in kg: per-unit settings first, then the defaults for that unit.
const stepFor=key=>{
 const type=equipmentOf(key);
 if(type==='bodyweight')return null;
 return inLb()?(equipmentLb[type]??equipmentStepsLb[type])*kgPerLb:equipment[type]??equipmentSteps[type];
};
const unitStep=key=>{const step=stepFor(key);return step?Math.round(unitOf(step)*100)/100:1};
const roundTo=(value,step)=>Math.round(Math.round(value/step)*step*100)/100;
function pullUpHint(date){
 const type=pullUpType(date), top=pullUpTopFor(type), sessions=sessionsBefore('pullUp',date,type);
 if(!sessions.length)return '<p class="hint" data-progress-hint>First log for this lift. '+(type==='machine'?'Choose assistance that lets you do 3–4 clean reps with 1–2 left.':type==='band'?'Choose a band that lets you do 3–4 clean reps with 1–2 left.':'Do 3–4 slow lowerings of 3–5 seconds each.')+' Add 1–2 reps each week.</p>';
 const sets=workoutSets[sessions[0]].pullUp.filter(validSet), [low,high]=pullUpGoal(date);
 const summary='Last time, '+shortDate.format(dateFrom(sessions[0]))+': '+sets.map(set=>set.reps+' reps with '+loadText('pullUp',set.kg,sessions[0])).join(', ')+'.';
 const less=type==='machine'&&sets[0].kg>0&&stepFor('pullUp')?' (about '+loadShown(Math.max(0,roundTo(sets[0].kg-stepFor('pullUp'),stepFor('pullUp'))))+')':'';
 const next=sets.every(set=>set.reps>=top)
  ?type==='machine'?'Every set reached '+top+' reps. Use the next lower assistance step'+less+' and start again at 3–4 reps.'
   :type==='band'?'Every set reached '+top+' reps. Switch to a thinner band and start again at 3–4 reps.'
   :'Every set reached '+top+' slow lowerings. Try band-assisted pull-ups next.'
  :'Keep the same '+(type==='machine'?'assistance':type==='band'?'band':'tempo')+' and aim for '+low+'–'+high+' reps per set this week.';
 return '<p class="hint" data-progress-hint>'+summary+' '+next+'</p>';
}
// Double progression: add reps across the range, then the smallest load step after two sessions at the top.
// Two sessions in a row with a set below the range at the same load drop the load by about 10%.
function liftAdvice(key,date){
 const range=repRange(key);
 if(!range)return null;
 const [low,high]=range, sessions=sessionsBefore(key,date), step=stepFor(key);
 const setsOn=day=>{const w=workingSets(workoutSets[day][key]);return w.length?w:workoutSets[day][key].filter(validSet)};
 const lastLoad=sessions.length?setsOn(sessions[0])[0].kg:null;
 if(maintenanceLifts.includes(key)||legLifts.includes(key))return {kg:lastLoad,reason:'steady',text:'Keep a steady load with at least four reps left on every set.'};
 if(timedLifts.includes(key))return {kg:null,reason:'time',text:sessions.length?'Last time, '+shortDate.format(dateFrom(sessions[0]))+': '+setsOn(sessions[0]).map(set=>set.reps+' sec').join(', ')+'. Add 5 seconds when every hold feels steady.':'First log for this lift. Hold for '+low+' seconds with a straight body, and log the seconds as reps.'};
 if(!sessions.length)return {kg:null,reason:'first',text:'First log for this lift. '+(key==='pushUp'?'Choose a bench, a racked bar or the floor so you can do '+low+' clean reps with 3–4 left in reserve. Leave the load blank.':'Choose a load you can lift for '+low+' clean reps with 3–4 left in reserve.')};
 const topLoad=day=>{
  const sets=setsOn(day), load=sets[0].kg;
  return load>0&&sets.length>=2&&sets.every(set=>set.reps>=high&&sameLoad(set.kg,load))?load:null;
 };
 const lowLoad=day=>{
  const sets=setsOn(day), load=sets[0].kg;
  return load>0&&sets.every(set=>sameLoad(set.kg,load))&&sets.some(set=>set.reps<low)?load:null;
 };
 const [last,before]=sessions;
 const summary='Last time, '+shortDate.format(dateFrom(last))+': '+setsOn(last).map(({reps,kg})=>reps+(kg===null?' reps':' × '+loadShown(kg))).join(', ')+'.';
 let next='Keep this load and add a rep where you can, working toward '+high+' on every set.', kg=lastLoad, reason='reps';
 if(key==='pushUp'&&setsOn(last).every(set=>set.kg===null))next=setsOn(last).length>=2&&setsOn(last).every(set=>set.reps>=high)
  ?'Every set reached '+high+' reps. Use a lower support, or move from a bench to the floor, and start near '+low+' reps.'
  :'Keep the same support and add a rep where you can, working toward '+high+' on every set.';
 // Effort on the final set (Easy, Solid or Max) steers the step: easy at the top goes up after one session,
 // max effort holds the load, and two max sessions in a row without more reps drop it by about 10%.
 const load=topLoad(last), effort=effortOf(last,key), effortBefore=before?effortOf(before,key):null;
 const up=load!==null?(stackStep(key,load,1)??(step?roundTo(load+step,step):null)):null;
 if(load!==null){
  if(effort==='max'){next='Every set reached '+high+' reps, but your last set felt like a max effort. Keep '+loadShown(load)+' until it feels solid.';reason='hold'}
  else if(effort==='easy'){next='Every set reached '+high+' reps and your last set felt easy. Make the smallest load increase'+(up?' to '+loadShown(up):'')+' and start near '+low+' reps.';kg=up??load;reason='up'}
  else if(before&&sameLoad(topLoad(before),load)){
   next='Every set reached '+high+' reps in your last two sessions. If you had 2–3 reps left, make the smallest load increase'+(up?' to '+loadShown(up):'')+' and start near '+low+' reps.';
   kg=up??load;reason='up';
  }else{next='Every set reached '+high+' reps. Repeat this load once more with 2–3 reps left before adding weight.';reason='repeat'}
 }else if(effort==='max'&&lastLoad>0){
  const total=day=>setsOn(day).reduce((sum,set)=>sum+set.reps,0), same=before&&sameLoad(setsOn(before)[0].kg,lastLoad);
  if(effortBefore==='max'&&same&&total(last)<=total(before)){
   let down=step?roundTo(lastLoad*.9,step):Math.round(lastLoad*9)/10;
   if(step&&down>=lastLoad-.01)down=Math.max(0,roundTo(lastLoad-step,step));
   next='Your last set felt like a max effort twice in a row without more reps. Drop about 10% to '+loadShown(down)+' and build the reps back up.';
   kg=down;reason='down';
  }else{next='Your last set felt like a max effort, so keep '+loadShown(lastLoad)+' and aim to match your reps before adding more.';reason='hold'}
 }
 const stalled=lowLoad(last);
 if(stalled!==null&&before&&sameLoad(lowLoad(before),stalled)){
  let down=step?roundTo(stalled*.9,step):Math.round(stalled*9)/10;
  if(step&&down>=stalled-.01)down=Math.max(0,roundTo(stalled-step,step));
  next='Two sessions in a row had a set below '+low+' reps at '+loadShown(stalled)+'. Drop about 10% to '+loadShown(down)+' and build the reps back up.';
  kg=down;reason='down';
 }
 return {kg,reason,text:summary+' '+next};
}
function progressHint(key,date){
 const gate=trainingGate(date);
 if(gate&&gate.level!=='ok')return '';
 if(key==='pullUp')return pullUpHint(date);
 const advice=liftAdvice(key,date);
 return advice?'<p class="hint" data-progress-hint>'+advice.text+'</p>':'';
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
const equipmentNames={dumbbell:'Dumbbells',machine:'Machine',cable:'Cable',smith:'Smith machine',bodyweight:'Body weight'};
// Lifts for a date, with any swap applied. Swapped sets log under the exercise actually done.
function liftsFor(dateId,workout){
 return workout.lifts.map(key=>{const to=liftSwaps[dateId]?.[key];return to&&swapOptions(key).includes(to)?to:key});
}
// Express (25 min): the first push and first pull as a superset, then the first planned superset pair (or the next
// lifts), at two sets each. Lifts already logged that day stay in the list.
const expressPulls=[...firstPull,'pullUp'];
function expressPick(original,all,dateId){
 const push=original.findIndex(key=>firstPush.includes(key)), pull=original.findIndex(key=>expressPulls.includes(key));
 const pick=new Set([push,pull].filter(i=>i>=0));
 const pair=supersets.find(item=>item.every(key=>original.includes(key))&&item.every(key=>!pick.has(original.indexOf(key))));
 if(pair)for(const key of pair)pick.add(original.indexOf(key));
 for(let i=0;i<original.length&&pick.size<4;i++)pick.add(i);
 all.forEach((key,i)=>{if(loggedSets(dateId,key).length)pick.add(i)});
 return [...pick].sort((a,b)=>a-b);
}
function sessionPlan(dateId){
 const date=dateFrom(dateId), workout=workoutForDate(date), all=liftsFor(dateId,workout), week12=programWeek(date);
 const express=Boolean(expressLog[dateId])&&workout.lifts.length>4;
 const index=express?expressPick(workout.lifts,all,dateId):all.map((_,i)=>i);
 const keys=index.map(i=>all[i]), originals=index.map(i=>workout.lifts[i]);
 const sets=keys.map(key=>express?Math.min(2,setsFor(key,dateId,week12)):setsFor(key,dateId,week12));
 const pairs=express?[...supersets,[originals.find(key=>firstPush.includes(key)),originals.find(key=>expressPulls.includes(key))]]:supersets;
 const mates=originals.map(key=>{
  const pair=pairs.find(item=>item.includes(key)&&item.every(lift=>originals.includes(lift)));
  if(!pair)return null;
  const mate=originals.indexOf(pair.find(item=>item!==key));
  return mate>=0?mate:null;
 });
 return {workout,keys,originals,sets,mates,express,week12};
}
// Warm-ups for the first push and first pull of the session: 8 reps at about 45% and 5 at about 70%.
function warmupFor(key,dateId,keys){
 if(key!==keys.find(item=>firstPush.includes(item))&&key!==keys.find(item=>firstPull.includes(item)))return '';
 const work=liftAdvice(key,dateId)?.kg??lastSetFor(key,dateId)?.kg, step=stepFor(key)||1;
 if(!(work>0))return '<p class="warmup" data-warmup><strong>Warm-up</strong> Two light sets: 8 easy reps, then 5 reps at about two-thirds of your working weight.</p>';
 const at=share=>Math.max(step,roundTo(work*share,step));
 return '<p class="warmup" data-warmup><strong>Warm-up</strong> 8 × '+loadShown(at(.45))+', then 5 × '+loadShown(at(.7))+'. Rest a minute, then start your working sets at '+loadShown(work)+'.</p>';
}
function pullUpPicker(date){
 const type=pullUpType(date), locked=(workoutSets[date]?.pullUp||[]).length>0;
 return '<div class="segmented" role="radiogroup" aria-label="How you’ll do pull-ups">'+Object.entries(pullUpTypes).map(([key,item])=>
  '<button type="button" role="radio" data-pullup-type="'+key+'" data-workout-date="'+date+'" aria-checked="'+(key===type)+'"'+(locked&&key!==type?' disabled':'')+'>'+item.label+'</button>').join('')+'</div>'+
  '<ol class="type-steps">'+pullUpTypes[type].steps.map(step=>'<li>'+step+'</li>').join('')+'</ol>'+
  '<p class="fine">'+(locked?'Undo today’s sets to change the type. ':'')+'Band and slow-lowering sets stay separate, so they never change your assistance records.</p>';
}
const posterThumb=key=>'<img class="lift-thumb" src="assets/figures/'+key+'.webp" width="96" height="48" alt="" loading="lazy" decoding="async">';
// Custom machine weight stack pin snapping (stored in kg, sorted ascending).
function stackStep(key,currentKg,dir){
 const stack=weightStacks[key];
 if(!stack?.length)return null;
 const sorted=[...stack].sort((a,b)=>a-b);
 if(dir>0){const next=sorted.find(w=>w>currentKg+.05);return next??sorted[sorted.length-1]}
 const prev=[...sorted].reverse().find(w=>w<currentKg-.05);
 return prev??sorted[0];
}
// Color-coded Olympic plate breakdown per side for Smith/barbell loads (Smith load excludes bar).
const kgPlates=[[25,'red'],[20,'blue'],[15,'yellow'],[10,'green'],[5,'white'],[2.5,'slate'],[1.25,'zinc']];
const lbPlates=[[45,'blue'],[35,'yellow'],[25,'green'],[10,'white'],[5,'slate'],[2.5,'zinc']];
function platesPerSide(displayTotal){
 const side=displayTotal/2;
 if(!(side>0))return [];
 const list=inLb()?lbPlates:kgPlates, out=[];
 let rem=Math.round(side*100)/100;
 for(const [w,tone] of list){
  let count=0;
  while(rem+0.001>=w&&out.length<12){out.push([w,tone]);rem=Math.round((rem-w)*100)/100;if(++count>8)break}
 }
 return out;
}
function plateBarHtml(key,displayTotal){
 if(equipmentOf(key)!=='smith')return '';
 const num=Number(displayTotal), plates=Number.isFinite(num)&&num>0?platesPerSide(num):[];
 if(!plates.length)return '<div class="plate-bar" data-plate-bar="'+key+'" hidden></div>';
 return '<div class="plate-bar" data-plate-bar="'+key+'" aria-label="Plates per side"><span class="plate-label">Per side</span>'+
  plates.map(([w,tone])=>'<i class="plate plate-'+tone+'">'+w+'</i>').join('')+'</div>';
}
const e1rmOf=set=>set&&set.kg>0?set.kg*(1+set.reps/30):null;
const setKindNotes={
 w:'Warm-up: lighter prep set — skips rest timer & excluded from hard-set volume and progression.',
 d:'Drop set: lowered load immediately with no rest after the previous set.',
 f:'Failure: pushed until you could not complete another clean rep.'
};
function setKindRow(current='',isFocus=false){
 const choices=[['','Work'],['w','Warm-up'],['d','Drop'],['f','Failure']];
 const note=current&&setKindNotes[current]||'';
 return '<div class="set-kind-wrap'+(isFocus?' focus-kinds':'')+'"><div class="set-kind-row" role="radiogroup" aria-label="Set type">'+
  choices.map(([k,label])=>'<button type="button" class="kind-chip'+(k?' kind-'+k:'')+'" data-set-kind="'+k+'" aria-pressed="'+(current===k)+'">'+label+'</button>').join('')+
  '</div><p class="kind-hint fine" data-kind-hint'+(note?'':' hidden')+'>'+note+'</p></div>';
}
function holdStopwatchHtml(key,date){
 if(!timedLifts.includes(key))return '';
 const range=repRange(key), goal=range?range[0]:30;
 const active=holdState&&holdState.key===key;
 const phase=active?holdState.phase:'idle';
 const label=phase==='countdown'?String(holdState.count):phase==='running'?clockText(holdState.sec):goal+' s goal';
 const btn=active?'<button type="button" class="button primary" data-hold-stop>Stop &amp; fill</button>'
  :'<button type="button" class="button primary" data-hold-start="'+key+'" data-hold-goal="'+goal+'">'+svg('timer')+'Start hold (3-2-1)</button>';
 const pct=phase==='running'?Math.min(100,Math.round(holdState.sec/goal*100)):0;
 return '<div class="hold-card" data-hold-card="'+key+'" data-hold-phase="'+phase+'">'+
  '<svg class="hold-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/><circle class="hold-ring-fill" cx="22" cy="22" r="18" pathLength="100" stroke-dashoffset="'+(100-pct)+'" transform="rotate(-90 22 22)"/></svg>'+
  '<div class="hold-meta"><span class="hold-kicker">'+(phase==='countdown'?'Get in position…':phase==='running'?'Holding · breathe steadily':'Timed hold stopwatch')+'</span>'+
  '<strong class="hold-clock" data-hold-clock>'+label+'</strong></div>'+btn+'</div>';
}
function stopHold(fill=false){
 if(!holdState)return;
 const {key,sec,phase,root}=holdState;
 clearInterval(holdState.interval);
 holdState=null;
 if(fill&&phase==='running'&&sec>=1){
  const form=root?.querySelector?.('[data-set-lift="'+key+'"]')||document.querySelector('[data-set-lift="'+key+'"]');
  const input=form?.elements?.reps;
  if(input){input.value=String(Math.min(100,sec));input.focus?.()}
  soundCue('chime');
  toast('Hold logged: '+sec+' seconds — tap Save set.');
 }
 if(focusSession)renderFocus();
 else if(route()==='gym')render(false);
}
function startHold(key,goal,button){
 prepareChime();
 if(holdState)stopHold(false);
 const root=button.closest('dialog')||main;
 holdState={key,goal:Number(goal)||30,phase:'countdown',count:3,sec:0,startedAt:0,hitGoal:false,root,interval:0};
 const sync=()=>{
  if(!holdState)return;
  const card=holdState.root.querySelector('[data-hold-card="'+key+'"]');
  if(!card){clearInterval(holdState.interval);holdState=null;return}
  card.dataset.holdPhase=holdState.phase;
  const kicker=card.querySelector('.hold-kicker'), clock=card.querySelector('.hold-clock'), ring=card.querySelector('.hold-ring-fill');
  if(holdState.phase==='countdown'){
   if(kicker)kicker.textContent='Get in position…';
   if(clock)rollDigits(clock,String(holdState.count),true);
   if(ring)ring.setAttribute('stroke-dashoffset','100');
  }else{
   if(kicker)kicker.textContent=holdState.sec>=holdState.goal?'Target reached! Keep going or stop':'Holding · breathe steadily';
   if(clock)rollDigits(clock,clockText(holdState.sec),false);
   if(ring)ring.setAttribute('stroke-dashoffset',String(100-Math.min(100,Math.round(holdState.sec/holdState.goal*100))));
  }
 };
 soundCue('tick');
 if(focusSession)renderFocus();
 else if(route()==='gym')render(false);
 holdState.interval=setInterval(()=>{
  if(!holdState)return;
  if(holdState.phase==='countdown'){
   holdState.count--;
   if(holdState.count>0){soundCue('tick');sync()}
   else{holdState.phase='running';holdState.startedAt=Date.now();holdState.sec=0;soundCue('go');sync()}
  }else{
   const nextSec=Math.floor((Date.now()-holdState.startedAt)/1000);
   if(nextSec!==holdState.sec){
    holdState.sec=nextSec;
    if(!holdState.hitGoal&&holdState.sec>=holdState.goal){holdState.hitGoal=true;soundCue('chime')}
    sync();
   }
  }
 },200);
}
function liftHistorySheet(key,date=today){
 const lift=lifts[key], note=liftNotes[key]||'', isAssisted=key==='pullUp';
 const daysList=Object.keys(workoutSets).filter(d=>workoutSets[d][key]?.some(validSet)&&(!isAssisted||pullUpType(d)==='machine')).sort().reverse();
 let bestE1=null, bestSet=null, bestDay=null;
 const e1Series=[];
 for(const d of [...daysList].reverse()){
  const ws=workingSets(workoutSets[d][key]);
  let top=null;
  for(const s of ws){
   const e=e1rmOf(s);
   if(e!==null&&(top===null||e>top))top=e;
   if(e!==null&&(bestE1===null||e>bestE1)){bestE1=e;bestSet=s;bestDay=d}
  }
  if(top!==null)e1Series.push([d,Math.round(toUnit(top)*10)/10]);
 }
 const bw=bodyWeight(), rel=bestE1&&bw?numberText(bestE1/bw,2)+'× BW':'—';
 const hasStack=['machine','cable','smith'].includes(equipmentOf(key));
 const stack=weightStacks[key];
 const ladder=bestE1&&!isAssisted?[[1,1],[5,.87],[8,.8],[10,.75],[12,.7]].map(([r,pct])=>'<div><span>'+r+'RM</span><strong>'+loadShown(bestE1*pct)+'</strong></div>').join(''):'';
 const spark=e1Series.length>=2?(()=>{
  const vals=e1Series.map(([,v])=>v), lo=Math.min(...vals), hi=Math.max(...vals), span=Math.max(hi-lo,.5);
  const pts=e1Series.map(([,v],i)=>[Math.round(i/(e1Series.length-1)*240+10),Math.round(52-(v-lo)/span*42)]).map(p=>p.join(',')).join(' ');
  return '<svg class="mini-e1rm" viewBox="0 0 260 60" aria-hidden="true"><polyline points="'+pts+'"/></svg>';
 })():'';
 const recent=daysList.slice(0,6).map(d=>{
  const sets=(workoutSets[d][key]||[]).filter(validSet), eff=effortOf(d,key);
  const vol=Math.round(unitOf(workingSets(sets).reduce((s,x)=>s+(x.kg>0?x.kg*x.reps:0),0)));
  return '<li><div class="hist-head"><strong>'+shortDate.format(dateFrom(d))+'</strong>'+(eff?'<span class="badge">'+efforts[eff][0]+'</span>':'')+(vol>0?'<small>'+vol.toLocaleString()+' '+loadUnit+'</small>':'')+'</div>'+
   '<p class="hist-sets">'+sets.map(s=>setKindBadge(s.kind)+s.reps+(s.kg===null?' reps':' × '+loadShown(s.kg))).join(' · ')+'</p></li>';
 }).join('');
 return '<h2 id="sheet-title">'+lift.name+'</h2><p class="secondary">'+lift.focus+' · '+equipmentNames[equipmentOf(key)]+'</p>'+
  '<form class="pin-note-form" data-note-form="'+key+'"><label for="lift-note-input">'+svg('pin')+'Pinned setup note</label>'+
  '<div class="pin-note-row"><input id="lift-note-input" name="note" type="text" maxlength="200" placeholder="e.g. Bench notch 3, seat pin 4, slow eccentric" value="'+escapeHtml(note)+'"><button type="submit" class="button primary">Save</button></div></form>'+
  '<div class="hist-stats"><div><span>Est. 1RM</span><strong>'+(bestE1&&!isAssisted?loadShown(bestE1):'—')+'</strong></div>'+
  '<div><span>vs Body</span><strong>'+(isAssisted?'—':rel)+'</strong></div>'+
  '<div><span>Sessions</span><strong>'+daysList.length+'</strong></div></div>'+
  (spark?'<div class="hist-spark"><small>Estimated 1RM trend ('+loadUnit+')</small>'+spark+'</div>':'')+
  (ladder?'<h3 class="hist-sub">Estimated rep-max ladder</h3><div class="ladder-grid">'+ladder+'</div>':'')+
  (hasStack?'<div class="stack-cta"><div><strong>Machine pin stack</strong><small>'+(stack?.length?stack.length+' custom pins saved ('+loadShown(stack[0])+'–'+loadShown(stack[stack.length-1])+')':'Snap + / − directly to your gym’s real pin weights')+'</small></div><button type="button" class="button" data-open-stack="'+key+'">'+(stack?.length?'Edit pins':'Set pins')+'</button></div>':'')+
  '<h3 class="hist-sub">Recent sessions</h3>'+
  (recent?'<ul class="hist-list">'+recent+'</ul>':'<p class="secondary">No logged sets yet. Log your first set to build your e1RM curve and PR ladder.</p>');
}
function weightStackSheet(key){
 const lift=lifts[key], stack=[...(weightStacks[key]||[])].sort((a,b)=>a-b);
 const shown=kg=>numberText(toUnit(kg),toUnit(kg)%1?1:0);
 const fromVal=stack.length?shown(stack[0]):(inLb()?'10':'5');
 const toVal=stack.length?shown(stack[stack.length-1]):(inLb()?'150':'75');
 const stepVal=stack.length>=2?shown(stack[1]-stack[0]):(inLb()?'10':'5');
 return '<h2 id="sheet-title">Machine pin stack</h2><p class="secondary">'+lift.name+' · '+loadUnit+' pins. Focus Mode + / − and progression snap straight to these pins.</p>'+
  '<form class="stack-gen" data-stack-fill="'+key+'"><div class="stack-fields">'+
  '<label>From ('+loadUnit+')<input name="from" type="number" inputmode="decimal" step="any" value="'+fromVal+'" required></label>'+
  '<label>To ('+loadUnit+')<input name="to" type="number" inputmode="decimal" step="any" value="'+toVal+'" required></label>'+
  '<label>Every<input name="step" type="number" inputmode="decimal" step="any" value="'+stepVal+'" required></label></div>'+
  '<button type="submit" class="button">Fill stack</button></form>'+
  (stack.length?'<p class="fine">Tap any pin to remove it, or add uneven intermediate pins below.</p><div class="stack-chips">'+
   stack.map((kg,i)=>'<button type="button" class="chip" data-stack-del="'+key+'" data-stack-idx="'+i+'">'+shown(kg)+' '+loadUnit+' ×</button>').join('')+'</div>':'<p class="fine">No custom pins yet — using default '+unitStep(key)+' '+loadUnit+' steps.</p>')+
  '<form class="stack-add" data-stack-add="'+key+'"><input name="pin" type="number" inputmode="decimal" step="any" min="0.5" max="'+loadMax()+'" placeholder="Add pin ('+loadUnit+')" required><button type="submit" class="button primary">Add pin</button></form>'+
  '<div class="actions"><button type="button" class="button" data-lift-history="'+key+'">Back to history</button>'+
  (stack.length?'<button type="button" class="button" data-stack-clear="'+key+'">Clear stack</button>':'')+'</div>';
}
const saveSetLabel=(logged,sets)=>logged<sets?'Save set '+(logged+1)+' of '+sets:'Save an extra set';
function liftCard(key,date,open,sets,keys,original){
 const lift=lifts[key], previous=lastSetFor(key,date), advice=key==='pullUp'?null:liftAdvice(key,date);
 const type=key==='pullUp'?pullUpType(date):null, logged=workingSets(workoutSets[date]?.[key]).length;
 const loadLabel=key==='pullUp'?(type==='machine'?'Assistance in '+loadUnit:null):timedLifts.includes(key)?null:'Load in '+loadUnit;
 const load=loadValue(advice?.kg??previous?.kg);
 const pin=liftNotes[key], reps=previous?.reps??repRange(key)?.[0]??8;
 const hasStack=['machine','cable','smith'].includes(equipmentOf(key));
 const lastBtn=previous&&!timedLifts.includes(key)?'<button type="button" class="chip" data-fill-last="'+previous.reps+'" data-fill-load="'+loadValue(previous.kg)+'">Same as last ('+previous.reps+(previous.kg>0?' × '+loadShown(previous.kg):'')+')</button>':'';
 return '<details class="lift" data-lift="'+key+'"'+(open?' open':'')+'><summary>'+posterThumb(key)+'<span class="lift-name"><strong>'+lift.name+'</strong>'+
 '<small><span class="lift-target">'+liftTarget(key,date,sets)+'</span>'+(original?' · Swapped from '+lifts[original].name:'')+'</small></span>'+
 '<span class="set-dots" aria-label="'+logged+' of '+sets+' sets logged">'+Array.from({length:Math.max(sets,logged)},(_,i)=>'<i'+(i<logged?' class="on"':'')+'></i>').join('')+'</span></summary>'+
 '<div class="lift-content">'+(pin?'<p class="lift-pin">'+svg('pin')+'<span>'+escapeHtml(pin)+'</span></p>':'')+
 (key==='pullUp'?pullUpPicker(date):'')+holdStopwatchHtml(key,date)+'<div class="set-record">'+progressHint(key,date)+
 '<form class="set-form" data-set-lift="'+key+'" data-workout-date="'+date+'">'+
 '<input type="hidden" name="kind" value="">'+
 '<div class="set-steppers">'+setStepper('reps',timedLifts.includes(key)?'Seconds':type==='negative'?'Lowerings':'Reps',reps,timedLifts.includes(key)?5:1,{min:1,max:100,required:true})+
 (loadLabel?setStepper('load',loadLabel,load,unitStep(key)):'<input name="load" type="hidden" value="">')+'</div>'+plateBarHtml(key,load)+
 '<button class="button primary set-save" type="submit" data-set-save>'+saveSetLabel(logged,sets)+'</button>'+
 '<details class="set-more" id="set-more"'+openAttr('set-more')+'><summary>Set type, warm-up &amp; rest</summary><div class="set-extras">'+warmupFor(key,date,keys)+setKindRow('',false)+lastBtn+'<button class="chip" type="button" data-start-rest="'+key+'">'+svg('timer')+'Start rest</button></div></details></form>'+
 '<div class="set-history" aria-live="polite">'+setHistory(date,key)+'</div></div>'+
 '<div class="lift-tools"><div class="lift-tool-btns"><button type="button" class="chip" data-swap-lift="'+(original||key)+'" data-workout-date="'+date+'">'+svg('swap')+'Swap exercise</button>'+
 '<button type="button" class="chip" data-lift-history="'+key+'" data-workout-date="'+date+'">'+svg('history')+'History &amp; notes</button>'+
 (hasStack?'<button type="button" class="chip" data-open-stack="'+key+'">'+svg('stack')+(weightStacks[key]?.length?weightStacks[key].length+' pins':'Pin stack')+'</button>':'')+
 '</div><span class="fine" data-lift-foot>'+(key==='pullUp'?pullUpTypes[type].label:equipmentNames[equipmentOf(key)])+' · Rest '+lift.rest+'</span></div>'+
 '<details class="how-to"><summary>How to do it</summary><div class="how-to-body">'+figureViewer(key)+'<div class="lift-instructions"><p class="secondary">'+lift.focus+' · Rest '+lift.rest+'</p><ol>'+
 lift.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol>'+(lift.guide?'<a href="'+lift.guide+'" target="_blank" rel="noopener">Exercise reference</a>':'')+'</div></div></details></div></details>';
}
// Express and travel switches for a lifting day that hasn't started.
function dayOptions(dateId,workout,done){
 if(done||dateId<today)return '';
 const started=setCount(dateId)>0, travel=reschedule[dateId]==='travel', rows=[];
 if(workout.lifts.length>4&&!travel)rows.push('<div class="switch-row"><span><strong id="express-label">Express · 25 min</strong><small>Four lifts at two sets, with the first push and pull paired as a superset.</small></span>'+
  '<button type="button" class="switch" role="switch" data-express-toggle="'+dateId+'" aria-labelledby="express-label" aria-checked="'+Boolean(expressLog[dateId])+'"><span></span></button></div>');
 if(!started&&(workout.lifts.length||travel)&&!Number.isInteger(reschedule[dateId]))rows.push('<div class="switch-row"><span><strong id="travel-label">Away from the gym</strong><small>Swap this day for a 20–25 minute body-weight circuit.</small></span>'+
  '<button type="button" class="switch" role="switch" data-travel-toggle="'+dateId+'" aria-labelledby="travel-label" aria-checked="'+travel+'"><span></span></button></div>');
 return rows.length?'<section class="card day-options" aria-label="Session options">'+rows.join('')+'</section>':'';
}
// The most recent lifting day this week that passed with nothing logged.
function missedDay(){
 const now=dateFrom(today), monday=mondayOf(now);
 for(let i=dayOf(now)-1;i>=0;i--){
  const date=offset(monday,i), key=dateKey(date);
  if(programStart&&key<programStart)break;
  if(reschedule[key]!==undefined||log[key]?.[workoutSlot]==='done'||setCount(key)>0)continue;
  if(workoutForDate(date).lifts.length)return key;
 }
 return null;
}
function missedCard(dateId){
 if(dateId!==today||!programStart||programStart>today)return '';
 const shifted=Object.keys(reschedule).filter(key=>key>=dateKey(mondayOf(dateFrom(today)))&&key<=dateKey(offset(mondayOf(dateFrom(today)),6)));
 const missed=missedDay();
 if(!missed)return shifted.length&&shifted.some(key=>reschedule[key]==='moved')?'<p class="hint" data-shifted>This week is shifted. <button type="button" class="link-button" data-undo-shift>Undo</button></p>':'';
 if(setCount(today)>0||log[today]?.[workoutSlot]==='done')return '';
 const name=workoutForDate(dateFrom(missed)).name, day=dayDate.format(dateFrom(missed));
 return '<section class="card missed-card" aria-labelledby="missed-title" data-missed="'+missed+'"><h2 id="missed-title">Missed '+name.split(' · ')[0]+'?</h2>'+
  '<p class="secondary">'+day+' has nothing logged.</p>'+
  '<div class="actions"><button type="button" class="button primary" data-shift-week="'+missed+'">Shift week</button><button type="button" class="button" data-travel-today="'+missed+'">Travel bodyweight</button></div></section>';
}
// Shift week: today takes the missed workout and each later day takes the one planned the same number of days
// before it. The missed day shows as moved. Workouts pushed past Sunday drop off.
function shiftWeek(missed){
 const gap=dayOf(dateFrom(today))-dayOf(dateFrom(missed));
 if(gap<1||dateKey(mondayOf(dateFrom(missed)))!==dateKey(mondayOf(dateFrom(today))))return false;
 const next={...reschedule,[missed]:'moved'}, monday=mondayOf(dateFrom(today));
 // Five lifting days: the workouts left run in order through Saturday, and Sunday stays a recovery day.
 if(scheduleFor(dateFrom(today))===training){
  const at=date=>Number.isInteger(reschedule[dateKey(date)])?reschedule[dateKey(date)]:baseIndex(date), start=dayOf(dateFrom(today));
  const left=[at(dateFrom(missed))];
  for(let i=start;i<7;i++){const index=at(offset(monday,i));if(training[index].lifts.length)left.push(index)}
  for(let i=start;i<7;i++)next[dateKey(offset(monday,i))]=(i<6||start===6)&&left.length?left.shift():6;
  return saveReschedule(next);
 }
 for(let i=dayOf(dateFrom(today));i<7;i++){
  const date=offset(monday,i), from=offset(monday,i-gap), key=dateKey(date);
  next[key]=Number.isInteger(reschedule[dateKey(from)])?reschedule[dateKey(from)]:baseIndex(from);
 }
 return saveReschedule(next);
}
function saveReschedule(next){
 if(!saveChoice('ff-reschedule',next,'Your browser could not save the new schedule.'))return false;
 reschedule=next;
 return true;
}
function legsNote(dateId,week12,keys){
 if(!keys.some(key=>legLifts.includes(key))||week12===null||week12<5||lightWeek(week12))return '';
 const {reason}=legSets(dateId,week12);
 if(reason==='ready')return '<p class="hint hint-good" data-legs-note>Legs are at three sets from week 5. Keep at least four reps in reserve.</p>';
 return '<p class="hint" data-legs-note>Legs stay at two sets: '+(reason==='bp'?'your latest blood pressure reading in the last two weeks is 140/90 or higher.':'a week-4 leg set fell below 8 reps.')+'</p>';
}
function liftDetailSheet(key,dateId){
 const plan=sessionPlan(dateId), i=plan.keys.indexOf(key);
 const sets=i>=0?plan.sets[i]:2, original=i>=0&&plan.originals[i]!==key?plan.originals[i]:null;
 return '<h2 id="sheet-title">'+lifts[key].name+'</h2><p class="secondary lift-sub">'+liftTarget(key,dateId,sets)+(original?' · Swapped from '+lifts[original].name:'')+'</p>'+liftCard(key,dateId,true,sets,plan.keys,original);
}
function gymOptionsSheet(dateId){
 const plan=sessionPlan(dateId), {workout,keys,week12}=plan, done=log[dateId]?.[workoutSlot]==='done';
 const place=activePlace();
 const phaseFull=week12===null?'Start your lifting program in Settings.':week12<1?'Program starts '+shortDate.format(dateFrom(programStart))+'.':'Program week '+week12+' · '+(twoSetWeek(week12)?'Two sets per lift, with 3–4 clean reps in reserve.':lightWeek(week12)?'Light week: two sets per lift at your working weight, so you recover before the next block.':'Do the sets listed. Add reps first, then load.')+(week12%12===0?' Review your last 12 weeks with the training guide.':'');
 const unitSwitch='<div class="unit-switch" role="group" aria-label="Weight unit"><button type="button" data-set-unit="kg" aria-pressed="'+(!inLb())+'">kg</button><button type="button" data-set-unit="lb" aria-pressed="'+inLb()+'">lb</button></div>';
 return '<h2 id="sheet-title">Gym options</h2>'+
  '<p class="secondary">'+phaseFull+'</p>'+
  '<div class="ui-list"><div class="ui-switch-row"><span><strong>Weight unit</strong><small style="display:block;color:var(--muted);font-size:.8rem">Switch between kg and lb</small></span>'+unitSwitch+'</div></div>'+
  dayOptions(dateId,workout,done)+
  '<div class="sheet-actions">'+
  '<button type="button" class="button" data-open-places>'+(place?'Place: '+escapeHtml(place.name):'Gym places &amp; equipment')+'</button>'+
  '<button type="button" class="button" data-open-tools>1RM, warm-up &amp; plate calculator</button>'+
  '<button type="button" class="button" data-log-workout="'+dateId+'">Open in calendar</button>'+
  '<button type="button" class="button" data-workout-today>Jump to today’s workout</button>'+
  (keys.length?'<button type="button" class="button" data-add-minutes="15" data-date="'+dateId+'">Log 15-min walk</button>':'')+
  '</div><div class="sheet-section">'+
  (workout.note?'<p class="fine"><strong>Session note:</strong> '+workout.note+'</p>':'')+
  '<p class="safety-line"><strong>Train safely.</strong> Skip lifting if your resting reading is above 160/100 mm Hg and skip exercise above 180/110. Stop if you feel dizzy, or if your top number is above 160 or your bottom number is above 100.</p>'+
  fold('gym-guide','Training guide','<p><strong>Double progression:</strong> Add reps first, then the smallest load jump once every set hits the top of the range twice with 2–3 reps left. Weeks 6, 12, 18… drop to two sets.</p><p><strong>Blood pressure safety:</strong> Skip lifting above 160/100 mm Hg and skip exercise above 180/110. Call emergency services for chest pain or stroke symptoms.</p><a href="https://www.heart.org/en/health-topics/high-blood-pressure/changes-you-can-make-to-manage-high-blood-pressure/getting-active-to-control-high-blood-pressure" target="_blank" rel="noopener">AHA exercise guidance</a>')+'</div>';
}
function gymDayInfo(){
 const dateId=dateKey(offset(gymMonday,gymDay)), session=sessionPlan(dateId), {keys,sets}=session;
 const next=keys.findIndex((key,i)=>loggedSets(dateId,key).length<sets[i]);
 return {dateId,session,keys,sets,next,index:pickedIndex('gym',dateId,Math.max(0,next),keys.length)};
}
// Mark workout done, and once done, the same button undoes it. Undo removes only the done mark: logged sets stay.
function finishButton(date,done,primary=false){
 const cls='button'+(primary?' primary':'');
 return done?'<button type="button" class="'+cls+'" data-undo-finish="'+date+'" aria-label="Workout done. Undo">'+svg('check')+'Done · Undo</button>'
  :'<button type="button" class="'+cls+'" data-finish-workout="'+date+'">Mark workout done</button>';
}
function gymPanel(info=gymDayInfo()){
 const {dateId,keys,sets,next,index}=info, key=keys[index], logged=loggedSets(dateId,key).length, done=log[dateId]?.[workoutSlot]==='done';
 const picked=heroPick.gym?.key===dateId, allLogged=next<0;
 const label=allLogged&&!picked?'See summary':logged>=sets[index]?'Add another set':index===next?(setCount(dateId)?'Continue workout':'Start workout'):logged?'Continue this exercise':'Start this exercise';
 return '<p class="visually-hidden">'+lifts[key].name+'</p><div class="ui-hero-actions"><button type="button" class="button primary" data-focus-start="'+dateId+'"'+(allLogged&&!picked?'':' data-focus-lift="'+key+'"')+'>'+svg('play')+label+'</button>'+
  finishButton(dateId,done)+'</div>';
}
function liftRows(dateId,index){
 const {keys,sets,originals}=sessionPlan(dateId);
 return keys.map((key,i)=>{
  const lift=lifts[key], logged=workingSets(workoutSets[dateId]?.[key]).length, orig=key===originals[i]?null:originals[i];
  return '<button type="button" class="ui-row ui-pick'+(i===index?' is-picked':'')+'" data-lift-sheet="'+key+'" data-workout-date="'+dateId+'" data-index="'+i+'" data-pick-lift="'+key+'">'+
   '<span class="ui-row-thumb is-lift">'+posterThumb(key)+'</span>'+
   '<span class="ui-row-body"><span class="ui-row-title">'+lift.name+'</span><span class="ui-row-sub">'+liftTarget(key,dateId,sets[i])+(orig?' · Swapped from '+lifts[orig].name:'')+'</span></span>'+
   '<span class="set-dots" aria-label="'+logged+' of '+sets[i]+' sets logged">'+Array.from({length:Math.max(sets[i],logged)},(_,j)=>'<i'+(j<logged?' class="on"':'')+'></i>').join('')+'</span>'+chevRight+'</button>';
 }).join('');
}
function gym(){
 const title=head('Gym','',moreButton('data-gym-options','Gym options',Boolean(expressLog[calDate('gym')]||reschedule[calDate('gym')]==='travel'))), bar=calendarBar('gym');
 if(calScope.gym==='week')return title+bar+weekList('gym');
 if(calScope.gym==='month')return title+bar+monthDay('gym');
 const date=offset(gymMonday,gymDay), dateId=dateKey(date), plan=sessionPlan(dateId), {workout,keys,sets,originals,week12}=plan;
 const done=log[dateId]?.[workoutSlot]==='done';
 const phase=week12===null?'Program not started':week12<1?'Starts '+shortDate.format(dateFrom(programStart)):'Program week '+week12+(lightWeek(week12)?' · Light week':'')+(plan.express?' · Express':'');
 const planned=sets.reduce((sum,n)=>sum+n,0);
 const info=gymDayInfo(), index=info.index;
 const gate=trainingGate(dateId);
 const stopBanner=gate&&(gate.level==='exercise'||(gate.level==='lifting'&&keys.length))?'<div class="alert alert-stop" role="note" data-bp-check><strong>Blood pressure check</strong><p>'+gate.text+'</p></div>':'';
 const slides=keys.map((key,i)=>{
  const orig=key===originals[i]?null:originals[i], logged=loggedSets(dateId,key).length;
  return '<button type="button" class="hp-slide'+(i===index?' is-on':'')+'" data-lift-sheet="'+key+'" data-workout-date="'+dateId+'" tabindex="'+(i===index?0:-1)+'">'+
   figureArt(key,'<strong>'+lifts[key].name+'</strong><small>'+liftTarget(key,dateId,sets[i])+' · <span data-lift-count="'+key+'">'+logged+' of '+sets[i]+' sets</span>'+(orig?' · Swapped from '+lifts[orig].name:'')+'</small>')+'</button>';
 });
 const doneSets=Math.min(setCount(dateId),planned), share=planned?Math.round((done?planned:doneSets)/planned*100):done?100:Math.min(100,Math.round(activeMinutes(dateId)/30*100));
 return title+bar+'<div class="gym-page">'+
 (dateId===today?readinessLine():'')+stopBanner+missedCard(dateId)+
 '<section class="hp hp-gym ui-hero'+(keys.length?' is-lift':' is-walk')+'" data-swipe-day="gym" aria-labelledby="workout-title"><div class="hp-art">'+
 (keys.length?heroSwipe('gym',slides,index,'Exercises'):ringArt(Math.min(1,activeMinutes(dateId)/30),activeMinutes(dateId),'of 30 min','workout'))+'</div>'+
 '<div class="gym-info"><span class="kicker" data-program-week>'+dayDate.format(date)+' · '+phase+'</span><h2 class="hp-title" id="workout-title">'+workout.name+'</h2>'+
 (done?'<p class="hp-lead">Workout done. Nice work.</p>':'')+
 (keys.length?'<div data-hero-panel="gym" aria-live="polite">'+gymPanel(info)+'</div>':'<div class="ui-hero-actions"><button type="button" class="button primary" data-add-minutes="30" data-date="'+dateId+'">Log 30 min walk</button><button type="button" class="button" data-finish-workout="'+dateId+'"'+(done?' disabled':'')+'>'+(done?'Workout done':'Mark workout done')+'</button></div>')+
 '<span class="gym-bar" role="img" aria-label="'+share+'% of this workout done"><i style="width:'+share+'%"></i></span><dl class="hp-stats hp-stats-3"><div><dt>Time</dt><dd>'+(plan.express?'About 25 min':workout.duration)+'</dd></div>'+(keys.length?'<div><dt>Exercises</dt><dd>'+keys.length+' exercises</dd></div><div><dt>Progress</dt><dd><span data-set-count>'+setCount(dateId)+'</span> of '+planned+' sets</dd></div>':'')+
 (gate&&gate.level==='ok'?'<div data-bp-check><dt>BP, mm Hg</dt><dd>'+gate.reading.replace(' mm Hg','')+'</dd></div>':'')+'</dl></div></section>'+
 (tuesdayStarts.includes(dateKey(offset(date,-1)))&&workout.lifts.includes('cableCurl')?'<p class="hint" data-light-arms>Trained Upper A yesterday: keep arm sets light (3–4 reps in reserve).</p>':'')+
 legsNote(dateId,week12,keys)+
 (keys.length?'<div class="ui-list" role="region" aria-label="Exercises">'+liftRows(dateId,index)+'</div>'
  :'<div class="ui-list"><div class="ui-row"><span class="ui-row-ic tone-nutrition" aria-hidden="true">'+svg('walk')+'</span><span class="ui-row-body"><span class="ui-row-title">Active recovery</span><span class="ui-row-sub">'+workout.detail+'</span></span></div></div>')+
 (keys.length?'<p class="ui-foot-note"><span>Tap an exercise to log sets or see how to do it</span><span>Unit: '+loadUnit+'</span></p>':'')+'</div>';;
}
const placePresets=[
 {id:'main',name:'Main gym',equipment:['dumbbell','machine','cable','smith','bodyweight']},
 {id:'home',name:'Home dumbbells',equipment:['dumbbell','bodyweight']},
 {id:'hotel',name:'Hotel / Travel',equipment:['bodyweight']}
];
function activePlace(){
 if(!gymPlaces.active)return null;
 return gymPlaces.list.find(p=>p.id===gymPlaces.active)||null;
}
function placesSheet(){
 const list=gymPlaces.list, cur=gymPlaces.active;
 const allEq=['dumbbell','machine','cable','smith','bodyweight'];
 return '<h2 id="sheet-title">Gym places</h2><p class="secondary">Tell Pulse &amp; Plates which equipment is in the room so exercise swaps highlight what fits.</p>'+
  (!list.length?'<div class="place-presets"><p class="fine">Quick presets</p><div class="chip-row">'+
   placePresets.map(p=>'<button type="button" class="chip" data-place-preset="'+p.id+'">+ '+p.name+'</button>').join('')+'</div></div>':'')+
  '<div class="place-list">'+list.map(p=>'<div class="place-card'+(p.id===cur?' is-active':'')+'">'+
   '<div class="place-top"><button type="button" class="place-pick" data-place-use="'+p.id+'" aria-pressed="'+(p.id===cur)+'"><strong>'+escapeHtml(p.name)+'</strong><small>'+(p.id===cur?'Active now · ':'')+p.equipment.map(e=>equipmentNames[e]).join(', ')+'</small></button>'+
   '<button type="button" class="icon-button" data-place-del="'+p.id+'" aria-label="Remove '+escapeHtml(p.name)+'">'+svg('close')+'</button></div>'+
   '<div class="chip-row">'+allEq.map(eq=>'<button type="button" class="chip" data-place-eq="'+p.id+':'+eq+'" aria-pressed="'+p.equipment.includes(eq)+'"'+(eq==='bodyweight'?' disabled':'')+'>'+equipmentNames[eq]+'</button>').join('')+'</div></div>').join('')+'</div>'+
  (cur?'<div class="actions"><button type="button" class="button" data-place-use="">Use all equipment</button></div>':'')+
  '<form class="stack-add" data-place-add><input name="name" type="text" maxlength="40" placeholder="Add a place (e.g. Office gym)" required><button type="submit" class="button primary">Add</button></form>';
}
function liftSwapSheet(original,date){
 const current=liftSwaps[date]?.[original]??original, place=activePlace();
 return '<h2 id="sheet-title">Swap exercise</h2><p class="secondary">Same muscles, different equipment. Sets log under the exercise you do.'+(place?' Active place: <strong>'+escapeHtml(place.name)+'</strong>.':'')+'</p><div class="option-list">'+
  [original,...swapOptions(original)].map(key=>{
   const eq=equipmentOf(key), avail=!place||place.equipment.includes(eq);
   return '<button type="button" class="option'+(avail?'':' is-unavail')+'" data-choose-lift="'+key+'" data-original="'+original+'" data-workout-date="'+date+'" aria-pressed="'+(key===current)+'">'+
    posterThumb(key)+'<span><strong>'+lifts[key].name+'</strong><small>'+lifts[key].focus+' · '+equipmentNames[eq]+(key===original?' · Planned':'')+(avail?'':' · Not at '+escapeHtml(place.name))+'</small></span></button>';
  }).join('')+'</div>';
}
// Focus Mode: one exercise per screen with large controls. Supersets alternate without rest; rest starts on save.
const focusDialog=document.querySelector('#focus');
function focusPlan(dateId){
 const {keys,sets,mates,originals}=sessionPlan(dateId);
 return {keys,sets,mates,originals};
}
const loggedSets=(date,key)=>workingSets(workoutSets[date]?.[key]);
const liftDone=(session,i)=>loggedSets(session.date,session.keys[i]).length>=session.sets[i];
function nextOpen(session,from){
 for(let i=from;i<session.keys.length;i++)if(!liftDone(session,i))return i;
 return -1;
}
let focusClockIv=0;
function startFocusClock(){
 clearInterval(focusClockIv);
 const tick=()=>{
  if(!focusSession||!focusDialog.open){clearInterval(focusClockIv);focusClockIv=0;return}
  const el=focusDialog.querySelector('[data-focus-clock]');
  if(el)el.textContent=clockText(Math.max(0,Math.floor((Date.now()-focusSession.started)/1000)));
 };
 tick();
 focusClockIv=setInterval(tick,1000);
}
let focusPushed=false;
function openFocus(dateId,liftKey=null){
 prepareChime();
 cancelDialogClose(focusDialog);
 const plan=focusPlan(dateId), chosen=liftKey?plan.keys.indexOf(liftKey):-1, first=chosen>=0?chosen:nextOpen({date:dateId,...plan},0);
 focusSession={date:dateId,...plan,index:Math.max(0,first),started:Date.now(),summary:first<0,bests:[],flash:'',effort:null,kind:'',saved:Boolean(setCount(dateId))};
 renderFocus();
 if(!focusDialog.open){
  focusDialog.showModal();
  if(typeof history!=='undefined'&&typeof history.pushState==='function'){
   try{history.pushState({ffFocus:true},'',location.href);focusPushed=true}catch{}
  }
 }
 startFocusClock();
 keepAwake(true);
 const title=focusDialog.querySelector('#focus-title');
 if(title){title.setAttribute('tabindex','-1');title.focus({preventScroll:true})}
}
function closeFocus(immediate=false,fromPop=false){
 clearInterval(focusClockIv);focusClockIv=0;
 if(holdState)stopHold(false);
 stopBreath();
 focusSession=null;
 heroPick.gym=null;
 delete focusDialog.dataset.restPhase;
 animateClose(focusDialog,immediate);
 if(!fromPop&&focusPushed){
  focusPushed=false;
  if(history.state?.ffFocus)try{history.back()}catch{}
 }else if(fromPop)focusPushed=false;
 if(!cooking)keepAwake(false);
 if(route()==='gym')render(false);
}
const stepper=(name,label,value,step)=>'<div class="stepper gs-pill"><span class="stepper-label" id="focus-'+name+'-label">'+label+'</span><div class="stepper-row">'+
 '<button type="button" data-step-field="'+name+'" data-step="'+(-step)+'" aria-label="Less: '+label+'">−</button>'+
 '<input name="'+name+'" type="number" inputmode="decimal" aria-labelledby="focus-'+name+'-label" value="'+value+'" min="'+(name==='reps'?1:0)+'" max="'+(name==='reps'?100:loadMax())+'" step="any"'+(name==='reps'?' required':'')+'>'+
 '<button type="button" data-step-field="'+name+'" data-step="'+step+'" aria-label="More: '+label+'">+</button></div></div>';
function focusQueueSheet(){
 const s=focusSession;if(!s)return '';
 const key=s.keys[s.index], date=s.date;
 return '<h2 id="sheet-title">Workout queue &amp; options</h2><p class="secondary">Tap any exercise to jump straight to it, or manage swaps, history and set types.</p>'+
  '<div class="actions"><button type="button" class="button small" data-lift-history="'+key+'" data-workout-date="'+date+'">'+svg('history')+'History &amp; note</button>'+
  '<button type="button" class="button small" data-swap-lift="'+s.originals[s.index]+'" data-workout-date="'+date+'">'+svg('swap')+'Swap exercise</button>'+
  '<button type="button" class="button small" data-voice-toggle aria-pressed="'+(voiceCoach==='on')+'">'+svg(voiceCoach==='on'?'speaker':'mute')+(voiceCoach==='on'?'Voice on':'Voice off')+'</button></div>'+
  '<div class="gs-queue-list">'+s.keys.map((k,idx)=>{
   const done=loggedSets(date,k).length, targ=s.sets[idx], cur=idx===s.index;
   return '<button type="button" class="option" data-focus-jump="'+idx+'" aria-pressed="'+cur+'"><span><strong>'+(idx+1)+'. '+lifts[k].name+'</strong><small>'+done+' of '+targ+' sets · '+equipmentNames[equipmentOf(k)]+'</small></span>'+(done>=targ?'<span class="pill">Done</span>':cur?'<span class="badge">Now</span>':'')+'</button>';
  }).join('')+'</div>';
}
function focusRest(){
 const elapsedMin=focusSession?Math.max(0,Math.floor((Date.now()-focusSession.started)/60000)):0;
 const doneSets=focusSession?setCount(focusSession.date):0;
 const ticks='<div class="rest-ticks" data-rest-ticks aria-hidden="true">'+Array.from({length:24},()=>'<i></i>').join('')+'</div>';
 return '<div class="focus-rest" data-focus-rest'+(restEnd>Date.now()?'':' hidden')+'><svg class="focus-rest-svg" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/><circle class="focus-rest-progress" cx="22" cy="22" r="18" pathLength="100" transform="rotate(-90 22 22)"/></svg>'+
  '<div class="rest-dock-head"><button type="button" class="rest-nudge" data-nudge-rest="-15" aria-label="Subtract 15 seconds">−15 s</button>'+
  '<span class="rest-dock-tab">RECOVERY</span>'+
  '<button type="button" class="rest-nudge" data-add-rest aria-label="Add 15 seconds">+15 s</button></div>'+
  '<div class="rest-dock-body">'+ticks+
  '<div class="rest-dock-hud"><div class="rest-stat"><strong data-focus-elapsed>'+elapsedMin+'m</strong><span>Elapsed</span></div>'+
  '<button type="button" class="rest-center" data-dismiss-rest aria-label="Skip rest"><strong class="focus-rest-time" role="timer"></strong><span>Tap to skip</span></button>'+
  '<div class="rest-stat"><strong data-focus-sets>'+doneSets+'</strong><span>Sets</span></div></div></div></div>';
}
function focusView(){
 const session=focusSession;
 if(session.summary)return focusSummary();
 const i=session.index, key=session.keys[i], lift=lifts[key], date=session.date, target=session.sets[i];
 const logged=loggedSets(date,key), mate=session.mates[i], advice=key==='pullUp'?null:liftAdvice(key,date), previous=lastSetFor(key,date);
 const type=key==='pullUp'?pullUpType(date):null, showLoad=!(key==='pullUp'&&type!=='machine')&&!timedLifts.includes(key);
 const reps=previous?.reps??repRange(key)?.[0]??8, load=loadValue(advice?.kg??previous?.kg);
 const pin=liftNotes[key];
 const totalDone=setCount(date), totalPlanned=session.sets.reduce((s,n)=>s+n,0);
 // One mark per planned set, grouped by exercise.
 const marks=session.keys.map((k,at)=>{const done=loggedSets(date,k).length;return '<span class="gs-group'+(at===i?' on':'')+'">'+Array.from({length:session.sets[at]},(_,n)=>'<i'+(n<done?' class="done"':at===i&&n===done?' class="now"':'')+'></i>').join('')+'</span>'}).join('');
 const elapsedSec=Math.max(0,Math.floor((Date.now()-session.started)/1000));
 const nextLabel=logged.length+1<target?'Recovery · '+lift.rest:i<session.keys.length-1?lifts[session.keys[i+1]].name:'Session summary';
 const eqLabel=equipmentNames[equipmentOf(key)]||'Strength';
 const rData=ringData();
 return '<header class="focus-head gs-hud">'+
  '<button type="button" class="icon-button gs-close" data-focus-close aria-label="Close Focus Mode">'+svg('close')+'</button>'+
  '<div class="gs-hud-mid"><strong>'+totalDone+'</strong><span>SETS</span><i>·</i><strong>'+totalPlanned+'</strong><span>GOAL</span></div>'+
  '<div class="gs-hud-right">'+appleMiniActivitySvg(rData)+'<button type="button" class="icon-button gs-queue-btn" data-focus-queue aria-label="Workout queue and options">'+svg('menu')+'</button></div></header>'+
 '<div class="focus-body gs-body">'+
 '<div class="focus-stage gs-hero figure-viewer" data-figure="'+key+'"><img class="focus-figure" src="assets/figures/'+key+'.webp" width="960" height="480" alt="'+lift.name+': start and end positions, worked muscles in colour" decoding="async"><canvas class="focus-figure" hidden aria-label="Live 3D exercise animation"></canvas><span class="figure-phase" data-figure-phase hidden></span><button type="button" class="focus-play-chip gs-play-btn" data-figure-play aria-pressed="false" aria-label="Play 3D rep animation">'+svg('play')+'</button></div>'+
 '<div class="gs-scrubber" role="img" aria-label="'+totalDone+' of '+totalPlanned+' sets done">'+marks+'</div>'+
 // The Watch reminder is for a first workout only; after that it is one more thing above the figure.
 (session.saved||Object.keys(workoutSets).length?'':'<p class="watch-nudge" data-watch-nudge>'+svg('watch')+'<span>Start <strong>Traditional Strength Training</strong> on your Apple Watch for live HR &amp; rings.</span></p>')+
 '<div class="gs-title-row"><div><p class="gs-kicker">Exercise '+(i+1)+' of '+session.keys.length+' · Set '+Math.min(target,logged.length+1)+' of '+target+(mate!==null?' · Superset '+(mate>i?'A1':'A2')+' · then '+lifts[session.keys[mate]].name:'')+'</p>'+
 '<h2 class="focus-title" id="focus-title">'+lift.name+'</h2><p class="gs-eq">'+eqLabel+' · '+liftTarget(key,date,target)+'</p></div>'+
 '<button type="button" class="icon-button gs-inline-q" data-lift-history="'+key+'" data-workout-date="'+date+'" aria-label="History and setup notes">'+svg('history')+'</button></div>'+
 (pin?'<p class="lift-pin focus-pin">'+svg('pin')+'<span>'+escapeHtml(pin)+'</span></p>':'')+
 holdStopwatchHtml(key,date)+
 '<form class="focus-form gs-form" data-set-lift="'+key+'" data-workout-date="'+date+'" data-focus-form>'+
 '<input type="hidden" name="kind" value="'+(session.kind||'')+'">'+
 stepper('reps',timedLifts.includes(key)?'SEC':type==='negative'?'REPS':'REPS',reps,1)+
 (showLoad?stepper('load',(key==='pullUp'?'ASSIST ':'')+loadUnit.toUpperCase(),load,unitStep(key)):'<input type="hidden" name="load" value="">')+
 (showLoad?plateBarHtml(key,load):'')+
 (logged.length===target-1&&(session.kind||'')!=='w'?effortPicker(session):'')+
 '<details class="gs-more-fold"><summary>Set type &amp; coach tips</summary><div class="gs-more-body">'+setKindRow(session.kind||'',true)+(logged.length?'':warmupFor(key,date,session.keys))+progressHint(key,date)+'</div></details>'+
 '<div class="gs-next-row"><span>Next: <strong>'+nextLabel+'</strong></span><div class="gs-dots" aria-hidden="true">'+session.keys.map((_,idx)=>'<i'+(idx===i?' class="on"':idx<i?' class="done"':'')+'></i>').join('')+'</div></div>'+
 '<button type="submit" class="save-circle gs-save-pill">'+svg('check')+'<span>Save set</span></button></form>'+
 '<p class="focus-flash" role="status">'+session.flash+'</p></div>'+focusRest()+
 '<footer class="focus-foot"><button type="button" class="gs-dock-btn" data-focus-step="-1"'+(i===0?' disabled':'')+' aria-label="Previous exercise"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M9.5 3.5L3 10l6.5 6.5"/></svg></button>'+
 '<strong class="gs-stopwatch" data-focus-clock>'+clockText(elapsedSec)+'</strong>'+
 '<button type="button" class="gs-dock-btn gs-dock-next" data-focus-step="1" aria-label="'+(i===session.keys.length-1?'Finish workout':'Next exercise')+'"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 4.5L16.5 10 11 15.5"/></svg></button></footer>';
}
// One tap on the final set of a lift: how many reps were left. Saved with that set; it steers the next load.
function effortPicker(session){
 return '<fieldset class="effort-pick" data-effort-pick><legend>Last set: how hard was it?</legend><div class="effort-row">'+Object.entries(efforts).map(([key,[label,hint]])=>
  '<button type="button" data-effort="'+key+'" aria-pressed="'+(session.effort===key)+'"><strong>'+label+'</strong><small>'+hint+'</small></button>').join('')+'</div></fieldset>';
}
const effortOf=(date,key)=>effortLog[date]?.[key]??null;
function saveEffort(date,key,effort){
 const day={...effortLog[date]};
 if(effort)day[key]=effort;else delete day[key];
 const next={...effortLog};
 if(Object.keys(day).length)next[date]=day;else delete next[date];
 if(!save('ff-effort',next))return false;
 effortLog=next;
 return true;
}
const strainWords=['','Very light','Light','Moderate','Hard','All-out'];
function sessionFeelHtml(date){
 const f=sessionFeel[date]||{}, stars=f.stars??null, strain=f.strain??null;
 const starBtns=Array.from({length:5},(_,i)=>{
  const n=i+1, fill=stars===null?0:stars>=n?1:stars>=n-0.5?0.5:0;
  return '<button type="button" class="star-btn" data-feel-star="'+n+'" data-feel-date="'+date+'" aria-label="Rate '+n+' of 5 stars" aria-pressed="'+(fill>0)+'">'+
   '<span class="star-glyph'+(fill===1?' on':fill===0.5?' half':'')+'" aria-hidden="true">★</span></button>';
 }).join('');
 const strainBtns=Array.from({length:5},(_,i)=>{
  const n=i+1;
  return '<button type="button" class="strain-seg'+(strain!==null&&n<=strain?' on':'')+'" data-feel-strain="'+n+'" data-feel-date="'+date+'" aria-label="Strain '+n+': '+strainWords[n]+'" aria-pressed="'+(strain===n)+'"></button>';
 }).join('');
 return '<section class="feel-card" aria-label="Session feel &amp; strain">'+
  '<div class="feel-row"><span class="feel-label">How did it feel?</span><strong>'+(stars?stars+' / 5':'Tap stars (left half = .5)')+'</strong></div>'+
  '<div class="star-row">'+starBtns+'</div>'+
  '<div class="feel-row"><span class="feel-label">Session strain</span><strong>'+(strain?strainWords[strain]:'Optional')+'</strong></div>'+
  '<div class="strain-row">'+strainBtns+'</div></section>';
}
let breathState=null;
function stopBreath(){if(breathState){clearInterval(breathState.iv);breathState=null}}
function breathHtml(){
 const active=Boolean(breathState);
 const label=active?breathState.label:'2-min cooldown breath';
 const hint=active?breathState.hint:'Box 4-4-4-4 down-regulates heart rate & blood pressure';
 const scale=active?breathState.scale:0.72;
 return '<section class="breath-card" data-breath-card><div class="breath-orb" data-breath-orb style="transform:scale('+scale+')"></div>'+
  '<div class="breath-meta"><strong data-breath-label>'+label+'</strong><small data-breath-hint>'+hint+'</small></div>'+
  '<button type="button" class="button" data-breath-toggle>'+(active?'Stop':'Breathe')+'</button></section>';
}
function toggleBreath(){
 if(breathState){stopBreath();if(focusSession)renderFocus();return}
 prepareChime();
 const steps=[['Inhale slowly',4,1.08],['Hold',4,1.08],['Exhale gently',4,0.68],['Hold empty',4,0.68]];
 let idx=0, left=4, cycles=0;
 breathState={label:steps[0][0],hint:'4 s · Cycle 1 of 6',scale:steps[0][2],iv:0};
 soundCue('tick');
 if(focusSession)renderFocus();
 breathState.iv=setInterval(()=>{
  if(!breathState)return;
  left--;
  if(left<=0){
   idx=(idx+1)%steps.length;
   if(idx===0){cycles++;if(cycles>=6){soundCue('go');stopBreath();toast('Cooldown breathing complete.',{icon:'heart',tone:'accent'});if(focusSession)renderFocus();return}}
   left=steps[idx][1];
   soundCue('tick');
  }
  breathState.label=steps[idx][0];
  breathState.hint=left+' s · Cycle '+(cycles+1)+' of 6';
  breathState.scale=steps[idx][2];
  const card=document.querySelector('[data-breath-card]');
  if(!card){stopBreath();return}
  const orb=card.querySelector('[data-breath-orb]'), lb=card.querySelector('[data-breath-label]'), ht=card.querySelector('[data-breath-hint]');
  if(orb)orb.style.transform='scale('+breathState.scale+')';
  if(lb)lb.textContent=breathState.label;
  if(ht)ht.textContent=breathState.hint;
 },1000);
}
function tonnageCompare(kg){
 if(kg>=1500){const cars=Math.max(1,Math.round(kg/1500*10)/10);return 'Like lifting '+cars+' compact '+(cars===1?'car':'cars')}
 if(kg>=400)return 'Like lifting a concert grand piano';
 return '';
}
function focusSummary(){
 const session=focusSession, date=session.date, done=log[date]?.[workoutSlot]==='done';
 const sets=session.keys.flatMap(key=>loggedSets(date,key).map(set=>[key,set]));
 const reps=sets.reduce((sum,[,set])=>sum+set.reps,0);
 const kgTotal=sets.reduce((sum,[key,set])=>sum+(key==='pullUp'||!(set.kg>0)?0:set.kg*set.reps),0);
 const volume=Math.round(unitOf(kgTotal));
 const minutes=Math.max(1,Math.round((Date.now()-session.started)/60000));
 const comp=tonnageCompare(kgTotal);
 return '<header class="focus-head"><button type="button" class="icon-button" data-focus-close aria-label="Close Focus Mode">'+svg('close')+'</button><div class="focus-progress"><span>Session summary</span></div><button type="button" class="icon-button" data-share-session-card aria-label="Save or share workout card">'+svg('share')+'</button></header>'+
 '<div class="focus-body summary"><span class="kicker">'+dayDate.format(dateFrom(date))+'</span><h2 class="focus-title" id="focus-title">Session complete</h2>'+
 (comp?'<p class="tonnage-line">'+comp+'</p>':'')+
 '<div class="summary-grid"><div><strong>'+sets.length+'</strong><small>sets</small></div><div><strong>'+reps+'</strong><small>reps</small></div><div><strong>'+volume.toLocaleString()+'</strong><small>'+loadUnit+' lifted</small></div><div><strong>'+minutes+'</strong><small>minutes</small></div></div>'+
 (session.bests.length?'<h3>'+svg('trophy')+'New bests</h3><ul class="best-list">'+session.bests.map(text=>'<li>'+text+'</li>').join('')+'</ul>':'')+
 sessionFeelHtml(date)+breathHtml()+
 '<section class="cooldown"><span class="cooldown-icon" aria-hidden="true">'+svg('walk')+'</span><div><h3>Cool down</h3><p>Finish with a 10-minute easy walk.</p></div><button type="button" class="button" data-add-minutes="10" data-date="'+date+'">Log 10 min</button></section>'+
 '<div class="actions">'+finishButton(date,done,true)+'<button type="button" class="button" data-share-session-card>'+svg('share')+'Share PNG card</button><button type="button" class="button" data-focus-close>Close</button></div></div>';
}
function renderFocus(){
 if(!focusSession)return;
 // A message shown inside Focus Mode (a new best, a timer) must outlive the redraw that follows it.
 const note=document.querySelector('#toast'), keepNote=Boolean(note&&note.parentElement&&note.parentElement===focusDialog);
 const held=document.activeElement&&focusDialog.contains?.(document.activeElement)&&document.activeElement.closest?.('form');
 focusDialog.innerHTML=focusView();
 if(keepNote)focusDialog.append(note);
 // The redraw removes the button just pressed. Keep the keyboard and VoiceOver in the form instead of at the top of the page.
 if(held)focusDialog.querySelector('.gs-save-pill')?.focus({preventScroll:true});
 focusDialog.setAttribute('aria-labelledby','focus-title');
 bindFigures(focusDialog);
 if(restEnd>Date.now())updateRest();
}
// After a saved set: move to the superset partner without rest, otherwise rest and move on when this lift is done.
function afterFocusSet(key,best){
 const session=focusSession, i=session.index, mate=session.mates[i];
 session.saved=true;session.effort=null;session.kind='';
 session.flash=best?'New best: '+best:'';
 if(best){session.bests.push(lifts[key].name+': '+best);soundCue('chime');toast('New PR · '+lifts[key].name,{subtitle:best,icon:'trophy',tone:'accent'})}
 else soundCue('tap');
 if(mate!==null&&mate>i&&!liftDone(session,mate)){session.index=mate;renderFocus();return}
 startRest(key);
 if(mate!==null&&mate<i&&!liftDone(session,mate))session.index=mate;
 else if(liftDone(session,i)){
  const next=nextOpen(session,i+1);
  if(next<0&&nextOpen(session,0)<0)session.summary=true;
  else session.index=next<0?nextOpen(session,0):next;
 }
 renderFocus();
}
async function keepAwake(on){
 try{
  if(on&&!wakeLock&&'wakeLock'in navigator){
   wakeLock=await navigator.wakeLock.request('screen');
   wakeLock.addEventListener?.('release',()=>{wakeLock=null});
  }else if(!on&&wakeLock){const lock=wakeLock;wakeLock=null;await lock.release()}
 }catch{wakeLock=null}
}
function supplementGuidesSheet(){
 const nutrients = [
  ['Vitamin D', 'Plain yogurt and paneer in Canada are rarely fortified with vitamin D, and winter sunlight (Oct–Apr) produces little skin synthesis. Many adults take 1,000 IU (25 µg) D3 daily with a meal containing fat—confirm your dose with your clinician.',
   'https://ods.od.nih.gov/factsheets/VitaminD-Consumer/'],
  ['Omega-3 fats (Algal EPA/DHA)', 'Ground flaxseed in the daily dahi bowl covers ALA omega-3s, but conversion to EPA/DHA is low. An algae-based supplement (250–500 mg EPA + DHA/day) closes the gap on a vegetarian diet.',
   'https://ods.od.nih.gov/factsheets/Omega3FattyAcids-Consumer/'],
  ['Vitamin B12', 'Strained dahi and milk provide B12, while paneer retains much less after whey drainage. Ask for a serum B12 test; if low or borderline, take a cyanocobalamin supplement (e.g. 250–500 µg 2–3×/week).',
   'https://ods.od.nih.gov/factsheets/VitaminB12-Consumer/'],
  ['Iodine', 'Use Canadian iodized table salt (up to 1/2 tsp/day total across cooking) rather than uniodized pink salt, kosher salt or kala namak to meet the 150 µg/day thyroid requirement.',
   'https://ods.od.nih.gov/factsheets/Iodine-Consumer/'],
  ['Iron', 'Pair dal, chana or spinach with lemon or bell pepper, and keep tea or coffee at least 1 hour away from iron-rich meals. Take supplemental iron only if bloodwork (ferritin) shows deficiency.',
   'https://ods.od.nih.gov/factsheets/Iron-Consumer/'],
  ['Calcium', 'This menu already supplies about 1,900–2,250 mg/day from dahi, paneer and calcium-set tofu—well above the 1,000 mg target. Avoid extra calcium supplements so total intake stays below the 2,500 mg upper limit.',
   'https://ods.od.nih.gov/factsheets/Calcium-Consumer/']
 ];
 return '<h2 id="sheet-title">Safety &amp; nutrient guides</h2><div class="fold-list">'+
  fold('supp-meds','Medication safety','<p>Bring the supplement label to your clinician or pharmacist before starting if you take medication or have blood pressure or kidney concerns. Ask about creatine, stimulant pre-workouts, and potassium in electrolyte powders or salt substitutes.</p><a href="https://ods.od.nih.gov/factsheets/Potassium-Consumer/" target="_blank" rel="noopener">NIH potassium &amp; medicines</a>')+
  fold('supp-creatine','Creatine monohydrate','<p>Optional for lifting: 3–5 g plain creatine monohydrate daily (no loading needed). Can raise water weight slightly and elevate serum creatinine on bloodwork—tell your clinician before kidney tests.</p><a href="https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-HealthProfessional/" target="_blank" rel="noopener">NIH exercise supplement guide</a>')+
  nutrients.map(([name,detail,source],i)=>fold('supp-'+i,name,'<p>'+detail+'</p><a href="'+source+'" target="_blank" rel="noopener">NIH guide to '+name+'</a>')).join('')+'</div>';
}
function supplements(){
 const hints={creatine:'3–5 g daily · Today reminder',b12:'Marks B12 covered in Meals',d:'1,000 IU winter D3',omega3:'250–500 mg algal EPA+DHA',calcium:'Menu already 1,900+ mg',iron:'Only if ferritin is low'};
 return head('Supplements')+
 '<p class="ui-group-label">What I take</p><div class="ui-list">'+
 Object.entries(supplementChecks).map(([key,name])=>
  '<div class="ui-switch-row"><span><strong id="supp-lbl-'+key+'">'+name+'</strong><small style="display:block;color:var(--muted);font-size:.8rem">'+hints[key]+'</small></span>'+
  '<button type="button" class="switch" role="switch" data-supp="'+key+'" aria-labelledby="supp-lbl-'+key+'" aria-checked="'+Boolean(supps[key])+'"><span></span></button></div>').join('')+
 '</div><p class="ui-group-label">Reference</p><div class="ui-list">'+
 '<button type="button" class="ui-row" data-supp-guides><span class="ui-row-ic tone-blue" aria-hidden="true">'+svg('supplements')+'</span>'+
 '<span class="ui-row-body"><span class="ui-row-title">Safety &amp; nutrient guides</span><span class="ui-row-sub">Medication cautions, creatine, B12, D3, iodine &amp; omega-3</span></span>'+
 chevRight+'</button></div>';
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
const extraName=item=>item.food?extraFoods[item.food][0]:item.name;
const extraValues=item=>{const n=item.n??1, [kcal,protein]=item.food?extraFoods[item.food].slice(2):[item.kcal,item.protein];return [Math.round(kcal*n),Math.round(protein*n*10)/10]};
const extraSums=key=>(extraLog[key]||[]).reduce(([kcal,protein],item)=>{const [k,p]=extraValues(item);return [kcal+k,Math.round((protein+p)*10)/10]},[0,0]);
const gramsText=value=>numberText(value,value%1?1:0)+' g protein';
function extrasCard(key){
 const items=extraLog[key]||[], [kcal,protein]=extraSums(key);
 return '<section class="card extras-card" aria-labelledby="extras-title-'+key+'"><div class="card-head"><h2 id="extras-title-'+key+'">Extras</h2><span class="fine" data-extras-total>'+(items.length?kcalText(kcal)+' · '+gramsText(protein):'Food outside the plan')+'</span></div>'+
 (items.length?'<ul class="extras-list">'+items.map((item,i)=>{const [k,p]=extraValues(item), n=item.n??1;
  return '<li><span><strong>'+escapeHtml(extraName(item))+(n===1?'':' × '+n)+'</strong><small>'+kcalText(k)+' · '+gramsText(p)+'</small></span>'+
  '<button type="button" class="icon-button" data-extra-remove="'+i+'" data-extra-date="'+key+'" aria-label="Remove '+escapeHtml(extraName(item))+'">'+svg('close')+'</button></li>'}).join('')+'</ul>':'')+
 '<div class="chip-row" role="group" aria-label="Add an extra">'+Object.entries(extraFoods).map(([id,[name,serving,k]])=>
  '<button type="button" class="chip" data-extra-add="'+id+'" data-extra-date="'+key+'" aria-label="Add '+name+', '+serving+', '+k+' kcal">+ '+name+'</button>').join('')+'</div>'+
 '<details class="tips"><summary>Something else</summary><form class="extra-form" data-extra-form="'+key+'"><div class="field-grid">'+
 '<label>Food<input name="name" type="text" maxlength="60" required autocomplete="off"></label>'+
 '<label>Calories (kcal)<input name="kcal" type="number" min="0" max="3000" step="1" inputmode="numeric" required></label>'+
 '<label>Protein (g)<input name="protein" type="number" min="0" max="300" step="0.1" inputmode="decimal" value="0"></label></div>'+
 '<div class="actions"><button class="button" type="submit">Add extra</button></div></form></details>'+
 '<p class="fine" role="status" data-extras-status></p></section>';
}
const extrasStatus=message=>{const status=document.querySelector('[data-extras-status]');if(status)status.textContent=message};
function saveExtras(key,items,focus,message){
 // Stored days hold at most 40 entries; refuse more rather than save a record that would fail its check on reload.
 if(items.length>40)return extrasStatus('That day has 40 extras, the most it can hold. Remove one to add another.');
 const next={...extraLog};
 if(items.length)next[key]=items;else delete next[key];
 if(!save('ff-extras',next))return warn('Your browser could not save this extra.');
 extraLog=next;
 render(false,focus);
 extrasStatus(message);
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
function trackerDaySheet(kind){
 const date=dateFrom(selectedDate), current=log[selectedDate]||{};
 const {ids,mealSlots,previousPlan}=dayPlan(selectedDate);
 const addOns=datedAddOns(selectedDate,previousPlan);
 const planned=sums(ids.concat(addOns))[0]+extraSums(selectedDate)[0];
 if(kind==='meals'){
  const tasks=[...ids.map((id,i)=>[mealSlots[i],slots[mealSlots[i]],recipes[id].name]),[workoutSlot,'Workout',workoutForDate(date).name],
   ...addOns.map(id=>[addOnSlots[id],addOnLabels[{nutstopup:'nuts',milktopup:'milk',dahibowl:'bowl',wheyshake:'shake'}[id]]+' add-on',recipes[id].name])];
  const doneN=tasks.filter(([i])=>current[i]==='done').length, missN=tasks.filter(([i])=>current[i]==='missed').length;
  return '<h2 id="sheet-title">'+dayDate.format(date)+'</h2><p class="secondary">'+doneN+' done · '+missN+' missed</p><div class="tracker-items">'+
   tasks.map(([i,slot,title])=>'<div class="tracker-item"><div><small class="secondary">'+slot+'</small><strong>'+title+'</strong></div><div class="actions"><button class="status" data-task="'+i+'" data-status="done" aria-label="Mark '+slot.toLowerCase()+' done" aria-pressed="'+(current[i]==='done')+'">Done</button><button class="status" data-task="'+i+'" data-status="missed" aria-label="Mark '+slot.toLowerCase()+' missed" aria-pressed="'+(current[i]==='missed')+'">Missed</button></div></div>').join('')+'</div>'+
   '<div class="actions" style="margin-top:12px"><button class="button" data-open-workout="'+selectedDate+'">View workout</button></div>';
 }
 if(kind==='calories')return '<h2 id="sheet-title">Calories &amp; extras</h2>'+caloriePanel(planned)+extrasCard(selectedDate);
 return '<h2 id="sheet-title">Check-in · '+shortDate.format(date)+'</h2>'+checkinForm(selectedDate);
}
function trackerOptionsSheet(){
 const offReason=daysOff[selectedDate];
 return '<h2 id="sheet-title">Calendar options</h2><div class="sheet-actions">'+
  '<button type="button" class="button" data-cal-scope="month" data-cal-kind="tracker">Show the month</button>'+
  '<button type="button" class="button" data-today>Jump to today</button>'+
  '<button type="button" class="button" data-open-workout="'+selectedDate+'">View workout for '+shortDate.format(dateFrom(selectedDate))+'</button>'+
  '<button type="button" class="button" data-day-off-sheet="'+selectedDate+'">'+(offReason?'Day off: '+dayOffLabels[offReason]:'Day-off streak pass')+'</button></div>';
}
function tracker(){
 const date=dateFrom(selectedDate), current=log[selectedDate]||{};
 const {ids,mealSlots,previousPlan,w}=dayPlan(selectedDate);
 const addOns=datedAddOns(selectedDate,previousPlan);
 const mealsDone=mealSlots.filter(s=>current[s]==='done').length;
 const workoutDone=current[workoutSlot]==='done';
 const cal=calorieLog[selectedDate], [exKcal]=extraSums(selectedDate);
 const calText=cal&&(cal.intake!==null||cal.burn!==null)?(cal.intake!==null?cal.intake.toLocaleString()+' eaten':'—')+' · '+(cal.burn!==null?cal.burn.toLocaleString()+' burned':'—'):exKcal?kcalText(exKcal)+' extras':'Not logged';
 const offReason=daysOff[selectedDate];
 return head('Progress','',moreButton('data-tracker-options','Calendar options'))+progressRail()+
 calendarBar('tracker')+(calScope.tracker==='week'?weekList('tracker'):
 '<p class="ui-group-label">'+dayDate.format(date)+' · Week '+(w+1)+(offReason?' · '+dayOffLabels[offReason]:'')+'</p>'+
 '<div class="ui-list">'+
 '<button type="button" class="ui-row" data-day-sheet="meals"><span class="ui-row-ic tone-nutrition" aria-hidden="true">'+svg('plan')+'</span><span class="ui-row-body"><span class="ui-row-title">Meals &amp; workout</span><span class="ui-row-sub">'+workoutForDate(date).name+'</span></span><span class="ui-row-val">'+mealsDone+'/'+mealSlots.length+' · '+(workoutDone?'Done':'Open')+'</span>'+chevRight+'</button>'+
 '<button type="button" class="ui-row" data-day-sheet="calories"><span class="ui-row-ic tone-activity" aria-hidden="true">'+svg('flame')+'</span><span class="ui-row-body"><span class="ui-row-title">Calories &amp; extras</span><span class="ui-row-sub">'+calText+'</span></span>'+chevRight+'</button>'+
 '<button type="button" class="ui-row" data-day-sheet="checkin"><span class="ui-row-ic tone-heart" aria-hidden="true">'+svg('heart')+'</span><span class="ui-row-body"><span class="ui-row-title">Daily check-in</span><span class="ui-row-sub">'+checkinSummary(selectedDate)+'</span></span>'+chevRight+'</button>'+
 '</div>');
}
const dayOffLabels={rest:'Rest day',sick:'Sick day',travel:'Travel',injury:'Injury recovery'};
function dayOffSheet(dateId){
 const cur=daysOff[dateId]||null;
 return '<h2 id="sheet-title">Day-off streak pass</h2><p class="secondary">'+longDate.format(dateFrom(dateId))+' · Protects your meal &amp; training streak when life happens.</p><div class="option-list">'+
  Object.entries(dayOffLabels).map(([k,label])=>'<button type="button" class="option" data-set-day-off="'+dateId+'" data-off-reason="'+k+'" aria-pressed="'+(cur===k)+'"><span><strong>'+label+'</strong><small>'+(cur===k?'Tap to clear pass':'Bridges your streak across this day')+'</small></span></button>').join('')+'</div>';
}
function rulerControl(name,min,max,step,val,unit){
 const safe=Number.isFinite(val)?val:Math.round(((min+max)/2)/step)*step;
 return '<div class="ruler-wrap" data-ruler-wrap="'+name+'" hidden><div class="ruler-head"><span class="ruler-val" data-ruler-val>'+numberText(safe,step<1?1:0)+' '+unit+'</span><small>Slide dial</small></div>'+
  '<div class="ruler-track" data-ruler="'+name+'" data-unit="'+unit+'" data-step="'+step+'"><div class="ruler-needle" aria-hidden="true"></div>'+
  '<input type="range" class="ruler-range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+safe+'" aria-label="Slide '+name+' dial" data-ruler-range="'+name+'"></div></div>';
}
function checkinForm(key){
 const entry=checkins[key]||{};
 const wDisp=entry.weight!==undefined?(inLb()?Math.round(unitOf(entry.weight)*10)/10:entry.weight):'';
 const wDial=wDisp!==''?wDisp:(inLb()?Math.round(unitOf(profile.weight??72)*10)/10:profile.weight??72);
 const dialField=(name,label,attrs,min,max,step,unit,val=entry[name]??'',dialVal=entry[name]??(name==='weight'?wDial:name==='waist'?82:7.5))=>'<div class="dial-field"><label>'+label+
  '<input name="'+name+'" type="number" '+attrs+' value="'+val+'"></label><button type="button" class="dial-toggle" data-toggle-ruler="'+name+'" aria-pressed="false">Dial</button>'+rulerControl(name,min,max,step,dialVal,unit)+'</div>';
 const field=(name,label,attrs)=>'<label>'+label+'<input name="'+name+'" type="number" '+attrs+' value="'+(entry[name]??'')+'"></label>';
 return '<form class="checkin-form" data-checkin="'+key+'"><div class="field-grid">'+
  (inLb()
   ?dialField('weight','Weight (lb)','inputmode="decimal" min="44" max="880" step="0.1"',90,330,0.2,'lb',wDisp,wDial)
   :dialField('weight','Weight (kg)','inputmode="decimal" min="20" max="400" step="0.1"',40,150,0.1,'kg',wDisp,wDial))+
  dialField('waist','Waist (cm)','inputmode="decimal" min="30" max="250" step="0.1"',55,140,0.5,'cm')+
  '<fieldset class="bp-fields"><legend>Blood pressure (mm Hg)</legend><div>'+
  field('systolic','Top (systolic)','inputmode="numeric" min="60" max="260" step="1"')+'<span aria-hidden="true">/</span>'+
  field('diastolic','Bottom (diastolic)','inputmode="numeric" min="30" max="160" step="1"')+'</div></fieldset>'+
  field('minutes','Active minutes','inputmode="numeric" min="0" max="1440" step="1"')+
  dialField('sleep','Sleep (hrs)','inputmode="decimal" min="0" max="24" step="0.1"',3,12,0.5,'h')+'</div>'+
  '<div class="field-grid feel-fields">'+[['energy','Energy',['Very low','Low','OK','Good','High']],['hunger','Hunger',['Not hungry','A little','OK','Hungry','Very hungry']]].map(([name,label,words])=>'<label>'+label+'<select name="'+name+'"><option value="">Not set</option>'+words.map((word,i)=>'<option value="'+(i+1)+'"'+(entry[name]===i+1?' selected':'')+'>'+(i+1)+' · '+word+'</option>').join('')+'</select></label>').join('')+'</div>'+
  '<details class="measurement-fields"'+(['chest','leftArm','rightArm'].some(key=>entry[key]!==undefined)?' open':'')+'><summary>Chest and arm measurements</summary><div class="field-grid">'+
  ['chest','leftArm','rightArm'].map(key=>field(key,measurements[key]+' (cm)','inputmode="decimal" min="'+checkinFields[key][0]+'" max="'+checkinFields[key][1]+'" step="0.1"')).join('')+
  '</div><p class="fine">Measure chest across the fullest part and each upper arm at its midpoint while relaxed. Use the same tape placement and time of day each time.</p></details>'+
  '<div class="actions"><button class="button primary" type="submit">Save check-in</button></div><p class="checkin-status" role="status"></p>'+
  '<details class="tips"><summary>How to measure</summary><p class="fine">Log moderate activity you actually did, such as brisk walking. Weigh yourself in the morning after using the toilet. For blood pressure, sit with your back supported, feet flat and arm at heart height. Rest for 5 minutes, take two readings a minute apart and enter the average. <a href="https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home">AHA home monitoring guide</a></p></details></form>';
}
function checkinSummary(key){
 const entry=checkins[key];
 if(!entry)return 'Not logged yet';
 const parts=[Number.isFinite(entry.weight)&&kgText(entry.weight),Number.isFinite(entry.systolic)&&entry.systolic+'/'+entry.diastolic+' mm Hg',Number.isFinite(entry.minutes)&&entry.minutes+' min active',Number.isFinite(entry.sleep)&&hoursText(entry.sleep)+' sleep'].filter(Boolean);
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
function taskRow(slot,label,title,meta,open,done,change='',photo=''){
 return '<li class="task'+(done?' is-done':'')+'"><button class="check" type="button" data-today-task="'+slot+'" aria-pressed="'+done+'" aria-label="'+(slot>workoutSlot?title:label)+' done">'+
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.5 12.5 3.6 3.6L17.5 8.7"/></svg></button>'+
  '<button class="task-main'+(photo?' with-photo':'')+'" type="button" '+open+'>'+(photo?'<span class="meal-thumb task-thumb">'+mealArt(photo,'thumb')+'</span>':'')+'<span class="task-text"><small>'+label+'</small><strong>'+title+'</strong><span>'+meta+'</span></span></button>'+
  (change&&!done?'<button type="button" class="icon-button task-change" '+change+' aria-label="Choose a different '+label.toLowerCase()+'">'+svg('swap')+'</button>':'')+'</li>';
}
// Water: +250 ml, +500 ml, or −250 ml undo, with a configurable daily target and creatine chip.
function hydrationPill(){
 const day=waterLog[today]||{}, ml=day.ml||0, goal=waterGoalMl||2500, share=Math.min(100,Math.round(ml/goal*100));
 const goalL=(goal/1000).toLocaleString(undefined,{minimumFractionDigits:goal%1000?1:0,maximumFractionDigits:2});
 return '<section class="card hydration" aria-labelledby="water-title"><span class="water-icon" aria-hidden="true">'+svg('drop')+'</span><div class="water-main"><h2 id="water-title">Water</h2>'+
  '<p class="water-amount" data-water>'+(ml/1000).toLocaleString(undefined,{minimumFractionDigits:ml%1000?1:0,maximumFractionDigits:2})+' of '+goalL+' L</p><span class="water-bar" aria-hidden="true"><i style="width:'+share+'%"></i></span></div>'+
  '<div class="water-actions">'+(ml>0?'<button type="button" class="chip" data-water-add="-250" aria-label="Remove 250 ml of water">−250</button>':'')+
  '<button type="button" class="chip" data-water-add="250" aria-label="Add 250 ml of water">+250 ml</button><button type="button" class="chip" data-water-add="500" aria-label="Add 500 ml of water">+500 ml</button>'+
  (supps.creatine?'<button type="button" class="chip creatine" data-creatine aria-pressed="'+Boolean(day.creatine)+'">'+(day.creatine?'Creatine ✓':'Creatine 3–5 g')+'</button>':'')+'</div></section>';
}
function saveWater(change){
 const day={...waterLog[today],...change};
 if(!day.creatine)delete day.creatine;
 if(!day.ml)delete day.ml;
 const next={...waterLog,[today]:day};
 if(!Object.keys(day).length)delete next[today];
 if(!saveChoice('ff-water',next,'Your browser could not save your water.'))return false;
 waterLog=next;
 return true;
}
// The three rings: calories eaten against the target, today's workout and protein eaten against the goal.
function ringData(){
 const {ids,mealSlots,previousPlan,trim}=dayPlan(today), entry=log[today]||{}, date=dateFrom(today);
 const addOns=datedAddOns(today,previousPlan);
 const eaten=ids.filter((_,i)=>entry[mealSlots[i]]==='done').concat(addOns.filter(id=>entry[addOnSlots[id]]==='done'));
 const [mealKcal,mealProtein]=menuSums(eaten,trim), [extraKcal,extraProtein]=extraSums(today), planned=menuSums(ids.concat(addOns),trim), goal=calorieTarget();
 const kcal=mealKcal+extraKcal, protein=Math.round(mealProtein+extraProtein);
 const {keys,sets}=sessionPlan(today);
 let move;
 if(entry[workoutSlot]==='done')move={label:'Workout',value:1,goal:1,text:'Done'};
 else if(keys.length){
  const total=sets.reduce((sum,n)=>sum+n,0), logged=Math.min(keys.reduce((sum,key)=>sum+loggedSets(today,key).length,0),total);
  move={label:'Workout',value:logged,goal:total,text:logged+' of '+total+' sets'};
 }else{
  const minutes=activeMinutes(today);
  move={label:'Move',value:Math.min(minutes,30),goal:30,text:minutes+' of 30 min'};
 }
 const proteinTarget=proteinGoal()??planned[1], kcalTarget=dayTarget(goal?.target,dayOf(date))??planned[0];
 return [
  {key:'calories',label:'Calories',value:kcal,goal:kcalTarget,text:kcal.toLocaleString()+' of '+kcalTarget.toLocaleString()+' kcal'},
  {key:'workout',...move},
  {key:'protein',label:'Protein',value:protein,goal:proteinTarget,text:protein+' of '+proteinTarget+' g'}
 ];
}
function rings(data){
 const radii=[54,40,26];
 const grads='<defs>'+
  '<linearGradient id="ring-grad-calories" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fa114f"/><stop offset="100%" stop-color="#ff3b6e"/></linearGradient>'+
  '<linearGradient id="ring-grad-workout" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#5f5ce5"/><stop offset="100%" stop-color="#8c8aff"/></linearGradient>'+
  '<linearGradient id="ring-grad-protein" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#00c7ff"/><stop offset="100%" stop-color="#00f5ea"/></linearGradient>'+
  '</defs>';
 return '<svg class="rings" viewBox="0 0 132 132" aria-hidden="true">'+grads+data.map((ring,i)=>{
  const share=ring.goal>0?Math.min(1,ring.value/ring.goal):0;
  return '<circle class="ring-track ring-'+ring.key+'" cx="66" cy="66" r="'+radii[i]+'"/>'+
   (share>0?'<circle class="ring-fill ring-'+ring.key+'" cx="66" cy="66" r="'+radii[i]+'" pathLength="100" stroke-dasharray="'+(share*100).toFixed(1)+' 100" transform="rotate(-90 66 66)"/>':'');
 }).join('')+'</svg>';
}
// A protein top-up when the rest of today's plan won't reach the goal.
function proteinTip(protein){
 const {ids,mealSlots,previousPlan,trim}=dayPlan(today), entry=log[today]||{};
 const left=ids.filter((_,i)=>entry[mealSlots[i]]!=='done').concat(datedAddOns(today,previousPlan).filter(id=>entry[addOnSlots[id]]!=='done'));
 const short=protein.goal-protein.value-menuSums(left,trim)[1];
 if(short<5)return '';
 const options=[['dahi',150],['dryedamame',25],['paneer',60],['milk',250]].map(([key,g])=>g+' g '+foods[key][0].toLowerCase().replace(/^plain |^unsalted /,'')+' (+'+Math.round(foods[key][2]*g/100)+' g, '+Math.round(foods[key][1]*g/100)+' kcal)');
 return '<section class="card tip-card" data-protein-tip><span class="tip-icon" aria-hidden="true">'+svg('flame')+'</span><div><h2>Protein top-up</h2><p>Your plan leaves you about '+short+' g short of '+protein.goal+' g today. Quick options: '+options.join(' · ')+'.</p></div></section>';
}
function weeklyCheckin(inSheet=false){
 const start=offset(mondayOf(dateFrom(today)),-7), keys=Array.from({length:7},(_,i)=>dateKey(offset(start,i)));
 // Last week is the review. Before the program started there is nothing to review, so leave the card out.
 if(programStart&&programStart>keys[6])return '';
 const lifting=keys.filter(key=>(!programStart||key>=programStart)&&workoutForDate(dateFrom(key)).lifts.length), lifted=lifting.filter(key=>log[key]?.[workoutSlot]==='done'||setCount(key)>0);
 const minutes=weekMinutes(start,keys[6]);
 const weights=keys.map(key=>checkins[key]?.weight).filter(Number.isFinite);
 const before=Array.from({length:7},(_,i)=>checkins[dateKey(offset(start,i-7))]?.weight).filter(Number.isFinite);
 const waists=keys.map(key=>checkins[key]?.waist).filter(Number.isFinite);
 const counted=keys.filter(key=>!programStart||key>=programStart);
 const meals=counted.reduce((sum,key)=>sum+dayPlan(key).mealSlots.filter(slot=>log[key]?.[slot]==='done').length,0);
 const change=weights.length&&before.length?mean(weights)-mean(before):null;
 const goal=calorieTarget();
 const advice=lifted.length<lifting.length?'Aim for every lifting day this week.':minutes<140?'Add about '+Math.ceil((150-minutes)/5)*5+' minutes of brisk walking this week.':'Strong week. Keep the same plan.';
 const row=(label,value,note='')=>'<div><dt>'+label+'</dt><dd>'+value+(note?'<small>'+note+'</small>':'')+'</dd></div>';
 const body='<p class="fine weekly-dates">'+shortDate.format(start)+' – '+shortDate.format(dateFrom(keys[6]))+'</p><dl class="weekly-grid">'+
  row('Workouts',lifted.length+' of '+lifting.length)+row('Active',minutes+' min','of 150')+
  row('Weight',weights.length?kgText(mean(weights)):'—',change===null?weights.length?'7-day average':'No weigh-ins':(Math.abs(change)<.25?'steady':(change<0?'↓ ':'↑ ')+Math.abs(unitOf(change)).toFixed(1)+' '+loadUnit))+
  row('Waist',waists.length?numberText(waists[waists.length-1],1)+' cm':'—')+row('Meals done',meals+' of '+counted.length*3)+
  row('Target',goal?goal.target.toLocaleString()+' kcal':'—',goal?goal.source==='trend'?'from your trend':'from logged burn':'Log calories')+'</dl>'+
  '<p class="weekly-advice">'+advice+'</p><div class="actions"><button type="button" class="button" data-focus-checkin="waist">Log waist</button><a class="button" href="#progress" data-close-sheet-link>See trends</a></div>';
 if(inSheet)return '<div class="weekly-card" id="weekly">'+body+'</div>';
 // Folded to one line, like the daily check-in; the line carries the headline numbers.
 return '<details class="fold weekly-card" id="weekly"'+openAttr('weekly')+'><summary><span id="weekly-title">Last week</span><small>'+lifted.length+' of '+lifting.length+' workouts · '+minutes+' min</small></summary><div class="fold-body">'+body+'</div></details>';
}
function weeklyMeta(){
 const start=offset(mondayOf(dateFrom(today)),-7), keys=Array.from({length:7},(_,i)=>dateKey(offset(start,i)));
 if(programStart&&programStart>keys[6])return null;
 const lifting=keys.filter(key=>(!programStart||key>=programStart)&&workoutForDate(dateFrom(key)).lifts.length), lifted=lifting.filter(key=>log[key]?.[workoutSlot]==='done'||setCount(key)>0);
 return {lifted:lifted.length,lifting:lifting.length,minutes:weekMinutes(start,keys[6])};
}
function backupDue(){
 const first=[log,checkins,workoutSets,calorieLog].flatMap(item=>Object.keys(item)).filter(validDate).sort()[0];
 const age=backupAt?daysBetween(backupAt,today):null;
 if(!first||first>dateKey(offset(dateFrom(today),-7))||(age!==null&&age<7))return null;
 return {age,message:age===null?'No backup saved yet · records live on this device':'Last backup '+age+' days ago · save a copy'};
}
// Apple Watch sync. An iPhone Shortcut reads Health and opens this app's #sync link with any of
// steps, ex (exercise minutes), kcal (active energy), rhr (resting heart rate), hrv (ms) and sleep (hours).
const syncBase=()=>location.origin+location.pathname;
const shortcutSteps=()=>'<ol class="shortcut-steps"><li>Open the <strong>Shortcuts</strong> app, tap <strong>+</strong> and name it <strong>Sync Pulse &amp; Plates</strong>.</li>'+
 '<li>Add <strong>Find Health Samples</strong>: Type <strong>Steps</strong>, Start Date <strong>is today</strong>. Add <strong>Calculate Statistics</strong> → <strong>Sum</strong>. Repeat for <strong>Exercise Minutes</strong> and <strong>Active Energy</strong>.</li>'+
 '<li>Add <strong>Find Health Samples</strong> for <strong>Resting Heart Rate</strong>, then again for <strong>Heart Rate Variability</strong>: Sort by Start Date, <strong>Latest First</strong>, Limit <strong>1</strong>.</li>'+
 '<li>Add <strong>Find Health Samples</strong> for <strong>Sleep Analysis</strong>: Start Date <strong>is in the last 1 day</strong>, Value <strong>is Asleep</strong>. Add <strong>Calculate Statistics</strong> → <strong>Sum</strong>. Hours, minutes or seconds all work.</li>'+
 '<li>Add a <strong>Text</strong> action with this link, tapping each <code>[…]</code> to insert the matching result: <code class="sync-link">'+syncBase()+'#sync?steps=[Steps]&amp;ex=[Exercise]&amp;kcal=[Energy]&amp;rhr=[Resting HR]&amp;hrv=[HRV]&amp;sleep=[Sleep]&amp;date=[Current Date]</code> Format the date as <strong>yyyy-MM-dd</strong>, so a late sync lands on the right day.</li>'+
 '<li>Add <strong>Copy to Clipboard</strong>, then <strong>Open URLs</strong> with the Text. Run it once and allow Health access.</li></ol>'+
 '<p class="fine">Safari opens the link and saves straight away. The Home Screen app keeps its records apart from Safari, so if you use it, open it and tap <strong>Paste</strong>: the copied link works there too. Nothing leaves your iPhone.</p>'+
 '<p class="fine"><strong>Automate it.</strong> In Shortcuts, tap <strong>Automation</strong> → <strong>+</strong> → <strong>Alarm</strong> → <strong>When my Wake-Up alarm is stopped</strong>, choose <strong>Run Immediately</strong> and pick this shortcut. Add a second automation at 9 pm for the day’s steps and exercise.</p>';
const clockTime=at=>new Date(at).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
const syncedValue=(field,key)=>field==='minutes'||field==='sleep'?checkins[key]?.[field]:healthLog[key]?.[field];
const syncedText={steps:v=>v.toLocaleString(),minutes:v=>v+' min',activeKcal:v=>v.toLocaleString()+' kcal',restingHR:v=>v+' BPM',hrv:v=>v+' ms',sleep:v=>hoursText(v)};
// One state per reading: today's value with its source and time, a real zero, an older value, a blank from the Shortcut, or nothing yet.
function syncState(field){
 const value=syncedValue(field,today), meta=healthMeta[today]?.[field];
 if(Number.isFinite(value))return {state:value===0?'zero':'today',value:syncedText[field](value),note:(value===0?'Recorded as zero today':'Today')+(meta?' · '+healthSources[meta.from]+', '+clockTime(meta.at):' · source not recorded')};
 const older=[...new Set([...Object.keys(healthLog),...Object.keys(checkins)])].filter(key=>key<today&&Number.isFinite(syncedValue(field,key))).sort().pop();
 const blank=lastSync&&lastSync.empty.includes(field)&&dateKey(new Date(lastSync.at))===today;
 if(blank)return {state:'blank',value:'—',note:'The Shortcut sent no value at '+clockTime(lastSync.at)+'. Health may have no data yet, or the Shortcut may not be allowed to read it.'};
 if(older)return {state:'old',value:'—',note:'Not updated today · last '+syncedText[field](syncedValue(field,older))+' on '+shortDate.format(dateFrom(older))};
 return {state:'none',value:'—',note:'No data yet'};
}
function syncList(){
 return '<ul class="sync-list">'+Object.entries(syncedFields).map(([field,name])=>{const item=syncState(field);return '<li data-sync-state="'+item.state+'"><span><strong>'+name+'</strong><small>'+item.note+'</small></span><b>'+item.value+'</b></li>'}).join('')+'</ul>'+
  (lastSync?'<p class="fine">Last sync '+(dateKey(new Date(lastSync.at))===today?'today':shortDate.format(new Date(lastSync.at)))+' at '+clockTime(lastSync.at)+(lastSync.got.length?'.':', but it had no readings.')+'</p>':'');
}
function healthCard(){
 const synced=latestHealth('steps')||latestHealth('restingHR')||latestHealth('hrv');
 return '<section class="card health-card" aria-labelledby="health-title"><div class="card-head"><h2 id="health-title"><span class="heart-icon" aria-hidden="true">'+svg('watch')+'</span>Apple Watch</h2>'+
  '<button type="button" class="button small" data-paste-health>Paste</button></div>'+
  (synced?'':'<p class="secondary">Bring in steps, exercise minutes, active energy, resting heart rate, HRV and sleep from your Apple Watch with one iPhone Shortcut.</p>')+
  '<p class="fine" id="health-status" role="status"></p>'+syncList()+
  '<details class="tips" id="health-setup"'+openAttr('health-setup')+'><summary>Set up the Watch sync shortcut</summary>'+shortcutSteps()+
  '<form id="health-form" class="health-form"><label for="health-text">Or paste the link or shortcut text</label><textarea id="health-text" rows="3" placeholder="Steps: 8421&#10;Exercise: 32&#10;Resting HR: 61"></textarea><button class="button" type="submit">Save</button></form></details></section>';
}
// Reads the shortcut text, or any text with these labels. Numbers can include thousands separators.
function parseHealth(text){
 if(/(?:^|#)sync\?/.test(String(text)))return parseSync(String(text).slice(String(text).search(/sync\?/)));
 const number=pattern=>{const match=String(text).match(pattern), value=match?Number(match[1].replace(/[,.\s](?=\d{3}\b)/g,'').replace(',','.')):NaN;return Number.isFinite(value)?Math.round(value):null};
 const result={steps:number(/steps?\D{0,12}?(\d[\d,. ]*\d|\d)/i),minutes:number(/(?:exercise|active)(?! energy)[^\d\n]{0,20}(\d{1,4}(?:[.,]\d{1,2})?)/i),restingHR:number(/resting[^\d\n]{0,20}(\d{2,3}(?:[.,]\d{1,2})?)/i)};
 const hrv=number(/\bhrv\b[^\d\n]{0,20}(\d{1,3}(?:[.,]\d{1,2})?)/i), energy=String(text).match(/active energy[^\d\n]{0,20}((?:\d[\d,. ]*\d|\d)\s*[a-z]*)/i), kcal=energy?energyKcal(energy[1]):null;
 const sleep=String(text).match(/sleep[^\d\n]{0,20}(\d{1,5}(?:[.,]\d{1,2})?\s*[a-z]*)/i);
 if(hrv!==null)result.hrv=hrv;
 if(kcal!==null)result.activeKcal=kcal;
 if(sleep){const hours=sleepHours(sleep[1]);if(hours!==null)result.sleep=hours}
 const date=String(text).match(/\b(\d{4}-\d{2}-\d{2})\b/)?.[1];
 if(validDate(date))result.date=date;
 return result;
}
// "9,412", "61 bpm" and "7.5 hr" all read as numbers; a trailing unit is kept for sleep.
function syncNumber(raw){
 const text=String(raw??'').trim().toLowerCase().replace(/(\d)[, ](?=\d{3}(?:\D|$))/g,'$1').replace(/(\d),(\d)/,'$1.$2');
 const match=text.match(/^\d+(?:\.\d+)?/);
 return match?{value:Number(match[0]),unit:text.slice(match[0].length).trim()}:null;
}
// Health can report energy in kilojoules, which is common in some regions. 4.184 kJ is 1 kcal.
function energyKcal(raw){
 const parsed=syncNumber(raw);
 return parsed?Math.round(/^kj|^kilojoule/.test(parsed.unit)?parsed.value/4.184:parsed.value):null;
}
// Sleep arrives in hours, minutes or seconds depending on how the Shortcut sums it. Zero means the Watch wasn't worn.
function sleepHours(raw){
 const parsed=syncNumber(raw);
 if(!parsed)return null;
 let {value}=parsed;
 const unit=parsed.unit;
 if(/^s/.test(unit))value/=3600;
 else if(/^m/.test(unit))value/=60;
 else if(!/^h/.test(unit)){if(value>1440)value/=3600;else if(value>24)value/=60}
 value=Math.round(value*10)/10;
 return value>0&&value<=24?value:null;
}
const syncFields={steps:['steps',0,100000],rhr:['restingHR',25,220],hrv:['hrv',1,300],kcal:['activeKcal',0,10000],ex:['minutes',0,1440]};
function parseSync(hash){
 const params=new URLSearchParams(String(hash).replace(/^#?sync\??/,'').replace(/&amp;/g,'&')), result={};
 for(const [name,[field,low,high]] of Object.entries(syncFields)){
  const parsed=params.has(name)?name==='kcal'?{value:energyKcal(params.get(name))??NaN}:syncNumber(params.get(name)):null;
  if(parsed&&Math.round(parsed.value)>=low&&Math.round(parsed.value)<=high)result[field]=Math.round(parsed.value);
 }
 if(params.has('sleep')){const hours=sleepHours(params.get('sleep'));if(hours!==null)result.sleep=hours}
 const date=params.get('date');
 if(validDate(date))result.date=date;
 return result;
}
// Readings the Shortcut asked for but left blank. Kept so the app can say so instead of showing nothing or a zero.
function syncBlanks(hash){
 const params=new URLSearchParams(String(hash).replace(/^#?sync\??/,'').replace(/&amp;/g,'&'));
 return Object.entries({...Object.fromEntries(Object.entries(syncFields).map(([name,[field]])=>[name,field])),sleep:'sleep'}).filter(([name])=>params.has(name)&&!syncNumber(params.get(name))).map(([,field])=>field);
}
// Saves where each reading came from and when, and what the last sync did.
function noteSync(result,from,blanks=[]){
 const at=Date.now(), got=result?result.fields:[];
 if(got.length){
  const next={...healthMeta,[result.date]:{...healthMeta[result.date],...Object.fromEntries(got.map(field=>[field,{at,from}]))}};
  if(save('ff-health-meta',next))healthMeta=next;
 }
 const sync={at,got,empty:blanks};
 if(save('ff-sync',sync))lastSync=sync;
}
// Saves parsed Health numbers. The Watch sync keeps the higher of two same-day totals, so a morning run never
// lowers minutes you logged by hand; pasted text replaces them.
function storeHealth(parsed,keepHigher=false){
 const date=parsed.date&&parsed.date<=today?parsed.date:today, entry={}, day=checkins[date]||{};
 for(const field of ['steps','restingHR','hrv','activeKcal'])if(Number.isInteger(parsed[field])&&validHealth({[field]:parsed[field]}))entry[field]=parsed[field];
 if(keepHigher)for(const field of ['steps','activeKcal'])if(entry[field]!==undefined&&healthLog[date]?.[field]>entry[field])entry[field]=healthLog[date][field];
 let minutes=Number.isInteger(parsed.minutes)&&parsed.minutes>=0&&parsed.minutes<=1440?parsed.minutes:null;
 if(keepHigher&&minutes!==null&&day.minutes>minutes)minutes=day.minutes;
 const sleep=Number.isFinite(parsed.sleep)&&parsed.sleep>0&&parsed.sleep<=24?parsed.sleep:null;
 if(!Object.keys(entry).length&&minutes===null&&sleep===null)return null;
 const nextHealth=Object.keys(entry).length?{...healthLog,[date]:{...healthLog[date],...entry}}:healthLog;
 const nextDay={...day};
 if(minutes!==null)nextDay.minutes=minutes;
 if(sleep!==null)nextDay.sleep=sleep;
 const nextCheckins=minutes===null&&sleep===null?checkins:{...checkins,[date]:nextDay};
 if((nextHealth!==healthLog&&!save('ff-health',nextHealth))||(nextCheckins!==checkins&&!save('ff-checkin',nextCheckins)))return false;
 healthLog=nextHealth;checkins=nextCheckins;
 const parts=[entry.steps!==undefined&&entry.steps.toLocaleString()+' steps',minutes!==null&&minutes+' exercise minutes',entry.activeKcal!==undefined&&entry.activeKcal.toLocaleString()+' active kcal',
  entry.restingHR!==undefined&&'resting '+entry.restingHR+' bpm',entry.hrv!==undefined&&'HRV '+entry.hrv+' ms',sleep!==null&&hoursText(sleep)+' sleep'].filter(Boolean);
 return {date,parts,fields:[...Object.keys(entry),...(minutes!==null?['minutes']:[]),...(sleep!==null?['sleep']:[])]};
}
function saveHealth(text){
 const status=document.querySelector('#health-status'), linked=/sync\?/.test(String(text)), result=storeHealth(parseHealth(text),linked);
 if(result!==false&&(result||linked))noteSync(result,linked?'shortcut':'paste',linked?syncBlanks(String(text).slice(String(text).search(/sync\?/))):[]);
 if(result===null){if(status)status.textContent='No steps, exercise minutes, heart rate, HRV or sleep found. Check the shortcut text.';return false}
 if(result===false){if(status)status.textContent='This browser could not save your Health numbers.';return false}
 render(false,'[data-paste-health]');
 const after=document.querySelector('#health-status');
 if(after)after.textContent='Saved for '+(result.date===today?'today':shortDate.format(dateFrom(result.date)))+': '+result.parts.join(' · ')+'.';
 return true;
}
// Opened from the Shortcut: save, swap the #sync link for #today so a reload or back step can't save twice, then confirm.
function handleSync(){
 if(!/^#sync(?:\?|$)/.test(location.hash))return false;
 const link=location.hash.slice(1), parsed=parseSync(link);
 try{history.replaceState(null,'',location.pathname+location.search+'#today')}catch{location.hash='today'}
 const result=storeHealth(parsed,true);
 if(result!==false)noteSync(result,'shortcut',syncBlanks(link));
 toast(result?'Synced from Apple Watch: '+result.parts.join(' · ')+'.':result===false?'This browser could not save your Watch numbers.':syncBlanks(link).length?'The Shortcut sent no readings. Check that it may read Health data.':'Nothing to sync. Check the link in your Shortcut.');
 return true;
}
// Quick-action deep links for iPhone Shortcuts, Control Center, and Home Screen bookmarks.
function handleQuickAction(){
 const hash=location.hash;
 if(!['#cook','#quick-add','#checkin','#start-workout'].includes(hash))return false;
 const target=hash==='#start-workout'?'#gym':'#today';
 try{history.replaceState(null,'',location.pathname+location.search+target)}catch{location.hash=target}
 if(hash==='#start-workout'){
  goToDate(today);calScope.gym='day';
  render(true);
  if(sessionPlan(today).keys.length)openFocus(today);
  return true;
 }
 render(true);
 if(hash==='#checkin')focusCheckin('weight');
 else if(hash==='#quick-add')openSheet(quickAddSheet(),null);
 else if(hash==='#cook'){
  const {ids,mealSlots,trim}=dayPlan(today), entry=log[today]||{};
  const nextIdx=mealSlots.findIndex(slot=>entry[slot]!=='done');
  const idx=nextIdx>=0?nextIdx:0, id=ids[idx];
  if(id&&recipes[id]){cookSlot=mealSlots[idx];openRecipe(id,trims(id,trim),null,true)}
 }
 return true;
}
function toast(text,opts){
 let note=document.querySelector('#toast');
 const host=(typeof document.querySelector==='function'&&document.querySelector('dialog[open]'))||document.body;
 if(!note){
  if(typeof document.createElement!=='function')return;
  note=document.createElement('div');note.id='toast';note.className='toast';note.setAttribute('role','status');note.setAttribute('aria-live','polite');
  host?.append?.(note);
 }else if(host&&note.parentElement!==host){
  host.append?.(note);
 }
 if(!opts||typeof document.createElement!=='function'){
  note.className='toast';
  note.textContent=text;
 }else{
  note.className='toast island'+(opts.tone?' island-'+opts.tone:'');
  note.innerHTML=(opts.icon?'<span class="island-icon" aria-hidden="true">'+svg(opts.icon)+'</span>':'')+
   '<span class="island-text"><strong>'+escapeHtml(text)+'</strong>'+(opts.subtitle?'<small>'+escapeHtml(opts.subtitle)+'</small>':'')+'</span>'+
   (opts.action?'<button type="button" class="toast-action" data-toast-action>'+escapeHtml(opts.action)+'</button>':'');
  if(opts.action&&typeof opts.onAction==='function'){
   const btn=note.querySelector('[data-toast-action]');
   if(btn)btn.onclick=()=>{opts.onAction();note.hidden=true};
  }
  if(opts.sound)soundCue('chime');
 }
 note.hidden=false;
 note.classList?.remove?.('is-out');
 const words=String(text+' '+(opts?.subtitle||'')).trim().split(/\s+/).length;
 const ms=opts?.duration??Math.min(5200,Math.max(2400,900+words*330));
 clearTimeout(toast.timer);
 toast.timer=setTimeout(()=>{note.hidden=true},ms);
}
// Mechanical odometer digit roller: direction-aware, tabular-nums, snaps instantaneously on rapid (<180ms) bursts.
function rollDigits(el,nextText,countsDown=false){
 if(!el)return;
 const str=String(nextText);
 if(el._rollVal===str)return;
 const now=Date.now(), rapid=el._rollAt&&now-el._rollAt<180;
 const prev=el._rollVal||'';
 el._rollVal=str;el._rollAt=now;
 if(rapid||!prev||reduceMotion()||typeof document.createElement!=='function'){el.textContent=str;return}
 const dir=countsDown?'down':'up';
 el.innerHTML=[...str].map((ch,i)=>{
  const changed=prev[i]!==ch&&/\d/.test(ch);
  return '<i class="roll-ch'+(changed?' roll-'+dir:'')+'">'+escapeHtml(ch)+'</i>';
 }).join('');
}
// Readiness: last night's sleep, resting heart rate and HRV against your own 14-day baseline, and a morning
// blood pressure reading. It only nudges effort; the blood pressure limits in Train safely still apply.
function healthBaseline(field,date){
 const values=rangeKeys(14,dateKey(offset(dateFrom(date),-1))).map(key=>healthLog[key]?.[field]).filter(Number.isFinite);
 return values.length>=3?mean(values):null;
}
const readinessLevels={push:'Go for it',steady:'Ready',recover:'Recover'};
function readiness(date=today){
 const health=healthLog[date]||{}, entry=checkins[date]||{};
 const sleep=entry.sleep, rhr=health.restingHR, hrv=health.hrv, systolic=entry.systolic, diastolic=entry.diastolic;
 if(![sleep,rhr,hrv,systolic].some(Number.isFinite))return null;
 const reasons=[], factors=[];
 // Each factor records how far it moved the score, so the Readiness page can explain it.
 const factor=(key,icon,label,value,before)=>factors.push({key,icon,label,value,effect:Math.sign(score-before)});
 let flags=0, score=7, level;
 if(Number.isFinite(sleep)){
  const before=score;
  reasons.push('Sleep '+hoursText(sleep));
  if(sleep>=7.5)score+=2;else if(sleep>=7)score+=1;else if(sleep<5){score-=4;flags+=2}else if(sleep<6){score-=3;flags++}else if(sleep<6.5)score-=1;
  factor('sleep','moon','Sleep',hoursText(sleep),before);
 }
 const rhrBase=healthBaseline('restingHR',date), hrvBase=healthBaseline('hrv',date);
 if(Number.isFinite(rhr)){const before=score, up=rhrBase===null?0:Math.round(rhr-rhrBase);reasons.push('Resting HR '+rhr+(up>=3?' (+'+up+')':''));if(up>=7){flags++;score-=2}else if(up<=-2)score+=1;factor('rhr','heart','Resting heart rate',rhr+' BPM',before)}
 if(Number.isFinite(hrv)){const before=score, share=hrvBase===null?1:hrv/hrvBase;reasons.push('HRV '+hrv+' ms'+(share<=.9?' (−'+Math.round((1-share)*100)+'%)':''));if(share<=.8){flags++;score-=2}else if(share>=1.08)score+=1;factor('hrv','progress','Heart rate variability',hrv+' ms',before)}
 if(Number.isFinite(systolic)){const before=score;reasons.push('BP '+systolic+'/'+diastolic);if(systolic>=140||diastolic>=90){flags++;score-=3}else if(systolic<120&&diastolic<80)score+=1;factor('bp','heart','Blood pressure',systolic+'/'+diastolic+' mm Hg',before)}
 const overLift=Number.isFinite(systolic)&&(systolic>160||diastolic>100);
 if(overLift)score=Math.min(score,1);
 score=Math.max(0,Math.min(10,Math.round(score)));
 if(overLift||flags>=2||(Number.isFinite(sleep)&&sleep<5))level='recover';
 else if(flags===0&&Number.isFinite(sleep)&&sleep>=7)level='push';
 else level='steady';
 const title=score>=8?'Go for it':score>=5?'Ready':score>=2?'Pace Yourself':'Recover';
 const text=overLift?(systolic>180||diastolic>110?'Skip exercise today and contact your clinician.':'Blood pressure is above the lifting limit: skip lifting, an easy walk is fine if you feel well.')
  :level==='recover'?'Go lighter: a walk or one set less per lift, 3–4 reps in reserve and an early night.'
  :level==='push'?'Well recovered. Do your planned sets and add reps where they come easily.'
  :'Train as planned and stop each set with 2–3 reps in reserve.';
 return {level,score,label:title,text,reasons,factors};
}
// One line on Gym; the score, gauge and reasons live on Today's Readiness page.
function readinessLine(date=today){
 const state=readiness(date);
 if(!state)return '';
 return '<button type="button" class="readiness readiness-'+state.level+'" data-readiness="'+state.level+'" data-today-view="readiness"><span class="readiness-score"><strong>'+state.score+'</strong><span class="visually-hidden"> out of 10 readiness</span></span>'+
  '<span class="readiness-text"><strong>'+state.label+'</strong><small>'+state.text+'</small></span>'+chevRight+'</button>';
}
async function pasteHealth(){
 try{
  const text=await navigator.clipboard.readText();
  if(text&&saveHealth(text))return;
 }catch{}
 const setup=document.querySelector('#health-setup'), status=document.querySelector('#health-status');
 if(setup){setup.open=true;opened.set('health-setup',true);document.querySelector('#health-text')?.focus()}
 if(status&&!status.textContent)status.textContent='Paste the shortcut text into the box below.';
}
function latestHealth(field){
 const key=Object.keys(healthLog).filter(date=>date<=today&&Number.isFinite(healthLog[date][field])).sort().pop();
 return key?{date:key,value:healthLog[key][field]}:null;
}
let dismissedAlert='';
function sleepScoreData(){
 const keys=rangeKeys(7,today);
 const series=keys.map(k=>[k,checkins[k]?.sleep??null]);
 const nights=series.map(([,v])=>v).filter(Number.isFinite);
 const last=latest('sleep');
 const hrs=last?.entry?.sleep??null;
 let score=null;
 if(Number.isFinite(hrs)){
  const durScore=hrs>=7.5&&hrs<=9.2?75:hrs>=7?68+Math.round((hrs-7)*14):hrs>=6?52+Math.round((hrs-6)*16):hrs>=5?36+Math.round((hrs-5)*16):Math.max(12,Math.round(hrs*7));
  const avg7=nights.length?mean(nights):hrs;
  const spread=nights.length>=2?Math.max(...nights)-Math.min(...nights):0.5;
  const consScore=Math.max(6,Math.min(25,Math.round(25-spread*4+(avg7>=7?3:-2))));
  // A short night can't score as a good one, however steady the week was.
  score=Math.max(15,Math.min(hrs<6?59:hrs<7?79:99,durScore+consScore));
 }
 const grade=score===null?'Log':score>=80?'Great':score>=60?'OK':'Low';
 return {last,hrs,score,grade,series,avg:nights.length>=2?mean(nights):null};
}
function appleSleepRingSvg(score,mini=false){
 const sz=mini?32:88, sw=mini?4.2:9.5, r=mini?12:34, c=mini?16:44;
 const num=score===null?'—':String(score);
 return '<svg class="ah-sleep-ring'+(mini?' mini':'')+(score===null?' is-empty':'')+'" width="'+sz+'" height="'+sz+'" viewBox="0 0 '+(c*2)+' '+(c*2)+'" aria-hidden="true">'+
  '<circle class="sleep-track" cx="'+c+'" cy="'+c+'" r="'+r+'" fill="none" stroke-width="'+sw+'"/>'+
  (score===null?'':'<circle class="sleep-arc" cx="'+c+'" cy="'+c+'" r="'+r+'" fill="none" stroke-width="'+sw+'" stroke-linecap="round" pathLength="100" stroke-dasharray="'+score+' 100" transform="rotate(-90 '+c+' '+c+')"/>')+
  '<text x="'+c+'" y="'+(c+(mini?3.6:9))+'" text-anchor="middle" class="ah-ring-num">'+num+'</text></svg>';
}
function appleMiniActivitySvg(data){
 const radii=[12,8.5,5], colors=['#fa114f','#a5a8ff','#32d3ff'];
 return '<svg class="ah-mini-rings" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">'+data.map((ring,i)=>{
  const share=ring.goal>0?Math.min(1,ring.value/ring.goal):0;
  return '<circle cx="16" cy="16" r="'+radii[i]+'" stroke="'+colors[i]+'" stroke-opacity=".24" stroke-width="2.6"/>'+
   (share>0?'<circle cx="16" cy="16" r="'+radii[i]+'" stroke="'+colors[i]+'" stroke-width="2.6" pathLength="100" stroke-dasharray="'+(share*100).toFixed(1)+' 100" transform="rotate(-90 16 16)"/>':'');
 }).join('')+'</svg>';
}
function appleVitalsIconSvg(){
 return '<svg class="ah-vitals-icon" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">'+
  '<circle cx="16" cy="9.5" r="3.2" fill="none" stroke="#ff375f" stroke-width="2.2"/>'+
  '<circle cx="22.5" cy="16" r="3.2" fill="none" stroke="#64d2ff" stroke-width="2.2"/>'+
  '<circle cx="16" cy="22.5" r="3.2" fill="none" stroke="#5e5ce6" stroke-width="2.2"/>'+
  '<circle cx="9.5" cy="16" r="3.2" fill="none" stroke="#30b0ff" stroke-width="2.2"/></svg>';
}
let ahSvgSeq=0;
function appleHeartGraphic(size=78){
 const gid='ah-heart-g-'+(++ahSvgSeq), stops=size>=200?['#f0395c','#d5123f','#ad0033']:['#ff7a90','#ff375f','#d70040']; // The large heart carries white text, so it is darker.
 return '<svg class="ah-heart-art" width="'+size+'" height="'+size+'" viewBox="0 0 80 80" aria-hidden="true">'+
  '<defs><radialGradient id="'+gid+'" cx="42%" cy="32%" r="68%"><stop offset="0%" stop-color="'+stops[0]+'"/><stop offset="48%" stop-color="'+stops[1]+'"/><stop offset="100%" stop-color="'+stops[2]+'"/></radialGradient></defs>'+
  '<path fill="url(#'+gid+')" d="M40 69C38.5 69 11 52.4 11 29.8 11 19 19.3 11 29 11c5.7 0 9.4 3.1 11 5.8C41.6 14.1 45.3 11 51 11c9.7 0 18 8 18 18.8C69 52.4 41.5 69 40 69Z"/></svg>';
}
function vitalsData(bp,heart,trend,sleepInfo,steps){
 const waterMl=waterLog[today]?.ml||0, mins=activeMinutes(today), hrv=latestHealth('hrv');
 const sys=bp?.entry?.systolic??null, dia=bp?.entry?.diastolic??null, slp=sleepInfo.hrs, wVal=trend?.now??null;
 const before=item=>dateKey(offset(dateFrom(item.date),-1)), when=item=>item.date===today?'':' · '+shortDate.format(dateFrom(item.date));
 // Your usual range is the middle of your last 28 days once there are 7 readings. Until then a general adult range is used, and named.
 const band=(value,list,general,least)=>{
  const own=list.length>=7, mid=own?mean(list):(general[0]+general[1])/2, wide=own?Math.max(least,2*Math.sqrt(mean(list.map(v=>(v-mid)**2)))):(general[1]-general[0])/2;
  return {status:value>mid+wide?'high':value<mid-wide?'low':'typical',y:Math.max(8,Math.min(92,50-(value-mid)/wide*28)),range:(own?'Your usual ':'General range ')+Math.round((mid-wide)*10)/10+'–'+Math.round((mid+wide)*10)/10};
 };
 const past=(field,item)=>rangeKeys(28,before(item)).map(key=>healthLog[key]?.[field]).filter(Number.isFinite);
 const items=[], empty={status:'empty',y:50};
 const add=(key,label,icon,action,info)=>items.push({key,label,icon,action,...info});
 if(heart){const b=band(heart.value,past('restingHR',heart),[50,85],5);add('hr','Resting HR','heart','data-focus-checkin="systolic"',{...b,detail:heart.value+' BPM'+when(heart)+' · '+b.range})}
 else add('hr','Resting HR','heart','data-focus-checkin="systolic"',{...empty,detail:'Not logged yet'});
 if(sys!==null){const high=sys>=140||dia>=90, low=sys<90;add('bp','Blood pressure','heart','data-focus-checkin="systolic"',{status:high?'high':low?'low':'typical',y:high?14:low?86:48,detail:sys+'/'+dia+' mm Hg'+when(bp)+' · '+(low?'Low':bpCategory(sys,dia)[1])})}
 if(hrv){const b=band(hrv.value,past('hrv',hrv),[20,100],8);add('hrv','Heart rate variability','progress','data-today-view="heart"',{...b,detail:hrv.value+' ms'+when(hrv)+' · '+b.range})}
 const moved=Number.isFinite(trend?.change)?trend.change:0;
 add('weight','Weight','scale','data-focus-checkin="weight"',wVal===null?{...empty,detail:'No weigh-ins yet'}:{status:Math.abs(moved)>1.2?moved>0?'high':'low':'typical',y:Math.max(12,Math.min(88,50-moved*25)),detail:numberText(unitOf(wVal),1)+' '+loadUnit+' 7-day avg'});
 add('sleep','Sleep','moon','data-focus-checkin="sleep"',slp===null?{...empty,detail:'Not logged yet'}:{status:slp<6?'low':slp>10?'high':'typical',y:slp<6?84:slp>=7.5?42:58,detail:hoursText(slp)+when(sleepInfo.last)+' · Goal 7–9 h'});
 // Water and movement build up through the day, so they are shown as progress and never flagged.
 const daily=[
  {key:'water',label:'Hydration',icon:'drop',detail:waterMl?(waterMl/1000).toFixed(1)+' of '+(waterGoalMl/1000).toFixed(1)+' L so far':'Tap to add 250 ml',action:'data-water-add="250"'},
  {key:'active',label:steps?'Steps':'Activity',icon:'steps',detail:steps?steps.value.toLocaleString()+' steps so far':mins?mins+' active min so far':'Not logged today',action:'data-focus-checkin="minutes"'}
 ];
 const logged=items.filter(x=>x.status!=='empty'), outliers=logged.filter(x=>x.status!=='typical');
 const label=!logged.length?'Ready to Track':outliers.length?outliers.length+(outliers.length===1?' Outlier':' Outliers'):'Typical';
 const insight=!logged.length?'Log a quick morning check-in or sync your Apple Watch to see your vitals.'
  :!outliers.length?'Your latest vitals are inside their ranges.'
  :listText(outliers.map(o=>o.label))+(outliers.length===1?' is':' are')+' outside the range shown below.';
 return {items,daily,loggedCount:logged.length,outliers,label,insight};
}
// Today's pages. The pills at the top switch between them in place; the choice lasts until the app is reopened.
const todayViews=['overview','fitness','readiness','sleep','heart','vitals'];
let todayView='overview';
function showTodayView(view){
 if(!todayViews.includes(view))return;
 const from=todayViews.indexOf(todayView), to=todayViews.indexOf(view);
 todayView=view;
 closeSheet(true);
 if(route()!=='today'){tabScroll.delete('today');location.hash='today';return}
 render(false,'[data-today-view="'+view+'"]');
 window.scrollTo?.(0,0);
 if(from!==to&&!reduceMotion())main.setAttribute?.('data-transition',to>from?'slide-next':'slide-prev');
}
function applePillRail(sleepInfo,vitalsInfo,data,steps,bp,heart){
 const fitVal=steps?steps.value.toLocaleString()+' Steps':data[2].value+'g Protein';
 const heartVal=bp?bp.entry.systolic+'/'+bp.entry.diastolic:heart?heart.value+' BPM':'Log BP';
 const ready=readiness(today);
 const pill=(view,icon,label,value)=>'<button type="button" class="ah-pill" data-today-view="'+view+'" aria-pressed="'+(todayView===view)+'">'+icon+'<span><small>'+label+'</small><strong>'+value+'</strong></span></button>';
 return '<div class="ah-pill-rail" role="group" aria-label="Today pages">'+
  (todayView==='overview'?'':'<button type="button" class="ah-pill ah-pill-home" data-today-view="overview" aria-pressed="false" aria-label="Back to Today"><svg class="ah-home-back" viewBox="0 0 12 20" aria-hidden="true"><path d="M9.5 3.5 3 10l6.5 6.5"/></svg><strong>Today</strong></button>')+
  pill('fitness',appleMiniActivitySvg(data),'Fitness',fitVal)+
  pill('readiness',readinessGauge(ready,true),'Readiness',ready?ready.label:'Log')+
  pill('sleep',appleSleepRingSvg(sleepInfo.score,true),'Sleep',sleepInfo.grade)+
  pill('heart','<span class="ah-pill-icon" aria-hidden="true">'+appleHeartGraphic(24)+'</span>','Heart',heartVal)+
  pill('vitals',appleVitalsIconSvg(),'Vitals',vitalsInfo.label)+
  '</div>';
}
// A half-circle gauge from 0 to 10 with a marker at the score.
function readinessGauge(state,mini=false){
 const score=state?state.score:0, angle=Math.PI*(1-score/10), x=100+80*Math.cos(angle), y=96-80*Math.sin(angle);
 const arc='M20 96A80 80 0 0 1 180 96';
 return '<svg class="gauge gauge-'+(state?state.level:'none')+(mini?' mini':'')+'" viewBox="'+(mini?'6 2 188 108':'4 0 192 112')+'" aria-hidden="true">'+
  '<path class="gauge-track" d="'+arc+'"/>'+(state&&score>0?'<path class="gauge-fill" d="'+arc+'" pathLength="10" stroke-dasharray="'+score+' 10"/>':'')+
  (state&&!mini?'<circle class="gauge-dot" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="8"/>':'')+
  '<text x="100" y="98" text-anchor="middle">'+(state?score:'—')+'</text></svg>';
}
// Shared layout for a Today page: one large graphic, what it means, one sentence, then the numbers.
function heroPage(kind,{art,title,lead,stats=[],body='',actions='',level=1}){
 return '<section class="hp hp-'+kind+' ah-'+kind+'" aria-labelledby="hp-title"><div class="hp-art">'+art+'</div>'+
  '<h'+level+' class="hp-title" id="hp-title">'+title+'</h'+level+'>'+(lead?'<p class="hp-lead">'+lead+'</p>':'')+
  (stats.length?'<dl class="hp-stats">'+stats.map(([label,value,note,tone])=>'<div'+(tone?' class="tone-'+tone+'"':'')+'><dt>'+label+'</dt><dd>'+value+(note?'<small>'+note+'</small>':'')+'</dd></div>').join('')+'</dl>':'')+
  body+(actions?'<div class="actions hp-actions">'+actions+'</div>':'')+'</section>';
}
// One ring with a number in the middle. parts splits it into that many pieces, for things you count.
function ringArt(share,big,small,tone='accent',parts=0){
 const part=Math.max(0,Math.min(1,share||0)), size=parts?100/parts:100, gap=parts>1?5.5:0;
 const arcs=parts?Array.from({length:parts},(_,i)=>'<circle class="'+(i<Math.round(part*parts)?'ring-on':'ring-off')+'" cx="80" cy="80" r="68" pathLength="100" stroke-dasharray="'+(size-gap).toFixed(2)+' '+(100-size+gap).toFixed(2)+'" stroke-dashoffset="'+(-(i*size+gap/2)).toFixed(2)+'" transform="rotate(-90 80 80)"/>').join('')
  :'<circle class="ring-off" cx="80" cy="80" r="68"/>'+(part>0?'<circle class="ring-on" cx="80" cy="80" r="68" pathLength="100" stroke-dasharray="'+(part*100).toFixed(1)+' 100" transform="rotate(-90 80 80)"/>':'');
 return '<div class="hp-ring hp-ring-'+tone+'"><svg viewBox="0 0 160 160" aria-hidden="true">'+arcs+'</svg>'+(big===null?'':'<span><strong>'+big+'</strong><small>'+small+'</small></span>')+'</div>';
}
const logButton=(field,label)=>'<button type="button" class="button primary" data-sheet-checkin="'+field+'">'+label+'</button>';
function fitnessPage(data,steps){
 const [food,move,protein]=data, left=Math.max(0,Math.round(protein.goal-protein.value)), moved=move.goal>0&&move.value>=move.goal;
 const title=food.value===0&&move.value===0?'Let’s Get Started':moved&&left===0?'All Done for Today':moved?(move.label==='Workout'?'Workout Done':'You’ve Moved Enough Today'):left===0?'Protein Goal Reached':'Your Rings Are Moving';
 const lead=left===0?'You’ve reached your protein goal'+(moved?' and finished today’s activity.':'. '+(move.label==='Workout'?'Today’s workout is next.':'A walk will close your Move ring.'))
  :food.value===0?'Tick off a meal or log a set to start today’s rings.':left+' g of protein left today. Your next planned meal will help close the gap.';
 const average=rangeKeys(14,today).map(key=>healthLog[key]?.steps).filter(Number.isFinite), workout=workoutForDate(dateFrom(today));
 return heroPage('fitness',{art:rings(data),title,lead,
  stats:[['Calories',food.text,'','calories-ring'],[move.label,move.text,'','workout-ring'],['Protein',protein.text,'','protein-ring'],
   steps?['Steps',steps.value.toLocaleString(),average.length?'14-day average '+Math.round(mean(average)).toLocaleString():'']:['Active this week',weekMinutes(mondayOf(dateFrom(today)))+' min','Goal 150 min']],
  body:'<h2 class="hp-sub">Also eaten today</h2>'+macroRow({...eatenOn(today),protein:undefined},macroTargets(food.goal),'Carbs, fat and fibre eaten today')+unknownNote(eatenOn(today).unknown)+'<div class="ui-list"><a class="ui-row" href="#gym"><span class="ui-row-ic tone-activity" aria-hidden="true">'+svg('gym')+'</span><span class="ui-row-body"><span class="ui-row-title">'+workout.name+'</span><span class="ui-row-sub">'+workout.duration+'</span></span>'+chevRight+'</a>'+
   '<a class="ui-row" href="#plan"><span class="ui-row-ic tone-nutrition" aria-hidden="true">'+svg('plan')+'</span><span class="ui-row-body"><span class="ui-row-title">Today’s meals</span><span class="ui-row-sub">'+food.text+'</span></span>'+chevRight+'</a></div>'});
}
function readinessPage(){
 const state=readiness(today);
 if(!state)return heroPage('readiness',{art:readinessGauge(null),title:'No Readiness Score Yet',lead:'Log last night’s sleep or a resting blood pressure reading, or sync your Apple Watch, to see today’s score.',actions:logButton('sleep','Log today’s check-in')});
 const word={'1':'Raised your score','0':'Didn’t change your score','-1':'Lowered your score'}, tone={'1':'good','0':'','-1':'bad'};
 return heroPage('readiness',{art:readinessGauge(state)+'<span class="visually-hidden">Readiness score '+state.score+' out of 10</span>',title:state.label,lead:state.text,
  body:'<h2 class="hp-sub">What shaped your score</h2><div class="ui-list">'+state.factors.map(f=>'<button type="button" class="ui-row" data-today-view="'+(f.key==='sleep'?'sleep':'heart')+'"><span class="ui-row-ic" aria-hidden="true">'+svg(f.icon)+'</span><span class="ui-row-body"><span class="ui-row-title">'+f.label+'</span><span class="ui-row-sub'+(tone[f.effect]?' status-'+tone[f.effect]:'')+'">'+word[f.effect]+'</span></span><span class="ui-row-val">'+f.value+'</span>'+chevRight+'</button>').join('')+'</div>'+
   '<p class="fine">Compared with your own last 14 days where there are at least three readings. The score only guides effort; the blood pressure limits always come first.</p>',
  actions:logButton('sleep','Update check-in')});
}
function sleepPage(info,relative){
 const {last,hrs,score,series,avg}=info, nights=series.map(([,v])=>v).filter(Number.isFinite);
 if(!last)return heroPage('sleep',{art:tapArt('data-sheet-checkin="sleep"','Log sleep',appleSleepRingSvg(null)),title:'No Sleep Logged Yet',lead:'Log last night’s sleep in your daily check-in to see your Sleep Score.',actions:logButton('sleep','Log today’s sleep')});
 const before=checkins[dateKey(offset(dateFrom(last.date),-1))]?.sleep, change=Number.isFinite(before)?Math.round((hrs-before)*60):null;
 const amount=Math.abs(change)>=60?hoursText(Math.round(Math.abs(change)/6)/10):Math.abs(change)+' min';
 const title=hrs<6?'A Short Night':hrs<7?'A Little Short on Sleep':score>=80?'A Good Night’s Sleep':'Enough Sleep, Uneven Week';
 // The scale runs from 4 to 10 hours so one night looks different from the next. The band marks 7 to 9 hours.
 const bars=series.map(([key,value])=>{
  const known=Number.isFinite(value), height=known?Math.max(6,Math.min(100,(value-4)/6*100)):0;
  const label=dayDate.format(dateFrom(key))+' · '+(known?hoursText(value):'Not logged');
  return '<button type="button" class="ah-sleep-col" data-sleep-bar="'+escapeHtml(label)+'" aria-label="'+escapeHtml(label)+'"><i'+(known?' style="height:'+height.toFixed(0)+'%"':' class="empty"')+'></i></button>';
 }).join('');
 return heroPage('sleep',{art:tapArt('data-sheet-checkin="sleep"','Sleep Score out of 100. Log sleep',appleSleepRingSvg(score)),title,
  lead:'You slept '+hoursText(hrs)+(last.date===today?' last night':' · logged '+relative(last.date))+(change===null?'.':change===0?', the same as the night before.':', '+amount+(change>0?' more':' less')+' than the night before.'),
  stats:[['Duration',hoursText(hrs),'Aim for 7–9 h'],['7-day average',avg!==null?hoursText(avg):'—',nights.filter(v=>v>=7).length+' of '+nights.length+(nights.length===1?' night':' nights')+' at 7 h or more']],
  body:'<h2 class="hp-sub">Last 7 nights</h2><p class="ah-scrub-tip fine" data-sleep-tip hidden></p><div class="hp-sleep-chart"><span class="hp-band" aria-hidden="true"><small>9 h</small><small>7 h</small></span><div class="ah-sleep-bars">'+bars+'</div></div>'+
   '<div class="hp-days" aria-hidden="true">'+series.map(([key])=>'<span>'+days[dayOf(dateFrom(key))].slice(0,1)+'</span>').join('')+'</div>',
  actions:logButton('sleep','Log today’s sleep')});
}
function bpHeadline(systolic,diastolic,span=28){
 const fit=fitTrend(readings('systolic',span));
 return systolic>180||diastolic>120?'Severe Blood Pressure Reading':systolic>=140||diastolic>=90?'Blood Pressure Is High':!fit?'Blood Pressure Logged':fit.flat?'Blood Pressure Is Steady':fit.slopePerWeek>0?'Blood Pressure Is Edging Up':'Blood Pressure Is Edging Down';
}
function heartPage(bp,category,heart,relative){
 const readingsBp=rangeKeys(28,today).map(key=>checkins[key]).filter(entry=>Number.isFinite(entry?.systolic));
 const pulses=rangeKeys(28,today).map(key=>healthLog[key]?.restingHR).filter(Number.isFinite), hrv=latestHealth('hrv');
 const value=bp?bp.entry.systolic+'/'+bp.entry.diastolic:heart?String(heart.value):'—', unit=bp?'mm Hg':heart?'BPM':'';
 const art=tapArt('data-sheet-checkin="systolic"','Log blood pressure','<div class="hp-pulse">'+appleHeartGraphic(220)+'<span><strong>'+value+'</strong><small>'+unit+'</small></span></div>');
 const actions=logButton('systolic','Log blood pressure');
 if(!bp&&!heart)return heroPage('heart',{art,title:'No Heart Data Yet',lead:'Log a resting blood pressure reading, or sync resting heart rate from your Apple Watch.',actions});
 let title='Resting Heart Rate', lead=heart?'Your latest resting heart rate, '+relative(heart.date)+', was '+heart.value+' BPM.':'';
 if(bp){
  const {systolic,diastolic}=bp.entry, gate=trainingGate(bp.date);
  title=bpHeadline(systolic,diastolic);
  lead=gate&&gate.level!=='ok'?gate.text:'Your latest reading, '+relative(bp.date)+', was '+category[1].toLowerCase()+'. Lifting stops above 160/100.';
 }
 const span=(key,list)=>{const all=list.map(entry=>entry[key]);return Math.min(...all)+'–'+Math.max(...all)};
 return heroPage('heart',{art,title,lead,
  stats:[['Resting heart rate',heart?heart.value+' BPM':'—',pulses.length?'28-day average '+Math.round(mean(pulses)):'Sync from Apple Watch'],
   ['Variability',hrv?hrv.value+' ms':'—',hrv?capital(relative(hrv.date)):'Sync from Apple Watch'],
   ...(readingsBp.length>1?[['Top number, 28 days',span('systolic',readingsBp),'Normal is under 120'],['Bottom number, 28 days',span('diastolic',readingsBp),'Normal is under 80']]:[])],
  body:bp?bpChart(28):'',actions});
}
function vitalsPage(info){
 const out=info.outliers.length;
 const dots=info.items.map(it=>'<button type="button" class="ah-v-dot-col" data-vital-dot="'+escapeHtml(it.label+': '+it.detail)+'" aria-label="'+escapeHtml(it.label+': '+it.detail)+'"><span class="ah-v-dot is-'+it.status+'" style="top:'+it.y+'%"></span></button>').join('');
 const art='<p class="ah-scrub-tip fine" data-vital-tip hidden></p><div class="ah-vitals-band"><div class="ah-v-rail"></div><div class="ah-v-typical"></div><div class="ah-v-rail"></div><div class="ah-v-dots">'+dots+'</div></div><div class="hp-v-icons" aria-hidden="true">'+info.items.map(it=>svg(it.icon)).join('')+'</div>';
 return heroPage('vitals',{art,title:!info.loggedCount?'Ready to Track':out?out+(out===1?' Vital Is':' Vitals Are')+' Outside the Range':'Your Vitals Look Typical',lead:info.insight,
  body:'<div class="ui-list">'+info.items.concat(info.daily).map(it=>'<button type="button" class="ui-row" '+it.action+'><span class="ui-row-ic" aria-hidden="true">'+svg(it.icon)+'</span><span class="ui-row-body"><span class="ui-row-title">'+it.label+'</span><span class="ui-row-sub">'+it.detail+'</span></span>'+chevRight+'</button>').join('')+'</div><p class="fine">Ranges are guides from your own readings or general adult values. They don’t diagnose anything.</p>',
  actions:logButton('weight','Open daily check-in')});
}
function appleAlertBanner(bp,heart,sleepInfo,relative){
 let alert=null;
 if(bp&&(bp.entry.systolic>=140||bp.entry.diastolic>=90)){
  const high=bp.entry.systolic>160||bp.entry.diastolic>100;
  alert={id:'bp:'+bp.date,title:'HIGH BLOOD PRESSURE NOTICE',when:capital(relative(bp.date)),
   body:'Your resting reading was '+bp.entry.systolic+'/'+bp.entry.diastolic+' mm Hg. '+(high?'Skip lifting today and contact your clinician.':'Keep effort moderate and re-check after resting 5 minutes.')};
 }else if(heart&&heart.value>100){
  alert={id:'hr:'+heart.date,title:'HIGH HEART RATE NOTICE',when:capital(relative(heart.date)),
   body:'Your resting heart rate was '+heart.value+' BPM, above the typical resting range. Prioritize rest and hydration.'};
 }else if(sleepInfo.last&&sleepInfo.last.date===today&&sleepInfo.hrs<5.5){
  alert={id:'slp:'+today,title:'LOW SLEEP RECOVERY NOTICE',when:'Today',
   body:'You logged '+hoursText(sleepInfo.hrs)+' of sleep last night. Trim one working set per lift and aim for an earlier night.'};
 }
 if(!alert||dismissedAlert===alert.id)return '';
 return '<aside class="ah-alert-card" role="note" aria-label="'+alert.title+'">'+
  '<div class="ah-alert-head"><span class="ah-alert-badge" aria-hidden="true">▲</span><strong>'+alert.title+'</strong><span>'+alert.when+'</span>'+
  '<button type="button" class="ah-alert-close" data-dismiss-alert="'+alert.id+'" aria-label="Dismiss notice">×</button></div>'+
  '<div class="ah-alert-body">'+appleHeartGraphic(42)+'<p>'+alert.body+'</p></div></aside>';
}
function appleEditorialHero(part,sub,streakDays,trend,data,steps,bp){
 let title=greetings[part], lead='';
 const ready=readiness(today);
 const bpElevated=bp&&(bp.entry.systolic>=140||bp.entry.diastolic>=90);
 if(bpElevated||ready?.level==='recover'){
  title='Take It Easy';
  lead=bpElevated?'Elevated blood pressure logged — prioritize rest, hydration, and light walking today.'
   :'Recovery ran short — consider trimming one set per lift and turning in early.';
 }else if(steps&&steps.value>=8000){
  title='A Strong Day';
  lead='You’ve logged '+steps.value.toLocaleString()+' steps today and '+data[2].value+' g of protein so far. Good job.';
 }else if(streakDays>=5){
  title='On a Roll';
  lead='You’ve hit '+streakDays+' consecutive days of planned meals. Keep your rhythm steady.';
 }else if(Number.isFinite(trend?.change)&&bodyGoal==='lean'&&trend.change<=-0.2&&trend.change>=-1){
  title='Right on Pace';
  lead='Your 7-day average weight is '+Math.abs(unitOf(trend.change)).toFixed(1)+' '+loadUnit+' lower than last week. Good job.';
 }
 return '<header class="today-head ah-editorial"><div><p class="eyebrow">'+dayDate.format(dateFrom(today))+'</p><h1>'+title+'</h1>'+
  (lead?'<p class="ah-lead">'+lead+'</p>':'')+'<p class="today-sub">'+sub+'</p></div>'+
  '<div class="title-actions">'+avatar()+'</div></header>';
}
function todaySheet(section){
 if(section==='checkin')return '<h2 id="sheet-title">Daily check-in</h2><p class="secondary">'+dayDate.format(dateFrom(today))+' · '+checkinSummary(today)+'</p><div id="checkin">'+checkinForm(today)+'</div>';
 if(section==='extras')return '<h2 id="sheet-title">Extras</h2>'+extrasCard(today);
 if(section==='weekly')return '<h2 id="sheet-title">Last week</h2>'+(weeklyCheckin(true)||'<p class="secondary">Your weekly summary unlocks once your first week completes.</p>');
 return '<h2 id="sheet-title">Apple Watch</h2>'+healthCard();
}
// Log: one sheet behind the + button on every page. It covers today's meals and workout, water, body readings and extras.
let logStatus='';
const logFields={
 weight:{label:'Weight',icon:'scale',value:entry=>Number.isFinite(entry.weight)?kgText(entry.weight):''},
 bp:{label:'Blood pressure',icon:'heart',value:entry=>Number.isFinite(entry.systolic)?entry.systolic+'/'+entry.diastolic:''},
 sleep:{label:'Sleep',icon:'moon',value:entry=>Number.isFinite(entry.sleep)?hoursText(entry.sleep):''},
 minutes:{label:'Active minutes',icon:'walk',value:entry=>Number.isFinite(entry.minutes)?entry.minutes+' min':''}
};
function logSheet(){
 const {ids,mealSlots,trim}=dayPlan(today), entry=log[today]||{}, workout=workoutForDate(dateFrom(today)), checkin=checkins[today]||{};
 const ml=waterLog[today]?.ml||0, goal=waterGoalMl||2500, litres=n=>(n/1000).toLocaleString(undefined,{maximumFractionDigits:2}), items=extraLog[today]||[];
 const tick=(slot,label,title,meta)=>{const done=entry[slot]==='done';return '<li><button type="button" class="log-row'+(done?' is-done':'')+'" data-today-task="'+slot+'" aria-pressed="'+done+'"><span class="log-check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6.5 12.5 3.6 3.6L17.5 8.7"/></svg></span><span class="log-text"><small>'+label+'</small><strong>'+title+'</strong></span><span class="log-meta">'+meta+'</span></button></li>'};
 const lifting=workout.lifts.length&&entry[workoutSlot]!=='done';
 return '<h2 id="sheet-title">Log</h2><p class="secondary">'+dayDate.format(dateFrom(today))+'</p><p class="log-status" role="status" data-log-status'+(logStatus?'':' hidden')+'>'+logStatus+'</p>'+
  '<ul class="log-list">'+ids.map((id,i)=>tick(mealSlots[i],slots[mealSlots[i]],recipes[id].name,mealNutrition(id,trim)[0]+' kcal')).join('')+
  (lifting?'<li><button type="button" class="log-row" data-log-workout-start><span class="log-check is-go" aria-hidden="true">'+svg('play')+'</span><span class="log-text"><small>Workout</small><strong>'+workout.name+'</strong></span><span class="log-meta accent">'+(setCount(today)?'Continue':'Start')+'</span></button></li>'
   :tick(workoutSlot,'Workout',workout.name,workout.lifts.length?setCount(today)+' sets':workout.duration))+'</ul>'+
  '<div class="log-water"><span class="water-icon" aria-hidden="true">'+svg('drop')+'</span><span class="log-text"><small>Water</small><strong>'+litres(ml)+' of '+litres(goal)+' L</strong></span>'+
  '<button type="button" class="log-round" data-water-add="-250" aria-label="Remove 250 ml of water"'+(ml?'':' disabled')+'>−</button><button type="button" class="button log-add" data-water-add="250" aria-label="Add 250 ml of water">+250 ml</button></div>'+
  '<div class="log-grid">'+Object.entries(logFields).map(([key,field])=>{const value=field.value(checkin);return '<button type="button" class="log-tile" data-log-field="'+key+'">'+svg(field.icon)+'<span class="log-text"><small>'+field.label+'</small><strong'+(value?'':' class="accent"')+'>'+(value||'Add')+'</strong></span></button>'}).join('')+'</div>'+
  '<div class="ui-list"><button type="button" class="ui-row" data-quick-add><span class="ui-row-ic tone-nutrition" aria-hidden="true">'+svg('plan')+'</span><span class="ui-row-body"><span class="ui-row-title">Extra food</span><span class="ui-row-sub">'+(items.length?items.length+' today · '+kcalText(extraSums(today)[0]):'Snacks, a shake or a meal out')+'</span></span>'+chevRight+'</button>'+
  '<button type="button" class="ui-row" data-today-sheet="checkin"><span class="ui-row-ic tone-heart" aria-hidden="true">'+svg('heart')+'</span><span class="ui-row-body"><span class="ui-row-title">Full check-in</span><span class="ui-row-sub">All readings, waist and arm measurements</span></span>'+chevRight+'</button></div>';
}
const setStepper=(name,label,value,step,{min=0,max=loadMax(),required=false}={})=>'<div class="stepper set-stepper"><label class="stepper-label" for="set-'+name+'">'+label+'</label><div class="stepper-row">'+
 '<button type="button" data-step-field="'+name+'" data-step="'+(-step)+'" aria-label="Less: '+label+'">−</button>'+
 '<input id="set-'+name+'" name="'+name+'" type="number" inputmode="decimal" value="'+value+'" min="'+min+'" max="'+max+'" step="any"'+(required?' required':'')+'>'+
 '<button type="button" data-step-field="'+name+'" data-step="'+step+'" aria-label="More: '+label+'">+</button></div></div>';
// One reading at a time. Weight and sleep start from the last value; blood pressure always starts empty.
function logFieldSheet(field){
 const entry=checkins[today]||{}, last=name=>entry[name]??latest(name)?.entry[name];
 let body='';
 if(field==='weight'){
  const kg=last('weight')??profile.weight??70;
  body=setStepper('weight','Weight ('+loadUnit+')',inLb()?Math.round(unitOf(kg)*10)/10:kg,inLb()?.2:.1,inLb()?{min:44,max:880,required:true}:{min:20,max:400,required:true});
 }else if(field==='sleep')body=setStepper('sleep','Sleep (hours)',last('sleep')??7.5,.5,{max:24,required:true});
 else if(field==='minutes')body=setStepper('minutes','Active minutes today',entry.minutes??30,5,{max:1440,required:true});
 else body='<fieldset class="bp-fields log-bp"><legend class="visually-hidden">Blood pressure (mm Hg)</legend><div><label>Top (systolic)<input name="systolic" type="number" inputmode="numeric" min="60" max="260" step="1" required value="'+(entry.systolic??'')+'"></label><span aria-hidden="true">/</span>'+
  '<label>Bottom (diastolic)<input name="diastolic" type="number" inputmode="numeric" min="30" max="160" step="1" required value="'+(entry.diastolic??'')+'"></label></div></fieldset><p class="fine">Sit for 5 minutes first, with your feet flat and your arm at heart height.</p>';
 return '<button type="button" class="ui-back-btn log-back" data-log-open><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M9.5 3.5 3 10l6.5 6.5"/></svg><span>Log</span></button><h2 id="sheet-title">'+logFields[field].label+'</h2>'+
  '<form class="log-form" data-log-form="'+field+'">'+body+'<p class="log-error" role="alert" data-log-error></p><button type="submit" class="button primary">Save</button></form>';
}
// Merges one reading into today's check-in, so the other readings stay as they were.
function saveLogField(form){
 const field=form.dataset.logForm, values=new FormData(form), entry={...checkins[today]}, error=form.querySelector('[data-log-error]');
 for(const name of field==='bp'?['systolic','diastolic']:[field]){
  const raw=values.get(name);
  if(raw===null||raw==='')return;
  entry[name]=name==='weight'&&inLb()?Math.round(fromUnit(Number(raw))*100)/100:Number(raw);
 }
 if(!validCheckin(entry)){error.textContent=field==='bp'?'Check the values. The top number must be higher than the bottom one.':'Check the value and try again.';return}
 const next={...checkins,[today]:entry};
 if(!save('ff-checkin',next)){error.textContent='This browser could not save your reading.';return}
 checkins=next;
 formDrafts.delete('checkin:'+today);
 logStatus=field==='bp'?checkinMessage(entry).replace('Check-in saved','Blood pressure saved'):logFields[field].label+' saved: '+logFields[field].value(entry)+'.';
 soundCue('tap');
 openSheet(logSheet(),null,{type:'log'});
 render(false,'[data-log-field="'+field+'"]');
}
// Today's plan for any date: tick meals and the workout. Days ahead can be read but not ticked.
function dayPlanCard(key){
 const date=dateFrom(key), isToday=key===today, {ids,mealSlots,previousPlan,trim}=dayPlan(key), entry=log[key]||{}, workout=workoutForDate(date);
 const items=extraLog[key]||[], [kcalExtra,proteinExtra]=extraSums(key);
 const on=html=>isToday?html:html.replaceAll(' data-today-task="',' data-task-date="'+key+'"'+(key>today?' disabled':'')+' data-today-task="');
 return '<section class="card plan-card" aria-labelledby="today-plan-title"><div class="card-head"><h2 id="today-plan-title">'+(isToday?'Today’s plan':date.toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'}))+'</h2><a class="card-link" href="#plan">All meals</a></div><ul class="task-list">'+
  on(ids.map((id,i)=>{
   const slot=mealSlots[i], recipe=recipes[id], [kcal,protein]=mealNutrition(id,trim), where=' data-w="'+weekOf(date)+'" data-d="'+dayOf(date)+'"';
   const change=previousPlan||key<today?'':i===0?'data-swap-breakfast'+where:'data-swap-meal="'+slot+'"'+where;
   return taskRow(slot,slots[slot],recipe.name,kcal+' kcal · '+protein+' g protein','data-recipe="'+id+'"'+(isToday?' data-today-slot="'+slot+'"':'')+(trims(id,trim)?' data-trim':''),entry[slot]==='done',change,id);
  }).join('')+
  taskRow(workoutSlot,'Workout',workout.name,workout.duration,'data-open-workout="'+key+'"',entry[workoutSlot]==='done')+
  datedAddOns(key,previousPlan).map(id=>{const recipe=recipes[id];return taskRow(addOnSlots[id],'Add-on',recipe.name,recipe.nutrition[0]+' kcal · '+recipe.nutrition[1]+' g protein','data-recipe="'+id+'"',entry[addOnSlots[id]]==='done','',id)}).join(''))+'</ul>'+
  (key>today?'':'<button type="button" class="plan-extra-row" '+(isToday?'data-today-sheet="extras"':'data-day-sheet="calories"')+'><span><strong>'+(items.length?'Extras ('+items.length+')':'+ Log extra')+'</strong><small>'+(items.length?kcalText(kcalExtra)+' · '+gramsText(proteinExtra):'Chai, fruit or snacks outside the plan')+'</small></span>'+chevRight+'</button>')+'</section>';
}
function summary(){
 const date=dateFrom(today), hour=new Date().getHours(), part=partOfDay(hour), week12=programWeek(date);
 const {ids,mealSlots,previousPlan,trim}=dayPlan(today), entry=log[today]||{}, workout=workoutForDate(date);
 const sub=[currentMenus()[weekOf(date)].name,week12>=1?'Program week '+week12:null,bodyGoal==='steady'?null:goalPlans[bodyGoal].short].filter(Boolean).join(' · ');
 const trend=weightTrend(), bp=latest('systolic'), streakDays=streak(), heart=latestHealth('restingHR'), steps=Number.isFinite(healthLog[today]?.steps)?{date:today,value:healthLog[today].steps}:null;
 const yesterday=dateKey(offset(date,-1));
 const relative=key=>key===today?'today':key===yesterday?'yesterday':shortDate.format(dateFrom(key));
 const category=bp&&bpCategory(bp.entry.systolic,bp.entry.diastolic);
 const data=ringData();
 const sleepInfo=sleepScoreData();
 const vitalsInfo=vitalsData(bp,heart,trend,sleepInfo,steps);
 const alertHtml=appleAlertBanner(bp,heart,sleepInfo,relative);
 const extraItems=extraLog[today]||[], [extraKcal,extraProtein]=extraSums(today);
 const extraLabel=extraItems.length?kcalText(extraKcal)+' · '+gramsText(extraProtein):'Chai, fruit or snacks outside the plan';
 const wkMeta=weeklyMeta();
 const watchSummary=[steps&&steps.value.toLocaleString()+' steps',heart&&heart.date===today&&heart.value+' bpm'].filter(Boolean).join(' · ')||(latestHealth('steps')||heart?'Not synced today':'Sync with iPhone Shortcut');
 const due=backupDue();
 const rail=applePillRail(sleepInfo,vitalsInfo,data,steps,bp,heart);
 const note='<p class="ah-disclaimer">Suggestions are not medical advice and may not be right for you, especially if you are experiencing symptoms or have a medical condition. Talk to your clinician before making changes.</p>';
 const page=todayView==='fitness'?fitnessPage(data,steps):todayView==='readiness'?readinessPage():todayView==='sleep'?sleepPage(sleepInfo,relative):todayView==='heart'?heartPage(bp,category,heart,relative):todayView==='vitals'?vitalsPage(vitalsInfo):'';
 if(page)return rail+alertHtml+page+note;
 return alertHtml+
  appleEditorialHero(part,sub,streakDays,trend,data,steps,bp)+calendarBar('today')+
  (calScope.today==='week'?weekList('today'):viewDate!==today||calScope.today==='month'?dayPlanCard(viewDate)+(viewDate>today?'':'<div class="ui-list"><button type="button" class="ui-row" data-day-sheet="checkin"><span class="ui-row-ic tone-heart" aria-hidden="true">'+svg('heart')+'</span><span class="ui-row-body"><span class="ui-row-title">Check-in</span><span class="ui-row-sub">'+checkinSummary(viewDate)+'</span></span>'+chevRight+'</button></div>'):
  (programStart?(programStart>today?'<section class="card day-off" aria-labelledby="day-off-title"><h2 id="day-off-title">Day off</h2><p class="secondary">Week 1 starts '+longDate.format(dateFrom(programStart))+'. Rest today: no targets to hit. Eat simply, take a walk and get to bed early.</p></section>':''):
   '<div class="start-row"><button type="button" class="button primary start-program" data-restart-program="today">Start week 1 today</button><button type="button" class="button" data-restart-program="tomorrow">Start tomorrow</button><p id="program-status" role="status"></p></div>')+
  '<div class="today-bento"><div class="bento-stack"><section class="card rings-card ah-card ah-fitness" id="ah-fitness" aria-labelledby="rings-title"><h2 id="rings-title" class="visually-hidden">Today’s progress</h2>'+
  '<div class="ah-top"><div class="ah-top-left"><button type="button" class="ah-cat-link" data-today-view="fitness">Fitness &amp; Nutrition '+chevRight+'</button>'+
  '<ul class="ring-legend">'+data.map(ring=>'<li class="ring-'+ring.key+'"><i class="ah-dot" aria-hidden="true"></i><div><span>'+ring.label+'</span><strong>'+ring.text+'</strong></div></li>').join('')+'</ul></div>'+
  '<button type="button" class="hp-tap rings-tap" data-today-view="fitness" aria-label="Open Fitness">'+rings(data)+'</button></div>'+
  '</section></div>'+
  dayPlanCard(today)+hydrationPill()+'</div>'+
  proteinTip(data[2])+
  '<h2 class="ui-group-label">Health</h2><div class="rail-grid">'+rail+'</div><div class="ui-list">'+
  '<button type="button" class="ui-row" data-today-sheet="checkin"><span class="ui-row-ic tone-heart" aria-hidden="true">'+svg('heart')+'</span><span class="ui-row-body"><span class="ui-row-title">Daily check-in</span><span class="ui-row-sub">'+checkinSummary(today)+'</span></span>'+chevRight+'</button>'+
  (wkMeta?'<button type="button" class="ui-row" data-today-sheet="weekly"><span class="ui-row-ic tone-activity" aria-hidden="true">'+svg('progress')+'</span><span class="ui-row-body"><span class="ui-row-title">Last week</span><span class="ui-row-sub">'+wkMeta.lifted+' of '+wkMeta.lifting+' workouts · '+wkMeta.minutes+' min</span></span>'+chevRight+'</button>':'')+
  '<button type="button" class="ui-row" data-today-sheet="watch"><span class="ui-row-ic tone-blue" aria-hidden="true">'+svg('watch')+'</span><span class="ui-row-body"><span class="ui-row-title">Apple Watch</span><span class="ui-row-sub">'+watchSummary+'</span></span>'+chevRight+'</button>'+
  (due?'<button type="button" class="ui-row" data-backup-reminder data-export><span class="ui-row-ic tone-warn" aria-hidden="true">'+svg('cloud')+'</span><span class="ui-row-body"><span class="ui-row-title">Back up your records</span><span class="ui-row-sub" id="backup-status" role="status">'+due.message+'</span></span><span class="ui-row-val accent">Save</span></button>':'')+
  '</div>'+
  note);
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
 for(let value=min;value<=max+step/2;value+=step){
  plot+='<line class="grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(value)+'" y2="'+y(value)+'"/>';
  if(!guides.some(([guide])=>Math.abs(y(guide)-y(value))<12))plot+='<text x="'+(L-6)+'" y="'+(y(value)+4)+'" text-anchor="end">'+numberText(value,step<1?1:0)+'</text>';
 }
 for(const [value,label] of guides)plot+='<line class="guide" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(value)+'" y2="'+y(value)+'"/><text class="guide-label" x="'+(L-6)+'" y="'+(y(value)+4)+'" text-anchor="end">'+label+'</text>';
 plot+='<text x="'+L+'" y="'+(H-5)+'">'+shortDate.format(start)+'</text><text x="'+(W-R)+'" y="'+(H-5)+'" text-anchor="end">'+shortDate.format(dateFrom(today))+'</text>';
 const ends=[];
 for(const item of series){
  const points=item.points.map(([key,value])=>[x(key),y(value),value]);
  if(points.length>1)plot+='<polyline class="line key-'+item.cls+'" points="'+points.map(([px,py])=>px+','+py).join(' ')+'"/>';
  const [px,py,value]=points[points.length-1]||[];
  if(points.length){plot+='<circle class="dot key-'+item.cls+'" cx="'+px+'" cy="'+py+'" r="4"/>';ends.push({px,py,label:py+4,text:numberText(value,decimals)})}
 }
 // Latest-value labels that would overlap are pushed apart, the higher one up and the lower one down.
 ends.sort((a,b)=>a.label-b.label);
 for(let i=1;i<ends.length;i++){const gap=ends[i].label-ends[i-1].label;if(gap<14){ends[i-1].label-=(14-gap)/2;ends[i].label+=(14-gap)/2}}
 for(const end of ends)plot+='<text class="end-label" x="'+(end.px+8)+'" y="'+end.label+'">'+end.text+'</text>';
 plot+='<g class="hover"><line class="crosshair" x1="0" x2="0" y1="'+T+'" y2="'+(H-B)+'"/>'+series.map(item=>'<circle class="hover-dot key-'+item.cls+'" r="5"/>').join('')+'</g>';
 const rows=dates.map(key=>[shortDate.format(dateFrom(key)),x(key),series.map(item=>item.points.find(([date])=>date===key)?.[1]??null),series.map(item=>{const point=item.points.find(([date])=>date===key);return point?y(point[1]):null})]);
 const last=dates[dates.length-1];
 const summaryText=title+', '+dates.length+' reading'+(dates.length===1?'':'s')+' in the last '+days/7+' weeks. Latest on '+shortDate.format(dateFrom(last))+': '+series.map(item=>item.name+' '+numberText(item.points.find(([date])=>date===last)?.[1]??NaN,decimals)).join(', ')+' '+unit+'.';
 return '<figure class="chart">'+caption+'<div class="chart-plot" role="group" tabindex="0" aria-label="'+summaryText+' Use the arrow keys to read each value." data-chart="'+chartData({unit,decimals,names:series.map(item=>item.name),keys:series.map(item=>item.cls),rows})+'">'+
  '<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+plot+'</svg><div class="chart-tip" aria-live="polite"></div></div>'+(note?'<p class="fine">'+note+'</p>':'')+
  chartTable(['Date',...series.map(item=>item.name+' ('+unit+')')],dates.map(key=>[shortDate.format(dateFrom(key)),...series.map(item=>{const point=item.points.find(([date])=>date===key);return point?numberText(point[1],decimals):'—'})]))+'</figure>';
}
function weekBars({title,unit,weeks,goal,goalLabel,name,spoken,short=''}){
 const W=320,H=150,L=34,R=12,T=16,B=22;
 const peak=Math.max(goal,...weeks.map(([,value])=>value)), step=peak<=200&&goal===150?50:niceStep(peak), top=Math.ceil(peak/step)*step, shown=value=>numberText(value,value%1?1:0);
 const y=value=>T+(top-value)/top*(H-T-B), slot=(W-L-R)/weeks.length, width=Math.min(24,slot*.56), base=y(0), every=Math.ceil(weeks.length/6);
 let plot='';
 for(let value=0;value<=top+step/2;value+=step)plot+='<line class="grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(value)+'" y2="'+y(value)+'"/><text x="'+(L-6)+'" y="'+(y(value)+3.5)+'" text-anchor="end">'+value+'</text>';
 const rows=weeks.map(([key,value],i)=>{
  const left=L+slot*i+(slot-width)/2, height=base-y(value), r=Math.min(4,height,width/2);
  if(value>0)plot+='<path class="bar key-move" data-i="'+i+'" d="M'+left+' '+base+'V'+(base-height+r)+'Q'+left+' '+(base-height)+' '+(left+r)+' '+(base-height)+'H'+(left+width-r)+'Q'+(left+width)+' '+(base-height)+' '+(left+width)+' '+(base-height+r)+'V'+base+'Z"/>';
  if((weeks.length-1-i)%every===0)plot+='<text x="'+(left+width/2)+'" y="'+(H-5)+'" text-anchor="middle">'+shortDate.format(dateFrom(key))+'</text>';
  if(i===weeks.length-1)plot+='<text class="end-label" x="'+(left+width/2)+'" y="'+(base-height-5)+'" text-anchor="middle">'+shown(value)+'</text>';
  return ['Week of '+shortDate.format(dateFrom(key)),left+width/2,[value],[base-height]];
 });
 plot+='<line class="guide" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(goal)+'" y2="'+y(goal)+'"/><text class="guide-label" x="'+(L+3)+'" y="'+(y(goal)-4)+'">'+goalLabel+'</text>';
 return '<figure class="chart"><figcaption><strong>'+title+'</strong> <span class="fine">'+unit+'</span></figcaption>'+
  '<div class="chart-plot chart-bars" role="group" tabindex="0" aria-label="'+spoken+' Use the arrow keys to read each week." data-chart="'+chartData({unit:short,decimals:weeks.some(([,value])=>value%1)?1:0,names:[name],rows})+'">'+
  '<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+plot+'</svg><div class="chart-tip" aria-live="polite"></div></div>'+
  chartTable(['Week',title],weeks.map(([key,value])=>['Week of '+shortDate.format(dateFrom(key)),shown(value)]))+'</figure>';
}
const minutesChart=weeks=>weekBars({title:'Active minutes',unit:'per week',weeks,goal:150,goalLabel:'150 goal',name:'Active',short:'min',spoken:'Active minutes per week for the last 6 weeks. This week so far: '+weeks[weeks.length-1][1]+' of 150 minutes.'});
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
// Weight with a 7-day rolling average: each point averages the weigh-ins from that day and the 6 before it.
function rollingWeights(days){
 const points=readings('weight',days+6), start=dateKey(offset(dateFrom(today),1-days));
 return points.filter(([key])=>key>=start).map(([key])=>{
  const from=dateKey(offset(dateFrom(key),-6));
  return [key,Math.round(mean(points.filter(([day])=>day>=from&&day<=key).map(([,value])=>value))*10)/10];
 });
}
// Least-squares linear regression with flat-noise filter (<2% change over span reads as steady).
function fitTrend(points){
 if(!points||points.length<3)return null;
 const origin=dateFrom(points[0][0]).getTime(), xs=points.map(([d])=>(dateFrom(d).getTime()-origin)/864e5);
 const ys=points.map(([,v])=>v), n=points.length, mx=mean(xs), my=mean(ys);
 let sxy=0, sxx=0;
 for(let i=0;i<n;i++){sxy+=(xs[i]-mx)*(ys[i]-my);sxx+=(xs[i]-mx)**2}
 if(sxx<1e-6)return null;
 const slopePerDay=sxy/sxx, span=xs[n-1]-xs[0], flat=Math.abs(slopePerDay*span)<Math.abs(my)*0.015;
 return {slopePerWeek:slopePerDay*7,flat};
}
function trendPill(points,unit){
 const fit=fitTrend(points);
 if(!fit)return '';
 if(fit.flat)return '<span class="trend-pill">Steady trend</span>';
 const w=Math.round(fit.slopePerWeek*100)/100;
 return '<span class="trend-pill">'+(w>0?'↑ +':'↓ −')+Math.abs(w).toFixed(Math.abs(w)<1?2:1)+' '+unit+'/wk</span>';
}
// Clinical Apple Health–style dual-stem Blood Pressure chart: solid systolic dot, hollow diastolic dot, vertical stem & shaded band.
function bpChart(days=progressDays){
 const sysPts=readings('systolic',days), diaPts=readings('diastolic',days);
 const dates=sysPts.map(([k])=>k).filter(k=>diaPts.some(([d])=>d===k));
 const pairs=dates.map(k=>[k,sysPts.find(([d])=>d===k)[1],diaPts.find(([d])=>d===k)[1]]);
 const caption='<figcaption><strong>Blood pressure</strong> <span class="fine">mm Hg</span><span class="chart-legend"><span><i class="key key-a"></i>Top</span><span><i class="key key-b hollow"></i>Bottom</span></span></figcaption>';
 if(!pairs.length)return '<figure class="chart">'+caption+'<p class="chart-empty fine">No entries in the last '+days/7+' weeks.</p></figure>';
 const avgSys=Math.round(mean(pairs.map(p=>p[1]))), avgDia=Math.round(mean(pairs.map(p=>p[2])));
 const normalCount=pairs.filter(([,s,d])=>s<120&&d<80).length;
 const [avgCls,avgLabel]=bpCategory(avgSys,avgDia);
 const maxSys=Math.max(...pairs.map(p=>p[1]),132), minDia=Math.min(...pairs.map(p=>p[2]),72);
 const guides=[[120,'120'],[80,'80']];
 if(maxSys>=136)guides.push([140,'140']);
 if(maxSys>=154)guides.push([160,'160']);
 const hi=Math.ceil((Math.max(maxSys,...guides.map(g=>g[0]))+8)/10)*10;
 const lo=Math.floor((minDia-8)/10)*10;
 const W=320,H=160,L=34,R=36,T=12,B=22, start=offset(dateFrom(today),1-days);
 const x=k=>L+Math.round((dateFrom(k)-start)/864e5)/Math.max(1,days-1)*(W-L-R);
 const y=v=>T+(hi-v)/(hi-lo)*(H-T-B);
 let plot='';
 for(let v=Math.ceil(lo/20)*20;v<=hi;v+=20){
  if(!guides.some(([g])=>g===v))plot+='<line class="grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'"/>';
  if(!guides.some(([g])=>Math.abs(y(g)-y(v))<12))plot+='<text x="'+(L-6)+'" y="'+(y(v)+4)+'" text-anchor="end">'+v+'</text>';
 }
 for(const [v,lbl] of guides){
  plot+='<line class="guide'+(v>=140?' guide-warn':'')+'" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'"/><text class="guide-label" x="'+(L-6)+'" y="'+(y(v)+4)+'" text-anchor="end">'+lbl+'</text>';
 }
 plot+='<text x="'+L+'" y="'+(H-5)+'">'+shortDate.format(start)+'</text><text x="'+(W-R)+'" y="'+(H-5)+'" text-anchor="end">'+shortDate.format(dateFrom(today))+'</text>';
 if(pairs.length>1){
  const topLine=pairs.map(([k,s])=>x(k)+','+y(s)).join(' ');
  const botRev=[...pairs].reverse().map(([k,,d])=>x(k)+','+y(d)).join(' ');
  plot+='<polygon class="bp-band" points="'+topLine+' '+botRev+'"/>';
  plot+='<polyline class="bp-edge" points="'+topLine+'"/><polyline class="bp-edge" points="'+pairs.map(([k,,d])=>x(k)+','+y(d)).join(' ')+'"/>';
 }
 for(const [k,s,d] of pairs){
  const px=x(k), ys=y(s), yd=y(d);
  plot+='<line class="bp-stem" x1="'+px+'" x2="'+px+'" y1="'+ys+'" y2="'+yd+'"/>'+
   '<circle class="dot key-a" cx="'+px+'" cy="'+ys+'" r="4"/>'+
   '<circle class="bp-dia-dot" cx="'+px+'" cy="'+yd+'" r="3.6"/>';
 }
 const last=pairs[pairs.length-1];
 plot+='<text class="end-label" x="'+(x(last[0])+7)+'" y="'+(y(last[1])+4)+'">'+last[1]+'</text>'+
  '<text class="end-label" x="'+(x(last[0])+7)+'" y="'+(y(last[2])+4)+'">'+last[2]+'</text>';
 plot+='<g class="hover"><line class="crosshair" x1="0" x2="0" y1="'+T+'" y2="'+(H-B)+'"/><circle class="hover-dot key-a" r="5.5"/><circle class="hover-dot key-b" r="5.5"/></g>';
 const rows=pairs.map(([k,s,d])=>[shortDate.format(dateFrom(k)),x(k),[s,d],[y(s),y(d)]]);
 const summaryText='Blood pressure, '+pairs.length+' reading'+(pairs.length===1?'':'s')+' in the last '+days/7+' weeks. Latest on '+shortDate.format(dateFrom(last[0]))+': Top '+last[1]+', Bottom '+last[2]+' mm Hg.';
 const strip='<div class="bp-strip"><span>Avg <strong>'+avgSys+'/'+avgDia+'</strong> <em class="bp-tag status-'+avgCls+'">'+avgLabel+'</em></span><span>Normal <strong>'+normalCount+'/'+pairs.length+'</strong></span></div>';
 return '<figure class="chart bp-chart">'+caption+strip+'<div class="chart-plot" role="group" tabindex="0" aria-label="'+summaryText+' Use the arrow keys to read each value." data-chart="'+chartData({unit:'mm Hg',decimals:0,names:['Top','Bottom'],keys:['a','b'],rows})+'">'+
  '<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+plot+'</svg><div class="chart-tip" aria-live="polite"></div></div>'+
  '<p class="fine">Solid dots show systolic (top), hollow dots show diastolic (bottom). Dashed lines mark 120/80 normal'+(maxSys>=136?' and AHA lifting guardrails':'')+'.</p>'+
  chartTable(['Date','Top (mm Hg)','Bottom (mm Hg)'],pairs.map(([k,s,d])=>[shortDate.format(dateFrom(k)),String(s),String(d)]))+'</figure>';
}
function trends(days=progressDays){
 const monday=mondayOf(dateFrom(today));
 const weeks=Array.from({length:6},(_,i)=>{const start=offset(monday,(i-5)*7);return [dateKey(start),weekMinutes(start)]});
 const wPts=readings('weight',days).map(([k,v])=>[k,Math.round(unitOf(v)*10)/10]);
 const wRoll=rollingWeights(days).map(([k,v])=>[k,Math.round(unitOf(v)*10)/10]);
 return '<section class="card" aria-labelledby="trends-title"><div class="card-head"><h2 id="trends-title">Weight and health</h2><div class="head-right">'+trendPill(wPts,loadUnit)+'<button type="button" class="card-link" data-focus-checkin="weight">Log check-in</button></div></div><div class="chart-grid">'+
  lineChart('Weight',loadUnit,[{name:'Weigh-in',cls:'a',points:wPts},{name:'7-day average',cls:'trend',points:wRoll}],[],1,'The solid line is your 7-day rolling average, which smooths out day-to-day water changes.',days)+
  bpChart(days)+
  minutesChart(weeks)+'</div></section>';
}
// Calories eaten over the last 7 completed days, with the average as an orange line and the target dashed.
function calorieBars(){
 const keys=rangeKeys(7,dateKey(offset(dateFrom(today),-1)));
 const values=keys.map(key=>calorieLog[key]?.intake??null), logged=values.filter(value=>value!==null), goal=calorieTarget();
 const caption='<figcaption><strong>Calories eaten</strong> <span class="fine">last 7 days</span>'+(logged.length?'<span class="chart-legend"><span><i class="key key-avg"></i>Average</span>'+(goal?'<span><i class="key key-target"></i>Target</span>':'')+(goal&&logged.some(value=>value>goal.target*1.1)?'<span><i class="key key-over"></i>Over</span>':'')+'</span>':'')+'</figcaption>';
 if(!logged.length)return '<figure class="chart">'+caption+'<p class="chart-empty fine">Log calories eaten in the calendar to see the last 7 days.</p></figure>';
 const average=Math.round(mean(logged)), W=320,H=162,L=40,R=12,T=26,B=22;
 const top=Math.ceil(Math.max(...logged,goal?.target??0,average)*1.1/500)*500, step=top<=2000?500:1000;
 const y=value=>T+(top-value)/top*(H-T-B), slot=(W-L-R)/7, width=Math.min(26,slot*.6), base=y(0);
 let plot='';
 for(let value=0;value<=top;value+=step)plot+='<line class="grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(value)+'" y2="'+y(value)+'"/><text x="'+(L-6)+'" y="'+(y(value)+3.5)+'" text-anchor="end">'+numberText(value,0)+'</text>';
 const rows=keys.map((key,i)=>{
  const value=values[i], left=L+slot*i+(slot-width)/2, height=value===null?0:base-y(value), r=Math.min(5,height);
  if(value)plot+='<path class="bar key-cal'+(goal&&value>goal.target*1.1?' over':'')+'" data-i="'+i+'" d="M'+left+' '+base+'V'+(base-height+r)+'Q'+left+' '+(base-height)+' '+(left+r)+' '+(base-height)+'H'+(left+width-r)+'Q'+(left+width)+' '+(base-height)+' '+(left+width)+' '+(base-height+r)+'V'+base+'Z"/>';
  plot+='<text x="'+(left+width/2)+'" y="'+(H-5)+'" text-anchor="middle">'+days[dayOf(dateFrom(key))].slice(0,1)+'</text>';
  return [dayDate.format(dateFrom(key)),left+width/2,[value],[value===null?base:base-height]];
 });
 if(goal)plot+='<line class="guide" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(goal.target)+'" y2="'+y(goal.target)+'"/>';
 const avgText='avg '+average.toLocaleString(), pillW=avgText.length*7+14;
 plot+='<line class="avg-line" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(average)+'" y2="'+y(average)+'"/>'+
  '<rect class="avg-pill" x="'+(W-R-pillW)+'" y="2" width="'+pillW+'" height="18" rx="9"/>'+
  '<text class="avg-label" x="'+(W-R-pillW/2)+'" y="14.5" text-anchor="middle">'+avgText+'</text>';
 return '<figure class="chart">'+caption+'<div class="chart-plot chart-bars" role="group" tabindex="0" aria-label="Calories eaten on '+logged.length+' of the last 7 days, averaging '+kcalText(average)+(goal?' against a target of '+kcalText(goal.target):'')+'. Use the arrow keys to read each day." data-chart="'+chartData({unit:'kcal',decimals:0,names:['Eaten'],keys:['cal'],rows})+'">'+
  '<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+plot+'</svg><div class="chart-tip" aria-live="polite"></div></div>'+
  chartTable(['Day','Calories eaten'],keys.map((key,i)=>[dayDate.format(dateFrom(key)),values[i]===null?'—':kcalText(values[i])]))+'</figure>';
}
// 12 weeks of days. Each day scores planned meals done plus a workout or 20+ active minutes.
function heatmap(){
 const start=offset(mondayOf(dateFrom(today)),-77);
 let active=0, cells='';
 for(let i=0;i<84;i++){
  const key=dateKey(offset(start,i));
  if(key>today){cells+='<i class="future"></i>';continue}
  const entry=log[key]||{}, mealSlots=entry.scheduleVersion||!log[key]?plannedSlots:[0,1,2,3];
  const meals=mealSlots.filter(slot=>entry[slot]==='done').length/mealSlots.length;
  const moved=entry[workoutSlot]==='done'||setCount(key)>0||activeMinutes(key)>=20;
  const level=Math.min(4,Math.round(meals*3)+(moved?1:0));
  if(level)active++;
  cells+='<i class="l'+level+'" title="'+shortDate.format(dateFrom(key))+'"></i>';
 }
 return '<section class="card" aria-labelledby="heat-title"><div class="card-head"><h2 id="heat-title">12-week consistency</h2><span class="fine">'+active+' active days</span></div>'+
  '<div class="heatmap-wrap"><div class="heat-days" aria-hidden="true">'+days.map((name,i)=>'<span>'+(i%2?'':name.slice(0,1))+'</span>').join('')+'</div>'+
  '<div class="heatmap" role="img" aria-label="'+active+' of the last 84 days had meals done or a workout.">'+cells+'</div></div>'+
  '<p class="fine heat-legend">Less <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> More · meals done, plus a workout or 20+ active minutes</p></section>';
}
function targetSummary(){
 const goal=calorieTarget();
 return '<section class="card target-summary" aria-labelledby="calorie-target-title"><div class="card-head"><h2 id="calorie-target-title">Calorie target</h2><span class="badge">'+goals[bodyGoal]+'</span></div>'+
  '<div class="big-number"><strong>'+(goal?goal.target.toLocaleString():'—')+'</strong><span>kcal a day</span></div><p class="secondary" data-target-text>'+targetText(goal)+'</p>'+calorieBars()+'</section>';
}
function liftBests(){
 const rows=Object.keys(lifts).map(key=>{
  let best=null, bestDay=null;
  for(const day of Object.keys(workoutSets))if(key!=='pullUp'||pullUpType(day)==='machine')
   for(const set of (workoutSets[day][key]||[]).filter(validSet))if(!best||setScore(key,set)>setScore(key,best)){best=set;bestDay=day}
  return best&&[lifts[key].name,setLabel(key,best,bestDay),shortDate.format(dateFrom(bestDay))];
 }).filter(Boolean);
 return rows.length?'<details class="chart-data" id="bests"'+openAttr('bests')+'><summary>Personal bests</summary><table><thead><tr><th scope="col">Exercise</th><th scope="col">Best set</th><th scope="col">Date</th></tr></thead><tbody>'+
  rows.map(cells=>'<tr>'+cells.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></details>':'';
}
// Weekly sets per muscle group: each logged set counts once for the main muscle and half for muscles that assist.
// Planned sets follow this week's schedule with swaps, Express and moved days, so a swap moves the bars too.
const setGroups=['Chest','Biceps','Triceps','Core','Back','Shoulders','Legs'];
const pressWork={Chest:1,Shoulders:.5,Triceps:.5}, pullWork={Back:1,Biceps:.5};
const muscleWork={press:pressWork,incline:pressWork,machinePress:pressWork,smithPress:pressWork,pushUp:pressWork,fly:{Chest:1},pecDeck:{Chest:1},cableFly:{Chest:1},lowFly:{Chest:1},
 row:pullWork,cable:pullWork,pulldown:pullWork,pullUp:pullWork,curl:{Biceps:1},hammer:{Biceps:1},cableCurl:{Biceps:1},inclineCurl:{Biceps:1},pushdown:{Triceps:1},overhead:{Triceps:1},
 lateral:{Shoulders:1},seatedLateral:{Shoulders:1},rearFly:{Shoulders:1,Back:.5},reverseFly:{Shoulders:1,Back:.5},
 squat:{Legs:1},legPress:{Legs:1},splitSquat:{Legs:1},hinge:{Legs:1,Core:.5},gluteBridge:{Legs:1},calf:{Legs:1},
 birdDog:{Core:1},plank:{Core:1},crunch:{Core:1},legRaise:{Core:1},kneeRaise:{Core:1},cableCrunch:{Core:1},pallof:{Core:1},sidePlank:{Core:1}};
function muscleSets(monday=mondayOf(dateFrom(today))){
 const done=Object.fromEntries(setGroups.map(name=>[name,0])), planned={...done};
 for(let i=0;i<7;i++){
  const key=dateKey(offset(monday,i)), plan=sessionPlan(key);
  plan.keys.forEach((lift,n)=>{for(const [group,share] of Object.entries(muscleWork[lift]||{}))planned[group]+=plan.sets[n]*share});
  for(const [lift,sets] of Object.entries(workoutSets[key]||{}))for(const [group,share] of Object.entries(muscleWork[lift]||{}))done[group]+=workingSets(sets).length*share;
 }
 return {done,planned};
}
const defaultMuscleGoals={Chest:12,Biceps:12,Triceps:10,Core:10,Back:12,Shoulders:10,Legs:10};
// A goal saved for Arms before v60 is shared between biceps and triceps.
const ownMuscleGoal=name=>muscleGoals[name]??((name==='Biceps'||name==='Triceps')&&muscleGoals.Arms?Math.max(2,Math.round(muscleGoals.Arms/2)):undefined);
const muscleGoal=name=>ownMuscleGoal(name)??defaultMuscleGoals[name];
const groupToAnatomy={
 Chest:['chest'],
 Back:['lats','upperBack','lowerBack'],
 Shoulders:['frontDelts','sideDelts','rearDelts'],
 Biceps:['biceps','forearms'],
 Triceps:['triceps'],
 Legs:['quads','hamstrings','glutes','calves'],
 Core:['abs','obliques']
};
// Recovery freshness (0..1) per anatomical muscle from days elapsed since last working sets (48-72h full recovery).
function muscleRecovery(){
 const rec=Object.fromEntries(muscleGroups.map(m=>[m,{pct:100,days:null,sets:0}]));
 const todayMs=dateFrom(today).getTime();
 const recentDays=Object.keys(workoutSets).filter(d=>d<=today).sort().reverse();
 for(const m of muscleGroups){
  let fatigue=0, lastDays=null, weekCount=0;
  const weekStart=dateKey(mondayOf(dateFrom(today)));
  for(const d of recentDays){
   const ageDays=Math.max(0,(todayMs-dateFrom(d).getTime())/864e5);
   if(ageDays>6&&d<weekStart)break;
   for(const [lift,sets] of Object.entries(workoutSets[d]||{})){
    const [main,help]=liftMuscles[lift]||[[],[]];
    const share=main.includes(m)?1:help.includes(m)?0.5:0;
    if(!share)continue;
    const n=workingSets(sets).length*share;
    if(!n)continue;
    if(d>=weekStart)weekCount+=n;
    if(lastDays===null)lastDays=Math.round(ageDays);
    if(ageDays<=4){
     const decay=Math.max(0,1-ageDays/3.2);
     fatigue+=n*11*decay;
    }
   }
  }
  rec[m]={pct:Math.max(15,Math.min(100,Math.round(100-fatigue))),days:lastDays,sets:Math.round(weekCount*10)/10};
 }
 return rec;
}
function muscleHeatArray(mode=muscleMapMode){
 const rec=muscleRecovery();
 if(mode==='recovery')return muscleGroups.map(m=>rec[m].pct/100);
 const {done,planned}=muscleSets();
 return muscleGroups.map(m=>{
  const grp=Object.keys(groupToAnatomy).find(g=>groupToAnatomy[g].includes(m));
  const goal=ownMuscleGoal(grp)||planned[grp]||defaultMuscleGoals[grp]||10;
  return Math.min(1,rec[m].sets/Math.max(1,goal*0.65));
 });
}
function muscleGoalsSheet(){
 return '<h2 id="sheet-title">Weekly muscle set goals</h2><p class="secondary">About 10 or more hard sets a week per muscle supports growth. More helps only if you recover from it.</p>'+
  '<form class="goals-form" data-muscle-goals-form>'+setGroups.map(g=>{
   const val=muscleGoal(g);
   return '<label class="goal-row"><span>'+g+'</span><input name="'+g+'" type="number" inputmode="numeric" min="2" max="30" step="1" value="'+val+'"><small>sets/wk</small></label>';
  }).join('')+'<div class="actions"><button type="submit" class="button primary">Save goals</button></div></form>';
}
function muscleCard(){
 const {done,planned}=muscleSets(), rec=muscleRecovery();
 const goalsMap=Object.fromEntries(setGroups.map(g=>[g,ownMuscleGoal(g)??planned[g]??defaultMuscleGoals[g]]));
 const top=Math.max(1,...setGroups.map(name=>Math.max(done[name],planned[name],goalsMap[name]||0)));
 const fmt=value=>numberText(value,value%1?1:0);
 const groupRec=g=>Math.round(mean(groupToAnatomy[g].map(m=>rec[m].pct)));
 const subRows=muscleGroups.map(m=>({id:m,name:muscleNames[m],sets:rec[m].sets,pct:rec[m].pct,days:rec[m].days})).sort((a,b)=>b.sets-a.sets);
 const focused=muscleMapFocus&&setGroups.includes(muscleMapFocus)?muscleMapFocus:null;
 const focusLifts=focused?Object.entries(muscleWork).filter(([,w])=>w[focused]).map(([k])=>lifts[k]?.name).filter(Boolean).slice(0,6):[];
 return '<section class="card muscle-card" aria-labelledby="muscle-title"><div class="card-head"><h2 id="muscle-title">Sets per muscle</h2><div class="head-right"><button type="button" class="card-link" data-open-muscle-goals>Set goals</button><span class="fine">This week</span></div></div>'+
  '<div class="muscle-atlas"><div class="atlas-stage" data-muscle-atlas><canvas class="atlas-canvas" data-atlas-canvas aria-label="Interactive 3D muscle volume and recovery map"></canvas>'+
  '<div class="atlas-controls"><div class="segmented atlas-mode" role="tablist" aria-label="3D muscle view">'+
  '<button type="button" role="tab" data-atlas-mode="volume" aria-selected="'+(muscleMapMode==='volume')+'">Volume</button>'+
  '<button type="button" role="tab" data-atlas-mode="recovery" aria-selected="'+(muscleMapMode==='recovery')+'">Recovery</button></div>'+
  '<div class="atlas-views"><button type="button" class="chip" data-atlas-yaw="18">Front</button><button type="button" class="chip" data-atlas-yaw="198">Back</button><button type="button" class="chip" data-atlas-spin aria-pressed="'+muscleMapSpin+'">360°</button></div></div>'+
  '<p class="atlas-legend fine">'+(muscleMapMode==='recovery'?'<i class="dot-tired"></i>Fatigued <i class="dot-mid"></i>Recovering <i class="dot-fresh"></i>Fresh':'<i class="dot-low"></i>Warming up <i class="dot-high"></i>Peak weekly volume · Drag to rotate 3D')+'</p></div>'+
  '<div class="atlas-side"><ul class="muscle-list" data-muscle-sets>'+
  setGroups.map(name=>{
   const rPct=groupRec(name), target=ownMuscleGoal(name)||planned[name];
   return '<li class="'+(focused===name?'is-focused':'')+'"><button type="button" class="muscle-row-btn" data-atlas-focus="'+name+'"><span class="muscle-name">'+name+(muscleMapMode==='recovery'?' <em class="rec-pill '+(rPct>=80?'rec-fresh':rPct>=55?'rec-mid':'rec-tired')+'">'+rPct+'%</em>':'')+'</span>'+
    '<span class="muscle-bar" aria-hidden="true"><i class="planned" style="width:'+Math.round(Math.max(planned[name],target||0)/top*100)+'%"></i><i class="done" style="width:'+Math.round(done[name]/top*100)+'%"></i></span>'+
    '<span class="muscle-value" data-muscle="'+name+'">'+fmt(done[name])+'<small> of '+fmt(target)+'</small></span></button></li>';
  }).join('')+'</ul>'+
  (focused?'<div class="atlas-detail"><strong>'+focused+' · '+groupRec(focused)+'% recovered</strong><p class="fine">'+fmt(done[focused])+' hard sets logged this week. Lifts: '+focusLifts.join(', ')+'.</p></div>':'')+
  '</div></div>'+
  '<details class="sub-muscles"><summary>Sub-muscle breakdown (16 anatomical regions)</summary><div class="sub-muscle-grid">'+
  subRows.map(r=>'<div class="sub-m"><span>'+r.name+'</span><strong>'+fmt(r.sets)+' <small>sets</small></strong><em class="rec-pill '+(r.pct>=80?'rec-fresh':r.pct>=55?'rec-mid':'rec-tired')+'">'+r.pct+'%</em></div>').join('')+'</div></details>'+
  '<p class="fine">Hard sets logged against this week’s plan. Assisting muscles count half a set. About 10 or more a week per muscle supports growth.</p>'+(neglectedMuscles().length?'<p class="hint" data-neglected>Low over the last month: '+listText(neglectedMuscles().map(item=>item.name.toLowerCase()+' ('+numberText(item.sets,1)+' of '+item.goal+' sets a week)'))+'.</p>':'')+'</section>';
}
let muscleSpinRaf=0;
function unmountMuscleMap(){
 if(muscleSpinRaf){cancelAnimationFrame(muscleSpinRaf);muscleSpinRaf=0}
 if(muscleMapInst){muscleMapInst.dispose();muscleMapInst=null}
}
function mountMuscleMap(root=main){
 unmountMuscleMap();
 const canvas=root.querySelector('[data-atlas-canvas]');
 if(!canvas)return;
 if(typeof window.createMuscleMap3D!=='function'){
  if(typeof window.ensureAthlete3D==='function'){
   window.ensureAthlete3D().then(ready=>{if(ready&&canvas.isConnected)mountMuscleMap(root)});
  }
  return;
 }
 const drawNow=()=>muscleMapInst?.draw(muscleHeatArray(muscleMapMode),muscleMapMode,muscleMapYaw);
 muscleMapInst=window.createMuscleMap3D(canvas,{onReady:drawNow});
 if(!muscleMapInst)return;
 drawNow();
 let drag=null;
 canvas.addEventListener('pointerdown',e=>{muscleMapSpin=false;drag={x:e.clientX,yaw:muscleMapYaw};canvas.setPointerCapture?.(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{
  if(!drag)return;
  muscleMapYaw=(drag.yaw+(e.clientX-drag.x)*0.75)%360;
  drawNow();
 });
 const endDrag=()=>{drag=null};
 canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);
 if(muscleMapSpin&&!reduceMotion()){
  let prev=performance.now();
  const loop=now=>{
   if(!muscleMapSpin||!muscleMapInst||!canvas.isConnected){muscleSpinRaf=0;return}
   muscleMapYaw=(muscleMapYaw+(now-prev)*0.04)%360;prev=now;
   drawNow();
   muscleSpinRaf=requestAnimationFrame(loop);
  };
  muscleSpinRaf=requestAnimationFrame(loop);
 }
}
// Apple iOS 27.3 Longevity 6-Petal Flower + Vitality Score (computed 100% on-device from 28-day records).
function longevityData(){
 const keys=rangeKeys(28,today);
 // 1. Heart (BP + Resting HR)
 const bps=keys.map(k=>checkins[k]).filter(e=>Number.isFinite(e?.systolic));
 const hrs=keys.map(k=>healthLog[k]?.restingHR).filter(Number.isFinite);
 let heart=null, heartNote='Log resting BP or HR to score';
 if(bps.length||hrs.length){
  // Only readings that exist count. A missing one is left out, never filled in with a typical value.
  const avgSys=bps.length?mean(bps.map(e=>e.systolic)):null, avgDia=bps.length?mean(bps.map(e=>e.diastolic)):null, parts=[];
  if(bps.length)parts.push(avgSys<120&&avgDia<80?95:avgSys<130&&avgDia<80?82:avgSys<140&&avgDia<90?65:44);
  if(hrs.length)parts.push(mean(hrs)<=65?94:mean(hrs)<=75?82:mean(hrs)<=85?68:52);
  heart=Math.round(mean(parts));
  heartNote=(bps.length?'Avg '+Math.round(avgSys)+'/'+Math.round(avgDia)+' mmHg':'')+(bps.length&&hrs.length?' · ':'')+(hrs.length?'HR '+Math.round(mean(hrs))+' bpm':'');
 }
 // 2. Sleep
 const slps=keys.map(k=>checkins[k]?.sleep).filter(Number.isFinite);
 const sleep=slps.length?Math.max(20,Math.min(98,Math.round((mean(slps)/7.8)*88+(slps.filter(h=>h>=7).length/slps.length)*12))):null;
 const sleepNote=slps.length?'28-day avg '+hoursText(mean(slps))+' ('+slps.length+' nights)':'Log sleep in check-in';
 // 3. Strength
 const liftDays=keys.filter(k=>Object.values(workoutSets[k]||{}).some(s=>workingSets(s).length>0)||log[k]?.[workoutSlot]==='done').length;
 const liftGoal=Math.max(1,keys.filter(k=>scheduleFor(dateFrom(k))[dayOf(dateFrom(k))].lifts.length).length);
 const strength=liftDays?Math.min(98,Math.round(liftDays/liftGoal*95)):null;
 const strengthNote=liftDays?liftDays+' lifting sessions in 28 days (goal '+liftGoal+')':'Log gym sessions to score';
 // 4. Movement
 const wkMin=weekMinutes(mondayOf(dateFrom(today)));
 const stepArr=keys.map(k=>healthLog[k]?.steps).filter(Number.isFinite);
 const move=wkMin||stepArr.length?Math.min(98,Math.round(Math.max(wkMin/150,stepArr.length?mean(stepArr)/9000:0)*92)):null;
 const moveNote=stepArr.length?'Avg '+Math.round(mean(stepArr)).toLocaleString()+' steps · '+wkMin+' min this wk':wkMin?wkMin+' of 150 active min this week':'Log walks or paste Watch steps';
 // 5. Metabolic
 const wPts=readings('weight',28), trend=weightTrend();
 let metab=null, metabNote='Log 2+ morning weigh-ins';
 if(wPts.length>=2){
  const ch=trend?.change??0;
  metab=bodyGoal==='build'||bodyGoal==='gain'?(ch/trend.now*100>=goalPlans[bodyGoal].band[0]&&ch/trend.now*100<=goalPlans[bodyGoal].band[1]?92:Math.abs(ch)<=0.9?76:58):bodyGoal==='lean'?(ch<=-0.2&&ch>=-0.9?92:ch<=0?76:58):(Math.abs(ch)<=0.4?92:Math.abs(ch)<=0.9?78:62);
  metabNote=wPts.length+' weigh-ins · '+(Math.abs(ch)<0.25?'steady weight':(ch<0?'↓ ':'↑ ')+Math.abs(unitOf(ch)).toFixed(1)+' '+loadUnit+'/wk');
 }
 // 6. Nutrition
 let mDone=0, mPlan=0;
 for(const k of keys){
  const e=log[k];if(!e)continue;
  const slots=e.scheduleVersion?plannedSlots:[0,1,2,3];
  mPlan+=slots.length;mDone+=slots.filter(s=>e[s]==='done').length;
 }
 const nutrition=mPlan?Math.min(98,Math.round(mDone/mPlan*96)):null;
 const nutrNote=mPlan?Math.round(mDone/mPlan*100)+'% planned meals completed ('+mDone+'/'+mPlan+')':'Check off meals on Today';
 const pillars=[
  {key:'heart',name:'Heart',color:'#ff375f',score:heart,note:heartNote},
  {key:'sleep',name:'Sleep',color:'#6e6cf7',score:sleep,note:sleepNote},
  {key:'strength',name:'Strength',color:'#a5a8ff',score:strength,note:strengthNote},
  {key:'move',name:'Movement',color:'#32d3ff',score:move,note:moveNote},
  {key:'metab',name:'Metabolic',color:'#bf5af2',score:metab,note:metabNote},
  {key:'nutr',name:'Nutrition',color:'#30d158',score:nutrition,note:nutrNote}
 ];
 const scored=pillars.filter(p=>p.score!==null);
 const overall=scored.length?Math.round(mean(scored.map(p=>p.score))):null;
 const tier=overall===null?'Ready to measure':overall>=82?'Thriving':overall>=65?'Building':'Needs focus';
 const top=scored.slice().sort((a,b)=>b.score-a.score)[0];
 const low=scored.slice().sort((a,b)=>a.score-b.score)[0];
 const summary=!scored.length?'Log a week of meals, workouts, and check-ins to blossom your 6 longevity pillars.'
  :top&&low&&top.key!==low.key?'Strongest driver: '+top.name+' ('+top.score+'). Biggest opportunity: '+low.name+' ('+low.score+').'
  :'Your '+top.name.toLowerCase()+' pillar is tracking at '+top.score+'/100.';
 return {pillars,overall,tier,summary};
}
function longevityCard(){
 const lon=longevityData();
 const petals=lon.pillars.map((p,i)=>{
  const deg=i*60-90, scale=p.score!==null?(0.42+p.score/100*0.58):0.35, op=p.score!==null?(0.35+p.score/100*0.65):0.18;
  return '<g transform="rotate('+deg+' 80 80)">'+
   '<ellipse cx="80" cy="44" rx="14" ry="30" fill="'+p.color+'" fill-opacity="0.12" stroke="'+p.color+'" stroke-opacity="0.24" stroke-width="1"/>'+
   '<ellipse cx="80" cy="'+(80-36*scale).toFixed(1)+'" rx="'+(13*scale).toFixed(1)+'" ry="'+(28*scale).toFixed(1)+'" fill="'+p.color+'" fill-opacity="'+op.toFixed(2)+'"/></g>';
 }).join('');
 const chips=lon.pillars.map(p=>'<button type="button" class="lon-chip" data-longevity-pillar="'+escapeHtml(p.name+' · '+(p.score!==null?p.score+'/100':'—')+' — '+p.note)+'" style="--pc:'+p.color+'"><i></i><span>'+p.name+'</span><strong>'+(p.score!==null?p.score:'—')+'</strong></button>').join('');
 return '<section class="card ah-card ah-longevity" aria-labelledby="longevity-title">'+
  '<div class="ah-top"><div class="ah-top-left"><span class="ah-cat-link" id="longevity-title">Longevity · 28-Day Vitality</span>'+
  '<strong class="ah-hero-val">'+(lon.overall!==null?lon.overall+' <small>/ 100 · '+lon.tier+'</small>':lon.tier)+'</strong>'+
  '<p class="fine lon-tip" data-lon-tip>'+lon.summary+'</p></div>'+
  '<svg class="lon-flower" width="104" height="104" viewBox="0 0 160 160" aria-hidden="true">'+petals+
  '<circle cx="80" cy="80" r="18" fill="var(--card)" stroke="rgba(255,255,255,.15)" stroke-width="1"/>'+
  '<text x="80" y="85" text-anchor="middle" class="lon-num">'+(lon.overall!==null?lon.overall:'—')+'</text></svg></div>'+
  '<div class="ah-mid lon-grid">'+chips+'</div></section>';
}
function progressOptionsSheet(){
 return '<h2 id="sheet-title">Progress options</h2>'+
  '<div class="inline-select" style="margin-top:10px"><label for="progress-days">Time range</label><select id="progress-days"><option value="28" '+(progressDays===28?'selected':'')+'>4 weeks</option><option value="84" '+(progressDays===84?'selected':'')+'>12 weeks</option></select></div>'+
  '<div class="sheet-actions"><button type="button" class="button" data-open-recap>Monthly recap</button>'+
  '<button type="button" class="button" data-open-photos>Progress photos</button>'+
  '<button type="button" class="button" data-sheet-checkin="waist">Log measurements</button></div>';
}
function progressDetailSheet(section){
 if(section==='goal')return '<h2 id="sheet-title">Goal</h2>'+goalPage();
 const end=dateKey(offset(dateFrom(today),1)), start=dateKey(offset(dateFrom(today),1-progressDays));
 if(section==='longevity')return '<h2 id="sheet-title">28-Day Longevity</h2>'+longevityCard();
 if(section==='body'){
  const label=measurements[bodyMetric];
  return '<h2 id="sheet-title">Weight &amp; body</h2>'+trends()+
   '<section class="card" aria-labelledby="measurement-title"><div class="card-head"><h3 id="measurement-title">Body measurements</h3><div class="head-right">'+trendPill(readings(bodyMetric,progressDays),'cm')+'<button type="button" class="card-link" data-sheet-checkin="chest">Log measurements</button></div></div>'+
   (Object.keys(measurements).some(key=>readings(key,progressDays).length)
    ?'<div class="measure-grid">'+Object.entries(measurements).map(([key,name])=>measurementTile(key,name)).join('')+'</div>'+lineChart(label,'cm',[{name:label,cls:'a',points:readings(bodyMetric,progressDays)}],[],1,'',progressDays)
    :'<p class="secondary">No waist, chest or arm measurements in the last '+progressDays/7+' weeks.</p>')+'</section>';
 }
 if(section==='bp')return '<h2 id="sheet-title">Blood pressure</h2><section class="card">'+bpChart(progressDays)+'<div class="actions" style="margin-top:10px"><button type="button" class="button" data-sheet-checkin="systolic">Log blood pressure</button></div></section>';
 if(section==='muscle')return '<h2 id="sheet-title">3D Muscle atlas</h2>'+muscleCard();
 if(section==='streak')return '<h2 id="sheet-title">Consistency &amp; milestones</h2>'+heatmap()+milestonesCard();
 if(section==='target')return '<h2 id="sheet-title">Calorie target</h2>'+targetSummary();
 // Default: lifts
 const assisted=progressLift==='pullUp';
 const sessions=sessionsBefore(progressLift,end,assisted?'machine':undefined).filter(date=>date>=start).map(date=>liftSummary(progressLift,date));
 const useE1=liftMetric==='e1rm'&&!assisted;
 const points=sessions.filter(session=>session.best.kg>0).map(({date,best})=>[date,Math.round(toUnit(useE1?e1rmOf(best):best.kg)*10)/10]).reverse();
 const bestE1=sessions.reduce((top,s)=>{const e=e1rmOf(s.best);return e&&(!top||e>top)?e:top},null);
 const bw=bodyWeight(), relBw=bestE1&&bw&&!assisted?numberText(bestE1/bw,2)+'× BW':'';
 const formatSet=({reps,kg})=>assisted?reps+' reps · '+(kg>0?numberText(toUnit(kg),1)+' '+loadUnit+' assistance':'no assistance'):kg>0?numberText(toUnit(kg),1)+' '+loadUnit+' × '+reps:reps+' reps';
 const history=sessions.length?chartTable(['Date','Sets','Reps','Best set',loadUnit+' × reps'],sessions.map(({date,sets,reps,best,volume})=>[
  shortDate.format(dateFrom(date)),String(sets),String(reps),formatSet(best),best.kg>0&&!assisted?numberText(unitOf(volume),1):'—'
 ]),'Show session details'):'<p class="fine">Log sets in the gym to see your lift history.</p>';
 return '<h2 id="sheet-title">Strength &amp; lifts</h2><section class="card" aria-labelledby="lift-history-title"><div class="card-head"><h3 id="lift-history-title">Lift history</h3><div class="head-right">'+(relBw?'<span class="trend-pill">'+relBw+'</span>':'')+trendPill(points,loadUnit)+'</div></div>'+
  '<div class="progress-filters"><label for="progress-lift">Exercise</label><select id="progress-lift">'+Object.entries(lifts).map(([key,lift])=>'<option value="'+key+'" '+(key===progressLift?'selected':'')+'>'+lift.name+'</option>').join('')+'</select>'+
  (!assisted?'<div class="segmented lift-metric-seg" role="tablist" aria-label="Strength metric"><button type="button" role="tab" data-lift-metric="load" aria-selected="'+(!useE1)+'">Top load</button><button type="button" role="tab" data-lift-metric="e1rm" aria-selected="'+useE1+'">Est. 1RM</button></div>':'')+'</div>'+
  (points.length?(assisted?'<p class="fine">Lower assistance means a stronger pull-up.</p>'+lineChart('Least assistance',loadUnit,[{name:'Assistance',cls:'a',points}],[],1,'',progressDays):lineChart(useE1?'Estimated 1RM':'Top logged load',loadUnit,[{name:useE1?'Est. 1RM':'Load',cls:'a',points}],[],1,'',progressDays)):'')+
  history+liftBests()+'</section>';
}
// Progress pages. Calendar sits in the same rail, so the tab has one way to move around instead of two.
const progressViews={goal:['Goal','target','activity'],longevity:['Longevity','heart','sleep'],body:['Weight','scale','body'],bp:['Blood pressure','heart','heart'],lifts:['Strength','gym','activity'],muscle:['Muscles','stack','sleep'],streak:['Streak','streak','nutrition'],target:['Calories','flame','calories']};
let progressView='goal';
function progressRail(){
 const onCalendar=route()==='tracker', weight=latest('weight'), bp=latest('systolic'), sets=muscleSets(), goal=calorieTarget(), lon=longevityData();
 const sum=list=>Math.round(Object.values(list).reduce((a,b)=>a+b,0));
 const value={goal:goalPlans[bodyGoal].short,longevity:lon.overall!==null?lon.overall+' of 100':'Log',body:weight?kgText(weight.entry.weight):'Log',bp:bp?bp.entry.systolic+'/'+bp.entry.diastolic:'Log',lifts:lifts[progressLift].name.split(' ').slice(-2).join(' '),muscle:sum(sets.done)+' of '+sum(sets.planned)+' sets',streak:streak()+(streak()===1?' day':' days'),target:goal?goal.target.toLocaleString()+' kcal':'Set up'};
 return '<div class="ah-pill-rail" role="group" aria-label="Progress pages">'+
  '<button type="button" class="ah-pill" data-progress-view="calendar" aria-pressed="'+onCalendar+'"><span class="ah-pill-icon" aria-hidden="true">'+svg('tracker')+'</span><span><small>Calendar</small><strong>'+shortDate.format(dateFrom(onCalendar?selectedDate:today))+'</strong></span></button>'+
  Object.entries(progressViews).map(([key,[label,icon,tone]])=>'<button type="button" class="ah-pill" data-progress-view="'+key+'" aria-pressed="'+(!onCalendar&&progressView===key)+'"><span class="ah-pill-icon tone-'+tone+'" aria-hidden="true">'+svg(icon)+'</span><span><small>'+label+'</small><strong>'+value[key]+'</strong></span></button>').join('')+'</div>';
}
function showProgressView(view){
 if(view==='calendar'){if(route()!=='tracker')location.hash='tracker';return}
 if(!Object.hasOwn(progressViews,view))return;
 const order=Object.keys(progressViews), from=order.indexOf(progressView), to=order.indexOf(view);
 progressView=view;
 closeSheet(true);
 if(route()!=='progress'){tabScroll.delete('progress');location.hash='progress';return}
 render(false,'[data-progress-view="'+view+'"]');
 window.scrollTo?.(0,0);
 if(from!==to&&!reduceMotion())main.setAttribute?.('data-transition',to>from?'slide-next':'slide-prev');
}
function lonFlower(lon){
 return '<svg class="lon-flower" viewBox="6 6 148 148" aria-hidden="true">'+lon.pillars.map((p,i)=>{
  const scale=p.score!==null?.42+p.score/100*.58:.35, strength=p.score!==null?.35+p.score/100*.65:.18;
  return '<g transform="rotate('+(i*60-90)+' 80 80)"><ellipse cx="80" cy="44" rx="14" ry="30" fill="'+p.color+'" fill-opacity="0.12" stroke="'+p.color+'" stroke-opacity="0.3" stroke-width="1"/><ellipse cx="80" cy="'+(80-36*scale).toFixed(1)+'" rx="'+(13*scale).toFixed(1)+'" ry="'+(28*scale).toFixed(1)+'" fill="'+p.color+'" fill-opacity="'+strength.toFixed(2)+'"/></g>';
 }).join('')+'<circle class="lon-core" cx="80" cy="80" r="17"/><text x="80" y="86.5" text-anchor="middle" class="lon-num">'+(lon.overall!==null?lon.overall:'—')+'</text></svg>';
}
const figureArt=(key,caption='')=>'<div class="hp-figure"><img src="assets/figures/'+key+'.webp" width="960" height="480" alt="" decoding="async">'+(caption?'<span class="hp-cap">'+caption+'</span>':'')+'</div>';
// The name is the words on the graphic followed by what a tap does, so Voice Control can match what it shows.
const tapArt=(attrs,label,art)=>'<button type="button" class="hp-tap" '+attrs+'>'+art+'<span class="visually-hidden">'+label+'</span></button>';
function progressPage(view){
 if(view==='goal')return goalPage();
 // The detail under each graphic is the same content the sheets used to hold.
 const detail=progressDetailSheet(view).replace(/^<h2 id="sheet-title">.*?<\/h2>/,''), page=options=>heroPage('p-'+view,{level:2,body:detail,...options});
 if(view==='longevity'){
  const lon=longevityData(), titles={'Thriving':'You’re Thriving','Building':'You’re Building Well','Needs focus':'One or Two Areas Need Focus'};
  const go={heart:'bp',strength:'lifts',metab:'body',nutr:'streak'};
  return page({art:lonFlower(lon)+(lon.overall!==null?'<span class="visually-hidden">Longevity score '+lon.overall+' out of 100</span>':''),title:titles[lon.tier]||'Ready to Measure',lead:lon.summary,
   body:'<h3 class="hp-sub">Last 28 days</h3><div class="ui-list">'+lon.pillars.map(p=>{
    const inside='<span class="lon-dot" style="background:'+p.color+'" aria-hidden="true"></span><span class="ui-row-body"><span class="ui-row-title">'+p.name+'</span><span class="ui-row-sub">'+p.note+'</span></span><span class="ui-row-val">'+(p.score!==null?p.score:'—')+'</span>';
    return go[p.key]?'<button type="button" class="ui-row" data-progress-view="'+go[p.key]+'">'+inside+chevRight+'</button>':'<button type="button" class="ui-row" data-today-view="'+(p.key==='sleep'?'sleep':'fitness')+'">'+inside+chevRight+'</button>';
   }).join('')+'</div><p class="fine">A simple score from your own logs, not a medical measure.</p>'});
 }
 if(view==='body'){
  const last=latest('weight'), change=weightTrend()?.change, steady=!Number.isFinite(change)||Math.abs(change)<.25;
  return page({art:tapArt('data-sheet-checkin="weight"','Log weight','<div class="hp-number"><strong>'+(last?numberText(unitOf(last.entry.weight),1):'—')+'</strong><small>'+loadUnit+'</small></div>'),
   title:!last?'No Weigh-Ins Yet':!Number.isFinite(change)?'Weight Logged':steady?'Your Weight Is Steady':change<0?'Your Weight Is Coming Down':'Your Weight Is Going Up',
   lead:!last?'Log your weight in the daily check-in to see your trend.':Number.isFinite(change)?steady?'Your 7-day average is within '+numberText(unitOf(.25),1)+' '+loadUnit+' of last week.':'Your 7-day average is '+Math.abs(unitOf(change)).toFixed(1)+' '+loadUnit+(change<0?' lower':' higher')+' than last week.':'A few more weigh-ins will show your trend.'});
 }
 if(view==='bp'){
  const last=latest('systolic'), gate=last&&trainingGate(last.date), days=progressDays;
  return page({art:tapArt('data-sheet-checkin="systolic"','Log blood pressure','<div class="hp-pulse">'+appleHeartGraphic(220)+'<span><strong>'+(last?last.entry.systolic+'/'+last.entry.diastolic:'—')+'</strong><small>'+(last?'mm Hg':'')+'</small></span></div>'),
   title:last?bpHeadline(last.entry.systolic,last.entry.diastolic,days):'No Readings Yet',
   lead:!last?'Log a resting reading to start your chart.':gate&&gate.level!=='ok'?gate.text:'Latest reading '+shortDate.format(dateFrom(last.date))+': '+bpCategory(last.entry.systolic,last.entry.diastolic)[1].toLowerCase()+'. Lifting stops above 160/100.'});
 }
 if(view==='lifts'){
  const assisted=progressLift==='pullUp', end=dateKey(offset(dateFrom(today),1)), start=dateKey(offset(dateFrom(today),1-progressDays));
  const sessions=sessionsBefore(progressLift,end).filter(date=>date>=start), best=sessions.length?liftSummary(progressLift,sessions[0]).best:null;
  return page({art:tapArt('data-lift-history="'+progressLift+'" data-workout-date="'+today+'"','Open history for '+lifts[progressLift].name,figureArt(progressLift)),title:lifts[progressLift].name,
   lead:best?'Last session: '+(best.kg>0?numberText(toUnit(best.kg),1)+' '+loadUnit+(assisted?' assistance':'')+' × '+best.reps:best.reps+' reps')+'. '+sessions.length+(sessions.length===1?' session':' sessions')+' in '+progressDays/7+' weeks.':'Log a set in Gym to start this lift’s history.'});
 }
 if(view==='muscle'){
  const {done,planned}=muscleSets(), total=list=>Object.values(list).reduce((a,b)=>a+b,0), have=Math.round(total(done)), goal=Math.round(total(planned));
  const low=setGroups.filter(name=>planned[name]>0).sort((a,b)=>done[a]/planned[a]-done[b]/planned[b])[0];
  return page({art:ringArt(goal?have/goal:0,have,'of '+goal+' sets','workout'),title:goal&&have>=goal?'Every Set Is Done':have?'Your Week Is Under Way':'A Fresh Week',
   lead:goal&&have>=goal?'You’ve reached this week’s planned sets.':low?low+' has the most left to do this week.':'No sets are planned this week.'});
 }
 if(view==='streak'){
  const count=streak(), next=[3,7,14,30,60,100,180,365].find(n=>n>count)||count+30;
  return page({art:ringArt(count/next,count,count===1?'day':'days','workout'),title:count?count+(count===1?' Day':' Days')+' in a Row':'Start a New Streak',lead:count?next-count+(next-count===1?' more day':' more days')+' of planned meals to reach '+next+'.':'Tick off all of today’s planned meals to begin.'});
 }
 const goal=calorieTarget(), eaten=ringData()[0];
 return page({art:ringArt(eaten.goal?eaten.value/eaten.goal:0,eaten.value.toLocaleString(),'of '+eaten.goal.toLocaleString()+' kcal','calories'),title:eaten.value>eaten.goal?'Over Today’s Target':(eaten.goal-eaten.value).toLocaleString()+' kcal Left Today',lead:goal?'Your average target is '+goal.target.toLocaleString()+' kcal. Lifting days are a little higher.':'Log your weight and intake to get a personal target. Until then this uses your planned meals.'});
}
function progress(){
 return head('Progress','',moreButton('data-progress-options','Progress options'))+progressRail()+progressPage(progressView);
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
  row.className='tip-row';key.className='key key-'+(data.keys?.[j]??(plot.classList.contains('chart-bars')?'move':['a','b'][j]));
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
function menuList(){
 const profileText=[profile.weight&&profile.weight+' kg',profile.height&&profile.height+' cm'].filter(Boolean).join(' · ');
 const items=[['supplements','Supplements','Creatine and nutrients to review'],['ask','Ask Claude','Share progress or request a change'],['settings','Settings',profileText||'Profile, goal, equipment and backups']];
 return '<nav class="list" aria-label="More">'+items.map(([key,title,caption])=>'<a class="list-row" href="#'+key+'"><span class="list-icon">'+svg(key)+'</span><span class="list-text"><strong>'+title+'</strong><small>'+caption+'</small></span></a>').join('')+'</nav>';
}
function more(){return head('More')+menuList()}
const sheet=document.querySelector('#sheet');
let sheetOpener=null, sheetFocusTarget=null;
function sheetHtmlFor(meta){
 if(!meta)return null;
 const {type,arg,date,w,d}=meta;
 if(type==='today')return todaySheet(arg);
 if(type==='log')return logSheet();
 if(type==='settings')return settingsSheet(arg);
 if(type==='progressOptions')return progressOptionsSheet();
 if(type==='trackerDay')return trackerDaySheet(arg);
 if(type==='gymOptions')return gymOptionsSheet(arg);
 if(type==='liftDetail')return liftDetailSheet(arg,date);
 if(type==='planOptions')return planOptionsSheet();
 if(type==='planNutrition')return planNutritionSheet();
 if(type==='prepRange')return prepRangeSheet();
 if(type==='menuDay')return menuDaySheet(w,d);
 return null;
}
const formDrafts=new Map();
function draftKeyFor(form){
 if(!form)return null;
 if(form.dataset?.checkin)return 'checkin:'+form.dataset.checkin;
 // Weights in these forms are in the chosen unit, so a kg draft must never be restored into a lb form.
 if(['profile-form','equipment-form'].includes(form.id))return form.id+':'+loadUnit;
 if(form.id==='label-form')return form.id;
 return null;
}
// Keep only the fields the person changed. A full copy would put old values back over anything logged meanwhile.
function saveFormDraft(form){
 const key=draftKeyFor(form);
 if(!key||typeof form.querySelectorAll!=='function')return;
 const vals={};
 for(const el of form.querySelectorAll('input[name],select[name],textarea[name]'))if(el.value!==(el.defaultValue??el.value))vals[el.name]=el.value;
 if(Object.keys(vals).length)formDrafts.set(key,vals);else formDrafts.delete(key);
}
function restoreFormDrafts(root){
 if(!root||typeof root.querySelectorAll!=='function')return;
 for(const form of root.querySelectorAll('form')){
  const key=draftKeyFor(form);
  if(!key||!formDrafts.has(key))continue;
  const vals=formDrafts.get(key);
  for(const [name,val] of Object.entries(vals)){
   const input=form.querySelector('[name="'+name+'"]');
   if(input&&input.value!==val)input.value=val;
  }
 }
}
function clearFormDraft(form){
 const key=draftKeyFor(form);
 if(!key)return;
 formDrafts.delete(key);
 // What was just saved is the new starting point for spotting later edits.
 for(const el of form.querySelectorAll?.('input[name],textarea[name]')||[])el.defaultValue=el.value;
}
function cancelDialogClose(dlg){
 if(!dlg)return;
 dlg._closeAbort?.abort?.();
 dlg._closeAbort=null;
 if(dlg._closeTimer){clearTimeout(dlg._closeTimer);dlg._closeTimer=0}
 dlg.classList?.remove?.('is-closing');
 dlg.style?.removeProperty?.('--sheet-drag-dim');
 if(dlg.style){dlg.style.transform='';dlg.style.transition=''}
}
function animateClose(dlg,immediate=false){
 if(!dlg||!dlg.open)return;
 cancelDialogClose(dlg);
 const keepToast=()=>{const t=document.querySelector('#toast');if(t&&t.parentElement===dlg&&document.body)document.body.append(t)};
 if(immediate||reduceMotion()||typeof dlg.addEventListener!=='function'||typeof window.getComputedStyle!=='function'){
  keepToast();
  dlg.close();
  return;
 }
 dlg.classList?.add?.('is-closing');
 let done=false;
 const finish=()=>{
  if(done)return;done=true;
  dlg._closeAbort?.abort?.();dlg._closeAbort=null;
  if(dlg._closeTimer){clearTimeout(dlg._closeTimer);dlg._closeTimer=0}
  dlg.classList?.remove?.('is-closing');
  if(dlg.style){dlg.style.transform='';dlg.style.transition='';dlg.style.removeProperty?.('--sheet-drag-dim')}
  keepToast();
  if(dlg.open)dlg.close();
 };
 if(typeof AbortController==='function'){
  const ac=dlg._closeAbort=new AbortController();
  dlg.addEventListener('animationend',e=>{if(e.target===dlg){ac.abort();finish()}},{signal:ac.signal});
 }else{
  dlg.addEventListener('animationend',e=>{if(e.target===dlg)finish()},{once:true});
 }
 dlg._closeTimer=setTimeout(finish,240);
}
function closeRecipe(immediate=false){animateClose(dialog,immediate)}
function refreshOpenSheet(focus){
 if(!sheet.open||sheet.classList?.contains?.('is-closing')||!activeSheet)return false;
 const html=sheetHtmlFor(activeSheet);
 if(html===null)return false;
 for(const fold of sheet.querySelectorAll('details[id]'))opened.set(fold.id,fold.open);
 document.querySelector('#sheet-content').innerHTML=html;
 restoreFormDrafts(sheet);
 for(const plot of sheet.querySelectorAll('.chart-plot'))bindChart(plot);
 bindFigures(sheet);
 if(sheet.querySelector('[data-atlas-canvas]'))mountMuscleMap(sheet);
 if(focus)sheet.querySelector(focus)?.focus({preventScroll:true});
 return true;
}
function openSheet(html,opener,meta=null){
 cancelDialogClose(sheet);
 const swapping=Boolean(sheet.open);
 if(!swapping)sheetOpener=opener;
 activeSheet=meta;
 const box=document.querySelector('#sheet-content');
 box.innerHTML=html;
 restoreFormDrafts(sheet);
 if(swapping&&!reduceMotion()&&box.classList){
  box.classList.remove('sheet-swap');
  void box.offsetWidth;
  box.classList.add('sheet-swap');
 }
 sheet.scrollTop=0;
 sheet.classList?.remove?.('is-scrolled');
 sheet.setAttribute('aria-labelledby','sheet-title');
 if(!sheet.open)sheet.showModal();
 document.body?.classList?.add('sheet-open');
 dockRestTimer();
 for(const plot of sheet.querySelectorAll('.chart-plot'))bindChart(plot);
 bindFigures(sheet);
 if(sheet.querySelector('[data-atlas-canvas]'))mountMuscleMap(sheet);
 (sheet.querySelector('[aria-pressed="true"]')||sheet.querySelector('a,button,input,select'))?.focus();
}
function dockRestTimer(){
 const bar=document.querySelector('#rest-timer');
 if(!bar||!document.body)return;
 if(sheet.open&&!bar.hidden&&bar.parentElement!==sheet)sheet.append(bar);
 else if(!sheet.open&&bar.parentElement===sheet)document.body.append(bar);
}
function closeSheet(immediate=false){
 activeSheet=null;
 if(sheet.open){
  animateClose(sheet,immediate);
  if(immediate){document.body?.classList?.remove('sheet-open');dockRestTimer()}
 }else{
  document.body?.classList?.remove('sheet-open');
  dockRestTimer();
 }
}
const menuSheet=()=>'<div class="sheet-profile"><span class="avatar-large" aria-hidden="true">'+svg('person')+'</span><div><h2 id="sheet-title">My profile</h2><p class="secondary">'+(document.querySelector('#profile-summary')?.textContent||'On this device')+'</p></div></div>'+menuList();
// Ask Claude: plain-text summaries for the person's own Claude app. Built on demand; shared only when they tap.
const claudeLinks={chat:'https://claude.ai/new',code:'https://claude.ai/code'};
const escapeHtml=text=>String(text).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const shareRanges=[7,14,28];
function rangeKeys(count,end=today){
 const last=dateFrom(end);
 return Array.from({length:count},(_,i)=>dateKey(offset(last,i-count+1)));
}
const setsText=(key,sets)=>sets.map(({reps,kg})=>key==='pullUp'?reps+' reps with '+loadText(key,kg):reps+(kg===null?' reps':' × '+loadShown(kg))).join(', ');
const cmText=value=>(Math.round(value*10)/10)+' cm';
function claudeSummary(count){
 const keys=rangeKeys(count), date=dateFrom(today), week12=programWeek(date), when=key=>shortDate.format(dateFrom(key));
 const lines=['Pulse & Plates summary, '+when(keys[0])+' to '+when(today)+' ('+count+' days)','',
  'Please review these records against my meal and training plan and suggest what to adjust. Keep these personal details out of the public app repository.',''];
 const plan=['meal week '+(weekOf(date)+1)+' of 4 ('+currentMenus()[weekOf(date)].name+')',week12>=1?'program week '+week12:null,'goal: '+goals[bodyGoal].toLowerCase(),'daily add-on: '+addOnLabels[addOn].toLowerCase(),
  profile.weight&&'profile weight '+(inLb()?numberText(unitOf(profile.weight),1)+' lb':profile.weight+' kg'),profile.height&&'height '+profile.height+' cm'].filter(Boolean);
 lines.push('Plan: '+plan.join(', ')+'.','','Body');
 const weights=readings('weight',count), trend=weightTrend();
 if(weights.length){
  const [lastKey,lastValue]=weights[weights.length-1], [firstKey,firstValue]=weights[0];
  let text='- Weight: '+weights.length+' weigh-in'+(weights.length===1?'':'s')+', latest '+kgText(lastValue)+' on '+when(lastKey);
  if(weights.length>1)text+=', first '+kgText(firstValue)+' on '+when(firstKey);
  if(trend?.change!=null)text+='. 7-day average '+kgText(trend.now)+', '+(Math.abs(trend.change)<0.25?'about the same as':Math.abs(unitOf(trend.change)).toFixed(1)+' '+loadUnit+' '+(trend.change<0?'lower':'higher')+' than')+' the week before';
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
 const extraDays=keys.filter(key=>extraLog[key]?.length);
 lines.push('','Extras (outside the plan)');
 if(extraDays.length)for(const key of extraDays){const [k,p]=extraSums(key);lines.push('- '+when(key)+': '+extraLog[key].map(item=>extraName(item)+((item.n??1)===1?'':' × '+item.n)).join(', ')+' ('+kcalText(k)+', '+gramsText(p)+').')}
 else lines.push('- None logged.');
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
 const sleeps=readings('sleep',count), stepVals=keys.map(k=>healthLog[k]?.steps).filter(Number.isFinite);
 const rhrVals=keys.map(k=>healthLog[k]?.restingHR).filter(Number.isFinite), hrvVals=keys.map(k=>healthLog[k]?.hrv).filter(Number.isFinite);
 const waterVals=keys.map(k=>waterLog[k]?.ml).filter(v=>Number.isFinite(v)&&v>0);
 const ready=readiness(today), activeSupps=Object.keys(supps).filter(k=>supps[k]&&supplementChecks[k]).map(k=>supplementChecks[k]);
 const recovery=[];
 if(sleeps.length)recovery.push('- Sleep: '+sleeps.length+' night'+(sleeps.length===1?'':'s')+', average '+hoursText(mean(sleeps.map(([,v])=>v)))+'.');
 if(stepVals.length)recovery.push('- Steps: average '+Math.round(mean(stepVals)).toLocaleString()+' over '+stepVals.length+' day'+(stepVals.length===1?'':'s')+'.');
 if(rhrVals.length||hrvVals.length)recovery.push('- Heart: '+[rhrVals.length&&'resting HR avg '+Math.round(mean(rhrVals))+' bpm',hrvVals.length&&'HRV avg '+Math.round(mean(hrvVals))+' ms'].filter(Boolean).join(', ')+'.');
 if(ready)recovery.push('- Today’s readiness: '+readinessLevels[ready.level]+' ('+ready.reasons.join(', ')+').');
 if(waterVals.length)recovery.push('- Water: average '+(Math.round(mean(waterVals)/100)/10).toLocaleString()+' L over '+waterVals.length+' day'+(waterVals.length===1?'':'s')+' (goal '+(waterGoalMl/1000).toLocaleString()+' L).');
 if(activeSupps.length)recovery.push('- Supplements: '+activeSupps.join(', ')+'.');
 const feelVals=keys.map(k=>sessionFeel[k]).filter(Boolean);
 if(feelVals.length){
  const stars=feelVals.map(f=>f.stars).filter(Number.isFinite), strains=feelVals.map(f=>f.strain).filter(Number.isFinite);
  recovery.push('- Session feel: '+[stars.length&&'avg '+numberText(mean(stars),1)+'/5 stars',strains.length&&'avg strain '+numberText(mean(strains),1)+'/5'].filter(Boolean).join(', ')+'.');
 }
 const offDays=keys.filter(k=>daysOff[k]);
 if(offDays.length)recovery.push('- Day-off streak passes: '+offDays.map(k=>when(k)+' ('+dayOffLabels[daysOff[k]]+')').join(', ')+'.');
 if(recovery.length)lines.push('','Recovery & habits',...recovery);
 return lines.join('\n');
}
const changeText=request=>'Please update the Pulse & Plates app in my pulse-and-plates GitHub repository.\n\nChange: '+request+
 '\n\nRun the checks in qa/, bump the offline cache version if an app file changes, and keep personal health details out of the public repository.';
function ask(){
 return head('Ask Claude')+'<p class="secondary page-lead">Private on-device summary. Nothing leaves until you tap Share or Copy.</p>'+
 '<div class="panels"><section class="panel" aria-labelledby="ask-progress-title"><h2 id="ask-progress-title">Talk about your progress</h2>'+
 '<div class="share-range"><label for="share-days">Summary covers</label><select id="share-days">'+shareRanges.map(n=>'<option value="'+n+'"'+(n===shareDays?' selected':'')+'>Last '+n+' days</option>').join('')+'</select></div>'+
 '<div class="actions"><button class="button primary" type="button" data-share-summary>Share with Claude</button><button class="button" type="button" data-copy-summary>Copy summary</button>'+
 '<a class="button" href="'+claudeLinks.chat+'" target="_blank" rel="noopener">Open Claude</a></div><p id="summary-status" class="fine" role="status"></p>'+
 '<details class="share-preview"><summary>Preview summary</summary><pre id="summary-text" tabindex="0">'+escapeHtml(claudeSummary(shareDays))+'</pre></details></section>'+
 '<section class="panel" aria-labelledby="ask-change-title"><h2 id="ask-change-title">Change the app</h2>'+
 '<form id="change-form" class="change-form"><label for="change-text">What should change?</label><textarea id="change-text" name="change" rows="3" maxlength="2000" placeholder="For example: remind me to log blood pressure on gym days">'+escapeHtml(changeRequest)+'</textarea>'+
 '<div class="actions"><button class="button primary" type="submit">Share request</button><button class="button" type="button" data-copy-request>Copy request</button>'+
 '<a class="button" href="'+claudeLinks.code+'" target="_blank" rel="noopener">Open Claude Code</a></div><p id="change-status" class="fine" role="status"></p></form></section></div>';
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
const appVersion='61';
function storageBytes(){
 try{
  const data=backupData().data;
  return Object.entries(data).reduce((sum,[k,v])=>sum+k.length+String(v).length,0);
 }catch{return 0}
}
// Monochrome Apple-style milestone badges + 4-card Monthly Recap + 1080x1350 OLED PNG share card.
function milestoneStats(){
 const days=Object.keys(workoutSets).filter(d=>Object.values(workoutSets[d]||{}).some(s=>workingSets(s).length>0));
 let totalSets=0, totalKg=0;
 for(const d of days)for(const [k,sets] of Object.entries(workoutSets[d]||{}))for(const s of workingSets(sets)){
  totalSets++;
  if(k!=='pullUp'&&s.kg>0)totalKg+=s.kg*s.reps;
 }
 const bestStreak=streak();
 return [
  {id:'first',name:'First lift',have:days.length,goal:1,unit:'session'},
  {id:'ten',name:'10 sessions',have:days.length,goal:10,unit:'sessions'},
  {id:'sets100',name:'100 hard sets',have:totalSets,goal:100,unit:'sets'},
  {id:'ton10',name:'10-ton club',have:Math.round(unitOf(totalKg)),goal:inLb()?22000:10000,unit:loadUnit},
  {id:'streak7',name:'7-day streak',have:bestStreak,goal:7,unit:'days'},
  {id:'streak30',name:'30-day streak',have:bestStreak,goal:30,unit:'days'}
 ];
}
function milestonesCard(){
 const list=milestoneStats(), earned=list.filter(m=>m.have>=m.goal).length;
 return '<section class="card milestones-card" aria-labelledby="milestones-title"><div class="card-head"><h2 id="milestones-title">Milestones</h2><span class="fine">'+earned+' of '+list.length+' unlocked</span></div>'+
  '<div class="medal-shelf">'+list.map(m=>{
   const done=m.have>=m.goal, pct=Math.min(100,Math.round(m.have/m.goal*100));
   return '<div class="medal-tile'+(done?' earned':'')+'">'+
    '<div class="medal-ring" style="--p:'+pct+'"><span>'+(done?'✓':pct+'%')+'</span></div>'+
    '<strong>'+m.name+'</strong><small>'+(done?'Unlocked':m.have.toLocaleString()+' / '+m.goal.toLocaleString()+(m.id==='ton10'?' '+m.unit:''))+'</small></div>';
  }).join('')+'</div></section>';
}
let recapIndex=0;
function monthlyRecapData(){
 const keys=rangeKeys(30,today);
 let workouts=0, minutes=0, sets=0, kg=0, mealsDone=0, mealsPlanned=0;
 const byMuscle=Object.fromEntries(setGroups.map(g=>[g,0])), byLift={};
 for(const k of keys){
  const entry=log[k]||{}, plan=dayPlan(k);
  mealsPlanned+=plan.mealSlots.length;
  mealsDone+=plan.mealSlots.filter(s=>entry[s]==='done').length;
  minutes+=activeMinutes(k);
  const wSets=workoutSets[k]||{};
  let lifted=false;
  for(const [lift,arr] of Object.entries(wSets)){
   const ws=workingSets(arr);
   if(!ws.length)continue;
   lifted=true;sets+=ws.length;
   byLift[lift]=(byLift[lift]||0)+ws.length;
   for(const [grp,share] of Object.entries(muscleWork[lift]||{}))byMuscle[grp]+=ws.length*share;
   for(const s of ws)if(lift!=='pullUp'&&s.kg>0)kg+=s.kg*s.reps;
  }
  if(lifted||entry[workoutSlot]==='done')workouts++;
 }
 const topMuscle=Object.entries(byMuscle).sort((a,b)=>b[1]-a[1])[0];
 const topLift=Object.entries(byLift).sort((a,b)=>b[1]-a[1])[0];
 return {workouts,minutes,sets,kg:Math.round(kg),vol:Math.round(unitOf(kg)),mealsDone,mealsPlanned,
  topMuscle:topMuscle?.[1]>0?topMuscle:null,topLift:topLift?lifts[topLift[0]]?.name:null,streak:streak()};
}
function recapSheet(){
 const r=monthlyRecapData(), comp=tonnageCompare(r.kg);
 const slides=[
  {kicker:'30-Day Consistency',big:String(r.workouts),unit:'workouts',sub:r.minutes+' active minutes · '+r.streak+'-day streak'},
  {kicker:'Total Tonnage',big:r.vol.toLocaleString(),unit:loadUnit,sub:(comp?comp+' · ':'')+r.sets+' hard sets'+(r.topLift?' · Top: '+r.topLift:'')},
  {kicker:'Top Muscle Group',big:r.topMuscle?r.topMuscle[0]:'—',unit:r.topMuscle?Math.round(r.topMuscle[1])+' sets':'',sub:'Hard sets across your last 30 days'},
  {kicker:'Meals & Consistency',big:r.mealsPlanned?Math.round(r.mealsDone/r.mealsPlanned*100)+'%':'0%',unit:'on plan',sub:r.mealsDone+' of '+r.mealsPlanned+' planned meals completed'}
 ];
 const i=Math.max(0,Math.min(slides.length-1,recapIndex)), s=slides[i];
 return '<h2 id="sheet-title">Monthly recap</h2><div class="recap-deck"><div class="recap-card">'+
  '<span class="kicker">'+s.kicker+'</span><div class="recap-big"><strong>'+s.big+'</strong>'+(s.unit?'<span>'+s.unit+'</span>':'')+'</div>'+
  '<p class="recap-sub">'+s.sub+'</p></div>'+
  '<div class="recap-dots">'+slides.map((_,n)=>'<button type="button" class="recap-dot" data-recap-slide="'+n+'" aria-current="'+(n===i)+'" aria-label="Slide '+(n+1)+'"></button>').join('')+'</div>'+
  '<div class="actions"><button type="button" class="button" data-recap-slide="'+((i+slides.length-1)%slides.length)+'">Prev</button>'+
  '<button type="button" class="button primary" data-share-recap-card>'+svg('share')+'Export PNG</button>'+
  '<button type="button" class="button" data-recap-slide="'+((i+1)%slides.length)+'">Next</button></div></div>';
}
async function exportCardPng(spec){
 if(typeof document.createElement!=='function')return;
 const c=document.createElement('canvas');c.width=1080;c.height=1350;
 const ctx=c.getContext('2d');
 if(!ctx)return;
 // OLED Liquid Glass editorial card
 const bg=ctx.createLinearGradient(0,0,1080,1350);
 bg.addColorStop(0,'#0e0e1e');bg.addColorStop(.5,'#050608');bg.addColorStop(1,'#000000');
 ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1350);
 const glow=ctx.createRadialGradient(880,180,30,880,180,520);
 glow.addColorStop(0,'rgba(132,130,255,0.22)');glow.addColorStop(1,'rgba(132,130,255,0)');
 ctx.fillStyle=glow;ctx.fillRect(0,0,1080,1350);
 ctx.strokeStyle='rgba(255,255,255,0.12)';ctx.lineWidth=2;
 ctx.strokeRect(48,48,984,1254);
 ctx.fillStyle='#a5a8ff';ctx.font='700 32px -apple-system, BlinkMacSystemFont, sans-serif';
 ctx.fillText(spec.kicker.toUpperCase(),96,156);
 ctx.fillStyle='#ffffff';ctx.font='800 76px -apple-system, BlinkMacSystemFont, sans-serif';
 ctx.fillText(spec.title,96,250);
 ctx.fillStyle='rgba(255,255,255,0.68)';ctx.font='500 34px -apple-system, BlinkMacSystemFont, sans-serif';
 ctx.fillText(spec.subtitle,96,312);
 // 2x2 glass stat cards
 spec.stats.slice(0,4).forEach(([val,lbl],idx)=>{
  const col=idx%2, row=Math.floor(idx/2), x=96+col*456, y=400+row*260;
  ctx.fillStyle='rgba(255,255,255,0.06)';
  ctx.beginPath();ctx.roundRect?.(x,y,432,226,34);if(!ctx.roundRect)ctx.rect(x,y,432,226);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.12)';ctx.stroke();
  ctx.fillStyle='#ffffff';ctx.font='800 84px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(String(val),x+36,y+122);
  ctx.fillStyle='rgba(255,255,255,0.62)';ctx.font='600 30px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(String(lbl).toUpperCase(),x+36,y+178);
 });
 if(spec.footer){
  ctx.fillStyle='#a5a8ff';ctx.font='700 34px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(spec.footer,96,1020);
 }
 ctx.fillStyle='rgba(255,255,255,0.45)';ctx.font='600 28px -apple-system, BlinkMacSystemFont, sans-serif';
 ctx.fillText('PULSE & PLATES · ON-DEVICE PRIVACY',96,1244);
 const blob=await new Promise(res=>c.toBlob(res,'image/png'));
 if(!blob)return;
 const name=spec.filename||'pulse-and-plates-card.png';
 try{
  const file=new File([blob],name,{type:'image/png'});
  if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:spec.title});return}
 }catch(err){if(err?.name==='AbortError')return}
 const url=URL.createObjectURL(blob), a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1200);
 toast('Saved '+name,{icon:'share',tone:'accent'});
}
// Training Tools sheet: 1RM Ladder, Plate Loader, and Warm-up Ramp Calculator.
function toolsSheet(w,r=8,bar=0){
 if(w===undefined)w=inLb()?135:60;
 const e1=w>0&&r>=1?w*(1+r/30):0;
 const ladder=[[1,1],[3,.93],[5,.87],[8,.8],[10,.75],[12,.7]].map(([rm,pct])=>
  '<div><span>'+rm+'RM</span><strong>'+(e1?numberText(e1*pct,1)+' '+loadUnit:'—')+'</strong></div>').join('');
 const plateLoad=Math.max(0,w-bar), plates=platesPerSide(plateLoad);
 const step=inLb()?2.5:1.25;
 const warm=[['45% · 8 reps',Math.max(step,roundTo(w*.45,step))],['70% · 5 reps',Math.max(step,roundTo(w*.7,step))],['85% · 2 reps',Math.max(step,roundTo(w*.85,step))]];
 return '<h2 id="sheet-title">Training tools</h2><p class="secondary">Live 1RM ladder, Olympic plate loader, and warm-up ramp.</p>'+
  '<form class="tools-form" data-tools-form><div class="stack-fields">'+
  '<label>Weight ('+loadUnit+')<input name="w" type="number" inputmode="decimal" min="0" max="'+(inLb()?1100:500)+'" step="any" value="'+w+'"></label>'+
  '<label>Reps<input name="r" type="number" inputmode="numeric" min="1" max="30" step="1" value="'+r+'"></label>'+
  '<label>Bar ('+loadUnit+')<input name="bar" type="number" inputmode="decimal" min="0" max="'+(inLb()?100:50)+'" step="any" value="'+bar+'"></label></div></form>'+
  '<h3 class="hist-sub">Estimated 1RM &amp; rep-max ladder</h3><div class="ladder-grid ladder-6" data-tools-ladder>'+ladder+'</div>'+
  '<h3 class="hist-sub">Plates per side</h3><div class="plate-bar" data-tools-plates>'+(plates.length?'<span class="plate-label">Each side</span>'+plates.map(([p,t])=>'<i class="plate plate-'+t+'">'+p+'</i>').join(''):'<span class="fine">Enter weight above bar</span>')+'</div>'+
  '<h3 class="hist-sub">Warm-up ramp for '+w+' '+loadUnit+'</h3><div class="warmup-ramp" data-tools-warm>'+warm.map(([lbl,val])=>'<div><span>'+lbl+'</span><strong>'+numberText(val,val%1?1:0)+' '+loadUnit+'</strong></div>').join('')+'</div>';
}
// On-device IndexedDB Progress Photo timeline + Before/After interactive split-slider compare (zero network!).
const photoStore={
 db:null,
 open(){
  if(this.db)return Promise.resolve(this.db);
  if(typeof indexedDB==='undefined')return Promise.reject(Error('no-idb'));
  return new Promise((res,rej)=>{
   const req=indexedDB.open('pulse-and-plates-photos',1);
   req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('shots'))db.createObjectStore('shots',{keyPath:'id'})};
   req.onsuccess=()=>{this.db=req.result;res(this.db)};
   req.onerror=()=>rej(req.error);
  });
 },
 async all(){
  try{
   const db=await this.open();
   return await new Promise((res,rej)=>{
    const req=db.transaction('shots','readonly').objectStore('shots').getAll();
    req.onsuccess=()=>res((req.result||[]).sort((a,b)=>a.date.localeCompare(b.date)));
    req.onerror=()=>rej(req.error);
   });
  }catch{return []}
 },
 async add(shot){
  const db=await this.open();
  return new Promise((res,rej)=>{
   const tx=db.transaction('shots','readwrite');
   tx.objectStore('shots').put(shot);
   tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);
  });
 },
 async remove(id){
  const db=await this.open();
  return new Promise((res,rej)=>{
   const tx=db.transaction('shots','readwrite');
   tx.objectStore('shots').delete(id);
   tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);
  });
 }
};
let photoPose='front', photoCompareSplit=50, photoUrls=[];
function clearPhotoUrls(){for(const u of photoUrls)try{URL.revokeObjectURL(u)}catch{}photoUrls=[]}
async function openPhotosSheet(opener){
 openSheet('<h2 id="sheet-title">Progress photos</h2><p class="secondary">Loading on-device timeline…</p>',opener);
 await renderPhotosSheet();
}
async function renderPhotosSheet(){
 clearPhotoUrls();
 const all=await photoStore.all(), posed=all.filter(s=>s.pose===photoPose);
 const poses=[['front','Front'],['side','Side'],['back','Back']];
 let compareHtml='';
 if(posed.length>=2){
  const first=posed[0], last=posed[posed.length-1];
  const u1=URL.createObjectURL(first.blob), u2=URL.createObjectURL(last.blob);
  photoUrls.push(u1,u2);
  const daysGap=Math.round((dateFrom(last.date)-dateFrom(first.date))/864e5);
  const wDelta=Number.isFinite(first.weight)&&Number.isFinite(last.weight)?Math.round(unitOf(last.weight-first.weight)*10)/10:null;
  compareHtml='<div class="compare-stage" data-compare-stage><img src="'+u2+'" alt="Latest '+photoPose+' photo" class="cmp-img cmp-after">'+
   '<div class="cmp-clip" style="clip-path:inset(0 '+(100-photoCompareSplit)+'% 0 0)"><img src="'+u1+'" alt="Earlier '+photoPose+' photo" class="cmp-img cmp-before"></div>'+
   '<div class="cmp-divider" style="left:'+photoCompareSplit+'%"></div>'+
   '<span class="cmp-tag cmp-left">'+shortDate.format(dateFrom(first.date))+'</span><span class="cmp-tag cmp-right">'+shortDate.format(dateFrom(last.date))+'</span>'+
   '<input type="range" class="cmp-slider" min="5" max="95" value="'+photoCompareSplit+'" aria-label="Slide before and after comparison" data-compare-slider></div>'+
   '<p class="fine compare-meta">'+daysGap+' days apart'+(wDelta!==null?' · '+(wDelta>0?'+':'')+wDelta+' '+loadUnit:'')+'</p>';
 }
 const grid=posed.map(s=>{
  const u=URL.createObjectURL(s.blob);photoUrls.push(u);
  return '<figure class="photo-tile"><img src="'+u+'" alt="'+s.pose+' photo from '+s.date+'"><figcaption><span>'+shortDate.format(dateFrom(s.date))+(s.weight?' · '+kgText(s.weight):'')+'</span>'+
   '<button type="button" class="icon-button" data-photo-del="'+s.id+'" aria-label="Delete photo">'+svg('close')+'</button></figcaption></figure>';
 }).join('');
 const el=document.querySelector('#sheet-content');
 if(el)el.innerHTML='<h2 id="sheet-title">Progress photos</h2><p class="secondary">100% private on this device (IndexedDB). Never uploaded or included in public repos.</p>'+
  '<div class="segmented" role="tablist">'+poses.map(([k,lbl])=>'<button type="button" role="tab" data-photo-pose="'+k+'" aria-selected="'+(photoPose===k)+'">'+lbl+'</button>').join('')+'</div>'+
  compareHtml+
  '<div class="actions"><input id="photo-upload" class="visually-hidden" type="file" accept="image/*" data-photo-input><label class="button primary" for="photo-upload">+ Add '+photoPose+' photo</label></div>'+
  (grid?'<div class="photo-grid">'+grid+'</div>':'<p class="fine">Add two '+photoPose+' photos over time to unlock the interactive Before / After slider.</p>');
}
// Strong/Hevy-compatible CSV export & import for workout sets.
function exportWorkoutCsv(){
 const rows=[['Date','Exercise','Set','Kind','Weight_kg','Weight_lb','Reps','Volume_kg','Volume_lb']];
 for(const d of Object.keys(workoutSets).sort()){
  for(const [k,sets] of Object.entries(workoutSets[d]||{})){
   const name=lifts[k]?.name||k;
   (sets||[]).filter(validSet).forEach((s,i)=>{
    const w=s.kg??0, lb=s.kg===null?'':Math.round(w/kgPerLb*10)/10;
    const vKg=s.kg===null?0:Math.round(w*s.reps*10)/10, vLb=s.kg===null?0:Math.round(w/kgPerLb*s.reps*10)/10;
    rows.push([d,'"'+name.replace(/"/g,'""')+'"',i+1,s.kind?setKinds[s.kind]:'Normal',s.kg===null?'':w,lb,s.reps,vKg,vLb]);
   });
  }
 }
 const csv=rows.map(r=>r.join(',')).join('\n');
 const name='pulse-and-plates-workouts-'+today+'.csv';
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
 const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 toast('Exported '+name,{icon:'share',tone:'accent'});
}
// One CSV line into cells. Empty cells stay in place, and quotes may hold commas and doubled quotes.
function csvCells(line){
 const cells=[''];
 let quoted=false;
 for(let i=0;i<line.length;i++){
  const ch=line[i];
  if(quoted&&ch==='"'&&line[i+1]==='"'){cells[cells.length-1]+='"';i++}
  else if(ch==='"')quoted=!quoted;
  else if(ch===','&&!quoted)cells.push('');
  else cells[cells.length-1]+=ch;
 }
 return cells.map(cell=>cell.trim());
}
// The exact name first, then the only exercise whose name contains it. Anything unclear is skipped and counted.
function csvLift(raw){
 const name=raw.toLowerCase().replace(/\s*\(.*?\)/g,'').trim(), all=Object.entries(lifts);
 if(!name)return null;
 const exact=all.find(([key,lift])=>key.toLowerCase()===name||lift.name.toLowerCase()===raw.toLowerCase().trim()||lift.name.toLowerCase()===name);
 if(exact)return exact[0];
 // Keep any note in brackets here, so a barbell bench press is never filed under the Smith machine.
 const full=raw.toLowerCase().trim(), close=full.length>=5?all.filter(([,lift])=>lift.name.toLowerCase().includes(full)||full.includes(lift.name.toLowerCase())):[];
 return close.length===1?close[0][0]:null;
}
async function importWorkoutCsv(input){
 const file=input.files?.[0];input.value='';
 const say=text=>{const status=document.querySelector('#backup-status');if(status)status.textContent=text};
 if(!file)return;
 try{
  const lines=(await file.text()).replace(/^\uFEFF/,'').split(/\r?\n/).filter(line=>line.trim());
  if(lines.length<2)return say('CSV file has no workout rows.');
  const head=csvCells(lines[0].toLowerCase()), column=(...words)=>head.findIndex(cell=>words.some(word=>cell.includes(word)));
  const iDate=column('date','start'), iEx=column('exercise','title'), iW=column('weight'), iR=column('rep'), iKind=column('kind','set_type','set type');
  if(iDate<0||iEx<0||iR<0)return say('Unrecognized CSV header (needs Date, Exercise, Reps).');
  const pounds=iW>=0&&/lb|pound/.test(head[iW]), found={};
  let unknown=0;
  for(const line of lines.slice(1)){
   const cells=csvCells(line), date=(cells[iDate]||'').match(/\d{4}-\d{2}-\d{2}/)?.[0], lift=csvLift(cells[iEx]||'');
   if(!date||!validDate(date)||!lift){unknown++;continue}
   const weight=iW>=0&&cells[iW]?Number(cells[iW]):null, kind=Object.keys(setKinds).find(key=>setKinds[key].toLowerCase()===(cells[iKind]||'').toLowerCase().replace('warmup','warm-up'));
   const set={reps:Math.round(Number(cells[iR])),kg:weight!==null&&Number.isFinite(weight)&&weight>=0?Math.round((pounds?weight*kgPerLb:weight)*100)/100:null};
   if(kind)set.kind=kind;
   if(!validSet(set)){unknown++;continue}
   ((found[date]??={})[lift]??=[]).push(set);
  }
  // An exercise that already has sets on that date stays as it is, so importing the same file twice adds nothing.
  const next={...workoutSets};
  let added=0, kept=0;
  for(const [date,byLift] of Object.entries(found))for(const [lift,sets] of Object.entries(byLift)){
   if(workoutSets[date]?.[lift]?.length){kept+=sets.length;continue}
   next[date]={...next[date],[lift]:sets};added+=sets.length;
  }
  const notes=(kept?' '+kept+' were already logged.':'')+(unknown?' '+unknown+(unknown===1?' row wasn’t':' rows weren’t')+' recognised.':'');
  if(!added)return say((kept?'Nothing new to import.':'No matching exercises found in CSV.')+notes);
  if(!save('ff-workout-sets',next))return say('This browser could not save the imported sets.');
  workoutSets=next;
  say('Imported '+added+' sets from CSV.'+notes);
  toast('Imported '+added+' workout sets.',{icon:'check',tone:'accent'});
 }catch{say('Could not read that CSV file.')}
}
function settingsSheet(section){
 const waterGoals=[2000,2500,3000,3500,4000], kb=(storageBytes()/1024).toFixed(1);
 if(section==='profile'){
  const pick=(name,label,list,value)=>'<label>'+label+'<select name="'+name+'"><option value="">Not set</option>'+Object.entries(list).map(([key,text])=>'<option value="'+key+'"'+(value===key?' selected':'')+'>'+(Array.isArray(text)?text[0]:text)+'</option>').join('')+'</select></label>';
  const missing=aboutMissing(), estimate=estimateMaintenance();
  return '<h2 id="sheet-title">About you</h2><p class="secondary">Used for your first calorie estimate and food flags. It stays on this phone.</p>'+
  '<form id="profile-form"><div class="field-grid"><label>Weight in '+loadUnit+'<input id="weight" name="weight" type="number" inputmode="decimal" min="0.1" step="0.1" value="'+(profile.weight!==null?(inLb()?Math.round(unitOf(profile.weight)*10)/10:profile.weight):'')+'"></label>'+
  '<label>Height in cm<input id="height" name="height" type="number" inputmode="decimal" min="0.1" step="0.1" value="'+(profile.height??'')+'"></label>'+
  '<label>Birth year<input name="birthYear" type="number" inputmode="numeric" min="1920" max="2020" step="1" value="'+(about.birthYear??'')+'"></label>'+
  pick('sex','Sex, for the formula',sexes,about.sex)+pick('activity','Usual day, with training',activityLevels,about.activity)+
  '<label>Body fat %, if known<input name="bodyFat" type="number" inputmode="decimal" min="3" max="60" step="0.5" value="'+(about.bodyFat??'')+'"></label></div>'+
  '<fieldset class="avoid-fields"><legend>Foods to avoid</legend>'+Object.entries(avoidGroups).map(([key,[label]])=>'<label class="check-row"><input type="checkbox" name="avoid" value="'+key+'"'+((about.avoid||[]).includes(key)?' checked':'')+'> '+label+'</label>').join('')+'<p class="fine">Meals with these are flagged and move to the end of swap lists. The app can’t detect traces, so always check labels if you have an allergy.</p></fieldset>'+
  '<button class="button primary" type="submit">Save profile</button><p id="profile-status" class="fine" role="status"></p></form>'+
  '<p class="secondary" data-estimate>'+(estimate?'Estimated maintenance: about '+kcalText(estimate.kcal)+' a day ('+estimate.method+').':'Still needed for an estimate: '+listText(missing)+'.')+'</p>';
 }
 if(section==='goal')return '<h2 id="sheet-title">Goal &amp; program</h2>'+
  '<div class="inline-select"><label for="goal-select">Goal</label><select id="goal-select">'+Object.entries(goals).map(([key,label])=>'<option value="'+key+'"'+(bodyGoal===key?' selected':'')+'>'+label+'</option>').join('')+'</select></div>'+
  '<p class="secondary" data-goal-text>'+goalPlans[bodyGoal].about+(deficitBlock()?' '+deficitBlock():'')+'</p><p id="goal-status" class="fine" role="status"></p>'+
  '<div class="inline-select"><label for="trim-select">Auto trim</label><select id="trim-select"><option value="auto"'+(trimMode==='auto'?' selected':'')+'>On</option><option value="off"'+(trimMode==='off'?' selected':'')+'>Off</option></select></div>'+
  '<div class="inline-select"><label for="water-goal-select">Daily water goal</label><select id="water-goal-select">'+waterGoals.map(ml=>'<option value="'+ml+'"'+(waterGoalMl===ml?' selected':'')+'>'+(ml/1000).toFixed(1)+' L</option>').join('')+'</select></div><p id="water-goal-status" class="fine" role="status"></p>'+
  '<div class="sheet-section"><p class="secondary">'+(programStart?(programStart>today?'Week 1 starts ':'Started ')+longDate.format(dateFrom(programStart))+(programWeek(dateFrom(today))>=1?' · week '+programWeek(dateFrom(today)):''):'Start on the day you begin lifting.')+'</p>'+
  '<div class="actions"><button class="button" type="button" data-restart-program="today">'+(programStart?'Restart week 1 today':'Start week 1 today')+'</button><button class="button" type="button" data-restart-program="tomorrow">'+(programStart?'Restart tomorrow':'Start tomorrow')+'</button></div><p id="program-status" class="fine" role="status"></p>'+
  '<div class="inline-select" style="margin-top:10px"><label for="three-sets-select">Full sets start</label><select id="three-sets-select">'+[2,3].map(n=>'<option value="'+n+'"'+(threeSetsWeek===n?' selected':'')+'>Week '+n+'</option>').join('')+'</select></div><p id="three-sets-status" class="fine" role="status"></p></div>';
 if(section==='gym')return '<h2 id="sheet-title">Gym &amp; units</h2>'+
  '<div class="inline-select"><label for="unit-select">Weight units</label><select id="unit-select">'+[['kg','Kilograms (kg)'],['lb','Pounds (lb)']].map(([unit,name])=>'<option value="'+unit+'"'+(unit===loadUnit?' selected':'')+'>'+name+'</option>').join('')+'</select></div><p id="unit-status" class="fine" role="status"></p>'+
  '<p class="secondary">Smallest jump your gym allows. Load suggestions round to these.</p><form id="equipment-form"><div class="field-grid">'+
  Object.keys(equipmentSteps).map(type=>'<label>'+equipmentNames[type]+' ('+loadUnit+')<input name="'+type+'" type="number" inputmode="decimal" min="'+(inLb()?0.5:0.25)+'" max="'+(inLb()?45:20)+'" step="any" placeholder="'+(inLb()?equipmentStepsLb:equipmentSteps)[type]+'" value="'+((inLb()?equipmentLb:equipment)[type]??'')+'"></label>').join('')+
  '</div><button class="button primary" type="submit">Save steps</button><p id="equipment-status" class="fine" role="status"></p></form>';
 if(section==='display')return '<h2 id="sheet-title">Display &amp; glass</h2>'+
  '<p class="fine">Appearance</p><div class="segmented theme-picker" role="radiogroup" aria-label="Appearance">'+Object.entries(themes).map(([key,label])=>'<button type="button" role="radio" data-theme-choice="'+key+'" aria-checked="'+(theme===key)+'">'+label+'</button>').join('')+'</div><p id="theme-status" class="fine" role="status"></p>'+
  '<p class="glass-subhead">Floating glass chrome</p><div class="segmented theme-picker" role="radiogroup" aria-label="Liquid Glass">'+Object.entries(glassModes).map(([key,label])=>'<button type="button" role="radio" data-glass-choice="'+key+'" aria-checked="'+(glassMode===key)+'">'+label+'</button>').join('')+'</div><p id="glass-status" class="fine" role="status"></p>'+
  '<div class="sheet-section"><div class="ui-switch-row" style="padding:4px 0"><span><strong id="sound-lbl">Audio chimes &amp; ticks</strong></span><button type="button" class="switch" role="switch" data-sound-toggle aria-labelledby="sound-lbl" aria-checked="'+(soundPref==='on')+'"><span></span></button></div>'+
  '<div class="ui-switch-row" style="padding:4px 0"><span><strong id="voice-lbl">Voice rest cues</strong></span><button type="button" class="switch" role="switch" data-voice-toggle aria-labelledby="voice-lbl" aria-checked="'+(voiceCoach==='on')+'"><span></span></button></div></div>';
 if(section==='labels')return '<h2 id="sheet-title">Food labels &amp; Watch sync</h2>'+
  '<p class="fine">Enter values per 100 g from your own labels. Tip: plain 0% Greek yogurt is ~59 kcal / 10.2 g protein / 36 mg sodium; paneer defaults to an average of common store-bought brands (238 kcal / 14.6 g protein).</p>'+
  '<form id="label-form" class="label-form">'+labelFoods.map(key=>'<fieldset><legend>'+defaultFoods[key][0]+'</legend>'+labelField(key,1,'kcal')+labelField(key,2,'Protein g')+labelField(key,3,'Sodium mg')+'</fieldset>').join('')+
  '<div class="actions"><button class="button primary" type="submit">Save label values</button><button class="button" type="button" data-reset-labels>Use generic values</button></div><p id="label-status" class="fine" role="status"></p></form>'+
  '<div class="sheet-section">'+fold('health-shortcut','Apple Watch sync shortcut','<p>Sync steps, exercise minutes, active energy, resting HR, HRV and sleep from Apple Health without an account.</p>'+shortcutSteps())+'</div>';
 if(section==='backup')return '<h2 id="sheet-title">Backup &amp; CSV</h2>'+
  '<p class="secondary">Records stay on this device ('+kb+' KB).'+(backupAt?' Last backup: '+longDate.format(dateFrom(backupAt))+'.':' No backup saved yet.')+'</p>'+
  '<div class="sheet-actions"><button class="button primary" type="button" data-export>Save JSON backup</button>'+
  '<input id="import-file" class="visually-hidden" type="file" accept="application/json,.json"><label class="button" for="import-file">Restore JSON backup</label>'+
  '<button class="button" type="button" data-export-csv>Export workouts CSV</button>'+
  '<input id="import-csv-file" class="visually-hidden" type="file" accept=".csv,text/csv"><label class="button" for="import-csv-file">Import workouts CSV</label></div>'+
  '<p id="backup-status" class="fine" role="status"></p>';
 return '<h2 id="sheet-title">About &amp; install</h2>'+
  '<ul class="app-meta-list"><li><span>Offline cache</span><strong>v'+appVersion+'</strong></li><li><span>On-device records</span><strong>'+kb+' KB</strong></li><li><span>Recipes &amp; photos</span><strong>'+Object.keys(recipes).length+' meals</strong></li></ul>'+
  '<div class="actions" style="margin:12px 0"><button type="button" class="button" data-refresh-cache>'+svg('refresh')+'Check for updates</button></div><p id="cache-status" class="fine" role="status"></p>'+
  '<div class="fold-list">'+fold('install','Install on iPhone','<ol><li>Open Pulse &amp; Plates in Safari.</li><li>Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</li><li>Enable <strong>Open as Web App</strong> if shown, then tap <strong>Add</strong>.</li></ol>')+
  fold('credits','Images and credits','<p>The exercise figure is a Microsoft Rocketbox avatar (MIT licence), posed by this app and drawn with Three.js (MIT licence). The source of the '+Object.keys(mealPhotos).length+' meal photos isn’t recorded.</p>')+'</div>';
}
function settings(){
 const kb=(storageBytes()/1024).toFixed(1);
 const profVal=[profile.weight!==null?kgText(profile.weight):null,profile.height?profile.height+' cm':null].filter(Boolean).join(' · ')||'Set up';
 const wk=programStart&&programWeek(dateFrom(today))>=1?' · Wk '+programWeek(dateFrom(today)):'';
 const goalShort=goalPlans[bodyGoal].short;
 return head('Settings')+
 '<p class="ui-group-label">You &amp; plan</p><div class="ui-list">'+
 '<button type="button" class="ui-row" data-settings-sheet="profile"><span class="ui-row-ic tone-body" aria-hidden="true">'+svg('person')+'</span><span class="ui-row-body"><span class="ui-row-title">About you</span></span><span class="ui-row-val">'+profVal+'</span>'+chevRight+'</button>'+
 '<button type="button" class="ui-row" data-settings-sheet="goal"><span class="ui-row-ic tone-nutrition" aria-hidden="true">'+svg('flame')+'</span><span class="ui-row-body"><span class="ui-row-title">Goal &amp; program</span></span><span class="ui-row-val">'+goalShort+wk+'</span>'+chevRight+'</button>'+
 '<button type="button" class="ui-row" data-settings-sheet="gym"><span class="ui-row-ic tone-activity" aria-hidden="true">'+svg('gym')+'</span><span class="ui-row-body"><span class="ui-row-title">Gym &amp; units</span></span><span class="ui-row-val">'+loadUnit.toUpperCase()+'</span>'+chevRight+'</button>'+
 '</div><p class="ui-group-label">Appearance &amp; data</p><div class="ui-list">'+
 '<button type="button" class="ui-row" data-settings-sheet="display"><span class="ui-row-ic tone-sleep" aria-hidden="true">'+svg('moon')+'</span><span class="ui-row-body"><span class="ui-row-title">Display, glass &amp; audio</span></span><span class="ui-row-val">'+themes[theme]+'</span>'+chevRight+'</button>'+
 '<button type="button" class="ui-row" data-settings-sheet="labels"><span class="ui-row-ic tone-warn" aria-hidden="true">'+svg('watch')+'</span><span class="ui-row-body"><span class="ui-row-title">Food labels &amp; Watch sync</span></span><span class="ui-row-val">'+Object.keys(labelValues).length+' custom</span>'+chevRight+'</button>'+
 '<button type="button" class="ui-row" data-settings-sheet="backup"><span class="ui-row-ic tone-blue" aria-hidden="true">'+svg('cloud')+'</span><span class="ui-row-body"><span class="ui-row-title">Backup &amp; CSV</span></span><span class="ui-row-val">'+kb+' KB</span>'+chevRight+'</button>'+
 '<button type="button" class="ui-row" data-settings-sheet="about"><span class="ui-row-ic" aria-hidden="true">'+svg('settings')+'</span><span class="ui-row-body"><span class="ui-row-title">About &amp; install</span></span><span class="ui-row-val">v'+appVersion+'</span>'+chevRight+'</button>'+
 '</div>';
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
function markBackup(){
 if(save('ff-backup-at',today))backupAt=today;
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
  if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Pulse & Plates backup'});markBackup();status.textContent='Backup ready to save.';return}
 }catch(error){if(error?.name==='AbortError'){status.textContent='Backup cancelled.';return}}
 const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
 const link=document.createElement('a');
 link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 markBackup();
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
const pages={today:summary,plan,menu:myMenu,recipes:library,prep,gym,progress,supplements,tracker,ask,settings,more};
function route(){const key=location.hash.slice(1);return Object.hasOwn(pages,key)?key:'today'}
let topbarObserver=null;
function bindTopbar(){
 const bar=document.querySelector('#topbar'), titleEl=document.querySelector('#topbar-title'), h1=main.querySelector('h1');
 if(!bar||!titleEl)return;
 if(topbarObserver){topbarObserver.disconnect();topbarObserver=null}
 titleEl.textContent=h1?.textContent||'Pulse & Plates';
 bar.classList.remove('is-visible');
 bar.setAttribute('aria-hidden','true');
 if(!h1||main.querySelector('.ah-pill-rail')||typeof IntersectionObserver!=='function')return;
 topbarObserver=new IntersectionObserver(([entry])=>{
  const show=window.scrollY>36&&!entry.isIntersecting&&entry.boundingClientRect.top<0;
  bar.classList.toggle('is-visible',show);
  bar.setAttribute('aria-hidden',String(!show));
 },{threshold:0});
 topbarObserver.observe(h1);
}
const siblingOrder={plan:0,menu:1,recipes:2,prep:3,progress:0,tracker:1};
const tabScroll=new Map();
function render(scroll=false,focus){
 const page=route(), prevPage=lastPage, entering=page!==prevPage;
 if(entering&&prevPage&&typeof window.scrollY==='number')tabScroll.set(prevPage,window.scrollY);
 if(entering&&page==='today'&&prevPage){goToDate(today);calScope.today='day'}
 // Groceries and My menu look ahead, so a past date falls back to this week.
 if(entering&&['prep','menu'].includes(page)&&viewDate<dateKey(mondayOf(dateFrom(today))))goToDate(today);
 if(entering){heroPick={gym:null,plan:null};targetsShown=null;if(typeof releaseAllFigures==='function')releaseAllFigures()}
 lastPage=page;
 const parent=parentOf(page);
 const navEl=document.querySelector('#nav'), tabEl=document.querySelector('#tabbar');
 const tabKeys=Object.keys(tabs), tabIndex=Math.max(0,tabKeys.indexOf(parent));
 if(entering||!navEl.innerHTML){
  const link=(key,label,current)=>'<a href="#'+key+'"'+(current?' aria-current="page"':'')+'>'+svg(key,current)+label+'</a>';
  navEl.innerHTML=Object.entries(tabs).map(([key,label])=>link(key,label,parent===key)).join('')+
   '<span class="nav-gap" aria-hidden="true"></span>'+Object.entries(extras).map(([key,label])=>link(key,label,page===key)).join('');
  if(!tabEl._lensInit||!tabEl.innerHTML){
   tabEl.innerHTML='<i class="tab-lens" aria-hidden="true"></i>'+Object.entries(tabs).map(([key,label])=>'<a href="#'+key+'"'+(parent===key?' aria-current="page"':'')+'>'+svg(key,parent===key)+'<span>'+label+'</span></a>').join('');
   tabEl._lensInit=typeof tabEl.addEventListener==='function';
   bindTabScrub(tabEl);
  }else{
   tabEl.querySelectorAll('a').forEach((a,i)=>{
    const key=tabKeys[i], cur=parent===key;
    if(cur)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    const ic=a.querySelector('.nav-icon');if(ic)ic.outerHTML=svg(key,cur);
   });
  }
 }
 tabEl.style?.setProperty?.('--tab-i',String(tabIndex));
 // Smooth iOS navigation transitions: directional micro-slide between sibling segments, calm settle between top-level tabs.
 let riseFirst=false, transition='';
 if(entering&&prevPage){
  if(parentOf(prevPage)===parent&&Object.hasOwn(siblingOrder,prevPage)&&Object.hasOwn(siblingOrder,page)){
   transition=siblingOrder[page]>siblingOrder[prevPage]?'slide-next':'slide-prev';
  }else transition='tab';
 }else if(entering){
  try{
   const k='ff-rise:'+page;
   if(sessionStorage.getItem(k)!==today){riseFirst=true;sessionStorage.setItem(k,today)}
  }catch{riseFirst=true}
 }
 main.setAttribute('data-enter',String(riseFirst));
 if(transition&&!reduceMotion()){
  main.removeAttribute?.('data-transition');
  void main.offsetWidth;
  main.setAttribute?.('data-transition',transition);
 }else main.removeAttribute?.('data-transition');
 // Keep open sections open: the toggle event can arrive after a quick re-render.
 for(const fold of main.querySelectorAll('details[id]'))opened.set(fold.id,fold.open);
 if(typeof releaseAllFigures==='function')releaseAllFigures();
 unmountMuscleMap();
 main.innerHTML=pages[page]();
 updateProfile();
 if(page==='recipes'){document.querySelector('#search').value=query;results()}
 if(page==='gym')bindFigures(main);
 if(page==='plan')bindCarousel(main);
 if(page==='progress')mountMuscleMap();
 // With large text the Meals views and menu weeks can outgrow their controls; keep the current one in view.
 for(const segment of main.querySelectorAll('.segments [aria-current],.weeks [aria-pressed="true"],.ah-pill-rail [aria-pressed="true"]')){
  const bar=segment.parentElement;
  if(bar&&bar.scrollWidth>bar.clientWidth)bar.scrollLeft+=segment.getBoundingClientRect().left-bar.getBoundingClientRect().left-(bar.clientWidth-segment.offsetWidth)/2;
 }
 for(const plot of main.querySelectorAll('.chart-plot'))bindChart(plot);
 if(scroll)window.scrollTo?.(0,entering?(tabScroll.get(page)||0):0);
 bindTopbar();
 bindScrollAway();
 bindAppleGestures();
 bindHeroSwipe();
 bindPageSwipe();
 bindCalendarSwipe();
 const refreshed=refreshOpenSheet(focus);
 if(focus&&!refreshed){
  if(sheet.open&&sheet.classList?.contains?.('is-closing'))sheetFocusTarget=focus;
  else main.querySelector(focus)?.focus({preventScroll:true});
 }
}
function bindTabScrub(tabEl){
 if(!tabEl||tabEl._scrubBound||typeof tabEl.addEventListener!=='function')return;
 tabEl._scrubBound=true;
 const keys=Object.keys(tabs);
 let drag=null;
 const reset=()=>{
  if(!drag)return;
  tabEl.classList.remove('is-scrubbing');
  const curIdx=Math.max(0,keys.indexOf(parentOf(route())));
  tabEl.style.setProperty('--tab-i',String(curIdx));
  drag=null;
 };
 tabEl.addEventListener('touchstart',e=>{
  if(e.touches.length!==1)return;
  drag={x0:e.touches[0].clientX,y0:e.touches[0].clientY,moved:false,locked:false,idx:Number(tabEl.style.getPropertyValue('--tab-i'))||0};
 },{passive:true});
 tabEl.addEventListener('touchmove',e=>{
  if(!drag||drag.locked||e.touches.length!==1)return;
  const dx=e.touches[0].clientX-drag.x0, dy=e.touches[0].clientY-drag.y0;
  if(!drag.moved){
   if(Math.abs(dy)>10&&Math.abs(dy)>=Math.abs(dx)){drag.locked=true;return}
   if(Math.abs(dx)<=14||Math.abs(dx)<Math.abs(dy)*1.6)return;
   drag.moved=true;
  }
  tabEl.classList.add('is-scrubbing');
  const rect=tabEl.getBoundingClientRect(), pct=Math.max(0,Math.min(1,(e.touches[0].clientX-rect.left)/Math.max(rect.width,1)));
  const idx=Math.min(keys.length-1,Math.floor(pct*keys.length));
  if(idx!==drag.idx){drag.idx=idx;tabEl.style.setProperty('--tab-i',String(idx));soundCue('tap')}
 },{passive:true});
 tabEl.addEventListener('touchcancel',reset,{passive:true});
 tabEl.addEventListener('touchend',()=>{
  if(!drag)return;
  const moved=drag.moved, targetKey=keys[drag.idx];
  tabEl.classList.remove('is-scrubbing');
  drag=null;
  if(moved&&targetKey&&targetKey!==parentOf(route()))location.hash='#'+targetKey;
 },{passive:true});
}
function bindAppleGestures(){
 // 1. Swipe-to-dismiss on Yellow Clinical Alert Card
 const alertEl=main.querySelector('.ah-alert-card');
 if(alertEl&&typeof alertEl.addEventListener==='function'){
  let st=null;
  alertEl.addEventListener('touchstart',e=>{if(e.touches.length===1)st={x:e.touches[0].clientX,y:e.touches[0].clientY,dx:0}},{passive:true});
  alertEl.addEventListener('touchmove',e=>{
   if(!st||e.touches.length!==1)return;
   const dx=e.touches[0].clientX-st.x, dy=e.touches[0].clientY-st.y;
   if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>8){
    st.dx=dx;
    alertEl.style.transition='none';
    alertEl.style.transform='translate3d('+dx+'px,0,0)';
    alertEl.style.opacity=String(Math.max(0.2,1-Math.abs(dx)/220));
   }
  },{passive:true});
  alertEl.addEventListener('touchcancel',()=>{st=null;alertEl.style.transition='';alertEl.style.transform='';alertEl.style.opacity=''},{passive:true});
  alertEl.addEventListener('touchend',()=>{
   if(!st)return;
   const btn=alertEl.querySelector('[data-dismiss-alert]');
   if(Math.abs(st.dx)>96&&btn){
    alertEl.style.transition='transform .22s var(--ease),opacity .22s';
    alertEl.style.transform='translate3d('+(st.dx>0?380:-380)+'px,0,0)';
    alertEl.style.opacity='0';
    setTimeout(()=>{dismissedAlert=btn.dataset.dismissAlert;render(false)},200);
   }else{
    alertEl.style.transition='transform .26s var(--spring),opacity .22s';
    alertEl.style.transform='';alertEl.style.opacity='';
   }
   st=null;
  },{passive:true});
 }
 // 2. Swipe-right-to-complete on Today's Plan task rows
 main.querySelectorAll('.plan-card .task').forEach(row=>{
  if(typeof row.addEventListener!=='function')return;
  let st=null;
  row.addEventListener('touchstart',e=>{if(e.touches.length===1)st={x:e.touches[0].clientX,y:e.touches[0].clientY,dx:0}},{passive:true});
  row.addEventListener('touchmove',e=>{
   if(!st||e.touches.length!==1)return;
   const dx=e.touches[0].clientX-st.x, dy=e.touches[0].clientY-st.y;
   if(dx>10&&Math.abs(dx)>Math.abs(dy)*1.2){
    st.dx=Math.min(84,dx*0.65);
    row.style.transition='none';
    row.style.transform='translate3d('+st.dx+'px,0,0)';
   }
  },{passive:true});
  row.addEventListener('touchcancel',()=>{st=null;row.style.transition='';row.style.transform=''},{passive:true});
  row.addEventListener('touchend',()=>{
   if(!st)return;
   row.style.transition='transform .24s var(--spring)';
   row.style.transform='';
   if(st.dx>48){const chk=row.querySelector('[data-today-task]');if(chk){soundCue('chime');chk.click()}}
   st=null;
  },{passive:true});
 });
 // 3. Horizontal swipe-between-days on Gym Hero & Meals day header
 const swipeHost=main.querySelector('[data-swipe-day]');
 if(swipeHost&&typeof swipeHost.addEventListener==='function'){
  let st=null;
  swipeHost.addEventListener('touchstart',e=>{
   if(e.touches.length===1&&!e.target.closest('.hp-swipe,.carousel,.weeks,.days,input,select'))st={x:e.touches[0].clientX,y:e.touches[0].clientY};
  },{passive:true});
  swipeHost.addEventListener('touchend',e=>{
   if(!st||!e.changedTouches?.[0])return;
   const dx=e.changedTouches[0].clientX-st.x, dy=e.changedTouches[0].clientY-st.y;
   st=null;
   if(Math.abs(dx)<64||Math.abs(dx)<Math.abs(dy)*1.5)return;
   const step=dx<0?1:-1;
   goToDate(dateKey(offset(dateFrom(calDate(swipeHost.dataset.swipeDay)),step)));render(false);soundCue('tap');
  },{passive:true});
 }
}
let scrollAwayOff=null;
function bindScrollAway(){
 scrollAwayOff?.();scrollAwayOff=null;
 if(reduceMotion()||typeof window.addEventListener!=='function')return;
 const hero=main.querySelector('.rings-card,.workout-hero');
 if(!hero)return;
 let raf=0;
 const baseTop=hero.offsetTop, baseH=Math.max(hero.offsetHeight,1);
 const tick=()=>{
  raf=0;
  if(!hero.isConnected)return;
  const past=window.scrollY-baseTop;
  const p=Math.max(0,Math.min(1,past/(baseH*1.2)));
  const ease=p*p*(3-2*p);
  if(ease<.005){hero.style.transform='';hero.style.opacity='';return}
  hero.style.transform='scale('+(1-ease*.04).toFixed(3)+')';
  hero.style.opacity=String((1-ease*.32).toFixed(3));
 };
 const onScroll=()=>{if(!raf&&typeof requestAnimationFrame==='function')raf=requestAnimationFrame(tick)};
 window.addEventListener('scroll',onScroll,{passive:true});
 scrollAwayOff=()=>{window.removeEventListener?.('scroll',onScroll);if(raf&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(raf)};
}
const reduceMotion=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// Swipe between meals with scroll snapping; dots follow the card nearest the middle.
function selectHero(kind,index,move=true){
 const swipe=main.querySelector('[data-hero-swipe="'+kind+'"]'), panel=main.querySelector('[data-hero-panel="'+kind+'"]');
 if(!swipe||!panel)return;
 const slides=[...swipe.children];
 if(!slides[index])return;
 heroPick[kind]={key:kind==='gym'?dateKey(offset(gymMonday,gymDay)):week+':'+day,index};
 panel.innerHTML=kind==='gym'?gymPanel():planPanel();
 slides.forEach((slide,i)=>{slide.classList.toggle('is-on',i===index);slide.tabIndex=i===index?0:-1});
 main.querySelectorAll('.hp-dots i').forEach((dot,i)=>dot.classList.toggle('on',i===index));
 if(kind==='gym')main.querySelectorAll('[data-pick-lift]').forEach((row,i)=>row.classList.toggle('is-picked',i===index));
 main.querySelectorAll('[data-hero-pick="'+kind+'"]').forEach((row,i)=>row.setAttribute('aria-pressed',String(i===index)));
 if(!move)return;
 const smooth=reduceMotion()?'auto':'smooth';
 swipe._to=index;
 swipe.scrollTo({left:slides[index].offsetLeft+slides[index].offsetWidth/2-swipe.clientWidth/2,behavior:smooth});
 clearTimeout(swipe._settle);swipe._settle=setTimeout(()=>{swipe._to=null},900);
 // Bring the picture into view when the row was tapped from further down the page.
 const top=swipe.getBoundingClientRect().top;
 if(top<70)window.scrollTo({top:Math.max(0,window.scrollY+top-70),behavior:smooth});
}
function bindHeroSwipe(){
 const swipe=main.querySelector('[data-hero-swipe]');
 if(!swipe?.children?.length||typeof swipe.addEventListener!=='function')return;
 const slides=[...swipe.children], centre=slide=>slide.offsetLeft+slide.offsetWidth/2;
 let shown=Number(swipe.dataset.start)||0, frame=0;
 if(slides[shown])swipe.scrollLeft=centre(slides[shown])-swipe.clientWidth/2;
 swipe.addEventListener('touchstart',()=>{swipe._to=null},{passive:true});
 swipe.addEventListener('scroll',()=>{
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{
   const middle=swipe.scrollLeft+swipe.clientWidth/2;
   const near=slides.reduce((best,slide,i)=>Math.abs(centre(slide)-middle)<Math.abs(centre(slides[best])-middle)?i:best,0);
   // A tap on a row scrolls past other pictures; ignore those until it arrives.
   if(swipe._to!=null){if(near===swipe._to){shown=near;swipe._to=null}return}
   if(near===shown)return;
   shown=near;selectHero(swipe.dataset.heroSwipe,near,false);
  });
 },{passive:true});
}
// Swipe the large graphic on Today and Progress to go to the next or previous page.
function bindPageSwipe(){
 const page=route(), art=main.querySelector('.hp-art');
 if(!art||!['today','progress'].includes(page)||typeof art.addEventListener!=='function')return;
 const order=page==='today'?todayViews:Object.keys(progressViews), at=order.indexOf(page==='today'?todayView:progressView);
 let start=null;
 art.addEventListener('touchstart',e=>{const t=e.touches[0];start=e.touches.length===1&&t.clientX>28?{x:t.clientX,y:t.clientY}:null},{passive:true});
 art.addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.x, dy=e.changedTouches[0].clientY-start.y, to=order[at+(dx<0?1:-1)];
  start=null;
  if(Math.abs(dx)<56||Math.abs(dx)<Math.abs(dy)*1.5||!to)return;
  if(page==='today')showTodayView(to);else showProgressView(to);
  soundCue('tap');
 },{passive:true});
}
// Swipe the calendar itself for the next or previous week or month.
function bindCalendarSwipe(){
 const cal=main.querySelector('.cal');
 if(!cal||typeof cal.addEventListener!=='function')return;
 let start=null;
 cal.addEventListener('touchstart',e=>{const t=e.touches[0];start=e.touches.length===1&&t.clientX>28?{x:t.clientX,y:t.clientY}:null},{passive:true});
 cal.addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.x, dy=e.changedTouches[0].clientY-start.y;
  start=null;
  if(Math.abs(dx)<56||Math.abs(dx)<Math.abs(dy)*1.5)return;
  stepCalendar(cal.dataset.cal,dx<0?1:-1);render(false);soundCue('tap');
 },{passive:true});
}
function bindCarousel(root){
 const carousel=root.querySelector('[data-carousel]');
 if(!carousel)return;
 const cards=[...carousel.querySelectorAll('.meal-card')], dots=[...root.querySelectorAll('[data-dot]')];
 const centre=card=>card.offsetLeft+card.offsetWidth/2;
 const nearest=()=>{const middle=carousel.scrollLeft+carousel.clientWidth/2;return cards.reduce((best,card,i)=>Math.abs(centre(card)-middle)<Math.abs(centre(cards[best])-middle)?i:best,0)};
 const mark=()=>{
  const index=nearest();
  carouselAt={key:week+':'+day,index};
  dots.forEach((dot,i)=>dot.setAttribute('aria-current',String(i===index)));
 };
 let frame=0;
 carousel.addEventListener('scroll',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(mark)},{passive:true});
 carousel.addEventListener('keydown',event=>{
  const step={ArrowLeft:-1,ArrowRight:1}[event.key];
  if(!step)return;
  event.preventDefault();
  scrollToCard(carousel,cards[Math.max(0,Math.min(cards.length-1,nearest()+step))]);
 });
 const start=cards[Number(carousel.dataset.start)||0];
 if(start)carousel.scrollLeft=centre(start)-carousel.clientWidth/2;
 mark();
}
function scrollToCard(carousel,card){
 if(card)carousel.scrollTo({left:card.offsetLeft+card.offsetWidth/2-carousel.clientWidth/2,behavior:reduceMotion()?'auto':'smooth'});
}
function flipCard(key){
 const card=main.querySelector('[data-meal-card="'+key+'"]');
 if(!card)return;
 const open=!flipped.has(key);
 if(open)flipped.add(key);else flipped.delete(key);
 card.classList.toggle('flipped',open);
 card.classList.add('flipping');
 clearTimeout(card.flipEnd);
 card.flipEnd=setTimeout(()=>card.classList.remove('flipping'),reduceMotion()?0:650);
 card.querySelector('.front').inert=open;
 card.querySelector('.back').inert=!open;
 card.querySelector('.face-hit').setAttribute('aria-expanded',String(open));
 // The face being shown stays hidden until the card is edge-on (see .face in styles.css), so move focus after that.
// On a busy device the face can become visible a few frames late, so keep trying briefly until focus lands.
 const target=open?card.querySelector('.back .icon-button'):card.querySelector('.face-hit');
 let tries=0;
 const move=()=>{
  if(!card.isConnected||card.classList.contains('flipped')!==open)return;
  target.focus({preventScroll:true});
  if(document.activeElement!==target&&++tries<20)setTimeout(move,50);
 };
 setTimeout(move,reduceMotion()?0:320);
}
function recipeContent(){
 const r=recipes[activeRecipe], [kcal,protein,sodium]=mealNutrition(activeRecipe,activeTrim), items=mealItems(activeRecipe,activeTrim);
 const content=document.querySelector('#recipe-content');
 dialog.classList.toggle('cooking',cooking);
 if(cooking){content.innerHTML=cookContent(r,items);return}
 content.innerHTML=(photoOf(activeRecipe)?'<div class="recipe-photo">'+mealArt(activeRecipe)+'</div>':'')+'<div class="kicker">'+(r.ready?'Ready to eat':'Full recipe')+'</div><h2 id="recipe-title">'+r.name+'</h2><p class="secondary">'+r.time+' min active · '+kcal+' kcal · '+protein+' g protein · '+sodium+' mg sodium per serving'+(trims(activeRecipe,activeTrim)?' · trimmed for your target':'')+'</p>'+mealMacroRow(activeRecipe,activeTrim)+avoidNote(activeRecipe)+
 '<div class="actions"><button class="button" data-portion="-1" aria-label="Fewer servings" '+(portions===1?'disabled':'')+'>−</button><span class="pill" aria-live="polite">'+portions+' '+(portions===1?'serving':'servings')+'</span><button class="button" data-portion="1" aria-label="More servings" '+(portions===8?'disabled':'')+'>+</button>'+
 '<div class="batch-presets" role="group" aria-label="Bulk batch multiplier">'+[1,2,3].map(n=>'<button type="button" class="chip" data-portion-set="'+n+'" aria-pressed="'+(portions===n)+'">'+n+'×</button>').join('')+'</div>'+
 '<button class="button" type="button" data-fav-recipe="'+activeRecipe+'" aria-pressed="'+Boolean(favRecipes[activeRecipe])+'">'+svg('star')+(favRecipes[activeRecipe]?'Saved':'Save')+'</button>'+
 '<button class="button primary" type="button" data-cook-start>'+svg('cook')+'Cook mode</button></div>'+
 '<h3 class="recipe-heading">Ingredients</h3><ul class="ingredients">'+items.map(([key,g])=>'<li>'+g*portions+' g '+foods[key][0]+dryNote(key,g*portions)+'</li>').join('')+'</ul><h3>Method</h3>'+(portions>1&&!r.ready?'<p class="fine">Scale recipe water and piece counts by '+portions+'. Cook in batches to avoid crowding, and check doneness.</p>':'')+'<ol>'+r.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol><p class="fine">Nutrition is an estimate from standard food tables, especially for homemade dahi and paneer. Sodium excludes added salt. Use labels for packaged foods. All recipes are egg-free.</p>'+photoCredit(activeRecipe);
}
// Cook mode walks through a recipe one screen at a time: get ready with the ingredients, each step, then done.
// The screen stays on, timers keep running between steps, and steps can be read aloud.
const canSpeak=()=>'speechSynthesis'in globalThis&&typeof globalThis.SpeechSynthesisUtterance==='function';
function speak(text){
 if(!readAloud||!canSpeak())return;
 speechSynthesis.cancel();
 const line=new SpeechSynthesisUtterance(text);
 line.lang=document.documentElement.lang||'en';
 speechSynthesis.speak(line);
}
const stopSpeaking=()=>{if(canSpeak())speechSynthesis.cancel()};
const clockText=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
const stepMinutes=step=>step.match(/(\d+)(?:–\d+)?\s*(?:minutes|min)\b/)?.[1];
// The Today slot a recipe fills, so the last screen can tick it off.
// When the same dish fills two slots, the row it was opened from wins, then the first one not yet ticked off.
function todaySlotFor(id){
 const {ids,mealSlots,previousPlan}=dayPlan(today), entry=log[today]||{};
 const matches=mealSlots.filter((_,i)=>ids[i]===id).concat(datedAddOns(today,previousPlan).includes(id)?[addOnSlots[id]]:[]);
 // A recipe opened from a Today row ticks that row.
 if(matches.includes(cookSlot))return cookSlot;
 return matches.find(slot=>entry[slot]!=='done')??matches[0]??null;
}
function cookText(r,items){
 if(cookStep<0)return 'Get ready. You need '+items.map(([key,g])=>g*portions+' grams '+foods[key][0].toLowerCase()).join(', ')+'.';
 if(cookStep<r.steps.length)return 'Step '+(cookStep+1)+'. '+r.steps[cookStep];
 return 'All done. Enjoy your meal.';
}
function cookContent(r,items){
 const total=r.steps.length, at=cookStep=Math.max(-1,Math.min(cookStep,total));
 const ticks='<ul class="tick-list">'+items.map(([key,g],i)=>'<li><label><input type="checkbox" data-cook-tick="'+i+'"'+(cookTicks.has(i)?' checked':'')+'> <span>'+g*portions+' g '+foods[key][0]+dryNote(key,g*portions)+'</span></label></li>').join('')+'</ul>';
 const count='<small class="fine" data-cook-count>'+cookTicks.size+' of '+items.length+' ready</small>';
 const label=at<0?'Get ready':at<total?'Step '+(at+1)+' of '+total:'All done';
 const progress='<div class="cook-progress" role="progressbar" aria-label="Recipe progress" aria-valuemin="0" aria-valuemax="'+(total+1)+'" aria-valuenow="'+Math.min(at+2,total+1)+'" aria-valuetext="'+label+'">'+Array.from({length:total+1},(_,i)=>'<i'+(i<=at+1?' class="on"':'')+'></i>').join('')+'</div>';
 const timer=cookTimer?'<div class="cook-timer-bar">'+svg('timer')+'<span>Step '+(cookTimer.index+1)+' timer</span><strong role="timer" data-timer-bar>'+clockText(Math.max(0,Math.ceil((cookTimer.end-Date.now())/1000)))+'</strong><button type="button" class="button small" data-timer-stop>Stop</button></div>':'';
 let body;
 if(at<0){
  const eatBy=r.ready||r.breakfast?'':'<p class="eat-by">'+svg('timer')+'<span>Batch-cooking? Chill portions within 2 hours and eat them by <strong>'+dayDate.format(offset(dateFrom(today),3))+'</strong>, 3–4 days at most. Freeze the rest.</span></p>';
  body='<h3 class="cook-focus" tabindex="-1">Get your ingredients ready '+count+'</h3><p class="secondary">Tick each one off as you set it out. '+total+' step'+(total===1?'':'s')+', about '+r.time+' minutes.</p>'+ticks+eatBy;
 }else if(at<total){
  const minutes=stepMinutes(r.steps[at]);
  body='<p class="cook-step-text cook-focus" tabindex="-1">'+r.steps[at]+'</p>'+
   (minutes?'<div class="cook-timer"><button type="button" class="button" data-cook-timer="'+Number(minutes)*60+'" data-step-index="'+at+'">'+svg('timer')+(cookTimer?.index===at?'Restart':'Start')+' '+minutes+'-minute timer</button></div>':'')+
   '<details class="tips cook-ingredients"><summary>Ingredients '+count+'</summary>'+ticks+'</details>';
 }else{
  const slot=todaySlotFor(activeRecipe), done=slot!==null&&log[today]?.[slot]==='done';
  const name=slot===null?'':slot>workoutSlot?'add-on':slots[slot].toLowerCase();
  body='<p class="cook-step-text cook-focus" tabindex="-1">All done. Enjoy your meal.</p>'+
   (slot===null||done?'':'<button type="button" class="button primary" data-cook-eaten="'+slot+'">'+svg('check')+'Mark '+name+' as eaten</button>')+
   '<p class="secondary" id="cook-status" role="status">'+(done?capital(name)+' is ticked off on Today.':'')+'</p>';
 }
 return '<div class="cook-mode"><header class="cook-head"><div class="kicker">'+label+' · screen stays on</div><h2 id="recipe-title">'+r.name+'</h2>'+progress+
  '<div class="cook-tools">'+(canSpeak()?'<button type="button" class="chip" data-read-aloud aria-pressed="'+readAloud+'">'+svg('speaker')+'Read aloud</button>':'')+'<button type="button" class="chip" data-cook-stop>Full recipe</button></div></header>'+timer+
  '<div class="cook-body" data-cook-swipe>'+body+'</div>'+
  '<nav class="cook-nav" aria-label="Recipe steps"><button type="button" class="button" data-cook-go="-1"'+(at<0?' disabled':'')+'>Back</button>'+
  (at<total?'<button type="button" class="button primary" data-cook-go="1">'+(at<0?'Start cooking':at===total-1?'Finish':'Next step')+'</button>':'<button type="button" class="button primary" data-cook-close>Close</button>')+'</nav></div>';
}
// Moves between cook mode screens, keeps focus on the new content and reads it aloud when that's on.
function cookGo(change){
 const r=recipes[activeRecipe], next=Math.max(-1,Math.min(cookStep+change,r.steps.length));
 if(next===cookStep)return;
 cookStep=next;
 recipeContent();
 dialog.querySelector('.cook-focus')?.focus({preventScroll:true});
 dialog.scrollTop=0;
 speak(cookText(r,mealItems(activeRecipe,activeTrim)));
}
function stopCooking(){
 cooking=false;cookStep=-1;stopSpeaking();
 clearInterval(cookTimer?.interval);cookTimer=null;
 dialog.classList.remove('cooking');
 if(!focusSession)keepAwake(false);
}
function openRecipe(id,trim,trigger,cook=false,initialPortions=1){
 cancelDialogClose(dialog);
 activeRecipe=id;activeTrim=Boolean(trim);portions=Math.max(1,Math.min(8,Number(initialPortions)||1));cooking=cook;cookTicks=new Set();cookStep=-1;
 opener=trigger;
 recipeContent();
 dialog.scrollTop=0;
 dialog.classList?.remove?.('is-scrolled');
 if(!dialog.open)dialog.showModal();
 if(cook)keepAwake(true);
}
function runCookTimer(seconds,index){
 clearInterval(cookTimer?.interval);
 prepareChime();
 const end=Date.now()+seconds*1000;
 const tick=()=>{
  const left=Math.max(0,Math.ceil((end-Date.now())/1000));
  for(const label of document.querySelectorAll('[data-timer-bar]'))label.textContent=left?clockText(left):'Done';
  if(!left){clearInterval(cookTimer.interval);cookTimer=null;for(const button of document.querySelectorAll('[data-timer-stop]'))button.textContent='OK';chime();speak('Step '+(Number(index)+1)+' timer is done.')}
 };
 cookTimer={interval:setInterval(tick,250),index:Number(index),end};
 if(cooking){recipeContent();dialog.querySelector('[data-cook-timer]')?.focus({preventScroll:true})}
 tick();
}
function recordStatus(date,task,status){
 const entry={...(log[date]??{scheduleVersion:2})};
 if(status)entry[task]=status;
 else delete entry[task];
 if(Number(task)===0&&entry.scheduleVersion){
  if(status){
   const selected=dateFrom(date);
   entry.breakfastId=dayMenu(weekOf(selected),dayOf(selected),undefined,earlierEra(date)).ids[0];
  }else delete entry.breakfastId;
 }
 const mainField={1:'lunchId',3:'dinnerId'}[Number(task)];
 if(mainField&&entry.scheduleVersion){
  const selected=dateFrom(date);
  if(status==='done')entry[mainField]=idsFor(weekOf(selected),dayOf(selected),earlierEra(date))[Number(task)===1?1:2];
  else delete entry[mainField];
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
// Saves the workout mark for a date and swaps the button in place, keeping keyboard focus on it.
function setWorkoutDone(button,date,done){
 if(!recordStatus(date,workoutSlot,done?'done':null))return false;
 if(button?.isConnected!==false&&button?.outerHTML!==undefined){
  const holder=document.createElement('div');holder.innerHTML=finishButton(date,done,button.classList?.contains('primary'));
  const next=holder.firstElementChild;
  if(next&&button.replaceWith){button.replaceWith(next);next.focus?.()}
 }
 return true;
}
function saveSets(detail,date,key,sets){
 const next={...workoutSets,[date]:{...workoutSets[date],[key]:sets}};
 if(!save('ff-workout-sets',next)){
  warn('Your browser could not save this set log.');
  return false;
 }
 workoutSets=next;
 const history=detail?.querySelector('.set-history');
 if(history)history.innerHTML=setHistory(date,key);
 const count=document.querySelector('[data-set-count]');
 if(count)count.textContent=String(setCount(date));
 // Keep the page behind the sheet in step: the picture's caption and the Start button.
 const caption=main.querySelector('[data-lift-count="'+key+'"]'), panel=main.querySelector('[data-hero-panel="gym"]');
 if(caption)caption.textContent=String(caption.textContent||'').replace(/^\d+/,String(workingSets(sets).length));
 if(panel&&route()==='gym')panel.innerHTML=gymPanel();
 if(detail){
  const logged=(workoutSets[date]?.[key]||[]).length, dots=detail.querySelector('.set-dots');
  dots?.querySelectorAll('i').forEach((dot,i)=>dot.classList.toggle('on',i<logged));
  const plan=sessionPlan(date), at=plan.keys.indexOf(key), button=detail.querySelector('[data-set-save]');
  if(button)button.textContent=saveSetLabel(workingSets(sets).length,at>=0?plan.sets[at]:2);
  const rowDots=main.querySelector('[data-lift-sheet="'+key+'"] .set-dots');
  rowDots?.querySelectorAll('i').forEach((dot,i)=>dot.classList.toggle('on',i<logged));
 }
 return true;
}
function addMinutes(date,minutes){
 const current=checkins[date]?.minutes??0, next={...checkins,[date]:{...checkins[date],minutes:Math.min(1440,current+minutes)}};
 if(!save('ff-checkin',next)){warn('Your browser could not save your active minutes.');return false}
 checkins=next;
 return true;
}
// The rest timer runs in the floating bar and, during Focus Mode, inside the Apple Watch Ultra–style tick dock.
function speakCoach(text){
 if(voiceCoach!=='on'||!canSpeak())return;
 try{
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);
  u.lang=document.documentElement.lang||'en';
  u.rate=1.02;
  speechSynthesis.speak(u);
 }catch{}
}
function updateRest(){
 const remaining=Math.max(0,Math.ceil((restEnd-Date.now())/1000));
 const text=remaining?Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0'):'Go';
 const pct=Math.max(0,Math.min(1,restTotal>0?remaining/restTotal:0));
 const offset=String(100-Math.round(pct*100));
 const floatTime=document.querySelector('#rest-time');
 if(floatTime)rollDigits(floatTime,remaining?text:'Complete',true);
 document.querySelector('#rest-progress')?.setAttribute('stroke-dashoffset',offset);
 const inFocus=document.querySelector('#focus [data-focus-rest]');
 if(inFocus){
  inFocus.hidden=false;
  const phase=!remaining?'done':remaining<=10?'warn':'running';
  inFocus.dataset.state=phase;
  focusDialog.dataset.restPhase=phase==='running'?'calm':phase;
  const ft=inFocus.querySelector('.focus-rest-time');
  if(ft)rollDigits(ft,text,true);
  inFocus.querySelector('.focus-rest-progress')?.setAttribute('stroke-dashoffset',offset);
  const ticks=inFocus.querySelectorAll('[data-rest-ticks] i');
  if(ticks.length){
   const drained=Math.floor((1-pct)*ticks.length);
   ticks.forEach((bar,idx)=>bar.classList.toggle('dim',idx<drained));
  }
  const elEl=inFocus.querySelector('[data-focus-elapsed]');
  if(elEl&&focusSession)elEl.textContent=Math.max(0,Math.floor((Date.now()-focusSession.started)/60000))+'m';
  const setsEl=inFocus.querySelector('[data-focus-sets]');
  if(setsEl&&focusSession)setsEl.textContent=String(setCount(focusSession.date));
 }
 if(remaining>0&&remaining<=3&&remaining!==restLastBeep){
  restLastBeep=remaining;
  soundCue('tick');
 }
 if(!remaining){
  clearInterval(restInterval);
  restLastBeep=-1;
  document.querySelector('#rest-label').textContent='Rest complete';
  document.querySelector('#rest-timer').setAttribute('data-state','done');
  chime();
  if(focusSession&&!focusSession.summary){
   const nextLift=lifts[focusSession.keys[focusSession.index]];
   if(nextLift)speakCoach('Rest done. Next up: '+nextLift.name+'.');
  }
 }
}
// Zero-asset Web Audio harmonic soundscape: crisp crystal fifths, 3-2-1 countdown ticks, and tactile clicks.
function prepareChime(){
 try{chimeContext??=new (window.AudioContext||window.webkitAudioContext)();chimeContext.resume?.()}catch{}
}
function soundCue(kind='chime'){
 if(kind==='go'){try{navigator.vibrate?.([120,60,120])}catch{}}
 else if(kind==='tick'){try{navigator.vibrate?.(18)}catch{}}
 if(soundPref==='off'||!chimeContext)return;
 const now=Date.now();
 if(kind==='chime'&&now-lastChimeAt<700)return;
 if(kind==='chime')lastChimeAt=now;
 try{
  const ctx=chimeContext, t0=ctx.currentTime+.01;
  const playTone=(hz,delay,dur,vol,harm=true)=>{
   const g=ctx.createGain();
   g.gain.setValueAtTime(.0001,t0+delay);
   g.gain.linearRampToValueAtTime(vol,t0+delay+.012);
   g.gain.exponentialRampToValueAtTime(.0001,t0+delay+dur);
   g.connect(ctx.destination);
   const partials=harm?[[1,1],[2,.18],[3,.05]]:[[1,1]];
   for(const [mult,scale] of partials){
    const osc=ctx.createOscillator(), pg=ctx.createGain();
    osc.type='sine';osc.frequency.value=hz*mult;pg.gain.value=scale;
    osc.connect(pg).connect(g);
    osc.start(t0+delay);osc.stop(t0+delay+dur+.03);
   }
  };
  if(kind==='chime'){playTone(1046.5,0,.38,.13,true);playTone(1568,.085,.46,.11,true)}
  else if(kind==='go'){playTone(1318.5,0,.28,.15,true);playTone(1568,.1,.42,.13,true)}
  else if(kind==='tick'){playTone(880,0,.09,.1,false)}
  else if(kind==='tap'){playTone(520,0,.035,.06,false)}
 }catch{}
}
function chime(){soundCue('go')}
function runRest(){
 restLastBeep=-1;
 document.querySelector('#rest-label').textContent='Rest between sets';
 document.querySelector('#rest-timer').setAttribute('data-state','running');
 document.querySelector('#rest-timer').hidden=false;
 dockRestTimer();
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
function stopRest(){
 clearInterval(restInterval);
 restEnd=0;restLastBeep=-1;
 const bar=document.querySelector('#rest-timer');
 bar.hidden=true;
 if(bar.parentElement===sheet&&document.body)document.body.append(bar);
 const inFocus=document.querySelector('#focus [data-focus-rest]');
 if(inFocus)inFocus.hidden=true;
 delete focusDialog.dataset.restPhase;
}
function openWorkout(date){
 goToDate(dateKey(date));calScope.gym='day';
 location.hash='gym';
}
// Week 1 can start today or tomorrow. Records before the start stay in the calendar but do not count toward the program.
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
 refreshToday(dateKey(new Date()));
 if(route()!=='settings'&&start<=today){openWorkout(date);return}
 render(false,'[data-restart-program="'+(start>today?'tomorrow':'today')+'"]');
 document.querySelector('#program-status').textContent='Week 1 starts '+longDate.format(date)+'.';
}
dialog.setAttribute('aria-labelledby','recipe-title');
dialog.addEventListener('close',()=>{
 if(cooking)stopCooking();
 opener?.focus();
});
// Cook mode: swipe left or right on a step, or use the arrow keys, to move between steps.
let swipeStart=null;
dialog.addEventListener('touchstart',event=>{if(cooking&&event.target.closest('[data-cook-swipe]'))swipeStart=[event.touches[0].clientX,event.touches[0].clientY]},{passive:true});
dialog.addEventListener('touchend',event=>{
 if(!cooking||!swipeStart)return;
 const [x,y]=swipeStart, dx=event.changedTouches[0].clientX-x, dy=event.changedTouches[0].clientY-y;
 swipeStart=null;
 if(Math.abs(dx)>60&&Math.abs(dy)<45)cookGo(dx<0?1:-1);
},{passive:true});
dialog.addEventListener('keydown',event=>{
 if(!cooking||!['ArrowLeft','ArrowRight'].includes(event.key)||event.target.closest('input,textarea,select'))return;
 event.preventDefault();
 cookGo(event.key==='ArrowRight'?1:-1);
});
dialog.addEventListener('scroll',()=>dialog.classList?.toggle?.('is-scrolled',dialog.scrollTop>4),{passive:true});
dialog.addEventListener('cancel',e=>{e.preventDefault();closeRecipe()});
dialog.addEventListener('click',e=>{
 if(e.target!==dialog||cooking)return;
 const r=dialog.getBoundingClientRect();
 if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)closeRecipe();
});
sheet.addEventListener('scroll',()=>sheet.classList?.toggle?.('is-scrolled',sheet.scrollTop>4),{passive:true});
sheet.addEventListener('cancel',e=>{e.preventDefault();closeSheet()});
sheet.addEventListener('click',e=>{
 if(e.target!==sheet)return;
 const r=sheet.getBoundingClientRect();
 if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)closeSheet();
});
sheet.addEventListener('close',()=>{
 cancelDialogClose(sheet);
 sheet.classList?.remove?.('is-scrolled');
 activeSheet=null;
 document.body?.classList?.remove('sheet-open');
 dockRestTimer();
 if(typeof releaseAllFigures==='function'&&route()!=='gym'&&!focusSession)releaseAllFigures();
 unmountMuscleMap();
 clearPhotoUrls();
 const target=sheetFocusTarget?main.querySelector(sheetFocusTarget):null;
 sheetFocusTarget=null;
 if(target)target.focus({preventScroll:true});
 else if(sheetOpener?.isConnected)sheetOpener.focus();
});
// True 1:1 iOS interactive pull-to-dismiss with velocity flick detection and dynamic backdrop dimming.
function bindSheetPull(dlg,canPull,onDismiss){
 if(!dlg||typeof dlg.addEventListener!=='function')return;
 let drag=null;
 const reset=(animate=false)=>{
  if(!drag)return;
  drag=null;
  if(animate&&!reduceMotion()){
   dlg.style.transition='transform .32s var(--ease)';
   dlg.style.transform='';
   dlg.style.removeProperty('--sheet-drag-dim');
   setTimeout(()=>{if(!dlg.classList.contains('is-closing'))dlg.style.transition=''},340);
  }else{
   dlg.style.transition='';
   dlg.style.transform='';
   dlg.style.removeProperty('--sheet-drag-dim');
  }
 };
 const nowMs=()=>typeof performance!=='undefined'&&typeof performance.now==='function'?performance.now():Date.now();
 dlg.addEventListener('touchstart',e=>{
  if(!canPull()||dlg.scrollTop>0||e.touches.length!==1)return;
  if(e.target.closest('input[type="range"],canvas,[data-compare-stage]'))return;
  const t=e.touches[0];
  drag={x0:t.clientX,y0:t.clientY,prevY:t.clientY,prevT:nowMs(),dy:0,vy:0,engaged:false,locked:false};
 },{passive:true});
 dlg.addEventListener('touchmove',e=>{
  if(!drag||drag.locked||e.touches.length!==1)return;
  const t=e.touches[0], dx=t.clientX-drag.x0, dy=t.clientY-drag.y0;
  if(!drag.engaged){
   if(dy<0||dlg.scrollTop>0||(Math.abs(dx)>10&&Math.abs(dx)>=Math.abs(dy))){drag.locked=true;return}
   if(dy<=8)return;
   drag.engaged=true;
   dlg.style.transition='none';
  }
  const now=nowMs(), dt=Math.max(1,now-drag.prevT);
  drag.vy=(t.clientY-drag.prevY)/dt;
  drag.prevY=t.clientY;drag.prevT=now;
  drag.dy=Math.max(0,dy);
  dlg.style.transform='translate3d(0,'+Math.round(drag.dy)+'px,0)';
  const dim=Math.max(0.12,1-drag.dy/380);
  dlg.style.setProperty('--sheet-drag-dim',dim.toFixed(2));
 },{passive:true});
 dlg.addEventListener('touchcancel',()=>reset(false),{passive:true});
 dlg.addEventListener('touchend',()=>{
  if(!drag)return;
  const {engaged,dy,vy}=drag;
  if(!engaged){drag=null;return}
  const thresh=Math.max(80,Math.round((dlg.offsetHeight||320)*0.25));
  if(dy>thresh||(dy>28&&vy>0.4)){
   drag=null;
   if(reduceMotion()){onDismiss(true);return}
   dlg.style.transition='transform .2s cubic-bezier(.4,0,1,1)';
   dlg.style.transform='translate3d(0,100%,0)';
   dlg.style.setProperty('--sheet-drag-dim','0');
   setTimeout(()=>{
    dlg.style.transition='';dlg.style.transform='';dlg.style.removeProperty('--sheet-drag-dim');
    onDismiss(true);
   },200);
  }else reset(true);
 },{passive:true});
}
bindSheetPull(sheet,()=>true,immediate=>closeSheet(immediate));
bindSheetPull(dialog,()=>!cooking,immediate=>closeRecipe(immediate));
focusDialog.addEventListener('cancel',event=>{event.preventDefault();closeFocus()});
let focusSwipe=null;
focusDialog.addEventListener('touchstart',e=>{
 if(!focusSession||focusSession.summary||e.touches.length!==1)return;
 if(e.target.closest('input,button,canvas,details,select,textarea'))return;
 focusSwipe=[e.touches[0].clientX,e.touches[0].clientY];
},{passive:true});
focusDialog.addEventListener('touchend',e=>{
 if(!focusSwipe||!focusSession||focusSession.summary)return;
 const [x,y]=focusSwipe, dx=e.changedTouches[0].clientX-x, dy=e.changedTouches[0].clientY-y;
 focusSwipe=null;
 if(Math.abs(dx)>72&&Math.abs(dx)>Math.abs(dy)*1.5){
  const dir=dx<0?1:-1, next=focusSession.index+dir;
  if(next>=0&&next<focusSession.keys.length){focusSession.index=next;focusSession.flash='';renderFocus();soundCue('tap')}
 }
},{passive:true});
function focusCheckin(field){
 const existing=main.querySelector('#checkin [name="'+field+'"]');
 if(existing&&typeof existing.closest==='function'){
  for(let fold=existing.closest('details');fold;fold=fold.parentElement?.closest('details'))fold.open=true;
  existing.scrollIntoView?.({block:'center',behavior:reduceMotion()?'auto':'smooth'});
  existing.focus?.({preventScroll:true});
  return;
 }
 openSheet(todaySheet('checkin'),null,{type:'today',arg:'checkin'});
 const input=sheet.querySelector('[name="'+field+'"]');
 if(!input)return;
 if(typeof input.closest==='function')for(let fold=input.closest('details');fold;fold=fold.parentElement?.closest('details'))fold.open=true;
 input.scrollIntoView?.({block:'center',behavior:reduceMotion()?'auto':'smooth'});
 input.focus?.({preventScroll:true});
}
document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&e.target.id)opened.set(e.target.id,e.target.open)},true);
window.addEventListener('popstate',()=>{
 // Ignore the history step closeFocus() takes itself, so its closing animation can finish.
 if(!focusDialog.open||!focusSession)return;
 // Back closes the top sheet first and leaves the workout running.
 if(sheet.open){
  closeSheet(true);
  try{history.pushState({ffFocus:true},'',location.href);focusPushed=true}catch{}
  return;
 }
 closeFocus(true,true);
});
window.addEventListener('hashchange',()=>{
 closeSheet(true);
 closeRecipe(true);
 if(focusDialog.open)closeFocus(true,true);
 if(handleSync()){render(true);return}
 if(handleQuickAction())return;
 render(true);
 if(pendingCheckin){focusCheckin(pendingCheckin);pendingCheckin=null}
});
document.addEventListener('input',e=>{
 if(e.target.id==='search'){query=e.target.value;results()}
 if(e.target.dataset&&'foodSearch'in e.target.dataset){const box=sheet.querySelector('[data-food-results]');if(box)box.innerHTML=foodResults(e.target.value)}
 if(e.target.form?.dataset?.foodForm){const box=e.target.form.querySelector('[data-food-preview]');if(box)box.innerHTML=foodPreview(e.target.form.dataset.foodForm,Number(e.target.value))}
 if(e.target.id==='change-text')changeRequest=e.target.value;
 if(e.target.form?.id==='calorie-form'){
  document.querySelector('#calorie-result').textContent=calorieResult(caloriesFromForm(e.target.form));
 }
 if(e.target.name==='load'&&e.target.form?.dataset?.setLift){
  syncPlateBar(e.target.form,e.target.form.dataset.setLift,e.target.value);
 }
 if(e.target.dataset?.rulerRange){
  const name=e.target.dataset.rulerRange, val=e.target.value, wrap=e.target.closest('.dial-field');
  const num=wrap?.querySelector('input[name="'+name+'"]');
  if(num)num.value=val;
  const track=e.target.closest('[data-ruler]'), disp=wrap?.querySelector('[data-ruler-val]');
  if(disp&&track){
   const step=Number(track.dataset.step)||1;
   disp.textContent=numberText(Number(val),step<1?1:0)+' '+track.dataset.unit;
  }
 }
 // After the dial above has copied its value into the number field.
 if(e.target.form)saveFormDraft(e.target.form);
 if(e.target.form?.dataset?.toolsForm!==undefined){
  const fd=new FormData(e.target.form);
  const w=Number(fd.get('w'))||0, r=Math.max(1,Math.min(30,Number(fd.get('r'))||1)), bar=Number(fd.get('bar'))||0;
  const e1=w>0?w*(1+r/30):0, step=inLb()?2.5:1.25;
  const lad=sheet.querySelector('[data-tools-ladder]');
  if(lad)lad.innerHTML=[[1,1],[3,.93],[5,.87],[8,.8],[10,.75],[12,.7]].map(([rm,pct])=>'<div><span>'+rm+'RM</span><strong>'+(e1?numberText(e1*pct,1)+' '+loadUnit:'—')+'</strong></div>').join('');
  const pl=sheet.querySelector('[data-tools-plates]'), plates=platesPerSide(Math.max(0,w-bar));
  if(pl)pl.innerHTML=plates.length?'<span class="plate-label">Each side</span>'+plates.map(([p,t])=>'<i class="plate plate-'+t+'">'+p+'</i>').join(''):'<span class="fine">Enter weight above bar</span>';
  const wm=sheet.querySelector('[data-tools-warm]');
  if(wm)wm.innerHTML=[['45% · 8 reps',Math.max(step,roundTo(w*.45,step))],['70% · 5 reps',Math.max(step,roundTo(w*.7,step))],['85% · 2 reps',Math.max(step,roundTo(w*.85,step))]].map(([lbl,val])=>'<div><span>'+lbl+'</span><strong>'+numberText(val,val%1?1:0)+' '+loadUnit+'</strong></div>').join('');
 }
 if(e.target.dataset&&'compareSlider'in e.target.dataset){
  photoCompareSplit=Number(e.target.value)||50;
  const stage=e.target.closest('[data-compare-stage]');
  if(stage){
   const clip=stage.querySelector('.cmp-clip'), div=stage.querySelector('.cmp-divider');
   if(clip)clip.style.clipPath='inset(0 '+(100-photoCompareSplit)+'% 0 0)';
   if(div)div.style.left=photoCompareSplit+'%';
  }
 }
});
function syncPlateBar(form,key,val){
 if(equipmentOf(key)!=='smith'||!form)return;
 const bar=form.querySelector('[data-plate-bar="'+key+'"]');
 if(!bar)return;
 const num=Number(val), plates=Number.isFinite(num)&&num>0?platesPerSide(num):[];
 bar.hidden=!plates.length;
 bar.innerHTML=plates.length?'<span class="plate-label">Per side</span>'+plates.map(([w,tone])=>'<i class="plate plate-'+tone+'">'+w+'</i>').join(''):'';
}
function saveChoice(key,next,message){
 if(save(key,next))return true;
 warn(message);
 return false;
}
document.addEventListener('change',e=>{
 const {grocery,cookTick}=e.target.dataset;
 if(e.target.id==='goal-select'&&Object.hasOwn(goals,e.target.value)){
  const next=e.target.value, saved=save('ff-goal',next);
  if(saved){
   bodyGoal=next;
   applyPortions(bodyGoal==='lean');
   applyLabelValues(labelValues);
   // Leaning out starts with the protein bowl; the add-on can still be changed on the meal plan.
   if(bodyGoal==='lean'&&!leanAddOn(addOnIds())&&save('ff-addon','bowl'))addOn='bowl';
  }else warn('Your browser could not save your goal.');
  render(false,'#goal-select');
  if(saved)document.querySelector('#goal-status').textContent=bodyGoal==='lean'?'Lean-out portions and the protein dahi bowl are on. Meal totals and groceries use them now.':'Full portions are on, with about '+proteinPerKg()+' g of protein per kg. Your daily add-on stays as you chose it.';
 }
 if(e.target.id==='three-sets-select'&&['2','3'].includes(e.target.value)){
  const next=Number(e.target.value), saved=save('ff-three-sets',next);
  if(saved)threeSetsWeek=next;
  else warn('Your browser could not save when full sets start.');
  render(false,'#three-sets-select');
  if(saved)document.querySelector('#three-sets-status').textContent='The listed sets start in week '+threeSetsWeek+'.';
 }
 if(e.target.id==='unit-select'&&['kg','lb'].includes(e.target.value)){
  const saved=saveChoice('ff-load-unit',e.target.value,'Your browser could not save the weight units.');
  if(saved){loadUnit=e.target.value;updateProfile()}
  render(false,'#unit-select');
  if(saved)document.querySelector('#unit-status').textContent=inLb()?'All weights show in pounds (lb). Logged sets and weigh-ins convert automatically.':'All weights show in kilograms (kg).';
 }
 if(e.target.id==='trim-select'&&['auto','off'].includes(e.target.value)){
  if(saveChoice('ff-trim',e.target.value,'Your browser could not save auto trim.'))trimMode=e.target.value;
  render(false,'#trim-select');
 }
 if(e.target.id==='water-goal-select'){
  const ml=Number(e.target.value);
  if(Number.isInteger(ml)&&ml>=1000&&ml<=6000){
   const saved=saveChoice('ff-water-goal',ml,'Your browser could not save your water goal.');
   if(saved)waterGoalMl=ml;
   render(false,'#water-goal-select');
   if(saved)document.querySelector('#water-goal-status').textContent='Daily water goal set to '+(ml/1000).toFixed(1)+' L.';
  }
 }
 if(e.target.dataset.batchItem&&(Object.hasOwn(foods,e.target.dataset.batchItem)||(e.target.dataset.batchItem.startsWith('dish:')&&Object.hasOwn(recipes,e.target.dataset.batchItem.slice(5))))){
  const key=e.target.dataset.batchItem, next={...batchPrepLog,[week]:{...(batchPrepLog[week]||{})}};
  if(e.target.checked)next[week][key]=true;else delete next[week][key];
  if(!Object.keys(next[week]).length)delete next[week];
  if(saveChoice('ff-batch-prep',next,'Your browser could not save this batch prep item.'))batchPrepLog=next;
  render(false,'[data-batch-item="'+key+'"]');
  return;
 }
 if(e.target.id==='addon-select'&&Object.hasOwn(addOnPlans,e.target.value)){
  if(saveChoice('ff-addon',e.target.value,'Your browser could not save this add-on.'))addOn=e.target.value;
  render(false,'#addon-select');
 }
 if(e.target.id==='import-file'&&e.target.files?.[0])importBackup(e.target);
 if(e.target.id==='import-csv-file'&&e.target.files?.[0])importWorkoutCsv(e.target);
 if(e.target.dataset&&'photoInput'in e.target.dataset&&e.target.files?.[0]){
  const file=e.target.files[0];e.target.value='';
  photoStore.add({id:Date.now()+'-'+Math.random().toString(36).slice(2,7),date:today,pose:photoPose,weight:bodyWeight(),blob:file})
   .then(()=>{toast('Saved private '+photoPose+' photo on device.',{icon:'check',tone:'accent'});return renderPhotosSheet()})
   .catch(()=>toast('Could not store photo in this browser.'));
 }
 if(grocery){
  const listKey=groceryKey(), next={...groceries,[listKey]:{...groceries[listKey],[grocery]:e.target.checked}};
  if(save('ff-groceries',next)){
   groceries=next;
   const boxes=[...main.querySelectorAll('.grocery:not(.at-home) [data-grocery]')], count=main.querySelector('[data-grocery-count]');
   const ticked=boxes.filter(box=>box.checked).length, range=main.querySelector('[data-prep-range-sheet]')?.textContent||'';
   if(count)count.textContent=groceryCount(ticked,boxes.length);
   const hero=main.querySelector('.hp-groceries');
   if(hero)hero.outerHTML=groceryHero(ticked,boxes.length,range);
  }else{
   e.target.checked=Boolean(groceries[listKey]?.[grocery]);
   warn('Your browser could not save this checklist.');
  }
 }
 if(cookTick!==undefined){
  if(e.target.checked)cookTicks.add(Number(cookTick));else cookTicks.delete(Number(cookTick));
  const count=dialog.querySelector('[data-cook-count]');
  if(count)count.textContent=cookTicks.size+' of '+dialog.querySelectorAll('[data-cook-tick]').length+' ready';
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
 if(e.target.dataset.extraForm){
  e.preventDefault();
  const key=e.target.dataset.extraForm, values=new FormData(e.target), quick='quickForm'in e.target.dataset;
  const item={name:String(values.get('name')||'').trim()||(quick?'Quick add':''),kcal:Math.round(Number(values.get('kcal'))),protein:Math.round(Number(values.get('protein')||0)*10)/10};
  if(!validDate(key)||!validExtra(item))return extrasStatus('Enter a name, calories from 0 to 3,000 and protein from 0 to 300 g.');
  for(const field of ['carbs','fat','fiber']){const raw=values.get(field);if(raw!==null&&raw!=='')item[field]=Math.round(Number(raw)*10)/10}
  if(!validExtra(item))return extrasStatus('Check the carbs, fat and fibre values.');
  if(quick&&values.get('keep')){
   if(item.name==='Quick add')return extrasStatus('Give this food a name to save it.');
   const next={...savedFoods,['f'+Date.now().toString(36)]:item};
   if(!validSavedFoods(next))return extrasStatus('You can save up to 200 foods.');
   if(!saveChoice('ff-foods',next,'Your browser could not save this food.'))return;
   savedFoods=next;
  }
  if(quick){quickAdd(item);return}
  saveExtras(key,[...(extraLog[key]||[]),item],'[data-extra-form="'+key+'"] input[name=name]','Added '+item.name+'.');
  return;
 }
 if(e.target.dataset.foodForm&&foodEntry(e.target.dataset.foodForm)){
  e.preventDefault();
  const amount=Number(new FormData(e.target).get('amount')), item=amount>0?foodPortion(e.target.dataset.foodForm,amount):null;
  if(!item||!validExtra(item)){e.target.querySelector('[data-log-error]').textContent='Enter a smaller amount.';return}
  quickAdd(item);
  return;
 }
 if('aiMealForm'in e.target.dataset){
  e.preventDefault();
  const parsed=parseAiMeal(new FormData(e.target).get('ai'));
  if(!parsed){extrasStatus('Include calories (e.g. “450 kcal, 30g protein”).');return}
  quickAdd(parsed);
  return;
 }
 if('placeAdd'in e.target.dataset){
  e.preventDefault();
  const name=String(new FormData(e.target).get('name')||'').trim().slice(0,40);
  if(!name||gymPlaces.list.length>=8)return;
  const id='p'+Date.now().toString(36);
  const next={active:id,list:[...gymPlaces.list,{id,name,equipment:['dumbbell','machine','cable','smith','bodyweight']}]};
  if(saveChoice('ff-places',next,'Your browser could not save this place.')){
   gymPlaces=next;document.querySelector('#sheet-content').innerHTML=placesSheet();
   if(route()==='gym')render(false);
  }
  return;
 }
 if('muscleGoalsForm'in e.target.dataset){
  e.preventDefault();
  const fd=new FormData(e.target), next={};
  for(const g of setGroups){const n=Math.round(Number(fd.get(g)));if(Number.isInteger(n)&&n>=2&&n<=30)next[g]=n}
  if(saveChoice('ff-muscle-goals',next,'Your browser could not save muscle goals.')){
   muscleGoals=next;closeSheet();toast('Weekly muscle goals updated.',{icon:'check',tone:'accent'});
   if(route()==='progress')render(false);
  }
  return;
 }
 if(e.target.dataset.noteForm&&Object.hasOwn(lifts,e.target.dataset.noteForm)){
  e.preventDefault();
  const k=e.target.dataset.noteForm, text=String(new FormData(e.target).get('note')||'').trim();
  const next={...liftNotes};
  if(text)next[k]=text.slice(0,200);else delete next[k];
  if(saveChoice('ff-lift-notes',next,'Your browser could not save this setup note.')){
   liftNotes=next;
   toast(text?'Setup note pinned.':'Setup note cleared.',{icon:'pin',tone:'accent'});
   if(focusSession)renderFocus();else if(route()==='gym')render(false);
   document.querySelector('#sheet-content').innerHTML=liftHistorySheet(k);
  }
  return;
 }
 if(e.target.dataset.stackFill&&Object.hasOwn(lifts,e.target.dataset.stackFill)){
  e.preventDefault();
  const k=e.target.dataset.stackFill, fd=new FormData(e.target);
  const a=Number(fd.get('from')), b=Number(fd.get('to')), step=Number(fd.get('step'));
  if(!(a>0&&b>a&&step>0&&(b-a)/step<=59)){toast('Enter a valid range (up to 60 pins).');return}
  const pins=[];
  for(let v=a;v<=b+0.001&&pins.length<60;v+=step)pins.push(Math.round(fromUnit(v)*100)/100);
  const next={...weightStacks,[k]:pins};
  if(saveChoice('ff-stacks',next,'Your browser could not save this pin stack.')){
   weightStacks=next;
   toast('Saved '+pins.length+' pins for '+lifts[k].name+'.',{icon:'stack',tone:'accent'});
   document.querySelector('#sheet-content').innerHTML=weightStackSheet(k);
   if(route()==='gym')render(false);
  }
  return;
 }
 if(e.target.dataset.stackAdd&&Object.hasOwn(lifts,e.target.dataset.stackAdd)){
  e.preventDefault();
  const k=e.target.dataset.stackAdd, raw=Number(new FormData(e.target).get('pin'));
  if(!(raw>0&&raw<=loadMax()))return;
  const kg=Math.round(fromUnit(raw)*100)/100;
  const cur=[...(weightStacks[k]||[])];
  if(cur.length>=60){toast('Up to 60 pins per machine.');return}
  if(!cur.some(w=>Math.abs(w-kg)<0.05))cur.push(kg);
  cur.sort((x,y)=>x-y);
  const next={...weightStacks,[k]:cur};
  if(saveChoice('ff-stacks',next,'Your browser could not save this pin.')){
   weightStacks=next;
   document.querySelector('#sheet-content').innerHTML=weightStackSheet(k);
   if(route()==='gym')render(false);
  }
  return;
 }
 if(e.target.dataset.logForm&&Object.hasOwn(logFields,e.target.dataset.logForm)){e.preventDefault();saveLogField(e.target);return}
 const key=e.target.dataset.setLift;
 if(key&&lifts[key]){
  e.preventDefault();
  const date=e.target.dataset.workoutDate;
  const values=new FormData(e.target);
  const reps=Number(values.get('reps')), rawLoad=values.get('load');
  const kg=rawLoad===''||rawLoad===null?null:fromUnit(Number(rawLoad));
  const kindRaw=String(values.get('kind')||'');
  const entry=Object.hasOwn(setKinds,kindRaw)?{reps,kg,kind:kindRaw}:{reps,kg};
  if(!validSet(entry))return;
  // The first pull-up set fixes the day's type, so later choices never change how it was done.
  if(key==='pullUp'&&!pullUpLog[date]&&!(workoutSets[date]?.pullUp||[]).length){
   const next={...pullUpLog,[date]:pullUpType(date)};
   if(!saveChoice('ff-pullup-type',next,'Your browser could not save the pull-up type.'))return;
   pullUpLog=next;
  }
  const sets=[...(workoutSets[date]?.[key]||[]),entry];
  const marks=bestMarks(key,date,sets.filter(validSet)), best=marks[marks.length-1]?setLabel(key,entry,date):'';
  if('focusForm'in e.target.dataset){
   const effort=focusSession?.effort;
   if(!saveSets(null,date,key,sets))return;
   if(effort&&!saveEffort(date,key,effort))warn('Your browser could not save the effort.');
   afterFocusSet(key,best);
   return;
  }
  if(saveSets(e.target.closest('.lift'),date,key,sets)){
   if(best){soundCue('chime');toast('New PR · '+lifts[key].name,{subtitle:best,icon:'trophy',tone:'accent'})}
   else soundCue('tap');
   if(entry.kind!=='w')startRest(key);
  }
  return;
 }
 if(e.target.dataset.checkin){
  e.preventDefault();
  const date=e.target.dataset.checkin, status=e.target.querySelector('.checkin-status');
  if(!validDate(date))return;
  const values=new FormData(e.target), entry={};
  for(const key of Object.keys(checkinFields)){
   const raw=values.get(key);
   if(raw!==null&&raw!==''){
    const num=Number(raw);
    entry[key]=key==='weight'&&inLb()?Math.round(fromUnit(num)*100)/100:num;
   }
  }
  if(Object.hasOwn(entry,'systolic')!==Object.hasOwn(entry,'diastolic')){status.textContent='Enter both blood pressure numbers.';return}
  if(Object.keys(entry).length&&!validCheckin(entry)){status.textContent='Check the values. The top blood pressure number must be higher than the bottom one.';return}
  const next={...checkins};
  if(Object.keys(entry).length)next[date]=entry;
  else delete next[date];
  if(!save('ff-checkin',next)){status.textContent='This browser could not save your check-in.';return}
  clearFormDraft(e.target);
  checkins=next;
  render(false,'[data-checkin="'+date+'"] button[type="submit"]');
  const st=document.querySelector('[data-checkin="'+date+'"] .checkin-status');
  if(st)st.textContent=Object.keys(entry).length?checkinMessage(entry):'Check-in cleared.';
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
 if(e.target.id==='health-form'){
  e.preventDefault();
  saveHealth(e.target.querySelector('#health-text').value);
  return;
 }
 if(e.target.id==='equipment-form'){
  e.preventDefault();
  const values=new FormData(e.target), next={};
  for(const type of Object.keys(equipmentSteps)){
   const raw=values.get(type), number=raw===''||raw===null?NaN:Number(raw);
   if(Number.isFinite(number)&&number>0&&number<=(inLb()?45:20))next[type]=number;
  }
  // Kilogram and pound steps are kept apart, so switching units keeps both sets.
  const saved=save(inLb()?'ff-equipment-lb':'ff-equipment',next);
  if(saved){clearFormDraft(e.target);if(inLb())equipmentLb=next;else equipment=next}
  render(false,'#equipment-form button[type="submit"]');
  document.querySelector('#equipment-status').textContent=saved?'Equipment steps saved. Load suggestions use them now.':'This browser could not save your equipment steps.';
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
  if(saved){clearFormDraft(e.target);labelValues=next;applyLabelValues(labelValues)}
  document.querySelector('#label-status').textContent=saved?'Label values saved. Meal totals now use them.':'This browser could not save your label values.';
  return;
 }
 if (e.target.id !== 'profile-form') return;
 e.preventDefault();
 const values = new FormData(e.target);
 const rawWeight = metric(values.get('weight'));
 const nextProfile = {weight:rawWeight!==null?(inLb()?Math.round(fromUnit(rawWeight)*100)/100:rawWeight):null,height:metric(values.get('height'))};
 const status = document.querySelector('#profile-status');
 if (save('ff-profile', nextProfile)) {
  const nextAbout={};
  for(const field of ['birthYear','bodyFat']){const raw=values.get(field);if(raw!==null&&raw!=='')nextAbout[field]=Number(raw)}
  for(const field of ['sex','activity'])if(values.get(field))nextAbout[field]=values.get(field);
  const avoid=values.getAll?.('avoid')||[];
  if(avoid.length)nextAbout.avoid=avoid;
  profile = nextProfile;
  updateProfile();
  const kept=validAbout(nextAbout)&&save('ff-about',nextAbout);
  if(kept){about=nextAbout;clearFormDraft(e.target)}
  render(false,'#profile-form button[type="submit"]');
  document.querySelector('#profile-status').textContent = kept?'Profile saved on this device.':'Weight and height were saved. Check the other values.';
 } else {
  status.textContent = 'This browser could not save your profile.';
 }
});
function chooseLift(original,to,date){
 const swaps={...liftSwaps[date]};
 if(to===original)delete swaps[original];else swaps[original]=to;
 const next={...liftSwaps};
 if(Object.keys(swaps).length)next[date]=swaps;else delete next[date];
 if(!saveChoice('ff-lift-swaps',next,'Your browser could not save this swap.'))return;
 liftSwaps=next;
 closeSheet();
 if(focusSession?.date===date){Object.assign(focusSession,focusPlan(date));renderFocus()}
 if(route()==='gym')render(false);
}
let backPress=null;
document.addEventListener('pointerdown',e=>{
 const back=e.target.closest?.('.meal-card.flipped .face.back');
 backPress=back?{x:e.clientX,y:e.clientY,top:back.scrollTop,back}:null;
},{passive:true});
function backTap(e){
 const back=e.target.closest?.('.meal-card.flipped .face.back');
 if(!back||e.target.closest('button,a,input,select,textarea,label,summary'))return false;
 if(backPress&&(backPress.back!==back||Math.hypot(e.clientX-backPress.x,e.clientY-backPress.y)>10||Math.abs(back.scrollTop-backPress.top)>4))return false;
 if(String(window.getSelection?.()||'').trim())return false;
 const key=back.closest('[data-meal-card]')?.dataset.mealCard;
 if(key===undefined)return false;
 flipCard(key);
 return true;
}
document.addEventListener('click',e=>{
 const navLink=e.target.closest?.('.tabbar a,.sidebar nav a');
 if(navLink&&typeof navLink.getAttribute==='function'){
  const target=navLink.getAttribute('href')?.slice(1);
  if(target&&target===route()){
   e.preventDefault();
   // Tapping the current tab goes back to its first page, then to the top.
   if(target==='today'&&todayView!=='overview'){showTodayView('overview');return}
   // A calendar moved to another date or view comes back to today, the same on every tab.
   const kind=target;
   if(Object.hasOwn(calScope,kind)&&(calDate(kind)!==today||calScope[kind]!=='day')){goToDate(today);calScope[kind]='day';render(false);window.scrollTo?.(0,0);return}
   if(target==='progress'&&progressView!=='goal'){showProgressView('goal');return}
   tabScroll.set(target,0);
   window.scrollTo?.({top:0,behavior:reduceMotion()?'auto':'smooth'});
   return;
  }
 }
 const closeLink=e.target.closest?.('a[data-close-sheet-link]');
 if(closeLink&&closeLink.tagName==='A'){closeSheet(true);return}
 const button=e.target.closest('button');
 if(!button){backTap(e);return}
 const ds=button.dataset;
 if(ds.closeDialog==='sheet'){closeSheet();return}
 if(ds.closeDialog==='recipe'){closeRecipe();return}
 if('navBack'in ds){if(history.length>1)history.back();else location.hash='today';return}
 if(ds.recipe){if(sheet.open)closeSheet(true);openRecipe(ds.recipe,'trim'in ds,button);cookSlot=ds.todaySlot===undefined?null:Number(ds.todaySlot);return}
 if(ds.recipeBatch&&Object.hasOwn(recipes,ds.recipeBatch)){if(sheet.open)closeSheet(true);openRecipe(ds.recipeBatch,'trim'in ds,button,false,Number(ds.batchServings)||2);cookSlot=null;return}
 if(ds.cook){if(sheet.open)closeSheet(true);openRecipe(ds.cook,'trim'in ds,button,true);cookSlot=null;return}
 if('cookStart'in ds){cooking=true;cookTicks=new Set();cookStep=-1;recipeContent();keepAwake(true);dialog.scrollTop=0;dialog.querySelector('.cook-focus')?.focus({preventScroll:true});return}
 if('cookStop'in ds){stopCooking();recipeContent();dialog.querySelector('[data-cook-start]')?.focus();return}
 if(ds.cookGo){cookGo(Number(ds.cookGo));return}
 if('cookClose'in ds){closeRecipe();return}
 if('readAloud'in ds){
  readAloud=!readAloud;
  button.setAttribute('aria-pressed',String(readAloud));
  if(readAloud)speak(cookText(recipes[activeRecipe],mealItems(activeRecipe,activeTrim)));else stopSpeaking();
  return;
 }
 if('timerStop'in ds){clearInterval(cookTimer?.interval);cookTimer=null;recipeContent();dialog.querySelector('[data-cook-go="1"],[data-cook-close]')?.focus();return}
 if(ds.cookEaten!==undefined){
  const slot=ds.cookEaten;
  if(todaySlotFor(activeRecipe)===Number(slot)&&recordStatus(today,slot,'done')){
   render(false);
   // Swap the button for the message in place, so the status region announces it.
   dialog.querySelector('[data-cook-close]')?.focus();
   dialog.querySelector('[data-cook-eaten]')?.remove();
   const status=dialog.querySelector('#cook-status');
   if(status)status.textContent=capital(Number(slot)>workoutSlot?'add-on':slots[slot].toLowerCase())+' is ticked off on Today.';
  }
  return;
 }
 if(ds.cookTimer){runCookTimer(Number(ds.cookTimer),ds.stepIndex);return}
 if(ds.portion){portions+=Number(ds.portion);recipeContent();(dialog.querySelector('[data-portion="'+ds.portion+'"]:enabled')||dialog.querySelector('.close')).focus();return}
 if(ds.portionSet){portions=Math.max(1,Math.min(8,Number(ds.portionSet)||1));recipeContent();dialog.querySelector('[data-portion-set="'+portions+'"]')?.focus();return}
 if('openMenu'in ds){openSheet(menuSheet(),button);return}
 if(ds.flip){flipCard(ds.flip);return}
 if(ds.dot!==undefined){const carousel=main.querySelector('[data-carousel]');scrollToCard(carousel,carousel?.querySelectorAll('.meal-card')[Number(ds.dot)]);return}
 if(ds.mealView&&['cards','list'].includes(ds.mealView)){mealView=ds.mealView;closeSheet();render(false);return}
 if('mealOptions'in ds){openSheet(planOptionsSheet(),button,{type:'planOptions'});return}
 if(ds.calScope&&Object.hasOwn(calScopes,ds.calScope)&&Object.hasOwn(calScope,ds.calKind)){
  calScope[ds.calKind]=ds.calScope;closeSheet(true);soundCue('tap');
  render(false,'[data-cal-scope="'+ds.calScope+'"]');return;
 }
 if(ds.calDate&&validDate(ds.calDate)&&Object.hasOwn(calScope,ds.calKind)){
  goToDate(ds.calDate);soundCue('tap');
  if('calOpen'in ds){calScope[ds.calKind]='day';window.scrollTo?.(0,0)}
  render(false,'.cal [data-cal-date="'+ds.calDate+'"]');return;
 }
 if(ds.calStep&&Object.hasOwn(calScope,ds.calKind)){stepCalendar(ds.calKind,Number(ds.calStep));render(false,'[data-cal-step="'+ds.calStep+'"]');return}
 if('calToday'in ds){goToDate(today);render(false,'.cal [aria-current="date"]');return}
 if('planNutrition'in ds){openSheet(planNutritionSheet(),button,{type:'planNutrition'});return}

 if(ds.heroPick){selectHero(ds.heroPick,Number(ds.index));soundCue('tap');return}
 if(ds.mealDetail&&Object.hasOwn(recipes,ds.mealDetail)){openSheet(mealActionSheet(ds.mealDetail,ds.mealSlot,'trim'in ds),button);return}
 if(ds.weekStep){week=(week+4+Number(ds.weekStep))%4;render(false,'[data-week-step="'+ds.weekStep+'"]');return}
 if('weekPicker'in ds){openSheet(weekPickerSheet(),button);return}
 if('menuOptions'in ds){openSheet(menuOptionsSheet(),button);return}
 if((ds.menuDay??ds.menuBar)!==undefined){const d=Number(ds.menuDay??ds.menuBar);openSheet(menuDaySheet(week,d),button,{type:'menuDay',w:week,d});return}
 if('recipeFilterSheet'in ds){openSheet(recipeFilterSheet(),button);return}
 if(ds.recipeBrowse){
  if(ds.recipeBrowse==='all-browse'){recipeFilter='all';recipesAll=true}
  else{recipeFilter=ds.recipeBrowse;recipesAll=false}
  render(false,'#search');return;
 }
 if('recipeReset'in ds){query='';recipeFilter='all';recipesAll=false;render(false,'#search');return}
 if('prepRangeSheet'in ds){openSheet(prepRangeSheet(),button,{type:'prepRange'});return}
 if('prepOptions'in ds){openSheet(prepOptionsSheet(),button);return}
 if('gymOptions'in ds){const dId=dateKey(offset(gymMonday,gymDay));openSheet(gymOptionsSheet(dId),button,{type:'gymOptions',arg:dId});return}
 if(ds.liftSheet&&Object.hasOwn(lifts,ds.liftSheet)&&validDate(ds.workoutDate)){openSheet(liftDetailSheet(ds.liftSheet,ds.workoutDate),button,{type:'liftDetail',arg:ds.liftSheet,date:ds.workoutDate});return}
 if('suppGuides'in ds){openSheet(supplementGuidesSheet(),button);return}
 if('progressOptions'in ds){openSheet(progressOptionsSheet(),button,{type:'progressOptions'});return}
 if(ds.progressView){showProgressView(ds.progressView);soundCue('tap');return}
 if('trackerOptions'in ds){openSheet(trackerOptionsSheet(),button);return}
 if(ds.daySheet){openSheet(trackerDaySheet(ds.daySheet),button,{type:'trackerDay',arg:ds.daySheet});return}

 if(ds.settingsSheet){openSheet(settingsSheet(ds.settingsSheet),button,{type:'settings',arg:ds.settingsSheet});return}
 if(['1','3'].includes(ds.swapMeal)){openSheet(mealSwapSheet(Number(ds.swapMeal),...pickDay(ds)),button);return}
 if('swapBreakfast'in ds){openSheet(breakfastSheet(...pickDay(ds)),button);return}
 if(ds.weekBreakfast!==undefined&&/^[0-3]$/.test(ds.weekBreakfast)){openSheet(weekBreakfastSheet(Number(ds.weekBreakfast)),button);return}
 if(ds.copyWeek!==undefined&&/^[0-3]$/.test(ds.copyWeek)){copyMenuWeek(Number(ds.copyWeek));return}
 if(ds.resetWeek!==undefined&&/^[0-3]$/.test(ds.resetWeek)){resetMenuWeek(Number(ds.resetWeek));return}
 if('prepWeek'in ds){prepDays=7;if(sheet.open)closeSheet(false);location.hash='#prep';return}
 if(ds.pickFilter){
  const key=ds.pickFilter, list=sheet.querySelectorAll('.option-list .option');
  sheet.querySelectorAll('[data-pick-filter]').forEach(chip=>chip.setAttribute('aria-pressed',String(chip===button)));
  list.forEach(option=>{option.hidden=key!=='all'&&!option.dataset.tags.split(' ').includes(key)});
  sheet.querySelector('.pick-empty').hidden=[...list].some(option=>!option.hidden);
  return;
 }
 // After a pick, focus goes back to the button that opened the picker, wherever it was.
 const reopen=()=>{
  const o=sheetOpener?.dataset??{}, where=o.w!==undefined&&o.d!==undefined?'[data-w="'+o.w+'"][data-d="'+o.d+'"]':'';
  const back=o.weekBreakfast!==undefined?'[data-week-breakfast]':o.swapMeal?'[data-swap-meal="'+o.swapMeal+'"]'+where:'[data-swap-breakfast]'+where;
  closeSheet();render(false,back);
 };
 if(ds.chooseMeal&&validMain(ds.chooseMeal)&&['1','3'].includes(ds.slot)){
  const era=earlierEra(today), slot=Number(ds.slot), [w,d]=pickDay(ds), planned=currentMenus()[w].sets[cycle[d]][slot===1?1:2], next={...swaps[era].main};
  if(ds.chooseMeal===planned)delete next[mealSwapKey(w,d,slot)];else next[mealSwapKey(w,d,slot)]=ds.chooseMeal;
  if(saveChoice(swapStores[era][1],next,'Your browser could not save this meal swap.'))swaps[era].main=next;
  reopen();
  return;
 }
 if(ds.chooseBreakfast&&validBreakfast(ds.chooseBreakfast)){
  const era=earlierEra(today), [w,d]=pickDay(ds), next={...swaps[era].breakfast};
  // From Same breakfast every day, the pick covers all seven days of the menu week.
  for(const each of 'all'in ds?[0,1,2,3,4,5,6]:[d]){
   const planned=currentMenus()[w].sets[cycle[each]][0];
   if(ds.chooseBreakfast===planned)delete next[swapKey(w,each)];else next[swapKey(w,each)]=ds.chooseBreakfast;
  }
  if(saveChoice(swapStores[era][0],next,'Your browser could not save this meal swap.'))swaps[era].breakfast=next;
  reopen();
  return;
 }
 if('trimToggle'in ds){
  const next=trimMode==='auto'?'off':'auto';
  if(saveChoice('ff-trim',next,'Your browser could not save auto trim.'))trimMode=next;
  render(false,'[data-trim-toggle]');
  return;
 }
 if(ds.setAddon&&Object.hasOwn(addOnPlans,ds.setAddon)){
  if(saveChoice('ff-addon',ds.setAddon,'Your browser could not save this add-on.'))addOn=ds.setAddon;
  render(false,'#addon-select');
  return;
 }
 if(ds.pantry&&Object.hasOwn(foods,ds.pantry)){
  const next={...pantry};
  if(next[ds.pantry])delete next[ds.pantry];else next[ds.pantry]=true;
  if(saveChoice('ff-pantry',next,'Your browser could not save this pantry item.'))pantry=next;
  render(false,'[data-pantry="'+ds.pantry+'"]');
  return;
 }
 if('shareList'in ds){shareText(groceryText(),document.querySelector('#list-status'),'List shared.','List copied. Paste it into Notes or Reminders.');return}
 if('pasteHealth'in ds){pasteHealth();return}
 if(ds.addMinutes&&validDate(ds.date)){
  const minutes=Number(ds.addMinutes);
  if(addMinutes(ds.date,minutes)){button.disabled=true;button.textContent=minutes+' min logged'}
  return;
 }
 if(ds.focusStart&&validDate(ds.focusStart)){openFocus(ds.focusStart,ds.focusLift);return}
 if('focusClose'in ds){closeFocus();return}
 if('focusQueue'in ds&&focusSession){openSheet(focusQueueSheet(),button);return}
 if(ds.focusJump!==undefined&&focusSession){
  focusSession.index=Math.max(0,Math.min(focusSession.keys.length-1,Number(ds.focusJump)||0));
  focusSession.summary=false;focusSession.flash='';
  closeSheet();renderFocus();soundCue('tap');
  return;
 }
 if(ds.focusStep&&focusSession){
  const next=focusSession.index+Number(ds.focusStep);
  if(next>=focusSession.keys.length)focusSession.summary=true;
  else focusSession.index=Math.max(0,next);
  focusSession.flash='';
  renderFocus();
  focusDialog.querySelector('[data-focus-step="'+ds.focusStep+'"]:enabled,[data-focus-close]')?.focus();
  return;
 }
 if(ds.stepField){
  const form=button.closest('form'), input=form?.elements[ds.stepField];
  if(input){
   const key=form?.dataset?.setLift, dir=Number(ds.step)>0?1:-1;
   let nextVal;
   if(ds.stepField==='load'&&key&&weightStacks[key]?.length){
    const curKg=fromUnit(Number(input.value)||0), snapped=stackStep(key,curKg,dir);
    nextVal=snapped!==null?Number(loadValue(snapped)):(Number(input.value)||0)+Number(ds.step);
   }else{
    nextVal=(Number(input.value)||0)+Number(ds.step);
   }
   input.value=String(Math.max(Number(input.min)||0,Math.round(nextVal*100)/100));
   if(ds.stepField==='load'&&key)syncPlateBar(form,key,input.value);
   soundCue('tap');
  }
  return;
 }
 if(ds.setUnit&&['kg','lb'].includes(ds.setUnit)){
  if(ds.setUnit!==loadUnit&&saveChoice('ff-load-unit',ds.setUnit,'Your browser could not save the weight units.')){
   loadUnit=ds.setUnit;
   updateProfile();
   render(false,'[data-set-unit="'+loadUnit+'"]');
   toast(inLb()?'Switched all weights to pounds (lb)':'Switched all weights to kilograms (kg)',{icon:'gym',tone:'accent'});
  }
  return;
 }
 if(ds.setKind!==undefined){
  const k=ds.setKind, form=button.closest('form');
  if(focusSession&&'focusForm'in (form?.dataset||{}))focusSession.kind=k;
  if(form){
   const hidden=form.elements.kind;if(hidden)hidden.value=k;
   form.querySelectorAll('[data-set-kind]').forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.setKind===k)));
   const hint=form.querySelector('[data-kind-hint]');
   if(hint){
    const note=k&&setKindNotes[k]||'';
    hint.textContent=note;
    hint.hidden=!note;
   }
  }
  return;
 }
 if(ds.fillLast!==undefined){
  const form=button.closest('form');
  if(form){
   if(form.elements.reps)form.elements.reps.value=ds.fillLast;
   if(form.elements.load&&ds.fillLoad!==undefined){
    form.elements.load.value=ds.fillLoad;
    if(form.dataset.setLift)syncPlateBar(form,form.dataset.setLift,ds.fillLoad);
   }
   form.elements.reps?.focus();
   soundCue('tap');
  }
  return;
 }
 if(ds.liftHistory&&Object.hasOwn(lifts,ds.liftHistory)){
  openSheet(liftHistorySheet(ds.liftHistory,ds.workoutDate||today),button);
  return;
 }
 if(ds.openStack&&Object.hasOwn(lifts,ds.openStack)){
  openSheet(weightStackSheet(ds.openStack),button);
  return;
 }
 if(ds.stackDel&&Object.hasOwn(lifts,ds.stackDel)){
  const k=ds.stackDel, idx=Number(ds.stackIdx), cur=[...(weightStacks[k]||[])].sort((a,b)=>a-b);
  cur.splice(idx,1);
  const next={...weightStacks};
  if(cur.length)next[k]=cur;else delete next[k];
  if(saveChoice('ff-stacks',next,'Your browser could not update this stack.')){
   weightStacks=next;
   document.querySelector('#sheet-content').innerHTML=weightStackSheet(k);
   if(route()==='gym')render(false);
  }
  return;
 }
 if(ds.stackClear&&Object.hasOwn(lifts,ds.stackClear)){
  const k=ds.stackClear, next={...weightStacks};
  delete next[k];
  if(saveChoice('ff-stacks',next,'Your browser could not clear this stack.')){
   weightStacks=next;
   document.querySelector('#sheet-content').innerHTML=weightStackSheet(k);
   if(route()==='gym')render(false);
  }
  return;
 }
 if('voiceToggle'in ds){
  const next=voiceCoach==='on'?'off':'on';
  if(saveChoice('ff-voice',next,'Your browser could not save voice coaching.'))voiceCoach=next;
  if(voiceCoach==='on')speakCoach('Voice rest cue on.');
  toast(voiceCoach==='on'?'Voice rest cue on':'Voice rest cue muted',{icon:voiceCoach==='on'?'speaker':'mute',tone:'accent'});
  if(focusSession)renderFocus();
  return;
 }
 if(ds.holdStart&&Object.hasOwn(lifts,ds.holdStart)){startHold(ds.holdStart,ds.holdGoal,button);return}
 if('holdStop'in ds){stopHold(true);return}
 if(ds.nudgeRest){
  const now=Date.now(), delta=Number(ds.nudgeRest)*1000;
  restEnd=Math.max(now+1000,(restEnd||now)+delta);
  restTotal=Math.max(restTotal,Math.ceil((restEnd-now)/1000));
  runRest();
  return;
 }
 if('openPlaces'in ds){openSheet(placesSheet(),button);return}
 if(ds.placePreset){
  const p=placePresets.find(x=>x.id===ds.placePreset);
  if(p&&!gymPlaces.list.some(x=>x.id===p.id)){
   const next={active:p.id,list:[...gymPlaces.list,{...p,equipment:[...p.equipment]}]};
   if(saveChoice('ff-places',next,'Your browser could not save this place.')){gymPlaces=next;document.querySelector('#sheet-content').innerHTML=placesSheet();if(route()==='gym')render(false)}
  }
  return;
 }
 if(ds.placeUse!==undefined){
  const next={...gymPlaces,active:ds.placeUse||null};
  if(saveChoice('ff-places',next,'Your browser could not switch place.')){gymPlaces=next;document.querySelector('#sheet-content').innerHTML=placesSheet();if(route()==='gym')render(false)}
  return;
 }
 if(ds.placeDel){
  const list=gymPlaces.list.filter(p=>p.id!==ds.placeDel);
  const next={active:gymPlaces.active===ds.placeDel?null:gymPlaces.active,list};
  if(saveChoice('ff-places',next,'Your browser could not delete this place.')){gymPlaces=next;document.querySelector('#sheet-content').innerHTML=placesSheet();if(route()==='gym')render(false)}
  return;
 }
 if(ds.placeEq){
  const [pid,eq]=ds.placeEq.split(':');
  const list=gymPlaces.list.map(p=>{
   if(p.id!==pid)return p;
   const has=p.equipment.includes(eq), nextEq=has?p.equipment.filter(x=>x!==eq):[...p.equipment,eq];
   return {...p,equipment:nextEq};
  });
  const next={...gymPlaces,list};
  if(saveChoice('ff-places',next,'Your browser could not update equipment.')){gymPlaces=next;document.querySelector('#sheet-content').innerHTML=placesSheet()}
  return;
 }
 if('openTools'in ds){openSheet(toolsSheet(),button);return}
 if('openMuscleGoals'in ds){openSheet(muscleGoalsSheet(),button);return}
 if(ds.atlasMode&&['volume','recovery'].includes(ds.atlasMode)){
  muscleMapMode=ds.atlasMode;
  render(false,'[data-atlas-mode="'+muscleMapMode+'"]');
  return;
 }
 if(ds.atlasYaw!==undefined){
  muscleMapSpin=false;muscleMapYaw=Number(ds.atlasYaw)||0;
  muscleMapInst?.draw(muscleHeatArray(muscleMapMode),muscleMapMode,muscleMapYaw);
  main.querySelector('[data-atlas-spin]')?.setAttribute('aria-pressed','false');
  return;
 }
 if('atlasSpin'in ds){
  muscleMapSpin=!muscleMapSpin;
  button.setAttribute('aria-pressed',String(muscleMapSpin));
  mountMuscleMap();
  return;
 }
 if(ds.atlasFocus&&setGroups.includes(ds.atlasFocus)){
  muscleMapFocus=muscleMapFocus===ds.atlasFocus?null:ds.atlasFocus;
  if(muscleMapFocus==='Back')muscleMapYaw=198;
  else if(muscleMapFocus==='Chest'||muscleMapFocus==='Core')muscleMapYaw=18;
  render(false,'[data-atlas-focus="'+ds.atlasFocus+'"]');
  return;
 }
 if(ds.liftMetric&&['load','e1rm'].includes(ds.liftMetric)){
  liftMetric=ds.liftMetric;
  render(false,'[data-lift-metric="'+liftMetric+'"]');
  return;
 }
 if(ds.dayOffSheet&&validDate(ds.dayOffSheet)){openSheet(dayOffSheet(ds.dayOffSheet),button);return}
 if(ds.setDayOff&&validDate(ds.setDayOff)&&Object.hasOwn(dayOffLabels,ds.offReason)){
  const next={...daysOff};
  if(next[ds.setDayOff]===ds.offReason)delete next[ds.setDayOff];else next[ds.setDayOff]=ds.offReason;
  if(saveChoice('ff-days-off',next,'Your browser could not save day-off pass.')){
   daysOff=next;closeSheet();render(false);
   toast(daysOff[ds.setDayOff]?'Streak protected ('+dayOffLabels[daysOff[ds.setDayOff]]+').':'Day-off pass cleared.',{icon:'streak',tone:'accent'});
  }
  return;
 }
 if(ds.toggleRuler){
  const wrap=button.closest('.dial-field')?.querySelector('[data-ruler-wrap="'+ds.toggleRuler+'"]');
  if(wrap){
   const show=wrap.hidden;
   wrap.hidden=!show;
   button.setAttribute('aria-pressed',String(show));
  }
  return;
 }
 if(ds.feelStar&&validDate(ds.feelDate)){
  const rect=button.getBoundingClientRect?.(), n=Number(ds.feelStar);
  const half=rect&&rect.width>0&&e.clientX&&e.clientX<rect.left+rect.width/2;
  const val=half?n-0.5:n, cur=sessionFeel[ds.feelDate]||{};
  const nextEntry={...cur};
  if(nextEntry.stars===val)delete nextEntry.stars;else nextEntry.stars=val;
  const next={...sessionFeel};
  if(Object.keys(nextEntry).length)next[ds.feelDate]=nextEntry;else delete next[ds.feelDate];
  if(saveChoice('ff-session-feel',next,'Your browser could not save session rating.')){sessionFeel=next;soundCue('tap');if(focusSession)renderFocus()}
  return;
 }
 if(ds.feelStrain&&validDate(ds.feelDate)){
  const val=Number(ds.feelStrain), cur=sessionFeel[ds.feelDate]||{};
  const nextEntry={...cur};
  if(nextEntry.strain===val)delete nextEntry.strain;else nextEntry.strain=val;
  const next={...sessionFeel};
  if(Object.keys(nextEntry).length)next[ds.feelDate]=nextEntry;else delete next[ds.feelDate];
  if(saveChoice('ff-session-feel',next,'Your browser could not save session strain.')){sessionFeel=next;soundCue('tap');if(focusSession)renderFocus()}
  return;
 }
 if('breathToggle'in ds){toggleBreath();return}
 if('shareSessionCard'in ds&&focusSession){
  const date=focusSession.date, sets=focusSession.keys.flatMap(k=>loggedSets(date,k).map(s=>[k,s]));
  const reps=sets.reduce((s,[,x])=>s+x.reps,0);
  const kgTotal=sets.reduce((s,[k,x])=>s+(k==='pullUp'||!(x.kg>0)?0:x.kg*x.reps),0);
  const mins=Math.max(1,Math.round((Date.now()-focusSession.started)/60000));
  exportCardPng({
   kicker:dayDate.format(dateFrom(date)),
   title:'Session Complete',
   subtitle:workoutForDate(dateFrom(date)).name,
   stats:[[sets.length,'Hard sets'],[reps,'Total reps'],[Math.round(unitOf(kgTotal)).toLocaleString()+' '+loadUnit,'Tonnage'],[mins+' min','Duration']],
   footer:focusSession.bests.length?focusSession.bests.length+' NEW PERSONAL '+(focusSession.bests.length===1?'BEST':'BESTS'):tonnageCompare(kgTotal),
   filename:'pulse-and-plates-workout-'+date+'.png'
  });
  return;
 }
 if('openRecap'in ds){recapIndex=0;openSheet(recapSheet(),button);return}
 if(ds.recapSlide!==undefined){recapIndex=Number(ds.recapSlide)||0;document.querySelector('#sheet-content').innerHTML=recapSheet();return}
 if('shareRecapCard'in ds){
  const r=monthlyRecapData();
  exportCardPng({
   kicker:'30-Day Recap',
   title:'Pulse & Plates',
   subtitle:fmt.format(dateFrom(today)),
   stats:[[r.workouts,'Workouts'],[r.vol.toLocaleString()+' '+loadUnit,'Lifted'],[r.sets,'Hard sets'],[r.streak+' d','Streak']],
   footer:r.topMuscle?'Top muscle: '+r.topMuscle[0]+' ('+Math.round(r.topMuscle[1])+' sets)':'Keep showing up',
   filename:'pulse-and-plates-recap-'+today+'.png'
  });
  return;
 }
 if('openPhotos'in ds){openPhotosSheet(button);return}
 if(ds.photoPose&&['front','side','back'].includes(ds.photoPose)){photoPose=ds.photoPose;renderPhotosSheet();return}
 if(ds.photoDel){photoStore.remove(ds.photoDel).then(()=>renderPhotosSheet());return}
 if('exportCsv'in ds){exportWorkoutCsv();return}
 if('soundToggle'in ds){
  const next=soundPref==='on'?'off':'on';
  if(saveChoice('ff-sound',next,'Your browser could not save audio preference.'))soundPref=next;
  if(soundPref==='on'){prepareChime();soundCue('chime')}
  render(false,'[data-sound-toggle]');
  return;
 }
 if(ds.swapLift&&Object.hasOwn(lifts,ds.swapLift)&&validDate(ds.workoutDate)){openSheet(liftSwapSheet(ds.swapLift,ds.workoutDate),button);return}
 if(ds.chooseLift&&Object.hasOwn(lifts,ds.original)&&(ds.chooseLift===ds.original||swapOptions(ds.original).includes(ds.chooseLift))&&validDate(ds.workoutDate)){
  chooseLift(ds.original,ds.chooseLift,ds.workoutDate);
  return;
 }
 if(ds.effort&&Object.hasOwn(efforts,ds.effort)&&focusSession){
  focusSession.effort=focusSession.effort===ds.effort?null:ds.effort;
  for(const chip of focusDialog.querySelectorAll('[data-effort]'))chip.setAttribute('aria-pressed',String(chip.dataset.effort===focusSession.effort));
  return;
 }
 if(ds.todaySheet&&['checkin','extras','weekly','watch'].includes(ds.todaySheet)){
  openSheet(todaySheet(ds.todaySheet),button,{type:'today',arg:ds.todaySheet});
  return;
 }
 if('logOpen'in ds){
  logStatus='';
  openSheet(logSheet(),sheet.open?null:button,{type:'log'});
  return;
 }
 if(ds.logField&&Object.hasOwn(logFields,ds.logField)){
  openSheet(logFieldSheet(ds.logField),null);
  const input=sheet.querySelector('form input:not([type=hidden])');
  if(ds.logField==='bp')input?.focus?.();else sheet.querySelector('form button[type=submit]')?.focus?.();
  return;
 }
 if('logWorkoutStart'in ds){
  closeSheet(true);
  goToDate(today);calScope.gym='day';
  // pushState fires no hashchange, which would close Focus Mode again.
  if(route()!=='gym')try{history.pushState(null,'','#gym')}catch{location.hash='gym'}
  render(true);
  if(sessionPlan(today).keys.length)openFocus(today);
  return;
 }
 if(ds.todayView){showTodayView(ds.todayView);soundCue('tap');return}
 if(ds.longevityPillar){
  const tip=button.closest('.ah-longevity')?.querySelector('[data-lon-tip]');
  if(tip)tip.textContent=ds.longevityPillar;
  button.closest('.lon-grid')?.querySelectorAll('.lon-chip').forEach(c=>c.classList.toggle('is-picked',c===button));
  soundCue('tap');
  return;
 }
 if(ds.sheetCheckin){
  focusCheckin(ds.sheetCheckin);
  return;
 }
 if(ds.sleepBar){
  const tip=button.closest('.ah-sleep')?.querySelector('[data-sleep-tip]');
  if(tip){tip.textContent=ds.sleepBar;tip.hidden=false}
  button.closest('.ah-sleep-bars')?.querySelectorAll('.ah-sleep-col').forEach(b=>b.classList.toggle('is-picked',b===button));
  soundCue('tap');
  return;
 }
 if(ds.vitalDot){
  const tip=button.closest('.ah-vitals')?.querySelector('[data-vital-tip]');
  if(tip){tip.textContent=ds.vitalDot;tip.hidden=false}
  button.closest('.ah-v-dots')?.querySelectorAll('.ah-v-dot-col').forEach(b=>b.classList.toggle('is-picked',b===button));
  soundCue('tap');
  return;
 }
 if(ds.dismissAlert){
  dismissedAlert=ds.dismissAlert;
  render(false);
  return;
 }
 if(ds.prepView){prepView=ds.prepView==='batch'?'batch':'list';render(false,'[data-prep-view="'+prepView+'"]');return}
 if('openBulkPrep'in ds){
  closeSheet();
  week=weekOf(dateFrom(today));prepStart=dayOf(dateFrom(today));prepDays=3;prepView='batch';
  if(route()==='prep')render(false);else location.hash='#prep';
  return;
 }
 if(ds.prepStart!==undefined&&/^[0-6]$/.test(ds.prepStart)){
  prepStart=Number(ds.prepStart);
  render(false,'[data-prep-start="'+prepStart+'"]');
  return;
 }
 if('prepStartToday'in ds){
  week=weekOf(dateFrom(today));prepStart=dayOf(dateFrom(today));
  render(false,'[data-prep-start="'+prepStart+'"]');
  return;
 }
 if('bulkRepeat'in ds){bulkRepeatWindow();return}
 if('shareBatch'in ds){shareText(batchText(),document.querySelector('#batch-status'),'Prep plan shared.','Prep plan copied. Paste it into Notes or Reminders.');return}
 if('groceryClear'in ds){
  const listKey=groceryKey(), next={...groceries};
  delete next[listKey];
  if(saveChoice('ff-groceries',next,'Your browser could not clear checked items.')){
   groceries=next;render(false,'[data-share-list]');
   toast('Cleared checked grocery items.');
  }
  return;
 }
 if('quickAdd'in ds){openSheet(quickAddSheet(),button);return}
 if(ds.foodPick&&foodEntry(ds.foodPick)){openSheet(foodSheet(ds.foodPick),button);return}
 if(ds.foodDelete&&Object.hasOwn(savedFoods,ds.foodDelete)){
  const next={...savedFoods};delete next[ds.foodDelete];
  if(saveChoice('ff-foods',next,'Your browser could not remove this food.')){savedFoods=next;openSheet(quickAddSheet(),button);toast('Removed from your foods. Days you logged it keep it.')}
  return;
 }
 if(ds.goalGroup&&setGroups.includes(ds.goalGroup)){
  goalGroup=ds.goalGroup;render(false,'.goal-groups [data-goal-group="'+goalGroup+'"]');
  document.querySelector('#goal-chart-title')?.scrollIntoView?.({block:'start',behavior:reduceMotion()?'auto':'smooth'});
  return;
 }
 if(ds.quickPreset){
  const preset=quickPresets.find(([id])=>id===ds.quickPreset);
  if(preset)quickAdd({name:preset[1],kcal:preset[3],protein:preset[4]});
  return;
 }
 if(ds.waterAdd){
  const ml=Math.max(0,Math.min(10000,(waterLog[today]?.ml||0)+Number(ds.waterAdd)));
  if(saveWater({ml}))render(false,ml>0?'[data-water-add="'+ds.waterAdd+'"]':'[data-water-add="250"]');
  return;
 }
 if(ds.recipeFilter){
  recipeFilter=ds.recipeFilter;recipesAll=recipeFilter==='all';
  closeSheet();render(false,'#search');
  return;
 }
 if(ds.favRecipe&&Object.hasOwn(recipes,ds.favRecipe)){
  const next={...favRecipes};
  if(next[ds.favRecipe])delete next[ds.favRecipe];else next[ds.favRecipe]=true;
  if(saveChoice('ff-favs',next,'Your browser could not save favorite recipes.'))favRecipes=next;
  if(dialog.open&&activeRecipe===ds.favRecipe)recipeContent();
  render(false,'[data-fav-recipe="'+ds.favRecipe+'"]');
  return;
 }
 if('batchClear'in ds){
  const next={...batchPrepLog};
  delete next[week];
  if(saveChoice('ff-batch-prep',next,'Your browser could not clear batch prep ticks.'))batchPrepLog=next;
  render(false,'[data-prep-view="batch"]');
  return;
 }
 if('refreshCache'in ds){
  const status=document.querySelector('#cache-status');
  if('serviceWorker'in navigator){
   if(status)status.textContent='Checking for updates…';
   navigator.serviceWorker.getRegistration().then(reg=>reg?reg.update():null).then(reg=>{
    if(status)status.textContent=updateReady?'A new version is ready. Tap Reload, or close and reopen the app.':reg&&(reg.installing||reg.waiting)?'New version found. Downloading; tap Reload when it appears.':'You have the latest version, v'+appVersion+'.';
   }).catch(()=>{if(status)status.textContent='Offline or unable to reach the server right now.'});
  }else if(status)status.textContent='Offline cache v'+appVersion+' (service worker unavailable in this browser).';
  return;
 }
 if('reloadApp'in ds){location.reload();return}
 if('creatine'in ds){
  if(saveWater({creatine:!waterLog[today]?.creatine}))render(false,'[data-creatine]');
  return;
 }
 if(ds.supp&&Object.hasOwn(supplementChecks,ds.supp)){
  const next={...supps};
  if(next[ds.supp])delete next[ds.supp];else next[ds.supp]=true;
  if(saveChoice('ff-supps',next,'Your browser could not save your supplements.'))supps=next;
  render(false,'[data-supp="'+ds.supp+'"]');
  return;
 }
 if(ds.expressToggle&&validDate(ds.expressToggle)){
  const next={...expressLog};
  if(next[ds.expressToggle])delete next[ds.expressToggle];else next[ds.expressToggle]=true;
  if(saveChoice('ff-express',next,'Your browser could not save Express mode.'))expressLog=next;
  render(false,'[data-express-toggle]');
  return;
 }
 if(ds.travelToggle&&validDate(ds.travelToggle)){
  const next={...reschedule};
  if(next[ds.travelToggle]==='travel')delete next[ds.travelToggle];else next[ds.travelToggle]='travel';
  saveReschedule(next);
  render(false,'[data-travel-toggle]');
  return;
 }
 if(ds.shiftWeek&&validDate(ds.shiftWeek)){
  if(shiftWeek(ds.shiftWeek)){gymDay=dayOf(dateFrom(today));gymMonday=mondayOf(dateFrom(today))}
  render(false,'#workout-title');
  return;
 }
 if(ds.travelToday&&validDate(ds.travelToday)){
  saveReschedule({...reschedule,[ds.travelToday]:'moved',[today]:'travel'});
  render(false,'#workout-title');
  return;
 }
 if('undoShift'in ds){
  const monday=dateKey(mondayOf(dateFrom(today))), sunday=dateKey(offset(mondayOf(dateFrom(today)),6));
  const next=Object.fromEntries(Object.entries(reschedule).filter(([key])=>key<monday||key>sunday||setCount(key)>0||log[key]?.[workoutSlot]==='done'));
  saveReschedule(next);
  render(false,'#workout-title');
  return;
 }
 if(ds.themeChoice&&Object.hasOwn(themes,ds.themeChoice)){
  if(!save('ff-theme',ds.themeChoice)){const status=document.querySelector('#theme-status');if(status)status.textContent='Your browser could not save the appearance.';return}
  theme=ds.themeChoice;applyTheme();
  render(false,'[data-theme-choice="'+theme+'"]');
  return;
 }
 if(ds.glassChoice&&Object.hasOwn(glassModes,ds.glassChoice)){
  if(!save('ff-glass',ds.glassChoice)){const status=document.querySelector('#glass-status');if(status)status.textContent='Your browser could not save Liquid Glass preference.';return}
  glassMode=ds.glassChoice;applyTheme();
  render(false,'[data-glass-choice="'+glassMode+'"]');
  const st=document.querySelector('#glass-status');
  if(st)st.textContent='Liquid Glass set to '+glassModes[glassMode]+'.';
  return;
 }
 if(ds.pullupType&&Object.hasOwn(pullUpTypes,ds.pullupType)&&validDate(ds.workoutDate)){
  const next={...pullUpLog};
  next[ds.workoutDate]=ds.pullupType;
  if(saveChoice('ff-pullup-type',next,'Your browser could not save the pull-up type.'))pullUpLog=next;
  render(false,'[data-pullup-type="'+ds.pullupType+'"]');
  return;
 }
 if('caloriePanel'in ds){
  const panel=document.querySelector('#calorie-panel');
  panel.scrollIntoView();
  panel.focus({preventScroll:true});
  return;
 }
 if(ds.extraAdd&&Object.hasOwn(extraFoods,ds.extraAdd)&&validDate(ds.extraDate)){
  const key=ds.extraDate, items=(extraLog[key]||[]).map(item=>({...item})), same=items.find(item=>item.food===ds.extraAdd);
  if(same&&(same.n??1)>=20)return extrasStatus('20 servings is the most for one item.');
  if(same)same.n=(same.n??1)+1;else items.push({food:ds.extraAdd});
  saveExtras(key,items,'[data-extra-add="'+ds.extraAdd+'"][data-extra-date="'+key+'"]','Added '+extraFoods[ds.extraAdd][0].toLowerCase()+'.');
  return;
 }
 if(ds.extraRemove!==undefined&&validDate(ds.extraDate)){
  const key=ds.extraDate, items=(extraLog[key]||[]).slice(), i=Number(ds.extraRemove);
  if(!items[i])return;
  const [removed]=items.splice(i,1);
  saveExtras(key,items,'[data-extra-date="'+key+'"]','Removed '+extraName(removed).toLowerCase()+'.');
  toast('Removed '+extraName(removed),{action:'Undo',onAction:()=>{const now=(extraLog[key]||[]).slice();now.splice(i,0,removed);saveExtras(key,now,'[data-extra-date="'+key+'"]','Restored.')}});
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
  const on=ds.taskDate&&validDate(ds.taskDate)?ds.taskDate:today, status=log[on]?.[ds.todayTask]==='done'?null:'done';
  if(recordStatus(on,ds.todayTask,status))render(false,'[data-today-task="'+ds.todayTask+'"]');
  return;
 }
 if(ds.focusCheckin){
  if(route()==='today')focusCheckin(ds.focusCheckin);
  else{if(sheet.open)closeSheet(true);pendingCheckin=ds.focusCheckin;location.hash='today'}
  return;
 }
 if(ds.measure&&Object.hasOwn(measurements,ds.measure)){
  bodyMetric=ds.measure;
  render(false,'[data-measure="'+bodyMetric+'"]');
  return;
 }
 if(ds.logWorkout||ds.openDate){
  if(sheet.open)closeSheet(true);
  goToDate(ds.logWorkout||ds.openDate);
  calScope.tracker='day';
  location.hash='tracker';
  return;
 }
 if(ds.openWorkout){if(sheet.open)closeSheet(true);openWorkout(dateFrom(ds.openWorkout));return}
 if('workoutToday'in ds){
  closeSheet();
  goToDate(today);calScope.gym='day';
  render(false,'[data-gym="'+gymDay+'"]');
  return;
 }
 if(ds.finishWorkout||ds.undoFinish){
  const date=ds.finishWorkout||ds.undoFinish, done=Boolean(ds.finishWorkout);
  if(setWorkoutDone(button,date,done))toast(done?'Workout marked done':'Workout no longer marked done',
   {icon:done?'check':'history',subtitle:done?'Tapped by mistake? Undo it here.':'Your logged sets are kept.',action:done?'Undo':undefined,onAction:()=>setWorkoutDone(document.querySelector('[data-undo-finish="'+date+'"]'),date,false)});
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
  formDrafts.delete('label-form');
  labelValues={};applyLabelValues(labelValues);
  render(false,'[data-reset-labels]');
  document.querySelector('#label-status').textContent='Generic values restored.';
  return;
 }
 if('restartProgram'in ds){startProgram(ds.restartProgram==='tomorrow'?dateKey(offset(new Date(),1)):dateKey(new Date()));return}
 if('addRest'in ds){
  const now=Date.now();
  restEnd=Math.max(restEnd,now)+15000;
  restTotal=Math.max(restTotal,Math.ceil((restEnd-now)/1000));
  runRest();
  return;
 }
 if('dismissRest'in ds){stopRest();return}
 if(ds.undoSet){
  const sets=workoutSets[ds.workoutDate]?.[ds.undoSet];
  if(sets?.length){
   const detail=button.closest('.lift');
   if(saveSets(detail,ds.workoutDate,ds.undoSet,sets.slice(0,-1)))detail.querySelector('[name="reps"]').focus();
  }
  return;
 }
 for(const [key,apply] of Object.entries({week:n=>week=n,day:n=>day=n,gym:n=>gymDay=n})){
  if(ds[key]!==undefined){apply(Number(ds[key]));if(sheet.open&&!activeSheet)closeSheet();render(false,'[data-'+key+'="'+ds[key]+'"]');return}
 }
 if(ds.date){goToDate(ds.date);render(false,'[data-date="'+ds.date+'"]');return}
 if('today'in ds){goToDate(today);closeSheet();render(false,'.cal [aria-current="date"]');return}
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
 goToDate(today);
 return true;
}
// Follow the iPhone's Text Size setting. Safari reports it through the system body font, 17 px at the default size.
// Text grows up to 200% (32 px) following Apple HIG Accessibility; the default size keeps 16 px text.
function followTextSize(){
 if(!globalThis.CSS?.supports?.('font','-apple-system-body'))return;
 const probe=document.createElement('span');
 probe.style.cssText='position:absolute;visibility:hidden;font:-apple-system-body';
 document.body.append(probe);
 const system=parseFloat(getComputedStyle(probe).fontSize);
 probe.remove();
 const size=Number.isFinite(system)?Math.min(Math.max(system/17*16,16),32):16;
 document.documentElement.style.fontSize=size>16?size.toFixed(1)+'px':'';
}
followTextSize();
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState!=='visible')return;
 followTextSize();
 checkForUpdate();
 // The screen lock is released when the app is hidden; take it back for Focus Mode and cook mode.
 if(focusSession||cooking)keepAwake(true);
 if(refreshToday())render();
});
handleSync();
if(!handleQuickAction())render();
// Ask the browser to keep these records when storage runs low. Safari may decline; backups still matter.
try{navigator.storage?.persisted?.().then(kept=>kept||navigator.storage.persist?.()).catch(()=>{})}catch{}
// An installed app is usually resumed, not reopened, and browsers look for a new version only when a page loads.
let updateCheckedAt=Date.now(), updateReady=false;
function checkForUpdate(){
 if(typeof navigator==='undefined'||!('serviceWorker'in navigator)||Date.now()-updateCheckedAt<6e4)return;
 updateCheckedAt=Date.now();
 navigator.serviceWorker.getRegistration?.().then(reg=>reg?.update()).catch(()=>{});
}
if (document.documentElement.dataset.offline === 'enabled' && 'serviceWorker' in navigator) {
 let hadController=Boolean(navigator.serviceWorker.controller);
 navigator.serviceWorker.addEventListener?.('controllerchange',()=>{
  if(!hadController){hadController=true;return}
  updateReady=true;
  toast('New version ready.');
  const note=document.querySelector('#toast');
  if(note&&!note.querySelector('[data-reload-app]')){
   const btn=document.createElement('button');
   btn.type='button';btn.className='toast-action';btn.dataset.reloadApp='';btn.textContent='Reload';
   note.append(btn);
   clearTimeout(toast.timer);
  }
 });
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(error => console.warn('Offline setup failed.', error));
}
