// Renders the start and end frames for every lift with docs/athlete3d.js + docs/figure.js, then joins them
// into one 960×480 WebP poster per lift in docs/assets/figures using Chromium's native WebP encoder.
// Usage: node tools/posters.cjs [lift,lift]
const { chromium } = require(process.env.PULSE_PLATES_PLAYWRIGHT || 'playwright-core');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const out = path.join(root, 'docs', 'assets', 'figures');
const mime = {
 '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
 '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.png': 'image/png'
};

const srv = http.createServer((req, res) => {
 const clean = req.url.split('?')[0];
 const file = path.join(root, clean === '/' ? 'tools/figure-harness.html' : clean);
 if (!fs.existsSync(file)) { res.statusCode = 404; return res.end(); }
 res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
 fs.createReadStream(file).pipe(res);
});

srv.listen(0, '127.0.0.1', async () => {
 const { port } = srv.address();
 const launchOptions = { headless: true };
 if (process.env.PULSE_PLATES_CHROMIUM) launchOptions.executablePath = process.env.PULSE_PLATES_CHROMIUM;
 const browser = await chromium.launch(launchOptions);
 const page = await browser.newPage();
 const errors = [];
 page.on('pageerror', error => errors.push(String(error)));
 await page.goto(`http://127.0.0.1:${port}/tools/figure-harness.html`);
 await page.evaluate(() => window.ensureAthleteReady());
 const keys = process.argv[2] ? process.argv[2].split(',') : await page.evaluate(() => Object.keys(figureModels));
 for (const key of keys) {
  const dataUrl = await page.evaluate(async liftKey => {
   const left = await window.renderFrame(liftKey, 0, 960, false);
   const right = await window.renderFrame(liftKey, 1, 960, false);
   const loadImg = src => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
   });
   const [img0, img1] = await Promise.all([loadImg(left.url), loadImg(right.url)]);
   const outCanvas = document.createElement('canvas');
   outCanvas.width = 960;
   outCanvas.height = 480;
   const ctx = outCanvas.getContext('2d');
   ctx.imageSmoothingEnabled = true;
   ctx.imageSmoothingQuality = 'high';
   ctx.drawImage(img0, 0, 0, 480, 480);
   ctx.drawImage(img1, 480, 0, 480, 480);
   return outCanvas.toDataURL('image/webp', 0.88);
  }, key);
  const base64 = dataUrl.split(',')[1];
  fs.writeFileSync(path.join(out, key + '.webp'), Buffer.from(base64, 'base64'));
  console.log(key);
 }
 await browser.close();
 srv.close();
 if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
 }
});
