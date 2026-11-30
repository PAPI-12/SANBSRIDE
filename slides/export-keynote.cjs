/* SANBS Ride — keynote export step.
 * Renders every slide (in full-screen keynote mode) to a 1920×1080 viewport
 * at deviceScaleFactor 1.6 → 3072×1728 px per slide, then leaves the PNGs in
 * slides/exports/. Run build-keynote-pptx.py afterwards to pack the .pptx.
 *
 *   node slides/export-keynote.cjs
 */
const fs = require('fs');
const path = require('path');
const chromium = require('@sparticuz/chromium').default;
const puppeteer = require('puppeteer-core');

(async () => {
  const outDir = path.join(__dirname, 'exports');
  fs.mkdirSync(outDir, { recursive: true });

  const executablePath = await chromium.executablePath();
  const browser = await puppeteer.launch({
    executablePath,
    headless: 'shell',
    args: [...chromium.args, '--no-sandbox'],
    env: { ...process.env, LD_LIBRARY_PATH: process.env.LD_LIBRARY_PATH || '/tmp/nss-stub' },
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1.6 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto('file://' + path.join(__dirname, 'index.html'), { waitUntil: 'networkidle0' });
  await page.evaluate(() => { document.body.classList.add('keynote'); });
  await new Promise(r => setTimeout(r, 300));

  const count = await page.evaluate(() => document.querySelectorAll('.slide').length);
  for (let n = 0; n < count; n++) {
    await page.evaluate((idx) => {
      document.querySelectorAll('.slide').forEach((s, k) => s.classList.toggle('active', k === idx));
      /* fit() in index.html reads its own closure index — scale explicitly here */
      var stage = document.querySelector('.slide.active .stage');
      var scale = Math.min(window.innerWidth / stage.offsetWidth, window.innerHeight / stage.offsetHeight);
      stage.style.transform = 'scale(' + scale + ')';
    }, n);
    await new Promise(r => setTimeout(r, 250));
    const dest = path.join(outDir, 'keynote-' + ('0' + (n + 1)).slice(-2) + '.png');
    await page.screenshot({ path: dest });
    console.log('wrote', dest);
  }
  await browser.close();
  console.log('export done — run: python3 slides/build-keynote-pptx.py');
})().catch(e => { console.error(e); process.exit(1); });
