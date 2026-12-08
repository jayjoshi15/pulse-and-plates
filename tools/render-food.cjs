// Renders every dish in tools/dishes.js at twice the size, then shrinks it into docs/assets/meals/<recipe>.webp.
// Usage: node tools/render-food.cjs [recipe,recipe] [--preview]
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const out=path.join(__dirname,'..','docs','assets','meals');
const preview=process.argv.includes('--preview');
const only=process.argv.slice(2).find(a=>!a.startsWith('--'));
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch();
 const page=await browser.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.goto('file://'+path.join(__dirname,'food.html'));
 const keys=only?only.split(','):await page.evaluate(()=>Object.keys(dishes));
 const [w,h]=preview?[360,450]:[1080,1350];
 const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'food-'));
 for(const key of keys){
  // Several passes with the pixel and the lens shifted a little, averaged: smooth edges and a soft background.
  const passes=preview?4:6;
  const frames=[];
  let ms=0;
  for(let i=0;i<passes;i++){
   const angle=i*2.39996,radius=Math.sqrt((i+.5)/passes);
   const jitter=[((i*.618)%1)-.5,((i*.382+.25)%1)-.5,Math.cos(angle)*radius,Math.sin(angle)*radius];
   const r=await page.evaluate(([k,w,h,j])=>window.renderDish(k,w,h,j),[key,w,h,jitter]);
   ms+=r.ms;
   const frame=path.join(tmp,`${key}-${i}.png`);
   fs.writeFileSync(frame,Buffer.from(r.url.split(',')[1],'base64'));
   frames.push(frame);
  }
  const png=path.join(tmp,key+'.png');
  execFileSync('convert',[...frames,'-evaluate-sequence','mean',png]);
  const r={ms};
  const target=preview?path.join(process.env.PREVIEW_DIR||tmp,key+'.png'):path.join(out,key+'.webp');
  if(preview)fs.copyFileSync(png,target);
  else execFileSync('convert',[png,'-filter','Lanczos','-resize','720x900','-quality','80','-define','webp:method=6',target]);
  console.log(key,Math.round(r.ms)+' ms');
 }
 if(errors.length){console.error(errors.join('\n'));process.exitCode=1}
 await browser.close();
})();
