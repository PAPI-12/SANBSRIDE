/* SANBS Ride — locked-width slide renderer.
   Every slide exports at exactly LOCKED_WIDTH px; height follows the reference ratio.
   Usage: node render-slides.cjs [--jpg] [--ss] [slideNumbers...]
   Default: all slides -> PNG in exports/. --jpg writes previews to /tmp/previews/ for chat approval.
   --ss renders at deviceScaleFactor 2 into /tmp/ss/ (downscale to LOCKED_WIDTH with PIL afterwards). */
const chromium = require('@sparticuz/chromium').default;
const puppeteer = require('puppeteer-core');
const path = require('path');

const LOCKED_WIDTH = 1600;
const args = process.argv.slice(2);
const asJpg = args.includes('--jpg');
const ss = args.includes('--ss');
const only = args.filter(a => /^\d+$/.test(a)).map(Number);

(async () => {
  const browser = await puppeteer.launch({
    executablePath: await chromium.executablePath(),
    args: [...chromium.args, '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars'],
    env: Object.assign({}, process.env, { LD_LIBRARY_PATH: '/tmp/nss-stub' }),
    headless: 'shell',
    defaultViewport: { width: LOCKED_WIDTH, height: 2400, deviceScaleFactor: ss ? 2 : 1 },
  });
  const page = await browser.newPage();
  page.on('pageerror', e => console.error('[pageerror]', e.message));
  page.on('requestfailed', r => console.error('[reqfail]', r.url()));
  await page.goto('file://' + path.resolve(__dirname, 'index.html'), { waitUntil: 'networkidle0', timeout: 60000 });
  await page.addStyleTag({ content: `
    body { overflow: auto !important; }
    .chrome, .navzone, .present-btn { display: none !important; }
    .slide { display: block !important; position: static !important; overflow: visible !important; }
    .frame { overflow: hidden !important; position: relative !important; }
    .stage { border-radius: 0 !important; }
  `});
  await page.evaluate(() => document.fonts.ready);
  await new Promise(r => setTimeout(r, 400));

  const stages = await page.$$('.stage');
  console.log('stages found:', stages.length);
  for (let k = 0; k < stages.length; k++) {
    const n = k + 1;
    if (only.length && !only.includes(n)) continue;
    const box = await stages[k].evaluate(el => {
      const sw = el.offsetWidth, sh = el.offsetHeight;
      return { sw, sh };
    });
    const s = LOCKED_WIDTH / box.sw;
    const H = Math.round(box.sh * s);
    await stages[k].evaluate((el, s, H) => {
      el.style.transform = 'scale(' + s + ')';
      el.parentNode.style.height = H + 'px';
    }, s, H);
    const frame = await (await stages[k].evaluateHandle(el => el.parentNode)).asElement();
    const id = '0' + n;
    if (asJpg) {
      const out = '/tmp/previews/slide-' + id + '.jpg';
      await frame.screenshot({ path: out, type: 'jpeg', quality: 82 });
      console.log('wrote', out, LOCKED_WIDTH + 'x' + H);
    } else {
      const out = ss ? path.join('/tmp/ss', 'slide-' + id + '.png') : path.resolve(__dirname, 'exports', 'slide-' + id + '.png');
      await frame.screenshot({ path: out, type: 'png' });
      console.log('wrote', out, LOCKED_WIDTH + 'x' + H);
    }
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
