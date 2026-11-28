import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRAND_ARTWORK, COLORS } from '../src/design-system/tokens.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.ok(buf.subarray(0, 8).equals(pngSig), `${filePath} has valid PNG signature`);
  assert.equal(buf.subarray(12, 16).toString('ascii'), 'IHDR', `${filePath} contains IHDR chunk`);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function collectFiles(dir, exts, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, exts, out);
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

// 1. Validate BRAND_ARTWORK geometry & pointed blood drop on "i"
assert.equal(BRAND_ARTWORK.viewBox, '0 0 280 180', 'BRAND_ARTWORK viewBox must match 280x180 lockup');
assert.ok(Math.abs(BRAND_ARTWORK.aspectRatio - 280 / 180) < 0.0001, 'aspectRatio matches 280/180');
assert.ok(BRAND_ARTWORK.markPath.length > 200, 'markPath defines geometric ride + smile vector');
assert.ok(
  BRAND_ARTWORK.accentDotPath.startsWith('M 86.43') && (BRAND_ARTWORK.accentDotPath.match(/C/g) || []).length > 20,
  'accentDotPath defines the original SANBS intertwined-hearts droplet over the i'
);
assert.ok(BRAND_ARTWORK.submarkPath.length > 200, 'submarkPath defines SANBS vector glyphs');

// 2. Validate all listed brand deliverables exist and match canonical paths
for (const relUrl of BRAND_ARTWORK.files) {
  const filePath = path.join(publicDir, relUrl.replace(/^\//, ''));
  assert.ok(fs.existsSync(filePath), `Brand asset exists: ${relUrl}`);
  assert.ok(fs.statSync(filePath).size > 0, `Brand asset non-empty: ${relUrl}`);
}

const svgBrandFiles = [
  'favicon.svg',
  'brand/sanbs-ride-icon.svg',
  'brand/sanbs-ride-mark.svg',
  'brand/sanbs-ride-mark-ink.svg',
  'brand/sanbs-ride-mark-red.svg',
  'brand/sanbs-ride-mark-white.svg',
];

for (const rel of svgBrandFiles) {
  const content = fs.readFileSync(path.join(publicDir, rel), 'utf8');
  assert.ok(content.includes('<svg ') && content.includes('</svg>'), `${rel} is valid SVG wrapper`);
  assert.ok(content.includes(BRAND_ARTWORK.markPath), `${rel} embeds canonical markPath`);
  assert.ok(content.includes(BRAND_ARTWORK.accentDotPath), `${rel} embeds blood-drop accentDotPath`);
  assert.ok(content.includes(BRAND_ARTWORK.submarkPath), `${rel} embeds canonical submarkPath`);
  assert.ok(content.includes('fill-rule="evenodd"'), `${rel} declares fill-rule="evenodd"`);
}

const dropIcon = fs.readFileSync(path.join(publicDir, 'brand/sanbs-ride-icon-drop.svg'), 'utf8');
assert.ok(dropIcon.includes(BRAND_ARTWORK.accentDotPath) && !dropIcon.includes(BRAND_ARTWORK.markPath),
  'micro icon carries the blood drop alone — the lockup is illegible below 48 px');
const maskIcon = fs.readFileSync(path.join(publicDir, 'brand/sanbs-ride-icon-maskable.svg'), 'utf8');
assert.ok(maskIcon.includes(BRAND_ARTWORK.markPath) && !maskIcon.includes('rx='),
  'maskable icon is full-bleed with the lockup inside the 80% safe zone');
for (const [png, dim] of [['brand/icon-16.png', 16], ['brand/icon-32.png', 32], ['brand/icon-48.png', 48],
  ['brand/icon-96.png', 96], ['brand/icon-192.png', 192], ['brand/icon-512.png', 512],
  ['brand/icon-512-maskable.png', 512]]) {
  assert.deepEqual(readPngDimensions(path.join(publicDir, png)), { width: dim, height: dim }, `${png} is ${dim}×${dim}`);
}
const manifestIcons = JSON.parse(fs.readFileSync(path.join(publicDir, 'manifest.webmanifest'), 'utf8')).icons;
assert.ok(manifestIcons.some((i) => i.purpose === 'maskable'), 'PWA manifest ships a maskable icon');
for (const icon of manifestIcons) {
  assert.ok(fs.existsSync(path.join(publicDir, icon.src.replace(/^\//, ''))), `manifest icon exists: ${icon.src}`);
}

assert.equal(
  fs.readFileSync(path.join(publicDir, 'favicon.svg'), 'utf8'),
  fs.readFileSync(path.join(publicDir, 'brand/sanbs-ride-icon.svg'), 'utf8'),
  'favicon.svg stays synced with brand/sanbs-ride-icon.svg'
);

assert.ok(
  fs.readFileSync(path.join(publicDir, 'brand/sanbs-ride-mark.svg'), 'utf8').includes(COLORS.accent),
  'Primary mark uses SANBS Crimson blood drop'
);
assert.ok(
  fs.readFileSync(path.join(publicDir, 'brand/sanbs-ride-icon.svg'), 'utf8').includes(COLORS.accent),
  'App icon squircle uses solid SANBS Crimson #D42127 with pure white lockup'
);

// 3. Validate raster PNG icons (Apple touch icon 180x180 & master 1200x1200)
const touchIconDims = readPngDimensions(path.join(publicDir, 'brand/apple-touch-icon.png'));
assert.deepEqual(touchIconDims, { width: 180, height: 180 }, 'apple-touch-icon.png is 180x180');

const masterDims = readPngDimensions(path.join(publicDir, 'brand/sanbs-ride-logo-redesign.png'));
assert.deepEqual(masterDims, { width: 1200, height: 1200 }, 'sanbs-ride-logo-redesign.png is 1200x1200');

// 4. Validate first-screen (splash + auth) & header integration + zero legacy logo residue
const authFlowSrc = fs.readFileSync(path.join(rootDir, 'src/components/AuthFlow.jsx'), 'utf8');
assert.ok(authFlowSrc.includes('<BrandMark size={92} tone="white" showSubmark'), 'Splash screen showcases all-white BrandMark on SANBS Red');
assert.ok(authFlowSrc.includes('AuthStageWaves') && authFlowSrc.includes('auth-splash-dropfall'), 'Auth stage renders shared heartbeat waves and the falling SANBS droplet');
assert.ok(!authFlowSrc.includes('<h1>RIDE</h1>'), 'Splash screen avoids duplicate RIDE heading beneath new logo');

const sharedSrc = fs.readFileSync(path.join(rootDir, 'src/components/Shared.jsx'), 'utf8');
assert.ok(!sharedSrc.includes('brand-word">RIDE<'), 'SanbsBrand avoids duplicate RIDE wordmark beside new lockup');

const designCssSrc = fs.readFileSync(path.join(rootDir, 'src/design.css'), 'utf8');
const splashBlock = designCssSrc.slice(designCssSrc.indexOf('.auth-splash-screen {'), designCssSrc.indexOf('.auth-splash-hint:hover'));
const minimalShellBlock = designCssSrc.slice(designCssSrc.indexOf('.auth-minimal-shell {'), designCssSrc.indexOf('.auth-minimal-stack {'));
assert.ok(!splashBlock.includes('gradient('), 'Splash screen uses solid color background with zero gradients');
assert.ok(!minimalShellBlock.includes('gradient('), 'Auth shell uses solid color background with zero gradients');
assert.ok(/\.app-root\.is-auth-flow \{[\s\S]{0,220}?background: var\(--accent\);/.test(designCssSrc), 'Shared auth stage uses solid SANBS Red background');
assert.ok(designCssSrc.includes('.auth-flow-stage {') && designCssSrc.includes('.auth-stage-waves {'), 'One continuous red sea stage carries both auth screens seamlessly');

for (const file of [
  ...collectFiles(path.join(rootDir, 'src'), ['.js', '.jsx', '.css']),
  ...collectFiles(publicDir, ['.svg']),
]) {
  const txt = fs.readFileSync(file, 'utf8');
  assert.ok(!txt.includes('76.02 100'), `Legacy viewBox 76.02 100 removed from ${path.relative(rootDir, file)}`);
}

/* The corporate-identity sheet is generated from this same source of truth
   (brand-ci/build-brand-ci.mjs). If it exists, it must still embed the current
   artwork, palette and sea — a stale brand sheet fails the brand gate. */
const ciSheetPath = path.resolve(rootDir, '..', 'brand-ci', 'index.html');
if (fs.existsSync(ciSheetPath)) {
  const ci = fs.readFileSync(ciSheetPath, 'utf8');
  assert.ok(ci.includes(BRAND_ARTWORK.markPath), 'brand-ci sheet embeds the current ride wordmark path');
  assert.ok(ci.includes(BRAND_ARTWORK.accentDotPath), 'brand-ci sheet embeds the current blood-drop path');
  assert.ok(ci.includes(BRAND_ARTWORK.submarkPath), 'brand-ci sheet embeds the current SANBS submark path');
  assert.ok(ci.includes(BRAND_ARTWORK.viewBox), 'brand-ci sheet keeps the 0 0 280 180 artwork field');
  for (const hex of ['#D42127', '#0A0B0D', '#ECEEF2']) {
    assert.ok(ci.toLowerCase().includes(hex.toLowerCase()), `brand-ci sheet carries ${hex}`);
  }
  assert.ok((ci.match(/<section/g) || []).length >= 13, 'brand-ci sheet holds every section of the book');
  assert.ok(!ci.includes('<link'), 'brand-ci sheet is self-contained (no external stylesheets)');
  assert.ok(ci.includes('data:font/woff2;base64'), 'brand-ci sheet embeds its webfonts');
  assert.ok(!/<section[^>]*style="[^"]*gradient/.test(ci), 'brand-ci sections carry no gradient background');
}

/* The Figma kit is generated from the same tokens; if it exists it must carry
   the current artwork so a stale kit can never masquerade as the brand. */
const figmaCodePath = path.resolve(rootDir, '..', 'figma', 'plugin', 'code.js');
if (fs.existsSync(figmaCodePath)) {
  const kit = fs.readFileSync(figmaCodePath, 'utf8');
  assert.ok(kit.includes(BRAND_ARTWORK.markPath), 'figma kit embeds the current ride wordmark path');
  assert.ok(kit.includes(BRAND_ARTWORK.accentDotPath), 'figma kit embeds the current blood-drop path');
  assert.ok(kit.includes(BRAND_ARTWORK.submarkPath), 'figma kit embeds the current SANBS submark path');
  const kitSvg = fs.readFileSync(path.resolve(rootDir, '..', 'figma', 'svg', '01-logo-lockup.svg'), 'utf8');
  assert.ok(kitSvg.includes('fill-rule="evenodd"'), 'figma svg kit preserves even-odd counters');
  const donorPlugin = path.resolve(rootDir, '..', 'figma', 'donor-plugin', 'code.js');
  if (fs.existsSync(donorPlugin)) {
    const dc = fs.readFileSync(donorPlugin, 'utf8');
    assert.ok(dc.includes(BRAND_ARTWORK.markPath), 'donor screens plugin embeds the current wordmark path');
    assert.ok(dc.includes(BRAND_ARTWORK.accentDotPath), 'donor screens plugin embeds the current blood-drop path');
    assert.ok((dc.match(/screen\('D/g) || []).length >= 11, 'donor screens plugin builds all eleven screens');
  }
  const driverPlugin = path.resolve(rootDir, '..', 'figma', 'driver-plugin', 'code.js');
  if (fs.existsSync(driverPlugin)) {
    const rc = fs.readFileSync(driverPlugin, 'utf8');
    assert.ok(rc.includes(BRAND_ARTWORK.markPath), 'driver screens plugin embeds the current wordmark path');
    assert.ok(rc.includes(BRAND_ARTWORK.accentDotPath), 'driver screens plugin embeds the current blood-drop path');
    assert.ok((rc.match(/screen\('R/g) || []).length >= 9, 'driver screens plugin builds all nine screens');
  }
}

console.log('Brand & Logo CI verified OK: 8 SVGs, 9 PNGs, icon family, tokens.js, AuthFlow splash, Shared header.');
