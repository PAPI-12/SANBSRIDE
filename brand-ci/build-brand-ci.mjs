#!/usr/bin/env node
/* SANBS RIDE · Corporate Identity generator.
 *
 *   npm run build:ci        (repository root)
 *
 * Emits brand-ci/index.html + brand-ci/fonts.css from the SAME source of truth
 * the product uses, so the brand sheet can never drift from the app:
 *
 *   • logo artwork paths      SANBS•RIDES/src/design-system/tokens.js (BRAND_ARTWORK)
 *   • palette + contrast      tokens.js (COLORS, CONTRAST_PAIRS, contrastRatio)
 *   • type scale & families   tokens.js (TYPOGRAPHY)
 *   • motion tokens           tokens.js (MOTION)
 *   • wave geometry + fills   SANBS•RIDES/src/components/AuthFlow.jsx, design-system/components.css
 *   • splash choreography     AuthFlow.jsx (hold / exit timings)
 *   • app-icon geometry       SANBS•RIDES/public/brand/sanbs-ride-icon.svg
 *   • webfonts                SANBS•RIDES/dist/assets/*.woff2 (bundled subsets)
 *
 * Everything else on the sheets (clear space, minimum sizes, misuse rules) is
 * brand specification written here once, and CI re-checks that the emitted
 * sheet still embeds the current artwork (scripts/verify-logo.mjs).
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const CI_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(CI_DIR, '..');
const APP_DIR = join(ROOT_DIR, 'SANBS•RIDES');
const DIST_ASSETS = join(APP_DIR, 'dist', 'assets');

const tokens = await import(pathToFileURLShim(join(APP_DIR, 'src', 'design-system', 'tokens.js')));
function pathToFileURLShim(p) { return new URL(`file://${p}`).href; }
const { BRAND_ARTWORK, COLORS, CONTRAST_PAIRS, TYPOGRAPHY, MOTION, contrastRatio } = tokens;

const manifest = [];
const note = (label, value) => { manifest.push(`  ${label.padEnd(26)} ${value}`); return value; };

/* ── exact path bounds (SVG command-aware) ─────────────────────────────── */
const ARG_COUNT = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
function pathBounds(d) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const re = /([MLHVCSQTAZmlhvcsqtaz])|(-?\d*\.?\d+(?:e-?\d+)?)/g;
  let cmd = null, args = [], m;
  const push = (x, y) => {
    if (Number.isFinite(x)) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
    if (Number.isFinite(y)) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  };
  while ((m = re.exec(d))) {
    if (m[1]) { cmd = m[1].toUpperCase(); args = []; continue; }
    args.push(Number(m[2]));
    const need = ARG_COUNT[cmd] ?? 0;
    if (need && args.length === need) {
      if (cmd === 'H') push(args[0], NaN);
      else if (cmd === 'V') push(NaN, args[0]);
      else { push(args[0], args[1]); if (cmd === 'C' || cmd === 'S') { push(args[2], args[3]); push(args[4], args[5]); } if (cmd === 'Q') push(args[2], args[3]); }
      args = cmd === 'M' || cmd === 'L' || cmd === 'C' || cmd === 'S' || cmd === 'Q' || cmd === 'T' || cmd === 'A' ? [] : args.length ? [] : [];
    }
  }
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}
const dropBox = pathBounds(BRAND_ARTWORK.accentDotPath);
const subBox = pathBounds(BRAND_ARTWORK.submarkPath);
const vb = (b, pad = 2) => `${(b.minX - pad).toFixed(2)} ${(b.minY - pad).toFixed(2)} ${(b.width + pad * 2).toFixed(2)} ${(b.height + pad * 2).toFixed(2)}`;
note('drop bounds', `${dropBox.minX.toFixed(1)},${dropBox.minY.toFixed(1)} → ${dropBox.width.toFixed(1)}×${dropBox.height.toFixed(1)}`);
note('submark bounds', `${subBox.minX.toFixed(1)},${subBox.minY.toFixed(1)} → ${subBox.width.toFixed(1)}×${subBox.height.toFixed(1)}`);

/* ── wave geometry, fills and drift, read from the product ─────────────── */
const authFlow = readFileSync(join(APP_DIR, 'src', 'components', 'AuthFlow.jsx'), 'utf8');
const waves = [...authFlow.matchAll(/waveBand\((\d+), (\d+)\)/g)].map((m) => ({ y: Number(m[1]), lift: Number(m[2]) }));
const waveBand = (y, lift) =>
  `M0 ${y} Q 180 ${y - lift} 360 ${y} T 720 ${y} T 1080 ${y} T 1440 ${y} T 1800 ${y} T 2160 ${y} T 2520 ${y} T 2880 ${y} V320 H0 Z`;
const designCss = readFileSync(join(APP_DIR, 'src', 'design.css'), 'utf8');
const block = (selector) => {
  const at = designCss.indexOf(selector);
  if (at < 0) throw new Error(`cannot find ${selector} in design.css`);
  return designCss.slice(at, designCss.indexOf('}', at));
};
const baseWave = block('.auth-stage-wave {');
const baseDrift = Number((baseWave.match(/splash-wave-drift ([\d.]+)s/) || [])[1]);
const driftOf = (cls) => (cls === 'is-slow'
  ? baseDrift
  : Number((block(`.auth-stage-wave.${cls} {`).match(/animation-duration: ([\d.]+)s/) || [])[1] || baseDrift));
const fillOf = (cls) => {
  const rule = cls === 'is-slow'
    ? designCss.match(/\.auth-stage-wave path \{ fill: ([^;}]+)/)
    : designCss.match(new RegExp(`\\.auth-stage-wave\\.${cls} path \\{ fill: ([^;}]+)`));
  return (rule || [])[1]?.trim() || '';
};
const swellSeconds = Number((block('.auth-flow-stage.is-handoff .auth-stage-waves {').match(/stage-swell ([\d.]+)s/) || [])[1]);
const waveSpec = [['is-slow', waves[0]], ['is-mid', waves[1]], ['is-fast', waves[2]]].map(([cls, w]) => ({
  cls, ...w, fill: fillOf(cls), drift: driftOf(cls),
}));
if (waveSpec.some((w) => !w.fill || !w.drift)) throw new Error('wave fills/drifts could not be read from design.css');
note('sea bands', waveSpec.map((w) => `${w.cls} y${w.y}/${w.lift} ${w.fill} ${w.drift}s`).join(' · '));
note('stage swell', `${swellSeconds}s`);

const holdMs = Number((authFlow.match(/holdMs = reduced \? \d+ : (\d+)/) || [])[1]);
const exitMs = Number((authFlow.match(/exitMs = reduced \? \d+ : (\d+)/) || [])[1]);
const reducedHoldMs = Number((authFlow.match(/holdMs = reduced \? (\d+)/) || [])[1]);
note('splash hold / exit', `${holdMs} ms / ${exitMs} ms (reduced motion ${reducedHoldMs} ms)`);

/* ── app-icon geometry, read from the shipped icon ─────────────────────── */
const iconSvg = readFileSync(join(APP_DIR, 'public', 'brand', 'sanbs-ride-icon.svg'), 'utf8');
const iconTile = Number((iconSvg.match(/width="48" height="48" rx="([\d.]+)"/) || [])[1]);
const iconScale = (iconSvg.match(/scale\(([\d.]+)\)/) || [])[1];
note('app icon', `48 grid · corner radius ${iconTile} · mark scale ${iconScale}`);

/* ── colour maths (honest conversions, WCAG ratios from tokens) ────────── */
const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const toCmyk = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const k = 1 - Math.max(r, g, b);
  const c = k === 1 ? 0 : (1 - r - k) / (1 - k);
  const m = k === 1 ? 0 : (1 - g - k) / (1 - k);
  const y = k === 1 ? 0 : (1 - b - k) / (1 - k);
  return [c, m, y, k].map((v) => Math.round(v * 100));
};
const tint = (hex, pct) => {
  const [r, g, b] = hexToRgb(hex);
  const mix = (v) => Math.round(v + (255 - v) * (1 - pct / 100));
  return `#${[mix(r), mix(g), mix(b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
};
const ratio = (fg, bg) => contrastRatio(fg, bg);
const grade = (value, minimum = 4.5) => (value >= 7 ? 'AAA' : value >= minimum ? 'AA' : '—');

const PRIMARY_COLOURS = [
  { name: 'SANBS Red', token: 'accent', hex: COLORS.accent, pantone: 'Pantone 485 C (closest match)', role: 'The blood drop, the SANBS submark, every primary action, the opening sea.' },
  { name: 'Carbon Ink', token: 'ink', hex: COLORS.ink, pantone: 'Pantone Black 6 C (closest match)', role: 'The “ride” wordmark, headings, primary text, the operations console.' },
  { name: 'Cool Canvas', token: 'canvas', hex: COLORS.canvas, pantone: 'No spot — process grey', role: 'Application ground, bento tiles, table fields, sheet backgrounds.' },
  { name: 'Paper White', token: 'paper', hex: COLORS.paper, pantone: 'No spot — uncoated stock', role: 'Cards, modals, the reverse lockup, print collateral.' },
];
note('palette', PRIMARY_COLOURS.map((c) => `${c.name} ${c.hex}`).join(' · '));

/* ── webfonts: reuse the subsets the product already ships ─────────────── */
const FONT_SPECS = [
  ['Inter', 400, 'inter-latin-400-normal'], ['Inter', 500, 'inter-latin-500-normal'],
  ['Inter', 600, 'inter-latin-600-normal'], ['Inter', 700, 'inter-latin-700-normal'],
  ['Inter', 800, 'inter-latin-800-normal'],
  ['Manrope', 700, 'manrope-latin-700-normal'], ['Manrope', 800, 'manrope-latin-800-normal'],
  ['JetBrains Mono', 500, 'jetbrains-mono-latin-500-normal'], ['JetBrains Mono', 600, 'jetbrains-mono-latin-600-normal'],
];
if (!existsSync(DIST_ASSETS)) {
  console.error('✗ No production build found. Run: cd SANBS•RIDES && npm ci && npm run build');
  process.exit(1);
}
const faces = [];
for (const [family, weight, stem] of FONT_SPECS) {
  const file = readdirSync(DIST_ASSETS).find((f) => f.startsWith(stem) && f.endsWith('.woff2'));
  if (!file) { console.error(`✗ Missing bundled font ${stem}*.woff2 — rebuild first.`); process.exit(1); }
  faces.push(`@font-face {
  font-family: '${family}';
  font-style: normal;
  font-weight: ${weight};
  font-display: swap;
  src: url(data:font/woff2;base64,${readFileSync(join(DIST_ASSETS, file)).toString('base64')}) format('woff2');
}`);
}
note('webfonts', `${FONT_SPECS.length} subsets reused from dist/assets`);

/* ── shared svg snippets ───────────────────────────────────────────────── */
const DEFS = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <defs>
    <symbol id="sr-lock" viewBox="0 0 280 180">
      <path class="p-ink" d="${BRAND_ARTWORK.markPath}" fill-rule="evenodd"/>
      <path class="p-red" d="${BRAND_ARTWORK.accentDotPath}" fill-rule="evenodd"/>
      <path class="p-red" d="${BRAND_ARTWORK.submarkPath}" fill-rule="evenodd"/>
    </symbol>
    <symbol id="sr-mark" viewBox="0 0 280 180">
      <path class="p-ink" d="${BRAND_ARTWORK.markPath}" fill-rule="evenodd"/>
      <path class="p-red" d="${BRAND_ARTWORK.accentDotPath}" fill-rule="evenodd"/>
    </symbol>
    <symbol id="sr-drop" viewBox="${vb(dropBox)}">
      <path class="p-red" d="${BRAND_ARTWORK.accentDotPath}" fill-rule="evenodd"/>
    </symbol>
    <symbol id="sr-sub" viewBox="${vb(subBox)}">
      <path class="p-red" d="${BRAND_ARTWORK.submarkPath}" fill-rule="evenodd"/>
    </symbol>
  </defs>
</svg>`;

const use = (symbol, w, vbx, ink, red, title, extraStyle = '') =>
  `<svg class="logo" width="${w}" viewBox="${vbx}" role="img" aria-label="${title}" style="--sr-ink:${ink};--sr-red:${red}${extraStyle}"><use href="#${symbol}"/></svg>`;
const logo = (symbol, w, ink, red, title, extraStyle = '') => use(symbol, w, '0 0 280 180', ink, red, title, extraStyle);
const outline = (d, stroke, w = 1.2, vbx = '0 0 280 180', width = 128) =>
  `<svg width="${width}" viewBox="${vbx}" aria-hidden="true"><path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}"/></svg>`;
const wavesMarkup = () => waveSpec.map((w) =>
  `<svg class="${w.cls}" viewBox="0 0 2880 320" preserveAspectRatio="none" aria-hidden="true"><path d="${waveBand(w.y, w.lift)}"/></svg>`).join('\n        ');
const labelRow = (num, name, right = '') => `
  <div class="label-row">
    <span class="label${num ? ' is-red' : ''}">${num ? num + ' — ' : ''}${name}</span>
    <span class="rule"></span>
    ${right ? `<span class="label">${right}</span>` : ''}
  </div>`;
const bandBg = (hex) =>
  `<svg class="band-bg" preserveAspectRatio="none" aria-hidden="true"><rect width="100%" height="100%" fill="${hex}"/></svg>`;
const iconTileSvg = (size) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 48 48" role="img" aria-label="SANBS RIDE app icon"><rect width="48" height="48" rx="${iconTile}" fill="${COLORS.accent}"/><g transform="translate(5.10 11.79) scale(${iconScale})"><path d="${BRAND_ARTWORK.markPath}" fill="#FFFFFF" fill-rule="evenodd"/><path d="${BRAND_ARTWORK.accentDotPath}" fill="#FFFFFF" fill-rule="evenodd"/></g></svg>`;

/* ── the book ──────────────────────────────────────────────────────────── */
const cover = `
  <section class="band--red ci-cover">
    ${bandBg(COLORS.accent)}
    <div class="cover">
      <div class="cover__row"><span class="label">SANBS RIDE — Corporate Identity</span><span class="label">v1.0 · Gauteng, ZA</span></div>
      <div class="cover__mid">${logo('sr-lock', 460, '#FFFFFF', '#FFFFFF', 'SANBS RIDE')}</div>
      <div class="cover__row"><span class="label">One mark · one sea · one voice</span><span class="label">Sections 01 – 13</span></div>
    </div>
    <div class="cover__waves">${wavesMarkup()}</div>
  </section>`;

const s01 = `
  <section>
    <div class="wrap">
      ${labelRow('01', 'Primary logo', 'SANBS RIDE')}
      <div class="center">
        ${logo('sr-lock', 560, COLORS.ink, COLORS.accent, 'SANBS RIDE primary lockup')}
        <span class="mono-note">“ride” in carbon ink · the original SANBS blood drop on the i · the original SANBS type in red</span>
      </div>
    </div>
  </section>`;

const s02 = `
  <section>
    <div class="wrap">
      ${labelRow('02', 'Secondary logos', 'only when the lockup cannot fit')}
      <div class="quad">
        <div class="quad__cell">${logo('sr-mark', 250, COLORS.ink, COLORS.accent, 'ride mark')}<span class="mono-note">Mark — ride + drop</span></div>
        <div class="quad__cell">${use('sr-drop', 62, vb(dropBox), COLORS.ink, COLORS.accent, 'SANBS blood drop')}<span class="mono-note">Blood drop — original SANBS icon</span></div>
        <div class="quad__cell">${use('sr-sub', 210, vb(subBox), COLORS.ink, COLORS.accent, 'SANBS submark')}<span class="mono-note">Submark — original SANBS type</span></div>
        <div class="quad__cell">${iconTileSvg(84)}<span class="mono-note">App icon — 48 grid · radius ${iconTile}</span></div>
      </div>
    </div>
  </section>`;

const bowlPath = BRAND_ARTWORK.markPath.slice(BRAND_ARTWORK.markPath.lastIndexOf('M 4 136'));
const LOCK_OX = 5.10, LOCK_OY = 11.79, LOCK_SCALE = 0.135;
const DROP_K = 26 / 41.0, DROP_TX = (48 - 31.2 * DROP_K) / 2 - 70.4 * DROP_K, DROP_TY = (48 - 26) / 2;
const gridLines = `
        <g class="construct__grid">${Array.from({ length: 15 }, (_, i) => `<line x1="${i * 20}" y1="0" x2="${i * 20}" y2="180"/>`).join('')}${Array.from({ length: 10 }, (_, i) => `<line x1="0" y1="${i * 20}" x2="280" y2="${i * 20}"/>`).join('')}</g>`;

const sIcon = `
  <section>
    <div class="wrap">
      ${labelRow('03', 'The application icon', 'one icon, every surface')}
      <p class="prose" style="margin-bottom:56px">Every surface of the product — browser tab, home screen,
        store listing, team apps, relay docs — carries the same icon: the SANBS Crimson squircle with the
        white lockup inside. Below 48 px the lockup loses its counters, so the tab switches to the drop micro:
        same tile, same red, the blood drop alone.</p>
      <div class="iconfigs">
        <div class="iconfig">
          <svg viewBox="-5 -7 58 62" width="280" role="img" aria-label="icon construction on the 48 grid">
            <g class="construct__grid">
              ${Array.from({ length: 13 }, (_, i) => `<line x1="${i * 4}" y1="0" x2="${i * 4}" y2="48"/>`).join('')}
              ${Array.from({ length: 13 }, (_, i) => `<line x1="0" y1="${i * 4}" x2="48" y2="${i * 4}"/>`).join('')}
            </g>
            <rect x="0" y="0" width="48" height="48" rx="${iconTile}" fill="none" stroke="${COLORS.ink}" stroke-width=".7"/>
            <rect class="space-frame" x="${LOCK_OX}" y="${LOCK_OY}" width="${(280 * LOCK_SCALE).toFixed(1)}" height="${(180 * LOCK_SCALE).toFixed(1)}"/>
            <g transform="translate(${LOCK_OX} ${LOCK_OY}) scale(${LOCK_SCALE})">
              <path d="${BRAND_ARTWORK.markPath}" fill="${COLORS.ink}" fill-rule="evenodd"/>
              <path d="${BRAND_ARTWORK.accentDotPath}" fill="${COLORS.accent}" fill-rule="evenodd"/>
              <path d="${BRAND_ARTWORK.submarkPath}" fill="${COLORS.accent}" fill-rule="evenodd"/>
            </g>
            <text class="construct__note" x="0" y="-2.4">48-unit grid · radius ${iconTile}</text>
            <text class="construct__note" x="${LOCK_OX}" y="${(LOCK_OY + 180 * LOCK_SCALE + 5).toFixed(1)}">lockup 37.8 × 24.3 at (5.10, 11.79)</text>
          </svg>
          <span class="mono-note">construction — radius ${iconTile} = 23.5% of the side · lockup 78.75% of tile width</span>
        </div>
        <div class="iconfig">
          <svg viewBox="-5 -7 58 62" width="280" role="img" aria-label="maskable safe zone">
            <rect x="0" y="0" width="48" height="48" fill="${COLORS.accent}"/>
            <circle cx="24" cy="24" r="19.2" fill="none" stroke="#FFFFFF" stroke-width=".6" stroke-dasharray="2 1.6"/>
            <g transform="translate(${LOCK_OX} ${LOCK_OY}) scale(${LOCK_SCALE})">
              <path d="${BRAND_ARTWORK.markPath}" fill="#FFFFFF" fill-rule="evenodd"/>
              <path d="${BRAND_ARTWORK.accentDotPath}" fill="#FFFFFF" fill-rule="evenodd"/>
              <path d="${BRAND_ARTWORK.submarkPath}" fill="#FFFFFF" fill-rule="evenodd"/>
            </g>
            <text x="24" y="46.2" text-anchor="middle" style="font:600 3px var(--mono);fill:rgba(255,255,255,.85);letter-spacing:.3px">80% SAFE ZONE</text>
          </svg>
          <span class="mono-note">maskable — full-bleed crimson, lockup inside the 80% safe circle</span>
        </div>
        <div class="iconfig">
          <div class="ladder">
            ${[96, 64, 48].map((n) => `<span class="ladder__cell">${iconTileSvg(n)}<span class="mono-note">${n}</span></span>`).join('')}
            ${[32, 16].map((n) => `<span class="ladder__cell"><svg width="${n}" height="${n}" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="${iconTile}" fill="${COLORS.accent}"/><g transform="translate(${DROP_TX.toFixed(2)} ${DROP_TY.toFixed(2)}) scale(${DROP_K.toFixed(4)})"><path d="${BRAND_ARTWORK.accentDotPath}" fill="#FFFFFF" fill-rule="evenodd"/></g></svg><span class="mono-note">${n} · micro</span></span>`).join('')}
          </div>
          <span class="mono-note">size ladder, actual pixels — below 48 px use the drop micro</span>
        </div>
      </div>
      <div class="icon-usage">
        ${[['Browser tab 16 / 32 px', 'icon-16.png · icon-32.png — drop micro'],
           ['Favicon & tab ≥ 48 px', 'favicon.svg — vector squircle, scales lossless'],
           ['iOS home screen', 'apple-touch-icon.png — 180 × 180'],
           ['Android & PWA install', 'icon-192.png · icon-512.png'],
           ['Round / masked launchers', 'icon-512-maskable.png — full-bleed'],
           ['Team apps & relay docs', 'the same family, copied by the packager']].map(([k, v]) =>
          `<div class="icon-usage__row"><span class="mono-note">${k}</span><span class="mono-note" style="color:var(--ink)">${v}</span></div>`).join('\n        ')}
      </div>
    </div>
  </section>`;

const s03 = `
  <section>
    <div class="wrap">
      ${labelRow('04', 'Construction', 'the lockup as an equation')}
      <div class="equation">
        <div class="equation__term">${outline(BRAND_ARTWORK.markPath, COLORS.ink)}<span class="equation__cap">“ride” — the journey</span></div>
        <span class="equation__op">+</span>
        <div class="equation__term">${outline(BRAND_ARTWORK.accentDotPath, COLORS.accent, 1.5, vb(dropBox), 36)}<span class="equation__cap">the drop — original<br/>SANBS icon</span></div>
        <span class="equation__op">=</span>
        <div class="equation__term">${logo('sr-mark', 128, COLORS.ink, COLORS.accent, 'the mark')}<span class="equation__cap">the mark</span></div>
        <span class="equation__op">+</span>
        <div class="equation__term">${use('sr-sub', 112, vb(subBox), COLORS.ink, COLORS.accent, 'SANBS submark')}<span class="equation__cap">SANBS — original type</span></div>
        <span class="equation__op">=</span>
        <div class="equation__term">${logo('sr-lock', 168, COLORS.ink, COLORS.accent, 'primary lockup')}<span class="equation__cap">primary lockup</span></div>
      </div>
      <div class="grids">
        <div class="gridpanel gridpanel--light">
          <svg viewBox="0 0 280 180" width="100%" role="img" aria-label="mark construction grid">${gridLines}
            <path d="${BRAND_ARTWORK.markPath}" fill="${COLORS.ink}" fill-rule="evenodd"/>
            <path d="${BRAND_ARTWORK.accentDotPath}" fill="${COLORS.accent}" fill-rule="evenodd"/>
            <line class="construct__guide" x1="0" y1="128" x2="280" y2="128"/>
            <line class="construct__guide" x1="0" y1="6" x2="280" y2="6"/>
            <line class="construct__guide" x1="72" y1="0" x2="72" y2="180"/>
            <line class="construct__guide" x1="100" y1="0" x2="100" y2="180"/>
            <text class="construct__note" x="4" y="124">baseline y=128</text>
            <text class="construct__note" x="104" y="16">i-stem 28</text>
          </svg>
        </div>
        <div class="gridpanel gridpanel--ink">
          <svg viewBox="0 0 280 180" width="100%" role="img" aria-label="mark on carbon grid">${gridLines}
            <path d="${BRAND_ARTWORK.markPath}" fill="#FFFFFF" fill-rule="evenodd"/>
            <path d="${BRAND_ARTWORK.accentDotPath}" fill="${COLORS.accentBright}" fill-rule="evenodd"/>
            <text class="construct__note" x="4" y="172">field 280 × 180</text>
          </svg>
        </div>
      </div>

      <div class="bowl">
        <div class="bowl__fig">
          <svg viewBox="-6 126 112 60" width="300" role="img" aria-label="the bowl beneath the r and i">
            <path d="${bowlPath}" fill="none" stroke="${COLORS.accent}" stroke-width="1.6"/>
            <line class="construct__guide" x1="70" y1="126" x2="70" y2="184"/>
            <line class="construct__guide" x1="102" y1="126" x2="102" y2="184"/>
            <text class="construct__note" x="66" y="124">the drop’s column</text>
          </svg>
        </div>
        <div class="bowl__why">
          <span class="label is-red">Why the half-circle is there</span>
          <p class="prose" style="margin-top:16px"><b style="color:var(--ink)">Narrative —</b> the drop on the i is
            the gift; the bowl directly beneath that same column is what receives it: SANBS, the centres and the
            volunteer chain that catch every donation and carry it on. In the splash the same idea moves —
            the drop falls, the sea answers.
            <b style="color:var(--ink)">Human —</b> an upward arc is a smile; free donor transport is hospitality,
            and this is the only curve in the wordmark that is not a letter.
            <b style="color:var(--ink)">Optical —</b> “ride” is top-heavy against the tall d; the bowl gives the
            mark a base, locks r and i into one unit, and answers the e’s curve so the lockup closes as one
            gesture. Remove it and the mark loses its floor and its story.</p>
        </div>
      </div>
      <p class="prose" style="margin-top:56px">Drawn on a 280 × 180 unit field. The wordmark sits on baseline y = 128 with its ascender
        at y = 6; the i-stem is a 28-unit column from x = 72 to x = 100. The blood drop is centred on that column and floats
        clear of it — the gap is part of the mark. Never close it, never redraw the artwork: every file ships from these paths.</p>
    </div>
  </section>`;

const s04 = `
  <section class="band--canvas">
    ${bandBg(COLORS.canvas)}
    <div class="wrap">
      ${labelRow('05', 'Clear space & minimum size', '')}
      <div class="center" style="gap:44px">
        <svg viewBox="-52 -46 384 272" width="540" role="img" aria-label="clear space diagram">
          <rect class="space-frame" x="-28" y="-28" width="336" height="236"/>
          <path d="${BRAND_ARTWORK.markPath}" fill="${COLORS.ink}" fill-rule="evenodd"/>
          <path d="${BRAND_ARTWORK.accentDotPath}" fill="${COLORS.accent}" fill-rule="evenodd"/>
          <path d="${BRAND_ARTWORK.submarkPath}" fill="${COLORS.accent}" fill-rule="evenodd"/>
          <line class="space-dim" x1="-28" y1="-38" x2="308" y2="-38"/>
          <path class="space-head" d="M-28 -38 l7 -3 v6 Z M308 -38 l-7 -3 v6 Z"/>
          <line class="space-dim" x1="-42" y1="-28" x2="-42" y2="208"/>
          <path class="space-head" d="M-42 -28 l-3 7 h6 Z M-42 208 l-3 -7 h6 Z"/>
          <text class="measure" x="118" y="-44">lockup + x each side</text>
          <text class="measure" x="-40" y="96" transform="rotate(-90 -40 96)">lockup + x each side</text>
          <text class="measure" x="316" y="-20">x</text>
          <text class="measure" x="316" y="204">x</text>
        </svg>
        <span class="mono-note">x = width of the i-stem = 28 units ≈ 10% of lockup width — keep it clear of type, rules, photography and chrome</span>
      </div>
      <div class="minsizes">
        <div class="quad__cell">${logo('sr-lock', 120, COLORS.ink, COLORS.accent, 'minimum lockup')}<span class="mono-note">lockup — 120 px / 32 mm</span></div>
        <div class="quad__cell">${logo('sr-mark', 64, COLORS.ink, COLORS.accent, 'minimum mark')}<span class="mono-note">mark — 64 px / 18 mm</span></div>
        <div class="quad__cell">${use('sr-drop', 24, vb(dropBox), COLORS.ink, COLORS.accent, 'minimum drop')}<span class="mono-note">drop — 24 px / 7 mm</span></div>
      </div>
    </div>
  </section>`;

const s05 = `
  <section>
    <div class="wrap wrap--tight">${labelRow('06', 'Logo variants', 'three grounds, never a fourth')}</div>
    <div class="split">
      <div class="split__panel split__panel--paper">${logo('sr-lock', 300, COLORS.ink, COLORS.accent, 'lockup on paper')}<span class="split__tag">on paper — primary</span></div>
      <div class="split__panel split__panel--ink">${bandBg(COLORS.ink)}${logo('sr-lock', 230, '#FFFFFF', COLORS.accentBright, 'lockup on carbon')}<span class="split__tag">on carbon — operations</span></div>
      <div class="split__panel split__panel--red">${bandBg(COLORS.accent)}${logo('sr-lock', 230, '#FFFFFF', '#FFFFFF', 'reverse lockup')}<span class="split__tag">on SANBS red — reverse</span></div>
    </div>
  </section>`;

const s06 = `
  <section>
    <div class="wrap">
      ${labelRow('07', 'Colour palette', 'Pantone ≈ closest match')}
      <div class="chips">
        ${PRIMARY_COLOURS.map((c) => {
          const [r, g, b] = hexToRgb(c.hex);
          const [cc, mm, yy, kk] = toCmyk(c.hex);
          return `<div class="chipcol">
          <div class="chipcol__swatch" style="background:${c.hex}"></div>
          <div class="chipcol__name">${c.name}</div>
          <div class="chipcol__specs">
            <div><span>HEX</span><b>${c.hex}</b></div>
            <div><span>RGB</span><b>${r}, ${g}, ${b}</b></div>
            <div><span>CMYK</span><b>${cc}, ${mm}, ${yy}, ${kk}</b></div>
            <div><span>PANTONE</span><b>${c.pantone.split(' (')[0]}</b></div>
            <div><span>TOKEN</span><b>--${c.token}</b></div>
          </div>
        </div>`;
        }).join('\n        ')}
      </div>
      <div class="fans">
        <div class="fan">
          <span class="fan__title">SANBS red — tints</span>
          ${[100, 80, 60, 40, 20].map((p) => `<div class="fan__card" style="background:${tint(COLORS.accent, p)};color:${p >= 60 ? '#FFFFFF' : COLORS.ink}">${p}% · ${tint(COLORS.accent, p)}</div>`).join('\n          ')}
        </div>
        <div class="fan">
          <span class="fan__title">Carbon ink — tints</span>
          ${[100, 80, 60, 40, 20].map((p) => `<div class="fan__card" style="background:${tint(COLORS.ink, p)};color:${p >= 60 ? '#FFFFFF' : COLORS.ink}">${p}% · ${tint(COLORS.ink, p)}</div>`).join('\n          ')}
        </div>
      </div>
      <div class="status-row">
        ${[['ok', COLORS.ok], ['warn', COLORS.warn], ['info', COLORS.info], ['violet', COLORS.violet], ['danger', COLORS.danger], ['route', COLORS.accentRoute], ['bright', COLORS.accentBright]].map(([n, h]) =>
          `<span class="mono-note"><span class="dot" style="background:${h}"></span>${n} ${h}</span>`).join('\n        ')}
        <span class="mono-note" style="opacity:.75">status & system colours — never brand carriers</span>
      </div>
    </div>
  </section>`;

const contrastPicks = [
  ['#FFFFFF', COLORS.accent], [COLORS.accentBright, COLORS.ink], [COLORS.ink, COLORS.paper],
  [COLORS.muted, COLORS.paper], ['#FFFFFF', COLORS.ink],
];
const s07 = `
  <section class="band--ink">
    ${bandBg(COLORS.ink)}
    <div class="wrap">
      ${labelRow('08', 'Accessibility', 'WCAG 2.1 · computed from tokens')}
      <div class="contrast">
        <div>
          <span class="label is-red">The pairings that carry text</span>
          <div class="contrast__display">Contrast that<br/>communicates.</div>
          <p class="prose">White on SANBS Red opens every journey; ink on paper carries the working day.
            Every ratio below is computed by the same contrastRatio() the product ships —
            nothing on this page is eyeballed.</p>
        </div>
        <div>
          ${contrastPicks.map(([fg, bg]) => {
            const pair = CONTRAST_PAIRS.find((p) => p.fg === fg && p.bg === bg);
            const value = ratio(fg, bg);
            const g = grade(value);
            return `<div class="contrast__row">
            <span class="contrast__aa" style="background:${bg};color:${fg}">Aa</span>
            <span class="contrast__meta"><span class="mono-note" style="color:rgba(255,255,255,.7)">${pair ? pair.label : `${fg} on ${bg}`}</span><span class="mono-note">${fg} · ${bg}</span></span>
            <span class="contrast__ratio">${value.toFixed(2)}:1</span>
            <span class="contrast__grade${g === 'AAA' ? ' is-aaa' : ''}">${g}</span>
          </div>`;
          }).join('\n          ')}
        </div>
      </div>
    </div>
  </section>`;

const callout = (style, text, elbow) => `<span class="callout" style="${style}">${text}<i class="${elbow}"></i></span>`;
const s08 = `
  <section>
    <div class="wrap">
      ${labelRow('09', 'Typography', 'three families, one voice')}
      <div class="specrow">
        <div>
          <span class="label is-red">Primary typeface</span>
          <div class="specrow__name">Manrope<br/>ExtraBold</div>
          <div class="specrow__rule"></div>
          <p class="prose">Geometric humanist with a high x-height and a confident stance. It greets
            donors, sets KPI figures and page titles, and carries the wordmark itself.
            Weights 700 & 800 · tracking −0.045em → −0.02em.</p>
        </div>
        <div class="specimen-aa">
          <span class="aa">Aa</span>
          ${callout('top:16px;right:4%', 'geometric humanist · high x-height', 'h')}
          ${callout('bottom:20px;left:12%', 'tight tracking · flat terminals', 'v')}
        </div>
      </div>
      <div class="specrow">
        <div>
          <span class="label is-red">Secondary typeface</span>
          <div class="specrow__name">Inter</div>
          <div class="specrow__rule"></div>
          <p class="prose">The neutral screen grotesque: body prose, forms, navigation labels, tables
            and buttons. Quiet on purpose, so the display face and the red carry the personality.
            Weights 400 → 700 · tracking −0.015em → 0em.</p>
        </div>
        <div class="specimen-aa">
          <span class="aa is-inter">Aa</span>
          ${callout('top:16px;right:4%', 'neutral screen grotesque', 'h')}
          ${callout('bottom:20px;left:12%', 'excellent legibility at 13–15 px', 'v')}
        </div>
      </div>
      <div class="specrow">
        <div>
          <span class="label is-red">Recording voice</span>
          <div class="specrow__name">JetBrains<br/>Mono</div>
          <div class="specrow__rule"></div>
          <p class="prose">The machine voice of the product: booking references, telemetry labels,
            breadcrumbs and uppercase micro-kickers, tracked +0.07em → +0.24em.
            Weights 500 & 600. It also annotates every section of this manual.</p>
        </div>
        <div class="specimen-aa">
          <span class="aa is-mono">Aa</span>
          ${callout('top:16px;right:4%', 'monospaced · reference codes', 'h')}
          ${callout('bottom:20px;left:12%', 'uppercase micro kickers', 'v')}
        </div>
      </div>
    </div>
    <div class="manifesto">${bandBg(COLORS.accent)}<span class="manifesto__text">Three families. One voice. Every window in sync.</span></div>
  </section>`;

const SCALE_SAMPLES = {
  '--fs-3xl': 'Hi Thabo — your ride is confirmed',
  '--fs-2xl': 'Morning, Sister Khumalo',
  '--fs-xl': 'Book a donor ride',
  '--fs-lg': 'Outbound trips today',
  '--fs-md': 'Pickup 07:40 · Ward 12 clinic',
  '--fs-body': 'The driver is ten minutes away and the cooler is packed.',
  '--fs-sm': 'Confirm your pickup window',
  '--fs-caption': 'Booking reference appears on the receipt',
  '--fs-label': 'SR-261128-008 · OUTBOUND',
};
const familyName = (id) => (id === 'display' ? 'Manrope' : id === 'font' ? 'Inter' : 'JetBrains Mono');
const familyStack = (id) => (id === 'display' ? 'var(--display)' : id === 'font' ? 'var(--font)' : 'var(--mono)');
const s09 = `
  <section>
    <div class="wrap">
      ${labelRow('10', 'Type scale', 'straight from the product tokens')}
      <div>
        ${TYPOGRAPHY.scale.map((s) => `
        <div class="scale-row">
          <span style="font-family:${familyStack(s.family)};font-weight:${s.weight};font-size:${s.sizePx}px;line-height:${s.lineHeight};letter-spacing:${s.tracking}">${SCALE_SAMPLES[s.token]}</span>
          <span class="scale-row__meta"><b>${s.token}</b> · ${s.sizePx}/${s.lineHeight} · ${s.weight} · ${familyName(s.family)} · ${s.tracking}</span>
        </div>`).join('')}
      </div>
    </div>
  </section>`;

const s10 = `
  <section class="band--red">
    ${bandBg(COLORS.accent)}
    <div class="wrap wrap--tight">${labelRow('', '11 — The SANBS sea & opening motion', 'waves only — no heartbeat')}</div>
    <div class="sea-specs">
      ${waveSpec.map((w) => `<span class="mono-note">${w.cls.replace('is-', '')} · y${w.y} lift ${w.lift} · ${w.fill} · ${w.drift}s</span>`).join('\n      ')}
    </div>
    <div class="sea">${wavesMarkup()}</div>
    <div class="beat">
      <span><b>0 ms</b> — drop falls onto the i</span>
      <span><b>impact</b> — two ripple rings</span>
      <span><b>${holdMs} ms</b> — hold on solid red</span>
      <span><b>+${exitMs} ms</b> — exit, sea swells ${swellSeconds}s</span>
      <span><b>+450 ms</b> — sign-in card enters</span>
    </div>
  </section>`;

const s11 = `
  <section>
    <div class="wrap">
      ${labelRow('12', 'Misuse', 'protect the mark')}
      <div class="donts">
        <div class="dont"><div class="dont__stage"><svg class="stage-bg" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="mis-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${COLORS.accent}"/><stop offset="1" stop-color="${COLORS.accentDeep}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#mis-grad)"/></svg>${logo('sr-lock', 140, '#FFFFFF', '#FFFFFF', 'misuse gradient')}</div><span class="dont__cap">no gradients behind the opening logo — solid red only</span></div>
        <div class="dont"><div class="dont__stage">${logo('sr-lock', 140, COLORS.ink, COLORS.ink, 'misuse recolour')}</div><span class="dont__cap">never recolour the drop into the wordmark</span></div>
        <div class="dont"><div class="dont__stage">${logo('sr-lock', 140, COLORS.ink, COLORS.accent, 'misuse stretch', ';transform:scaleX(1.4)')}</div><span class="dont__cap">never stretch, squash or rotate the lockup</span></div>
        <div class="dont"><div class="dont__stage" style="background:${COLORS.ink}">${logo('sr-lock', 140, COLORS.ink, COLORS.ink, 'misuse ink on ink')}</div><span class="dont__cap">never ink on ink, or on busy photography</span></div>
        <div class="dont"><div class="dont__stage">${logo('sr-lock', 140, COLORS.ink, COLORS.accent, 'misuse effects', ';filter:drop-shadow(0 4px 0 #D42127)')}</div><span class="dont__cap">no shadows, outlines or effects on the mark</span></div>
        <div class="dont"><div class="dont__stage"><svg width="140" viewBox="0 0 280 180" aria-hidden="true"><path d="${BRAND_ARTWORK.markPath}" fill="${COLORS.ink}" fill-rule="evenodd"/><path d="${BRAND_ARTWORK.accentDotPath}" fill="${COLORS.accent}" fill-rule="evenodd" transform="translate(34,-26)"/></svg></div><span class="dont__cap">never lift the drop off the i</span></div>
      </div>
    </div>
  </section>`;

const s12 = `
  <section>
    <div class="wrap">
      ${labelRow('13', 'In application', 'the mark at work')}
      <div class="apps">
        <div class="app">
          <div class="app__stage app__stage--splash">${logo('sr-lock', 140, '#FFFFFF', '#FFFFFF', 'splash')}<div class="app__waves">${wavesMarkup()}</div></div>
          <span class="app__cap">opening splash — solid red, white lockup, live sea</span>
        </div>
        <div class="app">
          <div class="app__stage"><div class="app__bar">${logo('sr-mark', 72, COLORS.ink, COLORS.accent, 'light header')}<span class="pill"></span></div></div>
          <span class="app__cap">light header — mark only</span>
        </div>
        <div class="app">
          <div class="app__stage"><div class="app__bar app__bar--ink">${logo('sr-mark', 72, '#FFFFFF', COLORS.accentRoute, 'console header')}<span class="pill"></span></div></div>
          <span class="app__cap">carbon ops console — route red</span>
        </div>
        <div class="app">
          <div class="app__stage">${iconTileSvg(76)}</div>
          <span class="app__cap">PWA tile & favicon</span>
        </div>
      </div>
    </div>
  </section>`;

const colophon = `
  <section class="band--ink">
    ${bandBg(COLORS.ink)}
    <div class="colophon">
      ${logo('sr-lock', 260, '#FFFFFF', COLORS.accentBright, 'SANBS RIDE')}
      <span class="mono-note">generated from SANBS•RIDES/src/design-system/tokens.js — artwork, palette, type scale and motion read at build time</span>
      <span class="mono-note">brand gate: npm run brand:verify · v1.0 · 2026 · SANBS · Gauteng, ZA</span>
    </div>
  </section>`;

const cssText = readFileSync(join(CI_DIR, 'ci.css'), 'utf8');
const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="SANBS RIDE corporate identity — logo system, construction, colour, typography, motion and applications. Self-contained single file." />
    <title>SANBS RIDE · Corporate Identity</title>
    <style>
${cssText}
${faces.join('\n')}
      .p-ink { fill: var(--sr-ink, currentColor); }
      .p-red { fill: var(--sr-red, #D42127); }
    </style>
  </head>
  <body>
    ${DEFS}
    <div class="book">
      ${cover}
      ${s01}
      ${s02}
      ${sIcon}
      ${s03}
      ${s04}
      ${s05}
      ${s06}
      ${s07}
      ${s08}
      ${s09}
      ${s10}
      ${s11}
      ${s12}
      ${colophon}
    </div>
    <div class="toolbar no-print">SANBS RIDE · CI v1.0 · <a href="javascript:window.print()">Print / save as PDF</a></div>
  </body>
</html>
`;

writeFileSync(join(CI_DIR, 'index.html'), html);
console.log('SANBS RIDE · Corporate Identity generated → brand-ci/index.html (self-contained)');
console.log(manifest.join('\n'));
