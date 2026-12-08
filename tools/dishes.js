// Each recipe as the bowl or plate tools/food.html draws: the base in each part of the bowl, the pieces on top, and side items.
// Items are [kind, chance per spot, colour, size, gloss]. Angles run from the right side of the bowl toward the front.
const itemKinds = {bean:1, chickpea:2, pea:3, edamame:4, cube:5, leaf:6, almond:7, cashew:8, walnut:9, peanut:10, slice:11, strip:12, shred:13, seed:14};
const extraKinds = {lemon:1, dollop:2, flatbread:3, cup:4, sidebowl:5, leaf:6};

const c = {
 quinoa:'#cdb07a', rice:'#f3ecdc', dahi:'#efe9dc', paneer:'#eee0c4', tofu:'#dba65a', achari:'#c9792c',
 rajma:'#5a1610', rajmaGravy:'#7c2c16', chana:'#d6a45f', choleGravy:'#7d4019', palak:'#3a5a22', dal:'#c98a2a',
 edamame:'#79a838', cucumber:'#a9cb78', tomato:'#d5412a', mint:'#2f6a22', cilantro:'#3a7424', onion:'#e6cdd6',
 almond:'#a5653a', walnut:'#86592f', cashew:'#e7cf9c', peanut:'#c58a4a', banana:'#ecd894', apple:'#f2e4bd',
 peas:'#69a83a', carrot:'#e7782a', cabbage:'#d6e0ae', redPepper:'#c8291e', greenPepper:'#4d8a2a', yellowPepper:'#e6b72a',
 sesame:'#efe1bf', mango:'#f2a71e', oats:'#d6bf98', ragi:'#6b4436', kadhi:'#e6bf4e', matar:'#c4561e', kadai:'#a8401e',
 cocoa:'#5a3524', lobia:'#e7dcc0', besan:'#d9a74a', dosa:'#c8a648', roti:'#d8b77a', milk:'#f6f2ea', lassi:'#f2c35a', chaas:'#eef0e4'
};
const leafy = (color,chance=.4) => ['leaf',chance,color,.75,.35];

const dishes = {
 // Breakfasts
 nutsdahi:{seed:3,sectors:[{share:1,base:'dahi',color:c.dahi,gloss:.6,mound:.008,items:[['almond',.22,c.almond,1,.35],['walnut',.16,c.walnut,1,.3],['cashew',.18,c.cashew,1,.35]]}],
  garnish:['slice',.5,c.banana,1,.4]},
 edamamedahi:{seed:5,sectors:[{share:1,base:'dahi',color:c.dahi,gloss:.6,mound:.008,items:[['edamame',.32,c.edamame,1,.45],['cube',.18,c.cucumber,.9,.4],['cube',.14,c.apple,.9,.4]]}],
  garnish:leafy(c.mint,.5),extras:[]},
 chanadahi:{seed:7,sectors:[{share:1,base:'dahi',color:c.dahi,gloss:.6,mound:.008,items:[['chickpea',.34,c.chana,1,.4],['cube',.16,c.tomato,.85,.55],['cube',.16,c.cucumber,.85,.4]]}],
  garnish:leafy(c.cilantro,.55),extras:[]},
 chilla:{vessel:'plate',extras:[['flatbread',-.02,.0,.3,c.besan],['sidebowl',.13,-.13,0,c.dahi]]},
 mango:{seed:11,sectors:[{share:1,base:'oats',color:c.oats,bump:1,gloss:.25,mound:.01,items:[['cube',.42,c.mango,1,.55],['seed',.0,c.sesame,1,.2]]}],
  garnish:['seed',.6,'#7a5a3a',1.4,.2]},
 moong:{vessel:'plate',extras:[['flatbread',-.02,.0,-.4,c.dosa],['sidebowl',.13,-.13,0,'#dfe8cf']]},
 ragi:{seed:13,sectors:[{share:1,base:'oats',color:c.ragi,bump:.5,gloss:.45,mound:.008,items:[['cube',.3,c.apple,1,.45],['peanut',.26,c.peanut,1,.35]]}],
  garnish:['seed',.5,'#8a5530',1.4,.2]},
 oats:{seed:17,sectors:[{share:1,base:'oats',color:'#d9b264',bump:.8,gloss:.35,mound:.008,items:[['cube',.24,c.paneer,1,.4],['pea',.3,c.peas,1,.5],['cube',.16,c.carrot,.7,.5]]}],
  garnish:leafy(c.cilantro,.4),extras:[]},
 paratha:{vessel:'plate',extras:[['flatbread',-.02,.0,1.1,c.roti],['sidebowl',.13,-.13,0,c.dahi]]},
 // Lunches and dinners
 tikka:{seed:19,turn:.6,sectors:[{share:.4,base:'rice',color:c.rice,gloss:.3},{share:.35,base:'gravy',color:'#b8622a',gloss:.5,items:[['cube',.55,'#e8a060',1.1,.6]]},{share:.25,base:'gravy',color:'#c48a48',gloss:.4,items:[['chickpea',.6,c.chana,1,.45],['strip',.25,c.redPepper,1,.6],['cube',.2,c.cucumber,.8,.4]]}],
  garnish:leafy(c.cilantro,.45),extras:[['dollop',-.02,.0,1]]},
 rajma:{seed:23,turn:.4,sectors:[{share:.45,base:'quinoa',color:c.quinoa,gloss:.2},{share:.55,base:'gravy',color:c.rajmaGravy,gloss:.65,bump:.5,items:[['bean',.9,c.rajma,1,.6],['strip',.08,c.onion,.8,.4]]}],
  garnish:leafy(c.cilantro,.45),extras:[['dollop',-.01,.01,1]]},
 crispy:{seed:29,turn:.8,sectors:[{share:.4,base:'rice',color:c.rice,gloss:.3},{share:.35,base:'gravy',color:'#b8742e',gloss:.35,items:[['cube',.6,c.achari,1.1,.6]]},{share:.25,base:'gravy',color:'#b9c98a',gloss:.3,items:[['cube',.5,c.cucumber,.85,.4],['cube',.3,c.carrot,.8,.5]]}],
  garnish:['seed',.6,'#5a3a1a',1.4,.3],extras:[['dollop',0,.01,1]]},
 palak:{seed:31,turn:.3,sectors:[{share:.42,base:'quinoa',color:c.quinoa,gloss:.2},{share:.58,base:'gravy',color:c.palak,gloss:.55,bump:.6,items:[['cube',.62,c.paneer,1.15,.6]]}],
  garnish:['seed',.3,'#efe7d8',1.2,.2]},
 lobia:{seed:37,sectors:[{share:1,base:'dahi',color:'#ece6d6',gloss:.5,mound:.006,items:[['bean',.32,c.lobia,.85,.4],['edamame',.22,c.edamame,1,.45],['cube',.18,c.tomato,.8,.55]]}],
  garnish:['peanut',.45,c.peanut,.9,.35]},
 pepper:{seed:41,turn:.5,sectors:[{share:.45,base:'rice',color:c.rice,gloss:.3},{share:.55,base:'gravy',color:'#9a5a26',gloss:.7,bump:.4,items:[['cube',.38,c.tofu,1.05,.6],['strip',.3,c.redPepper,1,.7],['strip',.25,c.greenPepper,1,.7]]}],
  garnish:['seed',.7,c.sesame,1.4,.3],extras:[]},
 masoor:{seed:43,turn:.3,sectors:[{share:.42,base:'rice',color:c.rice,gloss:.3},{share:.58,base:'dal',color:'#d07a22',gloss:.55,bump:1,items:[['cube',.32,c.paneer,1.05,.6],['cube',.08,c.tomato,.7,.55]]}],
  garnish:leafy(c.cilantro,.5),extras:[]},
 peas:{seed:47,turn:.5,sectors:[{share:1,base:'gravy',color:c.matar,gloss:.6,bump:.5,items:[['cube',.42,c.paneer,1.1,.6],['pea',.5,c.peas,1.1,.55]]}],
  garnish:leafy(c.cilantro,.4),extras:[['flatbread',-.21,.12,.7,c.roti]]},
 tawa:{seed:53,turn:.6,sectors:[{share:.42,base:'quinoa',color:c.quinoa,gloss:.2},{share:.58,base:'gravy',color:'#a8742e',gloss:.65,bump:.4,items:[['cube',.38,c.tofu,1.05,.6],['edamame',.35,c.edamame,1,.5],['shred',.2,c.cabbage,1,.4]]}],
  garnish:['seed',.6,c.sesame,1.4,.3],extras:[]},
 chole:{seed:59,turn:.5,sectors:[{share:1,base:'gravy',color:c.choleGravy,gloss:.6,bump:.5,items:[['chickpea',.8,c.chana,1.05,.5],['strip',.12,c.onion,.8,.4]]}],
  garnish:leafy(c.mint,.4),extras:[['flatbread',-.21,.12,.7,c.roti],['dollop',.03,-.01,1]]},
 kadhi:{seed:61,turn:.6,sectors:[{share:.4,base:'quinoa',color:'#cdb870',gloss:.25,items:[['pea',.2,'#b9b04a',.8,.4]]},{share:.6,base:'gravy',color:c.kadhi,gloss:.6,bump:.3,items:[['seed',.4,'#4a3a20',1.6,.3]]}],
  garnish:leafy(c.cilantro,.45)},
 kadai:{seed:67,turn:.5,sectors:[{share:1,base:'gravy',color:c.kadai,gloss:.6,bump:.5,items:[['cube',.42,c.paneer,1.1,.6],['strip',.3,c.greenPepper,1.1,.65],['strip',.15,c.onion,1,.45]]}],
  garnish:leafy(c.cilantro,.4),extras:[['flatbread',-.21,.12,.7,c.roti]]},
 lemonquinoa:{seed:71,turn:.35,sectors:[{share:.42,base:'quinoa',color:c.quinoa,gloss:.2},{share:.58,base:'dal',color:c.dal,gloss:.55,bump:1,items:[['cube',.34,c.paneer,1.05,.6],['cube',.07,c.tomato,.7,.55]]}],
  garnish:leafy(c.cilantro,.5),extras:[]},
 crispquinoa:{seed:73,turn:.7,sectors:[{share:.38,base:'quinoa',color:c.quinoa,gloss:.2},{share:.34,base:'gravy',color:'#b8742e',gloss:.35,items:[['cube',.6,c.achari,1.1,.6]]},{share:.28,base:'gravy',color:'#c69a58',gloss:.4,items:[['chickpea',.5,c.chana,1,.45],['strip',.25,c.redPepper,1,.6],['cube',.2,c.cucumber,.8,.4]]}],
  garnish:['seed',.5,'#5a3a1a',1.4,.3],extras:[['dollop',0,.01,1]]},
 mintquinoa:{seed:79,turn:.4,sectors:[{share:.44,base:'quinoa',color:c.quinoa,gloss:.2},{share:.56,base:'gravy',color:'#6e3418',gloss:.6,bump:.5,items:[['chickpea',.75,c.chana,1.05,.5],['strip',.1,c.onion,.8,.4]]}],
  garnish:leafy(c.mint,.5),extras:[['dollop',-.01,.01,1]]},
 gingerquinoa:{seed:83,turn:.55,sectors:[{share:.42,base:'quinoa',color:c.quinoa,gloss:.2},{share:.58,base:'gravy',color:'#a2401e',gloss:.7,bump:.4,items:[['cube',.4,c.tofu,1.05,.6],['pea',.3,c.peas,1,.55],['cube',.18,c.carrot,.75,.55]]}],
  garnish:['shred',.3,c.cabbage,.9,.35],extras:[]},
 // Add-ons and drinks
 lassi:{vessel:'none',zoom:.5,extras:[['cup',0,.0,.2,c.lassi]]},
 chaat:{seed:89,sectors:[{share:1,base:'dahi',color:c.dahi,gloss:.55,mound:.007,items:[['chickpea',.38,c.chana,1,.45],['cube',.2,c.cucumber,.85,.4],['cube',.16,c.tomato,.85,.55]]}],
  garnish:leafy(c.cilantro,.55),extras:[]},
 cocoa:{seed:97,sectors:[{share:1,base:'dahi',color:'#e9dfd2',gloss:.55,mound:.008,items:[['slice',.36,c.banana,1,.4],['peanut',.26,c.peanut,1,.35]]}],
  garnish:['seed',.85,c.cocoa,1.6,.2]},
 chaased:{vessel:'none',zoom:.58,extras:[['cup',-.06,.02,.2,c.chaas],['sidebowl',.11,-.06,0,c.edamame]]},
 dahibowl:{seed:101,sectors:[{share:1,base:'dahi',color:c.dahi,gloss:.6,mound:.008,items:[['edamame',.34,'#a08a3a',1,.35],['cube',.2,c.cucumber,.85,.4]]}],
  garnish:leafy(c.mint,.5),extras:[]},
 nutstopup:{seed:103,bowl:'#e7dfd2',sectors:[{share:1,base:'gravy',color:'#8a5a32',gloss:.2,mound:.012,items:[['almond',.38,c.almond,1.1,.4],['walnut',.3,c.walnut,1.1,.3],['cashew',.32,c.cashew,1.1,.35]]}],
  garnish:['slice',.45,c.banana,1.05,.4]},
 milktopup:{seed:107,bowl:'#e7dfd2',sectors:[{share:1,base:'gravy',color:'#8a5a32',gloss:.2,mound:.012,items:[['almond',.38,c.almond,1.1,.4],['walnut',.3,c.walnut,1.1,.3],['cashew',.32,c.cashew,1.1,.35]]}],
  extras:[['cup',.16,-.15,.2,c.milk]]}
};
if(typeof module!=='undefined')module.exports={dishes,itemKinds,extraKinds};
