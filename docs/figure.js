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

// High pulleys: the hands sweep down and in to the waist, which leans on the lower chest.
function lowFly() {
 const model=cableFly();
 const pose=(elbows,hands)=>({...model.from,elbows,hands});
 return {...model,
  from:pose(sides.map(s=>[s*.45,1.36,.1]),sides.map(s=>[s*.63,1.46,.27])),
  to:pose(sides.map(s=>[s*.28,1.12,.27]),sides.map(s=>[s*.09,.95,.4])),
  anchors:sides.map(s=>[s*.92,1.84,-.2])
 };
}

// Sitting back on a steep incline lets the upper arms hang behind the body, which stretches the long head.
function inclineCurl() {
 const pose=athlete([0,.6,-.13],[0,.98,-.42]);
 pose.knees=sides.map(s=>[s*.2,.52,.28]);
 pose.feet=sides.map(s=>[s*.21,.08,.34]);
 pose.toes=sides.map(s=>[s*.22,.03,.48]);
 pose.elbows=sides.map(s=>[s*.27,.71,-.47]);
 pose.hands=sides.map(s=>[s*.29,.46,-.41]);
 return {from:pose,to:{...pose,hands:sides.map(s=>[s*.25,.92,-.26])},view:62,elev:12,weight:'pair',gear:[
  [[0,.5,.12],[0,.5,-.18],.27,'pad'],
  [[0,.52,-.2],[0,1.1,-.62],.27,'pad'],
  [[0,.45,.06],[0,.03,.06],.06],
  [[0,.62,-.42],[0,.03,-.56],.06],
  [[0,.03,-.62],[0,.03,.2],.07]
 ]};
}

// Kneeling under a high pulley, the ribs curl toward the hips while the hips stay put.
function cableCrunch() {
 const kneel=(hip,chest,elbows,hands)=>{
  const pose=athlete(hip,chest);
  pose.knees=sides.map(s=>[s*.13,.07,.12]);
  pose.feet=sides.map(s=>[s*.13,.09,-.32]);
  pose.toes=sides.map(s=>[s*.13,.03,-.44]);
  pose.elbows=elbows;
  pose.hands=hands;
  return pose;
 };
 return {
  from:kneel([0,.52,-.02],[0,.98,.1],sides.map(s=>[s*.2,1.0,.38]),sides.map(s=>[s*.1,1.24,.27])),
  to:kneel([0,.5,-.1],[0,.74,.3],sides.map(s=>[s*.2,.5,.42]),sides.map(s=>[s*.1,.66,.6])),
  view:66,elev:14,handle:'rope',anchor:[0,1.84,.56],gear:[
   [[0,.04,.66],[0,1.92,.66],.08],
   [[0,1.84,.66],[0,1.84,.58],.05],
   [[0,.012,-.55],[0,.012,.4],.5,'mat']
  ]
 };
}

// Side-on to a pulley at chest height, both hands press straight out while the trunk resists the turn.
function pallof() {
 const stand=(elbows,hands)=>{
  const pose=athlete([0,.92,0],[0,1.4,0]);
  pose.knees=sides.map(s=>[s*.17,.5,.07]);
  pose.feet=sides.map(s=>[s*.2,.08,-.02]);
  pose.toes=sides.map(s=>[s*.22,.03,.13]);
  pose.elbows=elbows;
  pose.hands=hands;
  return pose;
 };
 return {
  from:stand(sides.map(s=>[s*.3,1.17,.06]),sides.map(s=>[s*.035,1.25,.18])),
  to:stand(sides.map(s=>[s*.17,1.25,.25]),sides.map(s=>[s*.035,1.27,.5])),
  view:-38,elev:14,handle:'rope',anchor:[-.86,1.26,.2],gear:[
   [[-.92,.04,.2],[-.92,1.9,.2],.08],
   [[-.92,1.26,.2],[-.86,1.26,.2],.05]
  ]
 };
}

// One forearm holds the body in a straight side line. The hips start low and lift into the hold.
function sidePlank() {
 const hold=(hip,chest)=>{
  const pose=athlete(hip,chest), axis=v3.norm(v3.sub(chest,hip)), up=v3.norm([-axis[1],axis[0],0]);
  const stack=[up[0]<0||up[1]<0?-1:1][0];
  pose.shoulders=[-1,1].map(s=>v3.add(chest,v3.mul(up,s*.2*stack)));
  const low=pose.shoulders[0], high=pose.shoulders[1];
  pose.elbows=[[low[0]-.02,.05,.02],v3.add(high,v3.add(v3.mul(axis,-.28),[0,.03,.02]))];
  pose.hands=[[low[0]-.02,.04,.28],v3.add(hip,v3.add(v3.mul(up,.14),[0,0,.06]))];
  const feet=[1.0,.1,0];
  pose.knees=[-1,1].map(s=>v3.add(mixPoint(hip,feet,.5),[0,s*.05,.02]));
  pose.feet=[-1,1].map(s=>[feet[0],feet[1]+s*.045,0]);
  pose.toes=[-1,1].map(s=>[feet[0]+.02,feet[1]+s*.045,.14]);
  return pose;
 };
 return {from:hold([.12,.14,0],[-.35,.26,0]),to:hold([.12,.25,0],[-.35,.35,0]),view:14,elev:14,gear:[[[-.75,.012,0],[1.15,.012,0],.62,'mat']]};
}

const figureModels = {
 press:()=>benchPress(false,false), row:supportedRow, pulldown:()=>seated('pulldown'),
 fly:()=>benchPress(false,true), curl:()=>curl(false), squat, hinge, calf, birdDog,
 incline:()=>benchPress(true,false), cable:()=>seated('row'),
 machinePress:()=>seated('press'), hammer:()=>curl(true),
 lateral:lateralRaise, pushdown,
 overhead:overheadExtension, cableCurl, crunch, legRaise, rearFly, pushUp, pullUp,
 pecDeck, seatedLateral, reverseFly, legPress, splitSquat, gluteBridge, plank,
 smithPress, cableFly, kneeRaise, lowFly, inclineCurl, cableCrunch, pallof, sidePlank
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
 plank:[['abs'],['obliques','frontDelts','glutes']],
 lowFly:[['chest'],['frontDelts']],
 inclineCurl:[['biceps'],['forearms']],
 cableCrunch:[['abs'],['obliques']],
 pallof:[['obliques'],['abs','glutes']],
 sidePlank:[['obliques'],['abs','glutes','sideDelts']]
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
 // 40-degree cinematic studio lens gives authentic 3D foreshortening and volume.
 const tan=Math.tan(20*Math.PI/180);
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
   distance=Math.max(distance,toward+(Math.abs(v3.dot(d,right))+.09)/(tan*aspect),toward+(Math.abs(v3.dot(d,upward))+.09)/tan);
  }
  if(!yawSpread)break;
 }
 const radius=v3.len(v3.sub(high,low))/2+.16;
 return {target,distance:distance*1.02,radius,tan};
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
uniform float ACT;

bool gTag;
float gMain;
float gHelp;
float gFiber;
float gApparel;
float gEdge;

float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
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
float sdCyl(vec3 p,vec3 c,vec3 ax,float r,float h){vec3 d=p-c;float y=dot(d,ax);float x=length(d-ax*y);vec2 q=vec2(x-r+.007,abs(y)-h+.007);return min(max(q.x,q.y),0.)+length(max(q,0.))-.007;}

// Ellipsoid aligned along a limb: r is (across, along, toward front).
float limbE(vec3 p,vec3 a,vec3 b,vec3 n,float t,float off,vec3 r){
 vec3 ax=normalize(b-a);n=normalize(n-ax*dot(n,ax)+1e-4);vec3 c=mix(a,b,t)+n*off;vec3 d=p-c;
 return sdE(vec3(dot(d,cross(ax,n)),dot(d,ax),dot(d,n)),r);
}

// Tags worked muscle weight with smooth feathered falloff and anatomical fiber striation signal.
float tagF(float d,float level,float fiber){
 if(gTag&&level>.5){
  float c=smoothstep(.022,.004,d);
  if(c>.01){
   if(level>1.5){if(c>gMain){gMain=c;gFiber=mix(gFiber,fiber,c);}}
   else{if(c>gHelp){gHelp=c;if(gMain<.25)gFiber=mix(gFiber,fiber,c);}}
  }
 }
 return d;
}

float torso(vec3 p){
 vec3 d=p-J[0];
 vec3 q=vec3(dot(d,TS),dot(d,TU),dot(d,TF));
 vec3 m=vec3(abs(q.x),q.yz);
 float actSwell=1.+.045*ACT;

 // Athletic V-taper core: tapered waist, broad ribcage, muscular shoulder yoke.
 float t=sdE(q-vec3(0.,.012,-.008),vec3(.142,.098,.094));
 t=smin(t,sdE(q-vec3(0.,.145,.002),vec3(.126,.115,.084)),.055);
 t=smin(t,sdE(q-vec3(0.,.305,-.006),vec3(.164,.138,.102)),.058);
 t=smin(t,sdE(q-vec3(0.,.43,-.022),vec3(.194,.064,.086)),.042);

 // Sculpted Pectoralis Major with distinct lower shelf and center sternum cleft.
 float pecFiber=sin(atan(m.y-.348,m.x+.032)*34.+m.x*42.);
 float pec=sdE(m-vec3(.076,.368,.064),vec3(.086,.063*actSwell,.043*actSwell));
 pec=smax(pec,-sdE(q-vec3(0.,.365,.118),vec3(.022,.088,.04)),.015);
 t=smin(t,tagF(pec,MU[0].x,pecFiber),.024);

 // Sculpted 6-pack Rectus Abdominis (3 paired pods) + linea alba center line.
 float abFiber=sin(m.x*195.+q.y*16.);
 float ab1=sdE(m-vec3(.036,.264,.076),vec3(.037,.034,.024));
 float ab2=sdE(m-vec3(.034,.195,.077),vec3(.035,.033,.023));
 float ab3=sdE(m-vec3(.028,.126,.074),vec3(.031,.036,.022));
 float absBlock=smin(smin(ab1,ab2,.015),ab3,.015);
 t=smin(t,tagF(absBlock,MU[2].z,abFiber),.02);

 // Serratus & sculpted oblique wall.
 float obFiber=sin((m.y*.95-m.x*.85)*165.);
 float ob=sdE(m-vec3(.116,.152,.01),vec3(.036,.106,.058));
 t=smin(t,tagF(ob,MU[2].w,obFiber),.025);

 // Flaring Latissimus Dorsi wings.
 float latFiber=sin((m.x*1.12-m.y*.74)*180.);
 float lat=sdE(m-vec3(.126,.295,-.042),vec3(.058*actSwell,.142,.064));
 t=smin(t,tagF(lat,MU[1].w,latFiber),.026);

 // Upper back rhomboid / scapular diamond + thick athletic Trapezius hood.
 float ubFiber=sin((m.y*1.1+m.x*.55)*175.);
 float scap=sdE(m-vec3(.058,.378,-.082),vec3(.062,.082,.038));
 float trap=sdE(m-vec3(.074,.474,-.02),vec3(.088,.054,.052));
 t=smin(t,tagF(smin(scap,trap,.03),MU[2].x,ubFiber),.026);

 // Erector spinae lower-back pillars.
 float lbFiber=sin(m.x*185.);
 float erector=sdE(m-vec3(.042,.158,-.078),vec3(.038,.126,.034));
 t=smin(t,tagF(erector,MU[2].y,lbFiber),.022);

 // Sculpted Gluteus Maximus + crisp gluteal fold.
 float glFiber=sin((m.y*.9-m.x*.7)*155.);
 float glute=sdE(m-vec3(.072,-.008,-.072),vec3(.078,.088,.062));
 t=smin(t,tagF(glute,MU[3].x,glFiber),.024);

 // Carve dramatic anatomical center furrows: dorsal spinal groove.
 t=smax(t,-sdCap(q,vec3(0.,.06,-.112),vec3(0.,.42,-.108),.017),.018);

 // Clavicle (collarbone) ridges for crisp upper-chest lighting catch.
 t=smin(t,sdCap(m,vec3(.02,.448,.06),vec3(.145,.46,.024),.013),.016);

 // Matte carbon compression shorts mask on hips & pelvis ONLY (waistband at q.y ~ 0.068 down to hip fold).
 if(gTag&&q.y<.072&&q.y>-.15&&length(q.xz)<.21){
  float wBand=smoothstep(.074,.058,q.y);
  gApparel=max(gApparel,wBand);
  if(abs(q.y-.064)<.009)gEdge=max(gEdge,1.-abs(q.y-.064)/.009);
 }

 // Sculpted heroic minimalist athletic head with short dark athletic hair (solid, realistic, zero alien look).
 vec3 h=p-J[2];
 vec3 hq=vec3(dot(h,TS),dot(h,TU),dot(h,TF));
 vec3 hm=vec3(abs(hq.x),hq.yz);
 float cranium=sdE(hq-vec3(0.,.02,-.012),vec3(.076,.084,.09));
 float jaw=sdE(hq-vec3(0.,-.034,.025),vec3(.056,.058,.062));
 float brow=sdE(hq-vec3(0.,.012,.062),vec3(.048,.014,.018));
 float chin=sdE(hq-vec3(0.,-.076,.042),vec3(.028,.024,.028));
 float nose=sdCap(hq,vec3(0.,.012,.074),vec3(0.,-.02,.085),.009);
 float hairCap=sdE(hq-vec3(0.,.046,-.022),vec3(.077,.068,.088));
 float head=smin(cranium,jaw,.04);
 head=smin(head,chin,.026);
 head=smin(head,brow,.028);
 head=smin(head,nose,.014);
 head=smin(head,hairCap,.012);
 head=smin(head,sdE(hm-vec3(.076,-.004,-.008),vec3(.011,.024,.016)),.01);
 if(gTag&&hairCap<.008&&(hq.y>.042||(hq.y>.005&&hq.z<-.015)))gApparel=4.;

 // Strong athletic neck + subtle sternocleidomastoid collar transition.
 float neck=sdCap(p,J[1]-TU*.025,J[2]-TU*.048,.056);
 neck=smin(neck,sdCap(m,vec3(.016,.448,.048),vec3(.03,.555,.006),.014),.02);
 t=smin(t,neck,.044);
 return smin(t,head,.03);
}

float delt(vec3 p,vec3 sh,vec3 el){
 vec3 ax=normalize(el-sh);
 vec3 c=sh+ax*.016-TU*.008;
 // Three sculpted deltoid heads (anterior, lateral, posterior) blended smoothly into shoulder yoke.
 float dAnt=sdE(p-(c+TF*.022-TU*.006),vec3(.048,.052,.045));
 float dLat=sdE(p-(c+ax*.01),vec3(.055,.058,.052));
 float dPost=sdE(p-(c-TF*.024-TU*.004),vec3(.046,.05,.045));
 float d=smin(smin(dAnt,dLat,.026),dPost,.026);
 if(gTag){
  vec3 dir=normalize(p-c);
  float f=dot(dir,TF);
  float dFib=sin(atan(dot(dir,cross(TU,TF)),f)*24.+dot(p-c,ax)*55.);
  float front=smoothstep(.38,.58,f),rear=smoothstep(-.38,-.58,f);
  float sideW=1.-max(front,rear);
  tagF(d,MU[0].y*step(.4,front),dFib);
  tagF(d,MU[0].z*step(.4,sideW),dFib);
  tagF(d,MU[0].w*step(.4,rear),dFib);
 }
 return d;
}

float arm(vec3 p,vec3 sh,vec3 el,vec3 ha,vec3 n,vec3 fn){
 float actSwell=1.+.04*ACT;
 vec3 uax=normalize(el-sh);
 vec3 un=normalize(n-uax*dot(n,uax)+1e-4);
 vec3 us=cross(uax,un);
 vec3 ud=p-mix(sh,el,.5);
 float uFib=sin(dot(ud,us)*175.+dot(ud,uax)*14.);

 float d=sdRC(p,sh,el,.051,.037);
 // Sculpted Bicep peak + long/short head split.
 float bic=limbE(p,sh,el,n,.55,.023,vec3(.038,.102,.04*actSwell));
 d=smin(d,tagF(bic,MU[1].x,uFib),.016);
 // Horseshoe Triceps (lateral + long head).
 float triLat=limbE(p,sh,el,-n,.40,.024,vec3(.042,.108,.038*actSwell));
 float triMed=limbE(p,sh,el,-n,.58,.018,vec3(.034,.076,.032));
 d=smin(d,tagF(smin(triLat,triMed,.018),MU[1].y,uFib),.016);
 d=smin(d,delt(p,sh,el),.026);

 // Sculpted tapered Forearm (brachioradialis ridge tapering to slender wrist).
 vec3 fax=normalize(ha-el);
 vec3 ffn=normalize(fn-fax*dot(fn,fax)+1e-4);
 vec3 fs=cross(fax,ffn);
 vec3 fd=p-mix(el,ha,.32);
 float fFib=sin(dot(fd,fs)*185.);
 float fore=sdRC(p,el,ha,.044,.025);
 fore=smin(fore,tagF(limbE(p,el,ha,fn,.26,.009,vec3(.038,.098,.033)),MU[1].z,fFib),.016);
 // Athletic clenched fist / grip hand.
 vec3 handC=ha+fax*.035;
 vec3 hd=p-handC;
 float fist=sdBox(vec3(dot(hd,fs),dot(hd,fax),dot(hd,ffn)),vec3(.024,.042,.032),.015);
 fore=smin(fore,fist,.016);
 return smin(d,fore,.016);
}

float leg(vec3 p,vec3 hj,vec3 kn,vec3 ft,vec3 to,vec3 n,vec3 back){
 float actSwell=1.+.04*ACT;
 vec3 tax=normalize(kn-hj);
 vec3 tn=normalize(n-tax*dot(n,tax)+1e-4);
 vec3 ts=cross(tax,tn);
 vec3 td=p-mix(hj,kn,.48);
 float qFib=sin(dot(td,ts)*155.+dot(td,tax)*10.);

 float d=sdRC(p,hj,kn,.088,.052);
 // Sculpted 3-head Quadriceps: rectus femoris front ridge + vastus lateralis sweep + vastus medialis teardrop!
 float qCenter=limbE(p,hj,kn,n,.46,.034,vec3(.046,.182,.044*actSwell));
 float qOuter=limbE(p,hj,kn,normalize(n+ts*.55),.44,.032,vec3(.048,.165,.042));
 float qInner=limbE(p,hj,kn,normalize(n-ts*.5),.68,.028,vec3(.042,.092,.038*actSwell));
 float quads=smin(smin(qCenter,qOuter,.022),qInner,.022);
 d=smin(d,tagF(quads,MU[3].y,qFib),.018);

 // Sculpted Hamstrings.
 float ham=limbE(p,hj,kn,-n,.45,.034,vec3(.058,.178,.044*actSwell));
 d=smin(d,tagF(ham,MU[3].z,qFib),.02);

 // Patella (kneecap) definition.
 d=smin(d,sdE(p-(kn+tn*.022),vec3(.028,.03,.02)),.022);

 // Compression shorts thigh coverage down to t ~ 0.44 with crisp hem trim.
 float thighT=dot(p-hj,tax)/max(length(kn-hj),.001);
 if(gTag&&thighT>-.15&&thighT<.46&&length(p-mix(hj,kn,clamp(thighT,0.,1.)))<.145){
  float hem=smoothstep(.46,.42,thighT);
  gApparel=max(gApparel,hem);
  if(abs(thighT-.435)<.018)gEdge=max(gEdge,1.-abs(thighT-.435)/.018);
 }

 // Sculpted Lower Leg: dual-head diamond Gastrocnemius calves tapering into crisp Achilles tendon.
 vec3 sax=normalize(ft-kn);
 vec3 sb=normalize(back-sax*dot(back,sax)+1e-4);
 vec3 ss=cross(sax,sb);
 vec3 sd2=p-mix(kn,ft,.32);
 float cFib=sin(dot(sd2,ss)*195.);
 float s=sdRC(p,kn,ft,.052,.031);
 float calfL=limbE(p,kn,ft,normalize(sb+ss*.35),.29,.028,vec3(.032,.11,.036*actSwell));
 float calfR=limbE(p,kn,ft,normalize(sb-ss*.35),.27,.028,vec3(.032,.105,.036*actSwell));
 s=smin(s,tagF(smin(calfL,calfR,.016),MU[3].w,cFib),.016);

 // Compact, properly proportioned athletic training sneaker aligned strictly to ankle->toe axis.
 vec3 shin=normalize(ft-kn);
 vec3 fd=normalize(to-ft);
 vec3 fUp=normalize(-shin-fd*dot(-shin,fd)+vec3(0.,.001,0.));
 float foot=limbE(p,ft+shin*.025-fd*.036,to+shin*.01+fd*.025,fUp,.46,0.,vec3(.043,.105,.033));
 if(gTag&&foot<.014){
  vec3 heelP=mix(ft,to,.42);
  float soleH=dot(p-heelP,fUp);
  gApparel=(soleH<-.011&&soleH>-.024)?3.:2.;
 }
 return smin(smin(d,s,.024),foot,.026);
}

float body(vec3 p){
 float d=torso(p);
 d=smin(d,arm(p,J[3],J[5],J[7],AN[0],AN[6]),.034);
 d=smin(d,arm(p,J[4],J[6],J[8],AN[1],AN[7]),.034);
 d=smin(d,leg(p,J[9],J[11],J[13],J[15],AN[2],AN[4]),.036);
 d=smin(d,leg(p,J[10],J[12],J[14],J[16],AN[3],AN[5]),.036);
 return d;
}

vec2 gear(vec3 p){
 vec2 r=vec2(1e3,0.);
 for(int i=0;i<12;i++){
  if(float(i)>=GN)break;
  vec3 a=GA[i].xyz;vec3 b=GB[i].xyz;float w=GA[i].w;float k=GB[i].w;float d;float mat=k+1.;
  if(k<.5)d=sdCap(p,a,b,w);
  else if(k<2.5){
   vec3 u=b-a;float len=length(u);u/=len;
   vec3 wa=abs(u.y)>.9?vec3(1.,0.,0.):normalize(cross(u,vec3(0.,1.,0.)));
   vec3 th=normalize(cross(wa,u));if(th.y+.3*th.z<0.)th=-th;
   float thick=k<1.5?.036:.019;
   vec3 c=(a+b)*.5-th*thick;vec3 dd=p-c;
   d=sdBox(vec3(dot(dd,wa),dot(dd,u),dot(dd,th)),vec3(w,len*.5,thick),k<1.5?.022:.01);
  }
  else if(k<3.5){
   // Detailed studio dumbbell / barbell: knurled steel handle + chrome collars + twin beveled urethane plates!
   vec3 ax=normalize(b);float hl=length(b);
   float bar=sdCap(p,a-b*1.08,a+b*1.08,.015);
   float col1=sdCyl(p,a+ax*(hl-.018),ax,.024,.012);
   float col2=sdCyl(p,a-ax*(hl-.018),ax,.024,.012);
   float pIn1=sdCyl(p,a+ax*(hl+.008),ax,w,.018);
   float pOut1=sdCyl(p,a+ax*(hl+.034),ax,w*.86,.014);
   float pIn2=sdCyl(p,a-ax*(hl+.008),ax,w,.018);
   float pOut2=sdCyl(p,a-ax*(hl+.034),ax,w*.86,.014);
   float steel=min(bar,min(col1,col2));
   float plates=min(min(pIn1,pOut1),min(pIn2,pOut2));
   if(steel<plates){d=steel;mat=1.;}else{d=plates;mat=4.;}
  }
  else if(k<5.5&&k>4.5){
   vec3 u=b-a;float len=length(u);u/=len;
   vec3 c=(a+b)*.5-vec3(0.,.006,0.);vec3 dd=p-c;vec3 wa=normalize(cross(u,vec3(0.,1.,0.)));
   d=sdBox(vec3(dot(dd,wa),dot(dd,u),dd.y),vec3(w,len*.5,.007),.005);
  }
  else d=sdCap(p,a,b,w);
  if(d<r.x)r=vec2(d,mat);
 }
 return r;
}

vec2 map(vec3 p){
 vec2 g=gear(p);
 float b=body(p);
 return b<g.x?vec2(b,0.):g;
}

vec3 normalAt(vec3 p){
 vec2 e=vec2(.0012,-.0012);
 return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);
}

float shadow(vec3 ro,vec3 rd,float tmax){
 float res=1.,t=.018;
 for(int i=0;i<36;i++){
  if(float(i)>=mix(10.,36.,HQ))break;
  float h=map(ro+rd*t).x;
  res=min(res,11.*h/t);
  t+=clamp(h,.015,.22);
  if(res<.002||t>tmax)break;
 }
 return clamp(res,0.,1.);
}

float occlusion(vec3 p,vec3 n){
 float o=0.,s=1.;
 for(int i=1;i<=5;i++){
  if(float(i)>mix(3.,5.,HQ))break;
  float h=.01+.048*float(i);
  o+=(h-map(p+n*h).x)*s;
  s*=.7;
 }
 return clamp(1.-1.9*o,0.,1.);
}

// Procedural HDR dark-gym studio environment IBL: overhead softboxes, cool side strip, subtle floor bounce.
vec3 envStudio(vec3 r,float rough){
 float y=r.y;
 vec3 base=mix(vec3(.02,.022,.03),vec3(.06,.07,.095),smoothstep(-.2,.7,y));
 // Overhead warm key softbox
 float box1=smoothstep(.42,.88,dot(r,normalize(vec3(-.38,.86,-.34))));
 // Cool cyan-silver rim softbox strip
 float box2=smoothstep(.52,.92,dot(r,normalize(vec3(.65,.42,.62))));
 // Secondary warm accent strip
 float box3=smoothstep(.65,.94,dot(r,normalize(vec3(-.72,.28,.55))));
 float sharpness=mix(1.,.35,rough);
 base+=vec3(1.15,1.08,.98)*box1*sharpness*.85;
 base+=vec3(.45,.72,1.15)*box2*sharpness*.72;
 base+=vec3(.92,.68,.55)*box3*sharpness*.32;
 return base;
}

// Cook-Torrance GGX PBR specular lobe.
vec3 ggx(vec3 N,vec3 V,vec3 L,float rough,vec3 F0){
 vec3 H=normalize(V+L);
 float NdotL=max(dot(N,L),0.);
 float NdotV=max(dot(N,V),.001);
 float NdotH=max(dot(N,H),0.);
 float VdotH=max(dot(V,H),0.);
 float a=rough*rough;
 float a2=a*a;
 float d=NdotH*NdotH*(a2-1.)+1.;
 float D=a2/(3.14159*d*d+1e-5);
 float k=(rough+1.)*(rough+1.)*.125;
 float G=(NdotV/(NdotV*(1.-k)+k))*(NdotL/(NdotL*(1.-k)+k));
 vec3 F=F0+(1.-F0)*pow(1.-VdotH,5.);
 return (D*G*F)/(4.*NdotV*NdotL+.001)*NdotL;
}

// Shades a hit surface (shared by primary camera rays and planar floor reflection rays).
vec3 shadeHit(vec3 p,vec3 rd,vec2 hit,vec3 key,vec3 fill,vec3 rim,float isRefl){
 vec3 n=normalAt(p);
 vec3 V=-rd;
 vec3 alb=vec3(.11);
 float rough=.42;
 float metal=0.;
 float mMix=0.;
 float hMix=0.;
 float sss=0.;
 vec3 sssCol=vec3(0.);
 vec3 activeGlow=vec3(0.);

 if(hit.y<.5){
  gTag=true;gMain=0.;gHelp=0.;gFiber=0.;gApparel=0.;gEdge=0.;
  body(p);
  gTag=false;

  mMix=smoothstep(.08,.9,gMain);
  hMix=smoothstep(.08,.9,gHelp)*(1.-smoothstep(.12,.8,gMain));
  float actMask=max(mMix,hMix);

  // Subtle anatomical muscle fiber bump on active muscles (real 3D striation depth!).
  float fibWave=gFiber;
  float fibShade=1.+fibWave*.14*actMask;
  if(actMask>.05&&isRefl<.5){
   vec3 t1=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.)));
   n=normalize(n+t1*(fibWave*.09*actMask));
  }

  // 100% solid, opaque warm natural athletic skin tone (zero metallic/transparent ghost look!).
  alb=vec3(.44,.27,.19);
  rough=.54;
  metal=0.;

  // Opaque matte charcoal athletic shorts, athletic sneakers, and short dark hair.
  if(gApparel>.5&&gApparel<1.5){
   float weave=.94+.06*sin((p.x+p.z)*260.)*sin((p.y-p.z)*260.);
   vec3 shortsCol=vec3(.042,.045,.052)*weave+vec3(.18,.19,.22)*gEdge*.45;
   // Solid fabric on unworked areas; clean anatomical highlight blend only when legs/glutes are worked.
   float clothAmt=gApparel*(1.-.62*actMask);
   alb=mix(alb,shortsCol,clothAmt);
   rough=mix(rough,.78,clothAmt);
  } else if(gApparel>=1.5&&gApparel<2.5){
   // Matte charcoal-black athletic sneaker upper.
   alb=vec3(.036,.038,.044);
   rough=.7;
  } else if(gApparel>=2.5&&gApparel<3.5){
   // Crisp clean white-silver athletic sneaker midsole rim.
   alb=vec3(.78,.80,.84);
   rough=.38;
  } else if(gApparel>=3.5){
   // Short neat matte espresso-black athletic hair.
   alb=vec3(.026,.022,.020);
   rough=.86;
  }

  // Solid, deeply shaded crimson-red (primary) and warm amber-orange (helper) anatomical muscle highlights.
  float pulse=.76+.34*ACT;
  vec3 mainCol=vec3(.92,.04,.06)*fibShade;
  vec3 helpCol=vec3(.96,.38,.03)*fibShade;

  alb=mix(alb,helpCol*.72,hMix);
  alb=mix(alb,mainCol*.80,mMix);
  rough=mix(rough,.34,actMask);

  // Warm natural skin subsurface wrap + controlled arterial muscle glow (strictly opaque!).
  sss=.48*actMask;
  sssCol=mainCol*mMix*(.36*pulse)+helpCol*hMix*(.22*pulse);
  activeGlow=mainCol*mMix*(.09*pulse)+helpCol*hMix*(.05*pulse);
 } else if(hit.y<1.5){
  // Brushed stainless / knurled chrome steel bars & collars.
  float knurl=.94+.06*sin(p.x*320.)*sin(p.z*320.);
  alb=vec3(.42,.44,.48)*knurl;rough=.22;metal=.88;
 } else if(hit.y<2.5){
  // Perforated dark charcoal stitched leather bench pad.
  float grain=.95+.05*sin(p.x*220.)*sin(p.z*220.);
  alb=vec3(.028,.03,.036)*grain;rough=.48;metal=.04;
 } else if(hit.y<3.5){
  // Powder-coated gunmetal frame.
  alb=vec3(.07,.076,.088);rough=.34;metal=.55;
 } else if(hit.y<4.5){
  // Cast-iron / matte-urethane dumbbell weight plates.
  alb=vec3(.042,.045,.052);rough=.36;metal=.42;
 } else if(hit.y<5.5){
  // Rubber grip handles.
  alb=vec3(.026,.028,.032);rough=.62;metal=.05;
 } else if(hit.y<6.5){
  // Dark rubber gym mat.
  alb=vec3(.018,.02,.025);rough=.78;metal=0.;
 } else {
  // Braided steel pulley cable.
  alb=vec3(.58,.62,.68);rough=.24;metal=.9;
 }

 float ao=isRefl>.5?.75:occlusion(p,n);
 float sh=isRefl>.5?1.:shadow(p+n*.004,key,3.);
 vec3 F0=mix(vec3(.045),alb,metal);
 vec3 diffAlb=alb*(1.-metal);

 // Key light (warm studio softbox) + wrap subsurface scattering on muscles.
 float NdotK=max(dot(n,key),0.);
 float wrapK=clamp((dot(n,key)+.34)/1.34,0.,1.);
 vec3 keyCol=vec3(2.45,2.32,2.18);
 vec3 c=diffAlb*keyCol*mix(NdotK,wrapK,hit.y<.5?.45:0.)*mix(.2,1.,sh);
 c+=ggx(n,V,key,rough,F0)*keyCol*mix(.25,1.,sh);

 // Cool cobalt fill light on shadow side for cinematic warm-vs-cool 3D depth.
 float NdotF=clamp(dot(n,fill)*.5+.5,0.,1.);
 vec3 fillCol=vec3(.28,.44,.72);
 c+=diffAlb*fillCol*NdotF*NdotF*ao*.78;

 // Subtle warm studio rim light (NO bright hollow white-blue glass edge!).
 float NdotR=clamp(dot(n,rim)*.5+.5,0.,1.);
 float fres=pow(1.-clamp(dot(n,V),0.,1.),3.8);
 vec3 rimCol=hit.y<.5?mix(vec3(.55,.46,.42),sssCol*2.2+.3,clamp(sss*1.4,0.,1.)):vec3(.6,.7,.85);
 c+=ggx(n,V,rim,max(.28,rough),F0)*rimCol*.42*ao;
 c+=rimCol*fres*NdotR*ao*(hit.y<.5?.24:.32);

 // Studio environment IBL reflection (strong on steel bars, subtle natural sheen on opaque skin).
 vec3 R=reflect(-V,n);
 vec3 env=envStudio(R,rough);
 vec3 Fenv=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-clamp(dot(n,V),0.,1.),5.);
 c+=env*Fenv*ao*(metal>.3?1.25:.26);

 // Ambient warm studio bounce + depth-preserving subsurface muscle glow (solid, zero x-ray ghosting).
 c+=diffAlb*mix(vec3(.11,.09,.08),vec3(.26,.24,.23),.5+.5*n.y)*ao;
 float sssShade=mix(.24,1.,wrapK*mix(.4,1.,sh))*ao*ao;
 c+=sssCol*sssShade+activeGlow*ao*(.45+.55*wrapK);
 return c;
}

vec3 tone(vec3 c){
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 return pow(clamp(c,0.,1.),vec3(1./2.2));
}

void main(){
 vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;
 vec3 rd=normalize(CZ+(uv.x*CX+uv.y*CY)*FT);
 vec3 ro=CO;
 vec2 sv=gl_FragCoord.xy/uRes;

 // Moody dark OLED gym studio cyclorama with soft overhead spotlight bloom.
 vec3 bgTop=vec3(.028,.034,.05);
 vec3 bgLow=vec3(.003,.004,.007);
 vec3 col=mix(bgLow,bgTop,smoothstep(0.,1.,sv.y));
 float halo=exp(-2.4*dot(sv-vec2(.5,.54),sv-vec2(.5,.54)));
 col+=vec3(.024,.034,.054)*halo;
 col*=1.-.42*length(sv-vec2(.5,.52));

 float tFloor=rd.y<0.?-ro.y/rd.y:1e5;
 vec3 oc=ro-BS.xyz;float bb=dot(oc,rd);float cc=dot(oc,oc)-BS.w*BS.w;float disc=bb*bb-cc;
 float t=1e5;vec2 hit=vec2(0.);

 // Cinematic 3-point studio lighting rig.
 vec3 key=normalize(-.56*CX+.78*CY-.38*CZ);
 vec3 fill=normalize(.84*CX+.14*CY-.38*CZ);
 vec3 rim=normalize(.24*CX+.58*CY+.84*CZ);

 if(disc>0.){
  float tn=max(-bb-sqrt(disc),0.),tf=min(-bb+sqrt(disc),tFloor);
  float tt=tn;
  for(int i=0;i<150;i++){
   if(float(i)>=mix(58.,150.,HQ)||tt>tf)break;
   vec2 h=map(ro+rd*tt);
   if(h.x<mix(.0014,.0006,HQ)*tt){t=tt;hit=h;break;}
   tt+=h.x*mix(.92,.84,HQ);
  }
 }

 if(t<1e4){
  vec3 p=ro+rd*t;
  col=tone(shadeHit(p,rd,hit,key,fill,rim,0.));
 } else if(tFloor<1e4){
  vec3 p=ro+rd*tFloor;
  float sh=shadow(p+vec3(0.,.002,0.),key,3.2);
  float ao=HQ>.5?occlusion(p,vec3(0.,1.,0.)):1.;
  vec2 fp=p.xz-BS.xz;
  float r2=dot(fp,fp);
  float rDist=sqrt(r2);
  float pool=exp(-1.25*r2);
  // Subtle brushed studio slate micro-grain + whisper-thin concentric architectural depth rings.
  float grain=.94+.06*sin(p.x*140.+sin(p.z*45.))*sin(p.z*140.);
  float ring1=exp(-pow((rDist-.54)*32.,2.))*.04;
  float ring2=exp(-pow((rDist-.90)*24.,2.))*.018;
  vec3 floorBase=vec3(.042,.047,.060)*grain*pool+vec3(.32,.48,.76)*(ring1+ring2);
  floorBase*=mix(1.,.24,(1.-sh)*pool)*mix(.34,1.,ao);

  // Raymarched planar floor reflection runs only on HQ offline posters so live 3D stays ultra-fast & cool.
  vec3 reflCol=vec3(0.);
  float reflFade=smoothstep(1.85,.12,rDist);
  if(HQ>.5&&reflFade>.02){
   vec3 rrd=reflect(rd,vec3(0.,1.,0.));
   vec3 rro=p+vec3(0.,.004,0.);
   vec3 roc=rro-BS.xyz;float rbb=dot(roc,rrd);float rcc=dot(roc,roc)-BS.w*BS.w;float rdisc=rbb*rbb-rcc;
   if(rdisc>0.){
    float rt=max(-rbb-sqrt(rdisc),.01),rtf=-rbb+sqrt(rdisc);
    float rHitT=1e5;vec2 rHit=vec2(0.);
    for(int i=0;i<44;i++){
     if(float(i)>=mix(22.,44.,HQ)||rt>rtf)break;
     vec2 rh=map(rro+rrd*rt);
     if(rh.x<.0025*rt){rHitT=rt;rHit=rh;break;}
     rt+=rh.x*.95;
    }
    if(rHitT<1e4){
     vec3 rp=rro+rrd*rHitT;
     float distAtten=exp(-1.15*rHitT);
     reflCol=shadeHit(rp,rrd,rHit,key,fill,rim,1.)*distAtten;
    }
   }
  }
  float fFres=mix(.12,.38,pow(1.-clamp(-rd.y,0.,1.),3.));
  vec3 floorLit=floorBase+reflCol*fFres*reflFade*mix(.45,1.,ao);
  float fade=smoothstep(4.6,1.1,length(p-ro)-length(BS.xyz-ro)+1.8);
  col=mix(col,tone(floorLit),fade*.96);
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

// Fallback procedural WebGL figure (used only if Three.js athlete3d.js is unavailable).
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
 const vSrc='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
 const program=gl.createProgram();
 try{
  gl.attachShader(program,compile(gl.VERTEX_SHADER,vSrc));
  gl.attachShader(program,compile(gl.FRAGMENT_SHADER,figureShader));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
 }catch(error){
  if(typeof console!=='undefined')console.warn('Figure shader unavailable',error);
  return null;
 }
 const buffer=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.useProgram(program);
 const attribute=gl.getAttribLocation(program,'a');
 gl.enableVertexAttribArray(attribute);
 gl.vertexAttribPointer(attribute,2,gl.FLOAT,false,0,0);
 const at={};
 for(const name of ['uRes','J','TS','TU','TF','AN','MU','GA','GB','CO','CX','CY','CZ','BS','FT','HQ','GN','LIGHT','ACT'])at[name]=gl.getUniformLocation(program,name);
 const flat=list=>new Float32Array(list.flat());
 let lighting=light;
 return {
  setLight(value){lighting=value},
  draw(model,t,yawDegrees,muscles,camera,elevOverride){
   const width=canvas.width,height=canvas.height;
   gl.viewport(0,0,width,height);
   const scene=figureScene(model,t);
   const elev=elevOverride===undefined?(model.elev||10):elevOverride;
   const {origin,forward,right,upward}=cameraBasis(camera,yawDegrees,elev);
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
   gl.uniform1f(at.ACT,t);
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
function releaseAllFigures(){
 while(liveFigures.length)liveFigures[0].release();
}

function figureViewer(key) {
 return `<div class="figure-viewer" data-figure="${key}">
  <div class="figure-stage">
   <img src="assets/figures/${key}.webp" width="960" height="480" alt="${lifts[key]?lifts[key].name:key}: start and end positions, with the worked muscles in colour" loading="lazy" decoding="async">
   <canvas hidden aria-label="Rotatable 3D figure. Drag horizontally and vertically to orbit."></canvas>
   <span class="figure-tag start">Start</span><span class="figure-tag end">End</span>
   <span class="figure-phase" data-figure-phase hidden></span>
   <span class="figure-hint" data-figure-hint hidden>Drag to orbit 3D</span>
  </div>
  <div class="figure-controls">
   <button type="button" class="chip" data-figure-play aria-pressed="false">Play rep</button>
   <button type="button" class="chip" data-figure-slow aria-pressed="false" aria-label="Half speed">0.5×</button>
   <button type="button" class="chip" data-figure-orbit aria-pressed="false" aria-label="360 degree orbit">360°</button>
   <button type="button" class="chip" data-figure-turn>Turn</button>
   <button type="button" class="chip" data-figure-poster hidden>2-frame</button>
  </div>
  ${muscleLegend(key)}
 </div>`;
}

let athlete3dPromise=null;
function ensureAthlete3D(){
 if(typeof window==='undefined')return Promise.resolve(false);
 if(typeof window.createAthlete3D==='function')return Promise.resolve(true);
 if(!athlete3dPromise){
  const ver=typeof appVersion==='string'?appVersion:'53';
  athlete3dPromise=import('./athlete3d.js?v='+ver).then(()=>typeof window.createAthlete3D==='function').catch(()=>{athlete3dPromise=null;return false});
 }
 return athlete3dPromise;
}
if(typeof window!=='undefined')window.ensureAthlete3D=ensureAthlete3D;

// Swaps the two-frame poster for a live figure the person can play, orbit in 3D, and inspect. Falls back to the poster without WebGL.
function connectFigure(viewer) {
 if(viewer.dataset.ready)return;
 viewer.dataset.ready='1';
 const key=viewer.dataset.figure;
 let canvas=viewer.querySelector('canvas');
 const poster=viewer.querySelector('img');
 const play=viewer.querySelector('[data-figure-play]');
 const slowBtn=viewer.querySelector('[data-figure-slow]');
 const orbitBtn=viewer.querySelector('[data-figure-orbit]');
 const turn=viewer.querySelector('[data-figure-turn]');
 const backBtn=viewer.querySelector('[data-figure-poster]');
 const phaseTag=viewer.querySelector('[data-figure-phase]');
 const hintTag=viewer.querySelector('[data-figure-hint]');
 const model=figureModels[key]();
 const muscles=liftMuscles[key]||[[],[]];
 const isHold=key==='plank';
 // The stage stays dark in both themes so the live 3D athlete matches the poster images.
 const light=false;
 let figure=null,usingMesh=false,camera,yaw=model.view,elev=model.elev||10,position=0,frame=0,elapsed=0,swayTime=0,lastTick=0,last3dDraw=0,drag=null,started=false,slow=false,orbit=false,playing=false,inView=true,io=null;
 const size=()=>{
  const dpr=window.devicePixelRatio||1;
  // Three.js rigged mesh renders in <1.5ms at crisp Retina DPR; fallback raymarch caps at 1x/560px.
  const maxW=usingMesh?960:560;
  const scale=usingMesh?Math.min(dpr,1.6):Math.min(dpr,1);
  const width=Math.min(maxW,Math.max(160,Math.round(canvas.clientWidth*scale)));
  // The how-to player is 2:1; in Focus Mode the canvas fills a stage whose shape depends on the phone.
  const shape=viewer.classList.contains('gs-hero')&&canvas.clientWidth?canvas.clientHeight/canvas.clientWidth:.5;
  const height=Math.round(width*Math.min(1.3,Math.max(.4,shape)));
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
 };
 const stopLoop=()=>{
  cancelAnimationFrame(frame);
  frame=0;lastTick=0;
 };
 const showPlaying=on=>{
  if(!play)return;
  play.setAttribute('aria-pressed',String(on));
  // Focus Mode has a round icon button; the how-to player has a worded one.
  if(play.classList.contains('gs-play-btn')){
   play.innerHTML='<span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="'+(on?'M9 5.5v13M15 5.5v13':'M8 5.5v13l10.5-6.5Z')+'"/></svg></span>';
   play.setAttribute('aria-label',on?'Pause 3D rep animation':'Play 3D rep animation');
  }else play.textContent=on?'Pause':'Play rep';
 };
 const stop=()=>{
  playing=false;
  showPlaying(false);
  if(!orbit)stopLoop();
 };
 const release=()=>{
  playing=false;orbit=false;
  stopLoop();
  if(io){io.disconnect();io=null}
  showPlaying(false);
  if(orbitBtn)orbitBtn.setAttribute('aria-pressed','false');
  if(figure){
   figure.dispose();figure=null;
   // A canvas keeps its first WebGL context for life, and dispose() gives that context up, so the next play needs a new one.
   const fresh=canvas.cloneNode(false);
   canvas.replaceWith(fresh);canvas=fresh;bindCanvas();
  }
  started=false;usingMesh=false;inView=true;
  yaw=model.view;elev=model.elev||10;
  canvas.hidden=true;poster.hidden=false;
  viewer.classList.remove('live');
  if(backBtn)backBtn.hidden=true;
  if(phaseTag)phaseTag.hidden=true;
  if(hintTag)hintTag.hidden=true;
  const idx=liveFigures.indexOf(handle);
  if(idx>=0)liveFigures.splice(idx,1);
 };
 const handle={viewer,release};
 const draw=(yawNow=yaw,elevNow=elev)=>{
  if(figure)figure.draw(model,position,yawNow,muscles,camera,elevNow,key);
 };
 const begin=()=>{
  if(started)return !!figure;
  while(liveFigures.length>=2){
   const oldest=liveFigures.find(item=>item!==handle);
   if(oldest)oldest.release();else break;
  }
  started=true;
  canvas.hidden=false;
  usingMesh=typeof window!=='undefined'&&typeof window.createAthlete3D==='function';
  size();
  figure=usingMesh?window.createAthlete3D(canvas,{quality:0,onReady:()=>draw()}):createFigure(canvas,{quality:0,light});
  if(!figure){canvas.hidden=true;started=false;usingMesh=false;return false}
  liveFigures.push(handle);
  camera=figureCamera(model,model.view,model.elev||10,canvas.width/canvas.height,180);
  poster.hidden=true;
  viewer.classList.add('live');
  if(backBtn)backBtn.hidden=false;
  if(hintTag){hintTag.textContent='Drag to orbit 360°';hintTag.hidden=false}
  if(typeof IntersectionObserver==='function'&&!io){
   io=new IntersectionObserver(([entry])=>{
    inView=!!entry?.isIntersecting;
    if(inView&&(playing||orbit))ensureLoop();
   },{threshold:0.05});
   io.observe(viewer);
  }
  return true;
 };
 // Three.js loads on the first 3D tap, which keeps it out of launch. Wait for it before touching the canvas: the simple
 // figure would otherwise claim the canvas first and the real athlete could never take over.
 let loading=false;
 const whenReady=action=>{
  if(started||typeof ensureAthlete3D!=='function'||typeof window.createAthlete3D==='function'){if(begin())action();return}
  if(loading)return;
  loading=true;viewer.setAttribute('aria-busy','true');
  ensureAthlete3D().then(()=>{
   loading=false;viewer.removeAttribute('aria-busy');
   if(viewer.isConnected&&begin())action();
  });
 };
 const tick=time=>{
  if(!viewer.isConnected||viewer.closest('dialog:not([open])')||viewer.closest('details:not([open])')){release();return}
  if(document.hidden){stop();return}
  if(!inView){stopLoop();return}
  if(!lastTick)lastTick=time;
  const dt=Math.min(100,time-lastTick);
  lastTick=time;
  if(playing){
   const period=slow?8000:4000;
   elapsed=(elapsed+dt/period)%1;
   const rep=repTempo(elapsed,isHold);
   position=rep.t;
   if(phaseTag){phaseTag.textContent=rep.label;phaseTag.hidden=false}
  }
  if(orbit&&!drag){
   yaw=(yaw+dt*.036+540)%360-180;
  }
  swayTime+=dt*.001;
  // Three.js rigged athlete runs buttery 60fps; fallback raymarch caps at 30fps.
  if(usingMesh||!last3dDraw||time-last3dDraw>=30){
   last3dDraw=time;
   const swayYaw=(playing&&!orbit&&!drag)?Math.sin(swayTime*.7)*6.5:0;
   const swayElev=(playing&&!orbit&&!drag)?Math.sin(swayTime*.45)*1.5:0;
   draw(yaw+swayYaw,Math.max(-4,Math.min(52,elev+swayElev)));
  }
  if(playing||orbit)frame=requestAnimationFrame(tick);
  else stopLoop();
 };
 const ensureLoop=()=>{if(!frame&&inView&&!document.hidden){lastTick=0;last3dDraw=0;frame=requestAnimationFrame(tick)}};
 for(const parentDetails of [viewer.closest('.how-to'),viewer.closest('.lift')]){
  parentDetails?.addEventListener('toggle',()=>{if(!parentDetails.open&&started)release()});
 }
 play?.addEventListener('click',()=>{
  if(playing){stop();return}
  whenReady(()=>{
   playing=true;
   showPlaying(true);
   ensureLoop();
  });
 });
 slowBtn?.addEventListener('click',()=>{
  slow=!slow;
  slowBtn.setAttribute('aria-pressed',String(slow));
 });
 orbitBtn?.addEventListener('click',()=>{
  whenReady(()=>{
   orbit=!orbit;
   orbitBtn.setAttribute('aria-pressed',String(orbit));
   if(orbit)ensureLoop();
   else if(!playing)stopLoop();
  });
 });
 turn?.addEventListener('click',()=>{
  whenReady(()=>{
   yaw=yaw+90>180?yaw-270:yaw+90;
   draw();
  });
 });
 backBtn?.addEventListener('click',()=>release());
 function bindCanvas(){
 const surface=canvas;
 canvas.addEventListener('pointerdown',event=>{
  drag={x:event.clientX,y:event.clientY,yaw,elev};
  if(hintTag)hintTag.hidden=true;
  canvas.setPointerCapture(event.pointerId);
 });
 canvas.addEventListener('pointermove',event=>{
  if(!drag)return;
  yaw=drag.yaw+(event.clientX-drag.x)*.75;
  elev=Math.max(-4,Math.min(52,drag.elev+(event.clientY-drag.y)*.42));
  if(!frame)draw();
 });
 canvas.addEventListener('lostpointercapture',()=>{drag=null});
 // dispose() also fires this, by which time a fresh canvas is already in place.
 canvas.addEventListener('webglcontextlost',()=>{if(surface===canvas)release()});
 }
 bindCanvas();
}

function bindFigures(root) {
 for(const viewer of root.querySelectorAll('.figure-viewer'))connectFigure(viewer);
}
