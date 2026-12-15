/* Exercise figures. Each lift is a start pose and an end pose of joint positions [side, height, forward] in metres,
   with the floor at height 0 and the figure facing forward. A WebGL shader draws a shaded body around the joints
   and colours the muscles the lift works. The same code renders the offline poster images in assets/figures. */
const mixPoint = (from,to,t) => from.map((value,i)=>value+(to[i]-value)*t);
const sides = [-1,1];

function athlete(hip=[0,.96,0], chest=[0,1.44,0]) {
 const headOffset=chest.map((value,i)=>value-hip[i]);
 const length=Math.hypot(...headOffset);
 const head=chest.map((value,i)=>value+headOffset[i]*.23/length);
 return {
  hip,chest,head,
  shoulders:sides.map(s=>[s*.2,chest[1],chest[2]]),
  elbows:sides.map(s=>[s*.25,1.16,.01]),
  hands:sides.map(s=>[s*.26,.91,.03]),
  knees:sides.map(s=>[s*.13,.53,.035]),
  feet:sides.map(s=>[s*.14,.08,-.02]),
  toes:sides.map(s=>[s*.15,.03,.13])
 };
}
// Moves a standing pose's arms down with the body, for seated or bent-over versions of a lift.
const shift = (points,[x,y,z]) => points.map(p=>[p[0]+x,p[1]+y,p[2]+z]);

function benchPress(incline,fly) {
 const hip=[0,.6,-.13];
 const chest=[0,incline?.83:.63,incline?-.56:-.61];
 const pose=athlete(hip,chest);
 pose.knees=sides.map(s=>[s*.22,.5,.26]);
 pose.feet=sides.map(s=>[s*.24,.08,.34]);
 pose.toes=sides.map(s=>[s*.25,.03,.48]);
 const high={...pose,
  elbows:sides.map(s=>[s*.25,chest[1]+.26,chest[2]+.04]),
  hands:sides.map(s=>[s*.22,chest[1]+.51,chest[2]+.05])
 };
 const low={...pose,
  elbows:sides.map(s=>[s*.44,chest[1]-.02,chest[2]+.1]),
  hands:sides.map(s=>[s*(fly?.66:.44),chest[1]+(fly?.1:.23),chest[2]+(fly?.1:.12)])
 };
 return {
  from:fly?high:low,to:fly?low:high,view:40,elev:20,weight:'pair',
  gear:[
   [[0,.5,.3],[0,.5,-.16],.27,'pad'],
   [[0,.5,-.16],[0,incline?.74:.5,incline?-.8:-.86],.27,'pad'],
   [[0,.45,.2],[0,.03,.2],.06],
   [[0,.45,-.6],[0,.03,-.6],.06],
   [[0,.03,-.72],[0,.03,.32],.07]
  ]
 };
}

function supportedRow() {
 const from=athlete([0,.75,.22],[0,.86,-.25]);
 from.knees=[[-.13,.52,.24],[.3,.47,.34]];
 from.feet=[[-.13,.52,.55],[.34,.08,.35]];
 from.toes=[[-.13,.56,.66],[.35,.03,.5]];
 from.elbows=[[-.2,.69,-.27],[.23,.6,-.25]];
 from.hands=[[-.2,.52,-.3],[.23,.33,-.24]];
 const to={...from,elbows:[from.elbows[0],[.27,.86,.0]],hands:[from.hands[0],[.24,.62,-.03]]};
 return {from,to,view:128,elev:22,weight:'right',gear:[
  [[-.14,.47,-.5],[-.14,.47,.7],.28,'pad'],
  [[-.14,.42,.5],[-.14,.03,.5],.06],
  [[-.14,.42,-.35],[-.14,.03,-.35],.06]
 ]};
}

function curl(hammer) {
 const from=athlete();
 const to={...from,hands:sides.map(s=>[s*.26,1.37,.15])};
 return {from,to,view:24,weight:hammer?'hammer':'pair',curl:true,gear:[]};
}

function lateralRaise() {
 const from=athlete();
 from.elbows=sides.map(s=>[s*.27,1.17,.03]);
 from.hands=sides.map(s=>[s*.3,.93,.07]);
 const to={...from,
  elbows:sides.map(s=>[s*.47,1.39,.05]),
  hands:sides.map(s=>[s*.71,1.37,.08])
 };
 return {from,to,view:34,elev:22,weight:'lateral',gear:[]};
}

function seatedLateral() {
 const model=lateralRaise();
 const seat=pose=>{
  const down=[0,-.4,-.02];
  const result={...pose,hip:[0,.58,-.04],chest:[0,1.05,-.03],
   elbows:shift(pose.elbows,down),hands:shift(pose.hands,down),
   knees:sides.map(s=>[s*.17,.55,.34]),feet:sides.map(s=>[s*.2,.08,.4]),toes:sides.map(s=>[s*.21,.03,.54])};
  const fresh=athlete(result.hip,result.chest);
  return {...result,head:fresh.head,shoulders:fresh.shoulders};
 };
 return {...model,from:seat(model.from),to:seat(model.to),view:20,gear:[
  [[0,.47,.16],[0,.47,-.55],.3,'pad'],
  [[0,.43,.06],[0,.03,.06],.06],
  [[0,.43,-.45],[0,.03,-.45],.06]
 ]};
}

function pushdown() {
 const from=athlete([0,.96,0],[0,1.43,.07]);
 from.elbows=sides.map(s=>[s*.21,1.17,.05]);
 from.hands=sides.map(s=>[s*.11,1.2,.31]);
 const to={...from,hands:sides.map(s=>[s*.13,.92,.11])};
 return {from,to,view:140,handle:'pushdown',gear:[
  [[0,.04,.6],[0,2.04,.6],.08],
  [[0,2.02,.6],[0,2.02,.42],.06]
 ]};
}

function squat() {
 const from=athlete();
 from.elbows=sides.map(s=>[s*.18,1.18,.2]);
 from.hands=sides.map(s=>[s*.085,1.39,.27]);
 const to=athlete([0,.55,-.22],[0,1.03,-.02]);
 to.knees=sides.map(s=>[s*.2,.45,.22]);
 to.elbows=sides.map(s=>[s*.18,.77,.17]);
 to.hands=sides.map(s=>[s*.085,.98,.24]);
 to.feet=from.feet;
 to.toes=from.toes;
 return {from,to,view:36,weight:'goblet',gear:[]};
}

function splitSquat() {
 const stance=(hip,chest,front,back)=>{
  const pose=athlete(hip,chest);
  pose.knees=[front,back];
  pose.feet=[[-.13,.08,.3],[.13,.15,-.62]];
  pose.toes=[[-.14,.03,.44],[.13,.02,-.53]];
  pose.elbows=sides.map(s=>[s*.25,chest[1]-.28,chest[2]+.01]);
  pose.hands=sides.map(s=>[s*.27,chest[1]-.53,chest[2]+.03]);
  return pose;
 };
 return {
  from:stance([0,.86,-.05],[0,1.34,-.03],[-.13,.47,.16],[.13,.5,-.35]),
  to:stance([0,.56,-.03],[0,1.04,-.01],[-.13,.48,.4],[.13,.11,-.22]),
  view:72,weight:'carry',gear:[]
 };
}

function legPress() {
 const press=(knee,foot,toe)=>{
  const pose=athlete([0,.52,-.08],[0,.84,-.48]);
  pose.knees=sides.map(s=>[s*.16,...knee]);
  pose.feet=sides.map(s=>[s*.16,...foot]);
  pose.toes=sides.map(s=>[s*.16,...toe]);
  pose.elbows=sides.map(s=>[s*.3,.68,-.27]);
  pose.hands=sides.map(s=>[s*.32,.5,-.06]);
  return pose;
 };
 return {
  from:press([.9,.15],[.68,.53],[.82,.6]),
  to:press([.64,.35],[.69,.79],[.83,.85]),
  view:70,elev:16,gear:[
   [[0,.42,.18],[0,.42,-.2],.32,'pad'],
   [[0,.45,-.2],[0,.88,-.76],.32,'pad'],
   [[0,.38,0],[0,.08,0],.07],
   [[0,.06,-.75],[0,.06,1.25],.08],
   [[0,.46,.95],[0,.06,1.2],.07],
   [[0,.4,.62],[0,1.0,.55],.5,'plate',[0,.01,.26]],
   [[0,.7,.66],[0,.76,1.2],.06,'',[0,.01,.26]],
   [[-.32,.5,-.06],[-.32,.38,-.06],.05],
   [[.32,.5,-.06],[.32,.38,-.06],.05]
  ]
 };
}

function hinge() {
 const from=athlete();
 const to=athlete([0,.87,-.25],[0,1.1,.18]);
 to.knees=sides.map(s=>[s*.14,.51,.01]);
 to.elbows=sides.map(s=>[s*.22,.83,.17]);
 to.hands=sides.map(s=>[s*.22,.57,.14]);
 return {from,to,view:118,weight:'pair',gear:[]};
}

function gluteBridge() {
 const bridge=(hip,chest,knee)=>{
  const pose=athlete(hip,chest);
  pose.knees=sides.map(s=>[s*.14,...knee]);
  pose.feet=sides.map(s=>[s*.14,.08,.5]);
  pose.toes=sides.map(s=>[s*.15,.03,.63]);
  pose.elbows=sides.map(s=>[s*.27,.07,-.22]);
  pose.hands=sides.map(s=>[s*.28,.05,.04]);
  return pose;
 };
 return {
  from:bridge([0,.14,.02],[0,.14,-.46],[.45,.28]),
  to:bridge([0,.42,-.08],[0,.16,-.5],[.49,.36]),
  view:96,elev:7,gear:[[[0,.012,-.95],[0,.012,.75],.62,'mat']]
 };
}

function calf() {
 const from=athlete();
 from.hands=[[-.33,1.04,.26],[.27,.88,.01]];
 from.elbows=[[-.3,1.2,.12],[.25,1.16,.01]];
 const raise=p=>[p[0],p[1]+.11,p[2]-.025];
 const to=Object.fromEntries(Object.entries(from).map(([key,value])=>[key,Array.isArray(value[0])?value.map(raise):raise(value)]));
 to.toes=from.toes;
 to.hands[0]=from.hands[0];
 return {from,to,view:-145,gear:[
  [[-.35,0,.26],[-.35,1.02,.26],.055],
  [[-.35,1.04,.26],[-.35,1.04,.43],.055]
 ]};
}

function birdDog() {
 const from=athlete([0,.52,.35],[0,.53,-.14]);
 from.elbows=sides.map(s=>[s*.2,.28,-.16]);
 from.hands=sides.map(s=>[s*.2,.04,-.17]);
 from.knees=sides.map(s=>[s*.13,.06,.36]);
 from.feet=sides.map(s=>[s*.13,.07,.76]);
 from.toes=sides.map(s=>[s*.13,.03,.86]);
 const to={...from,
  elbows:[[-.2,.53,-.4],from.elbows[1]],
  hands:[[-.2,.54,-.66],from.hands[1]],
  knees:[from.knees[0],[.13,.5,.73]],
  feet:[from.feet[0],[.13,.49,1.15]],
  toes:[from.toes[0],[.13,.39,1.21]]
 };
 return {from,to,view:58,elev:28,gear:[[[0,.012,-.75],[0,.012,1.05],.62,'mat']]};
}

function seated(kind) {
 const row=kind==='row';
 const pull=kind==='pulldown';
 const from=athlete([0,row?.48:.56,-.06],[0,row?1.02:1.08,row?-.1:-.08]);
 from.knees=sides.map(s=>[s*.19,row?.6:.53,row?.36:.33]);
 from.feet=sides.map(s=>[s*.19,row?.37:.08,row?.72:.36]);
 from.toes=sides.map(s=>[s*.19,row?.46:.03,row?.78:.5]);
 from.elbows=sides.map(s=>[s*(pull?.3:.33),pull?1.33:.86,pull?-.02:row?.24:-.12]);
 from.hands=sides.map(s=>[s*(pull?.38:row?.13:.3),pull?1.58:row?.8:1.02,pull?.06:row?.49:.1]);
 const to={...from,
  elbows:sides.map(s=>[s*(pull?.36:row?.25:.28),pull?.9:row?.82:1.0,pull?.04:row?-.22:.15]),
  hands:sides.map(s=>[s*(pull?.36:row?.13:.29),pull?1.13:row?.8:1.02,pull?.16:row?.07:.39])
 };
 const seat=row?.4:.47;
 const gear=[
  [[0,seat,-.35],[0,seat,row?.6:.2],.3,'pad'],
  [[0,seat-.04,-.16],[0,.03,-.16],.07]
 ];
 if(row)gear.push([[0,.04,.92],[0,1.36,.92],.08],[[0,.42,.86],[0,.42,.95],.2,'plate']);
 else if(pull)gear.push([[0,.04,.5],[0,1.98,.5],.08],[[0,1.96,.52],[0,1.96,.1],.07],[[-.22,.68,.22],[.22,.68,.22],.1]);
 else gear.push([[0,.5,-.2],[0,1.16,-.2],.27,'pad'],[[-.44,.04,-.42],[-.44,1.28,-.42],.07],[[.44,.04,-.42],[.44,1.28,-.42],.07],[[-.44,1.28,-.42],[.44,1.28,-.42],.07]);
 return {from,to,view:pull?-150:row?122:34,elev:pull?12:row?18:10,gear,handle:kind};
}

function pecDeck() {
 const from=athlete([0,.56,-.06],[0,1.08,-.08]);
 from.knees=sides.map(s=>[s*.19,.53,.33]);
 from.feet=sides.map(s=>[s*.19,.08,.36]);
 from.toes=sides.map(s=>[s*.19,.03,.5]);
 from.elbows=sides.map(s=>[s*.46,1.03,-.07]);
 from.hands=sides.map(s=>[s*.64,1.02,.12]);
 const to={...from,elbows:sides.map(s=>[s*.3,1.02,.16]),hands:sides.map(s=>[s*.08,1.02,.34])};
 return {from,to,view:28,elev:18,handle:'deck',gear:[
  [[0,.47,-.35],[0,.47,.2],.3,'pad'],
  [[0,.43,-.16],[0,.03,-.16],.07],
  [[0,.5,-.2],[0,1.16,-.2],.27,'pad'],
  [[0,.04,-.44],[0,1.72,-.44],.08],
  [[0,1.7,-.44],[0,1.7,-.18],.07]
 ]};
}

function overheadExtension() {
 const from=athlete([0,.9,-.04],[0,1.35,.17]);
 from.knees=[[-.15,.5,.22],[.15,.5,-.18]];
 from.feet=[[-.16,.08,.32],[.16,.13,-.36]];
 from.toes=[[-.16,.03,.46],[.16,.02,-.25]];
 from.elbows=sides.map(s=>[s*.13,1.65,.27]);
 from.hands=sides.map(s=>[s*.08,1.42,.09]);
 const to={...from,hands:sides.map(s=>[s*.09,1.87,.49])};
 return {from,to,view:62,handle:'rope',anchor:[0,1.84,-.66],gear:[
  [[0,.04,-.7],[0,1.92,-.7],.08],
  [[0,1.84,-.7],[0,1.84,-.64],.05]
 ]};
}

function cableCurl() {
 const model=curl(false);
 delete model.weight;
 return {...model,view:58,handle:'bar',anchor:[0,.1,.48],gear:[
  [[0,.04,.52],[0,1.32,.52],.08],
  [[0,.1,.52],[0,.1,.47],.05]
 ]};
}

// Lying poses share the hip on the floor; chest height sets how far the trunk curls.
function lying(chest) {
 const pose=athlete([0,.15,0],chest);
 pose.knees=sides.map(s=>[s*.13,.46,.3]);
 pose.feet=sides.map(s=>[s*.13,.08,.55]);
 pose.toes=sides.map(s=>[s*.14,.03,.68]);
 return pose;
}

function crunch() {
 const from=lying([0,.15,-.48]);
 from.elbows=sides.map(s=>[s*.36,.2,-.32]);
 from.hands=sides.map(s=>[s*.07,.3,-.42]);
 const to=lying([0,.38,-.38]);
 to.elbows=sides.map(s=>[s*.36,.44,-.2]);
 to.hands=sides.map(s=>[s*.07,.56,-.27]);
 return {from,to,view:74,elev:14,gear:[[[0,.012,-.95],[0,.012,.8],.62,'mat']]};
}

function legRaise() {
 const from=athlete([0,.14,0],[0,.14,-.48]);
 from.elbows=sides.map(s=>[s*.27,.07,-.24]);
 from.hands=sides.map(s=>[s*.28,.05,.03]);
 from.knees=sides.map(s=>[s*.12,.11,.44]);
 from.feet=sides.map(s=>[s*.12,.09,.87]);
 from.toes=sides.map(s=>[s*.12,.2,.92]);
 const to={...from,
  knees:sides.map(s=>[s*.12,.56,.15]),
  feet:sides.map(s=>[s*.12,.98,.26]),
  toes:sides.map(s=>[s*.12,1.03,.13])
 };
 return {from,to,view:74,elev:14,gear:[[[0,.012,-.95],[0,.012,1.05],.62,'mat']]};
}

function plank() {
 const hold=(hip,knee,foot,toe)=>{
  const pose=athlete(hip,[0,.33,-.47]);
  pose.knees=sides.map(s=>[s*.12,...knee]);
  pose.feet=sides.map(s=>[s*.12,...foot]);
  pose.toes=sides.map(s=>[s*.12,...toe]);
  pose.elbows=sides.map(s=>[s*.19,.05,-.46]);
  pose.hands=sides.map(s=>[s*.1,.04,-.71]);
  return pose;
 };
 return {
  from:hold([0,.4,0],[.06,.28],[.17,.68],[.03,.76]),
  to:hold([0,.26,0],[.18,.45],[.1,.87],[.02,.95]),
  view:72,elev:14,gear:[[[0,.012,-.95],[0,.012,1.05],.62,'mat']]
 };
}

function rearFly() {
 const from=athlete();
 from.elbows=[from.elbows[0],[.04,1.41,.26]];
 from.hands=[from.hands[0],[-.24,1.38,.36]];
 const to={...from,elbows:[from.elbows[0],[.5,1.42,.08]],hands:[from.hands[0],[.78,1.4,.14]]};
 return {from,to,view:158,anchor:[-.86,1.4,.4],anchorHand:1,gear:[
  [[-.92,.04,.42],[-.92,1.92,.42],.08],
  [[-.92,1.4,.42],[-.86,1.4,.4],.05]
 ]};
}

function reverseFly() {
 const bent=(elbows,hands)=>{
  const pose=athlete([0,.9,-.26],[0,1.05,.2]);
  pose.knees=sides.map(s=>[s*.14,.52,.04]);
  pose.elbows=elbows;
  pose.hands=hands;
  return pose;
 };
 return {
  from:bent(sides.map(s=>[s*.25,.79,.25]),sides.map(s=>[s*.22,.55,.28])),
  to:bent(sides.map(s=>[s*.46,1.0,.23]),sides.map(s=>[s*.7,.98,.26])),
  view:155,elev:28,weight:'lateral',gear:[]
 };
}

// The body stays in one straight line from shoulders to feet as the chest lowers.
function pushUp() {
 const plankPose=(chest,elbows)=>{
  const feet=[0,.13,.82];
  const pose=athlete(mixPoint(chest,feet,.5),chest);
  pose.knees=sides.map(s=>[s*.12,...mixPoint(chest,feet,.75).slice(1)]);
  pose.feet=sides.map(s=>[s*.12,feet[1],feet[2]]);
  pose.toes=sides.map(s=>[s*.12,.02,.9]);
  pose.elbows=elbows;
  pose.hands=sides.map(s=>[s*.3,.04,-.47]);
  return pose;
 };
 const from=plankPose([0,.62,-.47],sides.map(s=>[s*.27,.33,-.47]));
 const to=plankPose([0,.25,-.43],sides.map(s=>[s*.42,.32,-.33]));
 return {from,to,view:70,elev:14,gear:[]};
}

// Hands stay on the bar while the body rises; knees stay bent with the feet crossed behind.
function pullUp() {
 const hang=(lift,elbows)=>{
  const pose=athlete([0,.94+lift,0],[0,1.42+lift,0]);
  pose.knees=sides.map(s=>[s*.12,.55+lift,.08]);
  pose.feet=sides.map(s=>[s*.05,.27+lift,-.24]);
  pose.toes=sides.map(s=>[s*.05,.15+lift,-.29]);
  pose.elbows=elbows;
  pose.hands=sides.map(s=>[s*.36,1.95,.04]);
  return pose;
 };
 const from=hang(0,sides.map(s=>[s*.3,1.69,.02]));
 const to=hang(.33,sides.map(s=>[s*.46,1.7,.06]));
 return {from,to,view:-158,gear:[
  [[-.66,1.96,.04],[.66,1.96,.04],.04],
  [[-.66,.04,.04],[-.66,1.98,.04],.07],
  [[.66,.04,.04],[.66,1.98,.04],.07]
 ]};
}

// The Smith bar runs straight up and down on its rails, so the hands keep one grip width over mid-chest.
function smithPress() {
 const model=benchPress(false,false);
 const grip=(elbows,height)=>({...model.from,elbows,hands:sides.map(s=>[s*.38,height,-.53])});
 return {...model,weight:undefined,handle:'smith',
  from:grip(sides.map(s=>[s*.45,.56,-.49]),.8),
  to:grip(sides.map(s=>[s*.3,.9,-.57]),1.12),
  gear:[...model.gear,
   [[-.55,.04,-.53],[-.55,1.45,-.53],.07],
   [[.55,.04,-.53],[.55,1.45,-.53],.07]
  ]
 };
}

// Standing between two pulleys at shoulder height, the hands sweep from wide to together in front of the chest.
function cableFly() {
 const stand=(elbows,hands)=>{
  const pose=athlete([0,.9,-.04],[0,1.36,.1]);
  pose.knees=[[-.15,.5,.22],[.15,.5,-.18]];
  pose.feet=[[-.16,.08,.32],[.16,.13,-.36]];
  pose.toes=[[-.16,.03,.46],[.16,.02,-.25]];
  pose.elbows=elbows;
  pose.hands=hands;
  return pose;
 };
 return {
  from:stand(sides.map(s=>[s*.46,1.31,.06]),sides.map(s=>[s*.64,1.3,.23])),
  to:stand(sides.map(s=>[s*.3,1.3,.33]),sides.map(s=>[s*.1,1.3,.49])),
  view:30,elev:16,anchors:sides.map(s=>[s*.92,1.4,-.2]),gear:[
   [[-.96,.04,-.22],[-.96,1.9,-.22],.08],
   [[.96,.04,-.22],[.96,1.9,-.22],.08]
  ]
 };
}

// Forearms rest on the pads and the back stays on the back pad while the knees rise toward the chest.
function kneeRaise() {
 const hang=(knee,foot,toe)=>{
  const pose=athlete([0,1.2,-.02],[0,1.68,-.04]);
  pose.elbows=sides.map(s=>[s*.25,1.41,-.02]);
  pose.hands=sides.map(s=>[s*.25,1.43,.23]);
  pose.knees=sides.map(s=>[s*.12,...knee]);
  pose.feet=sides.map(s=>[s*.12,...foot]);
  pose.toes=sides.map(s=>[s*.12,...toe]);
  return pose;
 };
 return {
  from:hang([.74,.08],[.3,.05],[.25,.17]),
  to:hang([1.24,.4],[.8,.5],[.77,.63]),
  view:62,elev:12,gear:[
   [[0,1.05,-.15],[0,1.72,-.15],.32,'pad'],
   [[-.27,1.35,-.12],[-.27,1.35,.2],.1,'pad'],
   [[.27,1.35,-.12],[.27,1.35,.2],.1,'pad'],
   [[-.25,1.36,.25],[-.25,1.5,.25],.045],
   [[.25,1.36,.25],[.25,1.5,.25],.045],
   [[-.33,.04,-.24],[-.33,1.8,-.24],.07],
   [[.33,.04,-.24],[.33,1.8,-.24],.07]
  ]
 };
}

const figureModels = {
 press:()=>benchPress(false,false), row:supportedRow, pulldown:()=>seated('pulldown'),
 fly:()=>benchPress(false,true), curl:()=>curl(false), squat, hinge, calf, birdDog,
 incline:()=>benchPress(true,false), cable:()=>seated('row'),
 machinePress:()=>seated('press'), hammer:()=>curl(true),
 lateral:lateralRaise, pushdown,
 overhead:overheadExtension, cableCurl, crunch, legRaise, rearFly, pushUp, pullUp,
 pecDeck, seatedLateral, reverseFly, legPress, splitSquat, gluteBridge, plank,
 smithPress, cableFly, kneeRaise
};

// The order matches the shader's muscle slots.
const muscleGroups = ['chest','frontDelts','sideDelts','rearDelts','biceps','triceps','forearms','lats','upperBack','lowerBack','abs','obliques','glutes','quads','hamstrings','calves'];
const muscleNames = {
 chest:'Chest', frontDelts:'Front shoulders', sideDelts:'Side shoulders', rearDelts:'Rear shoulders',
 biceps:'Biceps', triceps:'Triceps', forearms:'Forearms', lats:'Lats', upperBack:'Upper back', lowerBack:'Lower back',
 abs:'Abs', obliques:'Obliques', glutes:'Glutes', quads:'Quads', hamstrings:'Hamstrings', calves:'Calves'
};
// [main muscles, helping muscles] for each lift.
const liftMuscles = {
 press:[['chest'],['frontDelts','triceps']],
 incline:[['chest','frontDelts'],['triceps']],
 machinePress:[['chest'],['frontDelts','triceps']],
 pushUp:[['chest'],['frontDelts','triceps','abs']],
 fly:[['chest'],['frontDelts']],
 pecDeck:[['chest'],['frontDelts']],
 smithPress:[['chest'],['frontDelts','triceps']],
 cableFly:[['chest'],['frontDelts']],
 row:[['lats','upperBack'],['rearDelts','biceps','forearms']],
 cable:[['upperBack','lats'],['rearDelts','biceps']],
 pulldown:[['lats'],['biceps','upperBack','rearDelts']],
 pullUp:[['lats'],['biceps','upperBack','forearms','abs']],
 curl:[['biceps'],['forearms']],
 hammer:[['biceps','forearms'],[]],
 cableCurl:[['biceps'],['forearms']],
 pushdown:[['triceps'],[]],
 overhead:[['triceps'],[]],
 lateral:[['sideDelts'],['frontDelts','upperBack']],
 seatedLateral:[['sideDelts'],['frontDelts','upperBack']],
 rearFly:[['rearDelts'],['upperBack']],
 reverseFly:[['rearDelts'],['upperBack','lowerBack']],
 squat:[['quads','glutes'],['hamstrings','lowerBack','abs']],
 legPress:[['quads','glutes'],['hamstrings','calves']],
 splitSquat:[['quads','glutes'],['hamstrings','calves']],
 hinge:[['hamstrings','glutes'],['lowerBack','forearms']],
 gluteBridge:[['glutes'],['hamstrings','lowerBack']],
 calf:[['calves'],[]],
 birdDog:[['lowerBack','abs'],['glutes','rearDelts']],
 crunch:[['abs'],['obliques']],
 legRaise:[['abs'],['obliques','quads']],
 kneeRaise:[['abs'],['obliques','quads']],
 plank:[['abs'],['obliques','frontDelts','glutes']]
};

// Spherical direction interpolation so arms swing along anatomical arcs instead of cutting straight chords.
function slerpBone(origin,fromEnd,toEnd,t){
 const a=v3.sub(fromEnd,origin), b=v3.sub(toEnd,origin);
 const la=v3.len(a), lb=v3.len(b);
 if(la<.02||lb<.02)return mixPoint(fromEnd,toEnd,t);
 const ua=v3.mul(a,1/la), ub=v3.mul(b,1/lb);
 const dot=Math.max(-1,Math.min(1,v3.dot(ua,ub)));
 const len=la+(lb-la)*t;
 if(dot>.998||dot<-.98)return v3.add(origin,v3.mul(v3.norm(mixPoint(ua,ub,t)),len));
 const theta=Math.acos(dot), sinT=Math.sin(theta);
 const w0=Math.sin((1-t)*theta)/sinT, w1=Math.sin(t*theta)/sinT;
 return v3.add(origin,v3.mul(v3.add(v3.mul(ua,w0),v3.mul(ub,w1)),len));
}

function poseAt(model,t) {
 const pose=Object.fromEntries(Object.entries(model.from).map(([key,from])=>
  [key,Array.isArray(from[0])?from.map((p,i)=>mixPoint(p,model.to[key][i],t)):mixPoint(from,model.to[key],t)]));
 if(model.curl){
  const elbowAngle=-Math.PI*.5+t*Math.PI*.84;
  pose.hands=pose.elbows.map(([x,y,z])=>[x,y+.26*Math.sin(elbowAngle),z+.26*Math.cos(elbowAngle)]);
 }else if(t>0&&t<1&&!model.handle){
  // Preserve upper-arm and forearm bone lengths along smooth circular arcs on free-weight movements.
  for(const i of [0,1]){
   const shF=model.from.shoulders[i], shT=model.to.shoulders[i];
   const elF=model.from.elbows[i], elT=model.to.elbows[i];
   const haF=model.from.hands[i], haT=model.to.hands[i];
   const sh=pose.shoulders[i];
   const elOff=v3.sub(slerpBone([0,0,0],v3.sub(elF,shF),v3.sub(elT,shT),t),[0,0,0]);
   pose.elbows[i]=v3.add(sh,elOff);
   const haOff=v3.sub(slerpBone([0,0,0],v3.sub(haF,elF),v3.sub(haT,elT),t),[0,0,0]);
   pose.hands[i]=v3.add(pose.elbows[i],haOff);
  }
 }
 return pose;
}

const v3 = {
 add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],
 sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
 mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 len:a=>Math.hypot(a[0],a[1],a[2]),
 norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]}
};
// Removes the part of v along axis, keeping what points across the limb.
const across = (v,axis) => v3.sub(v,v3.mul(axis,v3.dot(v,axis)));

// Which way the front of each limb faces: biceps toward the forearm, quads away from the shin, calves away from the foot.
function limbFacing(a,b,c,fallback,flip) {
 const axis=v3.norm(v3.sub(b,a));
 const bend=across(v3.norm(v3.sub(c,b)),axis);
 const amount=Math.min(1,Math.max(0,(v3.len(bend)-.06)/.3));
 const base=v3.norm(across(fallback,axis));
 const towards=v3.mul(v3.norm(bend),flip);
 return v3.norm(across(v3.add(v3.mul(base,1-amount),v3.mul(towards,amount)),axis));
}

function figureScene(model,t) {
 const p=poseAt(model,t);
 const up=v3.norm(v3.sub(p.chest,p.hip));
 const side=v3.norm(across(v3.sub(p.shoulders[1],p.shoulders[0]),up));
 const fwd=v3.cross(side,up);
 const hips=sides.map(s=>v3.add(p.hip,v3.add(v3.mul(side,s*.088),v3.mul(up,-.035))));
 const joints=[p.hip,p.chest,p.head,...p.shoulders,...p.elbows,...p.hands,...hips,...p.knees,...p.feet,...p.toes];
 const facing=[
  ...[0,1].map(i=>limbFacing(p.shoulders[i],p.elbows[i],p.hands[i],fwd,1)),
  ...[0,1].map(i=>limbFacing(hips[i],p.knees[i],p.feet[i],fwd,-1)),
  ...[0,1].map(i=>limbFacing(p.knees[i],p.feet[i],p.toes[i],v3.mul(fwd,-1),-1))
 ];
 // The forearm's front turns toward the upper arm as the elbow bends.
 for(const i of [0,1]){
  const upper=v3.norm(v3.sub(p.elbows[i],p.shoulders[i]));
  const fore=v3.norm(v3.sub(p.hands[i],p.elbows[i]));
  const bent=across(v3.sub(facing[i],upper),fore);
  facing.push(v3.len(bent)>.05?v3.norm(bent):v3.norm(across(fwd,fore)));
 }
 const gear=[];
 const part=(a,b,radius,kind)=>gear.push([a,b,radius,kind]);
 for(const [a,b,w,type,move] of model.gear){
  const shiftBy=move?v3.mul(move,t):[0,0,0];
  const kind={pad:1,plate:2,mat:5}[type]||0;
  part(v3.add(a,shiftBy),v3.add(b,shiftBy),kind?w/2:w/2,kind);
 }
 const middle=mixPoint(p.hands[0],p.hands[1],.5);
 const dumbbell=(center,axis)=>part(center,v3.mul(axis,.07),.05,3);
 if(model.weight){
  const axis={pair:[1,0,0],right:[0,0,1],hammer:[0,1,0],goblet:[0,1,0],lateral:[0,0,1],carry:[0,0,1]}[model.weight];
  if(model.weight==='goblet')dumbbell(v3.add(middle,[0,-.02,.04]),axis);
  else (model.weight==='right'?[p.hands[1]]:p.hands).forEach(hand=>dumbbell(hand,axis));
 }
 if(model.handle){
  const span=v3.sub(p.hands[1],p.hands[0]);
  const reach=v3.mul(v3.norm(span),.07);
  if(['pushdown','pulldown','row','bar'].includes(model.handle))part(v3.sub(p.hands[0],reach),v3.add(p.hands[1],reach),.016,4);
  if(model.handle==='rope')part(p.hands[0],p.hands[1],.018,4);
  if(model.handle==='pulldown')part([0,1.96,.1],middle,.006,6);
  if(model.handle==='row')part([0,.8,.9],middle,.006,6);
  if(model.handle==='pushdown')part([0,2.0,.42],middle,.006,6);
  // A Smith bar: one long handle with a plate at each end.
  if(model.handle==='smith')part(middle,[.62,0,0],.16,3);
  if(model.handle==='press')for(let i=0;i<2;i++)part([sides[i]*.44,1.24,-.42],p.hands[i],.03,0);
  if(model.handle==='deck')for(let i=0;i<2;i++){
   const top=v3.add(p.hands[i],[0,.08,0]);
   const elbow=[top[0],1.6,top[2]];
   part(v3.add(p.hands[i],[0,-.08,0]),top,.018,4);
   part(top,elbow,.02,0);
   part([sides[i]*.2,1.6,-.12],elbow,.022,0);
  }
 }
 if(model.anchors)model.anchors.forEach((anchor,i)=>{
  part(anchor,p.hands[i],.006,6);
  part(v3.add(p.hands[i],[0,-.05,0]),v3.add(p.hands[i],[0,.05,0]),.018,4);
 });
 if(model.anchor){
  const end=model.anchorHand===undefined?middle:p.hands[model.anchorHand];
  part(model.anchor,end,.006,6);
  if(model.anchorHand!==undefined)part(v3.add(end,[0,-.05,0]),v3.add(end,[0,.05,0]),.018,4);
 }
 return {joints,frame:[side,up,fwd],facing,gear:gear.slice(0,12)};
}

// Everything that can appear across the whole rep, used to frame the camera so nothing leaves the picture.
function figurePoints(model) {
 const points=[];
 for(let i=0;i<=8;i++){
  const scene=figureScene(model,i/8);
  points.push(...scene.joints);
  for(const [a,b,r,kind] of scene.gear)if(kind!==6&&kind!==5){
   points.push(a,kind===3?v3.add(a,b):b);
   // A bar reaches as far on the other side, so frame both ends.
   if(kind===3&&v3.len(b)>.2)points.push(v3.sub(a,b));
  }
 }
 return points;
}

function figureCamera(model,yawDegrees,elevDegrees,aspect,yawSpread=0) {
 const points=figurePoints(model);
 const low=[0,1,2].map(i=>Math.min(...points.map(p=>p[i]))-.12);
 const high=[0,1,2].map(i=>Math.max(...points.map(p=>p[i]))+.12);
 low[1]=Math.max(0,low[1]-.02);
 const target=mixPoint(low,high,.5);
 const tan=Math.tan(15*Math.PI/180);
 const elev=elevDegrees*Math.PI/180;
 let distance=0;
 for(let spread=-yawSpread;spread<=yawSpread;spread+=Math.max(15,yawSpread/6||15)){
  const yaw=(yawDegrees+spread)*Math.PI/180;
  const back=[Math.sin(yaw)*Math.cos(elev),Math.sin(elev),Math.cos(yaw)*Math.cos(elev)];
  const right=v3.norm(v3.cross(v3.mul(back,-1),[0,1,0]));
  const upward=v3.cross(right,v3.mul(back,-1));
  for(const p of points){
   const d=v3.sub(p,target);
   const toward=v3.dot(d,back);
   distance=Math.max(distance,toward+(Math.abs(v3.dot(d,right))+.1)/(tan*aspect),toward+(Math.abs(v3.dot(d,upward))+.1)/tan);
  }
  if(!yawSpread)break;
 }
 const radius=v3.len(v3.sub(high,low))/2+.15;
 return {target,distance:distance*1.04,radius,tan};
}

const figureShader = `
precision highp float;
uniform vec2 uRes;
uniform vec3 J[17];
uniform vec3 TS;
uniform vec3 TU;
uniform vec3 TF;
uniform vec3 AN[8];
uniform vec4 MU[4];
uniform vec4 GA[12];
uniform vec4 GB[12];
uniform vec3 CO;
uniform vec3 CX;
uniform vec3 CY;
uniform vec3 CZ;
uniform vec4 BS;
uniform float FT;
uniform float HQ;
uniform float GN;
uniform float LIGHT;

bool gTag;
float gMain;
float gHelp;

float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float sdE(vec3 p,vec3 r){float k0=length(p/r);float k1=length(p/(r*r));return k0*(k0-1.)/max(k1,1e-4);}
float sdCap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float sdRC(vec3 p,vec3 a,vec3 b,float r1,float r2){
 vec3 ba=b-a;float l2=dot(ba,ba);float rr=r1-r2;float a2=l2-rr*rr;float il2=1./l2;
 vec3 pa=p-a;float y=dot(pa,ba);float z=y-l2;vec3 xv=pa*l2-ba*y;float x2=dot(xv,xv);
 float y2=y*y*l2;float z2=z*z*l2;float k=sign(rr)*rr*rr*x2;
 if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il2-r2;
 if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il2-r1;
 return (sqrt(x2*a2*il2)+y*rr)*il2-r1;
}
float sdBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float sdCyl(vec3 p,vec3 c,vec3 ax,float r,float h){vec3 d=p-c;float y=dot(d,ax);float x=length(d-ax*y);vec2 q=vec2(x-r+.008,abs(y)-h+.008);return min(max(q.x,q.y),0.)+length(max(q,0.))-.008;}
// An ellipsoid laid along a limb: r is (across, along, toward the front).
float limbE(vec3 p,vec3 a,vec3 b,vec3 n,float t,float off,vec3 r){
 vec3 ax=normalize(b-a);n=normalize(n-ax*dot(n,ax)+1e-4);vec3 c=mix(a,b,t)+n*off;vec3 d=p-c;
 return sdE(vec3(dot(d,cross(ax,n)),dot(d,ax),dot(d,n)),r);
}
float tag(float d,float level){
 if(gTag&&level>.5){float c=smoothstep(.024,.01,d);if(level>1.5)gMain=max(gMain,c);else gHelp=max(gHelp,c);}
 return d;
}

float torso(vec3 p){
 vec3 d=p-J[0];vec3 q=vec3(dot(d,TS),dot(d,TU),dot(d,TF));vec3 m=vec3(abs(q.x),q.yz);
 float t=sdE(q-vec3(0.,.02,-.008),vec3(.146,.105,.098));
 t=smin(t,sdE(q-vec3(0.,.16,.0),vec3(.136,.12,.09)),.07);
 t=smin(t,sdE(q-vec3(0.,.3,-.01),vec3(.164,.14,.104)),.07);
 t=smin(t,sdE(q-vec3(0.,.425,-.028),vec3(.188,.068,.088)),.05);
 t=smin(t,tag(sdE(m-vec3(.072,.37,.06),vec3(.084,.068,.042)),MU[0].x),.035);
 t=smin(t,tag(sdE(q-vec3(0.,.19,.07),vec3(.082,.15,.034)),MU[2].z),.03);
 t=smin(t,tag(sdE(m-vec3(.12,.15,.0),vec3(.04,.11,.062)),MU[2].w),.03);
 t=smin(t,tag(sdE(m-vec3(.118,.29,-.045),vec3(.058,.14,.066)),MU[1].w),.035);
 t=smin(t,tag(sdE(q-vec3(0.,.38,-.08),vec3(.11,.09,.036)),MU[2].x),.035);
 t=smin(t,tag(sdE(m-vec3(.07,.47,-.025),vec3(.08,.045,.05)),MU[2].x),.04);
 t=smin(t,tag(sdE(m-vec3(.042,.15,-.08),vec3(.045,.13,.035)),MU[2].y),.03);
 t=smin(t,tag(sdE(m-vec3(.07,-.01,-.07),vec3(.08,.088,.062)),MU[3].x),.035);
 vec3 h=p-J[2];vec3 hq=vec3(dot(h,TS),dot(h,TU),dot(h,TF));vec3 hm=vec3(abs(hq.x),hq.yz);
 float head=sdE(hq-vec3(0.,.02,-.012),vec3(.077,.084,.092));
 head=smin(head,sdE(hq-vec3(0.,-.03,.03),vec3(.06,.06,.062)),.045);
 head=smin(head,sdE(hq-vec3(0.,-.008,.094),vec3(.012,.022,.016)),.012);
 head=smin(head,sdE(hm-vec3(.077,-.002,-.008),vec3(.012,.026,.018)),.01);
 float neck=sdCap(p,J[1]-TU*.03,J[2]-TU*.05,.054);
 t=smin(t,neck,.05);
 return smin(t,head,.03);
}

float delt(vec3 p,vec3 sh,vec3 el){
 vec3 ax=normalize(el-sh);
 vec3 c=sh+ax*.03+TU*.005;
 float d=sdE(p-c,vec3(.068,.07,.068));
 if(gTag){
  vec3 dir=normalize(p-c);float f=dot(dir,TF);
  float front=smoothstep(.5,.62,f),rear=smoothstep(-.5,-.62,f);
  float sideW=1.-max(front,rear);
  tag(d,MU[0].y*step(.5,front));
  tag(d,MU[0].z*step(.5,sideW));
  tag(d,MU[0].w*step(.5,rear));
 }
 return d;
}

float arm(vec3 p,vec3 sh,vec3 el,vec3 ha,vec3 n,vec3 fn){
 float d=sdRC(p,sh,el,.053,.04);
 d=smin(d,tag(limbE(p,sh,el,n,.56,.021,vec3(.04,.105,.038)),MU[1].x),.02);
 d=smin(d,tag(limbE(p,sh,el,-n,.42,.023,vec3(.043,.115,.038)),MU[1].y),.02);
 d=smin(d,delt(p,sh,el),.035);
 float fore=sdRC(p,el,ha,.043,.028);
 fore=smin(fore,tag(limbE(p,el,ha,fn,.28,.006,vec3(.038,.1,.032)),MU[1].z),.02);
 fore=smin(fore,limbE(p,el,ha,fn,1.13,0.,vec3(.022,.052,.036)),.02);
 return smin(d,fore,.02);
}

float leg(vec3 p,vec3 hj,vec3 kn,vec3 ft,vec3 to,vec3 n,vec3 back){
 float d=sdRC(p,hj,kn,.09,.055);
 d=smin(d,tag(limbE(p,hj,kn,n,.47,.03,vec3(.064,.19,.048)),MU[3].y),.025);
 d=smin(d,tag(limbE(p,hj,kn,-n,.45,.032,vec3(.058,.18,.045)),MU[3].z),.025);
 float s=sdRC(p,kn,ft,.053,.033);
 s=smin(s,tag(limbE(p,kn,ft,back,.3,.026,vec3(.048,.12,.04)),MU[3].w),.02);
 vec3 shin=normalize(ft-kn);vec3 fd=normalize(to-ft);
 float foot=limbE(p,ft+shin*.03-fd*.04,to+shin*.012+fd*.03,-shin,.45,.0,vec3(.042,.115,.034));
 return smin(smin(d,s,.03),foot,.035);
}

float body(vec3 p){
 float d=torso(p);
 d=smin(d,arm(p,J[3],J[5],J[7],AN[0],AN[6]),.035);
 d=smin(d,arm(p,J[4],J[6],J[8],AN[1],AN[7]),.035);
 d=smin(d,leg(p,J[9],J[11],J[13],J[15],AN[2],AN[4]),.045);
 d=smin(d,leg(p,J[10],J[12],J[14],J[16],AN[3],AN[5]),.045);
 return d;
}

vec2 gear(vec3 p){
 vec2 r=vec2(1e3,0.);
 for(int i=0;i<12;i++){
  if(float(i)>=GN)break;
  vec3 a=GA[i].xyz;vec3 b=GB[i].xyz;float w=GA[i].w;float k=GB[i].w;float d;
  if(k<.5)d=sdCap(p,a,b,w);
  else if(k<2.5){
   vec3 u=b-a;float len=length(u);u/=len;
   vec3 wa=abs(u.y)>.9?vec3(1.,0.,0.):normalize(cross(u,vec3(0.,1.,0.)));
   vec3 th=normalize(cross(wa,u));if(th.y+.3*th.z<0.)th=-th;
   float thick=k<1.5?.035:.018;
   vec3 c=(a+b)*.5-th*thick;vec3 dd=p-c;
   d=sdBox(vec3(dot(dd,wa),dot(dd,u),dot(dd,th)),vec3(w,len*.5,thick),k<1.5?.025:.01);
  }
  else if(k<3.5){
   vec3 ax=normalize(b);float hl=length(b);
   d=sdCap(p,a-b,a+b,.014);
   d=min(d,sdCyl(p,a+ax*(hl+.012),ax,w,.026));
   d=min(d,sdCyl(p,a-ax*(hl+.012),ax,w,.026));
  }
  else if(k<5.5&&k>4.5){
   vec3 u=b-a;float len=length(u);u/=len;
   vec3 c=(a+b)*.5-vec3(0.,.006,0.);vec3 dd=p-c;vec3 wa=normalize(cross(u,vec3(0.,1.,0.)));
   d=sdBox(vec3(dot(dd,wa),dot(dd,u),dd.y),vec3(w,len*.5,.006),.004);
  }
  else d=sdCap(p,a,b,w);
  if(d<r.x)r=vec2(d,k+1.);
 }
 return r;
}

vec2 map(vec3 p){
 vec2 g=gear(p);
 float b=body(p);
 return b<g.x?vec2(b,0.):g;
}

vec3 normalAt(vec3 p){
 vec2 e=vec2(.0015,-.0015);
 return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);
}

float shadow(vec3 ro,vec3 rd,float tmax){
 float res=1.,t=.02;
 for(int i=0;i<40;i++){
  if(float(i)>=mix(18.,40.,HQ))break;
  float h=map(ro+rd*t).x;
  res=min(res,10.*h/t);
  t+=clamp(h,.012,.2);
  if(res<.002||t>tmax)break;
 }
 return clamp(res,0.,1.);
}

float occlusion(vec3 p,vec3 n){
 float o=0.,s=1.;
 for(int i=1;i<=5;i++){float h=.012+.06*float(i);o+=(h-map(p+n*h).x)*s;s*=.72;}
 return clamp(1.-1.6*o,0.,1.);
}

vec3 tone(vec3 c){c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}

void main(){
 vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;
 vec3 rd=normalize(CZ+(uv.x*CX+uv.y*CY)*FT);
 vec3 ro=CO;
 float dark=1.-LIGHT;
 vec3 bgTop=mix(vec3(.93,.93,.95),vec3(.036,.04,.052),dark);
 vec3 bgLow=mix(vec3(.80,.81,.84),vec3(.004,.005,.008),dark);
 vec2 sv=gl_FragCoord.xy/uRes;
 vec3 col=mix(bgLow,bgTop,smoothstep(0.,1.,sv.y));
 float halo=exp(-2.8*dot(sv-vec2(.5,.48),sv-vec2(.5,.48)));
 col+=dark*vec3(.028,.032,.044)*halo;
 col*=1.-.38*dark*length(sv-vec2(.5,.56));
 float tFloor=rd.y<0.?-ro.y/rd.y:1e5;
 vec3 oc=ro-BS.xyz;float bb=dot(oc,rd);float cc=dot(oc,oc)-BS.w*BS.w;float disc=bb*bb-cc;
 float t=1e5;vec2 hit=vec2(0.);
 vec3 key=normalize(-.52*CX+.86*CY-.48*CZ);
 vec3 fill=normalize(.82*CX+.18*CY-.42*CZ);
 vec3 rim=normalize(.28*CX+.52*CY+.82*CZ);
 if(disc>0.){
  float tn=max(-bb-sqrt(disc),0.),tf=min(-bb+sqrt(disc),tFloor);
  float tt=tn;
  for(int i=0;i<160;i++){
   if(float(i)>=mix(110.,160.,HQ)||tt>tf)break;
   vec2 h=map(ro+rd*tt);
   if(h.x<.0006*tt){t=tt;hit=h;break;}
   tt+=h.x*.85;
  }
 }
 if(t<1e4){
  vec3 p=ro+rd*t;vec3 n=normalAt(p);
  vec3 alb;float gloss=.3;float spec=.3;float emit=0.;vec3 glowCol=vec3(0.);
  if(hit.y<.5){
   gTag=true;gMain=0.;gHelp=0.;body(p);gTag=false;
   // Apple Studio matte-graphite / titanium anatomical figure with rich saturated muscle illumination.
   alb=vec3(.072,.078,.092);
   vec3 helpTint=vec3(.96,.34,.01);
   vec3 mainTint=vec3(.94,.02,.13);
   float hMix=smoothstep(.05,.92,gHelp)*(1.-smoothstep(.1,.85,gMain));
   float mMix=smoothstep(.05,.92,gMain);
   alb=mix(alb,helpTint*.48,hMix);
   alb=mix(alb,mainTint*.58,mMix);
   glowCol=mainTint*mMix*.26+helpTint*hMix*.16;
   emit=1.;spec=.36+.16*max(mMix,hMix);gloss=.56+.1*max(mMix,hMix);
  } else if(hit.y<1.5){alb=vec3(.14,.15,.175);spec=.92;gloss=.84;}
  else if(hit.y<2.5){alb=vec3(.026,.028,.033);spec=.34;gloss=.42;}
  else if(hit.y<3.5){alb=vec3(.048,.052,.06);spec=.68;gloss=.62;}
  else if(hit.y<4.5){alb=vec3(.036,.038,.045);spec=.78;gloss=.74;}
  else if(hit.y<5.5){alb=vec3(.03,.032,.038);spec=.56;gloss=.64;}
  else if(hit.y<6.5){alb=vec3(.014,.016,.02);spec=.12;gloss=.24;}
  else {alb=vec3(.55,.58,.64);spec=.5;gloss=.72;}
  float ao=occlusion(p,n);
  float sh=shadow(p+n*.004,key,3.);
  float wrap=hit.y<.5?.3:.1;
  float dk=clamp((dot(n,key)+wrap)/(1.+wrap),0.,1.);
  float df=clamp(dot(n,fill)*.5+.5,0.,1.);
  float fr=pow(1.-clamp(dot(n,-rd),0.,1.),2.7);
  vec3 hv=normalize(key-rd);
  float sp=pow(clamp(dot(n,hv),0.,1.),mix(14.,96.,gloss))*spec*(.34+gloss);
  vec3 c=alb*dk*mix(.26,1.,sh)*vec3(2.25,2.2,2.16);
  c+=alb*df*df*vec3(.36,.42,.56)*ao;
  c+=alb*(.5+.5*n.y)*vec3(.24,.27,.34)*ao;
  c+=sp*sh*vec3(.96,.98,1.);
  vec3 rimTint=hit.y<.5?mix(vec3(.78,.86,1.),glowCol*2.2+.4,clamp(length(glowCol),0.,1.)):vec3(.65,.72,.85);
  c+=fr*ao*mix(vec3(.16),rimTint,dark)*(.45+.55*clamp(dot(n,rim)*.5+.5,0.,1.))*(hit.y<.5?1.05:.28);
  c+=glowCol*mix(.65,1.,ao);
  col=tone(c);
 } else if(tFloor<1e4){
  vec3 p=ro+rd*tFloor;
  float sh=shadow(p+vec3(0.,.002,0.),key,3.);
  float ao=occlusion(p,vec3(0.,1.,0.));
  float r2=dot(p.xz-BS.xz,p.xz-BS.xz);
  float pool=exp(-1.55*r2);
  float ring=exp(-pow((sqrt(r2)-.58)*22.,2.))*.06*dark;
  vec3 floorCol=mix(col,mix(vec3(.86,.86,.88),vec3(.11,.12,.145),dark),.88*pool)+vec3(.45,.52,.65)*ring;
  floorCol*=mix(1.,.4,(1.-sh)*pool)*mix(.5,1.,ao);
  float fade=smoothstep(4.5,1.,length(p-ro)-length(BS.xyz-ro)+1.8);
  col=mix(col,floorCol,fade*.92);
 }
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
 gl_FragColor=vec4(col,1.);
}`;

function cameraBasis(camera,yawDegrees,elevDegrees) {
 const yaw=yawDegrees*Math.PI/180,elev=elevDegrees*Math.PI/180;
 const back=[Math.sin(yaw)*Math.cos(elev),Math.sin(elev),Math.cos(yaw)*Math.cos(elev)];
 const forward=v3.mul(back,-1);
 const right=v3.norm(v3.cross(forward,[0,1,0]));
 return {origin:v3.add(camera.target,v3.mul(back,camera.distance)),forward,right,upward:v3.cross(right,forward)};
}

// A point on each muscle's surface and the way it faces, for each side of the body.
function muscleAnchors(group,scene) {
 const [side,up,fwd]=scene.frame;
 const J=scene.joints,F=scene.facing;
 const at=(base,...parts)=>parts.reduce((point,[v,k])=>v3.add(point,v3.mul(v,k)),base);
 const back=v3.mul(fwd,-1);
 return [0,1].map(i=>{
  const s=sides[i],out=v3.mul(side,s);
  const sh=J[3+i],el=J[5+i],ha=J[7+i],hj=J[9+i],kn=J[11+i],ft=J[13+i];
  switch(group){
   case 'chest':return [at(J[0],[up,.37],[fwd,.1],[out,.07]),fwd];
   case 'frontDelts':return [at(sh,[fwd,.06],[up,-.01]),fwd];
   case 'sideDelts':return [at(sh,[out,.075],[v3.norm(v3.sub(el,sh)),.03]),out];
   case 'rearDelts':return [at(sh,[back,.06]),back];
   case 'biceps':return [at(mixPoint(sh,el,.55),[F[i],.062]),F[i]];
   case 'triceps':return [at(mixPoint(sh,el,.45),[F[i],-.066]),v3.mul(F[i],-1)];
   case 'forearms':return [at(mixPoint(el,ha,.3),[F[6+i],.046]),F[6+i]];
   case 'lats':return [at(J[0],[up,.29],[out,.16],[back,.05]),v3.norm(v3.add(out,v3.mul(back,.7)))];
   case 'upperBack':return [at(J[0],[up,.39],[back,.115],[out,.035]),back];
   case 'lowerBack':return [at(J[0],[up,.14],[back,.112],[out,.04]),back];
   case 'abs':return [at(J[0],[up,.2],[fwd,.096],[out,.02]),fwd];
   case 'obliques':return [at(J[0],[up,.15],[out,.148],[fwd,.02]),out];
   case 'glutes':return [at(J[0],[out,.07],[up,-.01],[back,.13]),back];
   case 'quads':return [at(mixPoint(hj,kn,.47),[F[2+i],.09]),F[2+i]];
   case 'hamstrings':return [at(mixPoint(hj,kn,.45),[F[2+i],-.088]),v3.mul(F[2+i],-1)];
   case 'calves':return [at(mixPoint(kn,ft,.3),[F[4+i],.072]),F[4+i]];
  }
 });
}

// Screen positions (0–1 across and down the frame) of the main muscles that face the camera.
function figureCallouts(key,model,t,yaw,camera,aspect) {
 const scene=figureScene(model,t);
 const view=cameraBasis(camera,yaw,model.elev||10);
 const result=[];
 for(const group of (liftMuscles[key]||[[]])[0]){
  let best=null;
  for(const [point,normal] of muscleAnchors(group,scene)){
   const toward=v3.sub(point,view.origin);
   const facing=-v3.dot(normal,v3.norm(toward));
   if(!best||facing>best.facing)best={point,facing,toward};
  }
  if(!best||best.facing<-.25)continue;
  const depth=v3.dot(best.toward,view.forward);
  result.push({group,
   x:(v3.dot(best.toward,view.right)/(depth*camera.tan*aspect)+1)/2,
   y:(1-v3.dot(best.toward,view.upward)/(depth*camera.tan))/2});
 }
 return result;
}

function createFigure(canvas,{quality=0,light=false}={}) {
 const gl=canvas.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
 if(!gl)return null;
 const compile=(type,source)=>{
  const shader=gl.createShader(type);
  gl.shaderSource(shader,source);
  gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
  return shader;
 };
 const program=gl.createProgram();
 try{
  gl.attachShader(program,compile(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(program,compile(gl.FRAGMENT_SHADER,figureShader));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
 }catch(error){
  if(typeof console!=='undefined')console.warn('Figure shader unavailable',error);
  return null;
 }
 gl.useProgram(program);
 const buffer=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const attribute=gl.getAttribLocation(program,'a');
 gl.enableVertexAttribArray(attribute);
 gl.vertexAttribPointer(attribute,2,gl.FLOAT,false,0,0);
 const at={};
 for(const name of ['uRes','J','TS','TU','TF','AN','MU','GA','GB','CO','CX','CY','CZ','BS','FT','HQ','GN','LIGHT'])at[name]=gl.getUniformLocation(program,name);
 const flat=list=>new Float32Array(list.flat());
 let lighting=light;
 return {
  setLight(value){lighting=value},
  draw(model,t,yawDegrees,muscles,camera){
   const width=canvas.width,height=canvas.height;
   gl.viewport(0,0,width,height);
   const scene=figureScene(model,t);
   const {origin,forward,right,upward}=cameraBasis(camera,yawDegrees,model.elev||10);
   gl.uniform2f(at.uRes,width,height);
   gl.uniform3fv(at.J,flat(scene.joints));
   gl.uniform3fv(at.TS,scene.frame[0]);
   gl.uniform3fv(at.TU,scene.frame[1]);
   gl.uniform3fv(at.TF,scene.frame[2]);
   gl.uniform3fv(at.AN,flat(scene.facing));
   const levels=muscleGroups.map(group=>muscles[0].includes(group)?2:muscles[1].includes(group)?1:0);
   gl.uniform4fv(at.MU,new Float32Array(levels));
   const ga=new Float32Array(48),gb=new Float32Array(48);
   scene.gear.forEach(([a,b,r,kind],i)=>{ga.set([...a,r],i*4);gb.set([...b,kind],i*4)});
   gl.uniform4fv(at.GA,ga);
   gl.uniform4fv(at.GB,gb);
   gl.uniform1f(at.GN,scene.gear.length);
   gl.uniform3fv(at.CO,origin);
   gl.uniform3fv(at.CX,right);
   gl.uniform3fv(at.CY,upward);
   gl.uniform3fv(at.CZ,forward);
   gl.uniform4f(at.BS,...camera.target,camera.radius);
   gl.uniform1f(at.FT,camera.tan);
   gl.uniform1f(at.HQ,quality);
   gl.uniform1f(at.LIGHT,lighting?1:0);
   gl.drawArrays(gl.TRIANGLES,0,3);
  },
  dispose(){try{gl.getExtension('WEBGL_lose_context')?.loseContext()}catch{}},
  lost:()=>gl.isContextLost()
 };
}

function muscleLegend(key) {
 const [main,help]=liftMuscles[key]||[[],[]];
 const chip=(group,kind)=>`<li class="muscle ${kind}"><i aria-hidden="true"></i>${muscleNames[group]}</li>`;
 return `<ul class="muscle-legend" aria-label="Muscles worked">${main.map(g=>chip(g,'main')).join('')}${help.map(g=>chip(g,'help')).join('')}</ul>`;
}

// Controlled hypertrophy rep curve: 1.3s concentric drive, 0.45s peak hold, 1.85s controlled eccentric, 0.4s stretch.
const smoothStep=x=>x*x*(3-2*x);
function repTempo(phase,isHold){
 if(isHold)return {t:(1-Math.cos(phase*Math.PI*2))/2,label:'Hold steady · Breathe'};
 if(phase<.32)return {t:smoothStep(phase/.32),label:'Drive · Exhale'};
 if(phase<.44)return {t:1,label:'Peak hold'};
 if(phase<.90)return {t:1-smoothStep((phase-.44)/.46),label:'Lower slowly · Inhale'};
 return {t:0,label:'Stretch'};
}

// Keep at most 2 active WebGL contexts so iPhone Safari never hits its context limit when browsing lifts.
const liveFigures=[];

function figureViewer(key) {
 return `<div class="figure-viewer" data-figure="${key}">
  <div class="figure-stage">
   <img src="assets/figures/${key}.webp" width="960" height="480" alt="${lifts[key]?lifts[key].name:key}: start and end positions, with the worked muscles in colour" loading="lazy" decoding="async">
   <canvas hidden aria-label="Rotatable 3D figure. Drag to turn it."></canvas>
   <span class="figure-tag start">Start</span><span class="figure-tag end">End</span>
   <span class="figure-phase" data-figure-phase hidden></span>
   <span class="figure-hint" data-figure-hint hidden>Drag to rotate</span>
  </div>
  <div class="figure-controls">
   <button type="button" class="chip" data-figure-play aria-pressed="false">Play rep</button>
   <button type="button" class="chip" data-figure-slow aria-pressed="false" aria-label="Half speed">0.5×</button>
   <button type="button" class="chip" data-figure-turn>Turn</button>
   <button type="button" class="chip" data-figure-poster hidden>2-frame</button>
  </div>
  ${muscleLegend(key)}
 </div>`;
}

// Swaps the two-frame poster for a live figure the person can play and turn. Falls back to the poster without WebGL.
function connectFigure(viewer) {
 if(viewer.dataset.ready)return;
 viewer.dataset.ready='1';
 const key=viewer.dataset.figure;
 const canvas=viewer.querySelector('canvas');
 const poster=viewer.querySelector('img');
 const play=viewer.querySelector('[data-figure-play]');
 const slowBtn=viewer.querySelector('[data-figure-slow]');
 const turn=viewer.querySelector('[data-figure-turn]');
 const backBtn=viewer.querySelector('[data-figure-poster]');
 const phaseTag=viewer.querySelector('[data-figure-phase]');
 const hintTag=viewer.querySelector('[data-figure-hint]');
 const model=figureModels[key]();
 const muscles=liftMuscles[key]||[[],[]];
 const isHold=key==='plank';
 // The stage stays dark in both themes so the live figure matches the poster images.
 const light=false;
 let figure=null,camera,yaw=model.view,position=0,frame=0,elapsed=0,lastTick=0,drag=null,started=false,slow=false;
 const size=()=>{
  const scale=Math.min(window.devicePixelRatio||1,1.75);
  const width=Math.max(160,Math.round(canvas.clientWidth*scale));
  canvas.width=width;
  canvas.height=Math.round(width*.5);
 };
 const stop=()=>{
  cancelAnimationFrame(frame);
  frame=0;lastTick=0;
  if(play){play.textContent='Play rep';play.setAttribute('aria-pressed','false')}
 };
 const release=()=>{
  stop();
  if(figure){figure.dispose();figure=null}
  started=false;
  canvas.hidden=true;poster.hidden=false;
  viewer.classList.remove('live');
  if(backBtn)backBtn.hidden=true;
  if(phaseTag)phaseTag.hidden=true;
  if(hintTag)hintTag.hidden=true;
  const idx=liveFigures.indexOf(handle);
  if(idx>=0)liveFigures.splice(idx,1);
 };
 const handle={viewer,release};
 const begin=()=>{
  if(started)return !!figure;
  while(liveFigures.length>=2){
   const oldest=liveFigures.find(item=>item!==handle);
   if(oldest)oldest.release();else break;
  }
  started=true;
  canvas.hidden=false;
  size();
  figure=createFigure(canvas,{quality:0,light});
  if(!figure){canvas.hidden=true;started=false;return false}
  liveFigures.push(handle);
  camera=figureCamera(model,model.view,model.elev||10,canvas.width/canvas.height,180);
  poster.hidden=true;
  viewer.classList.add('live');
  if(backBtn)backBtn.hidden=false;
  if(hintTag)hintTag.hidden=false;
  return true;
 };
 const draw=()=>{if(figure)figure.draw(model,position,yaw,muscles,camera)};
 const tick=time=>{
  if(!viewer.isConnected||viewer.closest('dialog:not([open])')){release();return}
  if(!lastTick)lastTick=time;
  const dt=Math.min(100,time-lastTick);
  lastTick=time;
  const period=slow?8000:4000;
  elapsed=(elapsed+dt/period)%1;
  const rep=repTempo(elapsed,isHold);
  position=rep.t;
  if(phaseTag){phaseTag.textContent=rep.label;phaseTag.hidden=false}
  draw();
  frame=requestAnimationFrame(tick);
 };
 play?.addEventListener('click',()=>{
  if(frame){stop();return}
  if(!begin())return;
  lastTick=0;
  play.textContent='Pause';
  play.setAttribute('aria-pressed','true');
  frame=requestAnimationFrame(tick);
 });
 slowBtn?.addEventListener('click',()=>{
  slow=!slow;
  slowBtn.setAttribute('aria-pressed',String(slow));
 });
 turn?.addEventListener('click',()=>{
  if(!begin())return;
  yaw=yaw+90>180?yaw-270:yaw+90;
  draw();
 });
 backBtn?.addEventListener('click',()=>release());
 canvas.addEventListener('pointerdown',event=>{
  drag={x:event.clientX,yaw};
  if(hintTag)hintTag.hidden=true;
  canvas.setPointerCapture(event.pointerId);
 });
 canvas.addEventListener('pointermove',event=>{
  if(!drag)return;
  yaw=drag.yaw+(event.clientX-drag.x)*.8;
  if(!frame)draw();
 });
 canvas.addEventListener('lostpointercapture',()=>{drag=null});
 canvas.addEventListener('webglcontextlost',()=>release());
}

function bindFigures(root) {
 for(const viewer of root.querySelectorAll('.figure-viewer'))connectFigure(viewer);
}
