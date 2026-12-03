const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const slots=['Breakfast','Lunch','Snack','Dinner'];
const cycle=[0,0,1,1,2,2,0];
const icons={
 plan:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 recipes:'<path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v15"/>',
 prep:'<path d="M3 5h2l2 11h12l2-8H6m3 12h.01M18 20h.01"/>',
 gym:'<path d="M3 10v4m4-7v10m10-10v10m4-7v4M7 12h10"/>',
 supplements:'<path d="M8 3h8v4H8zM9 7v3l-3 2v8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-8l-3-2V7M6 14h12"/>',
 tracker:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2 2 5-4"/>',
 settings:'<circle cx="12" cy="8" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/>'
};
const nav={plan:'Meal plan',recipes:'Recipes',prep:'Prep & groceries',gym:'Gym routine',supplements:'Supplements',tracker:'Calendar tracker',settings:'App settings'};
const svg=key=>'<span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24">'+icons[key]+'</svg></span>';
const main=document.querySelector('#main');
const dialog=document.querySelector('#recipe');
const fmt=new Intl.DateTimeFormat(undefined,{month:'long',year:'numeric'});
const longDate=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
function dateKey(date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
function dateFrom(key){const [y,m,d]=key.split('-').map(Number);return new Date(y,m-1,d,12)}
function offset(date,n){return new Date(date.getFullYear(),date.getMonth(),date.getDate()+n,12)}
const today=dateKey(new Date());
const dayOf=date=>(date.getDay()+6)%7;
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch{return fallback}}
function save(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}}
function metric(value){const number=Number(value);return Number.isFinite(number)&&number>0?number:null}
const savedProfile=read('ff-profile',{});
let profile={weight:metric(savedProfile.weight),height:metric(savedProfile.height)};
function updateProfile(){
 const labels=[profile.weight&&profile.weight+' kg',profile.height&&profile.height+' cm'].filter(Boolean);
 document.querySelector('#profile-summary').textContent=labels.join(' · ')||'On this device';
}
const anchor=read('ff-anchor',dateKey(offset(dateFrom(today),-dayOf(dateFrom(today)))));
save('ff-anchor',anchor);
function weekOf(date){
 const a=dateFrom(anchor);
 const diff=(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/86400000;
 return (Math.floor(diff/7)%4+4)%4;
}
let week=weekOf(dateFrom(today)), day=dayOf(dateFrom(today)), gymDay=day, query='', prepDays=3;
let selectedDate=today, month=dateFrom(today);
let log=read('ff-log',{}), groceries=read('ff-groceries',{});
let activeRecipe=null, portions=1, opener;
const idsFor=(w,d)=>menus[w].sets[cycle[d]];
const sums=ids=>[0,1,2].map(i=>ids.reduce((sum,id)=>sum+recipes[id].nutrition[i],0));
const pageBanner=label=>'<div class="top"><span class="kicker">'+label+'</span><span class="pill">Vegetarian · Whole foods</span></div>';
const intro=(label,title,desc)=>pageBanner(label)+'<header class="intro"><h1>'+title+'</h1><p class="secondary">'+desc+'</p></header>';
const weekButtons=()=>'<div class="weeks" aria-label="Menu week">'+menus.map((m,i)=>'<button class="week" data-week="'+i+'" aria-pressed="'+(week===i)+'">Week '+(i+1)+'</button>').join('')+'</div>';
const dayButtons=(attribute,current)=>'<div class="days" aria-label="Day of week">'+days.map((d,i)=>'<button class="day" data-'+attribute+'="'+i+'" aria-pressed="'+(i===current)+'">'+d+'</button>').join('')+'</div>';
function card(id,slot){
 const r=recipes[id];
 return '<button class="meal" data-recipe="'+id+'"><span>'+(slot?'<span class="kicker">'+slot+'</span>':'')+'<strong>'+r.name+'</strong><span class="secondary">'+r.time+' min active · '+r.nutrition[0]+' kcal</span></span><span class="pill">'+r.nutrition[1]+' g protein</span></button>';
}
function plan(){
 const ids=idsFor(week,day), [kcal,protein,sodium]=sums(ids);
 const proteinReference=profile.weight?'about '+Math.round(profile.weight*1.6)+' g per day (1.6 g/kg)':'about 1.6 g per kg of body weight per day';
 return pageBanner('YOUR MEAL & TRAINING PLAN')+
 '<section class="hero"><div class="hero-text"><div class="kicker">High-protein vegetarian meals</div><h1>Eat well.<br><em>Lift steadily.</em></h1><p>Spicy, tangy meals, a Sunday prep plan, and a lifting schedule you can follow.</p><button class="button" data-jump>See this week’s meals</button></div></section>'+
 '<div class="stats"><div class="stat"><small>Planned protein</small><strong>'+protein+' g</strong><small>'+days[day]+' · estimated</small></div><div class="stat"><small>Planned energy</small><strong>'+kcal.toLocaleString()+' kcal</strong><small>'+days[day]+' · estimated</small></div><div class="stat"><small>Estimated sodium</small><strong>'+sodium+' mg</strong><small>Before added salt</small></div></div>'+
 '<section id="weekly"><div class="section-title"><div><div class="kicker">Weekly meal plan</div><h2>'+menus[week].name+'</h2><p class="secondary">'+menus[week].note+'</p></div>'+weekButtons()+'</div>'+dayButtons('day',day)+'<div class="meal-grid">'+ids.map((id,i)=>card(id,slots[i])).join('')+'</div></section>'+
 '<section class="panel notice"><h3>Portions for training and recovery</h3><p>These are starter meals, with estimated nutrition based on generic ingredients. Your needs depend on activity, age and weight trend. If a higher-protein plan suits you, '+proteinReference+' is a practical resistance-training reference. If you want to keep your overall size steady, scale the starter portions for a roughly steady average weight over several weeks. Training gives individual muscles a growth stimulus. A calorie surplus can increase overall weight. Check ingredient labels and include any added salt in your estimates. <a href="https://pubmed.ncbi.nlm.nih.gov/28698222/">Protein and resistance training review</a></p></section>';
}
function library(){
 return intro('Recipe library','Cook from scratch','Every recipe includes weighed ingredients, step-by-step instructions and per-serving estimates.')+'<label for="search" class="secondary">Find a recipe or ingredient</label><br><input id="search" class="filter" type="search" placeholder="Try paneer, tofu or dahi"><div id="recipe-results" class="meal-grid" aria-live="polite"></div>';
}
function results(){
 const found=Object.values(recipes).filter(r=>(r.name+' '+r.items.map(([id])=>foods[id][0]).join(' ')).toLowerCase().includes(query.trim().toLowerCase()));
 document.querySelector('#recipe-results').innerHTML=found.length?found.map(r=>card(r.id)).join(''):'<p>No recipes match your search.</p>';
}
function prep(){
 const count=prepDays, totals={};
 for(let d=0;d<count;d++){
   for(const id of idsFor(week,d)){
     for(const [key,g] of recipes[id].items) totals[key]=(totals[key]||0)+g;
   }
 }
 const checked=groceries[week]||{};
 return intro('Batch cooking','Prep & groceries','Pick your menu week and build a grocery list from its exact portions.')+
 '<div class="actions">'+weekButtons()+'<label>List for <select id="prep-days"><option value="3" '+(count===3?'selected':'')+'>Mon–Wed</option><option value="7" '+(count===7?'selected':'')+'>Full week</option></select></label></div>'+
 '<section class="panel"><h2>Shopping checklist</h2><p class="secondary">'+menus[week].name+' · '+count+' days · one person. Grains and beans specified as cooked are weighed after cooking. The list shows strained dahi yield.</p><div class="checklist">'+Object.entries(totals).sort((a,b)=>foods[a[0]][0].localeCompare(foods[b[0]][0])).map(([key,g])=>'<label><input type="checkbox" data-grocery="'+key+'" '+(checked[key]?'checked':'')+'> '+foods[key][0]+' · '+g+' g</label>').join('')+'</div></section>'+
 '<div class="panels"><section class="panel"><h2>Sunday & Wednesday prep</h2><ol><li>Make dahi first. Cook grains and legumes for the next few days. For dried rajma, use the package’s full soak and vigorous boil instructions or use no-salt canned beans.</li><li>Roast paneer, cook dal or curry bases and chop sturdy vegetables. Cook tofu on the day or re-crisp it when reheating.</li><li>Portion and refrigerate cooked food within two hours at 4°C or colder. Cool rice promptly and freeze portions you won’t eat within a day. Freeze other cooked portions you won’t use in 3–4 days.</li><li>On Wednesday, prep meals for the rest of the week. Defrost in the fridge and reheat cooked leftovers to 74°C. Pack chilled dahi and chopped cucumber separately.</li></ol><a href="https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety">USDA leftovers guidance</a></section>'+
 '<section class="panel"><h2>Homemade strained dahi</h2><ol><li>Start with 750 g fully chilled, plain homemade curd made from pasteurized milk using clean equipment and an active yogurt culture.</li><li>Set the clean strainer over a bowl with room for the liquid. Add the curd, cover it and refrigerate at 4°C or below.</li><li>Drain 4–8 hours for thick dahi. Weigh the yield and repeat as needed. For a realistic estimate, use your milk label and record your batch yield. Straining also removes some protein in the whey.</li><li>Store covered in the fridge, use within 3–4 days of making the curd and scoop with a clean spoon. Stir in mint, roasted cumin or lemon when serving.</li></ol></section></div>';
}
function gym(){
 const [name,type,list]=training[gymDay];
 return intro('Strength & conditioning','Gym routine','Train biceps, back and chest for muscle growth on Monday and Friday. Use Wednesday for legs and core maintenance. Walk on Tuesday, Thursday and Saturday, with an easy recovery day on Sunday.')+dayButtons('gym',gymDay)+
 '<div class="section-title"><div><h2>'+name+'</h2><p class="secondary">'+type+'</p></div><div class="actions"><a href="#supplements">Supplement guide</a><a href="#tracker">Log in calendar</a></div></div>'+
 (list.length?list.map(key=>{const [lift,reps,form]=lifts[key];return '<details class="lift"><summary>'+lift+' <span>'+reps+'</span></summary><p>'+form+'</p></details>'}).join(''):'<section class="panel"><p>'+(gymDay===6?'Take an easy walk and spend 5–10 minutes gently moving your hips, shoulders and ankles. Keep effort comfortable.':'Walk on a flat treadmill or outdoors. Start at an easy pace for 5 minutes, then walk briskly at a pace that still lets you talk in sentences. Cool down with 5 minutes of easy walking. Start shorter if needed.')+'</p></section>')+
 '<div class="panels"><section class="panel"><h3>Warm-up, rest and progression</h3><p>Start with 5–10 minutes of easy walking and one light practice set for each main lift. Rest 90–120 seconds between sets of presses, rows, pulldowns, squats and hinges. Rest 60–90 seconds between sets of the other movements. Finish with 5 minutes of easy movement.</p><p><strong>Monday and Friday, weeks 1–2.</strong> Do two working sets per exercise at a weight that leaves 3–4 reps in reserve. Start at the low end of the rep range and add reps as form and breathing stay steady.</p><p><strong>Monday and Friday, weeks 3 onward.</strong> If you are recovering well and can maintain steady breathing and form, add a third set where listed. When you hit the top of the range on every set for two sessions and still have 2–3 reps in reserve, use the smallest weight increase and return to the lower end of the rep range.</p><p><strong>Wednesday maintenance.</strong> Do two comfortable sets for each exercise. Use a steady load and stop with at least 4 reps in reserve. Build toward 150 minutes of moderate activity weekly with short brisk walks as tolerated.</p></section>'+
 '<section class="panel notice"><h3>Train with steady breathing</h3><p>If you have a health condition that affects exercise, ask your clinician about appropriate loads and effort. Exhale during the effort and inhale as you lower. Keep the load moderate and finish each set with reps in reserve. Stop for dizziness, chest discomfort or unusual breathlessness. Seek urgent care for chest pain, severe breathlessness or sudden neurologic symptoms.</p><a href="https://www.heart.org/en/healthy-living/fitness/fitness-basics/strength-and-resistance-training-exercise">AHA strength training guidance</a></section></div>';
}
function supplements(){
 const nutrients = [
  ['Vitamin B12', 'Milk, dahi and B12-fortified foods can help meet your needs. Review your usual intake with a clinician or dietitian. If intake or a test result is low, ask about a B12 supplement and the right dose.',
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
 return intro('Nutrition for lifting','Supplements','Start with regular meals. Consider creatine for lifting performance and use vitamins or minerals for specific dietary gaps.')+
 '<section class="panel"><h2>Creatine monohydrate</h2>'+
 '<p><strong>Optional for lifting.</strong> Creatine can help with repeated short, hard efforts such as lifting sets. It can raise scale weight through water retention.</p>'+
 '<p><strong>Typical adult amount if cleared.</strong> Take the agreed amount daily, including rest days. A common amount is 3–5 g a day. Mix plain creatine monohydrate into water or dahi. Choose a single-ingredient, third-party-tested product and check the label for added protein or stimulants.</p>'+
 '<a href="https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-HealthProfessional/">NIH exercise supplement guide</a></section>'+
 '<section class="panel notice"><h2>Check your medications first</h2>'+
 '<p>Bring the supplement label to your clinician or pharmacist before starting if you take medication or have blood pressure or kidney concerns. Ask specifically about creatine, stimulant pre-workouts, and potassium in electrolyte powders or salt substitutes. Some medications can raise blood potassium.</p>'+
 '<a href="https://ods.od.nih.gov/factsheets/Potassium-Consumer/">NIH guidance on potassium and medicines</a></section>'+
 '<section><h2>Nutrients to review</h2><div class="panels">'+nutrients.map(([name,detail,source])=>
  '<section class="panel"><h3>'+name+'</h3><p>'+detail+'</p><a href="'+source+'">NIH guide to '+name+'</a></section>'
 ).join('')+'</div></section>';
}
function tracker(){
 const first=new Date(month.getFullYear(),month.getMonth(),1,12);
 const last=new Date(month.getFullYear(),month.getMonth()+1,0,12);
 const date=dateFrom(selectedDate), w=weekOf(date), d=dayOf(date), ids=idsFor(w,d);
 const current=log[selectedDate]||{};
 const monthLogs=Object.entries(log).filter(([key])=>key.slice(0,7)===dateKey(first).slice(0,7)).flatMap(([,entry])=>Object.values(entry));
 let cells=days.map(name=>'<span class="cal-head">'+name+'</span>').join('')+'<span></span>'.repeat(dayOf(first));
 for(let i=1;i<=last.getDate();i++){
  const key=dateKey(new Date(first.getFullYear(),first.getMonth(),i,12)), states=Object.values(log[key]||{});
  const done=states.filter(s=>s==='done').length, missed=states.filter(s=>s==='missed').length;
  cells+='<button class="cal-day" data-date="'+key+'" aria-label="'+longDate.format(dateFrom(key))+', '+done+' done, '+missed+' missed" aria-pressed="'+(key===selectedDate)+'" '+(key===today?'aria-current="date"':'')+'>'+i+'<span class="marks" aria-hidden="true">'+(done?'<i></i>':'')+(missed?'<i class="red"></i>':'')+'</span></button>';
 }
 const tasks=[...ids.map((id,i)=>[slots[i],recipes[id].name]),['Workout',training[d][0]]];
 return intro('Schedule & progress','Calendar tracker','Mark each meal and workout as done or missed. Tap the selected status again to clear it. Records stay in this browser.')+
 '<div class="tracker-layout"><section class="panel"><div class="section-title"><h2>'+fmt.format(month)+'</h2><div class="actions"><button class="button" data-month="-1" aria-label="Previous month">‹</button><button class="button" data-today>Today</button><button class="button" data-month="1" aria-label="Next month">›</button></div></div><div class="calendar">'+cells+'</div><p class="fine month-summary">'+monthLogs.filter(s=>s==='done').length+' done · '+monthLogs.filter(s=>s==='missed').length+' missed this month</p></section>'+
 '<section class="panel"><div class="kicker">Week '+(w+1)+' · '+menus[w].name+'</div><h2>'+longDate.format(date)+'</h2><div class="tracker-items">'+tasks.map(([slot,title],i)=>'<div class="tracker-item"><div><small class="secondary">'+slot+'</small><strong>'+title+'</strong></div><div class="actions"><button class="status" data-task="'+i+'" data-status="done" aria-label="Mark '+slot.toLowerCase()+' done" aria-pressed="'+(current[i]==='done')+'">Done</button><button class="status" data-task="'+i+'" data-status="missed" aria-label="Mark '+slot.toLowerCase()+' missed" aria-pressed="'+(current[i]==='missed')+'">Missed</button></div></div>').join('')+'</div></section></div>';
}
function settings(){
 return intro('Your device','App settings','Profile, grocery checks and calendar entries are stored in this browser or installed web app.')+
 '<div class="panels"><section class="panel"><h2>My profile</h2><p>Add your weight to see a protein reference based on your body weight. Both fields are optional.</p>'+
 '<form id="profile-form"><label for="weight">Weight in kg</label><input id="weight" name="weight" type="number" inputmode="decimal" min="0.1" step="0.1" value="'+(profile.weight??'')+'">'+
 '<label for="height">Height in cm</label><input id="height" name="height" type="number" inputmode="decimal" min="0.1" step="0.1" value="'+(profile.height??'')+'">'+
 '<button class="button primary" type="submit">Save profile</button><p id="profile-status" class="fine" role="status"></p></form></section>'+
 '<section class="panel"><h2>Install on iPhone</h2><ol><li>Open Pulse &amp; Plates in Safari.</li><li>Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</li><li>Turn on <strong>Open as Web App</strong> if it appears, then tap <strong>Add</strong>.</li></ol>'+
 '<p>Open Pulse &amp; Plates from your Home Screen to use it like an app.</p></section></div>';
}
function route(){const key=location.hash.slice(1);return Object.hasOwn(nav,key)?key:'plan'}
function render(scroll=false,focus){
 const page=route();
 document.querySelector('#nav').innerHTML=Object.entries(nav).map(([key,label])=>'<a href="#'+key+'" '+(page===key?'aria-current="page"':'')+'>'+svg(key)+label+'</a>').join('');
 main.innerHTML={plan,recipes:library,prep,gym,supplements,tracker,settings}[page]();
 updateProfile();
 if(page==='recipes'){document.querySelector('#search').value=query;results()}
 if(scroll)window.scrollTo(0,0);
 if(focus)main.querySelector(focus)?.focus({preventScroll:true});
}
function recipeContent(){
 const r=recipes[activeRecipe];
 document.querySelector('#recipe-content').innerHTML='<div class="kicker">Full recipe</div><h2 id="recipe-title">'+r.name+'</h2><p class="secondary">'+r.time+' min active · '+r.nutrition[0]+' kcal · '+r.nutrition[1]+' g protein · '+r.nutrition[2]+' mg sodium per serving</p><div class="actions"><button class="button" data-portion="-1" aria-label="Fewer servings" '+(portions===1?'disabled':'')+'>−</button><span class="pill" aria-live="polite">'+portions+' '+(portions===1?'serving':'servings')+'</span><button class="button" data-portion="1" aria-label="More servings" '+(portions===8?'disabled':'')+'>+</button></div><h3 class="recipe-heading">Ingredients</h3><ul class="ingredients">'+r.items.map(([key,g])=>'<li>'+g*portions+' g '+foods[key][0]+'</li>').join('')+'</ul><h3>Method</h3>'+(portions>1?'<p class="fine">Scale recipe water and piece counts by '+portions+'. Cook in batches to avoid crowding, and check doneness.</p>':'')+'<ol>'+r.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol><p class="fine">Nutrition is approximate, especially for homemade dahi and paneer. Sodium excludes added salt. Use labels for packaged foods. All recipes are egg-free and contain no protein supplements.</p>';
}
dialog.setAttribute('aria-labelledby','recipe-title');
dialog.addEventListener('close',()=>opener?.focus());
window.addEventListener('hashchange',()=>render(true));
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;results()}});
document.addEventListener('change',e=>{
 const {grocery}=e.target.dataset;
 if(grocery){
  groceries[week]??={}; groceries[week][grocery]=e.target.checked;
  if(!save('ff-groceries',groceries)) alert('Your browser could not save this checklist.');
 }
 if(e.target.id==='prep-days'){prepDays=Number(e.target.value);render(false,'#prep-days')}
});
document.addEventListener('submit', e => {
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
 if('jump'in ds){document.querySelector('#weekly').scrollIntoView();return}
 for(const [key,apply] of Object.entries({week:n=>week=n,day:n=>day=n,gym:n=>gymDay=n})){
  if(ds[key]!==undefined){apply(Number(ds[key]));render(false,'[data-'+key+'="'+ds[key]+'"]');return}
 }
 if(ds.date){selectedDate=ds.date;render(false,'[data-date="'+ds.date+'"]');return}
 if('today'in ds){selectedDate=today;month=dateFrom(today);render(false,'[data-today]');return}
 if(ds.month){month=new Date(month.getFullYear(),month.getMonth()+Number(ds.month),1,12);selectedDate=dateKey(month);render(false,'[data-month="'+ds.month+'"]');return}
 if(ds.status){
  const entry=log[selectedDate]??={};
  if(entry[ds.task]===ds.status)delete entry[ds.task];else entry[ds.task]=ds.status;
  if(!Object.keys(entry).length)delete log[selectedDate];
  if(!save('ff-log',log))alert('Your browser could not save this calendar entry.');
  render(false,'[data-task="'+ds.task+'"][data-status="'+ds.status+'"]');
 }
});
render();
if (document.documentElement.dataset.offline === 'enabled' && 'serviceWorker' in navigator) {
 navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Offline setup failed.', error));
}
