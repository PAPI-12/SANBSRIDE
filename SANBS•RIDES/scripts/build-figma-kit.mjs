#!/usr/bin/env node
/* SANBS RIDE · Figma kit builder.
 *
 *   cd SANBS•RIDES && npm run build:figma
 *
 * Figma's .fig format is proprietary, so instead of pretending to write one,
 * this emits the two supported ways of getting the identity INTO Figma as
 * live, editable nodes — both generated from src/design-system/tokens.js:
 *
 *   figma/plugin/   a development plugin. Import its manifest in the Figma
 *                   desktop app, run it once in a new file, and it builds the
 *                   whole identity: pages, frames, vector nodes from the logo
 *                   paths (even-odd counters preserved), paint styles, colour
 *                   variables and text styles. Save the file as your .fig and
 *                   keep editing from there.
 *   figma/svg/      a named-layer SVG kit for the drag-and-drop route: each
 *                   file imports as a frame whose groups/layers keep these
 *                   names, all vectors editable.
 *   figma/README.md the 60-second instructions for both routes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.resolve(rootDir, '..', 'figma');
const { BRAND_ARTWORK, COLORS, TYPOGRAPHY, contrastRatio } = await import(
  new URL(`file://${path.join(rootDir, 'src', 'design-system', 'tokens.js')}`).href
);

/* wave geometry + timing, read from the product like the CI sheet does */
const authFlow = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AuthFlow.jsx'), 'utf8');
const waves = [...authFlow.matchAll(/waveBand\((\d+), (\d+)\)/g)].map((m) => ({ y: Number(m[1]), lift: Number(m[2]) }));
const waveD = (y, lift) =>
  `M0 ${y} Q 180 ${y - lift} 360 ${y} T 720 ${y} T 1080 ${y} T 1440 ${y} T 1800 ${y} T 2160 ${y} T 2520 ${y} T 2880 ${y} V320 H0 Z`;
const holdMs = Number((authFlow.match(/holdMs = reduced \? \d+ : (\d+)/) || [])[1]);
const exitMs = Number((authFlow.match(/exitMs = reduced \? \d+ : (\d+)/) || [])[1]);

const bowlPath = BRAND_ARTWORK.markPath.slice(BRAND_ARTWORK.markPath.lastIndexOf('M 4 136'));

const DATA = {
  mark: BRAND_ARTWORK.markPath,
  drop: BRAND_ARTWORK.accentDotPath,
  sub: BRAND_ARTWORK.submarkPath,
  bowl: bowlPath,
  waves: waves.map((w, i) => ({ d: waveD(w.y, w.lift), fill: ['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.10)', 'rgba(255,255,255,0.14)'][i], drift: [12, 9, 6.5][i] })),
  colors: [
    { name: 'SANBS Red', token: 'accent', hex: COLORS.accent },
    { name: 'Red Dark', token: 'accentDark', hex: COLORS.accentDark },
    { name: 'Red Deep', token: 'accentDeep', hex: COLORS.accentDeep },
    { name: 'Red Bright', token: 'accentBright', hex: COLORS.accentBright },
    { name: 'Route Red', token: 'accentRoute', hex: COLORS.accentRoute },
    { name: 'Carbon Ink', token: 'ink', hex: COLORS.ink },
    { name: 'Ink 2', token: 'ink2', hex: COLORS.ink2 },
    { name: 'Muted', token: 'muted', hex: COLORS.muted },
    { name: 'Cool Canvas', token: 'canvas', hex: COLORS.canvas },
    { name: 'Paper', token: 'paper', hex: COLORS.paper },
    { name: 'OK Green', token: 'ok', hex: COLORS.ok },
    { name: 'Warn', token: 'warn', hex: COLORS.warn },
    { name: 'Info', token: 'info', hex: COLORS.info },
  ],
  type: TYPOGRAPHY.scale.map((s) => ({ ...s, familyName: s.family === 'display' ? 'Manrope' : s.family === 'font' ? 'Inter' : 'JetBrains Mono' })),
  families: TYPOGRAPHY.families,
  icon: { grid: 48, rx: 11.3, scale: 0.135, ox: 5.10, oy: 11.79, dropK: 26 / 41.0, dropTx: (48 - 31.2 * (26 / 41.0)) / 2 - 70.4 * (26 / 41.0), dropTy: 11 },
  motion: { holdMs, exitMs },
};

fs.mkdirSync(path.join(outDir, 'plugin'), { recursive: true });
fs.mkdirSync(path.join(outDir, 'svg'), { recursive: true });

/* ── the plugin ────────────────────────────────────────────────────────── */
const PLUGIN_BODY = `
/* Built by SANBS•RIDES/scripts/build-figma-kit.mjs — do not edit by hand.
   Run once inside a new Figma design file; then save the file as your .fig. */

function rgb(hex) {
  var h = hex.replace('#', '');
  return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255 };
}
function solid(hex, opacity) {
  var p = { type: 'SOLID', color: rgb(hex) };
  if (opacity != null) p.opacity = opacity;
  return p;
}
function bounds(d) {
  var ARG = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
  var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  var re = /([MLHVCSQTAZ])|(-?\\d*\\.?\\d+)/g, cmd = null, args = [], m;
  function push(x, y) {
    if (isFinite(x)) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
    if (isFinite(y)) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  }
  while ((m = re.exec(d))) {
    if (m[1]) { cmd = m[1]; args = []; continue; }
    args.push(Number(m[2]));
    var need = ARG[cmd] || 0;
    if (need && args.length === need) {
      if (cmd === 'H') push(args[0], NaN);
      else if (cmd === 'V') push(NaN, args[0]);
      else { push(args[0], args[1]); if (cmd === 'C' || cmd === 'S') { push(args[2], args[3]); push(args[4], args[5]); } if (cmd === 'Q') push(args[2], args[3]); }
      args = [];
    }
  }
  return { minX: minX, minY: minY, w: maxX - minX, h: maxY - minY };
}
function vec(name, d, hex, x, y) {
  var n = figma.createVector();
  n.name = name;
  n.vectorPaths = [{ windingRule: 'EVENODD', data: d }];
  n.fills = [solid(hex)];
  var b = bounds(d);
  n.x = (x || 0) - b.minX;
  n.y = (y || 0) - b.minY;
  return n;
}
function line(name, x1, y1, x2, y2, hex, dash) {
  var n = figma.createVector();
  n.name = name;
  n.vectorPaths = [{ windingRule: 'NONZERO', data: 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2 }];
  n.fills = [];
  n.strokes = [solid(hex)];
  n.strokeWeight = 1;
  if (dash) n.dashPattern = dash;
  n.x = x1; n.y = y1;
  return n;
}
function frame(name, w, h, hex, x, y) {
  var f = figma.createFrame();
  f.name = name;
  f.resize(w, h);
  f.fills = hex ? [solid(hex)] : [];
  f.x = x || 0; f.y = y || 0;
  return f;
}
function rect(name, w, h, hex, x, y, radius, dash) {
  var r = figma.createRectangle();
  r.name = name;
  r.resize(w, h);
  r.fills = hex ? [solid(hex)] : [];
  if (radius) r.cornerRadius = radius;
  if (dash) { r.strokes = [solid(hex || '#D42127')]; r.fills = []; r.dashPattern = dash; r.strokeWeight = 1; }
  r.x = x || 0; r.y = y || 0;
  return r;
}
async function txt(name, chars, family, style, size, hex, x, y, width) {
  await figma.loadFontAsync({ family: family, style: style });
  var t = figma.createText();
  t.name = name;
  t.fontName = { family: family, style: style };
  t.characters = chars;
  t.fontSize = size;
  t.fills = [solid(hex)];
  t.x = x; t.y = y;
  if (width) t.resize(width, t.height);
  return t;
}
function page(name) {
  var p = figma.createPage();
  p.name = name;
  return p;
}
function addTo(page, nodes) {
  for (var i = 0; i < nodes.length; i++) page.appendChild(nodes[i]);
  return page;
}

async function main() {
  var D = DATA;

  /* paint styles + colour variables first, so every later node can use them */
  for (var c = 0; c < D.colors.length; c++) {
    var col = D.colors[c];
    var ps = figma.createPaintStyle();
    ps.name = 'SANBS/' + col.token;
    ps.paints = [solid(col.hex)];
  }
  try {
    var coll = figma.variables.createCollection('SANBS RIDE');
    var mode = coll.modes[0].modeId;
    for (var v = 0; v < D.colors.length; v++) {
      var vari = figma.variables.createVariable(D.colors[v].token, coll, 'COLOR');
      vari.setValueForMode(mode, rgb(D.colors[v].hex));
    }
  } catch (e) { /* older client: styles alone are fine */ }

  /* text styles */
  for (var t = 0; t < D.type.length; t++) {
    var step = D.type[t];
    var fam = step.familyName;
    var styleName = step.family === 'display' ? 'ExtraBold' : step.family === 'font' ? 'Regular' : 'Medium';
    try {
      await figma.loadFontAsync({ family: fam, style: styleName });
      var ts = figma.createTextStyle();
      ts.name = 'SANBS/' + step.token;
      ts.fontName = { family: fam, style: styleName };
      ts.fontSize = step.sizePx;
      ts.lineHeight = { value: Math.round(step.sizePx * parseFloat(step.lineHeight) * 100) / 100, unit: 'PIXELS' };
    } catch (e2) { /* font unavailable offline: skip, specimens still build */ }
  }

  /* 00 · read me ─────────────────────────────────────────────────────── */
  var p0 = page('00 · Read me');
  addTo(p0, [
    await txt('title', 'SANBS RIDE — identity kit', 'Manrope', 'ExtraBold', 40, '#0A0B0D', 0, 0, 900),
    await txt('body', [
      'Every vector on these pages came from SANBS•RIDES/src/design-system/tokens.js —',
      'the same source the app, the PWA assets and the CI sheet are generated from.',
      '',
      'Edit freely: fills are solid paints (never gradients on the logo), counters are',
      'even-odd, so the letter holes stay holes. Paint styles live under SANBS/*,',
      'colour variables under the “SANBS RIDE” collection, text styles under SANBS/--fs-*.',
      '',
      'Rules worth keeping: the drop stays on the i; the bowl under r+i stays; the tile',
      'stays solid #D42127; below 48 px use the drop micro; clear space = one i-stem.',
    ].join('\\n'), 'Inter', 'Regular', 14, '#5A606D', 0, 70, 900),
  ]);

  /* 01 · logo ────────────────────────────────────────────────────────── */
  var p1 = page('01 · Logo');
  var lock = figma.group([vec('mark', D.mark, '#0A0B0D', 0, 0), vec('drop', D.drop, '#D42127', 0, 0), vec('submark', D.sub, '#D42127', 0, 0)], p1);
  lock.name = 'lockup / primary';
  var markOnly = figma.group([vec('mark', D.mark, '#0A0B0D', 0, 0), vec('drop', D.drop, '#D42127', 0, 0)], p1);
  markOnly.name = 'lockup / mark only'; markOnly.x = 0; markOnly.y = 240;
  var dropOnly = vec('blood drop', D.drop, '#D42127', 320, 240);
  var subOnly = vec('submark SANBS', D.sub, '#D42127', 400, 250);
  var bowlOnly = vec('the bowl (why: cradle + smile + base)', D.bowl, '#D42127', 320, 330);
  var onInk = frame('variant / on carbon', 420, 260, '#0A0B0D', 640, 0);
  var inkLock = figma.group([vec('mark', D.mark, '#FFFFFF', 0, 0), vec('drop', D.drop, '#FF3B42', 0, 0), vec('submark', D.sub, '#FF3B42', 0, 0)], onInk);
  inkLock.name = 'lockup reversed'; inkLock.x = 70; inkLock.y = 40;
  var onRed = frame('variant / on SANBS red', 420, 260, '#D42127', 640, 300);
  var redLock = figma.group([vec('mark', D.mark, '#FFFFFF', 0, 0), vec('drop', D.drop, '#FFFFFF', 0, 0), vec('submark', D.sub, '#FFFFFF', 0, 0)], onRed);
  redLock.name = 'lockup reverse white'; redLock.x = 70; redLock.y = 40;
  var guides = [
    line('baseline y=128', 0, 128, 280, 128, '#D42127', [4, 3]),
    line('ascender y=6', 0, 6, 280, 6, '#D42127', [4, 3]),
    line('i-stem left x=72', 72, 0, 72, 180, '#D42127', [4, 3]),
    line('i-stem right x=100', 100, 0, 100, 180, '#D42127', [4, 3]),
  ];
  var construct = figma.group([vec('mark', D.mark, '#0A0B0D', 0, 0), vec('drop', D.drop, '#D42127', 0, 0)].concat(guides), p1);
  construct.name = 'construction / guides'; construct.x = 0; construct.y = 480;
  var csFrame = rect('clear space = one i-stem (28u)', 336, 236, '#D42127', 360, 452, 0, [6, 5]);
  var csLock = figma.group([vec('mark', D.mark, '#0A0B0D', 0, 0), vec('drop', D.drop, '#D42127', 0, 0), vec('submark', D.sub, '#D42127', 0, 0)], p1);
  csLock.name = 'clear-space lockup'; csLock.x = 388; csLock.y = 480;
  addTo(p1, [dropOnly, subOnly, bowlOnly, onInk, onRed, csFrame]);

  /* 02 · icon ────────────────────────────────────────────────────────── */
  var p2 = page('02 · Icon');
  var x = 0;
  var sizes = [512, 192, 96, 48, 32, 16];
  for (var s = 0; s < sizes.length; s++) {
    var N = sizes[s];
    var u = N / 48;
    var tile = rect('tile ' + N, N, N, '#D42127', x, 0, 11.3 * u);
    p2.appendChild(tile);
    var parts;
    if (N < 48) {
      var micro = vec('drop micro', D.drop, '#FFFFFF', 0, 0);
      micro.resize(31.2 * D.icon.dropK * u, 41 * D.icon.dropK * u);
      micro.x = x + D.icon.dropTx * u + 70.4 * D.icon.dropK * u - bounds(D.drop).minX * 0;
      micro.y = D.icon.dropTy * u;
      micro.x = x + (D.icon.dropTx + 70.4 * D.icon.dropK) * u;
      parts = [micro];
    } else {
      var g = figma.group([vec('mark', D.mark, '#FFFFFF', 0, 0), vec('drop', D.drop, '#FFFFFF', 0, 0), vec('submark', D.sub, '#FFFFFF', 0, 0)], p2);
      g.name = 'lockup ' + N;
      var k = D.icon.scale * u;
      g.resize(g.width * k, g.height * k);
      g.x = x + (D.icon.ox + D.icon.scale * 4) * u;
      g.y = (D.icon.oy + D.icon.scale * 0) * u;
      parts = [];
    }
    for (var pi = 0; pi < parts.length; pi++) p2.appendChild(parts[pi]);
    x += N + 40;
  }
  var mask = rect('maskable 512 (full bleed)', 512, 512, '#D42127', 0, 600);
  p2.appendChild(mask);
  var mg = figma.group([vec('mark', D.mark, '#FFFFFF', 0, 0), vec('drop', D.drop, '#FFFFFF', 0, 0), vec('submark', D.sub, '#FFFFFF', 0, 0)], p2);
  mg.name = 'maskable lockup (78.75% — inside 80% safe zone)';
  var mk = D.icon.scale * (512 / 48);
  mg.resize(mg.width * mk, mg.height * mk);
  mg.x = (D.icon.ox + D.icon.scale * 4) * (512 / 48);
  mg.y = D.icon.oy * (512 / 48);
  var safe = figma.createEllipse();
  safe.name = '80% safe zone';
  safe.resize(512 * 0.8, 512 * 0.8);
  safe.x = 512 * 0.1; safe.y = 600 + 512 * 0.1;
  safe.fills = [];
  safe.strokes = [solid('#FFFFFF')];
  safe.dashPattern = [8, 6];
  p2.appendChild(safe);

  /* 03 · colour ──────────────────────────────────────────────────────── */
  var p3 = page('03 · Colour');
  for (var i3 = 0; i3 < D.colors.length; i3++) {
    var cc = D.colors[i3];
    var sw = rect(cc.name + ' ' + cc.hex, 120, 120, cc.hex, (i3 % 7) * 150, Math.floor(i3 / 7) * 200);
    p3.appendChild(sw);
    var lb = await txt('label ' + cc.token, cc.token + ' · ' + cc.hex, 'JetBrains Mono', 'Medium', 11, '#5A606D', (i3 % 7) * 150, Math.floor(i3 / 7) * 200 + 128);
    p3.appendChild(lb);
  }

  /* 04 · type ────────────────────────────────────────────────────────── */
  var p4 = page('04 · Type');
  var yy = 0;
  for (var i4 = 0; i4 < D.type.length; i4++) {
    var st = D.type[i4];
    var famName = st.familyName;
    var stName = st.family === 'display' ? 'ExtraBold' : st.family === 'font' ? 'Regular' : 'Medium';
    var sample = await txt(st.token + ' ' + st.sizePx + '/' + st.lineHeight, 'Hi Thabo — SR-261128-008 · ' + st.role, famName, stName, st.sizePx, '#0A0B0D', 0, yy, 1000);
    p4.appendChild(sample);
    yy += st.sizePx * parseFloat(st.lineHeight) + 18;
  }

  /* 05 · sea & motion ────────────────────────────────────────────────── */
  var p5 = page('05 · Sea & motion');
  var sea = frame('the SANBS sea — waves only, no heartbeat', 1440, 320, '#D42127', 0, 0);
  for (var w5 = 0; w5 < D.waves.length; w5++) {
    var wv = vec('band ' + ['slow 12s', 'mid 9s', 'fast 6.5s'][w5], D.waves[w5].d, '#FFFFFF', 0, 0);
    wv.fills = [solid('#FFFFFF', [0.07, 0.10, 0.14][w5])];
    sea.appendChild(wv);
  }
  p5.appendChild(sea);
  var beat = await txt('opening choreography', '0 ms drop falls onto the i · impact two ripple rings · ' + D.motion.holdMs + ' ms hold on solid red · +' + D.motion.exitMs + ' ms exit, sea swells 1.15 s · +450 ms sign-in card enters', 'JetBrains Mono', 'Medium', 12, '#5A606D', 0, 360, 1400);
  p5.appendChild(beat);

  figma.currentPage = p0;
  figma.closePlugin('SANBS RIDE identity built — now save this file as your .fig and keep editing.');
}
main();
`;

const codeJs = 'var DATA = ' + JSON.stringify(DATA, null, 2) + ';\n' + PLUGIN_BODY;
fs.writeFileSync(path.join(outDir, 'plugin', 'code.js'), codeJs);
fs.writeFileSync(path.join(outDir, 'plugin', 'manifest.json'), JSON.stringify({
  name: 'SANBS RIDE Identity Builder',
  id: 'sanbs-ride-identity-builder',
  api: '1.0.0',
  main: 'code.js',
  editorType: ['figma'],
}, null, 2) + '\n');

/* ── the drag-in SVG kit ───────────────────────────────────────────────── */
const svgFile = (name, vb, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${Number(vb.split(' ')[2])}" height="${Number(vb.split(' ')[3])}">\n  <title>${name}</title>\n${body}\n</svg>\n`;
const kit = {
  '01-logo-lockup.svg': svgFile('SANBS RIDE primary lockup', '0 0 280 180',
    `  <g id="lockup">\n    <path id="mark" d="${BRAND_ARTWORK.markPath}" fill="${COLORS.ink}" fill-rule="evenodd"/>\n    <path id="blood-drop" d="${BRAND_ARTWORK.accentDotPath}" fill="${COLORS.accent}" fill-rule="evenodd"/>\n    <path id="submark-sanbs" d="${BRAND_ARTWORK.submarkPath}" fill="${COLORS.accent}" fill-rule="evenodd"/>\n  </g>`),
  '02-logo-mark.svg': svgFile('ride mark', '0 0 280 180',
    `  <g id="mark">\n    <path id="ride" d="${BRAND_ARTWORK.markPath}" fill="${COLORS.ink}" fill-rule="evenodd"/>\n    <path id="blood-drop" d="${BRAND_ARTWORK.accentDotPath}" fill="${COLORS.accent}" fill-rule="evenodd"/>\n  </g>`),
  '03-blood-drop.svg': svgFile('blood drop', '70 -1 33 43', `  <path id="blood-drop" d="${BRAND_ARTWORK.accentDotPath}" fill="${COLORS.accent}" fill-rule="evenodd"/>`),
  '04-submark.svg': svgFile('SANBS submark', '121 138 154 38', `  <path id="submark-sanbs" d="${BRAND_ARTWORK.submarkPath}" fill="${COLORS.accent}" fill-rule="evenodd"/>`),
  '05-the-bowl.svg': svgFile('the bowl', '3 135 99 45', `  <path id="bowl" d="${bowlPath}" fill="${COLORS.accent}" fill-rule="evenodd"/>`),
  '06-icon-tile.svg': svgFile('app icon tile', '0 0 48 48',
    `  <g id="icon-tile">\n    <rect id="squircle" width="48" height="48" rx="11.3" fill="${COLORS.accent}"/>\n    <g id="lockup-white" transform="translate(5.10 11.79) scale(0.135)">\n      <path d="${BRAND_ARTWORK.markPath}" fill="#FFFFFF" fill-rule="evenodd"/>\n      <path d="${BRAND_ARTWORK.accentDotPath}" fill="#FFFFFF" fill-rule="evenodd"/>\n      <path d="${BRAND_ARTWORK.submarkPath}" fill="#FFFFFF" fill-rule="evenodd"/>\n    </g>\n  </g>`),
  '07-icon-micro.svg': svgFile('drop micro icon', '0 0 48 48',
    `  <g id="icon-micro">\n    <rect id="squircle" width="48" height="48" rx="11.3" fill="${COLORS.accent}"/>\n    <g id="drop-white" transform="translate(${DATA.icon.dropTx.toFixed(2)} ${DATA.icon.dropTy}) scale(${DATA.icon.dropK.toFixed(4)})">\n      <path d="${BRAND_ARTWORK.accentDotPath}" fill="#FFFFFF" fill-rule="evenodd"/>\n    </g>\n  </g>`),
  '08-icon-maskable.svg': svgFile('maskable icon', '0 0 48 48',
    `  <g id="icon-maskable">\n    <rect id="full-bleed" width="48" height="48" fill="${COLORS.accent}"/>\n    <circle id="safe-zone-80" cx="24" cy="24" r="19.2" fill="none" stroke="#FFFFFF" stroke-width=".5" stroke-dasharray="2 1.6"/>\n    <g id="lockup-white" transform="translate(5.10 11.79) scale(0.135)">\n      <path d="${BRAND_ARTWORK.markPath}" fill="#FFFFFF" fill-rule="evenodd"/>\n      <path d="${BRAND_ARTWORK.accentDotPath}" fill="#FFFFFF" fill-rule="evenodd"/>\n      <path d="${BRAND_ARTWORK.submarkPath}" fill="#FFFFFF" fill-rule="evenodd"/>\n    </g>\n  </g>`),
  '09-variants.svg': svgFile('logo variants', '0 0 900 300',
    `  <g id="on-paper"><rect width="300" height="300" fill="${COLORS.paper}"/><g transform="translate(20 60) scale(0.93)"><path d="${BRAND_ARTWORK.markPath}" fill="${COLORS.ink}" fill-rule="evenodd"/><path d="${BRAND_ARTWORK.accentDotPath}" fill="${COLORS.accent}" fill-rule="evenodd"/><path d="${BRAND_ARTWORK.submarkPath}" fill="${COLORS.accent}" fill-rule="evenodd"/></g></g>\n  <g id="on-carbon"><rect x="300" width="300" height="300" fill="${COLORS.ink}"/><g transform="translate(320 60) scale(0.93)"><path d="${BRAND_ARTWORK.markPath}" fill="#FFFFFF" fill-rule="evenodd"/><path d="${BRAND_ARTWORK.accentDotPath}" fill="${COLORS.accentBright}" fill-rule="evenodd"/><path d="${BRAND_ARTWORK.submarkPath}" fill="${COLORS.accentBright}" fill-rule="evenodd"/></g></g>\n  <g id="on-red"><rect x="600" width="300" height="300" fill="${COLORS.accent}"/><g transform="translate(620 60) scale(0.93)"><path d="${BRAND_ARTWORK.markPath}" fill="#FFFFFF" fill-rule="evenodd"/><path d="${BRAND_ARTWORK.accentDotPath}" fill="#FFFFFF" fill-rule="evenodd"/><path d="${BRAND_ARTWORK.submarkPath}" fill="#FFFFFF" fill-rule="evenodd"/></g></g>`),
  '10-construction.svg': svgFile('construction guides', '0 0 280 180',
    `  <g id="guides" stroke="${COLORS.accent}" stroke-width=".6" stroke-dasharray="2.4 2" fill="none">\n    <line id="baseline-128" x1="0" y1="128" x2="280" y2="128"/>\n    <line id="ascender-6" x1="0" y1="6" x2="280" y2="6"/>\n    <line id="i-stem-72" x1="72" y1="0" x2="72" y2="180"/>\n    <line id="i-stem-100" x1="100" y1="0" x2="100" y2="180"/>\n  </g>\n  <path id="mark" d="${BRAND_ARTWORK.markPath}" fill="${COLORS.ink}" fill-rule="evenodd"/>\n  <path id="blood-drop" d="${BRAND_ARTWORK.accentDotPath}" fill="${COLORS.accent}" fill-rule="evenodd"/>`),
  '11-palette.svg': svgFile('palette', '0 0 760 120',
    DATA.colors.slice(0, 10).map((c, i) => `  <rect id="${c.token}-${c.hex}" x="${i * 76}" y="0" width="72" height="120" fill="${c.hex}"/>`).join('\n')),
  '12-sea-waves.svg': svgFile('the SANBS sea', '0 0 2880 320',
    `  <rect id="sea-red" width="2880" height="320" fill="${COLORS.accent}"/>\n` + DATA.waves.map((w, i) => `  <path id="band-${['slow', 'mid', 'fast'][i]}" d="${w.d}" fill="#FFFFFF" fill-opacity="${[0.07, 0.1, 0.14][i]}"/>`).join('\n')),
};
for (const [name, text] of Object.entries(kit)) fs.writeFileSync(path.join(outDir, 'svg', name), text);

/* ── readme ────────────────────────────────────────────────────────────── */
fs.writeFileSync(path.join(outDir, 'README.md'), `# SANBS RIDE · Figma kit

Everything here is generated from \`SANBS•RIDES/src/design-system/tokens.js\`
(\`npm run build:figma\`) — the same source the app, the PWA icons and the CI
sheet use. Figma's \`.fig\` format is proprietary, so this kit gives you the two
supported ways of turning the identity into an editable Figma document.

## Route A — the builder plugin (recommended)

It creates real Figma nodes: pages, frames, even-odd vectors from the logo
paths, paint styles (\`SANBS/*\`), colour variables (collection “SANBS RIDE”)
and text styles (\`SANBS/--fs-*\`).

1. Open the **Figma desktop app** (plugins need desktop).
2. Menu → **Plugins → Development → New plugin… → Import plugin from manifest…**
   and pick \`figma/plugin/manifest.json\`.
3. Create a **new design file**, then **Plugins → Development →
   SANBS RIDE Identity Builder → Run**.
4. It builds five pages: *00 Read me · 01 Logo · 02 Icon · 03 Colour ·
   04 Type · 05 Sea & motion*. Manrope / Inter / JetBrains Mono load from
   Figma's font catalogue, so stay online for the type pages.
5. **File → Save as…** into your team draft — that saved file is your \`.fig\`;
   fix and edit from there. Re-running the plugin in a fresh file regenerates
   the kit after any token change.

## Route B — drag-in SVG kit

Drag any file from \`figma/svg/\` into a Figma canvas (or File → Place image →
choose the .svg). Each imports as a frame whose layers keep their names
(\`lockup\`, \`mark\`, \`blood-drop\`, \`submark-sanbs\`, \`bowl\`, \`icon-tile\`,
\`icon-micro\`, \`icon-maskable\`, \`on-paper/on-carbon/on-red\`, \`guides\`,
\`palette\`, \`sea\`) and stays fully editable vector — counters included,
because \`fill-rule="evenodd"\` survives the import. Route B gives geometry
only: create the paint/text styles yourself, or run Route A once for them.

## Keeping it honest

- The drop stays on the i; the bowl under r+i stays (cradle + smile + base).
- Tile = solid \`#D42127\`, never a gradient; below 48 px use the drop micro.
- Clear space = one i-stem (28 units ≈ 10% of lockup width).
- After token changes: \`npm run build:figma\`, then re-run the plugin in a new
  file and diff against your working \`.fig\`.
`);

console.log('Figma kit written → figma/plugin (manifest + code.js), figma/svg (' + Object.keys(kit).length + ' files), figma/README.md');
