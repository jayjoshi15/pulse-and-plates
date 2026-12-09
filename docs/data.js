const foods = {
 besan:['Besan',387,22,64], moong:['Dry split moong dal',347,24,15], masoordal:['Dry split masoor dal',358,24,7], toor:['Dry toor dal',343,21.7,17], oats:['Rolled oats',379,13,6], ragi:['Ragi flour',336,7,11], atta:['Whole wheat atta',340,13,5],
 paneer:['Reduced-fat unsalted paneer',180,23,60], tofu:['Firm plain tofu',144,17,14], dahi:['Plain strained dahi',73,8,36], milk:['Plain low-fat milk',46,3.4,45],
 chana:['Cooked chickpeas, unsalted',164,8.9,7], rajma:['Cooked kidney beans, unsalted',127,8.7,1], lobia:['Cooked black-eyed peas, unsalted',116,7.7,4], masoor:['Cooked masoor dal, unsalted',116,9,2], edamame:['Cooked shelled edamame, unsalted',121,12,6],
 rice:['Cooked brown rice, unsalted',123,2.7,4], quinoa:['Cooked quinoa, unsalted',120,4.4,7], onion:['Onion',40,1.1,4], tomato:['Tomato',18,.9,5], cucumber:['Cucumber',15,.7,2], spinach:['Spinach',23,2.9,79], pepper:['Bell pepper',31,1,4], carrot:['Carrot',41,.9,69], cabbage:['Cabbage',25,1.3,18], peas:['Green peas',81,5.4,5], mango:['Mango',60,.8,1], apple:['Apple',52,.3,1], banana:['Banana',89,1.1,1],
 almond:['Unsalted almonds',579,21,1], walnut:['Unsalted walnuts',654,15,2], cashew:['Unsalted cashews',553,18,12], dryedamame:['Unsalted roasted edamame',440,44,10],
 peanut:['Unsalted roasted peanuts',587,24,6], pumpkin:['Unsalted pumpkin seeds',559,30,7], oil:['Neutral oil',884,0,0], lemon:['Lemon or lime juice',25,.4,1], ginger:['Fresh ginger',80,1.8,13], garlic:['Garlic',149,6.4,17], chilli:['Fresh green chilli',40,2,7], cumin:['Ground cumin',375,18,168], turmeric:['Ground turmeric',312,10,27], paprika:['Kashmiri chilli powder',282,14,68], coriander:['Ground coriander',298,12,35], garam:['Salt-free garam masala',350,12,50], mint:['Fresh mint',44,3.3,30], cilantro:['Fresh coriander leaves',23,2.1,46], tamarind:['Unsalted tamarind pulp',239,2.8,28], cinnamon:['Ground cinnamon',247,4,10], cardamom:['Ground cardamom',311,11,18], cocoa:['Unsweetened cocoa',228,20,21], sesame:['Unsalted sesame seeds',573,18,11], mustard:['Mustard seeds',508,26,13]
};
// Generic values per 100 g: [name, kcal, protein g, sodium mg]. Packaged and homemade foods vary, so
// labelFoods can be replaced with the values on your own labels in Settings.
const defaultFoods=JSON.parse(JSON.stringify(foods));
const labelFoods=['dahi','paneer','tofu','milk','dryedamame'];
const recipes={};
const nutritionOf=items=>[1,2,3].map(index=>Math.round(items.reduce((sum,[key,g])=>sum+foods[key][index]*g/100,0)));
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
add('chilla','Masala paneer besan chilla',25,'besan75 paneer85 dahi100 onion40 spinach40 ginger5 chilli3 cumin2 oil8 lemon12','Whisk besan, chopped onion, spinach, ginger, chilli and cumin with about 140 ml water. Rest 5 minutes.|Heat a nonstick pan over medium heat. Use the oil across 2–3 thin pancakes. Cook each 2–3 minutes per side until the center is set.|Crumble paneer over each chilla, fold and warm briefly. Stir lemon into dahi and serve on the side.');
add('mango','Mango cardamom overnight oats',10,'oats65 dahi220 milk100 mango120 pumpkin20 cardamom1','Whisk dahi, milk and cardamom. Stir in oats and cover.|Refrigerate at least 6 hours. Add a splash of milk if you prefer a looser texture.|Top with diced mango and pumpkin seeds just before eating.');
add('moong','Moong dosa with mint dahi',35,'moong85 dahi170 paneer60 ginger6 chilli3 cumin2 mint5 lemon12 oil8','Soak moong in plenty of water for 4 hours. Drain and blend with ginger, chilli, cumin and about 100 ml fresh water to a pourable batter.|Spread thinly in a hot nonstick pan. Divide oil between 2–3 dosas. Cook until crisp underneath, then flip and cook through.|Crumble paneer inside. Stir minced mint and lemon into dahi and serve.');
add('ragi','Apple cinnamon ragi bowl',15,'ragi65 milk250 dahi180 apple130 peanut25 cinnamon2','Whisk ragi flour into cold milk and 100 ml water in a saucepan.|Bring to a gentle simmer while stirring. Cook for 6–8 minutes until thick and fully cooked, adding water as needed.|Cool slightly. Fold in dahi and top with diced apple, crushed peanuts and cinnamon.');
add('oats','Ginger masala oats with paneer',20,'oats70 paneer110 peas90 carrot60 onion40 cumin2 ginger6 chilli3 oil8 lemon15','Sauté cumin, diced onion, ginger and chilli in oil for 3 minutes.|Add diced carrot and peas, then oats and 250 ml water. Simmer 6–8 minutes, stirring, until creamy and the vegetables are tender.|Fold through crumbled paneer, warm for 2 minutes and finish with lemon.');
add('paratha','Cumin paneer paratha with dahi',35,'atta90 paneer115 dahi120 cumin2 chilli3 cilantro8 oil9 lemon10','Mix atta with about 55 ml water, knead until smooth and rest 10 minutes.|Mix crumbled paneer, cumin, chopped chilli and cilantro. Divide dough and filling into two portions. Enclose each filling and roll gently.|Cook on a hot tawa using the oil, 2–3 minutes per side until evenly browned and cooked. Serve with lemon dahi.');
add('tikka','Tandoori paneer & chana bowl',30,'paneer140 chana110 rice170 dahi115 pepper90 cucumber75 paprika3 cumin2 lemon20 oil9 cilantro8','Mix half the dahi with paprika, cumin and half the lemon. Coat cubed paneer and sliced pepper. Leave 10 minutes.|Brush with oil and roast at 220°C for 12–15 minutes, turning once, until browned. Warm the chickpeas and rice.|Slice cucumber. Divide the bowl into rice, chana, roasted paneer and vegetables. Finish with remaining dahi, lemon and cilantro.');
add('rajma','Smoky rajma quinoa bowl',30,'rajma220 quinoa175 dahi150 onion65 tomato130 garlic8 paprika3 cumin2 oil10 lemon15','Sauté diced onion, garlic and cumin in oil until soft. Stir in paprika and diced tomatoes. Cook 8 minutes until thick.|Add cooked rajma and 120 ml water. Simmer 12 minutes and mash a few beans to thicken.|Serve over warmed quinoa and top with dahi and lemon.');
add('crispy','Air-fried achari tofu bowl',30,'tofu210 rice170 dahi120 carrot70 cucumber70 mustard2 cumin2 turmeric2 paprika2 oil10 lemon18','Pat tofu dry and cut into bite-size cubes. Toss with oil, ground mustard seeds, cumin, turmeric and paprika.|Air-fry at 195°C for 14–18 minutes in a single layer. Shake halfway and cook until the edges are crisp.|Serve over hot rice with grated carrot and cucumber. Whisk dahi and lemon for the dressing.');
add('palak','Garlic palak paneer & quinoa',30,'paneer150 quinoa180 spinach180 tomato95 onion50 garlic9 ginger6 cumin2 garam2 oil9 lemon12','Blanch spinach in boiling water for 1 minute, drain and blend with a splash of water.|Sauté onion, garlic, ginger and cumin in oil. Add diced tomato and cook until soft.|Add spinach purée, cubed paneer and garam masala. Simmer gently 5 minutes and serve over quinoa with lemon.');
add('lobia','Tamarind lobia and edamame chaat',20,'lobia205 edamame140 dahi120 cucumber75 tomato90 onion35 tamarind13 cumin2 chilli3 cilantro8 peanut20','Soften tamarind in 30 ml warm water, mash and strain out any fibers or seeds.|Mix cooked lobia and edamame with diced cucumber, tomato, onion, chopped chilli and cilantro.|Dress with tamarind and cumin, then spoon over dahi and top with peanuts.');
add('pepper','Pepper tofu stir-fry with rice',25,'tofu220 rice195 pepper120 cabbage100 garlic9 ginger8 chilli3 sesame12 oil10 lemon18','Pat tofu dry and cube it. Heat half the oil in a wide skillet. Stir-fry tofu in a single layer until golden on multiple sides, about 8–10 minutes. Transfer to a plate.|Add remaining oil, ginger, garlic and chilli. Toss sliced peppers and cabbage for 3–4 minutes over medium-high heat.|Return tofu and stir-fry 2 minutes. Finish with sesame and lemon, and serve over hot rice.');
add('masoor','Tomato masoor with paneer and rice',30,'masoor230 paneer95 rice165 tomato145 onion55 garlic7 cumin2 coriander3 turmeric2 oil10 lemon16','Heat oil and cumin. Sauté chopped onion and garlic until soft, then add tomato, coriander and turmeric. Cook 8 minutes.|Add cooked masoor and 120 ml water, then simmer 10 minutes. Fold in cubed paneer and warm gently.|Finish with lemon and serve over hot rice.');
add('peas','Matar paneer with tawa roti',35,'paneer150 peas130 atta75 tomato135 onion55 garlic6 ginger6 cumin2 garam2 oil10 lemon12','Knead atta with about 45 ml water. Rest while the curry cooks.|Sauté cumin, onion, garlic and ginger in oil. Add chopped tomato and cook down. Add peas and 100 ml water, simmer until tender, then add paneer and garam masala for 4 minutes.|Roll dough into two thin rotis and cook on a hot tawa, turning until both sides are spotted and fully cooked. Serve with curry and lemon.');
add('tawa','Lemon-chilli tofu & edamame stir-fry',25,'tofu180 edamame110 quinoa170 cabbage100 carrot70 ginger8 chilli4 sesame10 oil10 lemon22','Dry tofu well, cube it, and stir-fry in half the oil in a wide pan until golden, turning as needed for 8–10 minutes.|Set aside tofu. Stir-fry sliced cabbage, carrot, ginger and chilli in remaining oil for 4 minutes.|Return tofu, add cooked edamame and stir-fry 2 minutes. Finish with sesame and lemon. Serve over quinoa.');
add('chole','Amritsari-style chole with mint dahi',30,'chana230 atta80 dahi160 onion55 tomato135 ginger8 cumin2 coriander3 garam2 oil9 mint5 lemon15','Knead atta with about 50 ml water and rest 10 minutes.|Sauté cumin, ginger and chopped onion in oil. Add tomato and ground spices. Cook 8 minutes, then add cooked chickpeas and 125 ml water. Simmer 12 minutes.|Roll two rotis and cook on a hot tawa until browned and cooked through. Serve with the chole, minced mint and lemon dahi.');
add('kadhi','Ginger kadhi with moong quinoa',35,'dahi220 besan55 moong65 quinoa125 ginger7 turmeric2 mustard2 cumin2 chilli3 oil10 cilantro8','Rinse moong and simmer in fresh water for 20–25 minutes until tender, then drain.|Whisk dahi, besan, turmeric and 230 ml water. Heat oil, mustard, cumin, ginger and chilli. Pour in dahi mixture and stir constantly until it simmers.|Simmer gently for 12–15 minutes until the besan tastes cooked. Serve over quinoa and moong with cilantro.');
add('kadai','Kadai paneer & masoor roti plate',35,'paneer135 masoor135 atta70 pepper100 tomato125 onion55 coriander3 cumin2 paprika3 oil10 lemon14','Knead atta with about 45 ml water and rest. Heat oil and sauté onion, pepper, cumin and coriander for 4 minutes.|Add chopped tomato and paprika, cook 8 minutes, then stir in paneer, cooked masoor and a splash of water. Simmer 5 minutes.|Roll and cook two rotis on a hot tawa until cooked through. Serve with the paneer masoor and lemon.');
add('lassi','Mango cardamom dahi lassi',5,'dahi230 milk90 mango130 cardamom1 pumpkin15','Blend chilled dahi, milk, diced mango and cardamom. Thin with cold water as needed.|Pour into a glass and have the pumpkin seeds on the side.');
add('chaat','Dahi chana cucumber chaat',10,'dahi210 chana115 cucumber85 tomato75 cumin2 chilli2 cilantro6 lemon14','Dice cucumber and tomato. Toss with drained cooked chickpeas, minced chilli, cumin, cilantro and lemon.|Spoon chilled dahi into a bowl and pile the chaat on top.');
add('cocoa','Cocoa banana dahi crunch',5,'dahi225 banana115 cocoa8 peanut25 cinnamon1','Whisk cocoa and cinnamon with a spoonful of dahi until smooth, then mix into the remaining dahi.|Top with sliced banana and chopped peanuts. Serve chilled.');
add('chaased','Mint chaas & edamame',10,'dahi200 edamame120 mint6 cumin2 lemon12 chilli2','Blend dahi with cold water, mint, half the cumin and half the lemon until pourable.|Toss cooked edamame with remaining cumin, lemon and finely chopped chilli. Serve alongside the chilled chaas.');
add('nutsdahi','Almond, walnut & cashew dahi',5,'dahi270 milk250 almond7 walnut7 cashew7 banana110 cinnamon1','Portion plain strained dahi or store-bought plain Greek yogurt into a bowl. Slice the banana over it and add cinnamon.|Roughly chop the 21 g total of unsalted nuts and scatter over the dahi. Have the chilled milk alongside. For a work lunch bag, pack the nuts separately and keep the dairy cold.',true);
add('edamamedahi','Roasted edamame & mint dahi',5,'dahi280 dryedamame28 cucumber100 mint5 lemon16 cumin2 chilli2 apple150','Stir diced cucumber, chopped mint, lemon juice, cumin and minced chilli into chilled dahi.|Scatter 28 g of ready-to-eat roasted edamame over the bowl just before eating. Have the apple alongside. Check the protein and sodium on your edamame label.',true);
add('chanadahi','Lemon chana dahi chaat',8,'dahi275 chana150 cucumber85 tomato100 lemon16 cumin2 chilli2 cilantro6 apple125','Drain and rinse canned no-salt-added chickpeas. Toss with chopped cucumber, tomato, chilli, cumin, cilantro and lemon juice.|Spoon the mixture over chilled dahi. Have the apple alongside, or pack it whole for work.',true);
add('lemonquinoa','Lemon masoor, paneer & quinoa',20,'masoor190 paneer65 quinoa160 tomato130 onion50 garlic6 cumin2 chilli3 turmeric2 oil13 lemon18','Start with cooked masoor and batch-cooked quinoa. Heat oil in a skillet and cook cumin, diced onion, garlic and chilli for 3 minutes.|Stir in chopped tomato and turmeric and cook for 5 minutes. Add cooked masoor and a splash of water. Simmer until hot, then fold in cubed paneer for 3 minutes.|Serve over hot quinoa and finish with lemon.');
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
add('moongchilla','Moong dal paneer chilla',25,'moong70 paneer60 dahi150 onion40 spinach40 ginger5 chilli3 cumin2 cilantro5 oil5',chillaSteps('split moong dal','3–4 hours',''));
add('masoorchilla','Masoor dal paneer chilla',25,'masoordal70 paneer60 dahi150 onion40 spinach40 ginger5 chilli3 cumin2 cilantro5 oil5',chillaSteps('split masoor dal','about 2 hours',''));
add('toorchilla','Toor dal paneer chilla',25,'toor70 paneer60 dahi150 onion40 spinach40 ginger5 chilli3 cumin2 cilantro5 oil5',chillaSteps('toor dal','4–6 hours',' Toor batter is thicker, so add a splash more water. For thinner, crisper chillas, use half moong dal.'));
recipes.moongchilla.breakfast=recipes.masoorchilla.breakfast=recipes.toorchilla.breakfast=true;
// Optional add-ons sit alongside the three meals and are not breakfast swaps: measured top-ups for holding weight,
// and a protein bowl that lifts protein while leaning out.
add('nutstopup','Nuts & banana top-up',2,'almond8 walnut8 cashew8 banana110','Weigh 24 g of unsalted almonds, walnuts and cashews into a small dry container.|Eat them with the banana alongside breakfast, at work or after training. A 150 g apple works instead of the banana.',true);
add('milktopup','Milk & measured nuts top-up',2,'milk250 almond8 walnut8 cashew8','Pour a 250 ml glass of chilled plain milk.|Have it with 24 g of unsalted almonds, walnuts and cashews. Keep the milk cold until you drink it.',true);
add('dahibowl','Jeera dahi protein bowl',3,'dahi250 dryedamame15 cucumber80 cumin1 mint3 lemon8 chilli2','Spoon strained dahi into a bowl. Stir in lemon juice, chopped mint, green chilli and roasted cumin.|Top with diced cucumber and the roasted edamame just before eating. Have it as an afternoon snack or after training.',true);
recipes.nutstopup.addon=recipes.milktopup.addon=recipes.dahibowl.addon=true;
// Uncooked weights for foods listed cooked. Each entry is the dry food's kcal per 100 g and its name, so
// dry grams = cooked grams × cooked kcal ÷ dry kcal. Frozen edamame and peas are weighed as they are.
const dryFoods={chana:[378,'dried chickpeas'],rajma:[333,'dried rajma'],lobia:[336,'dried lobia'],masoor:[358,'dry masoor dal'],rice:[367,'dry brown rice'],quinoa:[368,'dry quinoa']};
const dryGrams=(key,g)=>Object.hasOwn(dryFoods,key)?Math.max(5,Math.round(g*foods[key][1]/dryFoods[key][0]/5)*5):null;
// Extras: foods and drinks eaten outside the plan, one serving each: [name, serving, kcal, protein g].
// Log them on Today or on a calendar date. New foods are added here as they come up.
const extraFoods={
 chai:['Chai with milk and sugar','1 cup, 150 ml',85,2.5],
 banana:['Banana','1 medium, about 120 g',105,1.3],
 coffee:['Coffee with a splash of milk','1 mug, no sugar',20,1]
};
const addOnPlans={none:[],nuts:['nutstopup'],milk:['milktopup'],both:['nutstopup','milktopup'],bowl:['dahibowl'],bowlnuts:['dahibowl','nutstopup']};
const menus=[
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
// Photos of similar dishes from Wikimedia Commons, credited on each recipe. Recipes without one use a plain card.
const mealPhotos={
 chanadahi:{alt:'Chickpea chaat on a plate with lemon and onion',width:720,height:900,author:'Miansari66',license:'CC0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/deed.en',source:'https://commons.wikimedia.org/wiki/File:Punjabi_Chana_Chaat.JPG',changed:'Cropped'},
 crispquinoa:{alt:'Tofu cubes on rice with cucumber and carrot',width:720,height:900,author:'Karen and Brad Emerson',license:'CC BY 2.0',licenseUrl:'https://creativecommons.org/licenses/by/2.0',source:'https://commons.wikimedia.org/wiki/File:Spicy_Tofu_Bento_Bowl_(4210037392).jpg',changed:'Cropped'},
 dahibowl:{alt:'Cucumber raita in a bowl',width:720,height:900,author:'Zeel Patel',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0',source:'https://commons.wikimedia.org/wiki/File:Cucumber_Raita.JPG',changed:'Cropped'},
 edamamedahi:{alt:'Cucumber raita topped with cilantro',width:720,height:900,author:'Sonia Goyal',license:'CC BY-SA 2.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/2.0',source:'https://commons.wikimedia.org/wiki/File:Cucumber-raita.jpg',changed:'Cropped'},
 gingerquinoa:{alt:'Mixed vegetables stir-frying in a pan',width:720,height:900,author:'Alabama Extension',license:'CC0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/deed.en',source:'https://commons.wikimedia.org/wiki/File:Stir_Fry_Vegetables_in_Pan.jpg',changed:'Cropped'},
 lemonquinoa:{alt:'Red lentil dal with greens in a bowl',width:720,height:900,author:'Miansari66',license:'CC0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/deed.en',source:'https://commons.wikimedia.org/wiki/File:Kulfa_Aur_Lal_Masoor_Ki_Dal.JPG',changed:'Cropped'},
 mintquinoa:{alt:'Chickpea curry in a glass dish',width:720,height:900,author:'Parzeus',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0',source:'https://commons.wikimedia.org/wiki/File:Chana_Masala_in_Paul%C3%ADnia,_2023-10-16.jpg',changed:'Cropped'},
 nutsdahi:{alt:'Yogurt with banana slices and a crunchy topping',width:720,height:900,author:'1997SPP',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0',source:'https://commons.wikimedia.org/wiki/File:Double_choc_yogurt.jpg',changed:'Cropped'},
 nutstopup:{alt:'Almonds, walnuts, cashews and pistachios on a board',width:720,height:900,author:'piviso.com',license:'CC0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/deed.en',source:'https://commons.wikimedia.org/wiki/File:Walnuts_pistachios_cashew_almonds.jpg',changed:'Cropped'},
 palak:{alt:'Palak paneer in a bowl',width:720,height:900,author:'DreamyFlutura11',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0',source:'https://commons.wikimedia.org/wiki/File:Palak_Paneer_(Cottage_cheese_in_spinach_gravy).jpg',changed:'Cropped'},
 pepper:{alt:'Tofu stir-fry with vegetables and rice',width:720,height:900,author:'Miscellaneous contributor',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0',source:'https://commons.wikimedia.org/wiki/File:Tofu_stir-fry.jpeg',changed:'Cropped'},
 rajma:{alt:'Rajma with rice on a steel plate',width:720,height:900,author:'Shreya151994',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0',source:'https://commons.wikimedia.org/wiki/File:Rajma_Chawal_by_Rama_Bhave.jpg',changed:'Cropped'},
};
