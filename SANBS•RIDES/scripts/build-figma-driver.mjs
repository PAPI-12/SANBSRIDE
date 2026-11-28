#!/usr/bin/env node
/* SANBS RIDE · Figma builder for the DRIVER app screens.
 *
 *   cd SANBS•RIDES && npm run build:figma:driver
 *
 * Emits figma/driver-plugin/ — a development plugin that rebuilds every
 * Driver screen as editable Figma nodes, using the shared node primitives in
 * scripts/figma-plugin-helpers.mjs (same ones the Donor builder uses).
 * Colours/radii/type from tokens.js, logo vectors from BRAND_ARTWORK, lucide
 * stroke icons from node_modules, copy verbatim from DriverApp.jsx /
 * domain.js (availability states, assignment and navigation labels, report
 * stats, profile metrics). Run once in a new Figma file, save as your .fig.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FIGMA_HELPERS } from './figma-plugin-helpers.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(path.resolve(rootDir, '..'), 'figma', 'driver-plugin');
const tokens = await import(new URL(`file://${path.join(rootDir, 'src', 'design-system', 'tokens.js')}`).href);
const domain = await import(new URL(`file://${path.join(rootDir, 'src', 'domain.js')}`).href);
const { BRAND_ARTWORK, COLORS } = tokens;

const ICON_NAMES = ['navigation', 'truck', 'bar-chart-3', 'user-round', 'arrow-right', 'arrow-left', 'check', 'x', 'map-pin', 'phone', 'circle-help', 'clock-3', 'shield-check', 'calendar-days', 'download', 'toggle-left'];
const icons = {};
for (const name of ICON_NAMES) {
  const file = path.join(rootDir, 'node_modules', 'lucide-react', 'dist', 'esm', 'icons', `${name}.js`);
  if (!fs.existsSync(file)) continue;
  icons[name] = [...fs.readFileSync(file, 'utf8').matchAll(/d:\s*"([^"]+)"/g)].map((m) => m[1]);
}
if (!Object.keys(icons).length) {
  console.error('✗ lucide-react not installed — run npm ci in SANBS•RIDES first.');
  process.exit(1);
}

const driver = domain.DRIVER_SEEDS[0];
const today = new Date();
const DATA = {
  colors: COLORS,
  paths: { mark: BRAND_ARTWORK.markPath, drop: BRAND_ARTWORK.accentDotPath, sub: BRAND_ARTWORK.submarkPath },
  waves: [0, 1, 2].map((i) => {
    const [y, lift] = [[196, 64], [216, 54], [238, 44]][i];
    return { d: `M0 ${y} Q 180 ${y - lift} 360 ${y} T 720 ${y} T 1080 ${y} T 1440 ${y} T 1800 ${y} T 2160 ${y} T 2520 ${y} T 2880 ${y} V320 H0 Z`, o: [0.07, 0.1, 0.14][i] };
  }),
  icons,
  seeds: {
    driver: driver.name, initials: driver.initials, typeLabel: driver.typeLabel, vehicle: driver.vehicle,
    registration: driver.registration, phone: driver.phone, verification: driver.verification,
    donor: 'Thabo Mokoena', donorInitials: 'TM', donorPhone: '082 555 0142',
    pickup: '22 West Street, Sandown, Sandton, Johannesburg',
    centre: domain.LOCATIONS[0].name, centreAddress: domain.LOCATIONS[0].address,
    date: today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    time: '07:40',
    ref: `SR-${String(today.getFullYear()).slice(2)}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}-008`,
  },
};

const MAIN = `
async function main() {
  var s;
  function rail4(parent, active) {
    rect(parent, 'tab bar', 390, 84, '#FFFFFF', 0, 760);
    var tabs = [['navigation', 'Today', 'today'], ['truck', 'Trips', 'trips'], ['bar-chart-3', 'Reports', 'reports'], ['user-round', 'Profile', 'profile']];
    for (var i = 0; i < 4; i++) {
      var cx = 49 + i * 97;
      var on = tabs[i][2] === active;
      rect(parent, 'dock/' + tabs[i][2], 44, 44, on ? C.ink : C.canvas, cx - 22, 770, 999);
      icon(parent, tabs[i][0], on ? '#FFFFFF' : C.muted, cx - 10, 782, 20, on ? 2.3 : 1.9);
      T(parent, 'dock label', tabs[i][1], FONT, on ? 'SemiBold' : 'Medium', 9, on ? C.ink : C.muted, cx - 16, 820, { track: 2 });
    }
  }
  function header(parent, pillBg, pillFg, pillText, dotHex) {
    rect(parent, 'avatar', 40, 40, C.accent, 20, 28, 999);
    T(parent, 'avatar initials', D.seeds.initials, FONT, 'Bold', 13, '#FFFFFF', 32, 40);
    T(parent, 'driver name', D.seeds.driver, FONT, 'SemiBold', 14, C.ink, 68, 32);
    T(parent, 'driver type', D.seeds.typeLabel, MONO, 'Medium', 9, C.muted, 68, 50, { track: 6 });
    rect(parent, 'availability pill', 92, 30, pillBg, 278, 33, 999);
    rect(parent, 'availability dot', 8, 8, dotHex, 292, 44, 999);
    T(parent, 'availability text', pillText, FONT, 'SemiBold', 11, pillFg, 306, 42);
  }
  function shiftStrip(parent, activeLabel, activeCount, doneCount, statusText, dotHex) {
    rect(parent, 'shift strip', 350, 64, '#FFFFFF', 20, 92, 20);
    T(parent, 'active count', String(activeCount), DISPLAY, 'ExtraBold', 22, C.ink, 44, 104, { track: -3 });
    T(parent, 'active label', activeLabel, FONT, 'Medium', 10, C.muted, 44, 132);
    rect(parent, 'divider', 1, 32, C.canvas, 158, 108);
    T(parent, 'done count', String(doneCount), DISPLAY, 'ExtraBold', 22, C.ink, 182, 104, { track: -3 });
    T(parent, 'done label', 'Completed today', FONT, 'Medium', 10, C.muted, 182, 132);
    rect(parent, 'status dot', 8, 8, dotHex, 288, 118, 999);
    T(parent, 'status text', statusText, MONO, 'Medium', 9, C.muted, 302, 114, { track: 6 });
  }

  /* R01 splash ─────────────────────────────────────────────────────── */
  s = screen('R01 · Splash', C.accent);
  lockup(s, 'lockup white', 230, 80, 300, '#FFFFFF', '#FFFFFF');
  ring(s, 'ripple 1', 120, '#FFFFFF', 135, 470, 2, 0.35);
  ring(s, 'ripple 2', 190, '#FFFFFF', 100, 435, 2, 0.2);
  sea(s, 660);

  /* R02 sign in (driver workspace active) ──────────────────────────── */
  s = screen('R02 · Sign in', C.accent);
  sea(s, 640);
  var card = frame(s, 'auth card', 330, 500, C.paper, 30, 150, 28);
  rect(card, 'mode pill track', 200, 34, C.canvas, 65, 24, 999);
  rect(card, 'mode pill active', 100, 34, C.ink, 65, 24, 999);
  await T(card, 'mode active', 'Sign in', FONT, 'SemiBold', 12, '#FFFFFF', 88, 33);
  await T(card, 'mode idle', 'Create account', FONT, 'Medium', 12, C.muted, 178, 33);
  await h1(card, 'Sign in', 28, 78, 24);
  var roles = ['Donor', 'Driver', 'Staff', 'Ops'];
  for (var ri = 0; ri < 4; ri++) {
    rect(card, 'role/' + roles[ri], 66, 30, ri === 1 ? C.accentSoft : C.canvas, 28 + ri * 70, 122, 999);
    await T(card, 'role label', roles[ri], FONT, ri === 1 ? 'Bold' : 'Medium', 11, ri === 1 ? C.accent : C.muted, 28 + ri * 70 + 14, 131);
  }
  await T(card, 'field label', 'Email or mobile', FONT, 'SemiBold', 12, C.ink, 28, 176);
  rect(card, 'input', 274, 44, C.canvas, 28, 196, 20);
  await T(card, 'input value', 'sipho.dlamini@sanbsride.example.za', FONT, 'Regular', 13, C.muted, 44, 210);
  await T(card, 'field label 2', 'Password', FONT, 'SemiBold', 12, C.ink, 28, 256);
  rect(card, 'input 2', 274, 44, C.canvas, 28, 276, 20);
  await T(card, 'input dots', '••••••••', FONT, 'Regular', 13, C.muted, 44, 290);
  btn(card, 'Sign in', 28, 344, 274, C.accent, '#FFFFFF');
  icon(card, 'shield-check', C.ok, 44, 408, 13, 2.2);
  await T(card, 'secure', 'Free for SANBS donors · no payment', MONO, 'Medium', 9, C.muted, 66, 410, { track: 6 });

  /* R03 today — offline ────────────────────────────────────────────── */
  s = screen('R03 · Today — offline', C.canvas);
  header(s, C.paper, C.muted, 'Offline', C.muted);
  shiftStrip(s, 'Active trip', 0, 2, 'Offline', C.muted);
  rect(s, 'empty card', 350, 320, '#FFFFFF', 20, 180, 24);
  ring(s, 'empty ring', 84, C.canvas, 153, 216, 0);
  s.children[s.children.length - 1].fills = [solid(C.canvas)];
  icon(s, 'toggle-left', C.muted, 179, 242, 32, 2);
  await T(s, 'empty title', 'You’re offline.', DISPLAY, 'ExtraBold', 24, C.ink, 40, 330, { w: 310, align: 'CENTER', track: -3.5 });
  await T(s, 'empty body', 'Go online when you are ready to receive trips.', FONT, 'Regular', 13, C.muted, 40, 368, { w: 310, align: 'CENTER', lh: 20 });
  btn(s, 'Go online', 70, 414, 250, C.accent, '#FFFFFF');
  icon(s, 'arrow-right', '#FFFFFF', 268, 429, 15, 2.4);
  rail4(s, 'today');

  /* R04 today — available for dispatch ─────────────────────────────── */
  s = screen('R04 · Today — available', C.canvas);
  header(s, 'rgba(15,123,79,0.12)', C.ok, 'Online', C.ok);
  shiftStrip(s, 'Active trip', 0, 2, 'Available for dispatch', C.ok);
  rect(s, 'empty card', 350, 320, '#FFFFFF', 20, 180, 24);
  var okRing = ring(s, 'empty ring', 84, C.ok, 153, 216, 0);
  okRing.fills = [solid('rgba(15,123,79,0.12)')];
  okRing.strokes = [];
  icon(s, 'toggle-left', C.ok, 179, 242, 32, 2);
  await T(s, 'empty title', 'You’re ready for dispatch.', DISPLAY, 'ExtraBold', 24, C.ink, 40, 330, { w: 310, align: 'CENTER', track: -3.5 });
  await T(s, 'empty body', 'A new assignment from transport operations will show here.', FONT, 'Regular', 13, C.muted, 40, 368, { w: 310, align: 'CENTER', lh: 20 });
  btn(s, 'You’re available', 70, 414, 250, C.canvas, C.ink);
  rail4(s, 'today');

  /* R05 today — new assignment offer ───────────────────────────────── */
  s = screen('R05 · Today — new assignment', C.canvas);
  header(s, 'rgba(15,123,79,0.12)', C.ok, 'Online', C.ok);
  shiftStrip(s, 'Active trip', 1, 2, 'Available for dispatch', C.ok);
  await kicker(s, 'NEW ASSIGNMENT', 20, 176);
  await T(s, 'ref', D.seeds.ref, MONO, 'SemiBold', 10, C.muted, 280, 178, { track: 6 });
  mapCard(s, 20, 196, 350, 150, true);
  rect(s, 'donor row', 350, 62, '#FFFFFF', 20, 362, 20);
  icon(s, 'map-pin', C.accent, 40, 384, 17, 2.2);
  await T(s, 'donor name', D.seeds.donor, FONT, 'SemiBold', 13, C.ink, 68, 376);
  await T(s, 'donor addr', D.seeds.pickup, FONT, 'Regular', 11, C.muted, 68, 394, { w: 280 });
  rect(s, 'centre row', 350, 62, '#FFFFFF', 20, 432, 20);
  icon(s, 'calendar-days', C.accent, 40, 454, 17, 2);
  await T(s, 'centre name', D.seeds.centre, FONT, 'SemiBold', 13, C.ink, 68, 446);
  await T(s, 'centre addr', D.seeds.centreAddress, FONT, 'Regular', 11, C.muted, 68, 464, { w: 280 });
  btn(s, 'Decline', 20, 512, 165, C.canvas, C.ink);
  btn(s, 'Accept trip', 195, 512, 175, C.accent, '#FFFFFF');
  icon(s, 'arrow-right', '#FFFFFF', 322, 527, 15, 2.4);
  rail4(s, 'today');

  /* R06 today — current trip, navigation mode ──────────────────────── */
  s = screen('R06 · Today — navigation mode', C.canvas);
  header(s, C.ink, '#FFFFFF', 'On trip', C.accentBright);
  shiftStrip(s, 'Active trip', 1, 2, 'On a trip', C.accentBright);
  await kicker(s, 'CURRENT TRIP', 20, 176);
  await T(s, 'ref', D.seeds.ref, MONO, 'SemiBold', 10, C.muted, 280, 178, { track: 6 });
  rect(s, 'nav card', 350, 250, C.ink, 20, 196, 28);
  await kicker(s, 'NAVIGATION MODE', 44, 220, C.accentBright);
  await T(s, 'route name', 'Navigate to ' + D.seeds.pickup, FONT, 'SemiBold', 15, '#FFFFFF', 44, 244, { w: 300, lh: 22 });
  await T(s, 'route meta', '2.4 km · 8 min · Sandown', MONO, 'Medium', 10, 'rgba(255,255,255,0.7)', 44, 292, { track: 6 });
  rect(s, 'donor disc', 40, 40, 'rgba(255,255,255,0.12)', 44, 320, 999);
  await T(s, 'donor initials', D.seeds.donorInitials, FONT, 'Bold', 13, '#FFFFFF', 56, 332);
  await T(s, 'donor name', D.seeds.donor, FONT, 'SemiBold', 13, '#FFFFFF', 96, 322);
  icon(s, 'phone', 'rgba(255,255,255,0.7)', 96, 342, 12, 2);
  await T(s, 'donor phone', D.seeds.donorPhone, MONO, 'Medium', 9, 'rgba(255,255,255,0.7)', 114, 344, { track: 4 });
  btn(s, 'I’ve arrived', 44, 380, 262, C.accent, '#FFFFFF');
  rect(s, 'stops card', 350, 118, '#FFFFFF', 20, 466, 20);
  rect(s, 'stop done', 16, 16, C.accent, 44, 490, 999);
  icon(s, 'check', '#FFFFFF', 47, 493, 10, 3);
  await T(s, 'stop 1', 'Pickup · ' + D.seeds.pickup.split(',')[0], FONT, 'SemiBold', 12, C.ink, 72, 490, { w: 280 });
  rect(s, 'stop todo', 16, 16, C.canvas, 44, 530, 999);
  await T(s, 'stop 2', 'Centre · ' + D.seeds.centre, FONT, 'Medium', 12, C.muted, 72, 530, { w: 280 });
  rail4(s, 'today');

  /* R07 trips ──────────────────────────────────────────────────────── */
  s = screen('R07 · Trips', C.canvas);
  await h1(s, 'Trips', 20, 34, 30);
  chip(s, '4', '#FFFFFF', C.muted, 108, 42);
  var trips = [
    [D.seeds.ref, 'OUTBOUND', C.accentSoft, C.accent, D.seeds.date, 'Sandown → Sandton Donor Centre', 'ARRIVED AT SITE', C.canvas, C.ink],
    ['SR-261127-008R', 'RETURN', 'rgba(27,90,143,0.12)', C.info, D.seeds.date, 'Sandton Donor Centre → Sandown', 'COMPLETED', 'rgba(15,123,79,0.12)', C.ok],
    ['SR-261120-006', 'OUTBOUND', C.accentSoft, C.accent, 'Friday, 20 November 2026', 'Sandown → Randburg Donor Centre', 'COMPLETED', 'rgba(15,123,79,0.12)', C.ok],
    ['SR-261114-005', 'OUTBOUND', C.accentSoft, C.accent, 'Friday, 14 November 2026', 'Sandown → Sandton Donor Centre', 'COMPLETED', 'rgba(15,123,79,0.12)', C.ok],
  ];
  for (var ti = 0; ti < trips.length; ti++) {
    var ty = 96 + ti * 96;
    rect(s, 'trip card', 350, 84, '#FFFFFF', 20, ty, 20);
    await T(s, 'trip ref', trips[ti][0], MONO, 'SemiBold', 10, C.accent, 40, ty + 14, { track: 6 });
    chip(s, trips[ti][1], trips[ti][2], trips[ti][3], 268, ty + 12);
    await T(s, 'trip date', trips[ti][4], FONT, 'Regular', 11, C.muted, 40, ty + 32);
    await T(s, 'trip route', trips[ti][5], FONT, 'SemiBold', 13, C.ink, 40, ty + 50, { w: 200 });
    chip(s, trips[ti][6], trips[ti][7], trips[ti][8], 250, ty + 48);
  }
  rail4(s, 'trips');

  /* R08 reports ────────────────────────────────────────────────────── */
  s = screen('R08 · Reports', C.canvas);
  await kicker(s, 'YOUR TRANSPORT ACTIVITY', 20, 36);
  await h1(s, 'Reports', 20, 56, 30);
  await T(s, 'lede', 'Only trip activity recorded in this workspace is included.', FONT, 'Regular', 12, C.muted, 20, 96, { w: 290, lh: 18 });
  rect(s, 'export disc', 40, 40, '#FFFFFF', 330, 52, 999);
  icon(s, 'download', C.ink, 341, 63, 18, 2.2);
  var periods = ['Day', 'Week', 'Month', 'Quarter'];
  for (var pi = 0; pi < 4; pi++) {
    rect(s, 'period/' + periods[pi], 78, 30, pi === 1 ? C.ink : '#FFFFFF', 20 + pi * 84, 136, 999);
    await T(s, 'period label', periods[pi], FONT, pi === 1 ? 'SemiBold' : 'Medium', 11, pi === 1 ? '#FFFFFF' : C.muted, 20 + pi * 84 + 24, 145);
  }
  var stats = [['5', 'Trip legs', 'assigned in period', C.ink], ['4', 'Completed', 'arrivals recorded', C.ink], ['1', 'Return legs', 'assigned by operations', C.ink], ['1', 'Active now', 'still in progress', C.accent]];
  for (var si = 0; si < 4; si++) {
    var sx = 20 + (si % 2) * 177, sy = 186 + Math.floor(si / 2) * 94;
    rect(s, 'stat/' + stats[si][1], 167, 84, '#FFFFFF', sx, sy, 16);
    await T(s, 'stat value', stats[si][0], DISPLAY, 'ExtraBold', 22, stats[si][3], sx + 16, sy + 14, { track: -3 });
    await T(s, 'stat label', stats[si][1], FONT, 'SemiBold', 11, C.ink, sx + 16, sy + 44);
    await T(s, 'stat note', stats[si][2], MONO, 'Medium', 8, C.muted, sx + 16, sy + 62, { track: 4 });
  }
  rect(s, 'chart card', 350, 180, C.ink, 20, 384, 24);
  await T(s, 'chart head', 'ASSIGNED TRIP LEGS', MONO, 'Medium', 9, 'rgba(255,255,255,0.66)', 44, 408, { track: 10 });
  await T(s, 'chart value', '5', DISPLAY, 'ExtraBold', 20, '#FFFFFF', 330, 402, { track: -3 });
  icon(s, 'calendar-days', C.accentBright, 44, 428, 13, 2);
  await T(s, 'chart range', 'Last 7 days', MONO, 'Medium', 9, 'rgba(255,255,255,0.7)', 62, 430, { track: 6 });
  var bars = [40, 64, 52, 76, 60, 88, 70];
  for (var bi = 0; bi < 7; bi++) {
    rect(s, 'bar ' + bi, 28, bars[bi], bi === 5 ? C.accentBright : '#FFFFFF', 44 + bi * 44, 520 - bars[bi], 6, bi === 5 ? 1 : 0.25);
  }
  await T(s, 'chart foot', 'Transport assignments', MONO, 'Medium', 8, 'rgba(255,255,255,0.6)', 44, 536, { track: 4 });
  await T(s, 'chart foot 2', 'Workspace data', MONO, 'Medium', 8, 'rgba(255,255,255,0.6)', 280, 536, { track: 4 });
  rail4(s, 'reports');

  /* R09 profile ────────────────────────────────────────────────────── */
  s = screen('R09 · Profile', C.canvas);
  rect(s, 'hero', 350, 150, C.ink, 20, 28, 28);
  rect(s, 'avatar', 56, 56, C.accent, 44, 52, 999);
  await T(s, 'avatar initials', D.seeds.initials, DISPLAY, 'ExtraBold', 20, '#FFFFFF', 60, 68, { track: -3 });
  chip(s, 'AVAILABLE', 'rgba(15,123,79,0.25)', '#7BD5AE', 268, 52);
  await h1(s, D.seeds.driver, 112, 62, 22, '#FFFFFF');
  await T(s, 'vehicle', D.seeds.vehicle + ' · ' + D.seeds.registration, FONT, 'Regular', 12, 'rgba(255,255,255,0.7)', 112, 94);
  await T(s, 'verification', D.seeds.verification.toUpperCase() + ' DRIVER', MONO, 'Medium', 9, C.accentBright, 112, 118, { track: 10 });
  rect(s, 'stats row', 350, 74, '#FFFFFF', 20, 196, 20);
  var pstats = [['05', 'Assigned', C.ink], ['04', 'Completed', C.ink], ['01', 'Active', C.accent]];
  for (var qi = 0; qi < 3; qi++) {
    await T(s, 'pstat value', pstats[qi][0], DISPLAY, 'ExtraBold', 20, pstats[qi][2], 44 + qi * 116, 212, { track: -3 });
    await T(s, 'pstat label', pstats[qi][1], MONO, 'Medium', 9, C.muted, 44 + qi * 116, 240, { track: 8 });
  }
  rect(s, 'week card', 350, 84, '#FFFFFF', 20, 286, 24);
  await T(s, 'week label', 'LAST 7 DAYS', MONO, 'Medium', 9, C.muted, 44, 306, { track: 10 });
  await T(s, 'week value', '5 assigned trips', FONT, 'SemiBold', 13, C.ink, 44, 324);
  rect(s, 'week dot', 8, 8, C.ok, 252, 312, 999);
  await T(s, 'week status', 'RECORDED ACTIVITY', MONO, 'Medium', 8, C.muted, 266, 308, { track: 6 });
  rect(s, 'active trip card', 350, 110, '#FFFFFF', 20, 386, 20);
  await T(s, 'active title', 'Thabo · Donation pickup', FONT, 'SemiBold', 13, C.ink, 44, 404);
  await T(s, 'active sub', 'Outbound · pickup ' + D.seeds.time, FONT, 'Regular', 11, C.muted, 44, 422);
  rect(s, 'open trip btn', 150, 30, C.accent, 44, 446, 999);
  await T(s, 'open trip label', 'Open today’s trip', FONT, 'SemiBold', 11, '#FFFFFF', 62, 455);
  rect(s, 'nav btn', 140, 30, '#FFFFFF', 204, 446, 999);
  s.children[s.children.length - 1].strokes = [solid(C.ink)];
  s.children[s.children.length - 1].strokeWeight = 1;
  icon(s, 'navigation', C.ink, 218, 453, 15, 2.2);
  await T(s, 'nav label', 'Navigation mode', FONT, 'SemiBold', 11, C.ink, 238, 455);
  rect(s, 'support row', 350, 58, '#FFFFFF', 20, 512, 20);
  icon(s, 'circle-help', C.accent, 40, 532, 18, 2.2);
  await T(s, 'support label', 'Contact transport support', FONT, 'SemiBold', 13, C.ink, 70, 534);
  rail4(s, 'profile');

  figma.currentPage = figma.root.children[0];
  figma.closePlugin('Driver screens built — 9 pages. Save as your .fig and keep editing.');
}
main();
`;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'code.js'), 'var DATA = ' + JSON.stringify(DATA, null, 2) + ';\n' + FIGMA_HELPERS + MAIN);
fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify({
  name: 'SANBS RIDE Driver Screens Builder',
  id: 'sanbs-ride-driver-screens-builder',
  api: '1.0.0',
  main: 'code.js',
  editorType: ['figma'],
}, null, 2) + '\n');

fs.writeFileSync(path.join(path.resolve(rootDir, '..'), 'figma', 'DRIVER-SCREENS.md'), `# SANBS RIDE · Driver app screens for Figma

Generated by \`SANBS•RIDES/scripts/build-figma-driver.mjs\`
(\`npm run build:figma:driver\`), sharing the node primitives in
\`scripts/figma-plugin-helpers.mjs\` with the Donor builder. Run once in a new
Figma file, **Save as…** — that file is your working \`.fig\`.

## Run it

1. Figma desktop → **Plugins → Development → Import plugin from manifest…** →
   \`figma/driver-plugin/manifest.json\`.
2. New design file → **Plugins → Development → SANBS RIDE Driver Screens Builder → Run**.

| Page | Screen |
| --- | --- |
| R01 | Splash — solid red, white lockup, ripple rings, live sea |
| R02 | Sign in — Driver workspace tab active |
| R03 | Today, offline — “You’re offline.” + Go online |
| R04 | Today, available — “You’re ready for dispatch.” |
| R05 | Today, new assignment — kicker, route map, Decline / Accept trip |
| R06 | Today, navigation mode — ink nav card, “I’ve arrived”, stop list |
| R07 | Trips — outbound/return legs with status chips |
| R08 | Reports — period pills, stat cards, assigned-legs chart |
| R09 | Profile — ink hero, stats, last-7-days, active trip, support |

## Real vs. placed

- **Real:** token colours/radii/type; logo + blood-drop vectors; lucide stroke
  icons (navigation, truck, bar-chart-3, …); availability copy, assignment and
  navigation labels, report stat notes (“assigned in period”, “arrivals
  recorded”, “still in progress”), profile metrics — all verbatim from
  \`DriverApp.jsx\`; driver/vehicle/registration from \`DRIVER_SEEDS\`.
- **Placed:** static positions (the app lays out in CSS), the schematic route
  map and chart bars, gauge-free timings. Every frame is a working artboard.

Regenerate after token or copy changes, then diff against your working \`.fig\`.
`);

console.log('Driver screens Figma plugin written → figma/driver-plugin/ (+ figma/DRIVER-SCREENS.md), ' + Object.keys(icons).length + ' lucide icons embedded');
