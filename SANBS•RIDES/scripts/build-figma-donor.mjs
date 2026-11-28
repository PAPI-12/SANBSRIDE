#!/usr/bin/env node
/* SANBS RIDE · Figma builder for the DONOR app screens.
 *
 *   cd SANBS•RIDES && npm run build:figma:donor
 *
 * Figma cannot be written from outside Figma (.fig is proprietary), so this
 * emits figma/donor-plugin/ — a development plugin that rebuilds every Donor
 * screen as editable Figma nodes: 390×844 device frames inside the 46-radius
 * bezel from --r-device, real token colours/radii/type, the real logo vectors,
 * lucide stroke icons read from node_modules, the live sea on the auth
 * screens, and copy lifted verbatim from DonorApp.jsx / AuthFlow.jsx /
 * domain.js (greetings, checklist, statuses, booking reference, centres).
 *
 * Run it once in a new Figma file, save as your .fig, keep editing there.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(path.resolve(rootDir, '..'), 'figma', 'donor-plugin');
const tokens = await import(new URL(`file://${path.join(rootDir, 'src', 'design-system', 'tokens.js')}`).href);
const domain = await import(new URL(`file://${path.join(rootDir, 'src', 'domain.js')}`).href);
const { BRAND_ARTWORK, COLORS, TYPOGRAPHY } = tokens;

/* lucide stroke geometry, straight from the installed icon set */
const ICON_NAMES = ['house', 'calendar-days', 'user-round', 'heart-handshake', 'shield-check', 'circle-help', 'arrow-left', 'arrow-right', 'x', 'map-pin', 'phone', 'clock-3', 'check'];
const icons = {};
for (const name of ICON_NAMES) {
  const file = path.join(rootDir, 'node_modules', 'lucide-react', 'dist', 'esm', 'icons', `${name}.js`);
  if (!fs.existsSync(file)) continue;
  icons[name] = [...fs.readFileSync(file, 'utf8').matchAll(/d:\s*"([^"]+)"/g)].map((m) => m[1]);
}

const scale = Object.fromEntries(TYPOGRAPHY.scale.map((s) => [s.token, s]));
const today = new Date();
const LONG_DATE = today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const REF = `SR-${String(today.getFullYear()).slice(2)}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}-008`;

const DATA = {
  colors: COLORS,
  paths: { mark: BRAND_ARTWORK.markPath, drop: BRAND_ARTWORK.accentDotPath, sub: BRAND_ARTWORK.submarkPath },
  waves: [0, 1, 2].map((i) => {
    const [y, lift] = [[196, 64], [216, 54], [238, 44]][i];
    return { d: `M0 ${y} Q 180 ${y - lift} 360 ${y} T 720 ${y} T 1080 ${y} T 1440 ${y} T 1800 ${y} T 2160 ${y} T 2520 ${y} T 2880 ${y} V320 H0 Z`, o: [0.07, 0.1, 0.14][i] };
  }),
  icons,
  type: scale,
  centres: domain.LOCATIONS.slice(0, 3).map((l) => ({ name: l.name, address: l.address })),
  seeds: {
    donor: 'Thabo Mokoena', initials: 'TM', phone: '082 555 0142', email: 'thabo.mokoena@example.co.za',
    driver: 'Sipho Dlamini', driverInitials: 'SD', vehicle: 'Toyota Corolla', driverPhone: '082 410 2261',
    pickup: '22 West Street, Sandown, Sandton, Johannesburg',
    date: LONG_DATE, time: '10:00', ref: REF,
  },
  checklist: [
    ['Hydrate well', 'Water the day before and the morning of your collection.'],
    ['Eat a normal meal', 'Two to three hours before donating — never arrive fasted.'],
    ['ID or donor card ready', 'Speeds up reception at the donor centre.'],
    ['Loose sleeves', 'Makes the collection quicker and more comfortable.'],
  ],
  statuses: {
    onTheWay: 'Your driver is heading to your pickup address.',
    onBoard: 'You’re on your way to the donation centre.',
    received: 'We’ve received your request. We’ll let you know when a driver is assigned.',
  },
};

const BODY = `
/* Built by SANBS•RIDES/scripts/build-figma-donor.mjs — do not edit by hand. */
var D = DATA;
var C = D.colors;
var loaded = {};
function rgb(hex) {
  var h = hex.replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255 };
}
function alphaOf(hex) {
  var m = hex.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  var p = m[1].split(',');
  return p.length > 3 ? Number(p[3]) : null;
}
function colorOf(hex) {
  var m = hex.match(/rgba?\(([^)]+)\)/);
  if (m) { var p = m[1].split(','); return { r: Number(p[0]) / 255, g: Number(p[1]) / 255, b: Number(p[2]) / 255 }; }
  return rgb(hex);
}
function solid(hex, opacity) {
  var p = { type: 'SOLID', color: colorOf(hex) };
  var a = alphaOf(hex);
  if (opacity != null) p.opacity = opacity; else if (a != null) p.opacity = a;
  return p;
}
function bounds(d) {
  var ARG = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
  var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  var re = /([MLHVCSQTAZ])|(-?\\d*\\.?\\d+)/g, cmd = null, args = [], m;
  function push(x, y) { if (isFinite(x)) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); } if (isFinite(y)) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); } }
  while ((m = re.exec(d))) {
    if (m[1]) { cmd = m[1]; args = []; continue; }
    args.push(Number(m[2]));
    var need = ARG[cmd] || 0;
    if (need && args.length === need) {
      if (cmd === 'H') push(args[0], NaN); else if (cmd === 'V') push(NaN, args[0]);
      else { push(args[0], args[1]); if (cmd === 'C' || cmd === 'S') { push(args[2], args[3]); push(args[4], args[5]); } if (cmd === 'Q') push(args[2], args[3]); }
      args = [];
    }
  }
  return { minX: minX, minY: minY, w: maxX - minX, h: maxY - minY };
}
function vec(parent, name, d, hex, x, y, opacity) {
  var n = figma.createVector();
  n.name = name;
  n.vectorPaths = [{ windingRule: 'EVENODD', data: d }];
  n.fills = [solid(hex, opacity)];
  var b = bounds(d);
  n.x = x - b.minX; n.y = y - b.minY;
  if (parent) parent.appendChild(n);
  return n;
}
function icon(parent, name, hex, x, y, size, weight) {
  var paths = D.icons[name] || [];
  if (!paths.length) return null;
  var n = figma.createVector();
  n.name = 'icon/' + name;
  n.vectorPaths = paths.map(function (d) { return { windingRule: 'NONZERO', data: d }; });
  n.fills = [];
  n.strokes = [solid(hex)];
  n.strokeCap = 'ROUND'; n.strokeJoin = 'ROUND';
  n.resize(size, size);
  n.strokeWeight = weight || 2;
  n.x = x; n.y = y;
  if (parent) parent.appendChild(n);
  return n;
}
function rect(parent, name, w, h, hex, x, y, r, opacity) {
  var n = figma.createRectangle();
  n.name = name; n.resize(w, h);
  n.fills = hex ? [solid(hex, opacity)] : [];
  if (r) n.cornerRadius = r;
  n.x = x; n.y = y;
  if (parent) parent.appendChild(n);
  return n;
}
function ring(parent, name, d, hex, x, y, weight, opacity) {
  var n = figma.createEllipse();
  n.name = name; n.resize(d, d);
  n.fills = [];
  n.strokes = [solid(hex, opacity)];
  n.strokeWeight = weight;
  n.x = x; n.y = y;
  if (parent) parent.appendChild(n);
  return n;
}
function frame(parent, name, w, h, hex, x, y, r) {
  var f = figma.createFrame();
  f.name = name; f.resize(w, h);
  f.fills = hex ? [solid(hex)] : [];
  if (r) f.cornerRadius = r;
  f.x = x; f.y = y;
  if (parent) parent.appendChild(f);
  return f;
}
async function T(parent, name, chars, fam, style, size, hex, x, y, opts) {
  opts = opts || {};
  var key = fam + style;
  if (!loaded[key]) { await figma.loadFontAsync({ family: fam, style: style }); loaded[key] = true; }
  var t = figma.createText();
  t.name = name;
  t.fontName = { family: fam, style: style };
  t.characters = chars;
  t.fontSize = size;
  t.fills = [solid(hex, opts.opacity)];
  if (opts.track) t.letterSpacing = { value: opts.track, unit: 'PERCENT' };
  if (opts.lh) t.lineHeight = { value: opts.lh, unit: 'PIXELS' };
  if (opts.align) t.textAlignHorizontal = opts.align;
  t.x = x; t.y = y;
  if (opts.w) t.resize(opts.w, t.height);
  if (parent) parent.appendChild(t);
  return t;
}
var MONO = 'JetBrains Mono', DISPLAY = 'Manrope', FONT = 'Inter';
function kicker(parent, text, x, y, hex) { return T(parent, 'kicker', text, MONO, 'Medium', 11, hex || C.accent, x, y, { track: 9 }); }
function h1(parent, text, x, y, size, hex) { return T(parent, 'h1', text, DISPLAY, 'ExtraBold', size || 30, hex || C.ink, x, y, { lh: (size || 30) * 1.08, track: -4 }); }
function chip(parent, text, bg, fg, x, y) {
  var w = text.length * 6.4 + 22;
  rect(parent, 'chip/' + text, w, 22, bg, x, y, 999);
  T(parent, 'chip text', text, MONO, 'Medium', 9, fg, x + 11, y + 6, { track: 8 });
  return w;
}
function btn(parent, label, x, y, w, bg, fg) {
  rect(parent, 'button/' + label, w, 46, bg, x, y, 999);
  T(parent, 'button label', label, FONT, 'SemiBold', 13, fg, x, y + 15, { w: w, align: 'CENTER' });
}
function sea(parent, yTop) {
  for (var i = 0; i < D.waves.length; i++) {
    var w = vec(parent, 'sea/' + ['slow', 'mid', 'fast'][i], D.waves[i].d, '#FFFFFF', -390, yTop, D.waves[i].o);
    w.resize(1560, 174);
  }
}
function lockup(parent, name, w, x, y, inkHex, redHex) {
  var g = figma.group([vec(null, 'mark', D.paths.mark, inkHex, 0, 0), vec(null, 'drop', D.paths.drop, redHex, 0, 0), vec(null, 'submark', D.paths.sub, redHex, 0, 0)], parent);
  g.name = name;
  var k = w / 280;
  g.resize(w, 180 * k);
  g.x = x; g.y = y;
  return g;
}
function rail(parent, active) {
  rect(parent, 'tab bar', 390, 84, '#FFFFFF', 0, 760);
  var tabs = [['house', 'Home', 'home'], ['calendar-days', 'Trips', 'trips'], ['user-round', 'Profile', 'profile']];
  for (var i = 0; i < tabs.length; i++) {
    var cx = 65 + i * 130;
    var on = tabs[i][2] === active;
    rect(parent, 'dock/' + tabs[i][2], 48, 48, on ? C.ink : C.canvas, cx - 24, 768, 999);
    icon(parent, tabs[i][0], on ? '#FFFFFF' : C.muted, cx - 10, 782, 20, on ? 2.3 : 1.9);
    T(parent, 'dock label', tabs[i][1], FONT, on ? 'SemiBold' : 'Medium', 9, on ? C.ink : C.muted, cx - 20, 820, { track: 2 });
  }
}
function mapCard(parent, x, y, w, h, dark) {
  rect(parent, 'route map', w, h, dark ? C.ink : C.canvas, x, y, 24);
  var route = figma.createVector();
  route.name = 'route';
  route.vectorPaths = [{ windingRule: 'NONZERO', data: 'M ' + (x + 30) + ' ' + (y + h - 34) + ' C ' + (x + w * 0.35) + ' ' + (y + h - 60) + ' ' + (x + w * 0.45) + ' ' + (y + 46) + ' ' + (x + w - 40) + ' ' + (y + 34) }];
  route.fills = [];
  route.strokes = [solid(dark ? '#FFFFFF' : C.ink, dark ? 0.35 : 0.25)];
  route.strokeWeight = 2; route.strokeCap = 'ROUND';
  parent.appendChild(route);
  ring(parent, 'pickup point', 14, dark ? '#FFFFFF' : C.ink, x + 23, y + h - 41, 3);
  rect(parent, 'centre pin', 14, 14, C.accent, x + w - 47, y + 27, 999);
  ring(parent, 'vehicle', 16, C.accent, x + w * 0.42, y + h * 0.5, 4);
}
function gauge(parent, cx, cy, r, pct, fg) {
  var circ = 2 * Math.PI * r;
  var track = figma.createEllipse();
  track.name = 'gauge track'; track.resize(r * 2, r * 2);
  track.fills = []; track.strokes = [solid('#FFFFFF', 0.16)]; track.strokeWeight = 9;
  track.x = cx - r; track.y = cy - r;
  parent.appendChild(track);
  var arc = figma.createEllipse();
  arc.name = 'gauge progress'; arc.resize(r * 2, r * 2);
  arc.fills = []; arc.strokes = [solid(fg || C.accentBright)]; arc.strokeWeight = 9;
  arc.dashPattern = [circ * pct, circ];
  arc.rotation = -90;
  arc.x = cx - r; arc.y = cy - r;
  parent.appendChild(arc);
}
function screen(title, bg) {
  var pg = figma.createPage();
  pg.name = title;
  var bezel = figma.createFrame();
  bezel.name = 'device 390×844';
  bezel.resize(414, 868);
  bezel.fills = [solid(C.ink)];
  bezel.cornerRadius = 46;
  pg.appendChild(bezel);
  var scr = figma.createFrame();
  scr.name = title.split('· ')[1] || title;
  scr.resize(390, 844);
  scr.fills = [solid(bg)];
  scr.x = 12; scr.y = 12;
  bezel.appendChild(scr);
  figma.currentPage = pg;
  return scr;
}

async function main() {
  var s;

  /* D01 splash ─────────────────────────────────────────────────────── */
  s = screen('D01 · Splash', C.accent);
  lockup(s, 'lockup white', 230, 80, 300, '#FFFFFF', '#FFFFFF');
  ring(s, 'ripple 1', 120, '#FFFFFF', 135, 470, 2, 0.35);
  ring(s, 'ripple 2', 190, '#FFFFFF', 100, 435, 2, 0.2);
  sea(s, 660);

  /* D02 sign in ────────────────────────────────────────────────────── */
  s = screen('D02 · Sign in', C.accent);
  sea(s, 640);
  var card = frame(s, 'auth card', 330, 500, C.paper, 30, 150, 28);
  rect(card, 'mode pill track', 200, 34, C.canvas, 65, 24, 999);
  rect(card, 'mode pill active', 100, 34, C.ink, 65, 24, 999);
  await T(card, 'mode active', 'Sign in', FONT, 'SemiBold', 12, '#FFFFFF', 88, 33);
  await T(card, 'mode idle', 'Create account', FONT, 'Medium', 12, C.muted, 178, 33);
  await h1(card, 'Sign in', 28, 78, 24);
  var roles = ['Donor', 'Driver', 'Staff', 'Ops'];
  for (var ri = 0; ri < 4; ri++) {
    rect(card, 'role/' + roles[ri], 66, 30, ri === 0 ? C.accentSoft : C.canvas, 28 + ri * 70, 122, 999);
    await T(card, 'role label', roles[ri], FONT, ri === 0 ? 'Bold' : 'Medium', 11, ri === 0 ? C.accent : C.muted, 28 + ri * 70 + 14, 131);
  }
  await T(card, 'field label', 'Email or mobile', FONT, 'SemiBold', 12, C.ink, 28, 176);
  rect(card, 'input', 274, 44, C.canvas, 28, 196, 20);
  await T(card, 'input value', D.seeds.email, FONT, 'Regular', 13, C.muted, 44, 210);
  await T(card, 'field label 2', 'Password', FONT, 'SemiBold', 12, C.ink, 28, 256);
  rect(card, 'input 2', 274, 44, C.canvas, 28, 276, 20);
  await T(card, 'input dots', '••••••••', FONT, 'Regular', 13, C.muted, 44, 290);
  btn(card, 'Sign in', 28, 344, 274, C.accent, '#FFFFFF');
  await T(card, 'secure', 'Free for SANBS donors · no payment', MONO, 'Medium', 9, C.muted, 66, 410, { track: 6 });
  icon(card, 'shield-check', C.ok, 44, 408, 13, 2.2);

  /* D03 home, ready to book ────────────────────────────────────────── */
  s = screen('D03 · Home — ready to book', C.canvas);
  await h1(s, 'greeting', 'Good morning', 20, 34, 30);
  await T(s, 'greeting name', 'Thabo', DISPLAY, 'ExtraBold', 30, C.accent, 20, 68, { track: -4 });
  rect(s, 'initials', 44, 44, C.ink, 326, 40, 999);
  await T(s, 'initials text', D.seeds.initials, FONT, 'Bold', 14, '#FFFFFF', 338, 54);
  mapCard(s, 20, 120, 350, 170, true);
  chip(s, 'SANBS SANDTON DONOR CENTRE', 'rgba(255,255,255,0.14)', '#FFFFFF', 36, 250);
  rect(s, 'ready panel', 350, 330, C.paper, 20, 312, 24);
  await kicker(s, 'BEFORE YOUR RIDE', 40, 336);
  await T(s, 'ready title', 'Ride-ready checklist', DISPLAY, 'Bold', 16, C.ink, 40, 356);
  for (var ci = 0; ci < D.checklist.length; ci++) {
    var cy = 392 + ci * 52;
    rect(s, 'tick', 22, 22, C.accentSoft, 40, cy, 999);
    icon(s, 'check', C.accent, 45, cy + 5, 12, 3);
    await T(s, 'check title', D.checklist[ci][0], FONT, 'SemiBold', 13, C.ink, 72, cy);
    await T(s, 'check sub', D.checklist[ci][1], FONT, 'Regular', 11, C.muted, 72, cy + 17, { w: 280, lh: 15 });
  }
  icon(s, 'heart-handshake', C.accent, 40, 606, 16, 2);
  await T(s, 'impact', '3 free rides logged', FONT, 'SemiBold', 13, C.ink, 64, 604);
  await T(s, 'impact sub', 'Every SANBS RIDE trip keeps a Gauteng donation slot filled.', FONT, 'Regular', 11, C.muted, 64, 621);
  rail(s, 'home');

  /* D04 home, live ride ────────────────────────────────────────────── */
  s = screen('D04 · Home — live ride', C.canvas);
  await h1(s, 'greeting', 'Good morning', 20, 30, 24);
  await T(s, 'greeting name', 'Thabo', DISPLAY, 'ExtraBold', 24, C.accent, 150, 32, { track: -3.5 });
  rect(s, 'telemetry hero', 350, 300, C.ink, 20, 90, 28);
  await kicker(s, 'LIVE · OUTBOUND', 44, 116, C.accentBright);
  gauge(s, 100, 210, 46, 0.45);
  await T(s, 'eta', '12 min', DISPLAY, 'ExtraBold', 24, '#FFFFFF', 72, 196, { track: -3.5 });
  await T(s, 'eta sub', 'to pickup', MONO, 'Medium', 9, 'rgba(255,255,255,0.7)', 76, 224, { track: 8 });
  await T(s, 'status', D.statuses.onTheWay, FONT, 'Regular', 13, 'rgba(255,255,255,0.86)', 170, 190, { w: 180, lh: 20 });
  rect(s, 'driver disc', 40, 40, 'rgba(255,255,255,0.12)', 44, 300, 999);
  await T(s, 'driver initials', D.seeds.driverInitials, FONT, 'Bold', 13, '#FFFFFF', 56, 312);
  await T(s, 'driver name', D.seeds.driver, FONT, 'SemiBold', 13, '#FFFFFF', 96, 302);
  await T(s, 'driver meta', D.seeds.vehicle + ' · ' + D.seeds.driverPhone, MONO, 'Medium', 9, 'rgba(255,255,255,0.7)', 96, 320, { track: 4 });
  rect(s, 'pickup card', 350, 64, C.paper, 20, 410, 20);
  icon(s, 'map-pin', C.accent, 40, 432, 18, 2.2);
  await T(s, 'pickup', D.seeds.pickup, FONT, 'Medium', 12, C.ink, 68, 435, { w: 280 });
  rail(s, 'home');

  /* D05 request, step 1 ────────────────────────────────────────────── */
  s = screen('D05 · Book — Where to?', C.paper);
  mapCard(s, 0, 0, 390, 250, false);
  rect(s, 'back disc', 40, 40, C.paper, 16, 16, 999);
  icon(s, 'arrow-left', C.ink, 26, 26, 19, 2.2);
  rect(s, 'close disc', 40, 40, C.paper, 334, 16, 999);
  icon(s, 'x', C.ink, 345, 27, 18, 2.2);
  var sheet = frame(s, 'request sheet', 390, 594, C.paper, 0, 250);
  sheet.cornerRadius = 28;
  rect(sheet, 'grab bar', 40, 4, C.canvas, 175, 10, 999);
  await kicker(sheet, 'BOOK A RIDE · STEP 1 OF 2', 24, 30);
  await h1(sheet, 'Where to?', 24, 50, 24);
  await T(sheet, 'label', 'Pickup address', FONT, 'SemiBold', 12, C.ink, 24, 96);
  rect(sheet, 'input', 342, 46, C.canvas, 24, 116, 20);
  icon(sheet, 'map-pin', C.accent, 40, 130, 17, 2.2);
  await T(sheet, 'input value', D.seeds.pickup, FONT, 'Regular', 12, C.ink, 66, 131, { w: 280 });
  await T(sheet, 'label 2', 'Donation centre', FONT, 'SemiBold', 12, C.ink, 24, 182);
  for (var li = 0; li < Math.min(2, D.centres.length); li++) {
    rect(sheet, 'centre row', 342, 58, li === 0 ? C.accentSoft : C.canvas, 24, 202 + li * 66, 16);
    await T(sheet, 'centre name', D.centres[li].name, FONT, 'SemiBold', 13, C.ink, 40, 214 + li * 66);
    await T(sheet, 'centre addr', D.centres[li].address, FONT, 'Regular', 11, C.muted, 40, 232 + li * 66);
    if (li === 0) ring(sheet, 'selected', 18, C.accent, 330, 222 + li * 66, 5);
  }
  btn(sheet, 'Continue', 24, 356, 292, C.accent, '#FFFFFF');
  icon(sheet, 'arrow-right', '#FFFFFF', 284, 371, 17, 2.4);
  ring(sheet, 'help circle', 46, C.ink, 328, 356, 1.5);
  icon(sheet, 'circle-help', C.ink, 341, 369, 20, 2);
  icon(sheet, 'shield-check', C.ok, 96, 424, 13, 2.2);
  await T(sheet, 'secure', 'Free for SANBS donors · no payment', MONO, 'Medium', 9, C.muted, 116, 426, { track: 6 });

  /* D06 request, step 2 ────────────────────────────────────────────── */
  s = screen('D06 · Book — Confirm ride', C.paper);
  mapCard(s, 0, 0, 390, 250, true);
  rect(s, 'back disc', 40, 40, C.paper, 16, 16, 999);
  icon(s, 'arrow-left', C.ink, 26, 26, 19, 2.2);
  var sheet2 = frame(s, 'confirm sheet', 390, 594, C.paper, 0, 250);
  sheet2.cornerRadius = 28;
  rect(sheet2, 'grab bar', 40, 4, C.canvas, 175, 10, 999);
  await kicker(sheet2, 'CONFIRM · STEP 2 OF 2', 24, 30);
  await h1(sheet2, 'Confirm ride', 24, 50, 24);
  var rows = [['Pickup', D.seeds.pickup], ['Centre', D.centres[0].name + ' — ' + D.centres[0].address], ['Appointment', D.seeds.date + ' · ' + D.seeds.time]];
  for (var r2 = 0; r2 < rows.length; r2++) {
    var ry = 100 + r2 * 64;
    await T(sheet2, 'row label', rows[r2][0].toUpperCase(), MONO, 'Medium', 9, C.muted, 24, ry, { track: 10 });
    await T(sheet2, 'row value', rows[r2][1], FONT, 'Medium', 13, C.ink, 24, ry + 16, { w: 330, lh: 19 });
    rect(sheet2, 'row rule', 342, 1, C.canvas, 24, ry + 50);
  }
  btn(sheet2, 'Request ride', 24, 320, 292, C.accent, '#FFFFFF');
  ring(sheet2, 'help circle', 46, C.ink, 328, 320, 1.5);
  icon(sheet2, 'circle-help', C.ink, 341, 333, 20, 2);
  icon(sheet2, 'shield-check', C.ok, 96, 388, 13, 2.2);
  await T(sheet2, 'secure', 'Free for SANBS donors · no payment', MONO, 'Medium', 9, C.muted, 116, 390, { track: 6 });

  /* D07 confirmation ───────────────────────────────────────────────── */
  s = screen('D07 · Confirmation', C.paper);
  icon(s, 'x', C.muted, 350, 34, 18, 2.2);
  rect(s, 'check disc', 64, 64, C.accentSoft, 163, 90, 999);
  icon(s, 'check', C.accent, 182, 109, 26, 2.8);
  await kicker(s, 'REQUEST SENT', 147, 178);
  await h1(s, 'Your ride request is in.', 45, 200, 24);
  await T(s, 'body', 'No available driver is estimated to be within five minutes, so Transport Ops will review and dispatch one. Your verified pickup point and selected centre are shared with all journey roles.', FONT, 'Regular', 13, C.muted, 45, 240, { w: 300, lh: 20 });
  rect(s, 'ref card', 310, 62, C.canvas, 40, 320, 16);
  await T(s, 'ref label', 'BOOKING REFERENCE', MONO, 'Medium', 9, C.muted, 58, 334, { track: 10 });
  await T(s, 'ref value', D.seeds.ref, MONO, 'SemiBold', 14, C.ink, 58, 350, { track: 4 });
  chip(s, 'AWAITING DRIVER', C.accentSoft, C.accent, 218, 348);
  icon(s, 'calendar-days', C.accent, 44, 408, 16, 2);
  await T(s, 'centre', D.centres[0].name, FONT, 'SemiBold', 13, C.ink, 70, 402);
  await T(s, 'when', D.seeds.date + ' · ' + D.seeds.time, FONT, 'Regular', 11, C.muted, 70, 420);
  icon(s, 'clock-3', C.accent, 44, 456, 16, 2);
  await T(s, 'next title', 'What happens next', FONT, 'SemiBold', 13, C.ink, 70, 450);
  await T(s, 'next body', 'Transport Ops will dispatch a driver estimated within five minutes. You can check updates in My journey.', FONT, 'Regular', 11, C.muted, 70, 468, { w: 280, lh: 16 });
  btn(s, 'View my journey', 40, 540, 310, C.accent, '#FFFFFF');
  await T(s, 'text button', 'Back to home', FONT, 'SemiBold', 13, C.muted, 152, 606);

  /* D08 journey ────────────────────────────────────────────────────── */
  s = screen('D08 · My journey', C.canvas);
  rect(s, 'back disc', 40, 40, C.paper, 20, 28, 999);
  icon(s, 'arrow-left', C.ink, 30, 38, 19, 2.2);
  await h1(s, 'My journey', 72, 36, 24);
  chip(s, 'OUTBOUND', C.accentSoft, C.accent, 300, 40);
  rect(s, 'journey hero', 350, 190, C.ink, 20, 96, 28);
  await kicker(s, 'LIVE · OUTBOUND', 44, 120, C.accentBright);
  gauge(s, 96, 200, 40, 0.66);
  await T(s, 'readout', 'On board', DISPLAY, 'ExtraBold', 18, '#FFFFFF', 66, 192, { track: -3 });
  await T(s, 'status', D.statuses.onBoard, FONT, 'Regular', 13, 'rgba(255,255,255,0.86)', 160, 180, { w: 190, lh: 20 });
  rect(s, 'stops card', 350, 300, C.paper, 20, 306, 24);
  var stops = [['Request received', '07:42', 'done'], ['Driver assigned', '07:45', 'done'], ['Donor picked up', '08:02', 'current'], ['Arrived at centre', '08:20', 'todo']];
  for (var si = 0; si < stops.length; si++) {
    var sy = 336 + si * 64;
    if (si < 3) rect(s, 'stop line', 2, 40, C.canvas, 51, sy + 18);
    if (stops[si][2] === 'done') { rect(s, 'stop dot', 18, 18, C.accent, 43, sy, 999); icon(s, 'check', '#FFFFFF', 47, sy + 4, 10, 3); }
    else if (stops[si][2] === 'current') { ring(s, 'stop pulse', 18, C.accent, 43, sy, 5); rect(s, 'stop core', 8, 8, C.accent, 48, sy + 5, 999); }
    else rect(s, 'stop dot', 18, 18, C.canvas, 43, sy, 999);
    await T(s, 'stop title', stops[si][0], FONT, stops[si][2] === 'todo' ? 'Medium' : 'SemiBold', 13, stops[si][2] === 'todo' ? C.muted : C.ink, 76, sy);
    await T(s, 'stop time', stops[si][1], MONO, 'Medium', 10, C.muted, 320, sy + 2, { track: 6 });
  }
  icon(s, 'circle-help', C.accent, 150, 640, 18, 2.2);
  await T(s, 'help link', 'Transport help', FONT, 'SemiBold', 13, C.accent, 176, 642);
  rail(s, 'home');

  /* D09 trips ──────────────────────────────────────────────────────── */
  s = screen('D09 · My trips', C.canvas);
  await h1(s, 'My trips', 20, 34, 30);
  chip(s, '3 RIDES', C.paper, C.muted, 150, 42);
  var filters = ['All', 'Active', 'Completed', 'Cancelled'];
  for (var fi = 0; fi < 4; fi++) {
    var fx = 34 + fi * 88;
    rect(s, 'filter/' + filters[fi], 56, 56, fi === 0 ? C.ink : C.paper, fx, 92, 999);
    await T(s, 'filter label', filters[fi], FONT, fi === 0 ? 'SemiBold' : 'Medium', 10, fi === 0 ? '#FFFFFF' : C.muted, fx + 28 - filters[fi].length * 2.6, 114);
  }
  var trips = [[D.seeds.ref, D.seeds.date, 'Sandown → Sandton Donor Centre', 'AWAITING DRIVER', C.accentSoft, C.accent], ['SR-261114-005', 'Friday, 14 November 2026', 'Sandown → Randburg Donor Centre', 'COMPLETED', 'rgba(15,123,79,0.12)', C.ok], ['SR-261028-002', 'Wednesday, 28 October 2026', 'Sandown → Sandton Donor Centre', 'COMPLETED', 'rgba(15,123,79,0.12)', C.ok]];
  for (var ti = 0; ti < trips.length; ti++) {
    var ty = 176 + ti * 108;
    rect(s, 'trip card', 350, 96, C.paper, 20, ty, 20);
    await T(s, 'trip ref', trips[ti][0], MONO, 'SemiBold', 10, C.accent, 40, ty + 16, { track: 6 });
    await T(s, 'trip date', trips[ti][1], FONT, 'Regular', 11, C.muted, 40, ty + 34);
    await T(s, 'trip route', trips[ti][2], FONT, 'SemiBold', 13, C.ink, 40, ty + 54);
    chip(s, trips[ti][3], trips[ti][4], trips[ti][5], 250, ty + 14);
  }
  rail(s, 'trips');

  /* D10 profile ────────────────────────────────────────────────────── */
  s = screen('D10 · Profile', C.canvas);
  rect(s, 'initials disk', 72, 72, C.accent, 159, 40, 999);
  await T(s, 'initials', D.seeds.initials, DISPLAY, 'ExtraBold', 26, '#FFFFFF', 181, 62, { track: -3 });
  await h1(s, D.seeds.donor, 96, 128, 24);
  await T(s, 'meta', D.seeds.phone + ' · SANBS Donor', FONT, 'Regular', 12, C.muted, 116, 160);
  btn(s, 'Edit profile', 60, 190, 130, C.accent, '#FFFFFF');
  btn(s, 'Book a ride', 200, 190, 130, C.ink, '#FFFFFF');
  rect(s, 'metrics', 350, 110, C.ink, 20, 260, 24);
  var metrics = [['TRIPS', '3', C.accentBright], ['STATUS', 'Ready', '#FFFFFF'], ['DONOR FARE', 'Free', '#FFFFFF']];
  for (var mi = 0; mi < 3; mi++) {
    await T(s, 'metric label', metrics[mi][0], MONO, 'Medium', 9, 'rgba(255,255,255,0.66)', 44 + mi * 110, 284, { track: 10 });
    await T(s, 'metric value', metrics[mi][1], DISPLAY, 'ExtraBold', 22, metrics[mi][2], 44 + mi * 110, 300, { track: -3 });
  }
  rect(s, 'metric bar track', 302, 6, 'rgba(255,255,255,0.16)', 44, 340, 999);
  rect(s, 'metric bar', 205, 6, C.accentBright, 44, 340, 999);
  await T(s, 'group label', 'SAVED SETTINGS', MONO, 'Medium', 9, C.muted, 24, 396, { track: 12 });
  var settings = [['map-pin', 'Pickup address', D.seeds.pickup], ['phone', 'Mobile', D.seeds.phone], ['circle-help', 'Help & safety', 'Report a problem, change pickup']];
  for (var gi = 0; gi < settings.length; gi++) {
    var gy = 416 + gi * 66;
    rect(s, 'setting row', 350, 58, C.paper, 20, gy, 20);
    icon(s, settings[gi][0], C.accent, 40, gy + 20, 18, 2.2);
    await T(s, 'setting label', settings[gi][1], FONT, 'SemiBold', 13, C.ink, 70, gy + 12);
    await T(s, 'setting value', settings[gi][2], FONT, 'Regular', 11, C.muted, 70, gy + 30, { w: 260 });
  }
  rail(s, 'profile');

  /* D11 help & safety ──────────────────────────────────────────────── */
  s = screen('D11 · Help & safety', C.canvas);
  rect(s, 'back disc', 40, 40, C.paper, 20, 28, 999);
  icon(s, 'arrow-left', C.ink, 30, 38, 19, 2.2);
  await h1(s, 'Help & safety', 72, 36, 24);
  var helps = [['Report a problem', 'Something wrong with this journey? Tell SANBS now.'], ['Change pickup point', 'Move pickup within your verified address area.']];
  for (var hi = 0; hi < helps.length; hi++) {
    var hy = 96 + hi * 78;
    rect(s, 'help row', 350, 66, C.paper, 20, hy, 20);
    await T(s, 'help title', helps[hi][0], FONT, 'SemiBold', 14, C.ink, 40, hy + 14);
    await T(s, 'help sub', helps[hi][1], FONT, 'Regular', 11, C.muted, 40, hy + 34, { w: 280 });
    icon(s, 'arrow-right', C.muted, 330, hy + 24, 18, 2.2);
  }
  rect(s, 'privacy card', 350, 120, C.accentSoft, 20, 262, 24);
  icon(s, 'shield-check', C.accent, 44, 286, 18, 2.2);
  await T(s, 'privacy title', 'Your data stays minimal', FONT, 'Bold', 14, C.ink, 72, 284);
  await T(s, 'privacy body', 'Drivers receive only pickup and trip details needed to complete the ride.', FONT, 'Regular', 12, C.muted, 72, 306, { w: 270, lh: 18 });
  await T(s, 'free line', 'Free for SANBS donors · no payment', MONO, 'Medium', 10, C.accent, 92, 410, { track: 8 });

  figma.currentPage = figma.root.children[0];
  figma.closePlugin('Donor screens built — 11 pages. Save as your .fig and keep editing.');
}
main();
`;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'code.js'), 'var DATA = ' + JSON.stringify(DATA, null, 2) + ';\n' + BODY);
fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify({
  name: 'SANBS RIDE Donor Screens Builder',
  id: 'sanbs-ride-donor-screens-builder',
  api: '1.0.0',
  main: 'code.js',
  editorType: ['figma'],
}, null, 2) + '\n');

fs.writeFileSync(path.join(path.resolve(rootDir, '..'), 'figma', 'DONOR-SCREENS.md'), `# SANBS RIDE · Donor app screens for Figma

Generated by \`SANBS•RIDES/scripts/build-figma-donor.mjs\` (\`npm run build:figma:donor\`).
Figma's \`.fig\` is proprietary, so this is a development plugin that rebuilds
every Donor screen inside Figma as editable nodes — run it once in a new file,
then **Save as…** and that file is your working \`.fig\`.

## Run it

1. Figma desktop app → **Plugins → Development → Import plugin from manifest…** →
   \`figma/donor-plugin/manifest.json\`.
2. New design file → **Plugins → Development → SANBS RIDE Donor Screens Builder → Run**.
3. Eleven pages appear, one per screen, each a 390×844 frame inside the
   46-radius device bezel from \`--r-device\`:

| Page | Screen |
| --- | --- |
| D01 | Splash — solid red, white lockup, ripple rings, live sea |
| D02 | Sign in — auth card, role tabs, fields, CTA |
| D03 | Home, ready to book — greeting, stealth route map, ride-ready checklist |
| D04 | Home, live ride — carbon telemetry hero, gauge, driver row |
| D05 | Book step 1 — Where to? (pickup + centre picker sheet) |
| D06 | Book step 2 — Confirm ride |
| D07 | Confirmation — reference, appointment, what happens next |
| D08 | My journey — live gauge + journey stops |
| D09 | My trips — filter circles + trip cards |
| D10 | Profile — hero, dark metrics, saved settings |
| D11 | Help & safety — actions + privacy note |

## What is real vs. placed

- **Real:** every colour, radius, type size/weight/tracking comes from
  \`tokens.js\`; logo and blood-drop vectors from \`BRAND_ARTWORK\`; lucide stroke
  icons from the installed icon set; wave geometry/fills from \`AuthFlow.jsx\`;
  all copy verbatim from \`DonorApp.jsx\` / \`AuthFlow.jsx\` / \`domain.js\`
  (greeting, checklist, statuses, centres, booking reference, privacy note).
- **Placed for you to refine:** exact x/y of cards and rows (the app lays these
  out in CSS; Figma needs static positions), map artwork (schematic route),
  gauge percentages. Treat every frame as a working artboard — move, restyle,
  componentise; the tokens and styles from the identity plugin
  (\`figma/plugin/\`) apply here too.

Regenerate after token or copy changes: \`npm run build:figma:donor\`, then run
the plugin in a fresh file and diff against your working \`.fig\`.
`);

console.log('Donor screens Figma plugin written → figma/donor-plugin/ (+ figma/DONOR-SCREENS.md), ' + Object.keys(icons).length + ' lucide icons embedded');
