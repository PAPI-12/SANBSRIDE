/* One-off: rasterize the code-built S03 "Where to?" screen art to a 4x PNG. */
const chromium = require('@sparticuz/chromium').default;
const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({
    executablePath: await chromium.executablePath(),
    args: [...chromium.args, '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars'],
    env: Object.assign({}, process.env, { LD_LIBRARY_PATH: '/tmp/nss-stub' }),
    headless: 'shell',
    defaultViewport: { width: 390, height: 872, deviceScaleFactor: 4 },
  });
  const page = await browser.newPage();
  page.on('pageerror', e => console.error('[pageerror]', e.message));
  page.on('requestfailed', r => console.error('[reqfail]', r.url()));
  await page.goto('file:///home/user/SANBSRIDE/slides/s03-whereto-screen.html', { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await new Promise(r => setTimeout(r, 250));
  const el = await page.$('body');
  await el.screenshot({ path: '/tmp/s03-whereto@4x.png' });
  await browser.close();
  console.log('wrote /tmp/s03-whereto@4x.png');
})().catch(e => { console.error(e); process.exit(1); });
