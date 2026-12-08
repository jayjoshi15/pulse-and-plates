/* Joint coordinates are [side, height, forward]. The viewer projects the same pose from any angle. */
const mixPoint = (from,to,t) => from.map((value,i)=>value+(to[i]-value)*t);
const sides = [-1,1];

function athlete(hip=[0,.96,0], chest=[0,1.44,0]) {
 const headOffset=chest.map((value,i)=>value-hip[i]);
 const length=Math.hypot(...headOffset);
 const head=chest.map((value,i)=>value+headOffset[i]*.23/length);
 return {
  hip,chest,head,
  shoulders:sides.map(s=>[s*.22,chest[1],chest[2]]),
  elbows:sides.map(s=>[s*.25,1.16,.01]),
  hands:sides.map(s=>[s*.26,.91,.03]),
  knees:sides.map(s=>[s*.15,.53,.035]),
  feet:sides.map(s=>[s*.16,.07,0]),
  toes:sides.map(s=>[s*.16,.045,.14])
 };
}

function benchPress(incline,fly) {
 const hip=[0,.57,-.13];
 const chest=[0,incline?.79:.60,incline?-.55:-.61];
 const pose=athlete(hip,chest);
 pose.head[1]+=.06;
 pose.knees=sides.map(s=>[s*.23,.46,.21]);
 pose.feet=sides.map(s=>[s*.23,.07,.27]);
 pose.toes=sides.map(s=>[s*.23,.045,.41]);
 const high={
  ...pose,
  elbows:sides.map(s=>[s*.27,chest[1]+.24,chest[2]+.04]),
  hands:sides.map(s=>[s*.24,chest[1]+.48,chest[2]+.05])
 };
 const low={
  ...pose,
  elbows:sides.map(s=>[s*.46,chest[1]+.035,chest[2]+.12]),
  hands:sides.map(s=>[s*(fly?.67:.45),chest[1]+(fly?.125:.28),chest[2]+.10])
 };
 return {
  from:fly?high:low,to:fly?low:high,view:38,weight:'pair',
  gear:[
   [[0,.49,.26],[0,.49,-.16],.25],
   [[0,.49,-.16],[0,incline?.71:.49,-.83],.25],
   [[0,.46,.16],[0,.03,.16],.08],
   [[0,.48,-.64],[0,.03,-.64],.08]
  ]
 };
}

function supportedRow() {
 const from=athlete([0,.70,.23],[0,.82,-.24]);
 from.knees=[[-.12,.49,.24],[.35,.46,.35]];
 from.feet=[[-.12,.50,.52],[.39,.07,.37]];
 from.toes=[[-.12,.50,.63],[.39,.045,.51]];
 from.elbows=[[-.22,.65,-.29],[.23,.57,-.24]];
 from.hands=[[-.22,.50,-.34],[.23,.32,-.24]];
 const to={...from,elbows:[from.elbows[0],[.26,.80,.01]],hands:[from.hands[0],[.24,.56,-.01]]};
 return {from,to,view:54,weight:'right',gear:[
  [[-.14,.45,-.52],[-.14,.45,.66],.26],
  [[-.14,.42,.45],[-.14,.03,.45],.07],
  [[-.14,.42,-.33],[-.14,.03,-.33],.07]
 ]};
}

function curl(hammer) {
 const from=athlete();
 const to={...from,hands:sides.map(s=>[s*.26,1.37,.15])};
 return {from,to,view:22,weight:hammer?'hammer':'pair',curl:true,gear:[]};
}

function lateralRaise() {
 const from=athlete();
 from.elbows=sides.map(s=>[s*.27,1.17,.03]);
 from.hands=sides.map(s=>[s*.29,.92,.07]);
 const to={...from,
  elbows:sides.map(s=>[s*.49,1.40,.05]),
  hands:sides.map(s=>[s*.73,1.37,.08])
 };
 return {from,to,view:16,weight:'lateral',gear:[]};
}

function pushdown() {
 const from=athlete([0,.96,0],[0,1.43,.07]);
 from.elbows=sides.map(s=>[s*.21,1.17,.05]);
 from.hands=sides.map(s=>[s*.11,1.20,.31]);
 const to={...from,hands:sides.map(s=>[s*.13,.92,.11])};
 return {from,to,view:58,handle:'pushdown',gear:[
  [[0,.04,.58],[0,2.02,.58],.07],
  [[0,2.02,.58],[0,2.02,.42],.06]
 ]};
}

function squat() {
 const from=athlete();
 from.elbows=sides.map(s=>[s*.18,1.18,.20]);
 from.hands=sides.map(s=>[s*.085,1.39,.27]);
 const to=athlete([0,.55,-.22],[0,1.03,-.02]);
 to.knees=sides.map(s=>[s*.22,.43,.20]);
 to.elbows=sides.map(s=>[s*.18,.77,.15]);
 to.hands=sides.map(s=>[s*.085,.98,.23]);
 return {from,to,view:38,weight:'goblet',gear:[]};
}

function hinge() {
 const from=athlete();
 const to=athlete([0,.87,-.25],[0,1.10,.18]);
 to.knees=sides.map(s=>[s*.15,.50,.01]);
 to.elbows=sides.map(s=>[s*.22,.83,.17]);
 to.hands=sides.map(s=>[s*.22,.57,.14]);
 return {from,to,view:63,weight:'pair',gear:[]};
}

function calf() {
 const from=athlete();
 from.hands=[[-.33,1.04,.26],[.27,.88,.01]];
 from.elbows=[[-.30,1.20,.12],[.25,1.16,.01]];
 const raise=p=>[p[0],p[1]+.11,p[2]-.025];
 const to=Object.fromEntries(Object.entries(from).map(([key,value])=>[key,Array.isArray(value[0])?value.map(raise):raise(value)]));
 to.toes=from.toes;
 to.hands[0]=from.hands[0];
 return {from,to,view:66,gear:[
  [[-.35,0,.26],[-.35,1.02,.26],.055],
  [[-.35,1.04,.26],[-.35,1.04,.43],.055]
 ]};
}

function birdDog() {
 const from=athlete([0,.50,.35],[0,.51,-.15]);
 from.head[1]+=.025;
 from.elbows=sides.map(s=>[s*.21,.28,-.16]);
 from.hands=sides.map(s=>[s*.21,.045,-.17]);
 from.knees=sides.map(s=>[s*.13,.06,.36]);
 from.feet=sides.map(s=>[s*.13,.045,.66]);
 from.toes=sides.map(s=>[s*.13,.033,.77]);
 const to={
  ...from,
  elbows:[[-.21,.51,-.39],from.elbows[1]],
  hands:[[-.21,.52,-.66],from.hands[1]],
  knees:[from.knees[0],[.13,.49,.71]],
  feet:[from.feet[0],[.13,.48,1.02]],
  toes:[from.toes[0],[.13,.415,1.07]]
 };
 return {from,to,view:55,gear:[[[0,.013,-.63],[0,.013,.84],.43]]};
}

function seated(kind) {
 const row=kind==='row';
 const pull=kind==='pulldown';
 const from=athlete([0,row?.46:.53,-.06],[0,row?1:1.06,-.10]);
 from.knees=sides.map(s=>[s*.19,row?.57:.50,row?.38:.31]);
 from.feet=sides.map(s=>[s*.19,row?.34:.07,row?.66:.35]);
 from.toes=sides.map(s=>[s*.19,row?.41:.045,row?.73:.49]);
 from.elbows=sides.map(s=>[s*(pull?.30:.34),pull?1.32:.85,pull?.00:row?.24:-.13]);
 from.hands=sides.map(s=>[s*(pull?.38:row?.13:.31),pull?1.57:row?.79:1.01,pull?.07:row?.49:.095]);
 const to={
  ...from,
  elbows:sides.map(s=>[s*(pull?.39:row?.26:.28),pull?.88:row?.81:1.00,pull?.11:row?-.22:.15]),
  hands:sides.map(s=>[s*(pull?.38:row?.13:.29),pull?1.13:row?.79:1.02,pull?.19:row?.07:.39])
 };
 const seat=row?.39:.46;
 const gear=[
  [[0,seat,-.35],[0,seat,row?.72:.20],.23],
  [[0,seat-.04,-.16],[0,.03,-.16],.07]
 ];
 if(row)gear.push([[0,.04,.89],[0,1.38,.89],.07]);
 else if(pull)gear.push([[0,.04,.46],[0,1.90,.46],.07],[[0,1.90,.46],[0,1.90,.12],.07],[[-.21,.59,.18],[.21,.59,.18],.08]);
 else gear.push([[0,.48,-.20],[0,1.14,-.20],.24],[[-.43,.04,-.42],[-.43,1.27,-.42],.07],[[.43,.04,-.42],[.43,1.27,-.42],.07]);
 return {from,to,view:32,gear,handle:kind};
}

function overheadExtension() {
 const from=athlete([0,.90,-.04],[0,1.35,.17]);
 from.knees=[[-.15,.50,.20],[.15,.50,-.18]];
 from.feet=[[-.16,.07,.32],[.16,.07,-.34]];
 from.toes=[[-.16,.045,.46],[.16,.045,-.21]];
 from.elbows=sides.map(s=>[s*.13,1.65,.27]);
 from.hands=sides.map(s=>[s*.08,1.42,.09]);
 const to={...from,hands:sides.map(s=>[s*.09,1.87,.49])};
 return {from,to,view:62,handle:'rope',anchor:[0,1.84,-.66],gear:[[[0,.04,-.66],[0,1.88,-.66],.07]]};
}

function cableCurl() {
 const model=curl(false);
 delete model.weight;
 return {...model,view:58,handle:'bar',anchor:[0,.08,.46],gear:[[[0,.04,.50],[0,1.30,.50],.07]]};
}

// Lying poses share the hip on the floor; chest height sets how far the trunk curls.
function lying(chest) {
 const pose=athlete([0,.17,0],chest);
 pose.knees=sides.map(s=>[s*.13,.46,.30]);
 pose.feet=sides.map(s=>[s*.13,.07,.55]);
 pose.toes=sides.map(s=>[s*.13,.045,.68]);
 return pose;
}

function crunch() {
 const from=lying([0,.18,-.50]);
 from.elbows=sides.map(s=>[s*.38,.26,-.32]);
 from.hands=sides.map(s=>[s*.07,.34,-.40]);
 const to=lying([0,.40,-.36]);
 to.elbows=sides.map(s=>[s*.38,.50,-.18]);
 to.hands=sides.map(s=>[s*.07,.58,-.25]);
 return {from,to,view:74,weight:'goblet',gear:[[[0,.013,-.95],[0,.013,.80],.2]]};
}

function legRaise() {
 const from=athlete([0,.17,0],[0,.18,-.50]);
 from.elbows=sides.map(s=>[s*.27,.12,-.25]);
 from.hands=sides.map(s=>[s*.27,.09,.02]);
 from.knees=sides.map(s=>[s*.12,.14,.43]);
 from.feet=sides.map(s=>[s*.12,.12,.87]);
 from.toes=sides.map(s=>[s*.12,.25,.89]);
 const to={...from,
  knees:sides.map(s=>[s*.12,.58,.12]),
  feet:sides.map(s=>[s*.12,1.01,.22]),
  toes:sides.map(s=>[s*.12,1.04,.09])
 };
 return {from,to,view:74,gear:[[[0,.013,-.95],[0,.013,1.0],.2]]};
}

function rearFly() {
 const from=athlete();
 from.elbows=[from.elbows[0],[.04,1.41,.26]];
 from.hands=[from.hands[0],[-.24,1.38,.36]];
 const to={...from,elbows:[from.elbows[0],[.52,1.42,.08]],hands:[from.hands[0],[.80,1.40,.14]]};
 return {from,to,view:18,anchor:[-.86,1.40,.40],anchorHand:1,gear:[[[-.92,.04,.42],[-.92,1.90,.42],.07]]};
}

// The body stays in one straight line from shoulders to feet as the chest lowers.
function pushUp() {
 const plank=(chest,elbows)=>{
  const feet=[0,.13,.82];
  const pose=athlete(mixPoint(chest,feet,.5),chest);
  pose.knees=sides.map(s=>[s*.12,...mixPoint(chest,feet,.75).slice(1)]);
  pose.feet=sides.map(s=>[s*.12,feet[1],feet[2]]);
  pose.toes=sides.map(s=>[s*.12,.03,.88]);
  pose.elbows=elbows;
  pose.hands=sides.map(s=>[s*.30,.05,-.47]);
  return pose;
 };
 const from=plank([0,.60,-.47],sides.map(s=>[s*.27,.33,-.47]));
 const to=plank([0,.22,-.43],sides.map(s=>[s*.42,.32,-.33]));
 return {from,to,view:70,gear:[]};
}

// Hands stay on the bar while the body rises; knees stay bent with the feet crossed behind.
function pullUp() {
 const hang=(lift,elbows)=>{
  const pose=athlete([0,.94+lift,0],[0,1.42+lift,0]);
  pose.knees=sides.map(s=>[s*.12,.55+lift,.06]);
  pose.feet=sides.map(s=>[s*.05,.30+lift,-.22]);
  pose.toes=sides.map(s=>[s*.05,.22+lift,-.31]);
  pose.elbows=elbows;
  pose.hands=sides.map(s=>[s*.36,1.95,.04]);
  return pose;
 };
 const from=hang(0,sides.map(s=>[s*.30,1.69,.02]));
 const to=hang(.33,sides.map(s=>[s*.46,1.70,.06]));
 return {from,to,view:20,gear:[
  [[-.62,1.96,.04],[.62,1.96,.04],.04],
  [[-.62,.04,.04],[-.62,1.96,.04],.06],
  [[.62,.04,.04],[.62,1.96,.04],.06]
 ]};
}

const motionViews = {
 press:()=>benchPress(false,false), row:supportedRow, pulldown:()=>seated('pulldown'),
 fly:()=>benchPress(false,true), curl:()=>curl(false), squat, hinge, calf, birdDog,
 incline:()=>benchPress(true,false), cable:()=>seated('row'),
 machinePress:()=>seated('press'), hammer:()=>curl(true),
 lateral:lateralRaise, pushdown,
 overhead:overheadExtension, cableCurl, crunch, legRaise, rearFly, pushUp, pullUp
};

function renderMotion(ctx,model,position,angle) {
 const width=ctx.canvas.width,height=ctx.canvas.height;
 const zoom=Math.min(width/3.8,height/2.28);
 const yaw=angle*Math.PI/180, side=Math.cos(yaw), forward=Math.sin(yaw);
 const project=([x,y,z])=>{
  const depth=x*forward+z*side;
  return {x:width*.5+zoom*(x*side-z*forward),y:height*.90-zoom*(y*.976-depth*.21),depth:depth+y*.14};
 };
 ctx.clearRect(0,0,width,height);
 const items=[];
 const line=(a,b,size,color)=>{
  const from=project(a),to=project(b);
  items.push([(from.depth+to.depth)/2,()=>{
   ctx.beginPath();
   ctx.moveTo(from.x,from.y);
   ctx.lineTo(to.x,to.y);
   ctx.lineWidth=size*zoom;
   ctx.lineCap='round';
   ctx.strokeStyle=color;
   ctx.stroke();
  }]);
 };
 const dot=(a,size,color)=>{
  const p=project(a);
  items.push([p.depth,()=>{
   ctx.beginPath();
   ctx.arc(p.x,p.y,size*zoom,0,Math.PI*2);
   ctx.fillStyle=color;
   ctx.fill();
  }]);
 };
 for(let i=-5;i<=5;i++){
  const edge=i*.24;
  line([edge,0,-1.2],[edge,0,1.2],.006,'#dfd3c7');
  line([-1.2,0,edge],[1.2,0,edge],.006,'#dfd3c7');
 }
 const drawItems=()=>items.sort((a,b)=>a[0]-b[0]).forEach(([,draw])=>draw());
 drawItems();
 items.length=0;
 const pose=Object.fromEntries(Object.entries(model.from).map(([key,from])=>
  [key,Array.isArray(from[0])?from.map((p,i)=>mixPoint(p,model.to[key][i],position)):mixPoint(from,model.to[key],position)]));
 if(model.curl){
  const elbowAngle=-Math.PI*.5+position*Math.PI*.84;
  pose.hands=pose.elbows.map(([x,y,z])=>[x,y+.26*Math.sin(elbowAngle),z+.26*Math.cos(elbowAngle)]);
 }
 for(const [a,b,w] of model.gear)line(a,b,w,'#8c827e');
 const {hip,chest,head,shoulders,elbows,hands,knees,feet,toes}=pose;
 line(hip,chest,.31,'#a7503e');
 line(shoulders[0],shoulders[1],.19,'#a7503e');
 line(chest,head,.103,'#b37e58');
 dot(head,.105,'#c59066');
 for(let i=0;i<2;i++){
  const fromHip=[sides[i]*.115,hip[1],hip[2]];
  line(fromHip,knees[i],.139,'#4e4d54');
  line(knees[i],feet[i],.105,'#65616a');
  line(feet[i],toes[i],.09,'#34323a');
  line(shoulders[i],elbows[i],.098,'#c59066');
  line(elbows[i],hands[i],.082,'#d5a277');
  dot(hands[i],.048,'#d5a277');
 }
 if(model.weight){
  const dumbbell=([x,y,z],axis='x')=>{
   const offset={x:[.075,0,0],y:[0,.075,0],z:[0,0,.075]}[axis];
   const a=[x-offset[0],y-offset[1],z-offset[2]];
   const b=[x+offset[0],y+offset[1],z+offset[2]];
   line(a,b,.036,'#48444a');
   dot(a,.061,'#34323a');
   dot(b,.061,'#34323a');
  };
  if(model.weight==='goblet')dumbbell(mixPoint(hands[0],hands[1],.5),'y');
  else (model.weight==='right'?[hands[1]]:hands).forEach(hand=>dumbbell(hand,model.weight==='hammer'?'y':model.weight==='lateral'?'z':'x'));
 }
 if(model.handle){
  line(hands[0],hands[1],.034,'#45424a');
  const middle=mixPoint(hands[0],hands[1],.5);
  if(model.handle==='pulldown')line([0,1.90,.12],middle,.013,'#777078');
  if(model.handle==='row')line([0,.79,.89],middle,.013,'#777078');
  if(model.handle==='pushdown')line([0,2.02,.42],middle,.013,'#777078');
  if(model.handle==='press'){
   for(let i=0;i<2;i++)line([sides[i]*.43,1.27,-.42],hands[i],.043,'#777078');
  }
 }
 // A cable runs from its pulley to the handle, or to one hand for single-arm moves.
 if(model.anchor){
  const end=model.anchorHand===undefined?mixPoint(hands[0],hands[1],.5):hands[model.anchorHand];
  line(model.anchor,end,.013,'#777078');
  if(model.anchorHand!==undefined)dot(end,.032,'#45424a');
 }
 drawItems();
}

function connectRepViewer(panel,key) {
 const canvas=panel.querySelector('canvas');
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const model=motionViews[key]();
 const position=panel.querySelector('[data-rep-position]');
 const angle=panel.querySelector('[data-rep-angle]');
 const play=panel.querySelector('[data-rep-play]');
 angle.value=model.view;
 const draw=()=>renderMotion(ctx,model,Number(position.value)/100,Number(angle.value));
 let frame=0,start=0,drag;
 function stop(){
  cancelAnimationFrame(frame);
  frame=0;
  play.textContent='Play rep';
  play.setAttribute('aria-pressed','false');
 }
 function tick(time){
  if(!panel.isConnected||!panel.closest('details').open){stop();return}
  if(!start)start=time;
  const phase=(time-start)/4400*Math.PI*2;
  position.value=Math.round((1-Math.cos(phase))*50);
  draw();
  frame=requestAnimationFrame(tick);
 }
 play.addEventListener('click',()=>{
  if(frame){stop();return}
  start=0;
  play.textContent='Pause rep';
  play.setAttribute('aria-pressed','true');
  frame=requestAnimationFrame(tick);
 });
 position.addEventListener('input',()=>{stop();draw()});
 angle.addEventListener('input',draw);
 canvas.addEventListener('pointerdown',event=>{
  drag={x:event.clientX,angle:Number(angle.value)};
  canvas.setPointerCapture(event.pointerId);
 });
 canvas.addEventListener('pointermove',event=>{
  if(!drag)return;
  angle.value=Math.max(-180,Math.min(180,drag.angle+(event.clientX-drag.x)*.85));
  draw();
 });
 canvas.addEventListener('lostpointercapture',()=>{drag=null});
 draw();
}

function bindRepViewers(root) {
 for(const detail of root.querySelectorAll('[data-lift]')){
  const initialize=()=>{
   if(!detail.open||detail.dataset.viewerReady)return;
   detail.dataset.viewerReady='true';
   connectRepViewer(detail.querySelector('.rep-viewer'),detail.dataset.lift);
  };
  detail.addEventListener('toggle',initialize);
  initialize();
 }
}
