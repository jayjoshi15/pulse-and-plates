// Goals, nutrition targets, food search and the goal check. Loaded before app.js, which owns the saved records and views.
// Every number here comes from what was logged. A missing reading stays missing: it is never counted as zero.

// offset is kcal a day against maintenance. band is the weekly weight change, in % of body weight, that suits the goal.
const goals={build:'Build muscle, show abs',gain:'Gain muscle faster',lean:'Lean out',steady:'Hold weight steady'};
const goalPlans={
 build:{short:'Build & define',offset:-200,perKg:2,band:[-.5,.1],about:'Eat about 200 kcal under maintenance with about 2 g of protein per kg. Muscle can still grow at a small deficit, while your waist comes down slowly.'},
 gain:{short:'Gain muscle',offset:200,perKg:1.8,band:[.1,.4],about:'Eat about 200 kcal over maintenance with about 1.8 g of protein per kg. Muscle grows fastest here, with some fat, so abs show less for now.'},
 lean:{short:'Lean out',offset:-500,perKg:1.9,band:[-1,-.25],about:'Lose about 0.5 kg a week with lean-out portions, the protein dahi bowl and about 1.9 g of protein per kg. This keeps muscle more than it builds it.'},
 steady:{short:'Maintain',offset:0,perKg:1.6,band:[-.2,.2],about:'Hold your weight within about 1 kg with full portions and about 1.6 g of protein per kg.'}
};

// About you: optional facts for a first calorie estimate and for flagging foods. Kept on the phone like every other record.
const activityLevels={low:['Mostly sitting',1.4],light:['Some time on my feet',1.55],moderate:['On my feet or walking a lot',1.7],high:['Physical job',1.85]};
const sexes={male:'Male',female:'Female'};
function validAbout(value){
 return isRecord(value)&&Object.entries(value).every(([key,item])=>
  key==='birthYear'?Number.isInteger(item)&&item>=1920&&item<=2020:
  key==='sex'?Object.hasOwn(sexes,item):
  key==='activity'?Object.hasOwn(activityLevels,item):
  key==='bodyFat'?Number.isFinite(item)&&item>=3&&item<=60:
  key==='avoid'&&Array.isArray(item)&&item.every(group=>Object.hasOwn(avoidGroups,group)));
}
const ageNow=()=>about.birthYear?dateFrom(today).getFullYear()-about.birthYear:null;
const aboutMissing=()=>[[bodyWeight(),'weight'],[profile.height,'height'],[about.birthYear,'birth year'],[about.sex,'sex'],[about.activity,'daily activity']].filter(([value])=>!value).map(([,name])=>name);
// Resting burn from Mifflin–St Jeor, or Katch–McArdle when body fat is known, times an activity factor that includes training.
function estimateMaintenance(){
 const weight=bodyWeight(), level=activityLevels[about.activity];
 if(!weight||!level)return null;
 let resting, method;
 if(about.bodyFat){resting=370+21.6*weight*(1-about.bodyFat/100);method='Katch–McArdle'}
 else if(profile.height&&about.birthYear&&about.sex){resting=10*weight+6.25*profile.height-5*ageNow()+(about.sex==='male'?5:-161);method='Mifflin–St Jeor'}
 else return null;
 return {kcal:Math.round(resting*level[1]/50)*50,method};
}
// No calorie deficit for anyone under 18 or with a BMI under 18.5.
function deficitBlock(){
 const weight=bodyWeight(), age=ageNow();
 if(age!==null&&age<18)return 'You’re under 18, so this app doesn’t set a calorie deficit. Ask a parent, doctor or dietitian about food goals.';
 if(weight&&profile.height&&weight/(profile.height/100)**2<18.5)return 'Your weight is low for your height, so this app doesn’t set a calorie deficit. Talk to your doctor or a dietitian first.';
 return '';
}

// Carbohydrate, fat and fibre, rounded per meal like calories and protein, so a day equals the sum of its meals.
const macroNames={protein:'Protein',carbs:'Carbs',fat:'Fat',fiber:'Fibre'};
const mealMacros=(id,trim)=>macrosOf(mealItems(id,trim));
const macroSums=(ids,trim)=>ids.reduce((sum,id)=>mealMacros(id,trim).map((value,i)=>sum[i]+value),[0,0,0]);
// Adult adequate intakes for fibre (Health Canada): 38 g for men and 25 g for women up to 50, then 30 g and 21 g.
function fiberTarget(){
 const older=(ageNow()??0)>50;
 return about.sex==='female'?older?21:25:older?30:38;
}
// Protein first, then fat at 27% of calories and at least 0.6 g per kg; carbohydrate takes the rest to fuel training.
function macroTargets(kcal){
 const weight=bodyWeight(), protein=proteinGoal();
 if(!kcal||!weight||!protein)return null;
 const fat=Math.max(Math.round(kcal*.27/9),Math.round(weight*.6));
 return {protein,carbs:Math.max(0,Math.round((kcal-protein*4-fat*9)/4)),fat,fiber:fiberTarget()};
}
// Each macro keeps one name, one order and one colour everywhere, so colour is never the only cue.
function macroRow(values,targets,label='Nutrition per serving'){
 return '<ul class="macros" aria-label="'+label+'">'+Object.entries(macroNames).filter(([key])=>Number.isFinite(values[key])).map(([key,name])=>
  '<li class="macro macro-'+key+'"><span>'+name+'</span><strong>'+Math.round(values[key])+' g</strong>'+(targets?'<small>of '+targets[key]+' g</small><i aria-hidden="true"><b style="width:'+Math.min(100,Math.round(values[key]/Math.max(1,targets[key])*100))+'%"></b></i>':'')+'</li>').join('')+'</ul>';
}
function mealMacroRow(id,trim){
 const [carbs,fat,fiber]=mealMacros(id,trim);
 return macroRow({protein:mealNutrition(id,trim)[1],carbs,fat,fiber});
}
// Extras may have no carbohydrate or fat value. Those are counted as unknown, not as zero.
function extraMacros(key){
 const total={carbs:0,fat:0,fiber:0,unknown:0};
 for(const item of extraLog[key]||[]){
  const n=item.n??1, [carbs,fat,fiber]=item.food?extraFoods[item.food].slice(4):[item.carbs,item.fat,item.fiber];
  if(!Number.isFinite(carbs)||!Number.isFinite(fat)){total.unknown++;continue}
  total.carbs+=carbs*n;total.fat+=fat*n;total.fiber+=(fiber??0)*n;
 }
 return total;
}
// What was ticked or added on a date. logged is false when nothing was, so an empty day is never read as a zero-calorie day.
function eatenOn(key){
 const {ids,mealSlots,previousPlan,trim}=dayPlan(key), entry=log[key]||{};
 const eaten=ids.filter((_,i)=>entry[mealSlots[i]]==='done').concat(datedAddOns(key,previousPlan).filter(id=>entry[addOnSlots[id]]==='done'));
 const [kcal,protein]=menuSums(eaten,trim), [carbs,fat,fiber]=macroSums(eaten,trim), [extraKcal,extraProtein]=extraSums(key), extra=extraMacros(key);
 return {kcal:kcal+extraKcal,protein:Math.round(protein+extraProtein),carbs:Math.round(carbs+extra.carbs),fat:Math.round(fat+extra.fat),fiber:Math.round(fiber+extra.fiber),unknown:extra.unknown,logged:eaten.length>0||(extraLog[key]||[]).length>0};
}
const unknownNote=count=>count?'<p class="fine">'+count+(count===1?' extra has':' extras have')+' no carb or fat value, so those totals may be low.</p>':'';

// Foods to avoid, from About you.
const avoidsIn=id=>(about.avoid||[]).filter(group=>recipes[id].items.some(([key])=>avoidGroups[group][1].includes(key))).map(group=>avoidGroups[group][0].toLowerCase());
const listText=items=>items.length<2?items.join(''):items.slice(0,-1).join(', ')+' and '+items[items.length-1];
const avoidNote=id=>{const found=avoidsIn(id);return found.length?'<p class="avoid-note" role="note">'+svg('alert')+'<span>Contains '+listText(found)+', which you avoid.</span></p>':''};

// Food search over your saved foods, everyday extras, the recipes (per serving) and every ingredient (per 100 g).
const foodAliases={paneer:'cottage cheese',dahi:'yogurt yoghurt curd greek',chana:'chickpeas garbanzo',rajma:'kidney beans',lobia:'black eyed peas',masoor:'red lentils',masoordal:'red lentils',toor:'pigeon peas lentils tuvar',moong:'mung lentils',mag:'mung beans',besan:'gram flour chickpea flour',atta:'roti chapati flour',jaggery:'gur sugar',whey:'protein powder shake',edamame:'soy beans',pepper:'capsicum',cilantro:'dhania'};
const savedFoodFields={kcal:3000,protein:300,carbs:500,fat:300,fiber:150};
const validSavedFood=item=>isRecord(item)&&typeof item.name==='string'&&item.name.trim().length>0&&item.name.length<=60&&
 Object.entries(item).every(([key,value])=>key==='name'||(Object.hasOwn(savedFoodFields,key)&&Number.isFinite(value)&&value>=0&&value<=savedFoodFields[key]))&&Number.isInteger(item.kcal)&&Number.isFinite(item.protein);
const validSavedFoods=value=>everyEntry(value,(id,item)=>/^f[a-z0-9]{1,20}$/.test(id)&&validSavedFood(item))&&Object.keys(value).length<=200;
// per is what the values describe: one serving, or 100 g.
function foodEntry(id){
 const [kind,key]=[id.slice(0,2),id.slice(2)];
 if(kind==='m:'&&Object.hasOwn(savedFoods,key)){const f=savedFoods[key];return {name:f.name,per:'serving',serving:'1 serving, your entry',values:f}}
 if(kind==='x:'&&Object.hasOwn(extraFoods,key)){const [name,serving,kcal,protein,carbs,fat,fiber]=extraFoods[key];return {name,per:'serving',serving,values:{kcal,protein,carbs,fat,fiber}}}
 if(kind==='r:'&&Object.hasOwn(recipes,key)){const [kcal,protein]=recipes[key].nutrition, [carbs,fat,fiber]=mealMacros(key,false);return {name:recipes[key].name,per:'serving',serving:'1 serving of the recipe',values:{kcal,protein,carbs,fat,fiber}}}
 if(kind==='i:'&&Object.hasOwn(foods,key)){const [name,kcal,protein]=foods[key], [carbs,fat]=carbsAndFat[key];return {name,per:'100 g',serving:'100 g',values:{kcal,protein,carbs,fat,fiber:micros[key][0]}}}
 return null;
}
function searchFoods(raw){
 const words=String(raw).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
 const all=[...Object.keys(savedFoods).map(key=>'m:'+key),...Object.keys(extraFoods).map(key=>'x:'+key),...Object.keys(foods).filter(key=>key!=='eno').map(key=>'i:'+key),...Object.keys(recipes).map(key=>'r:'+key)];
 if(!words.length)return all.filter(id=>id.startsWith('m:')).slice(0,8);
 return all.map(id=>{
  const name=foodEntry(id).name.toLowerCase(), text=name+' '+(foodAliases[id.slice(2)]??'')+' '+id.slice(2);
  return {id,score:words.every(word=>text.includes(word))?(name.startsWith(words[0])?2:1)+(id.startsWith('m:')?2:0):0};
 }).filter(item=>item.score).sort((a,b)=>b.score-a.score).slice(0,12).map(item=>item.id);
}
function foodResults(raw){
 const ids=searchFoods(raw);
 if(!ids.length)return String(raw).trim()?'<p class="secondary">No match. Add it below as a custom food.</p>':'';
 return '<ul class="food-results">'+ids.map(id=>{const food=foodEntry(id);return '<li><button type="button" class="option" data-food-pick="'+id+'"><span><strong>'+escapeHtml(food.name)+'</strong><small>'+food.serving+' · '+Math.round(food.values.kcal)+' kcal · '+gramsText(food.values.protein)+'</small></span></button></li>'}).join('')+'</ul>';
}
function foodPortion(id,amount){
 const food=foodEntry(id), share=food.per==='100 g'?amount/100:amount, item={name:(food.name+(food.per==='100 g'?', '+amount+' g':amount===1?'':' × '+amount)).slice(0,60)};
 for(const [key,value] of Object.entries(food.values))if(Object.hasOwn(savedFoodFields,key)&&Number.isFinite(value))item[key]=key==='kcal'?Math.round(value*share):Math.round(value*share*10)/10;
 return item;
}
function foodPreview(id,amount){
 if(!(amount>0))return '<p class="secondary">Enter an amount.</p>';
 const item=foodPortion(id,amount);
 return '<p class="food-kcal"><strong>'+item.kcal.toLocaleString()+'</strong> kcal</p>'+macroRow(item,null,'Nutrition for this amount');
}
function foodSheet(id){
 const food=foodEntry(id), grams=food.per==='100 g', amount=grams?100:1;
 return '<button type="button" class="ui-back-btn log-back" data-quick-add><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M9.5 3.5 3 10l6.5 6.5"/></svg><span>Extra food</span></button><h2 id="sheet-title">'+escapeHtml(food.name)+'</h2>'+
  '<form class="log-form" data-food-form="'+id+'">'+setStepper('amount',grams?'Grams':'Servings',amount,grams?10:.5,{min:grams?1:.5,max:grams?2000:20,required:true})+'<div data-food-preview>'+foodPreview(id,amount)+'</div><p class="log-error" role="alert" data-log-error></p><button type="submit" class="button primary">Add to today</button></form>'+
  (id.startsWith('m:')?'<div class="actions"><button type="button" class="button" data-food-delete="'+id.slice(2)+'">Remove from my foods</button></div>':'')+
  '<p class="fine">'+(id.startsWith('m:')?'Your own entry.':'Generic food-table values, so treat them as estimates. A label on the packet is more accurate.')+'</p>';
}

// Biceps and triceps count apart from each other, because they are goals of their own.
const goalMuscles=['Chest','Biceps','Triceps','Core'];
function weekSets(monday){
 const done=Object.fromEntries(setGroups.map(name=>[name,0]));
 for(let i=0;i<7;i++)for(const [lift,sets] of Object.entries(workoutSets[dateKey(offset(monday,i))]||{}))for(const [group,share] of Object.entries(muscleWork[lift]||{}))done[group]+=workingSets(sets).length*share;
 return done;
}
// Muscles that got under 60% of their weekly goal, on average, in the last four finished weeks with training.
function neglectedMuscles(){
 const monday=mondayOf(dateFrom(today)), weeks=[1,2,3,4].map(n=>weekSets(offset(monday,-7*n))).filter(week=>Object.values(week).some(Boolean));
 if(weeks.length<2)return [];
 return setGroups.map(name=>({name,sets:Math.round(mean(weeks.map(week=>week[name]))*10)/10,goal:muscleGoal(name)})).filter(item=>item.sets<item.goal*.6).sort((a,b)=>a.sets/a.goal-b.sets/b.goal);
}
// Strength per muscle as an index: 100 is where the window starts. Each lift that mainly works the muscle is compared with
// its own first session, so changing exercises never looks like a gain or a loss. Loaded sets only.
function strengthIndex(group,days=84){
 const start=dateKey(offset(dateFrom(today),1-days)), series=Object.keys(muscleWork).filter(lift=>muscleWork[lift][group]===1&&lift!=='pullUp').map(lift=>
  Object.keys(workoutSets).filter(day=>day>=start&&day<=today).sort().map(day=>{const best=Math.max(0,...workingSets(workoutSets[day][lift]).map(set=>e1rmOf(set)??0));return [day,best]}).filter(([,best])=>best>0)).filter(points=>points.length>1);
 const state=series.map(()=>null);
 let index=100;
 return [...new Set(series.flatMap(points=>points.map(([day])=>day)))].sort().map(day=>{
  series.forEach((points,i)=>{const point=points.find(([key])=>key===day);if(point)state[i]=state[i]?{...state[i],now:point[1]}:{first:point[1],now:point[1],joined:index}});
  index=mean(state.filter(Boolean).map(item=>item.now/item.first*item.joined));
  return [day,Math.round(index*10)/10];
 });
}
// Change over a window from a straight-line fit, so one odd reading can't decide it. Needs three readings over three weeks.
function measuredChange(field,days=84){
 const points=readings(field,days);
 if(points.length<3||daysBetween(points[0][0],points[points.length-1][0])<21)return null;
 return weightSlope(points)*daysBetween(points[0][0],points[points.length-1][0]);
}
// Weekly weight change as % of body weight, from the last four weeks.
function weightRate(){
 const points=readings('weight',28);
 return points.length>=4&&daysBetween(points[0][0],points[points.length-1][0])>=14?weightSlope(points)*7/mean(points.map(([,value])=>value))*100:null;
}
function proteinAdherence(days=28,end=dateKey(offset(dateFrom(today),-1))){
 const goal=proteinGoal(), logged=rangeKeys(days,end).map(eatenOn).filter(day=>day.logged);
 return goal&&logged.length?{hit:logged.filter(day=>day.protein>=goal*.9).length,days:logged.length,goal}:null;
}
function trainingAdherence(days=28){
 const keys=rangeKeys(days,dateKey(offset(dateFrom(today),-1))).filter(key=>!programStart||key>=programStart), planned=keys.filter(key=>workoutForDate(dateFrom(key)).lifts.length);
 return planned.length&&Object.keys(workoutSets).length?{done:keys.filter(key=>log[key]?.[workoutSlot]==='done'&&workoutForDate(dateFrom(key)).lifts.length||setCount(key)>0).length,planned:planned.length}:null;
}
// The signals that show muscle and definition, each with what it measured. state: up, steady, down or none.
// good says whether that direction helps the goal. Small changes inside normal measuring error read as steady.
function goalSignals(){
 const list=[], cm=value=>(value>0?'+':'−')+numberText(Math.abs(value),1)+' cm';
 const add=(key,icon,label,value,limit,text,wants,none,view)=>{
  const state=value===null?'none':value>=limit?'up':value<=-limit?'down':'steady';
  list.push({key,icon,label,state,good:state==='none'?null:state==='steady'?null:wants===state,text:value===null?none:state==='steady'?'Steady':text(value),view});
 };
 for(const group of ['Chest','Biceps','Triceps','Core']){
  const points=strengthIndex(group), change=points.length>1&&daysBetween(points[0][0],points[points.length-1][0])>=14?points[points.length-1][1]-100:null;
  add(group,'gym',group+' strength',change,2.5,value=>(value>0?'+':'−')+Math.abs(Math.round(value))+'%','up','Log loaded sets for two weeks',group);
 }
 const left=measuredChange('leftArm'), right=measuredChange('rightArm'), arms=[left,right].filter(value=>value!==null);
 add('arm','person','Upper arms',arms.length?mean(arms):null,.5,cm,'up','Measure three times over three weeks','body');
 add('chest','person','Chest',measuredChange('chest'),1,cm,'up','Measure three times over three weeks','body');
 add('waist','scale','Waist',measuredChange('waist'),1,cm,bodyGoal==='gain'?'steady':'down','Measure three times over three weeks','body');
 return list;
}
function goalVerdict(signals=goalSignals()){
 const get=key=>signals.find(item=>item.key===key), muscle=['Chest','Biceps','Triceps','arm','chest'].map(get), known=muscle.filter(item=>item.state!=='none');
 const up=known.filter(item=>item.state==='up').length, down=known.filter(item=>item.state==='down').length, waist=get('waist').state, rate=weightRate();
 if(known.length<2)return {key:'none',title:'Not Enough Data Yet',lead:'Log your lifts for two weeks and measure your arms, chest and waist weekly. Weight alone can’t show muscle.'};
 const growing=up>down&&up>=2;
 if(growing&&waist==='down')return {key:'both',title:'Stronger, With a Smaller Waist',lead:'That pattern fits building muscle while losing fat. Keep going.'};
 if(growing&&waist==='up')return {key:'waist',title:'Stronger, but Your Waist Is Growing',lead:'You’re probably adding some fat along with muscle. A slightly smaller calorie target would help your abs show.'};
 if(growing)return {key:'muscle',title:'Your Strength Is Building',lead:waist==='none'?'Measure your waist each week to see how definition is changing.':'Your waist is steady, so definition will change slowly.'};
 if(rate!==null&&rate<-.25)return {key:'loss',title:'Losing Weight, Not Gaining Strength',lead:'A lower weight isn’t the same as more muscle. Protein, sleep and hard sets matter most now.'};
 return {key:'steady',title:'Holding Steady',lead:'Strength and measurements haven’t moved much yet. Real change usually takes 8–12 weeks.'};
}
// One suggestion at a time, most important first. Food changes stay near 100–150 kcal and never go under 1,500.
function coachAdvice(){
 const week=rangeKeys(7,today), gate=trainingGate(latest('systolic')?.date??today), entries=week.map(key=>checkins[key]||{});
 if(gate&&gate.level!=='ok')return {title:'Blood pressure first',text:gate.text,why:'Your last reading was '+gate.reading+'.'};
 const block=deficitBlock();
 if(block)return {title:'Food goals need a professional',text:block,why:'From the age, height and weight in your profile.'};
 const maxed=new Set(week.flatMap(key=>Object.entries(effortLog[key]||{}).filter(([,effort])=>effort==='max').map(([lift])=>lift))), sleeps=entries.map(entry=>entry.sleep).filter(Number.isFinite), sleep=sleeps.length>=3?mean(sleeps):null;
 const drops=[...maxed].filter(lift=>liftAdvice(lift,dateKey(offset(dateFrom(today),1)))?.reason==='down');
 if(drops.length>=2||(maxed.size>=3&&sleep!==null&&sleep<6.5))return {title:'Take a lighter week',text:'Do two sets per lift with 3–4 reps left for seven days, then go back to your plan.',why:drops.length>=2?drops.length+' lifts stalled at maximum effort this week.':maxed.size+' lifts hit maximum effort while you averaged '+hoursText(sleep)+' of sleep.'};
 const protein=proteinAdherence(14), training=trainingAdherence(), rate=weightRate(), [low,high]=goalPlans[bodyGoal].band, waist=measuredChange('waist');
 if(training&&training.planned>=6&&training.done/training.planned<.7)return {title:'Make the week easier to finish',text:'Pick the days you can keep, or use Express for a 25-minute session. Consistent weeks build more than perfect ones.',why:'You finished '+training.done+' of '+training.planned+' planned sessions in four weeks.'};
 if(protein&&protein.days>=7&&protein.hit/protein.days<.7)return {title:'Raise your protein',text:'Add the whey shake or protein dahi bowl on days that fall short.',why:'You reached about '+protein.goal+' g on '+protein.hit+' of the last '+protein.days+' logged days.',action:['data-meal-options','Choose an add-on']};
 if(rate!==null&&rate<low)return {title:'Eat a little more',text:'Add about 150 kcal a day, mostly rice, roti or fruit around training, and check again in two weeks.',why:'You’re losing '+numberText(Math.abs(rate),1)+'% of your weight a week. Your goal suits '+(low<0?'up to '+numberText(-low,1)+'%':'a small gain')+'.'};
 if(rate!==null&&rate>high&&(bodyGoal!=='gain'||waist===null||waist>1))return {title:'Trim a little',text:'Take about 100–150 kcal a day off grain, oil or extras. Keep protein the same and check again in two weeks.',why:'Your weight is rising '+numberText(rate,1)+'% a week, faster than this goal needs.'};
 const missed=neglectedMuscles()[0];
 if(missed)return {title:'Give '+missed.name.toLowerCase()+' more work',text:'Add one set to a '+missed.name.toLowerCase()+' exercise twice this week.',why:'It averaged '+numberText(missed.sets,1)+' sets a week, against a goal of '+missed.goal+'.'};
 const feel=name=>{const list=entries.map(entry=>entry[name]).filter(Number.isFinite);return list.length>=3?mean(list):null}, hunger=feel('hunger'), energy=feel('energy');
 if(hunger!==null&&hunger>=4)return {title:'Ease the hunger',text:'Add vegetables, dal or dahi to your biggest meal. If it lasts two weeks, eat about 100 kcal more.',why:'You rated hunger '+numberText(hunger,1)+' of 5 this week.'};
 if(energy!==null&&energy<=2)return {title:'Protect your energy',text:'Aim for an earlier night and eat some carbs 1–3 hours before you train.',why:'You rated energy '+numberText(energy,1)+' of 5 this week.'};
 if(measuredChange('waist')===null)return {title:'Measure once a week',text:'Log your waist, chest and arms on Sundays. Without them the app can’t tell muscle from fat.',why:'There aren’t yet three waist readings over three weeks.',action:['data-sheet-checkin="chest"','Log measurements']};
 return {title:'Keep the plan',text:'Nothing needs to change this week. Add reps or weight when the app suggests it.',why:'Training, protein and weight are all in range for your goal.'};
}
let goalGroup='Chest';
function goalChart(){
 const monday=mondayOf(dateFrom(today)), weeks=Array.from({length:12},(_,i)=>{const start=offset(monday,(i-11)*7);return [dateKey(start),weekSets(start)[goalGroup]]});
 const points=strengthIndex(goalGroup), sets=muscleGoal(goalGroup);
 return '<section class="card" aria-labelledby="goal-chart-title"><h3 id="goal-chart-title">12 weeks by muscle</h3><div class="chip-row goal-groups" role="group" aria-label="Muscle">'+setGroups.map(name=>'<button type="button" class="chip" data-goal-group="'+name+'" aria-pressed="'+(name===goalGroup)+'">'+name+'</button>').join('')+'</div>'+
  lineChart(goalGroup+' strength','index, start = 100',[{name:'Strength',cls:'trend',points}],[],0,'Compares each lift with its own first session. It’s an estimate from weight and reps, not a direct measure of muscle size.',84)+
  weekBars({title:goalGroup+' sets',unit:'per week',weeks,goal:sets,goalLabel:sets+' goal',name:'Sets',spoken:goalGroup+' sets per week for the last 12 weeks. This week so far: '+numberText(weeks[11][1],weeks[11][1]%1?1:0)+' of '+sets+'.'})+'</section>';
}
function goalPage(){
 const signals=goalSignals(), verdict=goalVerdict(signals), advice=coachAdvice(), rate=weightRate(), [low,high]=goalPlans[bodyGoal].band, protein=proteinAdherence(), training=trainingAdherence();
 const word=item=>item.good===true?'Helping':item.good===false?'Watch':item.state==='none'?'No data':'Steady', tone=item=>item.good===true?'good':item.good===false?'warn':'';
 const row=(icon,title,sub,value,attrs,cls='')=>'<button type="button" class="ui-row" '+attrs+'><span class="ui-row-ic" aria-hidden="true">'+svg(icon)+'</span><span class="ui-row-body"><span class="ui-row-title">'+title+'</span><span class="ui-row-sub'+(cls?' status-'+cls:'')+'">'+sub+'</span></span>'+(value?'<span class="ui-row-val">'+value+'</span>':'')+chevRight+'</button>';
 const inBand=rate!==null&&rate>=low&&rate<=high, signed=value=>(value>0?'+':value<0?'−':'')+numberText(Math.abs(value),1);
 return '<section class="hp hp-p-goal" aria-labelledby="hp-title"><p class="kicker">Goal · '+goals[bodyGoal]+'</p><h2 class="hp-title" id="hp-title">'+verdict.title+'</h2><p class="hp-lead">'+verdict.lead+'</p>'+
  '<section class="card coach-card" aria-labelledby="coach-title"><p class="kicker">This week</p><h3 id="coach-title">'+advice.title+'</h3><p>'+advice.text+'</p><p class="fine">Why: '+advice.why+'</p>'+(advice.action?'<button type="button" class="button" '+advice.action[0]+'>'+advice.action[1]+'</button>':'')+'</section>'+
  '<h3 class="hp-sub">Last 12 weeks</h3><div class="ui-list">'+signals.map(item=>row(item.icon,item.label,item.state==='none'?item.text:word(item),item.state==='none'?'—':item.text,setGroups.includes(item.view)?'data-goal-group="'+item.view+'"':'data-progress-view="'+item.view+'"',tone(item))).join('')+'</div>'+
  '<h3 class="hp-sub">Last 4 weeks</h3><div class="ui-list">'+
  row('scale','Weight change',rate===null?'Log 4 weigh-ins over 2 weeks':inBand?'In range for this goal':'Range for this goal: '+signed(low)+'% to '+signed(high)+'% a week',rate===null?'—':signed(rate)+'%/wk','data-progress-view="body"',rate===null?'':inBand?'good':'warn')+
  row('flame','Protein goal reached',protein?'About '+protein.goal+' g on logged days':'Tick off meals and add your weight',protein?protein.hit+' of '+protein.days+' days':'—','data-plan-nutrition')+
  row('gym','Workouts done',training?'Of your planned sessions':'Log a workout',training?training.done+' of '+training.planned:'—','data-progress-view="lifts"')+'</div>'+
  goalChart()+
  '<div class="fold-list">'+fold('goal-science','What makes abs show','<p>Visible abs need two things: abdominal muscle and low enough overall body fat. Loaded core work builds the muscle. Your calorie balance decides the fat, across your whole body. Ab exercises don’t reliably burn belly fat.</p><p><strong>Muscle growth</strong> needs hard sets, protein and time. <strong>Strength</strong> can rise before size does. <strong>Fat loss</strong> needs a calorie deficit. <strong>Recomposition</strong> is slow growth and slow fat loss together, and works best for newer lifters.</p><p class="fine">Sources: <a href="https://acsm.org/resistance-training-guidelines-update-2026/">ACSM 2026 resistance training guidance</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/28642676/">ISSN protein position stand</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/35819335/">Overhead triceps study</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/25766455/">Ab training and belly fat trial</a></p>')+'</div>'+
  '<div class="actions hp-actions"><button type="button" class="button" data-settings-sheet="goal">Change goal</button></div></section>';
}
