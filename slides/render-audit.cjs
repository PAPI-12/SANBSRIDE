/* Audit renderer: rasterizes each slide stage to /tmp/audit-XX.png
   Uses @sparticuz/chromium (full Chromium, self-contained) — no system browser needed. */
const chromium = require('@sparticuz/chromium').default;
const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: await chromium.executablePath(),
    args: [...chromium.args, '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars'],
    env: Object.assign({}, process.env, { LD_LIBRARY_PATH: '/tmp/nss-stub' }),
    headless: 'shell',
    defaultViewport: { width: 1600, height: 1000, deviceScaleFactor: 2 },
  });
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error') console.error('[console]', m.text()); });
  page.on('pageerror', e => console.error('[pageerror]', e.message));
  page.on('requestfailed', r => console.error('[reqfail]', r.url(), r.failure() && r.failure().errorText));

  await page.goto('file:///home/user/SANBSRIDE/slides/index.html', { waitUntil: 'networkidle0', timeout: 60000 });

  // static layout for element capture: all slides visible, natural size, no viewer chrome
  await page.addStyleTag({ content: `
    body { overflow: auto !important; }
    .deck { position: static !important; }
    .chrome, .navzone { display: none !important; }
    .slide { display: block !important; position: static !important; margin: 0 auto 48px !important; }
    .stage { transform: none !important; margin: 0 auto; border-radius: 0 !important; }
  `});

  await page.evaluate(() => document.fonts.ready);
  await new Promise(r => setTimeout(r, 600));

  const stages = await page.$$('.stage');
  console.log('stages found:', stages.length);
  for (let k = 0; k < stages.length; k++) {
    await stages[k].screenshot({ path: `/tmp/audit-0${k + 1}.png` });
    console.log('wrote /tmp/audit-0' + (k + 1) + '.png');
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
