const foods = {
 besan:['Besan',387,22,64], moong:['Dry split moong dal',347,24,15], masoordal:['Dry split masoor dal',358,24,7], toor:['Dry toor dal',343,21.7,17], oats:['Rolled oats',379,13,6], ragi:['Ragi flour',336,7,11], atta:['Whole wheat atta',340,13,5],
 paneer:['Paneer',238,14.6,35], tofu:['Firm plain tofu',144,17,14], dahi:['Plain strained dahi',73,8,36], milk:['Plain low-fat milk',46,3.4,45],
 chana:['Cooked chickpeas, unsalted',164,8.9,7], rajma:['Cooked kidney beans, unsalted',127,8.7,1], lobia:['Cooked black-eyed peas, unsalted',116,7.7,4], masoor:['Cooked masoor dal, unsalted',116,9,2], mag:['Cooked whole moong (mag), unsalted',105,7,2], jaggery:['Jaggery',383,.4,30], eno:['Fruit salt (Eno)',0,0,17050], mixdal:['Cooked mixed dal (toor, moong, masoor, chana), unsalted',120,7.8,3], edamame:['Cooked shelled edamame, unsalted',121,12,6],
 rice:['Cooked brown rice, unsalted',123,2.7,4], quinoa:['Cooked quinoa, unsalted',120,4.4,7], onion:['Onion',40,1.1,4], tomato:['Tomato',18,.9,5], cucumber:['Cucumber',15,.7,2], spinach:['Spinach',23,2.9,79], pepper:['Bell pepper',31,1,4], carrot:['Carrot',41,.9,69], cabbage:['Cabbage',25,1.3,18], peas:['Green peas',81,5.4,5], mango:['Mango',60,.8,1], apple:['Apple',52,.3,1], banana:['Banana',89,1.1,1], berries:['Mixed berries',57,.7,1],
 almond:['Unsalted almonds',579,21,1], walnut:['Unsalted walnuts',654,15,2], cashew:['Unsalted cashews',553,18,12], dryedamame:['Unsalted roasted edamame',440,44,10], flax:['Ground flaxseed',534,18.3,30], whey:['Unflavoured whey protein isolate',370,85,200],
 peanut:['Unsalted roasted peanuts',587,24,6], pumpkin:['Unsalted pumpkin seeds',559,30,7], oil:['Neutral oil',884,0,0], lemon:['Lemon or lime juice',25,.4,1], ginger:['Fresh ginger',80,1.8,13], garlic:['Garlic',149,6.4,17], chilli:['Fresh green chilli',40,2,7], cumin:['Ground cumin',375,18,168], turmeric:['Ground turmeric',312,10,27], paprika:['Kashmiri chilli powder',282,14,68], coriander:['Ground coriander',298,12,35], garam:['Salt-free garam masala',350,12,50], mint:['Fresh mint',44,3.3,30], cilantro:['Fresh coriander leaves',23,2.1,46], tamarind:['Unsalted tamarind pulp',239,2.8,28], cinnamon:['Ground cinnamon',247,4,10], cardamom:['Ground cardamom',311,11,18], cocoa:['Unsweetened cocoa',228,20,21], sesame:['Unsalted sesame seeds',573,18,11], mustard:['Mustard seeds',508,26,13]
};
// Carbohydrate (including fibre, as Canadian labels count it) and fat in grams per 100 g, from USDA FoodData Central
// and the Canadian Nutrient File. Generic estimates: brands and home cooking vary.
const carbsAndFat={
 besan:[57.8,6.7], moong:[62.6,1.2], masoordal:[63.1,2.2], toor:[62.8,1.5], oats:[67.7,6.5], ragi:[72,1.5], atta:[72,2.5], paneer:[4,18.2], tofu:[2.8,8.7],
 dahi:[4.5,2.5], milk:[4.9,1.4], chana:[27.4,2.6], rajma:[22.8,.5], lobia:[20.8,.5], masoor:[20.1,.4], mag:[19.1,.4], jaggery:[95,.1], eno:[0,0],
 mixdal:[20.5,.6], edamame:[8.9,5.2], rice:[25.6,1], quinoa:[21.3,1.9], onion:[9.3,.1], tomato:[3.9,.2], cucumber:[3.6,.1], spinach:[3.6,.4], pepper:[6,.3],
 carrot:[9.6,.2], cabbage:[5.8,.1], peas:[14.5,.4], mango:[15,.4], apple:[13.8,.2], banana:[22.8,.3], berries:[13,.5], almond:[21.6,49.9], walnut:[13.7,65.2],
 cashew:[30.2,43.9], dryedamame:[30,17], flax:[28.9,42.2], whey:[4,1.5], peanut:[21.3,49.7], pumpkin:[10.7,49.1], oil:[0,100], lemon:[7.7,.2], ginger:[17.8,.8],
 garlic:[33.1,.5], chilli:[9.5,.2], cumin:[44.2,22.3], turmeric:[67.1,3.3], paprika:[54,13], coriander:[55,17.8], garam:[45,15], mint:[8.4,.7], cilantro:[3.7,.5],
 tamarind:[62.5,.6], cinnamon:[80.6,1.2], cardamom:[68.5,6.7], cocoa:[57.9,13.7], sesame:[23.5,49.7], mustard:[28.1,36.2]
};
// Micronutrients per 100 g for the watchlist, from USDA FoodData Central, CNF and IFCT 2017:
// [fibre g, iron mg, calcium mg, vitamin B12 µg]. Estimates; brands and recipes vary.
const micros={
 besan:[10.8,4.9,45,0], moong:[8.2,4.5,75,0], masoordal:[10.8,7.5,56,0], toor:[15,5.2,130,0], oats:[10.1,4.7,54,0], ragi:[11.2,3.9,344,0], atta:[10.7,3.6,34,0],
 paneer:[0,.2,480,.35], tofu:[2.3,2.7,350,0], dahi:[0,.1,110,.75], milk:[0,0,125,.5],
 chana:[7.6,2.9,49,0], rajma:[6.4,2.2,28,0], lobia:[6.5,2.5,24,0], masoor:[7.9,3.3,19,0], mag:[7.6,1.4,27,0], jaggery:[0,11,80,0], eno:[0,0,0,0], mixdal:[6,2.2,30,0],
 edamame:[5.2,2.3,63,0], rice:[1.8,.6,10,0], quinoa:[2.8,1.5,17,0], onion:[1.7,.2,23,0], tomato:[1.2,.3,10,0], cucumber:[.5,.3,16,0], spinach:[2.2,2.7,99,0],
 pepper:[2.1,.4,7,0], carrot:[2.8,.3,33,0], cabbage:[2.5,.5,40,0], peas:[5.7,1.5,25,0], mango:[1.6,.2,11,0], apple:[2.4,.1,6,0], banana:[2.6,.3,5,0], berries:[4,.6,20,0],
 almond:[12.5,3.7,269,0], walnut:[6.7,2.9,98,0], cashew:[3.3,6.7,37,0], dryedamame:[20,5.5,140,0], flax:[27.3,5.7,255,0], whey:[0,.5,400,.5], peanut:[8.4,2.3,61,0], pumpkin:[6,8.8,46,0], oil:[0,0,0,0],
 lemon:[.3,.1,6,0], ginger:[2,.6,16,0], garlic:[2.1,1.7,181,0], chilli:[1.5,1.2,18,0], cumin:[10.5,66,931,0], turmeric:[22.7,55,168,0], paprika:[34.8,17,330,0],
 coriander:[41.9,16.3,709,0], garam:[30,20,500,0], mint:[6.8,5,243,0], cilantro:[2.8,1.8,67,0], tamarind:[5.1,2.8,74,0], cinnamon:[53,8.3,1002,0],
 cardamom:[28,14,383,0], cocoa:[37,13.9,128,0], sesame:[11.8,14.6,975,0], mustard:[12.2,9.2,266,0]
};
// Generic values per 100 g: [name, kcal, protein g, sodium mg]. Packaged and homemade foods vary, so
// labelFoods can be replaced with the values on your own labels in Settings.
const defaultFoods=JSON.parse(JSON.stringify(foods));
const labelFoods=['dahi','paneer','tofu','milk','dryedamame'];
const recipes={};
const nutritionOf=items=>[1,2,3].map(index=>Math.round(items.reduce((sum,[key,g])=>sum+foods[key][index]*g/100,0)));
// [carbohydrate, fat, fibre] in whole grams, rounded per meal so a day always equals the sum of its meals.
const macrosOf=items=>[key=>carbsAndFat[key][0],key=>carbsAndFat[key][1],key=>micros[key][0]].map(per=>Math.round(items.reduce((sum,[key,g])=>sum+per(key)*g/100,0)));
function add(id, name, time, ingredients, steps, ready=false) {
 const items=ingredients.split(' ').map(item=>[item.replace(/[\d.]/g,''),Number(item.match(/[\d.]+/)[0])]);
 recipes[id]={id,name,time,items,baseItems:items,steps:steps.split('|'),nutrition:nutritionOf(items),ready};
}
// Lean-out portions trim the cooked grain and oil in lunches and dinners. Protein foods stay the same.
const leanTrim={quinoa:.65,rice:.65,oil:.7};
function applyPortions(lean) {
 for(const recipe of Object.values(recipes)){
  recipe.items=recipe.baseItems.map(([key,g])=>{
   if(!lean||recipe.ready||recipe.breakfast||!leanTrim[key])return [key,g];
   return [key,key==='oil'?Math.round(g*leanTrim[key]):Math.round(g*leanTrim[key]/5)*5];
  });
  recipe.nutrition=nutritionOf(recipe.items);
 }
}
function applyLabelValues(values={}) {
 for(const key of labelFoods){
  const custom=values[key]||{};
  foods[key]=defaultFoods[key].map((value,i)=>i&&Number.isFinite(custom[i])&&custom[i]>=0?custom[i]:value);
 }
 for(const recipe of Object.values(recipes))recipe.nutrition=nutritionOf(recipe.items);
}
add('chilla','Masala paneer besan chilla',25,'besan75 paneer55 tofu30 dahi160 onion40 spinach40 ginger5 chilli3 cumin2 oil6 lemon12','Press the tofu for 10 minutes, crumble it finely and stir-fry in 1 teaspoon of the measured oil for 3–4 minutes until dry. Set aside.|Whisk besan, chopped onion, spinach, ginger, chilli and cumin with about 140 ml water. Rest 5 minutes.|Heat a nonstick pan over medium heat. Use the oil across 2–3 thin pancakes. Cook each 2–3 minutes per side until the center is set.|Crumble paneer and the tofu over each chilla, fold and warm briefly. Stir lemon into dahi and serve on the side.');
add('mango','Mango cardamom overnight oats',10,'oats65 dahi220 milk100 mango120 pumpkin20 cardamom1','Whisk dahi, milk and cardamom. Stir in oats and cover.|Refrigerate at least 6 hours. Add a splash of milk if you prefer a looser texture.|Top with diced mango and pumpkin seeds just before eating.');
add('moong','Moong dosa with mint dahi',35,'moong85 dahi220 paneer60 ginger6 chilli3 cumin2 mint5 lemon12 oil5','Soak moong in plenty of water for 4 hours. Drain and blend with ginger, chilli, cumin and about 100 ml fresh water to a pourable batter.|Spread thinly in a hot nonstick pan. Divide oil between 2–3 dosas. Cook until crisp underneath, then flip and cook through.|Crumble paneer inside. Stir minced mint and lemon into dahi and serve.');
add('ragi','Apple cinnamon ragi bowl',15,'ragi65 milk250 dahi180 apple130 peanut25 cinnamon2','Whisk ragi flour into cold milk and 100 ml water in a saucepan.|Bring to a gentle simmer while stirring. Cook for 6–8 minutes until thick and fully cooked, adding water as needed.|Cool slightly. Fold in dahi and top with diced apple, crushed peanuts and cinnamon.');
add('oats','Ginger masala oats with paneer',20,'oats70 paneer75 tofu35 peas90 carrot60 onion40 cumin2 ginger6 chilli3 oil5 lemon15 dahi90','Press the tofu for 10 minutes, crumble it finely and stir-fry in 1 teaspoon of the measured oil for 3–4 minutes until dry. Set aside.|Sauté cumin, diced onion, ginger and chilli in oil for 3 minutes.|Add diced carrot and peas, then oats and 250 ml water. Simmer 6–8 minutes, stirring, until creamy and the vegetables are tender.|Fold through crumbled paneer and the tofu, warm for 2 minutes and finish with lemon. Serve with plain strained dahi on the side.');
add('paratha','Cumin paneer paratha with dahi',35,'atta90 paneer75 tofu40 dahi210 cumin2 chilli3 cilantro8 oil6 lemon10','Press the tofu for 10 minutes, crumble it finely and stir-fry in 1 teaspoon of the measured oil for 3–4 minutes until dry. Set aside.|Mix atta with about 55 ml water, knead until smooth and rest 10 minutes.|Mix crumbled paneer, the tofu, cumin, chopped chilli and cilantro. Divide dough and filling into two portions. Enclose each filling and roll gently.|Cook on a hot tawa using the oil, 2–3 minutes per side until evenly browned and cooked. Serve with lemon dahi.');
add('tikka','Tandoori paneer & chana bowl',30,'paneer75 tofu40 chana110 rice170 dahi205 pepper90 cucumber75 paprika3 cumin2 lemon20 oil6 cilantro8','Mix half the dahi with paprika, cumin and half the lemon. Coat cubed paneer, cubed pressed firm tofu and sliced pepper. Leave 10 minutes.|Brush with oil and roast at 220°C, or air-fry at 200°C, for 12–15 minutes, turning once, until browned. Warm the chickpeas and rice.|Slice cucumber. Divide the bowl into rice, chana, roasted paneer and tofu, and vegetables. Finish with remaining dahi, lemon and cilantro.');
add('rajma','Smoky rajma quinoa bowl',30,'rajma220 quinoa175 dahi150 onion65 tomato130 garlic8 paprika3 cumin2 oil10 lemon15','Sauté diced onion, garlic and cumin in oil until soft. Stir in paprika and diced tomatoes. Cook 8 minutes until thick.|Add cooked rajma and 120 ml water. Simmer 12 minutes and mash a few beans to thicken.|Serve over warmed quinoa and top with dahi and lemon.');
add('crispy','Air-fried achari tofu bowl',30,'tofu210 rice170 dahi120 carrot70 cucumber70 mustard2 cumin2 turmeric2 paprika2 oil10 lemon18','Pat tofu dry and cut into bite-size cubes. Toss with oil, ground mustard seeds, cumin, turmeric and paprika.|Air-fry at 195°C for 14–18 minutes in a single layer. Shake halfway and cook until the edges are crisp.|Serve over hot rice with grated carrot and cucumber. Whisk dahi and lemon for the dressing.');
add('palak','Garlic palak paneer & quinoa',30,'paneer80 tofu40 quinoa180 spinach180 tomato95 onion50 garlic9 ginger6 cumin2 garam2 oil6 lemon12 dahi90','Press the tofu for 10 minutes, cut it into small cubes and stir-fry in 1 teaspoon of the measured oil until golden. Set aside.|Blanch spinach in boiling water for 1 minute, drain and blend with a splash of water.|Sauté onion, garlic, ginger and cumin in oil. Add diced tomato and cook until soft.|Add spinach purée, cubed paneer, the tofu and garam masala. Simmer gently 5 minutes and serve over quinoa with lemon and plain strained dahi on the side.');
add('lobia','Tamarind lobia and edamame chaat',20,'lobia205 edamame140 dahi120 cucumber75 tomato90 onion35 tamarind13 cumin2 chilli3 cilantro8 peanut20','Soften tamarind in 30 ml warm water, mash and strain out any fibers or seeds.|Mix cooked lobia and edamame with diced cucumber, tomato, onion, chopped chilli and cilantro.|Dress with tamarind and cumin, then spoon over dahi and top with peanuts.');
add('pepper','Pepper tofu stir-fry with rice',25,'tofu220 rice195 pepper120 cabbage100 garlic9 ginger8 chilli3 sesame12 oil10 lemon18','Pat tofu dry and cube it. Heat half the oil in a wide skillet. Stir-fry tofu in a single layer until golden on multiple sides, about 8–10 minutes. Transfer to a plate.|Add remaining oil, ginger, garlic and chilli. Toss sliced peppers and cabbage for 3–4 minutes over medium-high heat.|Return tofu and stir-fry 2 minutes. Finish with sesame and lemon, and serve over hot rice.');
add('masoor','Tomato masoor with paneer and rice',30,'masoor230 paneer65 tofu30 rice165 tomato145 onion55 garlic7 cumin2 coriander3 turmeric2 oil7 lemon16 dahi70','Press the tofu for 10 minutes, cut it into small cubes and stir-fry in 1 teaspoon of the measured oil until golden. Set aside.|Heat oil and cumin. Sauté chopped onion and garlic until soft, then add tomato, coriander and turmeric. Cook 8 minutes.|Add cooked masoor and 120 ml water, then simmer 10 minutes. Fold in cubed paneer and the tofu and warm gently.|Finish with lemon and serve over hot rice with plain strained dahi on the side.');
add('mixeddal','Tomato mixed dal with paneer and rice',30,'mixdal230 paneer65 tofu30 rice160 tomato145 onion55 garlic7 cumin2 coriander3 turmeric2 oil7 lemon16 dahi80','Press the tofu for 10 minutes, cut it into small cubes and stir-fry in 1 teaspoon of the measured oil until golden. Set aside.|Heat oil and cumin. Sauté chopped onion and garlic until soft, then add tomato, coriander and turmeric. Cook 8 minutes.|Add cooked mixed dal and 120 ml water, then simmer 10 minutes. Fold in cubed paneer and the tofu and warm gently.|Finish with lemon and serve over hot rice with plain strained dahi on the side.');
add('peas','Matar paneer with tawa roti',35,'paneer100 tofu50 peas130 atta75 tomato135 onion55 garlic6 ginger6 cumin2 garam2 oil7 lemon12 dahi130','Press the tofu for 10 minutes, cut it into small cubes and stir-fry in 1 teaspoon of the measured oil until golden. Set aside.|Knead atta with about 45 ml water. Rest while the curry cooks.|Sauté cumin, onion, garlic and ginger in oil. Add chopped tomato and cook down. Add peas and 100 ml water, simmer until tender, then add paneer, the tofu and garam masala for 4 minutes.|Roll dough into two thin rotis and cook on a hot tawa, turning until both sides are spotted and fully cooked. Serve with the curry, lemon and plain strained dahi on the side.');
add('tawa','Lemon-chilli tofu & edamame stir-fry',25,'tofu180 edamame110 quinoa170 cabbage100 carrot70 ginger8 chilli4 sesame10 oil10 lemon22','Dry tofu well, cube it, and stir-fry in half the oil in a wide pan until golden, turning as needed for 8–10 minutes.|Set aside tofu. Stir-fry sliced cabbage, carrot, ginger and chilli in remaining oil for 4 minutes.|Return tofu, add cooked edamame and stir-fry 2 minutes. Finish with sesame and lemon. Serve over quinoa.');
add('chole','Amritsari-style chole with mint dahi',30,'chana230 atta80 dahi160 onion55 tomato135 ginger8 cumin2 coriander3 garam2 oil9 mint5 lemon15','Knead atta with about 50 ml water and rest 10 minutes.|Sauté cumin, ginger and chopped onion in oil. Add tomato and ground spices. Cook 8 minutes, then add cooked chickpeas and 125 ml water. Simmer 12 minutes.|Roll two rotis and cook on a hot tawa until browned and cooked through. Serve with the chole, minced mint and lemon dahi.');
add('kadhi','Ginger kadhi with moong quinoa',35,'dahi220 besan55 moong65 quinoa125 ginger7 turmeric2 mustard2 cumin2 chilli3 oil10 cilantro8','Rinse moong and simmer in fresh water for 20–25 minutes until tender, then drain.|Whisk dahi, besan, turmeric and 230 ml water. Heat oil, mustard, cumin, ginger and chilli. Pour in dahi mixture and stir constantly until it simmers.|Simmer gently for 12–15 minutes until the besan tastes cooked. Serve over quinoa and moong with cilantro.');
add('kadai','Kadai paneer & masoor roti plate',35,'paneer90 tofu45 masoor135 atta70 pepper100 tomato125 onion55 coriander3 cumin2 paprika3 oil7 lemon14 dahi110','Press the tofu for 10 minutes, cut it into small cubes and stir-fry in 1 teaspoon of the measured oil until golden. Set aside.|Knead atta with about 45 ml water and rest. Heat oil and sauté onion, pepper, cumin and coriander for 4 minutes.|Add chopped tomato and paprika, cook 8 minutes, then stir in paneer, the tofu, cooked masoor and a splash of water. Simmer 5 minutes.|Roll and cook two rotis on a hot tawa until cooked through. Serve with the paneer masoor, lemon and plain strained dahi on the side.');
add('lassi','Mango cardamom dahi lassi',5,'dahi230 milk90 mango130 cardamom1 pumpkin15','Blend chilled dahi, milk, diced mango and cardamom. Thin with cold water as needed.|Pour into a glass and have the pumpkin seeds on the side.');
add('chaat','Dahi chana cucumber chaat',10,'dahi210 chana115 cucumber85 tomato75 cumin2 chilli2 cilantro6 lemon14','Dice cucumber and tomato. Toss with drained cooked chickpeas, minced chilli, cumin, cilantro and lemon.|Spoon chilled dahi into a bowl and pile the chaat on top.');
add('cocoa','Cocoa banana dahi crunch',5,'dahi225 banana115 cocoa8 peanut25 cinnamon1','Whisk cocoa and cinnamon with a spoonful of dahi until smooth, then mix into the remaining dahi.|Top with sliced banana and chopped peanuts. Serve chilled.');
add('chaased','Mint chaas & edamame',10,'dahi200 edamame120 mint6 cumin2 lemon12 chilli2','Blend dahi with cold water, mint, half the cumin and half the lemon until pourable.|Toss cooked edamame with remaining cumin, lemon and finely chopped chilli. Serve alongside the chilled chaas.');
add('nutsdahi','Almond, walnut & cashew dahi',5,'dahi270 milk250 almond7 walnut7 cashew7 banana110 cinnamon1','Portion plain strained dahi or store-bought plain Greek yogurt into a bowl. Slice the banana over it and add cinnamon.|Roughly chop the 21 g total of unsalted nuts and scatter over the dahi. Have the chilled milk alongside. For a work lunch bag, pack the nuts separately and keep the dairy cold.',true);
add('edamamedahi','Roasted edamame & mint dahi',5,'dahi280 dryedamame28 cucumber100 mint5 lemon16 cumin2 chilli2 apple150','Stir diced cucumber, chopped mint, lemon juice, cumin and minced chilli into chilled dahi.|Scatter 28 g of ready-to-eat roasted edamame over the bowl just before eating. Have the apple alongside. Check the protein and sodium on your edamame label.',true);
add('chanadahi','Lemon chana dahi chaat',8,'dahi275 chana150 cucumber85 tomato100 lemon16 cumin2 chilli2 cilantro6 apple125','Drain and rinse canned no-salt-added chickpeas. Toss with chopped cucumber, tomato, chilli, cumin, cilantro and lemon juice.|Spoon the mixture over chilled dahi. Have the apple alongside, or pack it whole for work.',true);
add('lemonquinoa','Lemon masoor, paneer & quinoa',20,'masoor190 paneer65 quinoa145 tomato130 onion50 garlic6 cumin2 chilli3 turmeric2 oil10 lemon18 dahi60','Start with cooked masoor and batch-cooked quinoa. Heat oil in a skillet and cook cumin, diced onion, garlic and chilli for 3 minutes.|Stir in chopped tomato and turmeric and cook for 5 minutes. Add cooked masoor and a splash of water. Simmer until hot, then fold in cubed paneer for 3 minutes.|Serve over hot quinoa and finish with lemon. Have plain strained dahi on the side.');
add('crispquinoa','Air-fried achari tofu & quinoa',25,'tofu125 chana70 quinoa160 dahi55 pepper100 cucumber90 paprika2 cumin2 mustard2 oil12 lemon18','Pat firm tofu dry and cut it into cubes. Toss with oil, paprika, cumin and ground mustard seeds. Air-fry at 195°C for 14–18 minutes in one layer, shaking halfway.|Warm the cooked quinoa and drained chana. Slice bell pepper and cucumber. Stir the lemon juice into dahi.|Add the crisp tofu to the quinoa and chana. Serve with the vegetables and lemon dahi.');
add('mintquinoa','Tamarind chole quinoa bowl',20,'chana185 quinoa190 dahi145 tomato100 onion45 ginger8 cumin2 coriander2 oil14 mint6 lemon18 tamarind8','Soften tamarind in a splash of warm water, mash and strain. Heat oil and sauté chopped onion, ginger and cumin for 3 minutes.|Add diced tomato and coriander. Cook until the tomato softens, then add drained cooked chana, tamarind and a splash of water. Simmer for 8 minutes.|Serve over warm quinoa. Stir chopped mint and lemon into the dahi and spoon it over the bowl.');
add('gingerquinoa','Chilli tofu & quinoa stir-fry',20,'tofu140 quinoa180 peas75 carrot90 cabbage95 garlic8 ginger8 chilli3 sesame9 oil12 lemon20','Dry and cube the tofu. Stir-fry it in half the oil over medium-high heat for about 8 minutes, turning until golden, then transfer to a plate.|Add remaining oil, sliced cabbage and carrot, peas, ginger, garlic and chilli. Stir-fry for 4–5 minutes until tender-crisp and the peas are hot.|Return the tofu and toss to heat through. Finish with sesame and lemon. Spoon over hot cooked quinoa.');
// Cooked breakfast swaps: dal chillas with paneer and a side of dahi. Dal is weighed dry. They are not on the menus;
// choose one from Swap breakfast. Lean-out portions and auto trim leave breakfasts as they are.
const chillaSteps=(dal,soak,extra)=>['Rinse 70 g '+dal+' and soak it in plenty of water for '+soak+'.',
 'Drain. Blend with ginger, chilli, cumin and about 80 ml fresh water to a thick, pourable batter.'+extra,
 'Stir in finely chopped onion, spinach and cilantro. Crumble the paneer.',
 'Heat a nonstick pan over medium heat and brush it with a little of the measured oil. Spread a third of the batter thin and scatter a third of the paneer on top.',
 'Cook for 2–3 minutes until the edges lift, flip and cook for 1–2 minutes more. Repeat to make three chillas.',
 'Serve with the strained dahi. Cover leftover batter, refrigerate it and use it the next day.'].join('|');
add('moongchilla','Moong dal paneer chilla',25,'moong70 paneer60 dahi200 onion40 spinach40 ginger5 chilli3 cumin2 cilantro5 oil4',chillaSteps('split moong dal','3–4 hours',''));
add('masoorchilla','Masoor dal paneer chilla',25,'masoordal70 paneer60 dahi200 onion40 spinach40 ginger5 chilli3 cumin2 cilantro5 oil4',chillaSteps('split masoor dal','about 2 hours',''));
add('toorchilla','Toor dal paneer chilla',25,'toor70 paneer60 dahi200 onion40 spinach40 ginger5 chilli3 cumin2 cilantro5 oil4',chillaSteps('toor dal','4–6 hours',' Toor batter is thicker, so add a splash more water. For thinner, crisper chillas, use half moong dal.'));
recipes.moongchilla.breakfast=recipes.masoorchilla.breakfast=recipes.toorchilla.breakfast=true;
// Gujarati recipes: three batch-friendly breakfasts and six lunches and dinners. Protein comes from dal, besan,
// paneer and dahi, and the fruit salt in dhokla and handvo carries sodium, so those batters take no added salt.
add('khaman','Quick microwave khaman with mint dahi',15,'besan60 dahi180 eno4 lemon10 jaggery3 ginger5 chilli3 turmeric1 oil3 mustard2 cilantro5 dryedamame20 mint4 cucumber80 tomato60','Whisk besan with 60 g of the dahi, about 60 ml water, grated ginger, half the chilli, turmeric, lemon and jaggery into a smooth, thick batter. Add no salt or chaat masala: the fruit salt adds about 680 mg sodium.|Stir the fruit salt into the batter until it foams and pour it into a greased microwave-safe bowl. Microwave on high for 4–5 minutes, until a knife comes out clean. Rest 2 minutes.|Heat the oil, add mustard seeds until they pop, add the rest of the chilli, slit, and 3 tbsp water, and pour it over. Cut into squares and top with coriander.|Serve with the rest of the dahi whisked with chopped mint, diced cucumber and tomato kachumber, and the roasted edamame on the side.');
add('bhurji','Spicy paneer bhurji with tawa roti',15,'paneer65 tofu35 onion50 tomato90 pepper50 peas40 spinach40 atta40 dahi200 oil4 cumin1 turmeric1 paprika2 garlic4 ginger4 chilli3 cilantro5','Press the tofu for 10 minutes, crumble it finely and stir-fry in 1 teaspoon of the measured oil for 3–4 minutes until dry. Set aside.|Knead the atta with about 25 ml water and rest it while you cook.|Heat the oil, add cumin, then chopped onion, garlic, ginger and chilli. Cook 2 minutes. Add tomato, pepper, peas, spinach, turmeric and chilli powder and cook 3 minutes.|Crumble in the paneer and the tofu and stir 2 minutes. Finish with coriander.|Roll and cook one roti on a hot tawa with no ghee. Serve with the dahi.');
add('khichdikadhi','Moong khichdi, kadhi & jeera paneer',30,'moong50 rice80 peas40 carrot40 dahi260 besan12 jaggery4 paneer60 ginger5 chilli3 cumin2 mustard2 turmeric1 oil4 cilantro5','Rinse the moong dal and pressure-cook it with 300 ml water, turmeric, peas and diced carrot for 2 whistles. Stir in the cooked rice with a splash of water.|While it cooks, whisk dahi, besan and 250 ml water until smooth. Bring it to a simmer with ginger, chilli and jaggery, stirring all the time, and cook 10 minutes.|Heat the oil and add mustard and cumin, plus curry leaves and a pinch of hing if you have them. Pour half over the kadhi and toss the cubed paneer in the rest for 2 minutes.|Serve the khichdi with kadhi poured over, the jeera paneer on the side and coriander on top.');
add('magpaneer','Spicy mag & paneer with rice',25,'mag200 paneer55 tofu25 rice95 tomato100 onion40 garlic5 ginger5 chilli2 dahi180 oil4 mustard2 cumin2 turmeric1 paprika2 coriander2 lemon10 cilantro5','Press the tofu for 10 minutes, cut it into small cubes and stir-fry in 1 teaspoon of the measured oil until golden. Set aside.|Pressure-cook soaked whole moong for 2 whistles, or simmer it 15 minutes, until just tender. About 60 g of dry whole moong gives 200 g cooked.|Heat the oil, add mustard and cumin, then chopped onion, garlic, ginger and chilli. Cook 3 minutes. Add tomato, turmeric, chilli powder and coriander and cook 4 minutes.|Add the moong, cubed paneer, the tofu and 100 ml water and simmer 5 minutes. Finish with lemon and coriander.|Serve with the cooked rice and the dahi.');
add('dalpaneer','Gujarati tuvar dal, rice & chilli paneer',30,'toor60 rice100 paneer65 tofu35 tomato80 pepper60 peanut6 jaggery4 lemon10 oil4 mustard2 cumin2 turmeric2 paprika3 ginger5 chilli3 cilantro5 dahi80','Press the tofu for 10 minutes, cut it into small cubes and stir-fry in 1 teaspoon of the measured oil until golden. Set aside.|Pressure-cook the toor dal with turmeric and 400 ml water for 3 whistles. Whisk it and simmer with chopped tomato, ginger, half the chilli, peanuts, jaggery and 200 ml water for 8 minutes, then add lemon.|Heat a third of the oil, add mustard and cumin and pour it over the dal.|Heat the rest of the oil on a tawa. Add cubed paneer, the tofu, sliced pepper, the rest of the chilli and the chilli powder and toss on high heat for 4 minutes.|Serve the dal over the rice with the chilli paneer and plain strained dahi on the side.');
add('tametapaneer','Spicy tameta paneer shaak with roti',20,'paneer75 tofu35 tomato200 onion40 garlic5 ginger5 chilli3 atta60 dahi210 oil4 mustard2 cumin2 turmeric1 paprika3 coriander2 jaggery3 cilantro5','Press the tofu for 10 minutes, cut it into small cubes and stir-fry in 1 teaspoon of the measured oil until golden. Set aside.|Knead the atta with about 40 ml water and rest it while you cook.|Heat the oil, add mustard and cumin, then chopped onion, garlic, ginger and chilli. Cook 3 minutes.|Add chopped tomato, turmeric, chilli powder, coriander and jaggery. Cook 6 minutes until saucy, then add cubed paneer and the tofu and simmer 3 minutes. Finish with coriander.|Roll and cook two rotis on a hot tawa with no ghee. Serve with the dahi.');
recipes.khaman.breakfast=recipes.bhurji.breakfast=true;
// Optional add-ons sit alongside the three meals and are not breakfast swaps: measured top-ups for holding weight,
// and a protein bowl that lifts protein while leaning out.
add('nutstopup','Nuts & banana top-up',2,'almond8 walnut8 cashew8 banana110','Weigh 24 g of unsalted almonds, walnuts and cashews into a small dry container.|Eat them with the banana alongside breakfast, at work or after training. A 150 g apple works instead of the banana.',true);
add('milktopup','Milk & measured nuts top-up',2,'milk250 almond8 walnut8 cashew8','Pour a 250 ml glass of chilled plain milk.|Have it with 24 g of unsalted almonds, walnuts and cashews. Keep the milk cold until you drink it.',true);
add('dahibowl','Jeera dahi protein bowl',3,'dahi200 dryedamame15 flax8 cucumber80 berries60 cumin1 mint3 lemon8 chilli2','Spoon strained dahi or 0% plain Greek yogurt into a bowl. Stir in ground flaxseed, lemon juice, chopped mint, green chilli and roasted cumin.|Top with diced cucumber and roasted edamame, and have the berries alongside. Have it as an afternoon snack or after training.',true);
add('wheyshake','Whey protein shake',1,'whey30','Add 1 level scoop (30 g) of unflavoured whey protein isolate to a shaker with 300 ml of cold water.|Shake for 20 seconds and drink it after training or as an afternoon snack. Check your tub: most scoops are 25–35 g, so weigh it once.',true);
recipes.nutstopup.addon=recipes.milktopup.addon=recipes.dahibowl.addon=recipes.wheyshake.addon=true;
// Uncooked weights for foods listed cooked. Each entry is [dry kcal per 100 g, name, optional USDA yield ratio],
// so dry grams = cooked grams ÷ yield (or cooked kcal ÷ dry kcal). Frozen edamame and peas are weighed as they are.
const dryFoods={chana:[378,'dried chickpeas',2.6],rajma:[333,'dried rajma'],lobia:[336,'dried lobia'],masoor:[358,'dry masoor dal',2.4],mixdal:[350,'dry mixed dal'],mag:[347,'dry whole moong'],rice:[367,'dry brown rice'],quinoa:[368,'dry quinoa']};
const dryGrams=(key,g)=>{
 if(!Object.hasOwn(dryFoods,key))return null;
 const [dryKcal,,yieldRatio]=dryFoods[key];
 const raw=yieldRatio?g/yieldRatio:g*foods[key][1]/dryKcal;
 return Math.max(5,Math.round(raw/5)*5);
};
// Extras: foods and drinks eaten outside the plan, one serving each: [name, serving, kcal, protein g, carbs g, fat g, fibre g].
// Log them on Today or on a calendar date. New foods are added here as they come up.
const extraFoods={
 chai:['Chai with milk and sugar','1 cup, 150 ml',85,2.5,12,3,0],
 banana:['Banana','1 medium, about 120 g',105,1.3,27,.4,3.1],
 coffee:['Coffee with a splash of milk','1 mug, no sugar',20,1,1.6,1,0],
 proteinmilk:['High-protein milk shake','1 bottle, 473 ml',230,38]
};
// Foods to avoid, chosen in Settings: each group lists the ingredients that contain it. Meals with one are flagged.
const avoidGroups={
 dairy:['Milk and dairy',['paneer','dahi','milk','whey']],
 soy:['Soy',['tofu','edamame','dryedamame']],
 gluten:['Wheat and gluten',['atta','oats']],
 nuts:['Tree nuts',['almond','walnut','cashew']],
 peanut:['Peanuts',['peanut']],
 sesame:['Sesame',['sesame']],
 mustard:['Mustard',['mustard']]
};
const addOnPlans={none:[],nuts:['nutstopup'],milk:['milktopup'],both:['nutstopup','milktopup'],bowl:['dahibowl'],bowlnuts:['dahibowl','nutstopup'],shake:['wheyshake'],bowlshake:['dahibowl','wheyshake']};
// Mains offered only as swaps, not on a set menu.
const swapOnlyMains=['mixeddal'];
// Menus from 2026-12-14: two Gujarati weeks, and a Gujarati day in each of the other two. Each menu has three
// batch-cooked sets: Mon, Tue and Sun; Wed and Thu; Fri and Sat. Dates before then keep earlierMenus below.
const menuChange='2026-12-14';
const menus=[
 {name:'Gujarati-style quick week',note:'Microwave khaman, khichdi-kadhi, tameta paneer, lobia chaat and tuvar dal.',
  sets:[['khaman','khichdikadhi','tametapaneer'],['bhurji','dalpaneer','lobia'],['chanadahi','magpaneer','palak']]},
 {name:'Spicy paneer week',note:'Moong chilla, tandoori paneer, chilli tofu and palak paneer.',
  sets:[['moongchilla','lemonquinoa','tikka'],['chanadahi','tametapaneer','gingerquinoa'],['edamamedahi','khichdikadhi','palak']]},
 {name:'Dal, shaak & paneer',note:'Masoor chilla, spicy mag, tuvar dal, smoky rajma and tameta paneer.',
  sets:[['masoorchilla','magpaneer','dalpaneer'],['edamamedahi','khichdikadhi','tametapaneer'],['bhurji','rajma','tikka']]},
 {name:'Tawa & tandoor',note:'Tandoori paneer, chilli tofu, achari tofu, spicy mag and tuvar dal.',
  sets:[['chanadahi','tikka','dalpaneer'],['edamamedahi','gingerquinoa','palak'],['khaman','magpaneer','crispy']]}
];
const earlierMenus=[
 {name:'North Indian classics',note:'Lemon masoor, mint dahi and smoky rajma.',
  sets:[['nutsdahi','lemonquinoa','crispquinoa'],['chanadahi','rajma','mintquinoa'],['edamamedahi','mintquinoa','palak']],
  previousSets:[['chilla','tikka','lassi','masoor'],['mango','rajma','chaat','peas'],['chilla','rajma','cocoa','chole']]},
 {name:'Tangy tawa week',note:'Crisp achari tofu, tamarind chole and ginger stir-fry.',
  sets:[['edamamedahi','crispquinoa','mintquinoa'],['nutsdahi','lemonquinoa','gingerquinoa'],['chanadahi','rajma','pepper']],
  previousSets:[['moong','crispy','chaased','kadhi'],['ragi','lobia','cocoa','tawa'],['moong','lobia','lassi','kadai']]},
 {name:'Street food, meal prepped',note:'Chilli tofu, roasted edamame and lemon chana chaat.',
  sets:[['nutsdahi','mintquinoa','pepper'],['edamamedahi','rajma','crispquinoa'],['chanadahi','lemonquinoa','gingerquinoa']],
  previousSets:[['oats','pepper','chaat','palak'],['mango','tikka','chaased','chole'],['oats','palak','lassi','masoor']]},
 {name:'Punjabi kitchen',note:'Smoky rajma, garlic palak paneer and tamarind chole.',
  sets:[['chanadahi','rajma','gingerquinoa'],['edamamedahi','mintquinoa','palak'],['nutsdahi','lemonquinoa','crispquinoa']],
  previousSets:[['paratha','rajma','chaat','kadhi'],['ragi','palak','cocoa','kadai'],['chilla','crispy','chaased','peas']]}
];
// Cohesive overhead editorial meal photos (800 x 800 WebP) and 192 x 192 square thumbnails for all 43 recipes.
const mealPhotos={
 bhurji:{alt:'Spicy paneer bhurji with tawa roti and dahi',width:800,height:800},
 chaased:{alt:'Chilled mint chaas alongside spiced edamame',width:800,height:800},
 chaat:{alt:'Dahi chana cucumber chaat with tomato and cilantro',width:800,height:800},
 chanadahi:{alt:'Lemon chana dahi chaat with cucumber and apple',width:800,height:800},
 chilla:{alt:'Masala paneer besan chilla with lemon dahi',width:800,height:800},
 chole:{alt:'Amritsari-style chole with tawa roti and mint dahi',width:800,height:800},
 cocoa:{alt:'Cocoa banana dahi bowl topped with peanuts',width:800,height:800},
 crispquinoa:{alt:'Air-fried achari tofu with quinoa, chana and vegetables',width:800,height:800},
 crispy:{file:'acharitofu',alt:'Air-fried achari tofu cubes with bell peppers, red onion and lime in a dark bowl',width:800,height:800},
 dahibowl:{alt:'Jeera dahi protein bowl with cucumber and roasted edamame',width:800,height:800},
 wheyshake:{alt:'Glass of whey protein shake on a wooden table',width:800,height:800},
 dalpaneer:{alt:'Gujarati tuvar dal over brown rice with chilli paneer',width:800,height:800},
 edamamedahi:{alt:'Roasted edamame and mint dahi bowl with cucumber',width:800,height:800},
 gingerquinoa:{alt:'Chilli tofu and vegetable stir-fry over quinoa',width:800,height:800},
 kadai:{alt:'Kadai paneer and masoor dal with tawa roti',width:800,height:800},
 kadhi:{alt:'Ginger kadhi over moong dal and quinoa with cilantro',width:800,height:800},
 khaman:{alt:'Quick microwave khaman squares with mint dahi and roasted edamame',width:800,height:800},
 khichdikadhi:{alt:'Moong khichdi with kadhi and jeera paneer',width:800,height:800},
 lassi:{alt:'Mango cardamom dahi lassi with pumpkin seeds',width:800,height:800},
 lemonquinoa:{alt:'Lemon masoor dal with paneer cubes over quinoa',width:800,height:800},
 lobia:{alt:'Tamarind lobia and edamame chaat over dahi with peanuts',width:800,height:800},
 magpaneer:{alt:'Spicy whole moong mag and paneer with brown rice',width:800,height:800},
 mango:{alt:'Mango cardamom overnight oats with pumpkin seeds',width:800,height:800},
 masoor:{alt:'Tomato masoor dal with paneer cubes and brown rice',width:800,height:800},
 masoorchilla:{alt:'Masoor dal paneer chillas with strained dahi',width:800,height:800},
 milktopup:{file:'milknuts',alt:'Glass of chilled plain milk beside a bowl of almonds, walnuts and cashews',width:800,height:800},
 mintquinoa:{alt:'Tamarind chole quinoa bowl topped with mint dahi',width:800,height:800},
 mixeddal:{alt:'Tomato mixed dal with paneer cubes and brown rice',width:800,height:800},
 moong:{alt:'Moong dosa folded with paneer and mint dahi',width:800,height:800},
 moongchilla:{alt:'Moong dal paneer chillas with strained dahi',width:800,height:800},
 nutsdahi:{alt:'Strained dahi with sliced banana, chopped nuts and milk',width:800,height:800},
 nutstopup:{alt:'Measured almonds, walnuts and cashews with banana',width:800,height:800},
 oats:{alt:'Ginger masala oats with green peas, carrots and paneer',width:800,height:800},
 palak:{alt:'Garlic palak paneer over quinoa with lemon',width:800,height:800},
 paratha:{alt:'Cumin paneer paratha with lemon dahi',width:800,height:800},
 peas:{alt:'Matar paneer curry with tawa roti and lemon',width:800,height:800},
 pepper:{alt:'Pepper tofu and cabbage stir-fry over brown rice',width:800,height:800},
 ragi:{alt:'Apple cinnamon ragi porridge topped with peanuts',width:800,height:800},
 rajma:{alt:'Smoky rajma over quinoa topped with dahi',width:800,height:800},
 tametapaneer:{alt:'Spicy tameta paneer shaak with tawa roti and dahi',width:800,height:800},
 tawa:{alt:'Lemon-chilli tofu and edamame stir-fry over quinoa',width:800,height:800},
 tikka:{alt:'Tandoori paneer and chana bowl over rice with vegetables',width:800,height:800},
 toorchilla:{alt:'Toor dal paneer chillas with strained dahi',width:800,height:800}
};
