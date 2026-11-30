/* One-off: rasterize the user's real D12-journey-expanded.svg to a viewport-like
   PNG (unaltered SVG, browser-rendered with the deck's self-hosted Inter). */
const chromium = require('@sparticuz/chromium').default;
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
(async () => {
  const root = path.resolve(__dirname, '..');
  const svg = fs.readFileSync(path.join(root, 'figma/screens/D12-journey-expanded.svg'), 'utf8');
  const f = (w, p) => `@font-face{font-family:'Inter';font-style:normal;font-weight:${w};font-display:swap;src:url('file://${root}/slides/fonts/inter-latin-${p}-normal.woff2') format('woff2')}`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><base href="file://${root}/"><style>
    ${f(400,'400')} ${f(500,'500')} ${f(600,'600')} ${f(700,'700')}
    body{margin:0;padding:0;background:#fff}
    svg{display:block;width:390px;height:1210px}
  </style></head><body>${svg}</body></html>`;
  const browser = await puppeteer.launch({
    executablePath: await chromium.executablePath(),
    args: [...chromium.args, '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars'],
    env: Object.assign({}, process.env, { LD_LIBRARY_PATH: '/tmp/nss-stub' }),
    headless: 'shell',
    defaultViewport: { width: 390, height: 1210, deviceScaleFactor: 4 },
  });
  const page = await browser.newPage();
  page.on('pageerror', e => console.error('[pageerror]', e.message));
  page.on('requestfailed', r => console.error('[reqfail]', r.url()));
  const tmp = path.join(root, 'slides', '.d12-raster.html');
  fs.writeFileSync(tmp, html);
  await page.goto('file://' + tmp, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await new Promise(r => setTimeout(r, 250));
  const el = await page.$('svg');
  await el.screenshot({ path: '/tmp/d12-viewport@4x.png' });
  await browser.close();
  console.log('wrote /tmp/d12-viewport@4x.png');
})().catch(e => { console.error(e); process.exit(1); });
