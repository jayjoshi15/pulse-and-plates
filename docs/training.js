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
 }
};

// Same-muscle alternatives offered by Swap during a session. Sets log under the exercise actually done.
const swapGroups = [
 ['press','incline','machinePress','pushUp'],
 ['fly','pecDeck'],
 ['row','cable'],
 ['pulldown','pullUp'],
 ['curl','hammer','cableCurl'],
 ['pushdown','overhead'],
 ['lateral','seatedLateral'],
 ['rearFly','reverseFly'],
 ['squat','legPress','splitSquat'],
 ['hinge','gluteBridge'],
 ['crunch','legRaise','plank'],
 ['calf'],
 ['birdDog','plank']
];
function swapOptions(key) {
 return [...new Set(swapGroups.filter(group=>group.includes(key)).flat())].filter(other=>other!==key);
}

// Pairs done as supersets: one set of each, then rest.
const supersets = [['curl','pushdown'],['overhead','cableCurl'],['lateral','rearFly']];

// Load steps used to suggest the next weight. Bodyweight moves progress by reps.
const equipmentTypes = {
 dumbbell:['press','row','fly','curl','squat','hinge','incline','hammer','lateral','seatedLateral','reverseFly','splitSquat','gluteBridge'],
 machine:['pulldown','machinePress','pecDeck','legPress','cable','pullUp'],
 cable:['pushdown','overhead','cableCurl','rearFly']
};
const equipmentSteps = {dumbbell:2, machine:5, cable:2.5};
function equipmentOf(key) {
 return Object.keys(equipmentTypes).find(type=>equipmentTypes[type].includes(key))||'bodyweight';
}
const legLifts = ['squat','hinge','legPress','splitSquat','gluteBridge'];
const firstPush = ['press','incline','machinePress','squat','legPress','splitSquat'];
const firstPull = ['row','cable','pulldown','hinge','gluteBridge'];
const timedLifts = ['plank'];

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
const training = [
 {name:'Upper A · Chest & arms focus', label:'Chest & arms', duration:'50–60 min', lifts:['press','row','pulldown','fly','pushUp','curl','pushdown','legRaise'], note:'Rest after both sides on rows. Do push-ups on a bench if the floor is too hard. Pair curls with pushdowns: one set of each, then rest. Finish with leg raises.'},
 walk,
 {name:'Legs, arms & abs', label:'Legs, arms & abs', duration:'40–50 min', lifts:['squat','hinge','overhead','cableCurl','lateral','crunch'], note:'Squats and Romanian deadlifts stay at two sets through week 4. From week 5 they move to three sets if every week-4 leg set reached 8 reps. Pair triceps extensions with cable curls: one set of each, then rest.'},
 walk,
 {name:'Upper B · Back & shoulders focus', label:'Back & shoulders', duration:'45–55 min', lifts:['pullUp','incline','cable','machinePress','lateral','rearFly','hammer'], note:'Start with assisted pull-ups while you are fresh. Pair lateral raises with rear delt flies: one set of each, then rest. Let your breathing settle before hammer curls.'},
 walk,
 {name:'Recovery', label:'Recovery', duration:'15–20 min', lifts:[], detail:'Take an easy walk and spend a few minutes moving your shoulders, hips and ankles. Keep the effort comfortable. This is a good day to batch-cook and to take your weekly waist measurement.'}
];
// Legs stay at two comfortable sets at a steady load.
const maintenanceLifts = ['squat','hinge','calf','birdDog'];

const exerciseImages = {
 press: {
  author: "Everkinetic",
  license: "CC BY-SA 3.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  frames:[
   {"src": "assets/exercises/press-1.webp", "alt": "Dumbbells lowered by the chest", "source": "https://wger.de/media/exercise-images/97/Dumbbell-bench-press-2.png", "width": 394, "height": 550},
   {"src": "assets/exercises/press-2.webp", "alt": "Dumbbells pressed above the chest", "source": "https://wger.de/media/exercise-images/97/Dumbbell-bench-press-1.png", "width": 394, "height": 550},
  ]
 },
 row: {
  author: "Franpol",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  frames:[
   {"src": "assets/exercises/row-1.webp", "alt": "One hand and knee on a bench as the dumbbell hangs, then rises beside the torso", "source": "https://wger.de/media/exercise-images/81/a751a438-ae2d-4751-8d61-cef0e9292174.png", "width": 474, "height": 316},
  ]
 },
 pulldown: {
  author: "Franpol",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  frames:[
   {"src": "assets/exercises/pulldown-1.webp", "alt": "Bar above the head and then drawn toward the upper chest", "source": "https://wger.de/media/exercise-images/158/0d51a0f2-622f-434b-beb8-1a003c54712a.png", "width": 474, "height": 316},
  ]
 },
 fly: {
  author: "cshep442",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  frames:[
   {"src": "assets/exercises/fly-1.webp", "alt": "Dumbbells together over the chest", "source": "https://wger.de/media/exercise-images/238/2fc242d3-5bdd-4f97-99bd-678adb8c96fc.png", "width": 457, "height": 550},
   {"src": "assets/exercises/fly-2.webp", "alt": "Arms opened in an arc with soft elbows", "source": "https://wger.de/media/exercise-images/238/c6464fb3-1924-4ff1-adfa-fd36da9b5d13.png", "width": 457, "height": 550},
  ]
 },
 curl: {
  author: "Everkinetic",
  license: "CC BY-SA 3.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  frames:[
   {"src": "assets/exercises/curl-1.webp", "alt": "Dumbbells hanging at the sides", "source": "https://wger.de/media/exercise-images/81/Biceps-curl-1.png", "width": 249, "height": 550},
   {"src": "assets/exercises/curl-2.webp", "alt": "Dumbbells curled up with palms facing the shoulders", "source": "https://wger.de/media/exercise-images/81/Biceps-curl-2.png", "width": 249, "height": 550},
  ]
 },
 squat: {
  author: "philip",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  frames:[
   {"src": "assets/exercises/squat-1.webp", "alt": "Weight held at chest level during the standing and lowered positions of a goblet squat", "source": "https://wger.de/media/exercise-images/203/1c052351-2af0-4227-aeb0-244008e4b0a8.jpeg", "width": 550, "height": 550},
  ]
 },
 hinge: {
  author: "AlucardEvil40",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  frames:[
   {"src": "assets/exercises/hinge-1.webp", "alt": "Hips hinged back with dumbbells near the legs, then standing tall", "source": "https://wger.de/media/exercise-images/1652/0306c8c0-70cc-45d4-92de-6fa72ceaa834.webp", "width": 720, "height": 378},
  ]
 },
 calf: {
  author: "BruceBlaus",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  frames:[
   {"src": "assets/exercises/calf-1.webp", "alt": "Both feet on the floor and then both heels lifted", "source": "https://commons.wikimedia.org/wiki/File:Exercise_Heel_Raise_Two_Legs.png", "width": 720, "height": 540},
  ]
 },
 birdDog: {
  author: "utkb",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  frames:[
   {"src": "assets/exercises/birdDog-1.webp", "alt": "Opposite arm and leg extended from hands and knees", "source": "https://wger.de/media/exercise-images/957/0fd94587-6021-4763-856e-7227f5fcba2a.png", "width": 720, "height": 405},
  ]
 },
 incline: {
  author: "Everkinetic",
  license: "CC BY-SA 3.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  frames:[
   {"src": "assets/exercises/incline-1.webp", "alt": "Dumbbells lowered toward the upper chest on an incline bench", "source": "https://wger.de/media/exercise-images/16/Incline-press-1.png", "width": 298, "height": 450},
   {"src": "assets/exercises/incline-2.webp", "alt": "Dumbbells pressed up from the incline bench", "source": "https://wger.de/media/exercise-images/16/Incline-press-2.png", "width": 298, "height": 450},
  ]
 },
 cable: {
  author: "Everkinetic",
  license: "CC BY-SA 3.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
  frames:[
   {"src": "assets/exercises/cable-1.webp", "alt": "Cable handle held with arms extended", "source": "https://commons.wikimedia.org/wiki/File:Cable-seated-rows-2.png", "width": 720, "height": 484},
   {"src": "assets/exercises/cable-2.webp", "alt": "Handle pulled back to the torso", "source": "https://commons.wikimedia.org/wiki/File:Cable-seated-rows-1.png", "width": 720, "height": 484},
  ]
 },
 machinePress: {
  author: "roneydya",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  frames:[
   {"src": "assets/exercises/machinePress-1.webp", "alt": "Machine handles at chest level in the start and pressed positions", "source": "https://wger.de/media/exercise-images/129/b263c968-e067-4750-916a-d8758a7df23e.webp", "width": 720, "height": 508},
  ]
 },
 pushdown: {
  author: "a wger.de contributor",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  frames:[
   {"src": "assets/exercises/pushdown-1.webp", "alt": "Cable handle at chest height with elbows bent, then pushed down with straight arms", "source": "https://wger.de/media/exercise-images/805/7a437824-e2cc-46e1-804a-674f0ea31d25.png", "width": 720, "height": 511},
  ]
 },
 lateral: {
  author: "Everkinetic",
  license: "CC BY-SA 3.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  frames:[
   {"src": "assets/exercises/lateral-1.webp", "alt": "Dumbbells at the sides with palms facing in", "source": "https://wger.de/media/exercise-images/148/lateral-dumbbell-raises-large-2.png", "width": 494, "height": 550},
   {"src": "assets/exercises/lateral-2.webp", "alt": "Arms raised out to the sides at shoulder height", "source": "https://wger.de/media/exercise-images/148/lateral-dumbbell-raises-large-1.png", "width": 494, "height": 550},
  ]
 },
 hammer: {
  author: "Everkinetic",
  license: "CC BY-SA 3.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  frames:[
   {"src": "assets/exercises/hammer-1.webp", "alt": "Dumbbells at the sides with palms facing in", "source": "https://wger.de/media/exercise-images/86/Bicep-hammer-curl-1.png", "width": 247, "height": 550},
   {"src": "assets/exercises/hammer-2.webp", "alt": "Dumbbells curled with palms still facing inward", "source": "https://wger.de/media/exercise-images/86/Bicep-hammer-curl-2.png", "width": 247, "height": 550},
  ]
 },
 overhead: {
  author: "Franpol",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  frames:[
   {"src": "assets/exercises/overhead-1.webp", "alt": "Facing away from a high cable with a rope held overhead and arms extended forward", "source": "https://wger.de/media/exercise-images/659/a60452f1-e2ea-43fe-baa6-c1a2208d060c.png", "width": 474, "height": 275},
  ]
 },
 cableCurl: {
  author: "Everkinetic",
  license: "CC BY-SA 3.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  frames:[
   {"src": "assets/exercises/cableCurl-1.webp", "alt": "Standing at a low cable with the bar at the thighs", "source": "https://wger.de/media/exercise-images/129/Standing-biceps-curl-1.png", "width": 219, "height": 550},
   {"src": "assets/exercises/cableCurl-2.webp", "alt": "Bar curled up to the chest with elbows by the sides", "source": "https://wger.de/media/exercise-images/129/Standing-biceps-curl-2.png", "width": 219, "height": 550},
  ]
 },
 crunch: {
  author: "Everkinetic",
  license: "CC BY-SA 3.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  frames:[
   {"src": "assets/exercises/crunch-1.webp", "alt": "Lying with calves on a bench and hands by the head", "source": "https://wger.de/media/exercise-images/91/Crunches-1.png", "width": 720, "height": 321},
   {"src": "assets/exercises/crunch-2.webp", "alt": "Shoulders curled up off the floor", "source": "https://wger.de/media/exercise-images/91/Crunches-2.png", "width": 720, "height": 321},
  ]
 },
 legRaise: {
  author: "Everkinetic",
  license: "CC BY-SA 3.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  frames:[
   {"src": "assets/exercises/legRaise-1.webp", "alt": "Lying flat with legs straight", "source": "https://wger.de/media/exercise-images/125/Leg-raises-2.png", "width": 652, "height": 550},
   {"src": "assets/exercises/legRaise-2.webp", "alt": "Legs raised toward vertical while lying on the back", "source": "https://wger.de/media/exercise-images/125/Leg-raises-1.png", "width": 652, "height": 550},
  ]
 },
 rearFly: {
  author: "cshep442",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  frames:[
   {"src": "assets/exercises/rearFly-1.webp", "alt": "Cable handle held across the chest", "source": "https://wger.de/media/exercise-images/822/74affc0d-03b6-4f33-b5f4-a822a2615f68.png", "width": 437, "height": 550},
   {"src": "assets/exercises/rearFly-2.webp", "alt": "Arm swept out to the side at shoulder height", "source": "https://wger.de/media/exercise-images/822/6a770e5d-cd62-4754-a18c-eebe2103d7c5.png", "width": 437, "height": 550},
  ]
 },
 pushUp: {
  author: "Everkinetic",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  frames:[
   {"src": "assets/exercises/pushUp-1.webp", "alt": "Push-up top position with straight arms and a straight body", "source": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/src/images-web/push-ups-1.png", "width": 720, "height": 401},
   {"src": "assets/exercises/pushUp-2.webp", "alt": "Chest lowered toward the hands with the body kept straight", "source": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/src/images-web/push-ups-2.png", "width": 720, "height": 401},
  ]
 },
 pullUp: {
  author: "Everkinetic",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  frames:[
   {"src": "assets/exercises/pullUp-1.webp", "alt": "Hanging from a bar with straight arms", "source": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/src/images-web/pull-ups-1.png", "width": 364, "height": 550},
   {"src": "assets/exercises/pullUp-2.webp", "alt": "Chin pulled above the bar with elbows bent", "source": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/src/images-web/pull-ups-2.png", "width": 364, "height": 550},
  ]
 },
};
