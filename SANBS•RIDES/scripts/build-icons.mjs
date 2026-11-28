#!/usr/bin/env node
/* SANBS RIDE · application-icon builder.
 *
 *   cd SANBS•RIDES && npm run build:icons
 *
 * Derives the whole icon family from BRAND_ARTWORK in src/design-system/tokens.js,
 * so the icons can never drift from the logo:
 *
 *   icon tile      48-unit grid, squircle radius 11.3 (23.54% of the side),
 *                  solid SANBS Crimson #D42127, pure white lockup at scale
 *                  0.135 from (5.10, 11.79) — the lockup occupies 78.75% of
 *                  the tile width, inside the 80% maskable safe zone.
 *   micro icon     16–32 px: same tile, white blood drop only (the full
 *                  lockup is illegible below 48 px). Drop box 31.2 × 41.0
 *                  scaled to 26 units high, optically centred.
 *   maskable       full-bleed crimson, no corner radius, same lockup maths.
 *
 * SVGs are written from the token paths; PNGs are drawn with ImageMagick MVG
 * (fill-rule evenodd keeps the letter counters open) at 16/32/48/96/180/192/512.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { BRAND_ARTWORK, COLORS } = await import(
  new URL(`file://${path.join(rootDir, 'src', 'design-system', 'tokens.js')}`).href
);

const brandDir = path.join(rootDir, 'public', 'brand');
const GRID = 48;
const TILE_RX = 11.3;
const LOCK_SCALE = 0.135;
const LOCK_OX = 5.10;
const LOCK_OY = 11.79;

/* drop-only micro geometry: drop bounds 70.4,0 → 31.2 × 41.0 */
const DROP_H = 26;                       // units tall inside the 48 grid
const DROP_K = DROP_H / 41.0;
const DROP_W = 31.2 * DROP_K;
const DROP_TX = (GRID - DROP_W) / 2 - 70.4 * DROP_K;
const DROP_TY = (GRID - DROP_H) / 2;

const white = '#FFFFFF';
const lockupPaths = (fill) => [
  `<path d="${BRAND_ARTWORK.markPath}" fill="${fill}" fill-rule="evenodd"/>`,
  `<path d="${BRAND_ARTWORK.accentDotPath}" fill="${fill}" fill-rule="evenodd"/>`,
  `<path d="${BRAND_ARTWORK.submarkPath}" fill="${fill}" fill-rule="evenodd"/>`,
].join('');
const dropPath = (fill) => `<path d="${BRAND_ARTWORK.accentDotPath}" fill="${fill}" fill-rule="evenodd"/>`;

const svg = (body, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48" role="img" aria-label="${label}">\n  <title>${label}</title>\n  ${body}\n</svg>\n`;

/* ── SVG family ────────────────────────────────────────────────────────── */
const svgs = {
  'sanbs-ride-icon-drop.svg': svg(
    `<rect width="48" height="48" rx="${TILE_RX}" fill="${COLORS.accent}"/>\n  <g transform="translate(${DROP_TX.toFixed(2)} ${DROP_TY.toFixed(2)}) scale(${DROP_K.toFixed(4)})">\n    ${dropPath(white)}\n  </g>`,
    'SANBS RIDE micro icon'),
  'sanbs-ride-icon-maskable.svg': svg(
    `<rect width="48" height="48" fill="${COLORS.accent}"/>\n  <g transform="translate(${LOCK_OX} ${LOCK_OY}) scale(${LOCK_SCALE})">\n    ${lockupPaths(white)}\n  </g>`,
    'SANBS RIDE maskable icon'),
};
for (const [name, text] of Object.entries(svgs)) {
  fs.writeFileSync(path.join(brandDir, name), text);
  console.log(`  svg  brand/${name}`);
}

/* ── PNG family, drawn from the same paths ─────────────────────────────── */
const mvgPath = (d) => `path '${d}'`;
const drawLockup = (N) => {
  const u = N / GRID;
  const g = `push graphic-context translate ${(LOCK_OX * u).toFixed(3)},${(LOCK_OY * u).toFixed(3)} scale ${(LOCK_SCALE * u).toFixed(5)},${(LOCK_SCALE * u).toFixed(5)} fill-rule evenodd`;
  return [
    `-draw`, `${g} ${mvgPath(BRAND_ARTWORK.markPath)} pop graphic-context`,
    `-draw`, `${g} ${mvgPath(BRAND_ARTWORK.accentDotPath)} pop graphic-context`,
    `-draw`, `${g} ${mvgPath(BRAND_ARTWORK.submarkPath)} pop graphic-context`,
  ];
};
const drawDrop = (N) => {
  const u = N / GRID;
  const g = `push graphic-context translate ${(DROP_TX * u).toFixed(3)},${(DROP_TY * u).toFixed(3)} scale ${(DROP_K * u).toFixed(5)},${(DROP_K * u).toFixed(5)} fill-rule evenodd`;
  return [`-draw`, `${g} ${mvgPath(BRAND_ARTWORK.accentDotPath)} pop graphic-context`];
};

function png(file, N, { maskable = false, micro = false } = {}) {
  const args = ['-size', `${N}x${N}`, 'xc:none', '-fill', COLORS.accent, '-stroke', 'none'];
  if (maskable) args.push('-draw', `rectangle 0,0,${N - 1},${N - 1}`);
  else args.push('-draw', `roundrectangle 0,0,${N - 1},${N - 1},${Math.round((TILE_RX * N) / GRID)},${Math.round((TILE_RX * N) / GRID)}`);
  args.push('-fill', white, ...(micro ? drawDrop(N) : drawLockup(N)));
  args.push(path.join(brandDir, file));
  execFileSync('convert', args, { stdio: 'pipe' });
  console.log(`  png  brand/${file} (${N}×${N}${maskable ? ' maskable' : micro ? ' micro' : ''})`);
}

png('icon-16.png', 16, { micro: true });
png('icon-32.png', 32, { micro: true });
png('icon-48.png', 48);
png('icon-96.png', 96);
png('apple-touch-icon.png', 180);
png('icon-192.png', 192);
png('icon-512.png', 512);
png('icon-512-maskable.png', 512, { maskable: true });

console.log('Icon family rebuilt from tokens.js — favicon, PWA, apple touch, maskable.');
