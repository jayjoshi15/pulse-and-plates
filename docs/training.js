const lifts = {
 press: {
  name:'Flat dumbbell chest press', focus:'Chest', reps:'3 × 8–12', rest:'90–120 sec',
  steps:[
   'Lie on a flat bench with feet planted. Start with the dumbbells over your chest and wrists above elbows.',
   'Inhale as you lower the weights toward mid-chest. Keep elbows angled slightly inward and stop at a comfortable depth.',
   'Exhale as you press the weights back up. Lower smoothly for the next rep.'
  ],
  guide:'https://www.strengthlog.com/dumbbell-chest-press/'
 },
 row: {
  name:'Bench-supported dumbbell row', focus:'Back', reps:'3 × 10–12 per side', rest:'90–120 sec after both sides',
  steps:[
   'Support one hand and the same-side knee on a flat bench. Plant the other foot and let the dumbbell hang below your shoulder.',
   'Exhale as you pull your elbow toward your hip. Keep your shoulders level and torso steady.',
   'Inhale as you lower under control. Complete the other side before resting.'
  ],
  guide:'https://www.strengthlog.com/dumbbell-row/'
 },
 pulldown: {
  name:'Lat pulldown', focus:'Back', reps:'3 × 10–12', rest:'90–120 sec',
  steps:[
   'Sit under the thigh pads with feet grounded. Grip the bar at a comfortable width and lean back slightly.',
   'Exhale and draw your elbows down toward your sides until the bar nears your upper chest.',
   'Inhale as your arms rise. Keep the torso steady through the full rep.'
  ],
  guide:'https://www.strengthlog.com/lat-pulldown-types/'
 },
 fly: {
  name:'Dumbbell chest fly', focus:'Chest', reps:'2 × 12–15', rest:'60–90 sec',
  steps:[
   'Lie on a flat bench with light dumbbells above your chest, palms facing each other and elbows softly bent.',
   'Inhale and open your arms in a wide arc to a comfortable stretch. Keep the bend in your elbows.',
   'Exhale and bring the weights back over your chest with control.'
  ],
  guide:'https://www.strengthlog.com/dumbbell-chest-fly/'
 },
 curl: {
  name:'Dumbbell biceps curl', focus:'Biceps', reps:'3 × 10–15', rest:'60–90 sec',
  steps:[
   'Stand tall with your elbows beside your ribs and your palms facing forward.',
   'Exhale as you curl the dumbbells. Keep your upper arms and torso steady.',
   'Inhale and lower smoothly until your arms are comfortably straight.'
  ],
  guide:'https://www.strengthlog.com/dumbbell-curl/'
 },
 squat: {
  name:'Goblet squat', focus:'Legs', reps:'2 × 8–12', rest:'90–120 sec',
  steps:[
   'Hold a light dumbbell or kettlebell close to your chest. Stand with feet about shoulder width apart.',
   'Inhale as you sit down between your hips. Keep feet flat and knees tracking in the direction of your toes.',
   'Exhale as you stand. Use a comfortable depth and finish with about four reps in reserve.'
  ],
  guide:'https://www.strengthlog.com/goblet-squat/'
 },
 hinge: {
  name:'Dumbbell Romanian deadlift', focus:'Legs & hips', reps:'2 × 8–12', rest:'90–120 sec',
  steps:[
   'Hold light dumbbells in front of your thighs with soft knees.',
   'Inhale and push your hips back. Keep the weights close to your legs and stop at a comfortable hamstring stretch.',
   'Exhale as you extend your hips to stand tall.'
  ],
  guide:'https://www.strengthlog.com/dumbbell-romanian-deadlift/'
 },
 calf: {
  name:'Supported calf raise', focus:'Calves', reps:'2 × 12–15', rest:'60–90 sec',
  steps:[
   'Stand with both feet flat and hold a wall or rail lightly for balance.',
   'Exhale as you rise onto the balls of both feet. Keep your movement controlled.',
   'Inhale as your heels return to the floor.'
  ],
  guide:'https://www.strengthlog.com/standing-calf-raise/'
 },
 birdDog: {
  name:'Bird dog', focus:'Core', reps:'2 × 6–10 per side', rest:'60–90 sec',
  steps:[
   'Start on hands and knees with hands below shoulders and knees below hips.',
   'Exhale as you extend one arm and the opposite leg. Keep your hips level and reach only as far as you can control.',
   'Inhale as your hand and knee return, then switch sides.'
  ],
  guide:'https://www.acefitness.org/resources/everyone/exercise-library/14/bird-dog/'
 },
 incline: {
  name:'Incline dumbbell press', focus:'Upper chest', reps:'3 × 8–12', rest:'90–120 sec',
  steps:[
   'Set the bench to a slight incline, about 15–30 degrees, and ground both feet.',
   'Inhale as the weights come down toward your upper chest. Keep wrists above elbows.',
   'Exhale as you press. Keep your hips on the bench and lower smoothly between reps.'
  ],
  guide:'https://exrx.net/WeightExercises/PectoralClavicular/DBInclineBenchPress'
 },
 cable: {
  name:'Seated cable row', focus:'Back', reps:'3 × 10–12', rest:'90–120 sec',
  steps:[
   'Place your feet on the pads with knees slightly bent. Sit tall and hold the handle with arms comfortably extended.',
   'Exhale as you pull the handle toward your lower ribs. Keep your torso steady.',
   'Inhale as you reach forward slowly and let your shoulder blades move.'
  ],
  guide:'https://exrx.net/WeightExercises/BackGeneral/CBSeatedRow'
 },
 machinePress: {
  name:'Machine chest press', focus:'Chest', reps:'2 × 12–15', rest:'90–120 sec',
  steps:[
   'Set the seat so the handles start near mid-chest. Keep your feet planted and back supported.',
   'Exhale as you press the handles forward.',
   'Inhale as you return to a comfortable stretch, keeping control of the load.'
  ],
  guide:'https://www.strengthlog.com/machine-chest-press/'
 },
 pushdown: {
  name:'Cable triceps pushdown', focus:'Triceps', reps:'3 × 10–15', rest:'60–90 sec',
  steps:[
   'Set a rope or straight bar at the top of a cable stack. Stand close with a slight forward lean and elbows tucked by your sides.',
   'Exhale as you push the handle down until your elbows are straight. Keep your upper arms still.',
   'Inhale as the handle rises until your forearms are about parallel to the floor. Let the cable pull the handle up under control.'
  ],
  guide:'https://exrx.net/WeightExercises/Triceps/CBPushdown'
 },
 lateral: {
  name:'Dumbbell lateral raise', focus:'Side shoulders', reps:'3 × 12–20', rest:'60–90 sec',
  steps:[
   'Stand tall with light dumbbells at your sides, palms facing in and elbows softly bent.',
   'Exhale as you raise your arms out to the sides to about shoulder height. Lead with your elbows and keep your shoulders down.',
   'Inhale as you lower slowly. Use a load you can lift without swinging.'
  ],
  guide:'https://exrx.net/WeightExercises/DeltoidLateral/DBLateralRaise'
 },
 hammer: {
  name:'Dumbbell hammer curl', focus:'Biceps & forearms', reps:'3 × 10–15', rest:'60–90 sec',
  steps:[
   'Hold a dumbbell in each hand with palms facing each other and elbows by your ribs.',
   'Exhale as you curl the weights without moving your upper arms.',
   'Inhale as you lower steadily. Keep the same grip throughout.'
  ],
  guide:'https://www.strengthlog.com/hammer-curl/'
 },
 overhead: {
  name:'Overhead cable triceps extension', focus:'Triceps, long head', reps:'3 × 10–15', rest:'60–90 sec',
  steps:[
   'Set a rope at the top of a cable stack. Hold it behind your head, turn away from the stack and step into a split stance with a slight forward lean.',
   'Exhale as you straighten your elbows forward and up until your arms line up with your body. Keep your upper arms still beside your head.',
   'Inhale as you bend your elbows and let the rope return behind your head for a full stretch.'
  ],
  guide:'https://www.strengthlog.com/overhead-cable-triceps-extension-upper-position/'
 },
 cableCurl: {
  name:'Cable biceps curl', focus:'Biceps', reps:'3 × 10–15', rest:'60–90 sec',
  steps:[
   'Attach a straight bar to the low pulley. Stand facing the stack and hold the bar with palms up and elbows by your ribs.',
   'Exhale as you curl the bar toward your shoulders. Keep your upper arms and torso still.',
   'Inhale as you lower until your arms are straight, keeping tension on the cable.'
  ],
  guide:'https://www.strengthlog.com/cable-biceps-workout/'
 },
 crunch: {
  name:'Weighted crunch', focus:'Abs', reps:'3 × 10–15', rest:'60–90 sec',
  steps:[
   'Lie on your back with your knees bent, or rest your calves on a bench. Hold a plate or dumbbell on your chest once 15 reps feel easy without it.',
   'Exhale as you curl your shoulders off the floor, bringing your ribs toward your hips. Keep your lower back on the floor.',
   'Inhale as you lower slowly. Keep breathing through every rep.'
  ],
  guide:'https://www.strengthlog.com/crunch/'
 },
 legRaise: {
  name:'Lying leg raise', focus:'Lower abs', reps:'3 × 8–15', rest:'60–90 sec',
  steps:[
   'Lie on your back with your legs straight and your hands by your sides. Press your lower back gently into the floor.',
   'Exhale as you raise your legs until your hips bend to about 90 degrees. Bend your knees if your lower back starts to lift.',
   'Inhale as you lower your legs slowly, stopping before your lower back arches.'
  ],
  guide:'https://www.strengthlog.com/lying-leg-raise/'
 },
 pushUp: {
  name:'Push-up', focus:'Chest, shoulders & triceps', reps:'3 × 6–15', rest:'60–90 sec',
  steps:[
   'Place your hands a little wider than your shoulders. If floor push-ups are hard, put your hands on a bench or a racked bar so your body is on an incline.',
   'Brace your abs and keep a straight line from head to heels. Inhale as you lower your chest toward your hands, with your elbows about 45 degrees from your sides.',
   'Exhale as you push back up. When every set reaches 15 clean reps, use a lower support or move to the floor.'
  ],
  guide:'https://wger.de/en/exercise/1551/view/'
 },
 pullUp: {
  name:'Assisted pull-up', focus:'Back & biceps', reps:'3 × 3–4', rest:'90–120 sec',
  steps:[
   'Use an assisted pull-up machine, or loop a resistance band over the bar and under one knee or foot. With neither, step up to the top position and lower yourself slowly over 3–5 seconds.',
   'Grip the bar a little wider than your shoulders. Exhale as you pull your elbows down toward your ribs until your chin clears the bar.',
   'Inhale as you lower all the way to straight arms. Enter the assistance as the load: less assistance means you are getting stronger.'
  ],
  guide:'https://wger.de/en/exercise/475/view/'
 },
 rearFly: {
  name:'Cable rear delt fly', focus:'Rear shoulders & upper back', reps:'3 × 12–20 per side', rest:'60–90 sec after both sides',
  steps:[
   'Set a pulley at shoulder height. Stand side-on to the stack and hold the handle in your far hand, with your arm reaching across your chest.',
   'Exhale as you sweep your arm out and back to shoulder height with a soft bend in the elbow. Squeeze your shoulder blade toward your spine.',
   'Inhale as your arm returns across your body under control. Finish the set, then switch sides.'
  ],
  guide:'https://www.strengthlog.com/reverse-cable-fly/'
 },
 pecDeck: {
  name:'Pec deck machine fly', focus:'Chest', reps:'2 × 12–15', rest:'60–90 sec',
  steps:[
   'Set the seat so the handles sit at chest height. Sit tall with your back against the pad and a soft bend in your elbows.',
   'Exhale as you bring the handles together in front of your chest. Squeeze for a moment without letting your shoulders roll forward.',
   'Inhale as you open your arms to a comfortable stretch. Keep the weight stack from touching down between reps.'
  ],
  guide:'https://wger.de/en/exercise/1904/view/'
 },
 seatedLateral: {
  name:'Seated dumbbell lateral raise', focus:'Side shoulders', reps:'3 × 12–20', rest:'60–90 sec',
  steps:[
   'Sit on the end of a bench with your feet flat. Hold light dumbbells at your sides with your palms facing in.',
   'Exhale as you raise your arms out to the side to shoulder height. Lead with your elbows and keep a soft bend in them.',
   'Inhale as you lower slowly. Sitting stops you from swinging, so use a little less weight than standing.'
  ],
  guide:'https://wger.de/en/exercise/348/view/'
 },
 reverseFly: {
  name:'Bent-over dumbbell reverse fly', focus:'Rear shoulders & upper back', reps:'3 × 12–20', rest:'60–90 sec',
  steps:[
   'Hold light dumbbells and hinge forward at your hips with soft knees until your chest is well forward. Keep your back flat.',
   'Exhale as you sweep your arms out to the side until they line up with your shoulders. Keep a soft bend in your elbows.',
   'Inhale as you lower under control. If your lower back tires, rest your chest on an incline bench instead.'
  ],
  guide:'https://wger.de/en/exercise/82/view/'
 },
 legPress: {
  name:'Leg press', focus:'Legs', reps:'2 × 8–12', rest:'90–120 sec',
  steps:[
   'Sit with your back and hips against the pad. Place your feet shoulder-width apart in the middle of the platform.',
   'Release the safety handles. Inhale as you bend your knees toward your chest, keeping your lower back on the pad.',
   'Exhale as you press the platform away. Stop just before your knees lock, then start the next rep.'
  ],
  guide:'https://wger.de/en/exercise/371/view/'
 },
 splitSquat: {
  name:'Dumbbell split squat', focus:'Legs', reps:'2 × 8–12 per side', rest:'90–120 sec after both sides',
  steps:[
   'Hold a dumbbell in each hand. Take a long step forward and rise onto the ball of your back foot.',
   'Inhale as you lower your back knee toward the floor. Keep your front heel down and your chest tall.',
   'Exhale as you push through your front foot to rise. Finish all reps on one side, then switch.'
  ],
  guide:'https://wger.de/en/exercise/1366/view/'
 },
 gluteBridge: {
  name:'Glute bridge', focus:'Glutes & hamstrings', reps:'2 × 10–15', rest:'60–90 sec',
  steps:[
   'Lie on your back with your knees bent and feet flat, hip-width apart. Rest a dumbbell across your hips if bodyweight feels easy.',
   'Exhale as you press through your heels and lift your hips until your body is straight from knees to shoulders.',
   'Squeeze your glutes for a moment at the top. Inhale as you lower slowly.'
  ],
  guide:'https://wger.de/en/exercise/265/view/'
 },
 plank: {
  name:'Front plank', focus:'Core', reps:'3 × 20–45 sec', rest:'60 sec',
  steps:[
   'Rest on your forearms with your elbows under your shoulders. Step your feet back so your body forms one straight line.',
   'Brace your abs and squeeze your glutes. Breathe steadily and keep your hips level.',
   'Hold for the time shown and log the seconds as reps. Drop to your knees if your lower back starts to sag.'
  ],
  guide:'https://wger.de/en/exercise/458/view/'
 },
 smithPress: {
  name:'Smith machine bench press', focus:'Chest', reps:'2 × 12–15', rest:'90–120 sec',
  steps:[
   'Set a flat bench under the Smith bar so the bar lines up with your mid-chest. Set the safety stops just below where the bar touches your chest.',
   'Grip the bar a little wider than your shoulders and turn your wrists to unhook it. Inhale as you lower it to mid-chest with your elbows angled slightly in.',
   'Exhale as you press back up. Log the plates on both sides together and leave out the bar, because Smith bars weigh different amounts.'
  ],
  guide:'https://wger.de/en/exercise/73/view/'
 },
 cableFly: {
  name:'Cable chest fly', focus:'Chest', reps:'2 × 12–15', rest:'60–90 sec',
  steps:[
   'Set both pulleys at about shoulder height with single handles. Stand in the middle with one foot a little forward and lean slightly forward.',
   'Start with your arms open wide and your elbows softly bent. Exhale as you bring the handles together in front of your chest in a wide arc.',
   'Inhale as you open your arms slowly to a comfortable stretch. Log the weight on one stack.'
  ],
  guide:'https://wger.de/en/exercise/1689/view/'
 },
 kneeRaise: {
  name:'Captain’s chair knee raise', focus:'Lower abs', reps:'3 × 8–15', rest:'60–90 sec',
  steps:[
   'Step up into the captain’s chair. Rest your forearms on the pads, hold the handles and press your back against the back pad.',
   'Exhale as you lift your knees toward your chest and curl your hips up slightly. Keep your back on the pad.',
   'Inhale as you lower your legs slowly without swinging. When every set reaches 15 reps, straighten your legs a little more.'
  ],
  guide:'https://wger.de/en/exercise/2674/view/'
 },
 lowFly: {
  name:'High-to-low cable fly', focus:'Lower chest', reps:'3 × 10–15', rest:'60–90 sec',
  steps:[
   'Set both pulleys above head height with single handles. Stand in the middle with one foot a little forward and lean slightly forward.',
   'Start with your arms open at shoulder height and your elbows softly bent. Exhale as you sweep the handles down and together in front of your waist.',
   'Inhale as you let your arms open slowly to a comfortable stretch. Log the weight on one stack.'
  ]
 },
 inclineCurl: {
  name:'Incline dumbbell curl', focus:'Biceps, long head', reps:'3 × 8–12', rest:'60–90 sec',
  steps:[
   'Set the bench to about 55–65 degrees and sit back with your shoulders on the pad. Let your arms hang straight down behind your body, palms forward.',
   'Exhale as you curl the dumbbells. Keep your elbows pointing at the floor so only your forearms move.',
   'Inhale as you lower all the way to straight arms. Use less weight than a standing curl.'
  ],
  guide:'https://liftosaur.com/exercises/dumbbell-incline-curl'
 },
 cableCrunch: {
  name:'Kneeling cable crunch', focus:'Abs, weighted', reps:'3 × 10–15', rest:'60–90 sec',
  steps:[
   'Set a rope at the top of a cable stack. Kneel facing it and hold the rope beside your head.',
   'Exhale as you curl your ribs down toward your hips. Keep your hips still and let your abs do the work, not your arms.',
   'Inhale as you rise slowly until your abs are stretched. Add weight once every set reaches 15 reps.'
  ],
  guide:'https://workoutlabs.com/exercise-guide/kneeling-cable-crunches/'
 },
 pallof: {
  name:'Pallof press', focus:'Obliques & deep core', reps:'3 × 8–12 per side', rest:'60 sec after both sides',
  steps:[
   'Set a pulley at chest height and stand side-on to the stack. Hold the handle at your chest with both hands and step away until the cable pulls.',
   'Exhale as you press your hands straight out. Don’t let the cable turn your hips or shoulders. Pause for a second.',
   'Inhale as you bring your hands back to your chest. Finish the set, then face the other way.'
  ],
  guide:'https://www.strengthlog.com/pallof-press/'
 },
 sidePlank: {
  name:'Side plank', focus:'Obliques', reps:'2 × 15–40 sec per side', rest:'60 sec after both sides',
  steps:[
   'Lie on your side with your elbow under your shoulder and your legs straight. Bend your knees for an easier version.',
   'Exhale and lift your hips until your body forms one straight line. Keep breathing; never hold your breath.',
   'Hold for the time shown on each side and log the seconds as reps.'
  ]
 }
};

// Same-muscle alternatives offered by Swap during a session. Sets log under the exercise actually done.
const swapGroups = [
 ['press','incline','machinePress','pushUp','smithPress'],
 ['fly','pecDeck','cableFly','lowFly'],
 ['row','cable'],
 ['pulldown','pullUp'],
 ['curl','hammer','cableCurl','inclineCurl'],
 ['pushdown','overhead'],
 ['lateral','seatedLateral'],
 ['rearFly','reverseFly'],
 ['squat','legPress','splitSquat'],
 ['hinge','gluteBridge'],
 ['crunch','legRaise','plank','kneeRaise','cableCrunch'],
 ['calf'],
 ['birdDog','plank'],
 ['pallof','sidePlank']
];
function swapOptions(key) {
 return [...new Set(swapGroups.filter(group=>group.includes(key)).flat())].filter(other=>other!==key);
}

// Pairs done as supersets: one set of each, then rest.
const supersets = [['curl','pushdown'],['overhead','cableCurl'],['lateral','rearFly'],['cableCurl','pushdown']];

// Load steps used to suggest the next weight. Bodyweight moves progress by reps.
const equipmentTypes = {
 dumbbell:['press','row','fly','curl','squat','hinge','incline','hammer','lateral','seatedLateral','reverseFly','splitSquat','gluteBridge','inclineCurl'],
 machine:['pulldown','machinePress','pecDeck','legPress','cable','pullUp'],
 cable:['pushdown','overhead','cableCurl','rearFly','cableFly','lowFly','cableCrunch','pallof'],
 smith:['smithPress']
};
const equipmentSteps = {dumbbell:2, machine:5, cable:2.5, smith:2.5};
// The same steps in pounds, for gyms with lb dumbbells, stacks and plates. Loads are still saved in kg.
const equipmentStepsLb = {dumbbell:5, machine:10, cable:5, smith:5};
function equipmentOf(key) {
 return Object.keys(equipmentTypes).find(type=>equipmentTypes[type].includes(key))||'bodyweight';
}
const legLifts = ['squat','hinge','legPress','splitSquat','gluteBridge'];
const firstPush = ['press','incline','machinePress','smithPress','squat','legPress','splitSquat'];
const firstPull = ['row','cable','pulldown','hinge','gluteBridge'];
const timedLifts = ['plank','sidePlank'];

const walk = {
 name:'Brisk walk', label:'Walk', duration:'25–35 min', lifts:[],
 detail:'Start with 5 minutes at an easy pace. Walk briskly at a pace where you can still talk in sentences. Finish with 5 minutes of easy walking. Walk days are flexible: move them to any day, or split the time into 10–15 minute brisk walks at lunch or after lifting. Work toward about 150 minutes of moderate activity across the week.'
};

// The schedule changed on scheduleChange. Earlier dates keep the workouts that were logged against them.
const scheduleChange = '2026-12-08';
const previousTraining = [
 {name:'Upper A · Chest & arms focus', label:'Chest & arms', duration:'40–50 min', lifts:['press','row','pulldown','fly','curl','pushdown'], note:'Rest after both sides on rows. Rest after each curl and pushdown set.'},
 walk,
 {name:'Legs & core maintenance', label:'Legs & core', duration:'25–35 min', lifts:['squat','hinge','calf','birdDog']},
 walk,
 {name:'Upper B · Back & shoulders focus', label:'Back & shoulders', duration:'40–50 min', lifts:['pulldown','incline','cable','machinePress','lateral','hammer'], note:'Let your breathing settle between lateral raise and hammer curl sets.'},
 walk,
 {name:'Recovery', label:'Recovery', duration:'15–20 min', lifts:[], detail:'Take an easy walk and spend a few minutes moving your shoulders, hips and ankles. Keep the effort comfortable. This is a good day to batch-cook and to take your weekly waist measurement.'}
];
// Dec 8–20, 2026: the plan before more leg and core work was added on trainingChange.
const decemberTraining = [
 {name:'Upper A · Chest & arms focus', label:'Chest & arms', duration:'50–60 min', lifts:['press','row','pulldown','fly','pushUp','curl','pushdown','legRaise'], note:'Rest after both sides on rows. Do push-ups on a bench if the floor is too hard. Pair curls with pushdowns: one set of each, then rest. Finish with leg raises.'},
 walk,
 {name:'Legs, arms & abs', label:'Legs, arms & abs', duration:'40–50 min', lifts:['squat','hinge','overhead','cableCurl','lateral','crunch'], note:'Squats and Romanian deadlifts stay at two sets through week 4. From week 5 they move to three sets if every week-4 leg set reached 8 reps. Pair triceps extensions with cable curls: one set of each, then rest.'},
 walk,
 {name:'Upper B · Back & shoulders focus', label:'Back & shoulders', duration:'45–55 min', lifts:['pullUp','incline','cable','smithPress','lateral','rearFly','hammer'], note:'Start with pull-ups while you are fresh. With no assisted pull-up machine, choose Band or Slow lowering once and later weeks keep it. Pair lateral raises with rear delt flies: one set of each, then rest. Let your breathing settle before hammer curls.'},
 walk,
 {name:'Recovery', label:'Recovery', duration:'15–20 min', lifts:[], detail:'Take an easy walk and spend a few minutes moving your shoulders, hips and ankles. Keep the effort comfortable. This is a good day to batch-cook and to take your weekly waist measurement.'}
];
// From trainingChange: more leg and core work. Split squats and calf raises join the legs day with a plank,
// and Upper B ends with leg press, so legs are trained twice a week. Leg sets still follow legSets in app.js.
const trainingChange = '2026-12-21';
const threeDayTraining = [
 decemberTraining[0],
 walk,
 {name:'Legs, core & arms', label:'Legs, core & arms', duration:'50–60 min', lifts:['squat','hinge','splitSquat','calf','overhead','cableCurl','crunch','plank'], note:'Squats, Romanian deadlifts and split squats stay at two sets through week 4, and move to three from week 5 if every week-4 leg set reached 8 reps and your blood pressure allows. Breathe out as you push, and never hold your breath. Pair triceps extensions with cable curls: one set of each, then rest. Finish with crunches and planks.'},
 walk,
 {name:'Upper B · Back, shoulders & legs', label:'Back, shoulders & legs', duration:'50–60 min', lifts:['pullUp','incline','cable','smithPress','lateral','rearFly','hammer','legPress'], note:'Start with pull-ups while you are fresh. With no assisted pull-up machine, choose Band or Slow lowering once and later weeks keep it. Pair lateral raises with rear delt flies: one set of each, then rest. Let your breathing settle before hammer curls. Finish with leg press, your second leg session of the week.'},
 walk,
 decemberTraining[6]
];
// From fiveDayChange, a Tuesday: that week keeps Monday's three-day session and goes on with these from Tuesday.
// Five strength days, with recovery on Thursday and Sunday, built around chest, biceps, triceps and
// abs. Each of those is trained on two days, with about 10–15 weekly sets counting assisting work at half. The chest gets
// flat, incline and high-to-low work, the biceps and triceps get stretched and shortened positions, and the core gets
// loaded crunches, leg raises, side planks and a Pallof press. Back, shoulders and legs keep enough work for balance.
const fiveDayChange = '2026-12-22';
const recoveryWalk = 'Take an easy 35–40 minute walk, or split it in two, and spend a few minutes moving your shoulders, hips and ankles. Keep the effort comfortable.';
const training = [
 {name:'Chest, triceps & abs', label:'Chest & triceps', duration:'50–60 min', lifts:['press','smithPress','lowFly','pushUp','overhead','cableCrunch'], note:'Do push-ups on a bench if the floor is too hard. Stop each set with 2–3 reps left. Finish with a 10–15 minute brisk walk.'},
 {name:'Back & biceps', label:'Back & biceps', duration:'45–55 min', lifts:['pullUp','cable','row','inclineCurl','hammer'], note:'Start with pull-ups while you are fresh. With no assisted pull-up machine, choose Band or Slow lowering once and later weeks keep it. Rest after both sides on rows. Finish with a 15-minute brisk walk.'},
 {name:'Legs & core', label:'Legs & core', duration:'45–55 min', lifts:['squat','hinge','splitSquat','calf','legRaise','sidePlank'], note:'Squats, Romanian deadlifts and split squats stay at two sets through week 4, and move to three from week 5 if every week-4 leg set reached 8 reps and your blood pressure allows. Breathe out as you push, keep breathing in side planks, and never hold your breath. Finish with a 15-minute easy walk.'},
 {name:'Recovery', label:'Recovery', duration:'35–40 min', lifts:[], detail:recoveryWalk},
 {name:'Upper chest, shoulders & arms', label:'Shoulders & arms', duration:'45–55 min', lifts:['incline','lateral','rearFly','cableCurl','pushdown'], note:'Pair lateral raises with rear delt flies, and cable curls with pushdowns: one set of each, then rest. Finish with a 15-minute brisk walk.'},
 {name:'Legs, back & core, lighter', label:'Legs & back', duration:'40–50 min', lifts:['legPress','gluteBridge','pulldown','seatedLateral','pallof'], note:'Keep this day easy, with 3–4 reps left on every set. New to five days? Skip it for the first two weeks. Finish with a 15-minute brisk walk.'},
 {name:'Recovery', label:'Recovery', duration:'35–40 min', lifts:[], detail:recoveryWalk+' This is a good day to batch-cook and to take your weekly waist measurement.'}
];
// Legs hold a steady load. Squats and Romanian deadlifts move from two to three sets in week 5 (legSets in app.js).
const maintenanceLifts = ['squat','hinge','calf','birdDog'];
