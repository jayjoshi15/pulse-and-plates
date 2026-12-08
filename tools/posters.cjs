// Renders the start and end frames for every lift with docs/figure.js, then joins them into one
// 960×480 WebP poster per lift in docs/assets/figures. Needs Playwright with Chromium and ImageMagick.
// Usage: node tools/posters.cjs [lift,lift]
const {chromium}=require('playwright');
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const out=path.join(__dirname,'..','docs','assets','figures');
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'figures-'));
 const browser=await chromium.launch();
 const page=await browser.newPage();
 const errors=[];
 page.on('pageerror',error=>errors.push(String(error)));
 await page.goto('file://'+path.join(__dirname,'figure-harness.html'));
 const keys=process.argv[2]?process.argv[2].split(','):await page.evaluate(()=>Object.keys(figureModels));
 for(const key of keys){
  const frames=[];
  for(const t of [0,1]){
   const result=await page.evaluate(([key,t])=>window.renderFrame(key,t,960,false),[key,t]);
   const frame=path.join(tmp,key+'-'+t+'.png');
   fs.writeFileSync(frame,Buffer.from(result.url.split(',')[1],'base64'));
   frames.push(frame);
  }
  execFileSync('convert',[...frames,'+append','-filter','Lanczos','-resize','960x480','-quality','80','-define','webp:method=6',path.join(out,key+'.webp')]);
  console.log(key);
 }
 await browser.close();
 if(errors.length){console.error(errors.join('\n'));process.exitCode=1}
})();
