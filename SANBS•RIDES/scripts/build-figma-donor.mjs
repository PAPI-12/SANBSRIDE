#!/usr/bin/env node
/**
 * Generates the COMPLETE Donor App Figma open deliverables directly from
 * SANBS•RIDES tokens, Lucide icons, domain data, and shipped JSX/CSS layouts:
 *
 *   1. ../figma/donor-svg/*.svg           — 19 standalone named-layer open SVGs
 *                                           + 00-all-donor-screens.svg overview
 *   2. ../figma/donor-plugin/             — Editable Figma Desktop builder plugin
 *      ├── manifest.json                    (creates 00 Overview + D01..D19 pages)
 *      └── code.js
 *   3. ../figma/DONOR-SCREENS.md          — Screen index & import guide
 *
 * Zero new/invented designs — 1:1 faithful reproduction of AuthFlow.jsx,
 * DonorApp.jsx, Shared.jsx, WorkflowModals.jsx, design.css, and mobile.css.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRAND_ARTWORK, COLORS } from '../src/design-system/tokens.js';
import { LOCATIONS } from '../src/domain.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const repoDir = path.resolve(rootDir, '..');
const pluginDir = path.join(repoDir, 'figma', 'donor-plugin');
const svgOutDir = path.join(repoDir, 'figma', 'donor-svg');
const docsOutPath = path.join(repoDir, 'figma', 'DONOR-SCREENS.md');
const protoDocsOutPath = path.join(repoDir, 'figma', 'DONOR-PROTOTYPE-FLOWS.md');

fs.mkdirSync(pluginDir, { recursive: true });
fs.mkdirSync(svgOutDir, { recursive: true });

/* ==========================================================================
   1. Dynamic Lucide Icon Loader (supports path, circle, rect, line, polygon, polyline)
   ========================================================================== */
const lucideDir = path.join(rootDir, 'node_modules', 'lucide-react', 'dist', 'esm', 'icons');
const LUCIDE_CACHE = new Map();

function loadLucideShapes(name) {
  if (LUCIDE_CACHE.has(name)) return LUCIDE_CACHE.get(name);
  const filePath = path.join(lucideDir, `${name}.js`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing Lucide icon module: ${filePath}`);
  }
  const src = fs.readFileSync(filePath, 'utf8');
  const match = src.match(/createLucideIcon\([^,]+,\s*(\[[\s\S]*?\])\s*\)/);
  if (!match) throw new Error(`Could not parse Lucide shapes in ${name}.js`);
  const shapes = Function(`"use strict"; return (${match[1]});`)();
  LUCIDE_CACHE.set(name, shapes);
  return shapes;
}

const REQUIRED_ICONS = [
  'arrow-left',
  'arrow-right',
  'building-2',
  'calendar-days',
  'car',
  'car-front',
  'check',
  'chevron-down',
  'chevron-right',
  'chevron-up',
  'circle-check',
  'circle-help',
  'clock-3',
  'compass',
  'droplets',
  'eye',
  'heart',
  'heart-handshake',
  'history',
  'house',
  'locate-fixed',
  'map-pin',
  'navigation',
  'phone',
  'radio',
  'search',
  'shield-check',
  'sparkles',
  'triangle-alert',
  'user-round',
  'x',
];

const LUCIDE_SHAPES = Object.fromEntries(REQUIRED_ICONS.map((k) => [k, loadLucideShapes(k)]));

function escapeAttr(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function escapeXmlText(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function lucideShapesToSvgElements(shapes) {
  return shapes.map(([tag, attrs]) => {
    const clean = Object.entries(attrs)
      .filter(([k]) => k !== 'key')
      .map(([k, v]) => `${k}="${escapeAttr(v)}"`)
      .join(' ');
    return `<${tag} ${clean}/>`;
  }).join('');
}

/* ==========================================================================
   2. Declarative Scene DSL Helpers
   ========================================================================== */
const N = {
  group: (name, children = [], opts = {}) => ({ type: 'group', name, children, ...opts }),
  clipFrame: (name, x, y, w, h, r, children = [], opts = {}) => ({ type: 'clipFrame', name, x, y, w, h, r, children, ...opts }),
  rect: (name, x, y, w, h, opts = {}) => ({ type: 'rect', name, x, y, w, h, ...opts }),
  circle: (name, cx, cy, r, opts = {}) => ({ type: 'circle', name, cx, cy, r, ...opts }),
  line: (name, x1, y1, x2, y2, opts = {}) => ({ type: 'line', name, x1, y1, x2, y2, ...opts }),
  path: (name, d, opts = {}) => ({ type: 'path', name, d, ...opts }),
  text: (name, x, y, value, opts = {}) => ({ type: 'text', name, x, y, value: String(value), ...opts }),
  icon: (name, iconName, x, y, size = 18, color = COLORS.ink, sw = 2) => ({
    type: 'icon',
    name,
    iconName,
    x,
    y,
    size,
    color,
    sw,
  }),
  rawSvg: (name, x, y, w, h, viewBox, innerSvg) => ({
    type: 'rawSvg',
    name,
    x,
    y,
    w,
    h,
    viewBox,
    innerSvg,
  }),
};

/* ==========================================================================
   3. Reusable Shipped Component Builders (1:1 from AuthFlow, Shared, DonorApp)
   ========================================================================== */
function brandMarkNode(name, x, y, h, tone = 'brand', showSubmark = true) {
  const w = Math.round(h * BRAND_ARTWORK.aspectRatio * 10) / 10;
  const word = tone === 'white' ? COLORS.white : tone === 'red' ? COLORS.accent : COLORS.ink;
  const drop = tone === 'white' ? COLORS.white : COLORS.accent;
  const sub = tone === 'white' ? COLORS.white : tone === 'red' ? COLORS.accent : COLORS.ink;
  const parts = [
    `<path fill="${word}" fill-rule="evenodd" d="${BRAND_ARTWORK.markPath}"/>`,
    `<path fill="${drop}" fill-rule="evenodd" d="${BRAND_ARTWORK.accentDotPath}"/>`,
    showSubmark ? `<path fill="${sub}" fill-rule="evenodd" d="${BRAND_ARTWORK.submarkPath}"/>` : '',
  ].join('');
  return N.rawSvg(name, x, y, w, h, BRAND_ARTWORK.viewBox, parts);
}

function authSeaStage(screenHeight) {
  // Exact AuthStageWaves geometry scaled for 390px viewport
  const w1 = 'M0 440C110 412 240 468 390 440V920H0Z';
  const w2 = 'M0 540C130 508 250 572 390 540V920H0Z';
  const w3 = 'M0 646C140 618 260 676 390 646V920H0Z';
  return N.group('auth-flow-stage', [
    N.rect('stage-red-bg', 0, 0, 390, screenHeight, { fill: COLORS.accent }),
    N.path('auth-stage-wave-slow', w1, { fill: '#FFFFFF', opacity: 0.07 }),
    N.path('auth-stage-wave-mid', w2, { fill: '#FFFFFF', opacity: 0.10 }),
    N.path('auth-stage-wave-fast', w3, { fill: '#FFFFFF', opacity: 0.14 }),
  ]);
}

function donorHeaderGreeting(eyebrow, headingLines, initials = 'TM', isHomeWelcome = false) {
  const nodes = [];
  if (eyebrow) {
    nodes.push(N.text('eyebrow', 20, 24, eyebrow, {
      family: 'JetBrains Mono',
      weight: 700,
      size: 10.5,
      color: COLORS.accent,
      letterSpacing: 1.0,
    }));
  }
  const headingY = eyebrow ? 43 : 24;
  nodes.push(N.text('greeting-heading', 20, headingY, headingLines, {
    family: 'Manrope',
    weight: 800,
    size: eyebrow ? 32 : 34,
    lineHeight: eyebrow ? 35 : 35,
    color: COLORS.ink,
    letterSpacing: -1.1,
  }));
  if (isHomeWelcome) {
    // 48px crimson initials disc top-right at 20px right gutter (390 - 20 - 48 = 322)
    nodes.push(N.group('donor-profile-initials', [
      N.circle('avatar-circle', 346, 48, 24, { fill: COLORS.accent, shadow: 'red' }),
      N.text('avatar-text', 346, 41, initials, {
        family: 'Manrope',
        weight: 800,
        size: 14,
        color: COLORS.white,
        align: 'center',
      }),
    ]));
  } else {
    nodes.push(N.group('donor-profile-initials', [
      N.circle('avatar-circle', 346, 52, 24, { fill: COLORS.accent, shadow: 'red' }),
      N.text('avatar-text', 346, 45, initials, {
        family: 'Manrope',
        weight: 800,
        size: 14,
        color: COLORS.white,
        align: 'center',
      }),
    ]));
  }
  return N.group('donor-greeting-row', nodes);
}

function stealthRouteMap(name, x, y, w, h, r, {
  progress = 0.22,
  actionLabel = '',
  showLabels = false,
  originLabel = 'Sandown',
  destLabel = 'Sandton Centre',
} = {}) {
  const sx = 64, sy = 152, mx = 216, my = 104, ex = 368, ey = 46;
  const routeD = `M ${sx} ${sy} C 118 148, 152 126, ${mx} ${my} S 314 66, ${ex} ${ey}`;
  const vx = Math.round(sx + (ex - sx) * Math.min(Math.max(progress, 0.12), 0.92));
  const vy = Math.round(sy + (ey - sy) * Math.min(Math.max(progress, 0.12), 0.92) - 4);
  const svgInner = `
    <rect width="440" height="205" fill="${COLORS.stealthBg}"/>
    <g fill="${COLORS.stealthBlock}" stroke="${COLORS.stealthBlockStroke}" stroke-width="1">
      <rect x="16" y="14" width="60" height="40" rx="6"/>
      <rect x="96" y="14" width="68" height="40" rx="6"/>
      <rect x="184" y="14" width="48" height="40" rx="6"/>
      <rect x="254" y="14" width="66" height="40" rx="6"/>
      <rect x="342" y="14" width="84" height="40" rx="6"/>
      <rect x="16" y="76" width="60" height="48" rx="6"/>
      <rect x="96" y="76" width="68" height="48" rx="6"/>
      <rect x="184" y="76" width="48" height="48" rx="6"/>
      <rect x="254" y="76" width="66" height="48" rx="6"/>
      <rect x="342" y="76" width="84" height="48" rx="6"/>
      <rect x="16" y="148" width="60" height="44" rx="6"/>
      <rect x="96" y="148" width="68" height="44" rx="6"/>
      <rect x="184" y="148" width="136" height="44" rx="6"/>
      <rect x="342" y="148" width="84" height="44" rx="6"/>
    </g>
    <rect x="254" y="76" width="66" height="48" rx="6" fill="${COLORS.stealthPark}"/>
    <g stroke="${COLORS.stealthRoadEdge}" stroke-width="7.5" fill="none" stroke-linecap="round">
      <path d="M0 65h440M0 137h440M86 0v205M174 0v205M244 0v205M330 0v205"/>
      <path d="M-10 190 140 0M300 212 420 0"/>
    </g>
    <g stroke="${COLORS.stealthRoad}" stroke-width="5" fill="none" stroke-linecap="round">
      <path d="M0 65h440M0 137h440M86 0v205M174 0v205M244 0v205M330 0v205"/>
      <path d="M-10 190 140 0M300 212 420 0"/>
    </g>
    <path d="${routeD}" fill="none" stroke="${COLORS.stealthRouteBase}" stroke-width="5" stroke-linecap="round"/>
    <path d="${routeD}" fill="none" stroke="${COLORS.accentRoute}" stroke-width="10" stroke-linecap="round" opacity="0.24"/>
    <path d="${routeD}" fill="none" stroke="${COLORS.accentRoute}" stroke-width="3.8" stroke-linecap="round"/>
    <circle cx="${sx}" cy="${sy}" r="9" fill="#FFFFFF" opacity="0.22"/>
    <circle cx="${sx}" cy="${sy}" r="6" fill="#FFFFFF" stroke="#0A0B0D" stroke-width="2.2"/>
    <circle cx="${ex}" cy="${ey}" r="12" fill="${COLORS.accentRoute}" opacity="0.24"/>
    <circle cx="${ex}" cy="${ey}" r="7" fill="${COLORS.accentRoute}" stroke="#FFFFFF" stroke-width="2"/>
    <circle cx="${vx}" cy="${vy}" r="13" fill="${COLORS.accentRoute}" opacity="0.22"/>
    <circle cx="${vx}" cy="${vy}" r="8" fill="#FFFFFF" stroke="${COLORS.accentRoute}" stroke-width="2"/>
    <circle cx="${vx}" cy="${vy}" r="3" fill="${COLORS.accentRoute}"/>
    ${showLabels ? `<rect x="15" y="170" rx="8" width="84" height="19" fill="#181B22" opacity="0.94"/><text x="23" y="183" fill="#E5E7EB" font-family="Inter, Arial" font-size="8.5" font-weight="600">${escapeXmlText(originLabel)}</text><rect x="326" y="13" rx="8" width="98" height="19" fill="#181B22" opacity="0.94"/><text x="334" y="26" fill="#E5E7EB" font-family="Inter, Arial" font-size="8.5" font-weight="600">${escapeXmlText(destLabel)}</text>` : ''}
  `;
  const kids = [N.rawSvg('stealth-map-artwork', 0, 0, w, h, '0 0 440 205', svgInner)];
  if (actionLabel) {
    const pw = 86;
    const ph = 34;
    const px = w - pw - 14;
    const py = h - ph - 14;
    kids.push(N.group('map-route-pill-cta', [
      N.rect('pill-bg', px, py, pw, ph, { fill: COLORS.white, r: 999, shadow: 'soft' }),
      N.text('pill-label', px + pw / 2, py + 10, actionLabel, {
        family: 'Inter',
        weight: 700,
        size: 13,
        color: COLORS.ink,
        align: 'center',
      }),
    ]));
  }
  return N.clipFrame(name, x, y, w, h, r, kids);
}

function stealthCentrePickerMap(name, x, y, w, h) {
  const drops = [
    { cx: 195, cy: 102, active: true, label: 'Sandton' },
    { cx: 142, cy: 132, active: false },
    { cx: 104, cy: 76, active: false },
    { cx: 282, cy: 84, active: false },
    { cx: 328, cy: 122, active: false },
    { cx: 248, cy: 48, active: false },
  ];
  const dropMarkup = drops.map((d) => {
    const fill = d.active ? COLORS.accent : '#2A2F3B';
    const stroke = d.active ? '#FFFFFF' : '#7C8496';
    const scale = d.active ? 1.05 : 0.85;
    const tx = d.cx - 12 * scale;
    const ty = d.cy - 28 * scale;
    return `<g transform="translate(${tx} ${ty}) scale(${scale})">
      ${d.active ? `<circle cx="12" cy="18" r="16" fill="${COLORS.accent}" opacity="0.22"/>` : ''}
      <path d="${BRAND_ARTWORK.dropPath}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>
      <circle cx="12" cy="18" r="2.8" fill="#FFFFFF"/>
    </g>`;
  }).join('');

  const svgInner = `
    <rect width="390" height="${h}" fill="${COLORS.stealthBg}"/>
    <g fill="${COLORS.stealthBlock}" stroke="${COLORS.stealthBlockStroke}" stroke-width="1">
      <rect x="14" y="16" width="66" height="44" rx="6"/>
      <rect x="96" y="16" width="76" height="44" rx="6"/>
      <rect x="188" y="16" width="70" height="44" rx="6"/>
      <rect x="274" y="16" width="100" height="44" rx="6"/>
      <rect x="14" y="80" width="66" height="58" rx="6"/>
      <rect x="96" y="80" width="76" height="58" rx="6"/>
      <rect x="188" y="80" width="70" height="58" rx="6"/>
      <rect x="274" y="80" width="100" height="58" rx="6"/>
    </g>
    <g stroke="${COLORS.stealthRoadEdge}" stroke-width="7" fill="none">
      <path d="M0 70h390M0 148h390M88 0v190M180 0v190M266 0v190"/>
      <path d="M-10 180 120 0M250 190 365 0"/>
    </g>
    <g stroke="${COLORS.stealthRoad}" stroke-width="4.5" fill="none">
      <path d="M0 70h390M0 148h390M88 0v190M180 0v190M266 0v190"/>
      <path d="M-10 180 120 0M250 190 365 0"/>
    </g>
    <circle cx="152" cy="108" r="5.5" fill="#FFFFFF" stroke="#0A0B0D" stroke-width="2"/>
    ${dropMarkup}
  `;
  return N.clipFrame(name, x, y, w, h, 0, [
    N.rawSvg('centre-picker-map-svg', 0, 0, w, h, `0 0 390 ${h}`, svgInner),
  ]);
}

function ctaBanner(name, x, y, w, title, subtitle, compact = false) {
  const h = compact ? 58 : 66;
  const discSize = compact ? 42 : 46;
  const discX = x + w - (compact ? 8 : 10) - discSize;
  const discY = y + (h - discSize) / 2;
  return N.group(name, [
    N.rect('banner-bg', x, y, w, h, { fill: COLORS.accent, r: 999, shadow: 'red' }),
    N.text('banner-title', x + (compact ? 20 : 24), y + (compact ? 11 : 14), title, {
      family: 'Manrope',
      weight: 800,
      size: 17,
      color: COLORS.white,
    }),
    N.text('banner-subtitle', x + (compact ? 20 : 24), y + (compact ? 33 : 37), subtitle, {
      family: 'Inter',
      weight: 500,
      size: 12,
      color: '#FDE8E8',
    }),
    N.circle('arrow-disc', discX + discSize / 2, discY + discSize / 2, discSize / 2, { fill: COLORS.carbon }),
    N.icon('arrow-icon', 'arrow-right', discX + (discSize - 18) / 2, discY + (discSize - 18) / 2, 18, COLORS.white, 2.1),
  ]);
}

function circularDock(y, activeTab = 'home') {
  // Exact .mobile-bottom-nav.donor-circular-dock: 20px side margins -> 350w x 72h, rx=999
  const items = [
    { id: 'home', icon: 'house' },
    { id: 'journey', icon: 'navigation' },
    { id: 'trips', icon: 'history' },
    { id: 'profile', icon: 'user-round' },
  ];
  const x = 20, w = 350, h = 72;
  const spacing = (w - 28 - 4 * 52) / 3;
  const nodes = [
    N.rect('dock-pill-bg', x, y, w, h, { fill: COLORS.white, stroke: '#ECEEF2', strokeWidth: 1, r: 999, shadow: 'dock' }),
  ];
  items.forEach((item, i) => {
    const active = item.id === activeTab;
    const bx = Math.round(x + 14 + i * (52 + spacing));
    const by = y + 10;
    nodes.push(N.group(`dock-btn-${item.id}`, [
      N.circle('btn-circle', bx + 26, by + 26, 26, {
        fill: active ? COLORS.accent : '#F2F3F5',
        shadow: active ? 'red' : null,
      }),
      N.icon(`icon-${item.id}`, item.icon, bx + 16, by + 16, 20, active ? COLORS.white : COLORS.ink, active ? 2.3 : 1.9),
    ]));
  });
  return N.group('donor-circular-dock', nodes);
}

function statusChipNode(name, x, y, label, tone = 'blue', onDark = false, align = 'left') {
  const tonePalette = onDark
    ? { bg: '#262A34', fg: COLORS.white, dot: tone === 'amber' ? COLORS.warnBright : tone === 'green' ? COLORS.okBright : COLORS.accentBright }
    : {
      blue: { bg: COLORS.infoSoft, fg: COLORS.info, dot: COLORS.info },
      green: { bg: COLORS.okSoft, fg: COLORS.ok, dot: COLORS.ok },
      amber: { bg: COLORS.warnSoft, fg: COLORS.warn, dot: COLORS.warn },
      grey: { bg: '#EBEDF0', fg: COLORS.muted, dot: COLORS.muted },
    }[tone] || { bg: COLORS.infoSoft, fg: COLORS.info, dot: COLORS.info };
  const w = Math.max(76, Math.round(label.length * 5.8 + 28));
  const rx = align === 'right' ? x - w : align === 'center' ? Math.round(x - w / 2) : x;
  return N.group(name, [
    N.rect('chip-bg', rx, y, w, 24, { fill: tonePalette.bg, r: 999 }),
    N.circle('chip-dot', rx + 12, y + 12, 3.2, { fill: tonePalette.dot }),
    N.text('chip-label', rx + 20, y + 6, label, { family: 'Inter', weight: 700, size: 10.5, color: tonePalette.fg }),
  ]);
}

function coolFactsSection(x, y, w) {
  const facts = [
    { icon: 'heart-handshake', title: 'One donation helps up to 3 lives', detail: 'Whole blood is separated into red cells, plasma,\nand platelets for different patients.' },
    { icon: 'droplets', title: 'Your plasma bounces back fast', detail: 'Fluid volume normally replenishes within 24–48\nhours when you drink water after donating.' },
    { icon: 'clock-3', title: 'Under an hour door-to-door', detail: 'Registration, health screening, donation, and\nrefreshments typically take 30–45 minutes.' },
    { icon: 'calendar-days', title: 'Donate every 56 days', detail: 'Healthy donors can safely give whole blood every\n8 weeks to keep Gauteng blood stocks steady.' },
  ];
  const cardH = 382;
  const nodes = [
    N.rect('facts-panel-bg', x, y, w, cardH, { fill: COLORS.paper4, stroke: COLORS.line, strokeWidth: 1, r: 22 }),
    N.text('facts-eyebrow', x + 16, y + 16, 'DID YOU KNOW · SANBS', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.accentDark, letterSpacing: 0.9 }),
    N.text('facts-title', x + 16, y + 32, 'Cool blood donation facts', { family: 'Manrope', weight: 800, size: 16, color: COLORS.ink }),
    N.rect('facts-pill-bg', x + w - 16 - 64, y + 23, 64, 24, { fill: COLORS.carbon, r: 999 }),
    N.text('facts-pill-label', x + w - 16 - 32, y + 29, '4 facts', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.white, align: 'center' }),
  ];
  let cy = y + 64;
  facts.forEach((f, idx) => {
    nodes.push(N.group(`cool-fact-${idx + 1}`, [
      N.rect('fact-card', x + 16, cy, w - 32, 70, { fill: COLORS.white, stroke: COLORS.line, strokeWidth: 1, r: 16 }),
      N.circle('fact-icon-bg', x + 43, cy + 27, 15, { fill: COLORS.accentSoft }),
      N.icon('fact-icon', f.icon, x + 35.5, cy + 19.5, 15, COLORS.accentDark, 2),
      N.text('fact-title', x + 69, cy + 12, f.title, { family: 'Inter', weight: 700, size: 13, color: COLORS.ink }),
      N.text('fact-detail', x + 69, cy + 31, f.detail, { family: 'Inter', weight: 400, size: 11.2, lineHeight: 15, color: COLORS.muted }),
    ]));
    cy += 78;
  });
  return { node: N.group('donor-facts-panel', nodes), height: cardH };
}

function rideReadyChecklistSection(x, y, w, tripsCount = 3) {
  const items = [
    ['Hydrate well', 'Water the day before and the morning of your collection.'],
    ['Eat a normal meal', 'Two to three hours before donating — never arrive fasted.'],
    ['ID or donor card ready', 'Speeds up reception at the donor centre.'],
    ['Loose sleeves', 'Makes the collection quicker and more comfortable.'],
  ];
  const cardH = 310;
  const nodes = [
    N.rect('ready-panel-bg', x, y, w, cardH, { fill: COLORS.white, stroke: COLORS.line, strokeWidth: 1, r: 20, shadow: 'soft' }),
    N.text('ready-eyebrow', x + 16, y + 16, 'BEFORE YOUR RIDE', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.muted, letterSpacing: 0.9 }),
    N.text('ready-title', x + 16, y + 32, 'Ride-ready checklist', { family: 'Manrope', weight: 800, size: 15, color: COLORS.ink }),
  ];
  let iy = y + 64;
  items.forEach(([title, sub], idx) => {
    nodes.push(N.group(`ready-item-${idx + 1}`, [
      N.circle('tick-circle', x + 27, iy + 12, 11, { fill: COLORS.accentSoft }),
      N.icon('tick-icon', 'check', x + 20.5, iy + 5.5, 13, COLORS.accent, 2.4),
      N.text('item-title', x + 48, iy + 1, title, { family: 'Inter', weight: 700, size: 13, color: COLORS.ink }),
      N.text('item-sub', x + 48, iy + 18, sub, { family: 'Inter', weight: 400, size: 11.5, color: COLORS.muted }),
    ]));
    iy += 46;
  });
  nodes.push(N.group('donor-ready-impact', [
    N.rect('impact-bg', x + 16, iy + 4, w - 32, 54, { fill: '#FCF0F1', r: 14 }),
    N.circle('impact-circle', x + 43, iy + 31, 15, { fill: COLORS.accent }),
    N.icon('impact-icon', 'heart-handshake', x + 35, iy + 23, 16, COLORS.white, 2),
    N.text('impact-title', x + 68, iy + 13, `${tripsCount} free rides logged`, { family: 'Inter', weight: 800, size: 13, color: COLORS.ink }),
    N.text('impact-sub', x + 68, iy + 31, 'Every SANBS RIDE trip keeps a Gauteng slot filled.', { family: 'Inter', weight: 400, size: 11.5, color: COLORS.muted }),
  ]));
  return { node: N.group('donor-ready-panel', nodes), height: cardH };
}

function inputFieldNode(name, x, y, w, label, value, { rightIcon = null, verifiedMsg = null } = {}) {
  const nodes = [
    N.text('field-label', x, y, label, { family: 'Inter', weight: 600, size: 12, color: COLORS.ink2 }),
    N.rect('input-box', x, y + 20, w, 44, { fill: COLORS.paper2, stroke: COLORS.line2, strokeWidth: 1, r: 14 }),
    N.text('input-value', x + 14, y + 34, value, { family: 'Inter', weight: 500, size: 13.5, color: COLORS.ink }),
  ];
  if (rightIcon) {
    nodes.push(N.icon('input-right-icon', rightIcon, x + w - 30, y + 33, 18, COLORS.muted, 1.9));
  }
  if (verifiedMsg) {
    nodes.push(N.icon('verified-icon', 'circle-check', x, y + 70, 13, COLORS.ok, 2));
    nodes.push(N.text('verified-label', x + 18, y + 70, verifiedMsg, { family: 'Inter', weight: 700, size: 11, color: COLORS.ok }));
  }
  return N.group(name, nodes);
}

/* ==========================================================================
   4. All 19 Donor App Screens (Exact Match to Shipped App)
   ========================================================================== */
function buildScreens() {
  const screens = [];

  /* ---- D01 · Splash ---- */
  screens.push({
    id: 'D01',
    file: 'D01-splash.svg',
    section: 'Auth & Onboarding',
    title: 'Splash (Animated Opening)',
    w: 390,
    h: 844,
    build: () => [
      authSeaStage(844),
      N.group('auth-splash-center', [
        N.rect('splash-ring-outer', 79, 250, 232, 154, { fill: 'none', stroke: '#FFFFFF', strokeWidth: 1, opacity: 0.25, r: 42 }),
        N.rect('splash-ring-inner', 92, 262, 206, 130, { fill: 'none', stroke: '#FFFFFF', strokeWidth: 1.2, opacity: 0.45, r: 34 }),
        brandMarkNode('splash-brand-mark', 123, 281, 92, 'white', true),
        N.text('splash-org', 195, 424, 'SOUTH AFRICAN NATIONAL BLOOD SERVICE', {
          family: 'JetBrains Mono',
          weight: 700,
          size: 9.5,
          color: '#FCA5A5',
          align: 'center',
          letterSpacing: 1.4,
        }),
        N.rawSvg('auth-splash-ecg', 110, 444, 170, 28, '0 0 180 28',
          `<path d="${BRAND_ARTWORK.ecgPath}" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`),
        N.text('auth-splash-tagline', 195, 480, 'Every drop needs a ride.', {
          family: 'Inter',
          weight: 500,
          size: 13.5,
          color: '#FDE8E8',
          align: 'center',
        }),
      ]),
      N.group('auth-splash-hint', [
        N.rect('hint-pill', 129, 774, 132, 34, { fill: '#B0171D', stroke: '#F0C4C6', strokeWidth: 1, r: 999, opacity: 0.8 }),
        N.text('hint-label', 195, 784, 'Tap to continue', {
          family: 'Inter',
          weight: 600,
          size: 12,
          color: '#FFFFFF',
          align: 'center',
        }),
      ]),
    ],
  });

  /* ---- D02 · Sign In ---- */
  screens.push({
    id: 'D02',
    file: 'D02-sign-in.svg',
    section: 'Auth & Onboarding',
    title: 'Sign In (Donor role)',
    w: 390,
    h: 844,
    build: () => {
      const roles = [
        { id: 'donor', label: 'Donor', icon: 'heart', active: true },
        { id: 'driver', label: 'Driver', icon: 'car', active: false },
        { id: 'staff', label: 'Staff', icon: 'building-2', active: false },
        { id: 'ops', label: 'Ops', icon: 'radio', active: false },
      ];
      const roleNodes = [N.rect('role-tabs-bg', 38, 250, 314, 48, { fill: COLORS.paper2, r: 16 })];
      roles.forEach((r, i) => {
        const tx = 42 + i * 77;
        roleNodes.push(N.group(`role-tab-${r.id}`, [
          N.rect('tab-pill', tx, 254, 74, 40, { fill: r.active ? COLORS.carbon : 'none', r: 12, shadow: r.active ? 'soft' : null }),
          N.icon('tab-icon', r.icon, tx + 10, 267, 14, r.active ? COLORS.accentBright : COLORS.muted, 2),
          N.text('tab-label', tx + 29, 267, r.label, { family: 'Inter', weight: 600, size: 12, color: r.active ? COLORS.white : COLORS.muted }),
        ]));
      });

      return [
        authSeaStage(844),
        N.group('auth-minimal-card', [
          N.rect('card-surface', 20, 92, 350, 560, { fill: COLORS.white, r: 26, shadow: 'heavy' }),
          brandMarkNode('auth-brand-mark', 38, 118, 34, 'brand', true),
          N.group('auth-mode-switch', [
            N.rect('switch-track', 204, 114, 148, 42, { fill: COLORS.paper2, r: 999 }),
            N.rect('switch-active', 208, 118, 70, 34, { fill: COLORS.carbon, r: 999 }),
            N.text('switch-signin', 243, 128, 'Sign in', { family: 'Inter', weight: 600, size: 12, color: COLORS.white, align: 'center' }),
            N.group('switch-signup-hit', [
              N.rect('switch-signup-bg', 278, 118, 70, 34, { fill: 'none', r: 999 }),
              N.text('switch-signup', 313, 128, 'Sign up', { family: 'Inter', weight: 600, size: 12, color: COLORS.muted, align: 'center' }),
            ]),
          ]),
          N.text('signin-title', 38, 178, 'Sign in', { family: 'Manrope', weight: 800, size: 26, color: COLORS.ink, letterSpacing: -0.9 }),
          N.text('signin-sub', 38, 212, 'Choose your workspace to continue.', { family: 'Inter', weight: 400, size: 13.5, color: COLORS.muted }),
          N.group('auth-role-tabs', roleNodes),
          inputFieldNode('field-email', 38, 314, 314, 'Email or mobile', 'thabo@sanbsride.org.za'),
          inputFieldNode('field-password', 38, 392, 314, 'Password', '••••••••••••', { rightIcon: 'eye' }),
          N.group('signin-submit-cta', [
            N.rect('btn-bg', 38, 478, 314, 48, { fill: COLORS.accent, r: 999, shadow: 'red' }),
            N.text('btn-label', 184, 495, 'Sign in', { family: 'Inter', weight: 700, size: 14, color: COLORS.white, align: 'center' }),
            N.icon('btn-arrow', 'arrow-right', 216, 494, 16, COLORS.white, 2.2),
          ]),
          N.group('auth-quick-demo', [
            N.rect('demo-bg', 38, 538, 314, 44, { fill: COLORS.paper2, stroke: COLORS.line2, strokeWidth: 1, r: 999 }),
            N.icon('demo-sparkle', 'sparkles', 74, 552, 15, COLORS.accent, 2),
            N.text('demo-label', 202, 553, 'Quick demo · Thabo Mokoena', { family: 'Inter', weight: 600, size: 12.5, color: COLORS.ink, align: 'center' }),
          ]),
          N.text('signin-helper', 195, 608, 'Donor demo pre-filled · switch role tabs above anytime', { family: 'Inter', weight: 500, size: 11, color: COLORS.muted, align: 'center' }),
        ]),
        N.text('stage-footnote', 195, 672, 'SANBS Donor Transport · Gauteng', { family: 'Inter', weight: 500, size: 12, color: '#FDE8E8', align: 'center' }),
      ];
    },
  });

  /* ---- D03 · Sign Up (Create account) ---- */
  screens.push({
    id: 'D03',
    file: 'D03-sign-up.svg',
    section: 'Auth & Onboarding',
    title: 'Sign Up (Create Account)',
    w: 390,
    h: 844,
    build: () => [
      authSeaStage(844),
      N.group('auth-signup-card', [
        N.rect('card-surface', 20, 44, 350, 728, { fill: COLORS.white, r: 26, shadow: 'heavy' }),
        brandMarkNode('auth-brand-mark', 38, 68, 34, 'brand', true),
        N.group('auth-mode-switch', [
          N.rect('switch-track', 204, 64, 148, 42, { fill: COLORS.paper2, r: 999 }),
          N.rect('switch-active', 278, 68, 70, 34, { fill: COLORS.carbon, r: 999 }),
          N.group('switch-signin-hit', [
            N.rect('switch-signin-bg', 208, 68, 70, 34, { fill: 'none', r: 999 }),
            N.text('switch-signin', 241, 78, 'Sign in', { family: 'Inter', weight: 600, size: 12, color: COLORS.muted, align: 'center' }),
          ]),
          N.text('switch-signup', 313, 78, 'Sign up', { family: 'Inter', weight: 600, size: 12, color: COLORS.white, align: 'center' }),
        ]),
        N.text('signup-title', 38, 126, 'Create account', { family: 'Manrope', weight: 800, size: 26, color: COLORS.ink, letterSpacing: -0.9 }),
        N.text('signup-sub', 38, 160, 'Sign up as a SANBS donor or driver.', { family: 'Inter', weight: 400, size: 13.5, color: COLORS.muted }),
        N.group('auth-role-tabs-two', [
          N.rect('tabs-bg', 38, 194, 314, 48, { fill: COLORS.paper2, r: 16 }),
          N.rect('tab-donor-bg', 42, 198, 152, 40, { fill: COLORS.carbon, r: 12 }),
          N.icon('tab-donor-icon', 'heart', 84, 211, 14, COLORS.accentBright, 2),
          N.text('tab-donor-label', 105, 211, 'Donor', { family: 'Inter', weight: 600, size: 12.5, color: COLORS.white }),
          N.icon('tab-driver-icon', 'car', 240, 211, 14, COLORS.muted, 2),
          N.text('tab-driver-label', 261, 211, 'Driver', { family: 'Inter', weight: 600, size: 12.5, color: COLORS.muted }),
        ]),
        inputFieldNode('field-name', 38, 258, 314, 'Full name', 'Naledi Khumalo'),
        inputFieldNode('field-mobile', 38, 336, 152, 'Mobile', '082 555 0199'),
        inputFieldNode('field-email', 200, 336, 152, 'Email', 'naledi@sanbs.co.za'),
        inputFieldNode('field-pickup', 38, 414, 314, 'Pickup address', '22 West Street, Sandown'),
        inputFieldNode('field-password', 38, 492, 314, 'Password', 'Create a password', { rightIcon: 'eye' }),
        N.group('signup-submit-cta', [
          N.rect('btn-bg', 38, 578, 314, 48, { fill: COLORS.accent, r: 999, shadow: 'red' }),
          N.text('btn-label', 176, 594, 'Create account', { family: 'Inter', weight: 700, size: 14, color: COLORS.white, align: 'center' }),
          N.icon('btn-arrow', 'arrow-right', 238, 593, 16, COLORS.white, 2.2),
        ]),
        N.group('auth-minimal-note', [
          N.icon('shield-icon', 'shield-check', 54, 650, 14, COLORS.ok, 2),
          N.text('note-text', 74, 651, 'Transport coordination only · no medical data stored.', { family: 'Inter', weight: 500, size: 11.2, color: COLORS.muted }),
        ]),
        N.text('signin-link-footer', 195, 704, 'Already registered? Use Sign in above.', { family: 'Inter', weight: 500, size: 11.5, color: COLORS.muted, align: 'center' }),
      ]),
      N.text('stage-footnote', 195, 792, 'SANBS Donor Transport · Gauteng', { family: 'Inter', weight: 500, size: 12, color: '#FDE8E8', align: 'center' }),
    ],
  });

  /* ---- D04 · Home — Pre-booking Welcome & Ready to Book ---- */
  {
    const facts = coolFactsSection(20, 704, 350);
    const ready = rideReadyChecklistSection(20, 704 + facts.height + 16, 350, 3);
    const totalH = 704 + facts.height + 16 + ready.height + 104;
    screens.push({
      id: 'D04',
      file: 'D04-home-welcome.svg',
      section: 'Donor Home',
      title: 'Home · Ready to Book (Cool Facts & Checklist)',
      w: 390,
      h: totalH,
      build: () => [
        N.rect('bg', 0, 0, 390, totalH, { fill: COLORS.white }),
        donorHeaderGreeting(null, 'Good\nmorning,\nThabo', 'TM', true),
        stealthRouteMap('donor-stealth-map-card', 20, 146, 350, 184, 26, { progress: 0.22, actionLabel: 'Confirm' }),
        ctaBanner('donor-cta-banner', 20, 346, 350, 'Book a ride', 'Sandton · 10:00', false),
        N.group('donor-bento-stats', [
          N.group('bento-tile-trips', [
            N.rect('tile-light-bg', 20, 428, 169, 108, { fill: COLORS.paper2, r: 24 }),
            N.text('tile-light-kicker', 38, 446, 'DONOR TRIPS', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.muted, letterSpacing: 1.0 }),
            N.text('tile-light-num', 38, 467, '3', { family: 'Manrope', weight: 800, size: 32, color: COLORS.ink }),
            N.text('tile-light-sub', 38, 506, 'View ride history', { family: 'Inter', weight: 500, size: 12, color: COLORS.muted }),
          ]),
          N.group('bento-tile-slot', [
            N.rect('tile-dark-bg', 201, 428, 169, 108, { fill: COLORS.carbon, r: 24 }),
            N.text('tile-dark-kicker', 219, 446, 'NEXT SLOT', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.mutedOnDark, letterSpacing: 1.0 }),
            N.text('tile-dark-num', 219, 467, '10:00', { family: 'Manrope', weight: 800, size: 32, color: COLORS.accentBright }),
            N.text('tile-dark-sub', 219, 506, 'Free donor return', { family: 'Inter', weight: 500, size: 12, color: COLORS.mutedOnDark }),
          ]),
        ]),
        N.group('donor-home-shortcuts', [
          N.group('shortcut-row-trips', [
            N.rect('row-1-bg', 20, 552, 350, 66, { fill: COLORS.paper4, r: 20 }),
            N.circle('row-1-icon-bg', 55, 585, 19, { fill: COLORS.white }),
            N.icon('row-1-icon', 'history', 46.5, 576.5, 17, COLORS.ink, 2),
            N.text('row-1-title', 86, 569, 'My Trips', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.ink }),
            N.text('row-1-sub', 86, 589, '3 logged in account', { family: 'Inter', weight: 400, size: 11.5, color: COLORS.muted }),
            N.icon('row-1-chev', 'chevron-right', 338, 577, 16, COLORS.muted, 2),
          ]),
          N.group('shortcut-row-support', [
            N.rect('row-2-bg', 20, 626, 350, 66, { fill: COLORS.paper4, r: 20 }),
            N.circle('row-2-icon-bg', 55, 659, 19, { fill: COLORS.white }),
            N.icon('row-2-icon', 'circle-help', 46.5, 650.5, 17, COLORS.ink, 2),
            N.text('row-2-title', 86, 643, 'Transport support', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.ink }),
            N.text('row-2-sub', 86, 663, 'Pickup updates & dispatch help', { family: 'Inter', weight: 400, size: 11.5, color: COLORS.muted }),
            N.icon('row-2-chev', 'chevron-right', 338, 651, 16, COLORS.muted, 2),
          ]),
        ]),
        facts.node,
        ready.node,
        circularDock(totalH - 88, 'home'),
      ],
    });
  }

  /* ---- D05 · Home — Live Ride Telemetry ---- */
  {
    const facts = coolFactsSection(20, 628, 350);
    const totalH = 628 + facts.height + 104;
    screens.push({
      id: 'D05',
      file: 'D05-home-live-ride.svg',
      section: 'Donor Home',
      title: 'Home · Live Ride Telemetry & Cool Facts',
      w: 390,
      h: totalH,
      build: () => [
        N.rect('bg', 0, 0, 390, totalH, { fill: COLORS.white }),
        donorHeaderGreeting('SR-261129-008 · OUTBOUND', 'Driver on the way', 'TM', false),
        N.group('donor-telemetry-hero', [
          N.rect('hero-bg', 20, 100, 350, 388, { fill: COLORS.carbon, r: 28, shadow: 'heavy' }),
          statusChipNode('hero-status-chip', 40, 120, 'Driver on the way', 'blue', true),
          N.text('telemetry-leg-tag', 350, 126, 'TO SANBS', { family: 'JetBrains Mono', weight: 700, size: 11, color: COLORS.mutedOnDark, align: 'right', letterSpacing: 0.9 }),

          N.line('route-dashed', 47, 172, 47, 216, { stroke: '#374151', strokeWidth: 1.5, dash: [3, 3] }),
          N.circle('dot-origin', 47, 167, 5, { fill: COLORS.white }),
          N.text('lbl-pickup', 64, 158, 'PICKUP', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.mutedOnDark, letterSpacing: 1.0 }),
          N.text('val-pickup', 64, 173, '22 West Street, Sandown, Sandton', { family: 'Inter', weight: 600, size: 13.5, color: COLORS.white }),

          N.circle('dot-dest-halo', 47, 222, 9, { fill: COLORS.accentBright, opacity: 0.22 }),
          N.circle('dot-dest', 47, 222, 5, { fill: COLORS.accentBright }),
          N.text('lbl-dest', 64, 212, 'DESTINATION', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.mutedOnDark, letterSpacing: 1.0 }),
          N.text('val-dest', 64, 227, 'SANBS Sandton Donor Centre', { family: 'Inter', weight: 600, size: 13.5, color: COLORS.white }),

          N.line('metrics-divider', 40, 258, 350, 258, { stroke: '#22262E', strokeWidth: 1 }),
          N.text('m1-lbl', 40, 270, 'ETA', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.mutedOnDark, letterSpacing: 0.8 }),
          N.text('m1-val', 40, 286, '6m', { family: 'Manrope', weight: 800, size: 20, color: COLORS.accentBright }),
          N.text('m2-lbl', 148, 270, 'PROGRESS', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.mutedOnDark, letterSpacing: 0.8 }),
          N.text('m2-val', 148, 286, '58%', { family: 'Manrope', weight: 800, size: 20, color: COLORS.white }),
          N.text('m3-lbl', 256, 270, 'APPOINTMENT', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.mutedOnDark, letterSpacing: 0.8 }),
          N.text('m3-val', 256, 286, '11:15', { family: 'Manrope', weight: 800, size: 20, color: COLORS.white }),

          N.rect('telemetry-bar-bg', 40, 322, 310, 6, { fill: '#232730', r: 999 }),
          N.rect('telemetry-bar-fill', 40, 322, 180, 6, { fill: COLORS.accentBright, r: 999 }),

          N.group('telemetry-driver-pill', [
            N.rect('pill-bg', 40, 342, 310, 56, { fill: '#161920', stroke: '#262B35', strokeWidth: 1, r: 18 }),
            N.circle('drv-avatar', 68, 370, 17, { fill: COLORS.white }),
            N.text('drv-initials', 68, 363, 'JP', { family: 'Inter', weight: 800, size: 12, color: COLORS.ink, align: 'center' }),
            N.text('drv-name', 96, 354, 'James Peterson', { family: 'Inter', weight: 700, size: 13, color: COLORS.white }),
            N.text('drv-car', 96, 373, 'Volkswagen Polo Vivo · JHB 206 GP', { family: 'Inter', weight: 400, size: 11, color: COLORS.mutedOnDark }),
            N.rect('live-pill', 298, 358, 40, 22, { fill: '#3A1D21', r: 999 }),
            N.text('live-label', 318, 363, 'Live', { family: 'Inter', weight: 700, size: 11, color: COLORS.accentBright, align: 'center' }),
          ]),

          ctaBanner('hero-track-cta', 40, 410, 310, 'Track live ride', '6 min away', true),
        ]),

        N.group('donor-bento-stats', [
          N.group('bento-tile-trips', [
            N.rect('tile-light-bg', 20, 504, 169, 108, { fill: COLORS.paper2, r: 24 }),
            N.text('tile-light-kicker', 38, 522, 'TRIPS', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.muted, letterSpacing: 1.0 }),
            N.text('tile-light-num', 38, 543, '3', { family: 'Manrope', weight: 800, size: 32, color: COLORS.ink }),
            N.text('tile-light-sub', 38, 582, 'View receipts', { family: 'Inter', weight: 500, size: 12, color: COLORS.muted }),
          ]),
          N.group('bento-tile-support', [
            N.rect('tile-dark-bg', 201, 504, 169, 108, { fill: COLORS.carbon, r: 24 }),
            N.text('tile-dark-kicker', 219, 522, 'SUPPORT', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.mutedOnDark, letterSpacing: 1.0 }),
            N.text('tile-dark-num', 219, 543, '24/7', { family: 'Manrope', weight: 800, size: 32, color: COLORS.accentBright }),
            N.text('tile-dark-sub', 219, 582, 'SANBS Ops link', { family: 'Inter', weight: 500, size: 12, color: COLORS.mutedOnDark }),
          ]),
        ]),
        facts.node,
        circularDock(totalH - 88, 'home'),
      ],
    });
  }

  /* ---- D06 · Book Step 1: Where to? ---- */
  screens.push({
    id: 'D06',
    file: 'D06-book-where-to.svg',
    section: 'Booking & Confirmation',
    title: 'Book · Step 1: Where to?',
    w: 390,
    h: 896,
    build: () => [
      N.rect('bg', 0, 0, 390, 896, { fill: COLORS.white }),
      stealthCentrePickerMap('request-flow-map-header', 0, 0, 390, 190),
      N.group('floating-header-controls', [
        N.group('flow-back-btn', [
          N.circle('back-bg', 41, 37, 21, { fill: COLORS.white, shadow: 'heavy' }),
          N.icon('back-icon', 'arrow-left', 31.5, 27.5, 19, COLORS.ink, 2),
        ]),
        N.group('flow-close-btn', [
          N.circle('close-bg', 349, 37, 21, { fill: COLORS.white, shadow: 'heavy' }),
          N.icon('close-icon', 'x', 340, 28, 18, COLORS.ink, 2),
        ]),
      ]),
      N.group('request-sheet-surface', [
        N.rect('sheet-bg', 0, 170, 390, 726, { fill: COLORS.white, r: 28, shadow: 'sheet' }),
        N.rect('grab-bar', 175, 178, 40, 4, { fill: '#D1D5DB', r: 999 }),
        N.text('step-kicker', 20, 196, 'BOOK A RIDE · STEP 1 OF 2', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.accent, letterSpacing: 1.0 }),
        N.text('step-title', 20, 214, 'Where to?', { family: 'Manrope', weight: 800, size: 28, color: COLORS.ink, letterSpacing: -0.9 }),

        N.group('quick-centre-chips', [
          N.rect('chip-1', 20, 258, 78, 36, { fill: COLORS.carbon, r: 999 }),
          N.text('chip-1-txt', 59, 270, 'Sandton', { family: 'Inter', weight: 600, size: 12, color: COLORS.white, align: 'center' }),
          N.rect('chip-2', 106, 258, 146, 36, { fill: COLORS.paper2, r: 999 }),
          N.text('chip-2-txt', 179, 270, 'Rosebank Blood Drive', { family: 'Inter', weight: 600, size: 12, color: COLORS.ink, align: 'center' }),
          N.rect('chip-3', 260, 258, 84, 36, { fill: COLORS.paper2, r: 999 }),
          N.text('chip-3-txt', 302, 270, 'Randburg', { family: 'Inter', weight: 600, size: 12, color: COLORS.ink, align: 'center' }),
        ]),

        N.group('donor-centre-dropdown-trigger', [
          N.rect('dd-bg', 20, 308, 350, 58, { fill: COLORS.paper2, r: 20 }),
          N.circle('dd-pin-circle', 51, 337, 17, { fill: COLORS.accent }),
          N.icon('dd-pin-icon', 'map-pin', 43, 329, 16, COLORS.white, 2),
          N.text('dd-kicker', 80, 320, 'Donation centre (28 Gauteng locations)', { family: 'Inter', weight: 500, size: 11, color: COLORS.muted }),
          N.text('dd-value', 80, 337, 'Sandton Donor Centre', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.ink }),
          N.icon('dd-chevron', 'chevron-down', 338, 328, 18, COLORS.muted, 2),
        ]),

        inputFieldNode('pickup-address-field', 20, 380, 350, 'Pickup address', '22 West Street, Sandown, Sandton, Johannesburg', {
          verifiedMsg: 'Exact pickup point verified on the map',
        }),
        N.text('pickup-hint', 20, 468, 'Choose a verified result so navigation targets this exact location.', { family: 'Inter', weight: 400, size: 11, color: COLORS.muted }),

        N.group('closest-centre-note', [
          N.rect('closest-bg', 20, 492, 350, 44, { fill: COLORS.paper2, r: 16 }),
          N.icon('closest-pin', 'map-pin', 32, 506, 14, COLORS.accent, 2),
          N.text('closest-txt', 54, 500, 'SANBS Sandton Donor Centre is closest\n(0.2 km straight line).', { family: 'Inter', weight: 600, size: 11.5, lineHeight: 15, color: COLORS.ink }),
        ]),

        inputFieldNode('field-date', 20, 550, 170, 'Date', '2026-11-29'),
        inputFieldNode('field-time', 200, 550, 170, 'Time', '10:00', { rightIcon: 'chevron-down' }),

        N.group('return-toggle-row', [
          N.rect('ret-bg', 20, 628, 350, 68, { fill: COLORS.carbon, r: 18 }),
          N.rect('ret-check-box', 36, 651, 22, 22, { fill: COLORS.accent, r: 7 }),
          N.icon('ret-check', 'check', 40.5, 655.5, 13, COLORS.white, 2.5),
          N.text('ret-title', 70, 644, 'Include free return ride home', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.white }),
          N.text('ret-sub', 70, 665, 'SANBS confirms when you’re ready to leave.', { family: 'Inter', weight: 400, size: 11.5, color: COLORS.mutedOnDark }),
        ]),
      ]),
      N.group('request-flow-footer', [
        N.line('footer-top-line', 0, 784, 390, 784, { stroke: '#F0F1F4', strokeWidth: 1 }),
        N.rect('footer-bg', 0, 785, 390, 111, { fill: COLORS.white }),
        N.group('continue-cta', [
          N.rect('continue-btn', 20, 799, 294, 48, { fill: COLORS.accent, r: 999, shadow: 'red' }),
          N.text('continue-txt', 158, 816, 'Continue', { family: 'Inter', weight: 700, size: 15, color: COLORS.white, align: 'center' }),
          N.icon('continue-arr', 'arrow-right', 197, 815, 17, COLORS.white, 2.2),
        ]),
        N.group('help-outline-btn-grp', [
          N.circle('help-outline-btn', 347, 823, 23, { fill: COLORS.white, stroke: COLORS.accent, strokeWidth: 2 }),
          N.icon('help-outline-icon', 'circle-help', 338, 814, 18, COLORS.accent, 2),
        ]),
        N.icon('secure-shield', 'shield-check', 98, 862, 13, COLORS.ok, 2),
        N.text('secure-line', 117, 862, 'Free for SANBS donors · no payment', { family: 'Inter', weight: 500, size: 11, color: COLORS.muted }),
      ]),
    ],
  });

  /* ---- D07 · Book Step 1: Donation Centre Dropdown Open ---- */
  screens.push({
    id: 'D07',
    file: 'D07-book-centre-picker.svg',
    section: 'Booking & Confirmation',
    title: 'Book · Step 1: Centre Picker Open (28 Locations)',
    w: 390,
    h: 844,
    build: () => {
      const centres = LOCATIONS.slice(0, 4);
      const ddNodes = [
        N.rect('panel-bg', 20, 372, 350, 344, { fill: COLORS.white, stroke: COLORS.line, strokeWidth: 1, r: 22, shadow: 'heavy' }),
        N.rect('search-bar', 30, 382, 330, 42, { fill: COLORS.paper2, r: 999 }),
        N.icon('search-icon', 'search', 44, 395, 16, COLORS.muted, 2),
        N.text('search-placeholder', 68, 396, 'Search Gauteng donor centres', { family: 'Inter', weight: 500, size: 12.5, color: COLORS.muted }),
        N.text('search-count', 346, 396, '28', { family: 'JetBrains Mono', weight: 700, size: 11.5, color: COLORS.muted, align: 'right' }),
      ];
      let oy = 434;
      centres.forEach((loc, idx) => {
        const selected = idx === 0;
        ddNodes.push(N.group(`centre-opt-${loc.id}`, [
          N.rect('opt-bg', 30, oy, 330, 64, { fill: selected ? COLORS.carbon : COLORS.paper4, r: 16 }),
          N.circle('opt-pin-bg', 59, oy + 32, 16, { fill: COLORS.accent }),
          N.icon('opt-pin', 'map-pin', 51.5, oy + 24.5, 15, COLORS.white, 2),
          N.text('opt-name', 86, oy + 10, loc.name, { family: 'Inter', weight: 700, size: 12.5, color: selected ? COLORS.white : COLORS.ink }),
          N.text('opt-addr', 86, oy + 27, loc.address.slice(0, 38), { family: 'Inter', weight: 400, size: 10.5, color: selected ? COLORS.mutedOnDark : COLORS.muted }),
          N.text('opt-kind', 86, oy + 43, `${loc.kind} · ${loc.area}`, { family: 'Inter', weight: 600, size: 10.5, color: selected ? COLORS.accentBright : COLORS.accent }),
          selected ? N.circle('opt-check-bg', 339, oy + 32, 10, { fill: COLORS.accent }) : null,
          selected ? N.icon('opt-check', 'check', 332.5, oy + 25.5, 13, COLORS.white, 2.5) : null,
        ].filter(Boolean)));
        oy += 70;
      });

      return [
        N.rect('bg', 0, 0, 390, 844, { fill: COLORS.white }),
        stealthCentrePickerMap('request-flow-map-header', 0, 0, 390, 190),
        N.group('flow-back-btn', [
          N.circle('back-bg', 41, 37, 21, { fill: COLORS.white, shadow: 'heavy' }),
          N.icon('back-icon', 'arrow-left', 31.5, 27.5, 19, COLORS.ink, 2),
        ]),
        N.group('flow-close-btn', [
          N.circle('close-bg', 349, 37, 21, { fill: COLORS.white, shadow: 'heavy' }),
          N.icon('close-icon', 'x', 340, 28, 18, COLORS.ink, 2),
        ]),
        N.rect('sheet-bg', 0, 170, 390, 674, { fill: COLORS.white, r: 28, shadow: 'sheet' }),
        N.rect('grab-bar', 175, 178, 40, 4, { fill: '#D1D5DB', r: 999 }),
        N.text('step-kicker', 20, 196, 'BOOK A RIDE · STEP 1 OF 2', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.accent, letterSpacing: 1.0 }),
        N.text('step-title', 20, 214, 'Where to?', { family: 'Manrope', weight: 800, size: 28, color: COLORS.ink, letterSpacing: -0.9 }),
        N.group('quick-centre-chips', [
          N.rect('chip-1', 20, 258, 78, 36, { fill: COLORS.carbon, r: 999 }),
          N.text('chip-1-txt', 59, 270, 'Sandton', { family: 'Inter', weight: 600, size: 12, color: COLORS.white, align: 'center' }),
          N.rect('chip-2', 106, 258, 146, 36, { fill: COLORS.paper2, r: 999 }),
          N.text('chip-2-txt', 179, 270, 'Rosebank Blood Drive', { family: 'Inter', weight: 600, size: 12, color: COLORS.ink, align: 'center' }),
          N.rect('chip-3', 260, 258, 84, 36, { fill: COLORS.paper2, r: 999 }),
          N.text('chip-3-txt', 302, 270, 'Randburg', { family: 'Inter', weight: 600, size: 12, color: COLORS.ink, align: 'center' }),
        ]),
        N.group('donor-centre-dropdown-trigger', [
          N.rect('dd-bg', 20, 308, 350, 58, { fill: COLORS.paper2, stroke: COLORS.ink, strokeWidth: 1.2, r: 20 }),
          N.circle('dd-pin-circle', 51, 337, 17, { fill: COLORS.accent }),
          N.icon('dd-pin-icon', 'map-pin', 43, 329, 16, COLORS.white, 2),
          N.text('dd-kicker', 80, 320, 'Donation centre (28 Gauteng locations)', { family: 'Inter', weight: 500, size: 11, color: COLORS.muted }),
          N.text('dd-value', 80, 337, 'Sandton Donor Centre', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.ink }),
          N.icon('dd-chevron', 'chevron-up', 338, 328, 18, COLORS.ink, 2),
        ]),
        N.group('donor-centre-dropdown-panel', ddNodes),
        N.group('request-flow-footer', [
          N.line('footer-top-line', 0, 732, 390, 732, { stroke: '#F0F1F4', strokeWidth: 1 }),
          N.rect('footer-bg', 0, 733, 390, 111, { fill: COLORS.white }),
          N.group('continue-cta', [
            N.rect('continue-btn', 20, 747, 294, 48, { fill: COLORS.accent, r: 999, shadow: 'red' }),
            N.text('continue-txt', 158, 764, 'Continue', { family: 'Inter', weight: 700, size: 15, color: COLORS.white, align: 'center' }),
            N.icon('continue-arr', 'arrow-right', 197, 763, 17, COLORS.white, 2.2),
          ]),
          N.group('help-outline-btn-grp', [
            N.circle('help-outline-btn', 347, 771, 23, { fill: COLORS.white, stroke: COLORS.accent, strokeWidth: 2 }),
            N.icon('help-outline-icon', 'circle-help', 338, 762, 18, COLORS.accent, 2),
          ]),
          N.icon('secure-shield', 'shield-check', 98, 810, 13, COLORS.ok, 2),
          N.text('secure-line', 117, 810, 'Free for SANBS donors · no payment', { family: 'Inter', weight: 500, size: 11, color: COLORS.muted }),
        ]),
      ];
    },
  });

  /* ---- D08 · Book Step 2: Confirm Ride ---- */
  screens.push({
    id: 'D08',
    file: 'D08-book-confirm.svg',
    section: 'Booking & Confirmation',
    title: 'Book · Step 2: Confirm Ride',
    w: 390,
    h: 844,
    build: () => [
      N.rect('bg', 0, 0, 390, 844, { fill: COLORS.white }),
      stealthRouteMap('confirm-route-map-header', 0, 0, 390, 190, 0, { progress: 0.14 }),
      N.group('flow-back-btn', [
        N.circle('back-bg', 41, 37, 21, { fill: COLORS.white, shadow: 'heavy' }),
        N.icon('back-icon', 'arrow-left', 31.5, 27.5, 19, COLORS.ink, 2),
      ]),
      N.group('flow-close-btn', [
        N.circle('close-bg', 349, 37, 21, { fill: COLORS.white, shadow: 'heavy' }),
        N.icon('close-icon', 'x', 340, 28, 18, COLORS.ink, 2),
      ]),
      N.rect('sheet-bg', 0, 170, 390, 674, { fill: COLORS.white, r: 28, shadow: 'sheet' }),
      N.rect('grab-bar', 175, 178, 40, 4, { fill: '#D1D5DB', r: 999 }),
      N.text('step-kicker', 20, 196, 'CONFIRM · STEP 2 OF 2', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.accent, letterSpacing: 1.0 }),
      N.text('step-title', 20, 214, 'Confirm ride', { family: 'Manrope', weight: 800, size: 28, color: COLORS.ink, letterSpacing: -0.9 }),

      N.group('confirm-route-card', [
        N.rect('card-bg', 20, 260, 350, 176, { fill: COLORS.carbon, r: 24, shadow: 'heavy' }),
        N.circle('dot-origin', 45, 290, 5, { fill: COLORS.white }),
        N.text('lbl-pickup', 62, 280, 'PICKUP', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.mutedOnDark, letterSpacing: 0.9 }),
        N.text('val-pickup', 62, 297, '22 West Street, Sandown,\nSandton, Johannesburg', { family: 'Inter', weight: 600, size: 14.5, lineHeight: 20, color: COLORS.white }),
        N.line('route-conn', 45, 300, 45, 356, { stroke: '#374151', strokeWidth: 1.5, dash: [4, 4] }),
        N.circle('dot-dest-halo', 45, 366, 9, { fill: COLORS.accentBright, opacity: 0.22 }),
        N.circle('dot-dest', 45, 366, 5, { fill: COLORS.accentBright }),
        N.text('lbl-site', 62, 356, 'DONATION SITE', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.mutedOnDark, letterSpacing: 0.9 }),
        N.text('val-site', 62, 373, 'SANBS Sandton Donor Centre', { family: 'Inter', weight: 700, size: 15, color: COLORS.white }),
        N.text('val-date', 62, 396, 'Sunday, 29 November · 10:00', { family: 'Inter', weight: 500, size: 12.5, color: '#D1D5DB' }),
      ]),

      N.group('confirm-facts', [
        N.rect('fact-1-bg', 20, 450, 170, 74, { fill: COLORS.paper2, r: 20 }),
        N.text('fact-1-lbl', 36, 467, 'RETURN RIDE', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.muted, letterSpacing: 0.8 }),
        N.text('fact-1-val', 36, 488, 'Included', { family: 'Inter', weight: 700, size: 15, color: COLORS.accent }),
        N.rect('fact-2-bg', 200, 450, 170, 74, { fill: COLORS.paper2, r: 20 }),
        N.text('fact-2-lbl', 216, 467, 'CONTACT', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.muted, letterSpacing: 0.8 }),
        N.text('fact-2-val', 216, 488, '082 555 0142', { family: 'Inter', weight: 700, size: 15, color: COLORS.ink }),
      ]),

      N.group('review-note', [
        N.rect('note-bg', 20, 538, 350, 96, { fill: COLORS.paper2, r: 20 }),
        N.icon('note-shield', 'shield-check', 36, 554, 16, COLORS.ok, 2),
        N.text('note-copy', 62, 552, 'We’ll offer the trip to the closest available\ndriver estimated to be within five minutes\nof your verified pickup. If none is close\nenough, Transport Ops will dispatch one.', {
          family: 'Inter',
          weight: 400,
          size: 12,
          lineHeight: 18,
          color: COLORS.muted,
        }),
      ]),

      N.group('request-flow-footer', [
        N.line('footer-top-line', 0, 732, 390, 732, { stroke: '#F0F1F4', strokeWidth: 1 }),
        N.rect('footer-bg', 0, 733, 390, 111, { fill: COLORS.white }),
        N.group('submit-cta', [
          N.rect('submit-btn', 20, 747, 294, 48, { fill: COLORS.accent, r: 999, shadow: 'red' }),
          N.text('submit-txt', 152, 764, 'Request ride', { family: 'Inter', weight: 700, size: 15, color: COLORS.white, align: 'center' }),
          N.icon('submit-arr', 'arrow-right', 208, 763, 17, COLORS.white, 2.2),
        ]),
        N.group('help-outline-btn-grp', [
          N.circle('help-outline-btn', 347, 771, 23, { fill: COLORS.white, stroke: COLORS.accent, strokeWidth: 2 }),
          N.icon('help-outline-icon', 'circle-help', 338, 762, 18, COLORS.accent, 2),
        ]),
        N.icon('secure-shield', 'shield-check', 98, 810, 13, COLORS.ok, 2),
        N.text('secure-line', 117, 810, 'Free for SANBS donors · no payment', { family: 'Inter', weight: 500, size: 11, color: COLORS.muted }),
      ]),
    ],
  });

  /* ---- D09 · Request Sent Confirmation ---- */
  screens.push({
    id: 'D09',
    file: 'D09-confirmation.svg',
    section: 'Booking & Confirmation',
    title: 'Confirmation · Request Sent',
    w: 390,
    h: 844,
    build: () => [
      N.rect('bg', 0, 0, 390, 844, { fill: COLORS.white }),
      N.group('confirmation-close-btn', [
        N.circle('confirmation-close-bg', 356, 34, 18, { fill: COLORS.paper2 }),
        N.icon('confirmation-close-x', 'x', 347, 25, 18, COLORS.ink, 2),
      ]),

      N.group('confirmation-check-badge', [
        N.circle('halo', 195, 108, 41, { fill: COLORS.accent, opacity: 0.14 }),
        N.circle('disc', 195, 108, 31, { fill: COLORS.accent }),
        N.icon('check', 'check', 182.5, 95.5, 25, COLORS.white, 2.8),
      ]),
      N.text('conf-eyebrow', 195, 162, 'REQUEST SENT', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.accent, align: 'center', letterSpacing: 1.0 }),
      N.text('conf-title', 195, 182, 'Your ride request is in.', { family: 'Manrope', weight: 800, size: 26, color: COLORS.ink, align: 'center', letterSpacing: -0.8 }),
      N.text('conf-body', 195, 222, 'A nearby driver has been asked to\nacknowledge your ride. The estimated pickup\ndrive is about 5 minutes. Your verified pickup\npoint and SANBS centre are shared safely.', {
        family: 'Inter',
        weight: 400,
        size: 13,
        lineHeight: 19,
        color: COLORS.muted,
        align: 'center',
      }),

      N.group('confirmation-ref', [
        N.rect('ref-bg', 20, 318, 350, 112, { fill: COLORS.carbon, r: 24, shadow: 'heavy' }),
        N.text('ref-lbl', 195, 336, 'BOOKING REFERENCE', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.mutedOnDark, align: 'center', letterSpacing: 1.1 }),
        N.text('ref-val', 195, 358, 'SR-261129-008', { family: 'JetBrains Mono', weight: 700, size: 20, color: COLORS.white, align: 'center' }),
        statusChipNode('ref-chip', 195, 392, 'Driver assigned', 'blue', true, 'center'),
      ]),

      N.group('confirmation-appointment', [
        N.rect('appt-bg', 20, 444, 350, 72, { fill: COLORS.paper2, r: 20 }),
        N.circle('appt-icon-bg', 50, 480, 18, { fill: COLORS.white }),
        N.icon('appt-icon', 'calendar-days', 42, 472, 16, COLORS.accent, 2),
        N.text('appt-name', 80, 460, 'SANBS Sandton Donor Centre', { family: 'Inter', weight: 700, size: 13, color: COLORS.ink }),
        N.text('appt-dt', 80, 480, 'Sunday, 29 November 2026 · 10:00', { family: 'Inter', weight: 400, size: 12, color: COLORS.muted }),
      ]),

      N.group('confirmation-next', [
        N.rect('next-bg', 20, 528, 350, 86, { fill: COLORS.paper2, r: 20 }),
        N.icon('next-icon', 'clock-3', 36, 548, 16, COLORS.muted, 2),
        N.text('next-title', 64, 544, 'What happens next', { family: 'Inter', weight: 700, size: 13, color: COLORS.ink }),
        N.text('next-sub', 64, 564, 'Your driver has been asked to acknowledge\nthe assignment. Track them in My journey.', {
          family: 'Inter',
          weight: 400,
          size: 12,
          lineHeight: 17,
          color: COLORS.muted,
        }),
      ]),

      N.group('view-journey-cta', [
        N.rect('btn-bg', 20, 640, 350, 48, { fill: COLORS.accent, r: 999, shadow: 'red' }),
        N.text('btn-lbl', 184, 656, 'View my journey', { family: 'Inter', weight: 700, size: 14.5, color: COLORS.white, align: 'center' }),
        N.icon('btn-arr', 'arrow-right', 252, 656, 16, COLORS.white, 2.2),
      ]),
      N.text('back-home-link', 195, 712, 'Back to home', { family: 'Inter', weight: 600, size: 13.5, color: COLORS.muted, align: 'center' }),
    ],
  });

  /* ---- D10 · My Journey — Empty State ---- */
  screens.push({
    id: 'D10',
    file: 'D10-journey-empty.svg',
    section: 'My Journey',
    title: 'My Journey · Empty State',
    w: 390,
    h: 844,
    build: () => [
      N.rect('bg', 0, 0, 390, 844, { fill: COLORS.white }),
      N.group('donor-empty-journey', [
        N.circle('glyph-bg', 195, 292, 29, { fill: COLORS.carbon }),
        N.icon('glyph-icon', 'navigation', 183, 280, 24, COLORS.white, 2),
        N.text('empty-eyebrow', 195, 338, 'MY JOURNEY', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.accent, align: 'center', letterSpacing: 1.0 }),
        N.text('empty-title', 195, 360, 'No ride booked yet', { family: 'Manrope', weight: 800, size: 24, color: COLORS.ink, align: 'center', letterSpacing: -0.6 }),
        N.text('empty-desc', 195, 398, 'Your live route, driver telemetry, and trip\nprogress appear here once a ride is\nrequested.', {
          family: 'Inter',
          weight: 400,
          size: 13,
          lineHeight: 19,
          color: COLORS.muted,
          align: 'center',
        }),
        N.group('empty-book-cta', [
          N.rect('empty-cta', 24, 474, 342, 48, { fill: COLORS.accent, r: 999, shadow: 'red' }),
          N.text('empty-cta-lbl', 184, 491, 'Book a ride', { family: 'Inter', weight: 700, size: 14.5, color: COLORS.white, align: 'center' }),
          N.icon('empty-cta-arr', 'arrow-right', 236, 490, 16, COLORS.white, 2.2),
        ]),
        N.text('empty-help-link', 195, 544, 'Need help? Contact support', { family: 'Inter', weight: 600, size: 13, color: COLORS.muted, align: 'center' }),
      ]),
    ],
  });

  /* ---- D11 · My Journey — Live Stealth Map (Collapsed Drawer) ---- */
  function liveStealthFullMap(h = 844) {
    const dropPinInner = `
      <rect width="390" height="${h}" fill="${COLORS.stealthBg}"/>
      <g fill="${COLORS.stealthBlock}" stroke="${COLORS.stealthBlockStroke}" stroke-width="1">
        <rect x="14" y="18" width="66" height="58" rx="8"/>
        <rect x="96" y="18" width="84" height="58" rx="8"/>
        <rect x="196" y="18" width="82" height="58" rx="8"/>
        <rect x="294" y="18" width="82" height="58" rx="8"/>
        <rect x="14" y="100" width="66" height="96" rx="8"/>
        <rect x="96" y="100" width="84" height="96" rx="8"/>
        <rect x="196" y="100" width="82" height="96" rx="8"/>
        <rect x="294" y="100" width="82" height="96" rx="8"/>
        <rect x="14" y="220" width="66" height="114" rx="8"/>
        <rect x="96" y="220" width="84" height="114" rx="8"/>
        <rect x="196" y="220" width="82" height="114" rx="8"/>
        <rect x="294" y="220" width="82" height="114" rx="8"/>
        <rect x="14" y="358" width="66" height="122" rx="8"/>
        <rect x="96" y="358" width="84" height="122" rx="8"/>
        <rect x="196" y="358" width="180" height="122" rx="8"/>
        <rect x="14" y="504" width="166" height="116" rx="8"/>
        <rect x="196" y="504" width="180" height="116" rx="8"/>
      </g>
      <rect x="196" y="220" width="82" height="114" rx="8" fill="${COLORS.stealthPark}"/>
      <g stroke="${COLORS.stealthRoadEdge}" stroke-width="9" fill="none" stroke-linecap="round">
        <path d="M0 88h390M0 208h390M0 346h390M0 492h390M88 0v844M188 0v844M286 0v844"/>
        <path d="M-10 680 280 0M110 844 390 220"/>
      </g>
      <g stroke="${COLORS.stealthRoad}" stroke-width="6" fill="none" stroke-linecap="round">
        <path d="M0 88h390M0 208h390M0 346h390M0 492h390M88 0v844M188 0v844M286 0v844"/>
        <path d="M-10 680 280 0M110 844 390 220"/>
      </g>
      <path d="M72 606 L138 524 L188 430 L264 316 L306 208" fill="none" stroke="${COLORS.stealthRouteBase}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M72 606 L138 524 L188 430" fill="none" stroke="${COLORS.accentRoute}" stroke-width="12" stroke-linecap="round" opacity="0.24"/>
      <path d="M72 606 L138 524 L188 430" fill="none" stroke="${COLORS.accentRoute}" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="72" cy="606" r="14" fill="#FFFFFF" opacity="0.24"/>
      <circle cx="72" cy="606" r="8" fill="#FFFFFF" stroke="#0A0B0D" stroke-width="3"/>
      <circle cx="188" cy="430" r="18" fill="#FFFFFF" stroke="#0A0B0D" stroke-width="2.5"/>
      <g transform="translate(290 166) scale(1.3)">
        <path d="${BRAND_ARTWORK.dropPath}" fill="#FFFFFF" stroke="#0A0B0D" stroke-width="1.6"/>
        <circle cx="12" cy="18.2" r="2.8" fill="${COLORS.accent}"/>
      </g>
    `;
    return N.rawSvg('journey-live-map-svg', 0, 0, 390, h, `0 0 390 ${h}`, dropPinInner);
  }

  screens.push({
    id: 'D11',
    file: 'D11-journey-live-map.svg',
    section: 'My Journey',
    title: 'My Journey · Live Map (Collapsed Drawer)',
    w: 390,
    h: 844,
    build: () => [
      liveStealthFullMap(844),
      N.icon('car-pin-icon', 'car', 179, 421, 18, COLORS.ink, 2.2),
      N.group('journey-top-chrome', [
        N.group('journey-back-btn', [
          N.circle('journey-back-bg', 42, 40, 22, { fill: COLORS.white, shadow: 'heavy' }),
          N.icon('journey-back-icon', 'arrow-left', 32.5, 30.5, 19, COLORS.ink, 2),
        ]),
        N.group('route-chip-cta', [
          N.rect('route-chip-bg', 74, 22, 296, 36, { fill: '#12151B', stroke: '#2A2F3A', strokeWidth: 1, r: 999 }),
          N.icon('route-chip-pin', 'map-pin', 88, 34, 12, COLORS.accentBright, 2.2),
          N.text('route-chip-txt', 106, 33, '22 West Street → Sandton', { family: 'Inter', weight: 600, size: 12, color: COLORS.white }),
        ]),
      ]),
      N.group('journey-map-controls', [
        N.circle('compass-bg', 42, 157, 22, { fill: COLORS.white, shadow: 'heavy' }),
        N.icon('compass-icon', 'compass', 32.5, 147.5, 19, COLORS.ink, 2),
        N.rect('zoom-capsule', 326, 135, 44, 89, { fill: COLORS.white, r: 22, shadow: 'heavy' }),
        N.line('zoom-div', 326, 179, 370, 179, { stroke: '#E5E7EB', strokeWidth: 1 }),
        N.text('zoom-plus', 348, 145, '+', { family: 'Inter', weight: 600, size: 20, color: COLORS.ink, align: 'center' }),
        N.text('zoom-minus', 348, 190, '−', { family: 'Inter', weight: 600, size: 20, color: COLORS.ink, align: 'center' }),
      ]),
      N.group('journey-locate', [
        N.rect('locate-bg', 147, 722, 96, 44, { fill: COLORS.white, r: 999, shadow: 'heavy' }),
        N.icon('locate-icon', 'locate-fixed', 164, 734, 20, COLORS.accent, 2.2),
        N.text('locate-lbl', 192, 736, 'Live', { family: 'Inter', weight: 800, size: 13.5, color: COLORS.accent }),
      ]),
      N.group('journey-sheet-collapsed', [
        N.rect('tab-bg', 80, 780, 230, 64, { fill: COLORS.white, r: 28, shadow: 'sheet' }),
        N.rect('grab-bar', 175, 788, 40, 4, { fill: '#D1D5DB', r: 999 }),
        N.text('tab-label', 184, 807, 'Trip details', { family: 'Inter', weight: 800, size: 14, color: COLORS.ink, align: 'center' }),
        N.icon('tab-chev', 'chevron-up', 228, 809, 14, COLORS.ink, 2.4),
      ]),
    ],
  });

  /* ---- D12 · My Journey — Trip Details Drawer Expanded ---- */
  screens.push({
    id: 'D12',
    file: 'D12-journey-expanded.svg',
    section: 'My Journey',
    title: 'My Journey · Expanded Trip Sheet',
    w: 390,
    h: 1210,
    build: () => {
      const stages = [
        { title: 'Request received', sub: 'Done', state: 'done', count: '1/6' },
        { title: 'Driver assigned', sub: 'Done', state: 'done', count: '2/6' },
        { title: 'Driver on the way', sub: 'Happening now', state: 'current', count: '3/6' },
        { title: 'Driver at pickup', sub: 'Next', state: 'next', count: '4/6' },
        { title: 'On the way to SANBS', sub: 'Next', state: 'next', count: '5/6' },
        { title: 'At donation centre', sub: 'Next', state: 'next', count: '6/6' },
      ];
      const stopNodes = [
        N.rect('stops-section-bg', 20, 608, 350, 392, { fill: COLORS.paper4, r: 22 }),
        N.text('stops-title', 36, 624, 'Trip stops', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.ink }),
        N.text('stops-count', 354, 625, '3/6', { family: 'JetBrains Mono', weight: 700, size: 11.5, color: COLORS.muted, align: 'right' }),
      ];
      let sy = 654;
      stages.forEach((s, i) => {
        const iconBg = s.state === 'done' ? COLORS.carbon : s.state === 'current' ? COLORS.accent : COLORS.paper2;
        const iconFg = s.state === 'next' ? COLORS.ink : COLORS.white;
        stopNodes.push(N.group(`journey-stop-${i + 1}`, [
          N.rect('stop-bg', 36, sy, 318, 50, { fill: COLORS.white, r: 16 }),
          N.circle('stop-icon-bg', 61, sy + 25, 17, { fill: iconBg }),
          N.icon('stop-icon', s.state === 'done' ? 'check' : 'map-pin', 54, sy + 18, 14, iconFg, s.state === 'done' ? 2.8 : 2),
          N.text('stop-title', 89, sy + 10, s.title, { family: 'Inter', weight: 700, size: 13, color: COLORS.ink }),
          N.text('stop-sub', 89, sy + 27, s.sub, { family: 'Inter', weight: s.state === 'current' ? 600 : 400, size: 11, color: s.state === 'current' ? COLORS.accent : COLORS.muted }),
          N.text('stop-count', 324, sy + 19, s.count, { family: 'JetBrains Mono', weight: 600, size: 11, color: COLORS.muted, align: 'right' }),
          N.icon('stop-chev', 'chevron-right', 332, sy + 18, 15, COLORS.muted2, 2),
        ]));
        sy += 56;
      });

      return [
        liveStealthFullMap(260),
        N.group('journey-back-btn', [
          N.circle('journey-back-bg', 42, 40, 22, { fill: COLORS.white, shadow: 'heavy' }),
          N.icon('journey-back-icon', 'arrow-left', 32.5, 30.5, 19, COLORS.ink, 2),
        ]),
        N.rect('route-chip-bg', 74, 22, 296, 36, { fill: '#12151B', stroke: '#2A2F3A', strokeWidth: 1, r: 999 }),
        N.icon('route-chip-pin', 'map-pin', 88, 34, 12, COLORS.accentBright, 2.2),
        N.text('route-chip-txt', 106, 33, '22 West Street → Sandton', { family: 'Inter', weight: 600, size: 12, color: COLORS.white }),

        N.group('journey-locate', [
          N.rect('locate-bg', 147, 162, 96, 44, { fill: COLORS.white, r: 999, shadow: 'heavy' }),
          N.icon('locate-icon', 'locate-fixed', 164, 174, 20, COLORS.accent, 2.2),
          N.text('locate-lbl', 192, 176, 'Live', { family: 'Inter', weight: 800, size: 13.5, color: COLORS.accent }),
        ]),

        N.rect('journey-sheet-bg', 0, 218, 390, 992, { fill: COLORS.white, r: 28, shadow: 'sheet' }),
        N.group('journey-sheet-expanded-tab', [
          N.rect('tab-hit-bg', 100, 218, 190, 52, { fill: 'none', r: 16 }),
          N.rect('grab-bar', 175, 226, 40, 4, { fill: '#D1D5DB', r: 999 }),
          N.text('hide-details-txt', 184, 244, 'Hide details', { family: 'Inter', weight: 800, size: 14, color: COLORS.ink, align: 'center' }),
          N.icon('hide-details-chev', 'chevron-down', 231, 246, 14, COLORS.ink, 2.4),
        ]),

        N.group('journey-two-layer-card', [
          N.rect('card-outer', 20, 280, 350, 314, { fill: COLORS.paper2, r: 26 }),
          N.text('layer-kicker', 38, 298, 'SR-261129-008 · OUTBOUND', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.accent, letterSpacing: 1.0 }),
          N.text('layer-title', 38, 316, 'Driver on the way', { family: 'Manrope', weight: 800, size: 18.5, color: COLORS.ink }),
          statusChipNode('layer-status-chip', 352, 304, 'Driver on the way', 'blue', false, 'right'),
          N.text('layer-sub', 38, 346, 'Your driver is heading to your pickup address.', { family: 'Inter', weight: 400, size: 12.5, color: COLORS.muted }),
          N.circle('pt-orig', 43, 379, 5, { fill: COLORS.white, stroke: COLORS.ink, strokeWidth: 2 }),
          N.line('pt-line', 43, 385, 43, 401, { stroke: '#9CA3AF', strokeWidth: 1, dash: [3, 3] }),
          N.text('pt-orig-txt', 58, 372, '22 West Street', { family: 'Inter', weight: 700, size: 13, color: COLORS.ink }),
          N.circle('pt-dest', 43, 405, 5, { fill: COLORS.accent }),
          N.text('pt-dest-txt', 58, 398, 'Sandton', { family: 'Inter', weight: 700, size: 13, color: COLORS.ink }),

          N.rect('layer-dark-pill', 20, 428, 350, 166, { fill: COLORS.carbon, r: 24 }),
          N.text('ld-m1-lbl', 38, 444, 'ETA', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.mutedOnDark }),
          N.text('ld-m1-val', 38, 460, '6m', { family: 'Manrope', weight: 800, size: 20, color: COLORS.accentBright }),
          N.text('ld-m2-lbl', 148, 444, 'PROGRESS', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.mutedOnDark }),
          N.text('ld-m2-val', 148, 460, '58%', { family: 'Manrope', weight: 800, size: 20, color: COLORS.white }),
          N.text('ld-m3-lbl', 258, 444, 'STEP', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.mutedOnDark }),
          N.text('ld-m3-val', 258, 460, '3/6', { family: 'Manrope', weight: 800, size: 20, color: COLORS.white }),
          N.rect('ld-bar-bg', 38, 496, 314, 5, { fill: '#232730', r: 999 }),
          N.rect('ld-bar-fill', 38, 496, 182, 5, { fill: COLORS.accentBright, r: 999 }),
          N.line('ld-div', 38, 514, 352, 514, { stroke: '#232730', strokeWidth: 1 }),
          N.text('ld-drv-name', 38, 526, 'James · Volkswagen Polo Vivo', { family: 'Inter', weight: 700, size: 12.5, color: COLORS.white }),
          N.text('ld-drv-plate', 38, 544, 'JHB 206 GP', { family: 'Inter', weight: 400, size: 11, color: COLORS.mutedOnDark }),
          N.rect('ld-live-pill', 258, 526, 94, 32, { fill: COLORS.white, r: 999 }),
          N.icon('ld-live-icon', 'locate-fixed', 270, 535.5, 13, COLORS.ink, 2),
          N.text('ld-live-txt', 288, 535, 'Live Track', { family: 'Inter', weight: 700, size: 11.5, color: COLORS.ink }),
        ]),

        N.group('donor-progress-section', stopNodes),

        N.group('journey-detail-block', [
          N.rect('detail-bg', 20, 1012, 350, 120, { fill: COLORS.paper4, r: 22 }),
          N.text('detail-title', 36, 1026, 'Trip details', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.ink }),
          N.text('detail-time', 354, 1027, '08:45', { family: 'JetBrains Mono', weight: 700, size: 11.5, color: COLORS.muted, align: 'right' }),
          N.text('dl-1-k', 36, 1054, 'Journey', { family: 'Inter', weight: 600, size: 12, color: COLORS.muted }),
          N.text('dl-1-v', 354, 1054, 'To your appointment', { family: 'Inter', weight: 700, size: 12.5, color: COLORS.ink, align: 'right' }),
          N.line('dl-div-1', 36, 1076, 354, 1076, { stroke: '#E5E7EB', strokeWidth: 1 }),
          N.text('dl-2-k', 36, 1084, 'Donation site', { family: 'Inter', weight: 600, size: 12, color: COLORS.muted }),
          N.text('dl-2-v', 354, 1084, 'SANBS Sandton Donor Centre', { family: 'Inter', weight: 700, size: 12.5, color: COLORS.ink, align: 'right' }),
          N.line('dl-div-2', 36, 1106, 354, 1106, { stroke: '#E5E7EB', strokeWidth: 1 }),
          N.text('dl-3-k', 36, 1112, 'Appointment', { family: 'Inter', weight: 600, size: 12, color: COLORS.muted }),
          N.text('dl-3-v', 354, 1112, '29 Nov 2026 · 11:15', { family: 'Inter', weight: 700, size: 12.5, color: COLORS.ink, align: 'right' }),
        ]),

        N.group('donor-help-row', [
          N.rect('help-bg', 20, 1144, 350, 48, { fill: COLORS.carbon, r: 999 }),
          N.icon('help-icon', 'circle-help', 36, 1160, 16, COLORS.accentBright, 2),
          N.text('help-lbl', 62, 1160, 'Need help with your ride?', { family: 'Inter', weight: 600, size: 13, color: COLORS.white }),
          N.icon('help-chev', 'chevron-right', 338, 1160, 16, COLORS.mutedOnDark, 2),
        ]),
      ];
    },
  });

  /* ---- D13 · My Journey — Arrived / Trip Complete ---- */
  screens.push({
    id: 'D13',
    file: 'D13-journey-completed.svg',
    section: 'My Journey',
    title: 'My Journey · Trip Complete ("You arrived!")',
    w: 390,
    h: 844,
    build: () => [
      N.rect('bg', 0, 0, 390, 844, { fill: COLORS.white }),
      N.group('arrived-dark-header', [
        N.clipFrame('hdr-clip', 0, 0, 390, 186, 0, [
          N.rect('hdr-rect', 0, -28, 390, 214, { fill: COLORS.carbon, r: 28 }),
        ]),
        N.group('arrived-back-btn', [
          N.circle('arrived-back-bg', 40, 40, 20, { fill: '#1C1F26' }),
          N.icon('arrived-back-icon', 'arrow-left', 31, 31, 18, COLORS.white, 2),
        ]),
        N.text('arrived-eyebrow', 20, 78, 'TRIP COMPLETE · SR-261129-008', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.accentBright, letterSpacing: 1.0 }),
        N.text('arrived-h1', 20, 98, 'You arrived!', { family: 'Manrope', weight: 800, size: 32, color: COLORS.white, letterSpacing: -1.0 }),
        N.text('arrived-p', 20, 140, 'Thank you for donating with SANBS.', { family: 'Inter', weight: 400, size: 13, color: COLORS.mutedOnDark }),
      ]),

      N.group('arrived-dark-metrics', [
        N.rect('m-bg', 20, 206, 350, 82, { fill: COLORS.carbon, r: 22 }),
        N.text('m1-lbl', 38, 224, 'STATUS', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.mutedOnDark }),
        N.text('m1-val', 38, 242, 'Done', { family: 'Manrope', weight: 800, size: 20, color: COLORS.accentBright }),
        N.text('m2-lbl', 148, 224, 'RETURN', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.mutedOnDark }),
        N.text('m2-val', 148, 242, 'Included', { family: 'Manrope', weight: 800, size: 20, color: COLORS.white }),
        N.text('m3-lbl', 274, 224, 'FARE', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.mutedOnDark }),
        N.text('m3-val', 274, 242, 'Free', { family: 'Manrope', weight: 800, size: 20, color: COLORS.white }),
      ]),

      N.group('arrived-route-card', [
        N.rect('r-bg', 20, 302, 350, 128, { fill: COLORS.paper2, r: 22 }),
        N.circle('r-orig', 43, 329, 5, { fill: COLORS.white, stroke: COLORS.ink, strokeWidth: 2 }),
        N.text('r-orig-k', 60, 320, 'PICKUP', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.muted }),
        N.text('r-orig-v', 60, 336, '22 West Street, Sandown, Sandton', { family: 'Inter', weight: 700, size: 13, color: COLORS.ink }),
        N.circle('r-dest', 43, 381, 5, { fill: COLORS.accent }),
        N.text('r-dest-k', 60, 372, 'DONATION SITE', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.muted }),
        N.text('r-dest-v', 60, 388, 'SANBS Sandton Donor Centre', { family: 'Inter', weight: 700, size: 13, color: COLORS.ink }),
      ]),

      N.group('arrived-pill-actions', [
        N.group('arrived-receipt-btn', [
          N.rect('btn-receipt', 20, 444, 170, 46, { fill: COLORS.paper2, r: 999 }),
          N.text('btn-receipt-txt', 105, 459, 'View receipt', { family: 'Inter', weight: 600, size: 13.5, color: COLORS.ink, align: 'center' }),
        ]),
        N.group('arrived-support-btn', [
          N.rect('btn-support', 200, 444, 170, 46, { fill: COLORS.paper2, r: 999 }),
          N.text('btn-support-txt', 285, 459, 'Trip support', { family: 'Inter', weight: 600, size: 13.5, color: COLORS.ink, align: 'center' }),
        ]),
      ]),

      N.group('arrived-done-btn', [
        N.rect('done-bg', 20, 504, 350, 48, { fill: COLORS.accent, r: 999, shadow: 'red' }),
        N.text('done-txt', 184, 520, 'Done', { family: 'Inter', weight: 700, size: 15, color: COLORS.white, align: 'center' }),
        N.icon('done-chk', 'check', 214, 520, 16, COLORS.white, 2.4),
      ]),
    ],
  });

  /* ---- D14 · My Trips ---- */
  screens.push({
    id: 'D14',
    file: 'D14-trips.svg',
    section: 'Trips & Profile',
    title: 'My Trips (Receipts & 4 Filters)',
    w: 390,
    h: 844,
    build: () => {
      const filters = [
        { id: 'all', label: 'All', icon: 'history', active: true },
        { id: 'active', label: 'Active', icon: 'navigation', active: false },
        { id: 'done', label: 'Done', icon: 'check', active: false },
        { id: 'cancelled', label: 'Cancelled', icon: 'x', active: false },
      ];
      const filterNodes = [];
      filters.forEach((f, i) => {
        const cx = 56 + i * 92;
        filterNodes.push(N.group(`filter-${f.id}`, [
          N.circle('disc', cx, 128, 24, { fill: f.active ? COLORS.carbon : COLORS.paper2 }),
          N.icon('icon', f.icon, cx - 8.5, 119.5, 17, f.active ? COLORS.white : COLORS.ink, 2.2),
          N.text('lbl', cx, 160, f.label, { family: 'Inter', weight: f.active ? 700 : 600, size: 11.5, color: f.active ? COLORS.ink : COLORS.muted, align: 'center' }),
        ]));
      });

      const cards = [
        { meta: 'ONE-WAY · SR-261129-008', chip: 'Driver on the way', tone: 'blue', route: '22 West Street → Sandton', dt: 'Sun, 29 Nov · 11:15', fare: 'Free · SANBS' },
        { meta: 'ROUND TRIP · SR-261114-005', chip: 'Journey completed', tone: 'green', route: '22 West Street → Rosebank', dt: 'Sat, 14 Nov · 10:00', fare: 'Return leg' },
        { meta: 'ONE-WAY · SR-261028-002', chip: 'Cancelled', tone: 'grey', route: '22 West Street → Randburg', dt: 'Wed, 28 Oct · 09:00', fare: 'Free · SANBS' },
      ];
      const cardNodes = [];
      let cy = 192;
      cards.forEach((c, idx) => {
        cardNodes.push(N.group(`trip-receipt-${idx + 1}`, [
          N.rect('card-bg', 20, cy, 350, 112, { fill: COLORS.paper4, r: 22 }),
          N.text('card-meta', 38, cy + 20, c.meta, { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.muted, letterSpacing: 0.7 }),
          statusChipNode('card-chip', 352, cy + 14, c.chip, c.tone, false, 'right'),
          N.text('card-route', 38, cy + 48, c.route, { family: 'Manrope', weight: 800, size: 16, color: COLORS.ink }),
          N.text('card-dt', 38, cy + 80, c.dt, { family: 'Inter', weight: 400, size: 12, color: COLORS.muted }),
          N.text('card-fare', 352, cy + 80, c.fare, { family: 'Inter', weight: 700, size: 12, color: COLORS.ink, align: 'right' }),
        ]));
        cy += 124;
      });

      return [
        N.rect('bg', 0, 0, 390, 844, { fill: COLORS.white }),
        N.group('donor-trips-header', [
          N.text('trips-eyebrow', 20, 24, 'HISTORY', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.accent, letterSpacing: 1.0 }),
          N.text('trips-title', 20, 42, 'My Trips', { family: 'Manrope', weight: 800, size: 32, color: COLORS.ink, letterSpacing: -1.0 }),
          N.rect('count-pill-bg', 298, 48, 72, 28, { fill: COLORS.paper2, r: 999 }),
          N.text('count-pill-txt', 334, 55, '3 rides', { family: 'Inter', weight: 700, size: 12, color: COLORS.ink, align: 'center' }),
        ]),
        N.group('trips-filter-circles', filterNodes),
        N.group('trips-receipt-list', cardNodes),
        circularDock(756, 'trips'),
      ];
    },
  });

  /* ---- D15 · Profile & Settings ---- */
  screens.push({
    id: 'D15',
    file: 'D15-profile.svg',
    section: 'Trips & Profile',
    title: 'Profile & Settings',
    w: 390,
    h: 920,
    build: () => [
      N.rect('bg', 0, 0, 390, 920, { fill: COLORS.white }),
      N.group('profile-hero-top', [
        N.circle('avatar-large', 195, 70, 39, { fill: COLORS.accent, shadow: 'red' }),
        N.text('avatar-large-txt', 195, 58, 'TM', { family: 'Manrope', weight: 800, size: 24, color: COLORS.white, align: 'center' }),
        N.text('profile-name', 195, 122, 'Thabo Mokoena', { family: 'Manrope', weight: 800, size: 26, color: COLORS.ink, align: 'center', letterSpacing: -0.7 }),
        N.text('profile-sub', 195, 156, '082 555 0142 · SANBS Donor', { family: 'Inter', weight: 400, size: 13, color: COLORS.muted, align: 'center' }),
        N.group('profile-edit-btn', [
          N.rect('btn-edit', 20, 186, 170, 46, { fill: COLORS.accent, r: 999, shadow: 'red' }),
          N.text('btn-edit-txt', 105, 201, 'Edit profile', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.white, align: 'center' }),
        ]),
        N.group('profile-book-btn', [
          N.rect('btn-book', 200, 186, 170, 46, { fill: COLORS.carbon, r: 999 }),
          N.text('btn-book-txt', 285, 201, 'Book a ride', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.white, align: 'center' }),
        ]),
      ]),

      N.group('profile-dark-metrics', [
        N.rect('m-bg', 20, 248, 350, 94, { fill: COLORS.carbon, r: 24 }),
        N.text('m1-lbl', 40, 266, 'TRIPS', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.mutedOnDark }),
        N.text('m1-val', 40, 284, '3', { family: 'Manrope', weight: 800, size: 20, color: COLORS.accentBright }),
        N.text('m2-lbl', 148, 266, 'STATUS', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.mutedOnDark }),
        N.text('m2-val', 148, 284, 'Active', { family: 'Manrope', weight: 800, size: 20, color: COLORS.white }),
        N.text('m3-lbl', 258, 266, 'DONOR FARE', { family: 'JetBrains Mono', weight: 700, size: 10, color: COLORS.mutedOnDark }),
        N.text('m3-val', 258, 284, 'Free', { family: 'Manrope', weight: 800, size: 20, color: COLORS.white }),
        N.rect('bar-bg', 40, 320, 310, 5, { fill: '#232730', r: 999 }),
        N.rect('bar-fill', 40, 320, 210, 5, { fill: COLORS.accentBright, r: 999 }),
      ]),

      N.group('profile-settings-stack', [
        N.text('group-label', 20, 362, 'SAVED SETTINGS', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.muted, letterSpacing: 0.9 }),
        N.group('profile-row-phone', [
          N.rect('row-1', 20, 384, 350, 68, { fill: COLORS.paper2, r: 20 }),
          N.text('row-1-k', 38, 399, 'Mobile number', { family: 'Inter', weight: 400, size: 11, color: COLORS.muted }),
          N.text('row-1-v', 38, 417, '082 555 0142', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.ink }),
          N.icon('row-1-arr', 'arrow-right', 338, 410, 16, COLORS.muted, 2),
        ]),

        N.group('profile-row-pickup', [
          N.rect('row-2', 20, 460, 350, 76, { fill: COLORS.paper2, r: 20 }),
          N.text('row-2-k', 38, 475, 'Saved pickup', { family: 'Inter', weight: 400, size: 11, color: COLORS.muted }),
          N.text('row-2-v', 38, 493, '22 West Street, Sandown, Sandton,\nJohannesburg', { family: 'Inter', weight: 700, size: 13.5, lineHeight: 18, color: COLORS.ink }),
        ]),

        N.rect('row-3', 20, 544, 350, 68, { fill: COLORS.paper2, r: 20 }),
        N.text('row-3-k', 38, 559, 'In-app status updates', { family: 'Inter', weight: 400, size: 11, color: COLORS.muted }),
        N.text('row-3-v', 38, 577, 'On · synced with SANBS Ops', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.ink }),

        N.group('profile-row-support', [
          N.rect('row-4', 20, 620, 350, 68, { fill: COLORS.paper2, r: 20 }),
          N.text('row-4-k', 38, 635, 'Support & dispatch', { family: 'Inter', weight: 400, size: 11, color: COLORS.muted }),
          N.text('row-4-v', 38, 653, 'Transport help', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.ink }),
          N.icon('row-4-arr', 'arrow-right', 338, 646, 16, COLORS.muted, 2),
        ]),
      ]),

      N.group('donor-profile-foot', [
        N.icon('foot-shield', 'shield-check', 20, 706, 14, COLORS.muted, 2),
        N.text('foot-txt', 42, 706, 'Only transport details needed for your ride are shared\nwith coordinating teams.', { family: 'Inter', weight: 400, size: 11, lineHeight: 16, color: COLORS.muted }),
      ]),
      circularDock(832, 'profile'),
    ],
  });

  /* ---- D16 · Help & Transport Support ---- */
  screens.push({
    id: 'D16',
    file: 'D16-help-support.svg',
    section: 'Support & Modals',
    title: 'Help & Transport Support',
    w: 390,
    h: 844,
    build: () => {
      const actions = [
        { icon: 'map-pin', title: 'My driver can’t find me', sub: 'Notify Transport Ops about the pickup.' },
        { icon: 'navigation', title: 'Change my pickup location', sub: 'Update the address for this journey.' },
        { icon: 'clock-3', title: 'I’ve missed my pickup', sub: 'Let the transport team know as soon as possible.' },
        { icon: 'circle-help', title: 'Report another issue', sub: 'Send a note about your transport experience.' },
      ];
      const actionNodes = [];
      let ay = 248;
      actions.forEach((a, i) => {
        actionNodes.push(N.group(`help-action-${i + 1}`, [
          N.rect('row-bg', 20, ay, 350, 70, { fill: COLORS.paper4, r: 20 }),
          N.circle('row-icon-bg', 54, ay + 35, 18, { fill: COLORS.white }),
          N.icon('row-icon', a.icon, 46, ay + 27, 16, COLORS.ink, 2),
          N.text('row-title', 84, ay + 18, a.title, { family: 'Inter', weight: 700, size: 13.5, color: COLORS.ink }),
          N.text('row-sub', 84, ay + 38, a.sub, { family: 'Inter', weight: 400, size: 11.5, color: COLORS.muted }),
          N.icon('row-chev', 'chevron-right', 338, ay + 26.5, 17, COLORS.muted, 2),
        ]));
        ay += 78;
      });

      return [
        N.rect('bg', 0, 0, 390, 844, { fill: COLORS.white }),
        N.group('screen-back-link', [
          N.icon('back-arr', 'arrow-left', 20, 24, 16, COLORS.ink, 2),
          N.text('back-txt', 42, 24, 'Back', { family: 'Inter', weight: 600, size: 13.5, color: COLORS.ink }),
        ]),
        N.group('help-screen-title', [
          N.circle('help-badge', 40, 80, 20, { fill: COLORS.accentSoft }),
          N.icon('help-badge-icon', 'heart-handshake', 31, 71, 18, COLORS.accent, 2),
          N.text('help-eyebrow', 72, 60, 'HERE TO HELP', { family: 'JetBrains Mono', weight: 700, size: 10.5, color: COLORS.accent, letterSpacing: 1.0 }),
          N.text('help-h1', 72, 78, 'How can we help?', { family: 'Manrope', weight: 800, size: 24, color: COLORS.ink, letterSpacing: -0.7 }),
          N.text('help-p', 72, 110, 'Send a transport issue to the coordinating team.', { family: 'Inter', weight: 400, size: 12.5, color: COLORS.muted }),
        ]),
        N.group('support-contact-block', [
          N.rect('sup-bg', 20, 152, 350, 80, { fill: COLORS.carbon, r: 22 }),
          N.circle('sup-phone-bg', 55, 192, 19, { fill: COLORS.white }),
          N.icon('sup-phone-icon', 'phone', 46, 183, 18, COLORS.ink, 2),
          N.text('sup-title', 86, 173, 'SANBS transport support', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.white }),
          N.text('sup-sub', 86, 194, 'SR-261129-008 · shared with Ops', { family: 'Inter', weight: 400, size: 11, color: COLORS.mutedOnDark }),
          N.group('support-report-btn', [
            N.rect('sup-btn', 268, 174, 88, 36, { fill: COLORS.white, r: 999 }),
            N.text('sup-btn-txt', 312, 185, 'Report issue', { family: 'Inter', weight: 700, size: 11.5, color: COLORS.ink, align: 'center' }),
          ]),
        ]),
        N.group('help-action-list', actionNodes),
        N.group('help-privacy-note', [
          N.icon('priv-shield', 'shield-check', 20, 574, 13, COLORS.ok, 2),
          N.text('priv-txt', 40, 573, 'Please don’t include health or donation details in a\ntransport issue.', { family: 'Inter', weight: 400, size: 11.5, lineHeight: 16, color: COLORS.muted }),
        ]),
      ];
    },
  });

  /* ---- Modal Backdrop Helpers ---- */
  function modalBackdropNodes(backdropTitle = 'Profile & settings') {
    return [
      N.rect('backdrop-page', 0, 0, 390, 844, { fill: COLORS.white }),
      N.text('backdrop-hint', 195, 56, backdropTitle, { family: 'Manrope', weight: 800, size: 22, color: '#D1D5DB', align: 'center' }),
      N.rect('modal-scrim', 0, 0, 390, 844, { fill: '#0A0B0D', opacity: 0.56 }),
    ];
  }

  /* ---- D17 · Modal — Edit Contact Details ---- */
  screens.push({
    id: 'D17',
    file: 'D17-modal-edit-profile.svg',
    section: 'Support & Modals',
    title: 'Modal · Edit Contact Details',
    w: 390,
    h: 844,
    build: () => [
      ...modalBackdropNodes('Thabo Mokoena · Profile'),
      N.group('modal-edit-profile', [
        N.rect('modal-card', 18, 224, 354, 396, { fill: COLORS.white, r: 24, shadow: 'heavy' }),
        N.text('modal-title', 40, 246, 'Edit contact details', { family: 'Manrope', weight: 800, size: 19, color: COLORS.ink }),
        N.text('modal-sub', 40, 274, 'These details will be used for future transport\nrequests. Existing trips keep their record.', { family: 'Inter', weight: 400, size: 12.5, lineHeight: 18, color: COLORS.muted }),
        N.group('modal-close-btn', [
          N.circle('modal-close-bg', 340, 260, 17, { fill: COLORS.paper2 }),
          N.icon('modal-close-x', 'x', 332, 252, 16, COLORS.ink, 2),
        ]),
        N.line('modal-hdr-line', 18, 324, 372, 324, { stroke: COLORS.line, strokeWidth: 1 }),

        inputFieldNode('field-fullname', 40, 344, 310, 'Full name', 'Thabo Mokoena'),
        inputFieldNode('field-mobile', 40, 424, 310, 'Mobile number', '082 555 0142'),

        N.line('modal-ftr-line', 18, 540, 372, 540, { stroke: COLORS.line, strokeWidth: 1 }),
        N.clipFrame('modal-ftr-clip', 18, 541, 354, 79, 0, [
          N.rect('modal-ftr-bg', 0, -24, 354, 103, { fill: COLORS.paper2, r: 24 }),
        ]),
        N.group('modal-cancel-btn', [
          N.rect('btn-cancel', 102, 558, 96, 44, { fill: COLORS.white, stroke: COLORS.line2, strokeWidth: 1, r: 999 }),
          N.text('btn-cancel-txt', 150, 572, 'Cancel', { family: 'Inter', weight: 600, size: 13.5, color: COLORS.ink, align: 'center' }),
        ]),
        N.group('modal-primary-btn', [
          N.rect('btn-save', 208, 558, 142, 44, { fill: COLORS.accent, r: 999, shadow: 'red' }),
          N.text('btn-save-txt', 270, 572, 'Save details', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.white, align: 'center' }),
          N.icon('btn-save-chk', 'check', 320, 572.5, 15, COLORS.white, 2.4),
        ]),
      ]),
    ],
  });

  /* ---- D18 · Modal — Change Pickup Location ---- */
  screens.push({
    id: 'D18',
    file: 'D18-modal-change-pickup.svg',
    section: 'Support & Modals',
    title: 'Modal · Change Pickup Location',
    w: 390,
    h: 844,
    build: () => [
      ...modalBackdropNodes('How can we help?'),
      N.group('modal-change-pickup', [
        N.rect('modal-card', 18, 128, 354, 588, { fill: COLORS.white, r: 24, shadow: 'heavy' }),
        N.text('modal-title', 40, 150, 'Change pickup location', { family: 'Manrope', weight: 800, size: 19, color: COLORS.ink }),
        N.text('modal-sub', 40, 178, 'This updates SR-261129-008 and notifies all\njourney roles.', { family: 'Inter', weight: 400, size: 12.5, lineHeight: 18, color: COLORS.muted }),
        N.group('modal-close-btn', [
          N.circle('modal-close-bg', 340, 164, 17, { fill: COLORS.paper2 }),
          N.icon('modal-close-x', 'x', 332, 156, 16, COLORS.ink, 2),
        ]),
        N.line('modal-hdr-line', 18, 226, 372, 226, { stroke: COLORS.line, strokeWidth: 1 }),

        inputFieldNode('field-pickup-addr', 40, 244, 310, 'Pickup address', '22 West Street, Sandown, Sandton', {
          verifiedMsg: 'Exact pickup point verified on the map',
        }),
        N.group('pickup-suggestion-row', [
          N.rect('sug-bg', 40, 342, 310, 40, { fill: COLORS.paper2, r: 12 }),
          N.icon('sug-pin', 'map-pin', 52, 355.5, 13, COLORS.muted, 2),
          N.text('sug-lbl', 70, 355, 'Saved home address', { family: 'Inter', weight: 500, size: 11.5, color: COLORS.muted }),
          N.text('sug-btn', 338, 355, 'Use saved address', { family: 'Inter', weight: 700, size: 11.5, color: COLORS.accent, align: 'right' }),
        ]),

        stealthRouteMap('modal-route-overview', 40, 396, 310, 128, 18, { progress: 0.08 }),
        N.text('map-helper', 40, 532, 'Route overview', { family: 'Inter', weight: 500, size: 11, color: COLORS.muted }),

        N.group('flow-info-note', [
          N.rect('info-bg', 40, 558, 310, 56, { fill: COLORS.paper4, r: 14 }),
          N.icon('info-shield', 'shield-check', 52, 571, 14, COLORS.ok, 2),
          N.text('info-txt', 74, 569, 'Navigation uses the selected map position,\nnot a guessed suburb centre.', { family: 'Inter', weight: 500, size: 11.5, lineHeight: 16, color: COLORS.muted }),
        ]),

        N.line('modal-ftr-line', 18, 636, 372, 636, { stroke: COLORS.line, strokeWidth: 1 }),
        N.clipFrame('modal-ftr-clip', 18, 637, 354, 79, 0, [
          N.rect('modal-ftr-bg', 0, -24, 354, 103, { fill: COLORS.paper2, r: 24 }),
        ]),
        N.group('modal-cancel-btn', [
          N.rect('btn-cancel', 90, 654, 96, 44, { fill: COLORS.white, stroke: COLORS.line2, strokeWidth: 1, r: 999 }),
          N.text('btn-cancel-txt', 138, 668, 'Cancel', { family: 'Inter', weight: 600, size: 13.5, color: COLORS.ink, align: 'center' }),
        ]),
        N.group('modal-primary-btn', [
          N.rect('btn-save', 196, 654, 154, 44, { fill: COLORS.accent, r: 999, shadow: 'red' }),
          N.text('btn-save-txt', 265, 668, 'Save location', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.white, align: 'center' }),
          N.icon('btn-save-chk', 'check', 320, 668.5, 15, COLORS.white, 2.4),
        ]),
      ]),
    ],
  });

  /* ---- D19 · Modal — Report a Journey Issue ---- */
  screens.push({
    id: 'D19',
    file: 'D19-modal-report-issue.svg',
    section: 'Support & Modals',
    title: 'Modal · Report a Journey Issue',
    w: 390,
    h: 844,
    build: () => [
      ...modalBackdropNodes('How can we help?'),
      N.group('modal-report-issue', [
        N.rect('modal-card', 18, 174, 354, 496, { fill: COLORS.white, r: 24, shadow: 'heavy' }),
        N.text('modal-title', 40, 196, 'Report a journey issue', { family: 'Manrope', weight: 800, size: 19, color: COLORS.ink }),
        N.text('modal-sub', 40, 224, 'Your message goes to SANBS transport support,\nnot your driver alone.', { family: 'Inter', weight: 400, size: 12.5, lineHeight: 18, color: COLORS.muted }),
        N.group('modal-close-btn', [
          N.circle('modal-close-bg', 340, 210, 17, { fill: COLORS.paper2 }),
          N.icon('modal-close-x', 'x', 332, 202, 16, COLORS.ink, 2),
        ]),
        N.line('modal-hdr-line', 18, 272, 372, 272, { stroke: COLORS.line, strokeWidth: 1 }),

        inputFieldNode('field-category', 40, 290, 310, 'What happened?', 'Driver unable to find me', { rightIcon: 'chevron-down' }),

        N.text('note-label', 40, 370, 'Add a note  optional', { family: 'Inter', weight: 600, size: 12, color: COLORS.ink2 }),
        N.rect('note-textarea', 40, 390, 310, 88, { fill: COLORS.paper2, stroke: COLORS.line2, strokeWidth: 1, r: 14 }),
        N.text('note-placeholder', 54, 404, 'Share what operations needs to know.', { family: 'Inter', weight: 400, size: 13, color: COLORS.muted }),

        N.group('issue-private-note', [
          N.rect('priv-bg', 40, 492, 310, 44, { fill: COLORS.paper4, r: 14 }),
          N.icon('priv-shield', 'shield-check', 54, 507, 14, COLORS.ok, 2),
          N.text('priv-txt', 76, 507, 'Do not include health or donation details.', { family: 'Inter', weight: 500, size: 11.5, color: COLORS.muted }),
        ]),

        N.line('modal-ftr-line', 18, 590, 372, 590, { stroke: COLORS.line, strokeWidth: 1 }),
        N.clipFrame('modal-ftr-clip', 18, 591, 354, 79, 0, [
          N.rect('modal-ftr-bg', 0, -24, 354, 103, { fill: COLORS.paper2, r: 24 }),
        ]),
        N.group('modal-cancel-btn', [
          N.rect('btn-cancel', 78, 608, 92, 44, { fill: COLORS.white, stroke: COLORS.line2, strokeWidth: 1, r: 999 }),
          N.text('btn-cancel-txt', 124, 622, 'Cancel', { family: 'Inter', weight: 600, size: 13.5, color: COLORS.ink, align: 'center' }),
        ]),
        N.group('modal-primary-btn', [
          N.rect('btn-send', 180, 608, 170, 44, { fill: COLORS.accent, r: 999, shadow: 'red' }),
          N.icon('btn-send-ico', 'triangle-alert', 194, 623, 14, COLORS.white, 2.2),
          N.text('btn-send-txt', 274, 622, 'Send issue report', { family: 'Inter', weight: 700, size: 13.5, color: COLORS.white, align: 'center' }),
        ]),
      ]),
    ],
  });

  return screens;
}

/* ==========================================================================
   5. Open SVG Renderer (Emits figma/donor-svg/*.svg + 00-all-donor-screens.svg)
   ========================================================================== */
function svgFontFamily(family) {
  if (family === 'Manrope') return 'Manrope, Inter, Arial, sans-serif';
  if (family === 'JetBrains Mono') return "'JetBrains Mono', monospace";
  return 'Inter, Arial, sans-serif';
}

function renderSvgNode(node, ctx) {
  if (!node) return '';
  if (node.type === 'group') {
    const inner = node.children.map((c) => renderSvgNode(c, ctx)).join('\n');
    return `<g id="${escapeAttr(node.name)}">\n${inner}\n</g>`;
  }
  if (node.type === 'clipFrame') {
    const cid = `clip-${ctx.prefix}-${++ctx.clipSeq}`;
    ctx.defs.push(`<clipPath id="${cid}"><rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="${node.r || 0}"/></clipPath>`);
    const inner = node.children.map((c) => renderSvgNode(c, ctx)).join('\n');
    return `<g id="${escapeAttr(node.name)}" clip-path="url(#${cid})" transform="translate(${node.x} ${node.y})">\n<g transform="translate(${-node.x} ${-node.y})">\n</g>\n</g>`.replace(
      `<g transform="translate(${-node.x} ${-node.y})">\n</g>`,
      inner
    );
  }
  // Wait: clipPath coordinates in SVG sit in the element's own coordinate system unless translated cleanly:
  // Let's keep clipFrame coordinates crisp: clipPath defined in local space (0, 0, w, h) inside translated group!
  if (node.type === 'rect') {
    const attrs = [
      `id="${escapeAttr(node.name)}"`,
      `x="${node.x}"`,
      `y="${node.y}"`,
      `width="${node.w}"`,
      `height="${node.h}"`,
    ];
    if (node.r) attrs.push(`rx="${Math.min(node.r, node.w / 2, node.h / 2)}"`);
    attrs.push(`fill="${node.fill || 'none'}"`);
    if (node.stroke && node.stroke !== 'none') {
      attrs.push(`stroke="${node.stroke}" stroke-width="${node.strokeWidth || 1}"`);
    }
    if (node.opacity != null) attrs.push(`opacity="${node.opacity}"`);
    if (node.shadow) attrs.push(`filter="url(#sh-${node.shadow})"`);
    return `<rect ${attrs.join(' ')}/>`;
  }
  if (node.type === 'circle') {
    const attrs = [
      `id="${escapeAttr(node.name)}"`,
      `cx="${node.cx}"`,
      `cy="${node.cy}"`,
      `r="${node.r}"`,
      `fill="${node.fill || 'none'}"`,
    ];
    if (node.stroke && node.stroke !== 'none') {
      attrs.push(`stroke="${node.stroke}" stroke-width="${node.strokeWidth || 1}"`);
    }
    if (node.opacity != null) attrs.push(`opacity="${node.opacity}"`);
    if (node.shadow) attrs.push(`filter="url(#sh-${node.shadow})"`);
    return `<circle ${attrs.join(' ')}/>`;
  }
  if (node.type === 'line') {
    const attrs = [
      `id="${escapeAttr(node.name)}"`,
      `x1="${node.x1}"`,
      `y1="${node.y1}"`,
      `x2="${node.x2}"`,
      `y2="${node.y2}"`,
      `stroke="${node.stroke || COLORS.line}"`,
      `stroke-width="${node.strokeWidth || 1}"`,
    ];
    if (node.dash) attrs.push(`stroke-dasharray="${node.dash.join(' ')}"`);
    return `<line ${attrs.join(' ')}/>`;
  }
  if (node.type === 'path') {
    const attrs = [
      `id="${escapeAttr(node.name)}"`,
      `d="${node.d}"`,
      `fill="${node.fill || 'none'}"`,
    ];
    if (node.opacity != null) attrs.push(`opacity="${node.opacity}"`);
    return `<path ${attrs.join(' ')}/>`;
  }
  if (node.type === 'text') {
    const anchor = node.align === 'center' ? 'middle' : node.align === 'right' ? 'end' : 'start';
    const lines = node.value.split('\n');
    const size = node.size || 13;
    const lh = node.lineHeight || Math.round(size * 1.35);
    const baselineY = node.y + size * 0.88;
    const baseAttrs = [
      `id="${escapeAttr(node.name)}"`,
      `x="${node.x}"`,
      `y="${baselineY}"`,
      `fill="${node.color || COLORS.ink}"`,
      `font-family="${escapeAttr(svgFontFamily(node.family))}"`,
      `font-size="${size}"`,
      `font-weight="${node.weight || 400}"`,
      anchor !== 'start' ? `text-anchor="${anchor}"` : '',
      node.letterSpacing ? `letter-spacing="${node.letterSpacing}"` : '',
    ].filter(Boolean).join(' ');
    if (lines.length === 1) {
      return `<text ${baseAttrs}>${escapeXmlText(lines[0])}</text>`;
    }
    const tspans = lines.map((line, i) => `<tspan x="${node.x}" dy="${i === 0 ? 0 : lh}">${escapeXmlText(line)}</tspan>`).join('');
    return `<text ${baseAttrs}>${tspans}</text>`;
  }
  if (node.type === 'icon') {
    const shapes = LUCIDE_SHAPES[node.iconName];
    const s = node.size / 24;
    return `<g id="${escapeAttr(node.name)}" transform="translate(${node.x} ${node.y}) scale(${s.toFixed(4)})" fill="none" stroke="${node.color}" stroke-width="${node.sw}" stroke-linecap="round" stroke-linejoin="round">${lucideShapesToSvgElements(shapes)}</g>`;
  }
  if (node.type === 'rawSvg') {
    const [vx, vy, vw, vh] = String(node.viewBox || `0 0 ${node.w} ${node.h}`).trim().split(/\s+/).map(Number);
    const sx = node.w / (vw || node.w);
    const sy = node.h / (vh || node.h);
    const cid = `clip-${ctx.prefix}-${++ctx.clipSeq}`;
    ctx.defs.push(`<clipPath id="${cid}"><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}"/></clipPath>`);
    return `<g id="${escapeAttr(node.name)}" transform="translate(${node.x} ${node.y}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})" clip-path="url(#${cid})">${node.innerSvg}</g>`;
  }
  return '';
}

function renderClipFrameSafe(node, ctx) {
  const cid = `clip-${ctx.prefix}-${++ctx.clipSeq}`;
  ctx.defs.push(`<clipPath id="${cid}"><rect x="0" y="0" width="${node.w}" height="${node.h}" rx="${node.r || 0}"/></clipPath>`);
  const inner = node.children.map((c) => renderSvgWithSafeClip(c, ctx)).join('\n');
  return `<g id="${escapeAttr(node.name)}" transform="translate(${node.x} ${node.y})" clip-path="url(#${cid})">\n${inner}\n</g>`;
}

function renderSvgWithSafeClip(node, ctx) {
  if (!node) return '';
  if (node.type === 'clipFrame') return renderClipFrameSafe(node, ctx);
  if (node.type === 'group') {
    const inner = node.children.map((c) => renderSvgWithSafeClip(c, ctx)).join('\n');
    return `<g id="${escapeAttr(node.name)}">\n${inner}\n</g>`;
  }
  return renderSvgNode(node, ctx);
}

const SVG_SHARED_DEFS = `
  <filter id="sh-soft" x="-15%" y="-15%" width="130%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#0A0B0D" flood-opacity="0.08"/></filter>
  <filter id="sh-red" x="-15%" y="-15%" width="130%" height="145%"><feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#D42127" flood-opacity="0.28"/></filter>
  <filter id="sh-dock" x="-15%" y="-15%" width="130%" height="145%"><feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#0A0B0D" flood-opacity="0.12"/></filter>
  <filter id="sh-sheet" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="-6" stdDeviation="12" flood-color="#0A0B0D" flood-opacity="0.16"/></filter>
  <filter id="sh-heavy" x="-20%" y="-20%" width="140%" height="145%"><feDropShadow dx="0" dy="16" stdDeviation="20" flood-color="#0A0B0D" flood-opacity="0.26"/></filter>
`;

function renderScreenSvg(screen) {
  const nodes = screen.build();
  const ctx = { prefix: screen.id, clipSeq: 0, defs: [] };
  const body = nodes.map((n) => renderSvgWithSafeClip(n, ctx)).join('\n');
  const screenCid = `clip-${screen.id}-root`;
  ctx.defs.unshift(`<clipPath id="${screenCid}"><rect x="0" y="0" width="${screen.w}" height="${screen.h}" rx="34"/></clipPath>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${screen.w}" height="${screen.h}" viewBox="0 0 ${screen.w} ${screen.h}">
  <title>${escapeXmlText(`${screen.id} · ${screen.title}`)}</title>
  <defs>
    ${SVG_SHARED_DEFS}
    ${ctx.defs.join('\n    ')}
  </defs>
  <g id="${escapeAttr(`${screen.id} · ${screen.title}`)}" clip-path="url(#${screenCid})">
    ${body}
  </g>
</svg>
`;
}

function renderOverviewSvg(screens) {
  const gapX = 56;
  const gapY = 96;
  const cols = 5;
  const padX = 64;
  const padY = 128;

  // Group into sections neatly
  const groups = [];
  let curSec = null;
  for (const s of screens) {
    if (!curSec || curSec.name !== s.section) {
      curSec = { name: s.section, items: [] };
      groups.push(curSec);
    }
    curSec.items.push(s);
  }

  let curY = padY;
  const maxCols = 4;
  let totalW = padX * 2 + maxCols * 390 + (maxCols - 1) * gapX;
  const placements = [];
  const sectionLabels = [];

  for (const g of groups) {
    sectionLabels.push({ name: g.name, y: curY - 32 });
    let rowMaxH = 0;
    g.items.forEach((s, idx) => {
      const col = idx % maxCols;
      if (col === 0 && idx > 0) {
        curY += rowMaxH + gapY;
        rowMaxH = 0;
      }
      const x = padX + col * (390 + gapX);
      placements.push({ screen: s, x, y: curY });
      if (s.h > rowMaxH) rowMaxH = s.h;
    });
    curY += rowMaxH + gapY + 42;
  }

  const totalH = curY + 24;
  const defs = [];
  const pieces = [];

  for (const sl of sectionLabels) {
    pieces.push(`<text x="${padX}" y="${sl.y}" fill="#0A0B0D" font-family="Manrope, Inter, Arial" font-size="22" font-weight="800">${escapeXmlText(sl.name)}</text>`);
  }

  for (const { screen, x, y } of placements) {
    const nodes = screen.build();
    const ctx = { prefix: `OV-${screen.id}`, clipSeq: 0, defs };
    const screenCid = `clip-ov-${screen.id}`;
    defs.push(`<clipPath id="${screenCid}"><rect x="0" y="0" width="${screen.w}" height="${screen.h}" rx="34"/></clipPath>`);
    const body = nodes.map((n) => renderSvgWithSafeClip(n, ctx)).join('\n');
    pieces.push(`<g id="${escapeAttr(`${screen.id} · ${screen.title}`)}" transform="translate(${x} ${y})">
      <text x="0" y="-12" fill="#5A606D" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700">${escapeXmlText(`${screen.id} · ${screen.title}`)}</text>
      <rect x="-2" y="-2" width="${screen.w + 4}" height="${screen.h + 4}" rx="36" fill="none" stroke="#D4D7DF" stroke-width="2"/>
      <g clip-path="url(#${screenCid})">${body}</g>
    </g>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">
  <title>SANBS RIDE · All 19 Donor App Screens</title>
  <defs>
    ${SVG_SHARED_DEFS}
    ${defs.join('\n    ')}
  </defs>
  <rect width="${totalW}" height="${totalH}" fill="#ECEEF2"/>
  <text x="${padX}" y="58" fill="#D42127" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="1.4">SANBS RIDE · DONOR APP FIGMA OPEN FILE</text>
  <text x="${padX}" y="90" fill="#0A0B0D" font-family="Manrope, Inter, Arial" font-size="30" font-weight="800">All ${screens.length} Donor Screens (D01–D${screens.length})</text>
  ${pieces.join('\n  ')}
</svg>
`;
}

/* ==========================================================================
   5b. Prototype Flows Definition & Linked Flow Map Renderer (00-prototype-flows.svg)
   ========================================================================== */
const PROTOTYPE_LANES = [
  {
    id: 'lane-auth',
    name: 'Flow 1 · Onboarding & Auth',
    subtitle: 'Auto splash fade → Donor/Driver sign in ↔ Sign up → Home',
    accent: '#D42127',
    screens: ['D01', 'D02', 'D03'],
  },
  {
    id: 'lane-booking',
    name: 'Flow 2 · Home & Booking Funnel',
    subtitle: 'Pre-booking home → Step 1 Where to? ↔ 28-centre picker → Step 2 Confirm → Request sent → Live home',
    accent: '#0A0B0D',
    screens: ['D04', 'D06', 'D07', 'D08', 'D09', 'D05'],
  },
  {
    id: 'lane-journey',
    name: 'Flow 3 · Live Journey & Arrival',
    subtitle: 'Live stealth map ↔ Expanded 6-stop trip sheet → Trip complete arrival ("You arrived!") · Empty state',
    accent: '#127A49',
    screens: ['D11', 'D12', 'D13', 'D10'],
  },
  {
    id: 'lane-tabs',
    name: 'Flow 4 · Trips, Profile & Support',
    subtitle: 'My Trips receipts & 4 filters ↔ Profile & saved settings ↔ Help & Transport support',
    accent: '#1D4ED8',
    screens: ['D14', 'D15', 'D16'],
  },
  {
    id: 'lane-modals',
    name: 'Flow 5 · Modals & Quick Edits',
    subtitle: 'Edit contact details · Change verified pickup · Report a journey issue (native Back on Cancel / X)',
    accent: '#6366F1',
    screens: ['D17', 'D18', 'D19'],
  },
];

const PROTOTYPE_STARTING_POINTS = [
  { screenId: 'D01', name: '1 · Full Donor E2E Journey' },
  { screenId: 'D04', name: '2 · Booking Funnel' },
  { screenId: 'D05', name: '3 · Live Ride & Tracking' },
  { screenId: 'D14', name: '4 · Trips, Profile & Support' },
];

/**
 * Complete 1:1 interactive transition map across all 19 Donor screens.
 * Every `target` corresponds to a real named layer/group inside the source screen
 * (or `@SCREEN` for top-level screen timeout transitions).
 */
const PROTOTYPE_LINKS = [
  // ---- D01 · Splash ----
  { from: 'D01', target: '@SCREEN', to: 'D02', trigger: 'AFTER_TIMEOUT', timeout: 2.3, action: 'NAVIGATE', transition: 'dissolve', kind: 'primary', label: '2.3s auto-fade' },
  { from: 'D01', target: 'auth-splash-hint', to: 'D02', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'primary', label: 'Tap to continue' },

  // ---- D02 · Sign In ----
  { from: 'D02', target: 'switch-signup-hit', to: 'D03', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Sign up tab' },
  { from: 'D02', target: 'signin-submit-cta', to: 'D04', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'primary', label: 'Sign in' },
  { from: 'D02', target: 'auth-quick-demo', to: 'D05', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'return', label: 'Quick demo (Live)' },

  // ---- D03 · Sign Up ----
  { from: 'D03', target: 'switch-signin-hit', to: 'D02', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Sign in tab' },
  { from: 'D03', target: 'signin-link-footer', to: 'D02', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Use Sign in' },
  { from: 'D03', target: 'signup-submit-cta', to: 'D04', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'primary', label: 'Create account' },

  // ---- D04 · Home (Ready to Book) ----
  { from: 'D04', target: 'donor-profile-initials', to: 'D15', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'nav', label: 'Avatar TM' },
  { from: 'D04', target: 'map-route-pill-cta', to: 'D06', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_up', kind: 'primary', label: 'Confirm' },
  { from: 'D04', target: 'donor-cta-banner', to: 'D06', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_up', kind: 'primary', label: 'Book a ride' },
  { from: 'D04', target: 'bento-tile-trips', to: 'D14', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Donor trips' },
  { from: 'D04', target: 'bento-tile-slot', to: 'D06', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_up', kind: 'primary', label: 'Next slot' },
  { from: 'D04', target: 'shortcut-row-trips', to: 'D14', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'My Trips' },
  { from: 'D04', target: 'shortcut-row-support', to: 'D16', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'support', label: 'Support' },
  { from: 'D04', target: 'dock-btn-journey', to: 'D10', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Dock: Journey' },
  { from: 'D04', target: 'dock-btn-trips', to: 'D14', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Dock: Trips' },
  { from: 'D04', target: 'dock-btn-profile', to: 'D15', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Dock: Profile' },

  // ---- D05 · Home (Live Ride Telemetry) ----
  { from: 'D05', target: 'donor-profile-initials', to: 'D15', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'nav', label: 'Avatar TM' },
  { from: 'D05', target: 'hero-track-cta', to: 'D11', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'primary', label: 'Track live ride' },
  { from: 'D05', target: 'bento-tile-trips', to: 'D14', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Trips tile' },
  { from: 'D05', target: 'bento-tile-support', to: 'D16', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'support', label: 'Support 24/7' },
  { from: 'D05', target: 'dock-btn-journey', to: 'D11', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'primary', label: 'Dock: Live Map' },
  { from: 'D05', target: 'dock-btn-trips', to: 'D14', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Dock: Trips' },
  { from: 'D05', target: 'dock-btn-profile', to: 'D15', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Dock: Profile' },

  // ---- D06 · Book Step 1: Where to? ----
  { from: 'D06', target: 'flow-back-btn', to: 'D04', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_right', kind: 'return', label: 'Back' },
  { from: 'D06', target: 'flow-close-btn', to: 'D04', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'return', label: 'Close' },
  { from: 'D06', target: 'donor-centre-dropdown-trigger', to: 'D07', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Open 28 centres' },
  { from: 'D06', target: 'pickup-address-field', to: 'D18', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'support', label: 'Change pickup' },
  { from: 'D06', target: 'continue-cta', to: 'D08', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'primary', label: 'Continue' },
  { from: 'D06', target: 'help-outline-btn-grp', to: 'D16', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'support', label: 'Help (?)' },

  // ---- D07 · Book Step 1: Centre Picker Open ----
  { from: 'D07', target: 'flow-back-btn', to: 'D06', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Back' },
  { from: 'D07', target: 'flow-close-btn', to: 'D04', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'return', label: 'Close' },
  { from: 'D07', target: 'donor-centre-dropdown-trigger', to: 'D06', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Collapse list' },
  { from: 'D07', target: 'donor-centre-dropdown-panel', to: 'D06', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Select centre' },
  { from: 'D07', target: 'continue-cta', to: 'D08', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'primary', label: 'Continue' },
  { from: 'D07', target: 'help-outline-btn-grp', to: 'D16', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'support', label: 'Help (?)' },

  // ---- D08 · Book Step 2: Confirm Ride ----
  { from: 'D08', target: 'flow-back-btn', to: 'D06', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_right', kind: 'return', label: 'Back to Step 1' },
  { from: 'D08', target: 'flow-close-btn', to: 'D04', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'return', label: 'Close' },
  { from: 'D08', target: 'submit-cta', to: 'D09', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'primary', label: 'Request ride' },
  { from: 'D08', target: 'help-outline-btn-grp', to: 'D16', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'support', label: 'Help (?)' },

  // ---- D09 · Confirmation ----
  { from: 'D09', target: 'confirmation-close-btn', to: 'D05', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'return', label: 'Close' },
  { from: 'D09', target: 'view-journey-cta', to: 'D11', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'primary', label: 'View my journey' },
  { from: 'D09', target: 'back-home-link', to: 'D05', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_right', kind: 'return', label: 'Back to home' },

  // ---- D10 · My Journey Empty ----
  { from: 'D10', target: 'empty-book-cta', to: 'D06', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_up', kind: 'primary', label: 'Book a ride' },
  { from: 'D10', target: 'empty-help-link', to: 'D16', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'support', label: 'Contact support' },

  // ---- D11 · My Journey Live Map ----
  { from: 'D11', target: 'journey-back-btn', to: 'D05', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_right', kind: 'return', label: 'Back to home' },
  { from: 'D11', target: 'route-chip-cta', to: 'D12', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Inspect route' },
  { from: 'D11', target: 'journey-sheet-collapsed', to: 'D12', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'primary', label: 'Trip details ↑' },

  // ---- D12 · My Journey Expanded Sheet ----
  { from: 'D12', target: 'journey-back-btn', to: 'D05', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_right', kind: 'return', label: 'Back to home' },
  { from: 'D12', target: 'journey-sheet-expanded-tab', to: 'D11', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Hide details ↓' },
  { from: 'D12', target: 'journey-stop-6', to: 'D13', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'primary', label: 'Arrive (6/6)' },
  { from: 'D12', target: 'donor-help-row', to: 'D16', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'support', label: 'Need help?' },

  // ---- D13 · Trip Complete ----
  { from: 'D13', target: 'arrived-back-btn', to: 'D04', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_right', kind: 'return', label: 'Back to home' },
  { from: 'D13', target: 'arrived-receipt-btn', to: 'D14', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'nav', label: 'View receipt' },
  { from: 'D13', target: 'arrived-support-btn', to: 'D16', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'support', label: 'Trip support' },
  { from: 'D13', target: 'arrived-done-btn', to: 'D04', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'return', label: 'Done' },

  // ---- D14 · My Trips ----
  { from: 'D14', target: 'trip-receipt-1', to: 'D12', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'primary', label: 'Active trip' },
  { from: 'D14', target: 'trip-receipt-2', to: 'D13', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'return', label: 'Completed trip' },
  { from: 'D14', target: 'dock-btn-home', to: 'D05', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Dock: Home' },
  { from: 'D14', target: 'dock-btn-journey', to: 'D11', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Dock: Journey' },
  { from: 'D14', target: 'dock-btn-profile', to: 'D15', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Dock: Profile' },

  // ---- D15 · Profile & Settings ----
  { from: 'D15', target: 'profile-edit-btn', to: 'D17', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'support', label: 'Edit profile' },
  { from: 'D15', target: 'profile-book-btn', to: 'D06', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_up', kind: 'primary', label: 'Book a ride' },
  { from: 'D15', target: 'profile-row-phone', to: 'D17', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'support', label: 'Edit mobile' },
  { from: 'D15', target: 'profile-row-pickup', to: 'D18', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'support', label: 'Edit pickup' },
  { from: 'D15', target: 'profile-row-support', to: 'D16', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'slide_left', kind: 'support', label: 'Transport help' },
  { from: 'D15', target: 'dock-btn-home', to: 'D05', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Dock: Home' },
  { from: 'D15', target: 'dock-btn-journey', to: 'D11', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Dock: Journey' },
  { from: 'D15', target: 'dock-btn-trips', to: 'D14', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'smart', kind: 'nav', label: 'Dock: Trips' },

  // ---- D16 · Help & Transport Support ----
  { from: 'D16', target: 'screen-back-link', to: 'D05', trigger: 'ON_CLICK', action: 'BACK', transition: 'slide_right', kind: 'return', label: 'Back (history)' },
  { from: 'D16', target: 'support-report-btn', to: 'D19', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'support', label: 'Report issue' },
  { from: 'D16', target: 'help-action-1', to: 'D19', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'support', label: 'Driver lost' },
  { from: 'D16', target: 'help-action-2', to: 'D18', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'support', label: 'Change pickup' },
  { from: 'D16', target: 'help-action-3', to: 'D19', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'support', label: 'Missed pickup' },
  { from: 'D16', target: 'help-action-4', to: 'D19', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'support', label: 'Other issue' },

  // ---- D17 · Modal: Edit Contact Details ----
  { from: 'D17', target: 'modal-close-btn', to: 'D15', trigger: 'ON_CLICK', action: 'BACK', transition: 'dissolve', kind: 'return', label: 'Close (Back)' },
  { from: 'D17', target: 'modal-cancel-btn', to: 'D15', trigger: 'ON_CLICK', action: 'BACK', transition: 'dissolve', kind: 'return', label: 'Cancel (Back)' },
  { from: 'D17', target: 'modal-primary-btn', to: 'D15', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'return', label: 'Save details' },

  // ---- D18 · Modal: Change Pickup Location ----
  { from: 'D18', target: 'modal-close-btn', to: 'D16', trigger: 'ON_CLICK', action: 'BACK', transition: 'dissolve', kind: 'return', label: 'Close (Back)' },
  { from: 'D18', target: 'modal-cancel-btn', to: 'D16', trigger: 'ON_CLICK', action: 'BACK', transition: 'dissolve', kind: 'return', label: 'Cancel (Back)' },
  { from: 'D18', target: 'modal-primary-btn', to: 'D16', trigger: 'ON_CLICK', action: 'BACK', transition: 'dissolve', kind: 'return', label: 'Save location' },

  // ---- D19 · Modal: Report a Journey Issue ----
  { from: 'D19', target: 'modal-close-btn', to: 'D16', trigger: 'ON_CLICK', action: 'BACK', transition: 'dissolve', kind: 'return', label: 'Close (Back)' },
  { from: 'D19', target: 'modal-cancel-btn', to: 'D16', trigger: 'ON_CLICK', action: 'BACK', transition: 'dissolve', kind: 'return', label: 'Cancel (Back)' },
  { from: 'D19', target: 'modal-primary-btn', to: 'D16', trigger: 'ON_CLICK', action: 'NAVIGATE', transition: 'dissolve', kind: 'return', label: 'Send report' },
];

function computeAstBounds(node, offsetX = 0, offsetY = 0) {
  if (!node) return null;
  if (node.type === 'rect') {
    return { x: node.x + offsetX, y: node.y + offsetY, w: node.w, h: node.h };
  }
  if (node.type === 'circle') {
    return { x: node.cx - node.r + offsetX, y: node.cy - node.r + offsetY, w: node.r * 2, h: node.r * 2 };
  }
  if (node.type === 'text') {
    const lines = String(node.value || '').split('\n');
    const maxLen = Math.max(...lines.map((l) => l.length));
    const estW = Math.max(24, maxLen * (node.size || 13) * 0.56);
    const estH = Math.max(18, lines.length * (node.lineHeight || Math.round((node.size || 13) * 1.35)));
    const rx = node.align === 'center' ? node.x - estW / 2 : node.align === 'right' ? node.x - estW : node.x;
    return { x: rx + offsetX, y: node.y + offsetY, w: estW, h: estH };
  }
  if (node.type === 'icon') {
    return { x: node.x + offsetX, y: node.y + offsetY, w: node.size, h: node.size };
  }
  if (node.type === 'rawSvg') {
    return { x: node.x + offsetX, y: node.y + offsetY, w: node.w, h: node.h };
  }
  if (node.type === 'clipFrame') {
    return { x: node.x + offsetX, y: node.y + offsetY, w: node.w, h: node.h };
  }
  if (node.type === 'group') {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const c of node.children || []) {
      const b = computeAstBounds(c, offsetX, offsetY);
      if (b) {
        if (b.x < minX) minX = b.x;
        if (b.y < minY) minY = b.y;
        if (b.x + b.w > maxX) maxX = b.x + b.w;
        if (b.y + b.h > maxY) maxY = b.y + b.h;
      }
    }
    return Number.isFinite(minX) ? { x: minX, y: minY, w: maxX - minX, h: maxY - minY } : null;
  }
  return null;
}

function findNodeBounds(nodes, targetName, offsetX = 0, offsetY = 0) {
  for (const node of nodes || []) {
    if (!node) continue;
    if (node.name === targetName) {
      return computeAstBounds(node, offsetX, offsetY);
    }
    if (node.type === 'clipFrame') {
      const found = findNodeBounds(node.children, targetName, offsetX + node.x, offsetY + node.y);
      if (found) return found;
    } else if (node.type === 'group') {
      const found = findNodeBounds(node.children, targetName, offsetX, offsetY);
      if (found) return found;
    }
  }
  return null;
}

function validatePrototypeLinks(screens) {
  const byId = new Map(screens.map((s) => [s.id, s]));
  const astCache = new Map(screens.map((s) => [s.id, s.build()]));
  for (const lane of PROTOTYPE_LANES) {
    for (const sid of lane.screens) {
      if (!byId.has(sid)) throw new Error(`Prototype lane "${lane.name}" references missing screen ${sid}`);
    }
  }
  for (const sp of PROTOTYPE_STARTING_POINTS) {
    if (!byId.has(sp.screenId)) throw new Error(`Prototype starting point references missing screen ${sp.screenId}`);
  }
  for (const link of PROTOTYPE_LINKS) {
    if (!byId.has(link.from)) throw new Error(`PROTOTYPE_LINKS missing source screen ${link.from}`);
    if (link.to && !byId.has(link.to)) throw new Error(`PROTOTYPE_LINKS missing target screen ${link.to}`);
    if (link.target !== '@SCREEN') {
      const bounds = findNodeBounds(astCache.get(link.from), link.target);
      if (!bounds) {
        throw new Error(`PROTOTYPE_LINKS target "${link.target}" not found in screen ${link.from}`);
      }
    }
  }
}

function computePrototypeLayout(screens) {
  const byId = new Map(screens.map((s) => [s.id, s]));
  const padX = 128;
  const gapX = 152;
  const lanePadTop = 100;
  const lanePadBottom = 78;
  const laneGapY = 72;
  const placements = new Map();
  const laneBoxes = [];

  let curY = 148;
  let maxLaneW = 0;
  for (const lane of PROTOTYPE_LANES) {
    const laneHMax = Math.max(...lane.screens.map((id) => byId.get(id).h));
    const laneW = padX * 2 + lane.screens.length * 390 + (lane.screens.length - 1) * gapX;
    if (laneW > maxLaneW) maxLaneW = laneW;
    const boxY = curY;
    const screenY = curY + lanePadTop;
    lane.screens.forEach((id, idx) => {
      const s = byId.get(id);
      const sx = padX + idx * (390 + gapX);
      placements.set(id, { screen: s, x: sx, y: screenY, laneId: lane.id, laneIdx: idx });
    });
    const boxH = lanePadTop + laneHMax + lanePadBottom;
    laneBoxes.push({ lane, x: 40, y: boxY, w: laneW - 80, h: boxH });
    curY += boxH + laneGapY;
  }

  return { placements, laneBoxes, totalW: maxLaneW, totalH: curY + 20 };
}

function renderPrototypeFlowsSvg(screens) {
  const { placements, laneBoxes, totalW, totalH } = computePrototypeLayout(screens);
  // Keep every lane backdrop uniform width for visual balance
  const fullLaneW = totalW - 80;
  const astById = new Map(screens.map((s) => [s.id, s.build()]));
  const startMap = new Map(PROTOTYPE_STARTING_POINTS.map((sp) => [sp.screenId, sp.name]));

  const kindStyle = {
    primary: { stroke: '#D42127', w: 2.5, dash: '', badgeFill: '#D42127', badgeFg: '#FFFFFF' },
    nav: { stroke: '#0A0B0D', w: 2.0, dash: '', badgeFill: '#0A0B0D', badgeFg: '#FFFFFF' },
    support: { stroke: '#1D4ED8', w: 1.9, dash: '6 4', badgeFill: '#EFF6FF', badgeFg: '#1D4ED8' },
    return: { stroke: '#127A49', w: 1.9, dash: '6 4', badgeFill: '#ECFDF5', badgeFg: '#127A49' },
  };

  const defs = [];
  for (const [k, st] of Object.entries(kindStyle)) {
    defs.push(`<marker id="arrow-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${st.stroke}"/></marker>`);
  }

  const lanePieces = [];
  for (const lb of laneBoxes) {
    lanePieces.push(`<g id="${escapeAttr(lb.lane.name)}">
      <rect x="${lb.x}" y="${lb.y}" width="${fullLaneW}" height="${lb.h}" rx="28" fill="#F8F9FB" stroke="#DDE1E8" stroke-width="1.5"/>
      <rect x="${lb.x + 22}" y="${lb.y + 24}" width="6" height="42" rx="3" fill="${lb.lane.accent}"/>
      <text x="${lb.x + 40}" y="${lb.y + 41}" fill="#0A0B0D" font-family="Manrope, Inter, Arial" font-size="20" font-weight="800">${escapeXmlText(lb.lane.name)}</text>
      <text x="${lb.x + 40}" y="${lb.y + 62}" fill="#5A606D" font-family="Inter, Arial" font-size="12.5" font-weight="500">${escapeXmlText(lb.lane.subtitle)}</text>
    </g>`);
  }

  const screenPieces = [];
  for (const [id, p] of placements.entries()) {
    const nodes = astById.get(id);
    const ctx = { prefix: `PF-${id}`, clipSeq: 0, defs };
    const screenCid = `clip-pf-${id}`;
    defs.push(`<clipPath id="${screenCid}"><rect x="0" y="0" width="${p.screen.w}" height="${p.screen.h}" rx="34"/></clipPath>`);
    const body = nodes.map((n) => renderSvgWithSafeClip(n, ctx)).join('\n');
    const spName = startMap.get(id);
    const spBadge = spName
      ? `<rect x="${p.screen.w - 178}" y="-30" width="178" height="22" rx="999" fill="#0A0B0D"/><path d="M ${p.screen.w - 165} -23 L ${p.screen.w - 157} -19 L ${p.screen.w - 165} -15 Z" fill="#F03A40"/><text x="${p.screen.w - 151}" y="-15.5" fill="#FFFFFF" font-family="Inter, Arial" font-size="10.5" font-weight="700">${escapeXmlText(spName)}</text>`
      : '';
    screenPieces.push(`<g id="${escapeAttr(`${id} · ${p.screen.title}`)}" transform="translate(${p.x} ${p.y})">
      <text x="0" y="-12" fill="#5A606D" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700">${escapeXmlText(`${id} · ${p.screen.title}`)}</text>
      ${spBadge}
      <rect x="-2" y="-2" width="${p.screen.w + 4}" height="${p.screen.h + 4}" rx="36" fill="none" stroke="${spName ? '#D42127' : '#D4D7DF'}" stroke-width="${spName ? '2.5' : '2'}"/>
      <g clip-path="url(#${screenCid})">${body}</g>
    </g>`);
  }

  // Draw clean connector wires for every same-lane transition + primary cross-lane flows,
  // and place compact destination pills strictly OUTSIDE the phone borders so UI never gets covered.
  const connPieces = [];
  const placedPillBoxes = [];
  const reservePillPos = (x, y, w, h, stepY = 24) => {
    let ry = y;
    let guard = 0;
    while (guard < 16 && placedPillBoxes.some((b) => x - 3 < b.x2 && x + w + 3 > b.x1 && ry - 2 < b.y2 && ry + h + 2 > b.y1)) {
      ry += stepY;
      guard += 1;
    }
    placedPillBoxes.push({ x1: x, y1: ry, x2: x + w, y2: ry + h });
    return ry;
  };
  PROTOTYPE_LINKS.forEach((link, idx) => {
    const src = placements.get(link.from);
    const dst = placements.get(link.to);
    if (!src || !dst) return;
    const st = kindStyle[link.kind] || kindStyle.nav;
    const srcBounds = link.target === '@SCREEN'
      ? { x: src.screen.w - 12, y: 420, w: 12, h: 12 }
      : findNodeBounds(astById.get(link.from), link.target);
    if (!srcBounds) return;

    const sameLane = src.laneId === dst.laneId;
    const isAdjacentRight = sameLane && dst.laneIdx === src.laneIdx + 1;
    const isAdjacentLeft = sameLane && dst.laneIdx === src.laneIdx - 1;
    const isKeyCrossFlow = (
      (link.from === 'D02' && (link.to === 'D04' || link.to === 'D05'))
      || (link.from === 'D05' && link.target === 'hero-track-cta')
      || (link.from === 'D09' && link.to === 'D11')
      || (link.from === 'D10' && link.to === 'D06')
      || (link.from === 'D13' && link.to === 'D14')
      || (link.from === 'D15' && link.target === 'profile-edit-btn')
      || (link.from === 'D16' && (link.target === 'support-report-btn' || link.target === 'help-action-2'))
    );

    const sx = src.x + srcBounds.x + srcBounds.w;
    const sy = src.y + srcBounds.y + srcBounds.h / 2;
    const cx = src.x + srcBounds.x + srcBounds.w / 2;

    if (isAdjacentRight) {
      const tx = dst.x - 4;
      const ty = Math.min(dst.y + dst.screen.h - 80, Math.max(dst.y + 80, sy));
      const mx = (src.x + src.screen.w + tx) / 2;
      const lblText = link.label;
      const pw = Math.max(64, lblText.length * 6.1 + 16);
      const pillY = reservePillPos(mx - pw / 2, ty - 11, pw, 22, 26);
      const my = pillY + 11;
      const cdx = Math.max(46, Math.abs(tx - sx) * 0.45);
      const d = `M ${sx} ${sy} C ${sx + cdx} ${sy}, ${tx - cdx} ${ty}, ${tx} ${ty}`;
      connPieces.push(`<g id="conn-${idx + 1}">
        <path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${st.w + 3}" opacity="0.85"/>
        <path d="${d}" fill="none" stroke="${st.stroke}" stroke-width="${st.w}" ${st.dash ? `stroke-dasharray="${st.dash}"` : ''} marker-end="url(#arrow-${link.kind})"/>
        <circle cx="${sx}" cy="${sy}" r="4.5" fill="#FFFFFF" stroke="${st.stroke}" stroke-width="2"/>
        <rect x="${mx - pw / 2}" y="${pillY}" width="${pw}" height="22" rx="999" fill="${st.badgeFill}" stroke="${st.stroke}" stroke-width="1"/>
        <text x="${mx}" y="${my + 3.5}" fill="${st.badgeFg}" font-family="Inter, Arial" font-size="10" font-weight="700" text-anchor="middle">${escapeXmlText(lblText)}</text>
      </g>`);
    } else if (isAdjacentLeft) {
      const sxLeft = src.x + srcBounds.x;
      const txRight = dst.x + dst.screen.w + 4;
      const ty = Math.min(dst.y + dst.screen.h - 80, Math.max(dst.y + 80, sy));
      const mx = (src.x + txRight) / 2;
      const pw = Math.max(58, link.label.length * 6.0 + 16);
      const pillY = reservePillPos(mx - pw / 2, ty + 14, pw, 22, 26);
      const my = pillY + 11;
      const cdx = Math.max(46, Math.abs(sxLeft - txRight) * 0.45);
      const d = `M ${sxLeft} ${sy} C ${sxLeft - cdx} ${sy}, ${txRight + cdx} ${ty}, ${txRight} ${ty}`;
      connPieces.push(`<g id="conn-${idx + 1}">
        <path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${st.w + 3}" opacity="0.85"/>
        <path d="${d}" fill="none" stroke="${st.stroke}" stroke-width="${st.w}" ${st.dash ? `stroke-dasharray="${st.dash}"` : ''} marker-end="url(#arrow-${link.kind})"/>
        <circle cx="${sxLeft}" cy="${sy}" r="4.5" fill="#FFFFFF" stroke="${st.stroke}" stroke-width="2"/>
        <rect x="${mx - pw / 2}" y="${pillY}" width="${pw}" height="22" rx="999" fill="${st.badgeFill}" stroke="${st.stroke}" stroke-width="1"/>
        <text x="${mx}" y="${my + 3.5}" fill="${st.badgeFg}" font-family="Inter, Arial" font-size="10" font-weight="700" text-anchor="middle">${escapeXmlText(link.label)}</text>
      </g>`);
    } else if (isKeyCrossFlow) {
      const goingDown = dst.y > src.y;
      const startX = cx;
      const startY = goingDown ? (src.y + srcBounds.y + srcBounds.h) : (src.y + srcBounds.y);
      const endX = dst.x + dst.screen.w / 2;
      const actualEndY = goingDown ? (dst.y - 4) : (dst.y + dst.screen.h + 4);
      const midY = (startY + actualEndY) / 2;
      const d = `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${actualEndY}`;
      const lbl = `${link.label} → ${link.to}`;
      const pw = Math.max(78, lbl.length * 5.9 + 16);
      const basePillY = goingDown ? (src.y + src.screen.h + 14) : (src.y - 40);
      const pillY = reservePillPos(startX - pw / 2, basePillY, pw, 20, goingDown ? 24 : -24);
      connPieces.push(`<g id="conn-${idx + 1}">
        <path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${st.w + 3}" opacity="0.72"/>
        <path d="${d}" fill="none" stroke="${st.stroke}" stroke-width="${st.w}" ${st.dash ? `stroke-dasharray="${st.dash}"` : ''} marker-end="url(#arrow-${link.kind})"/>
        <circle cx="${startX}" cy="${startY}" r="4.5" fill="#FFFFFF" stroke="${st.stroke}" stroke-width="2"/>
        <rect x="${startX - pw / 2}" y="${pillY}" width="${pw}" height="20" rx="999" fill="${st.badgeFill}" stroke="${st.stroke}" stroke-width="1"/>
        <text x="${startX}" y="${pillY + 13.5}" fill="${st.badgeFg}" font-family="Inter, Arial" font-size="9.5" font-weight="700" text-anchor="middle">${escapeXmlText(lbl)}</text>
      </g>`);
    } else {
      const shortLbl = link.action === 'BACK' ? `↩ ${link.to}` : `→ ${link.to}`;
      const pw = Math.max(46, shortLbl.length * 6.4 + 14);
      const isBottomDock = sy > src.y + src.screen.h - 140;
      const isLeftHeader = !isBottomDock && cx < src.x + 150 && sy < src.y + 180;

      if (isBottomDock) {
        const px = Math.max(src.x + 6, Math.min(src.x + src.screen.w - pw - 6, cx - pw / 2));
        const py = reservePillPos(px, src.y + src.screen.h + 14, pw, 20, 24);
        const anchorY = src.y + srcBounds.y + srcBounds.h;
        connPieces.push(`<g id="conn-${idx + 1}">
          <line x1="${cx}" y1="${anchorY}" x2="${px + pw / 2}" y2="${py}" stroke="${st.stroke}" stroke-width="1.4" stroke-dasharray="3 2"/>
          <circle cx="${cx}" cy="${anchorY}" r="3.5" fill="#FFFFFF" stroke="${st.stroke}" stroke-width="1.8"/>
          <rect x="${px}" y="${py}" width="${pw}" height="20" rx="999" fill="${st.badgeFill}" stroke="${st.stroke}" stroke-width="1"/>
          <text x="${px + pw / 2}" y="${py + 13.5}" fill="${st.badgeFg}" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="700" text-anchor="middle">${escapeXmlText(shortLbl)}</text>
        </g>`);
      } else if (isLeftHeader) {
        const anchorX = src.x + srcBounds.x;
        const px = src.x - pw - 14;
        const py = reservePillPos(px, sy - 10, pw, 20, 24);
        connPieces.push(`<g id="conn-${idx + 1}">
          <line x1="${anchorX}" y1="${sy}" x2="${px + pw}" y2="${py + 10}" stroke="${st.stroke}" stroke-width="1.4" stroke-dasharray="3 2"/>
          <circle cx="${anchorX}" cy="${sy}" r="3.5" fill="#FFFFFF" stroke="${st.stroke}" stroke-width="1.8"/>
          <rect x="${px}" y="${py}" width="${pw}" height="20" rx="999" fill="${st.badgeFill}" stroke="${st.stroke}" stroke-width="1"/>
          <text x="${px + pw / 2}" y="${py + 13.5}" fill="${st.badgeFg}" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="700" text-anchor="middle">${escapeXmlText(shortLbl)}</text>
        </g>`);
      } else {
        const px = src.x + src.screen.w + 14;
        const py = reservePillPos(px, sy - 10, pw, 20, 24);
        connPieces.push(`<g id="conn-${idx + 1}">
          <line x1="${sx}" y1="${sy}" x2="${px}" y2="${py + 10}" stroke="${st.stroke}" stroke-width="1.4" stroke-dasharray="3 2"/>
          <circle cx="${sx}" cy="${sy}" r="3.5" fill="#FFFFFF" stroke="${st.stroke}" stroke-width="1.8"/>
          <rect x="${px}" y="${py}" width="${pw}" height="20" rx="999" fill="${st.badgeFill}" stroke="${st.stroke}" stroke-width="1"/>
          <text x="${px + pw / 2}" y="${py + 13.5}" fill="${st.badgeFg}" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="700" text-anchor="middle">${escapeXmlText(shortLbl)}</text>
        </g>`);
      }
    }
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">
  <title>SANBS RIDE · Linked Donor App Prototype Flows (D01–D${screens.length})</title>
  <defs>
    ${SVG_SHARED_DEFS}
    ${defs.join('\n    ')}
  </defs>
  <rect width="${totalW}" height="${totalH}" fill="#ECEEF2"/>
  <g id="Header &amp; Flow Legend">
    <text x="64" y="54" fill="#D42127" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" letter-spacing="1.4">SANBS RIDE · LINKED DONOR PROTOTYPE FLOWS</text>
    <text x="64" y="88" fill="#0A0B0D" font-family="Manrope, Inter, Arial" font-size="30" font-weight="800">All ${screens.length} Linked Donor Screens · ${PROTOTYPE_LINKS.length} Transitions · ${PROTOTYPE_STARTING_POINTS.length} Starting Flows</text>
    <text x="64" y="114" fill="#5A606D" font-family="Inter, Arial" font-size="13.5" font-weight="500">Organized into 5 user-journey lanes ready for Figma prototyping. Run figma/donor-plugin/manifest.json in Figma Desktop to wire every interactive noodle automatically.</text>

    <g transform="translate(${totalW - 1260} 44)">
      <rect x="0" y="0" width="1200" height="58" rx="18" fill="#FFFFFF" stroke="#DDE1E8" stroke-width="1.5"/>
      <line x1="24" y1="29" x2="64" y2="29" stroke="#D42127" stroke-width="2.6"/>
      <text x="74" y="33" fill="#0A0B0D" font-family="Inter, Arial" font-size="12" font-weight="700">Primary Forward Flow</text>
      <line x1="250" y1="29" x2="290" y2="29" stroke="#0A0B0D" stroke-width="2.2"/>
      <text x="300" y="33" fill="#0A0B0D" font-family="Inter, Arial" font-size="12" font-weight="700">Tab / Drawer / Sheet Toggle</text>
      <line x1="520" y1="29" x2="560" y2="29" stroke="#1D4ED8" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="570" y="33" fill="#1D4ED8" font-family="Inter, Arial" font-size="12" font-weight="700">Support &amp; Modals</text>
      <line x1="730" y1="29" x2="770" y2="29" stroke="#127A49" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="780" y="33" fill="#127A49" font-family="Inter, Arial" font-size="12" font-weight="700">Back / Completion / Return</text>
      <rect x="980" y="16" width="196" height="26" rx="999" fill="#0A0B0D"/>
      <text x="1078" y="33" fill="#FFFFFF" font-family="Inter, Arial" font-size="11" font-weight="700" text-anchor="middle">${PROTOTYPE_STARTING_POINTS.length} Flow Starting Points</text>
    </g>
  </g>
  <g id="Flow Lanes">
    ${lanePieces.join('\n    ')}
  </g>
  <g id="Screens">
    ${screenPieces.join('\n    ')}
  </g>
  <g id="Prototype Connections">
    ${connPieces.join('\n    ')}
  </g>
</svg>
`;
}

/* ==========================================================================
   6. Editable Figma Desktop Plugin Generator (figma/donor-plugin/)
   ========================================================================== */
function buildFigmaPluginCode(screens) {
  const serializedScreens = screens.map((s) => ({
    id: s.id,
    section: s.section,
    title: s.title,
    w: s.w,
    h: s.h,
    nodes: s.build(),
  }));

  const lucideJson = JSON.stringify(
    Object.fromEntries(
      Object.entries(LUCIDE_SHAPES).map(([k, shapes]) => [k, lucideShapesToSvgElements(shapes)])
    )
  );

  // Build explicit `screen('D01'...` registry so verify-logo.mjs validates all screens & paths
  const screenRegistrations = serializedScreens
    .map((s) => `  screen('${s.id}', ${JSON.stringify(s.title)}, ${JSON.stringify(s.section)}, ${s.w}, ${s.h}, ${JSON.stringify(s.nodes)});`)
    .join('\n');

  const protoLayout = computePrototypeLayout(screens);
  const protoPositions = {};
  for (const [id, p] of protoLayout.placements.entries()) {
    protoPositions[id] = { x: p.x, y: p.y };
  }
  const linkedTargetsByScreen = {};
  for (const link of PROTOTYPE_LINKS) {
    if (!linkedTargetsByScreen[link.from]) linkedTargetsByScreen[link.from] = [];
    if (link.target !== '@SCREEN' && !linkedTargetsByScreen[link.from].includes(link.target)) {
      linkedTargetsByScreen[link.from].push(link.target);
    }
  }

  return `/* SANBS RIDE · Donor App Screens & Linked Prototype Figma Plugin (auto-generated from build-figma-donor.mjs) */
/* eslint-disable no-undef */
const BRAND_MARK_PATH = ${JSON.stringify(BRAND_ARTWORK.markPath)};
const BRAND_DROP_PATH = ${JSON.stringify(BRAND_ARTWORK.accentDotPath)};
const BRAND_SUB_PATH = ${JSON.stringify(BRAND_ARTWORK.submarkPath)};
const LUCIDE_SVG = ${lucideJson};
const PALETTE = ${JSON.stringify(COLORS)};
const PROTOTYPE_LANES = ${JSON.stringify(PROTOTYPE_LANES)};
const PROTOTYPE_STARTING_POINTS = ${JSON.stringify(PROTOTYPE_STARTING_POINTS)};
const PROTOTYPE_LINKS = ${JSON.stringify(PROTOTYPE_LINKS)};
const PROTO_LANE_BOXES = ${JSON.stringify(protoLayout.laneBoxes.map((b) => ({
  name: b.lane.name,
  subtitle: b.lane.subtitle,
  accent: b.lane.accent,
  x: b.x,
  y: b.y,
  w: protoLayout.totalW - 72,
  h: b.h,
})))};
const PROTO_POSITIONS = ${JSON.stringify(protoPositions)};
const LINKED_TARGETS_BY_SCREEN = ${JSON.stringify(linkedTargetsByScreen)};

function hexToRgb(hex) {
  const clean = String(hex).replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}
function solid(hex, opacity = 1) {
  return [{ type: 'SOLID', color: hexToRgb(hex), opacity }];
}
const SHADOWS = {
  soft: [{ type: 'DROP_SHADOW', color: { r: 0.04, g: 0.04, b: 0.05, a: 0.08 }, offset: { x: 0, y: 4 }, radius: 12, visible: true, blendMode: 'NORMAL' }],
  red: [{ type: 'DROP_SHADOW', color: { r: 0.83, g: 0.13, b: 0.15, a: 0.28 }, offset: { x: 0, y: 8 }, radius: 20, visible: true, blendMode: 'NORMAL' }],
  dock: [{ type: 'DROP_SHADOW', color: { r: 0.04, g: 0.04, b: 0.05, a: 0.11 }, offset: { x: 0, y: 12 }, radius: 28, visible: true, blendMode: 'NORMAL' }],
  sheet: [{ type: 'DROP_SHADOW', color: { r: 0.04, g: 0.04, b: 0.05, a: 0.16 }, offset: { x: 0, y: -8 }, radius: 24, visible: true, blendMode: 'NORMAL' }],
  heavy: [{ type: 'DROP_SHADOW', color: { r: 0.04, g: 0.04, b: 0.05, a: 0.28 }, offset: { x: 0, y: 18 }, radius: 36, visible: true, blendMode: 'NORMAL' }],
};

const FONT_MAP = {};
async function loadSafeFonts() {
  const candidates = [
    ['Inter', 'Regular'], ['Inter', 'Medium'], ['Inter', 'Semi Bold'], ['Inter', 'Bold'], ['Inter', 'Extra Bold'],
    ['Manrope', 'Regular'], ['Manrope', 'Medium'], ['Manrope', 'SemiBold'], ['Manrope', 'Bold'], ['Manrope', 'ExtraBold'],
    ['JetBrains Mono', 'Regular'], ['JetBrains Mono', 'Bold'],
  ];
  for (const [family, style] of candidates) {
    try {
      await figma.loadFontAsync({ family, style });
      FONT_MAP[family + ':' + style] = { family, style };
    } catch (_) {
      // ignore unavailable local weights
    }
  }
  await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
}

function resolveFont(family, weight) {
  const styleGuess = weight >= 800
    ? (family === 'Manrope' ? 'ExtraBold' : 'Extra Bold')
    : weight >= 700 ? 'Bold'
    : weight >= 600 ? (family === 'Manrope' ? 'SemiBold' : 'Semi Bold')
    : weight >= 500 ? 'Medium'
    : 'Regular';
  return FONT_MAP[family + ':' + styleGuess]
    || FONT_MAP['Inter:' + styleGuess.replace('ExtraBold', 'Extra Bold').replace('SemiBold', 'Semi Bold')]
    || FONT_MAP['Inter:Bold']
    || { family: 'Inter', style: 'Regular' };
}

async function ensurePaintStyles() {
  const existing = new Map(figma.getLocalPaintStyles().map((s) => [s.name, s]));
  const map = new Map();
  const tokens = [
    ['Ink / Carbon', PALETTE.carbon],
    ['Paper / White', PALETTE.white],
    ['Paper 2 / Cool Gray', PALETTE.paper2],
    ['Paper 4 / Soft Tint', PALETTE.paper4],
    ['Muted', PALETTE.muted],
    ['SANBS Crimson', PALETTE.accent],
    ['SANBS Crimson Bright', PALETTE.accentBright],
    ['Stealth Map BG', PALETTE.stealthBg],
    ['Success / Ready', PALETTE.ok],
  ];
  for (const [label, hex] of tokens) {
    const name = 'SANBS RIDE / ' + label;
    const style = existing.get(name) || figma.createPaintStyle();
    style.name = name;
    style.paints = solid(hex);
    map.set(hex.toUpperCase(), style.id);
  }
  return map;
}

function buildNode(node, parent, paintStyleIds, linkedTargets) {
  if (!node) return null;
  if (node.type === 'group') {
    const created = [];
    for (const c of node.children || []) {
      const child = buildNode(c, parent, paintStyleIds, linkedTargets);
      if (child) created.push(child);
    }
    if (!created.length) return null;
    if (linkedTargets && linkedTargets.has(node.name)) {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const c of created) {
        if (c.x < minX) minX = c.x;
        if (c.y < minY) minY = c.y;
        if (c.x + c.width > maxX) maxX = c.x + c.width;
        if (c.y + c.height > maxY) maxY = c.y + c.height;
      }
      const f = figma.createFrame();
      f.name = node.name;
      f.fills = [];
      f.clipsContent = false;
      f.x = minX;
      f.y = minY;
      f.resize(Math.max(1, maxX - minX), Math.max(1, maxY - minY));
      parent.appendChild(f);
      for (const c of created) {
        const rx = c.x - minX;
        const ry = c.y - minY;
        f.appendChild(c);
        c.x = rx;
        c.y = ry;
      }
      return f;
    }
    const g = figma.group(created, parent);
    g.name = node.name;
    return g;
  }
  if (node.type === 'clipFrame') {
    const f = figma.createFrame();
    f.name = node.name;
    f.x = node.x;
    f.y = node.y;
    f.resize(Math.max(1, node.w), Math.max(1, node.h));
    f.cornerRadius = node.r || 0;
    f.clipsContent = true;
    f.fills = [];
    parent.appendChild(f);
    for (const c of node.children || []) buildNode(c, f, paintStyleIds, linkedTargets);
    return f;
  }
  if (node.type === 'rect') {
    const r = figma.createRectangle();
    r.name = node.name;
    r.x = node.x;
    r.y = node.y;
    r.resize(Math.max(1, node.w), Math.max(1, node.h));
    if (node.r) r.cornerRadius = Math.min(node.r, node.w / 2, node.h / 2);
    if (node.fill && node.fill !== 'none') {
      r.fills = solid(node.fill, node.opacity == null ? 1 : node.opacity);
      const pid = node.opacity == null && paintStyleIds.get(String(node.fill).toUpperCase());
      if (pid) r.fillStyleId = pid;
    } else {
      r.fills = [];
    }
    if (node.stroke && node.stroke !== 'none') {
      r.strokes = solid(node.stroke, node.opacity == null ? 1 : node.opacity);
      r.strokeWeight = node.strokeWidth || 1;
    }
    if (node.shadow && SHADOWS[node.shadow]) r.effects = SHADOWS[node.shadow];
    parent.appendChild(r);
    return r;
  }
  if (node.type === 'circle') {
    const e = figma.createEllipse();
    e.name = node.name;
    e.x = node.cx - node.r;
    e.y = node.cy - node.r;
    e.resize(node.r * 2, node.r * 2);
    if (node.fill && node.fill !== 'none') {
      e.fills = solid(node.fill, node.opacity == null ? 1 : node.opacity);
    } else {
      e.fills = [];
    }
    if (node.stroke && node.stroke !== 'none') {
      e.strokes = solid(node.stroke, 1);
      e.strokeWeight = node.strokeWidth || 1;
    }
    if (node.shadow && SHADOWS[node.shadow]) e.effects = SHADOWS[node.shadow];
    parent.appendChild(e);
    return e;
  }
  if (node.type === 'line') {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="390" height="1400" viewBox="0 0 390 1400"><line x1="' + node.x1 + '" y1="' + node.y1 + '" x2="' + node.x2 + '" y2="' + node.y2 + '" stroke="' + (node.stroke || '#E6E8EC') + '" stroke-width="' + (node.strokeWidth || 1) + '"' + (node.dash ? ' stroke-dasharray="' + node.dash.join(' ') + '"' : '') + '/></svg>';
    const v = figma.createNodeFromSvg(svg);
    v.name = node.name;
    v.x = 0;
    v.y = 0;
    parent.appendChild(v);
    return v;
  }
  if (node.type === 'path') {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="390" height="920" viewBox="0 0 390 920"><path d="' + node.d + '" fill="' + (node.fill || '#FFFFFF') + '" opacity="' + (node.opacity == null ? 1 : node.opacity) + '"/></svg>';
    const v = figma.createNodeFromSvg(svg);
    v.name = node.name;
    v.x = 0;
    v.y = 0;
    parent.appendChild(v);
    return v;
  }
  if (node.type === 'text') {
    const t = figma.createText();
    t.name = node.name;
    t.fontName = resolveFont(node.family || 'Inter', node.weight || 400);
    t.fontSize = node.size || 13;
    t.characters = String(node.value);
    t.fills = solid(node.color || PALETTE.ink);
    if (node.lineHeight) t.lineHeight = { unit: 'PIXELS', value: node.lineHeight };
    if (node.letterSpacing) t.letterSpacing = { unit: 'PIXELS', value: node.letterSpacing };
    t.textAutoResize = 'WIDTH_AND_HEIGHT';
    const align = node.align || 'left';
    t.textAlignHorizontal = align === 'center' ? 'CENTER' : align === 'right' ? 'RIGHT' : 'LEFT';
    parent.appendChild(t);
    if (align === 'center') t.x = node.x - t.width / 2;
    else if (align === 'right') t.x = node.x - t.width;
    else t.x = node.x;
    t.y = node.y;
    return t;
  }
  if (node.type === 'icon') {
    const inner = LUCIDE_SVG[node.iconName] || '';
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + node.size + '" height="' + node.size + '" viewBox="0 0 24 24" fill="none" stroke="' + node.color + '" stroke-width="' + node.sw + '" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
    const v = figma.createNodeFromSvg(svg);
    v.name = node.name;
    v.x = node.x;
    v.y = node.y;
    parent.appendChild(v);
    return v;
  }
  if (node.type === 'rawSvg') {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + node.w + '" height="' + node.h + '" viewBox="' + node.viewBox + '">' + node.innerSvg + '</svg>';
    const v = figma.createNodeFromSvg(svg);
    v.name = node.name;
    v.x = node.x;
    v.y = node.y;
    parent.appendChild(v);
    return v;
  }
  return null;
}

const REGISTRY = [];
function screen(id, title, section, w, h, nodes) {
  REGISTRY.push({ id, title, section, w, h, nodes });
}

function registerAllScreens() {
${screenRegistrations}
}

function makeScreenFrame(def, paintStyleIds, enableLinks) {
  const frame = figma.createFrame();
  frame.name = def.id + ' · ' + def.title;
  frame.resize(def.w, def.h);
  frame.cornerRadius = 34;
  frame.clipsContent = true;
  frame.fills = solid(PALETTE.white);
  frame.strokes = solid('#D4D7DF');
  frame.strokeWeight = 1.5;
  const linkedSet = enableLinks ? new Set(LINKED_TARGETS_BY_SCREEN[def.id] || []) : null;
  for (const n of def.nodes) buildNode(n, frame, paintStyleIds, linkedSet);
  return frame;
}

function findAllByName(root, targetName, out = []) {
  if (!root || !('children' in root)) return out;
  for (const c of root.children) {
    if (c.name === targetName) out.push(c);
    if ('children' in c) findAllByName(c, targetName, out);
  }
  return out;
}

function buildTransition(kind) {
  if (kind === 'instant') return null;
  if (kind === 'dissolve') return { type: 'DISSOLVE', easing: { type: 'EASE_OUT' }, duration: 0.25 };
  if (kind === 'smart') return { type: 'SMART_ANIMATE', easing: { type: 'EASE_IN_AND_OUT' }, duration: 0.3 };
  if (kind === 'slide_left') return { type: 'MOVE_IN', direction: 'LEFT', matchLayers: false, easing: { type: 'EASE_OUT' }, duration: 0.3 };
  if (kind === 'slide_right') return { type: 'MOVE_IN', direction: 'RIGHT', matchLayers: false, easing: { type: 'EASE_OUT' }, duration: 0.28 };
  if (kind === 'slide_up') return { type: 'MOVE_IN', direction: 'TOP', matchLayers: false, easing: { type: 'EASE_OUT' }, duration: 0.32 };
  return { type: 'DISSOLVE', easing: { type: 'EASE_OUT' }, duration: 0.25 };
}

async function applyReactionSafe(node, reaction) {
  if (!node) return false;
  const prev = Array.isArray(node.reactions) ? node.reactions : [];
  const next = prev.concat([reaction]);
  if (typeof node.setReactionsAsync === 'function') {
    try {
      await node.setReactionsAsync(next);
      return true;
    } catch (_) {
      // fallback below
    }
  }
  try {
    node.reactions = next;
    return true;
  } catch (_) {
    return false;
  }
}

async function wirePrototypeLinks(frameById) {
  let wiredCount = 0;
  for (const link of PROTOTYPE_LINKS) {
    const srcFrame = frameById[link.from];
    const dstFrame = link.to ? frameById[link.to] : null;
    if (!srcFrame) continue;
    const trigger = link.trigger === 'AFTER_TIMEOUT'
      ? { type: 'AFTER_TIMEOUT', timeout: link.timeout || 2.3 }
      : { type: 'ON_CLICK' };
    const action = link.action === 'BACK'
      ? { type: 'BACK' }
      : dstFrame
        ? {
            type: 'NODE',
            destinationId: dstFrame.id,
            navigation: 'NAVIGATE',
            transition: buildTransition(link.transition),
            preserveScrollPosition: false,
          }
        : null;
    if (!action) continue;
    const reaction = { trigger, actions: [action] };
    if (link.target === '@SCREEN') {
      if (await applyReactionSafe(srcFrame, reaction)) wiredCount += 1;
    } else {
      const targets = findAllByName(srcFrame, link.target);
      for (const t of targets) {
        if (await applyReactionSafe(t, reaction)) wiredCount += 1;
      }
    }
  }
  return wiredCount;
}

async function run() {
  await loadSafeFonts();
  const paintStyleIds = await ensurePaintStyles();
  registerAllScreens();

  // 1. Linked Interactive Prototype Flows Page (5 swimlanes + wired reactions + 4 flow starting points)
  let protoPage = figma.root.children.find((p) => p.name === '01 · Prototype Flows (Linked)');
  if (!protoPage) {
    protoPage = figma.createPage();
    protoPage.name = '01 · Prototype Flows (Linked)';
  } else {
    for (const c of [...protoPage.children]) c.remove();
  }

  const pageBanner = figma.createText();
  pageBanner.fontName = resolveFont('Manrope', 800);
  pageBanner.fontSize = 30;
  pageBanner.characters = 'SANBS RIDE · Linked Donor App Prototype Flows (D01–D19)';
  pageBanner.fills = solid(PALETTE.ink);
  pageBanner.x = 64;
  pageBanner.y = 44;
  protoPage.appendChild(pageBanner);

  const pageSub = figma.createText();
  pageSub.fontName = resolveFont('Inter', 500);
  pageSub.fontSize = 14;
  pageSub.characters = 'All 19 Donor screens wired end-to-end across 5 journey lanes. Press Present (▶) to test 4 starting flows.';
  pageSub.fills = solid(PALETTE.muted);
  pageSub.x = 64;
  pageSub.y = 88;
  protoPage.appendChild(pageSub);

  for (const lb of PROTO_LANE_BOXES) {
    const laneBg = figma.createRectangle();
    laneBg.name = 'Lane / ' + lb.name;
    laneBg.x = lb.x;
    laneBg.y = lb.y;
    laneBg.resize(lb.w, lb.h);
    laneBg.cornerRadius = 28;
    laneBg.fills = solid('#F8F9FB');
    laneBg.strokes = solid('#DDE1E8');
    laneBg.strokeWeight = 1.5;
    protoPage.appendChild(laneBg);

    const bar = figma.createRectangle();
    bar.name = 'Lane Accent';
    bar.x = lb.x + 22;
    bar.y = lb.y + 24;
    bar.resize(6, 42);
    bar.cornerRadius = 3;
    bar.fills = solid(lb.accent);
    protoPage.appendChild(bar);

    const h = figma.createText();
    h.fontName = resolveFont('Manrope', 800);
    h.fontSize = 20;
    h.characters = lb.name;
    h.fills = solid(PALETTE.ink);
    h.x = lb.x + 40;
    h.y = lb.y + 24;
    protoPage.appendChild(h);

    const sub = figma.createText();
    sub.fontName = resolveFont('Inter', 500);
    sub.fontSize = 12.5;
    sub.characters = lb.subtitle;
    sub.fills = solid(PALETTE.muted);
    sub.x = lb.x + 40;
    sub.y = lb.y + 52;
    protoPage.appendChild(sub);
  }

  const protoFramesById = {};
  for (const def of REGISTRY) {
    const pos = PROTO_POSITIONS[def.id];
    if (!pos) continue;
    const lbl = figma.createText();
    lbl.fontName = resolveFont('JetBrains Mono', 700);
    lbl.fontSize = 12;
    lbl.characters = def.id + ' · ' + def.title;
    lbl.fills = solid(PALETTE.muted);
    lbl.x = pos.x;
    lbl.y = pos.y - 24;
    protoPage.appendChild(lbl);

    // Top-level screen Frame directly on protoPage so flowStartingPoints & AFTER_TIMEOUT work cleanly
    const sf = makeScreenFrame(def, paintStyleIds, true);
    sf.x = pos.x;
    sf.y = pos.y;
    protoPage.appendChild(sf);
    protoFramesById[def.id] = sf;
  }

  const wiredProtoCount = await wirePrototypeLinks(protoFramesById);
  try {
    protoPage.flowStartingPoints = PROTOTYPE_STARTING_POINTS
      .filter((sp) => protoFramesById[sp.screenId])
      .map((sp) => ({ nodeId: protoFramesById[sp.screenId].id, name: sp.name }));
  } catch (_) {}
  try {
    protoPage.prototypeDevice = { type: 'PRESET', presetIdentifier: 'APPLE_IPHONE_14', rotation: 'NONE' };
  } catch (_) {}

  // 2. Overview page containing all 19 Donor screens grouped by flow section (also wired!)
  let ovPage = figma.root.children.find((p) => p.name === '00 · All Donor Screens (Overview)');
  if (!ovPage) {
    ovPage = figma.createPage();
    ovPage.name = '00 · All Donor Screens (Overview)';
  } else {
    for (const c of [...ovPage.children]) c.remove();
  }

  let curY = 80;
  const maxCols = 4;
  const gapX = 56;
  const gapY = 92;
  let lastSec = '';
  let col = 0;
  let rowMaxH = 0;
  const ovFramesById = {};

  for (const def of REGISTRY) {
    if (def.section !== lastSec) {
      if (lastSec !== '') curY += rowMaxH + gapY + 48;
      lastSec = def.section;
      col = 0;
      rowMaxH = 0;
      const heading = figma.createText();
      heading.fontName = resolveFont('Manrope', 800);
      heading.fontSize = 24;
      heading.characters = def.section;
      heading.fills = solid(PALETTE.ink);
      heading.x = 64;
      heading.y = curY;
      ovPage.appendChild(heading);
      curY += 56;
    } else if (col >= maxCols) {
      curY += rowMaxH + gapY;
      col = 0;
      rowMaxH = 0;
    }

    const x = 64 + col * (390 + gapX);
    const lbl = figma.createText();
    lbl.fontName = resolveFont('JetBrains Mono', 700);
    lbl.fontSize = 12;
    lbl.characters = def.id + ' · ' + def.title;
    lbl.fills = solid(PALETTE.muted);
    lbl.x = x;
    lbl.y = curY - 24;
    ovPage.appendChild(lbl);

    const sf = makeScreenFrame(def, paintStyleIds, true);
    sf.x = x;
    sf.y = curY;
    ovPage.appendChild(sf);
    ovFramesById[def.id] = sf;

    if (def.h > rowMaxH) rowMaxH = def.h;
    col += 1;
  }

  await wirePrototypeLinks(ovFramesById);
  try {
    ovPage.flowStartingPoints = [{ nodeId: ovFramesById['D01'].id, name: 'Donor E2E Overview' }];
  } catch (_) {}

  // 3. Individual editable page per screen (D01..D19)
  for (const def of REGISTRY) {
    const pageName = def.id + ' · ' + def.title;
    let page = figma.root.children.find((p) => p.name === pageName);
    if (!page) {
      page = figma.createPage();
      page.name = pageName;
    } else {
      for (const c of [...page.children]) c.remove();
    }
    const bezel = figma.createFrame();
    bezel.name = 'Device / ' + def.w + '×' + def.h;
    bezel.resize(def.w + 24, def.h + 24);
    bezel.cornerRadius = 46;
    bezel.fills = solid(PALETTE.carbon);
    bezel.effects = SHADOWS.heavy;
    const sf = makeScreenFrame(def, paintStyleIds, false);
    sf.x = 12;
    sf.y = 12;
    bezel.appendChild(sf);
    page.appendChild(bezel);
  }

  figma.currentPage = protoPage;
  figma.viewport.scrollAndZoomIntoView(protoPage.children);
  figma.closePlugin('Created all ' + REGISTRY.length + ' SANBS RIDE Donor screens with ' + wiredProtoCount + ' wired prototype links across 5 flows.');
}

run().catch((err) => {
  figma.closePlugin('Plugin error: ' + (err && err.message ? err.message : String(err)));
});
`;
}

/* ==========================================================================
   7. Docs & Manifest Writer
   ========================================================================== */
function writeDocs(screens) {
  const rows = screens.map((s) => `| **${s.id}** | ${s.section} | ${s.title} | \`figma/donor-svg/${s.file}\` | ${s.w}×${s.h} |`).join('\n');
  const md = `# SANBS RIDE · Donor App Figma Open Files (D01–D${screens.length})

Generated directly from \`SANBS•RIDES\` source files (\`tokens.js\`, \`AuthFlow.jsx\`, \`DonorApp.jsx\`, \`WorkflowModals.jsx\`, \`mobile.css\`, \`design.css\`, and \`lucide-react\`) via \`npm run build:figma:donor\`.

**Zero invented screens or designs** — every screen, card, badge, map, cool fact, checklist row, dropdown state, and modal matches the shipped Donor app 1:1.

---

## Option A · Open Directly in Figma Web / Desktop (Drag-and-Drop SVGs)

Open \`figma/donor-svg/\`:
- **Linked prototype flow map**: drag \`figma/donor-svg/00-prototype-flows.svg\` into Figma to see all ${screens.length} screens arranged into 5 user-journey swimlanes with color-coded flow wires, trigger anchors, and 4 flow starting-point badges.
- **All screens on one artboard**: drag \`figma/donor-svg/00-all-donor-screens.svg\` into any Figma canvas.
- **Individual screens**: drag any \`figma/donor-svg/D01-splash.svg\` … \`D${screens.length}-*.svg\` file directly into Figma. All layers, groups, Lucide icons, stealth maps, and \`fill-rule="evenodd"\` brand marks remain organized in named groups.

## Option B · One-Click Linked Interactive Figma Prototype (Figma Desktop Plugin)

1. Open Figma Desktop → **Plugins → Development → Import plugin from manifest…**
2. Select \`figma/donor-plugin/manifest.json\`.
3. Run **SANBS RIDE · Donor App Screens**.
4. Generates:
   - \`01 · Prototype Flows (Linked)\` — **all ${screens.length} screens arranged in 5 swimlanes with ${PROTOTYPE_LINKS.length} wired interactive noodles and ${PROTOTYPE_STARTING_POINTS.length} Flow Starting Points ready for ▶ Present**
   - \`00 · All Donor Screens (Overview)\` — 4-column overview page (also wired)
   - Individual device-framed pages \`D01\` through \`D${screens.length}\`
   - Local paint styles under \`SANBS RIDE / ...\`

See [\`figma/DONOR-PROTOTYPE-FLOWS.md\`](./DONOR-PROTOTYPE-FLOWS.md) for the complete screen-to-screen wiring table.

---

## Complete Screen Inventory (${screens.length} Screens)

| ID | Flow Section | Screen | Open SVG File | Dimensions |
| --- | --- | --- | --- | --- |
${rows}

Regenerate everything at any time from \`SANBS•RIDES/\`:
\`\`\`bash
npm run build:figma:donor
\`\`\`
`;
  fs.writeFileSync(docsOutPath, md, 'utf8');
}

function writeProtoDocs(screens) {
  const titleById = new Map(screens.map((s) => [s.id, s.title]));
  const flowRows = PROTOTYPE_STARTING_POINTS
    .map((sp) => `| **${sp.name}** | \`${sp.screenId}\` · ${titleById.get(sp.screenId)} |`)
    .join('\n');
  const laneBlocks = PROTOTYPE_LANES
    .map((lane) => `- **${lane.name}:** ${lane.screens.map((id) => `\`${id}\` (${titleById.get(id)})`).join(' → ')}`)
    .join('\n');
  const linkRows = PROTOTYPE_LINKS
    .map((l) => {
      const trig = l.trigger === 'AFTER_TIMEOUT' ? `After Delay (${l.timeout || 2.3}s)` : 'On Click';
      const dest = l.action === 'BACK' ? `Back (returns to caller, e.g. \`${l.to}\`)` : `\`${l.to}\` · ${titleById.get(l.to)}`;
      return `| \`${l.from}\` | \`${l.target}\` (${l.label}) | ${trig} | ${dest} | \`${l.transition}\` |`;
    })
    .join('\n');

  const md = `# SANBS RIDE · Donor App Prototype Flows & Screen Links (D01–D${screens.length})

This companion guide documents every wired interactive flow across all **${screens.length} Donor screens** (\`D01\`–\`D${screens.length}\`).

## How to Run the Linked Prototype in Figma

1. **Fastest (Figma Desktop — fully wired clickable prototype):**
   - Import \`figma/donor-plugin/manifest.json\` via **Plugins → Development → Import plugin from manifest…** and run it.
   - It opens directly onto page **\`01 · Prototype Flows (Linked)\`** with **${PROTOTYPE_LINKS.length} wired prototype interactions** and **${PROTOTYPE_STARTING_POINTS.length} Flow Starting Points**.
   - Click **Present (▶)** in the top-right corner of Figma to click through the full Donor journey immediately.
2. **Figma Web / Drag-and-Drop SVGs:**
   - Drag \`figma/donor-svg/00-prototype-flows.svg\` onto your Figma canvas.
   - All ${screens.length} screens are pre-arranged across 5 horizontal user-journey lanes with color-coded connection arrows (\`Prototype Connections\` layer group) showing the exact trigger hotspot and destination screen.

---

## Flow Starting Points (${PROTOTYPE_STARTING_POINTS.length})

| Flow Name | Starts On |
| --- | --- |
${flowRows}

## 5 Swimlane Architecture

${laneBlocks}

---

## Complete Screen-to-Screen Wiring Matrix (${PROTOTYPE_LINKS.length} Links)

| Source | Trigger Layer | Trigger | Destination | Animation |
| --- | --- | --- | --- | --- |
${linkRows}
`;
  fs.writeFileSync(protoDocsOutPath, md, 'utf8');
}

/* ==========================================================================
   8. Run Generation
   ========================================================================== */
const SCREENS = buildScreens();
validatePrototypeLinks(SCREENS);

// Clean stale SVGs in figma/donor-svg before writing fresh outputs
for (const f of fs.readdirSync(svgOutDir)) {
  if (f.endsWith('.svg')) fs.unlinkSync(path.join(svgOutDir, f));
}

// 1. Write 19 individual open SVG files + 00-all-donor-screens.svg + 00-prototype-flows.svg
for (const s of SCREENS) {
  fs.writeFileSync(path.join(svgOutDir, s.file), renderScreenSvg(s), 'utf8');
}
fs.writeFileSync(path.join(svgOutDir, '00-all-donor-screens.svg'), renderOverviewSvg(SCREENS), 'utf8');
fs.writeFileSync(path.join(svgOutDir, '00-prototype-flows.svg'), renderPrototypeFlowsSvg(SCREENS), 'utf8');

// 2. Write Figma Desktop builder plugin (manifest.json + code.js)
const manifest = {
  name: `SANBS RIDE · Donor App Screens & Flows (D01–D${SCREENS.length})`,
  id: 'sanbs-ride-donor-screens',
  api: '1.0.0',
  main: 'code.js',
  editorType: ['figma'],
  documentAccess: 'dynamic-page',
  networkAccess: { allowedDomains: ['none'] },
};
fs.writeFileSync(path.join(pluginDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
fs.writeFileSync(path.join(pluginDir, 'code.js'), buildFigmaPluginCode(SCREENS), 'utf8');

// 3. Write documentation indexes
writeDocs(SCREENS);
writeProtoDocs(SCREENS);

console.log(`Generated ${SCREENS.length} Donor screens (${PROTOTYPE_LINKS.length} prototype links across ${PROTOTYPE_LANES.length} flows):`);
console.log(`  Open SVGs : ${svgOutDir} (${SCREENS.length} screens + 00-all-donor-screens.svg + 00-prototype-flows.svg)`);
console.log(`  Plugin    : ${pluginDir} (manifest.json + code.js)`);
console.log(`  Docs      : ${docsOutPath} & ${protoDocsOutPath}`);
