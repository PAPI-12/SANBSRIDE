import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ACCESSIBILITY_RULES,
  BRAND_ARTWORK,
  COLORS,
  COLOR_GROUPS,
  CONTRAST_PAIRS,
  DESIGN_SYSTEM_META,
  ELEVATION,
  MAP_PALETTE,
  MOTION,
  RADII,
  SPACING,
  STATUS_CHIP_SPECS,
  TYPOGRAPHY,
  Z_INDEX,
  contrastRatio,
} from '../src/design-system/tokens.js';
import { STATUS_META } from '../src/domain.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function readWorkspaceFile(relativePath) {
  return fs.readFileSync(path.join(rootDir, relativePath), 'utf8');
}

function parseCssCustomProperties(cssText) {
  const vars = new Map();
  const regex = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi;
  let match = regex.exec(cssText);
  while (match) {
    vars.set(match[1], match[2].trim());
    match = regex.exec(cssText);
  }
  return vars;
}

test('CSS tokens in tokens.css stay synchronized with JS token definitions', () => {
  const cssText = readWorkspaceFile('src/design-system/tokens.css');
  const cssVars = parseCssCustomProperties(cssText);

  // Every token in COLOR_GROUPS must declare an exact matching CSS custom property in tokens.css
  for (const group of COLOR_GROUPS) {
    for (const token of group.tokens) {
      assert.ok(cssVars.has(token.cssVar), `${token.cssVar} is declared in tokens.css`);
      assert.equal(
        cssVars.get(token.cssVar).toUpperCase(),
        token.value.toUpperCase(),
        `${token.cssVar} matches JS token value ${token.value}`
      );
    }
  }

  // Spacing, radii, elevation, typography, motion, and z-index tokens exist in tokens.css
  for (const sp of SPACING) assert.equal(cssVars.get(sp.token), `${sp.px}px`, `${sp.token} spacing`);
  for (const r of RADII) assert.equal(cssVars.get(r.token), r.value, `${r.token} radius`);
  for (const el of ELEVATION) assert.ok(cssVars.has(el.token), `${el.token} elevation shadow`);
  for (const row of TYPOGRAPHY.scale) assert.equal(cssVars.get(row.token), `${row.sizePx}px`, `${row.token} size`);
  for (const dur of MOTION.durations) assert.equal(cssVars.get(dur.token), dur.value, `${dur.token} duration`);
  for (const ease of MOTION.easings) assert.equal(cssVars.get(ease.token), ease.value, `${ease.token} easing`);
  for (const z of Z_INDEX) assert.equal(cssVars.get(z.token), String(z.value), `${z.token} z-index`);

  // Shell height remains locked to 60px on desktop
  assert.equal(cssVars.get('--shell-h'), '60px');
  assert.equal(cssVars.get('--touch-target'), `${DESIGN_SYSTEM_META.minTouchTargetPx}px`);
});

test('All documented color pairings pass WCAG 2.2 AA contrast thresholds (>= 4.5:1)', () => {
  assert.ok(CONTRAST_PAIRS.length >= 12);
  for (const pair of CONTRAST_PAIRS) {
    const ratio = contrastRatio(pair.fg, pair.bg);
    assert.ok(
      ratio >= pair.minimum,
      `${pair.label} (${pair.fg} on ${pair.bg}) contrast ${ratio.toFixed(2)}:1 is below ${pair.minimum}:1`
    );
  }
});

test('Status chip specifications cover 100% of domain STATUS_META states without drift', () => {
  const domainKeys = Object.keys(STATUS_META);
  const dsKeys = STATUS_CHIP_SPECS.map((item) => item.key);
  assert.deepEqual(new Set(dsKeys), new Set(domainKeys), 'STATUS_CHIP_SPECS matches domain.js STATUS_META keys');
  for (const item of STATUS_CHIP_SPECS) {
    assert.equal(item.label, STATUS_META[item.key].label, `${item.key} label parity`);
    assert.equal(item.tone, STATUS_META[item.key].tone, `${item.key} tone parity`);
  }
});

test('Brand artwork, stealth map palette, accessibility rules, and manifest align with design system', () => {
  assert.equal(BRAND_ARTWORK.viewBox, '0 0 280 180');
  assert.ok(BRAND_ARTWORK.markPath.length > 100);
  assert.ok(BRAND_ARTWORK.accentDotPath.startsWith('M 86.43'));
  assert.ok(BRAND_ARTWORK.submarkPath.length > 100);
  assert.ok(BRAND_ARTWORK.dropPath.startsWith('M12 1'));
  for (const filePath of BRAND_ARTWORK.files) {
    const rel = filePath.replace(/^\//, '');
    const full = path.join(rootDir, 'public', rel);
    assert.ok(fs.existsSync(full), `${filePath} exists in public/`);
    if (filePath.endsWith('.svg')) {
      const svg = fs.readFileSync(full, 'utf8');
      assert.ok(svg.includes(BRAND_ARTWORK.accentDotPath), `${filePath} contains blood-drop path on i`);
    }
  }
  assert.equal(MAP_PALETTE.stealth.background, COLORS.stealthBg);
  assert.equal(MAP_PALETTE.stealth.route, COLORS.accentRoute);
  assert.equal(MAP_PALETTE.pins.centreSelectedFill, COLORS.accent);
  assert.ok(ACCESSIBILITY_RULES.length >= 6);

  const manifest = JSON.parse(readWorkspaceFile('public/manifest.webmanifest'));
  assert.equal(manifest.background_color, COLORS.canvas);
  assert.equal(manifest.theme_color, COLORS.carbon);
});

test('Donor screens keep consistent 20px alignment without desktop.css squeezing and include cool facts', () => {
  const desktopCss = readWorkspaceFile('src/desktop.css');
  assert.ok(!desktopCss.includes('.donor-home-page'), 'desktop.css must not override .donor-home-page padding');
  assert.ok(!desktopCss.includes('.donor-journey-page'), 'desktop.css must not override .donor-journey-page padding');
  assert.ok(!desktopCss.includes('.request-flow-screen'), 'desktop.css must not add side borders/max-width to .request-flow-screen');
  assert.ok(!desktopCss.includes('.request-flow-content'), 'desktop.css must not shift .request-flow-content padding out of sync with sheet head');
  assert.ok(!desktopCss.includes('.request-flow-footer'), 'desktop.css must not shift .request-flow-footer padding');

  const mobileCss = readWorkspaceFile('src/mobile.css');
  assert.match(mobileCss, /\.mobile-app-frame\.donor-frame\.app-surface\s*\{[\s\S]*?zoom:\s*1;/, 'Donor frame renders at 1x without zoom shrinkage');
  assert.match(mobileCss, /\.mobile-bottom-nav\.donor-circular-dock\s*\{[\s\S]*?margin:\s*8px 20px/, 'Donor circular dock matches 20px side alignment');
  assert.match(mobileCss, /\.request-sheet-head\s*\{[\s\S]*?padding:\s*22px 20px 10px;/, 'Booking sheet head uses 20px horizontal padding');
  assert.match(mobileCss, /\.request-flow-content\s*\{[\s\S]*?padding:\s*8px 20px 20px;/, 'Booking content uses 20px horizontal padding');
  assert.match(mobileCss, /\.request-flow-footer\s*\{[\s\S]*?padding:\s*14px 20px/, 'Booking footer uses 20px horizontal padding');
  assert.match(mobileCss, /\.donor-facts-panel\s*\{/, 'Cool blood-donation facts panel styles exist');

  const donorApp = readWorkspaceFile('src/roles/DonorApp.jsx');
  assert.ok(!donorApp.includes('usePhoneScale'), 'DonorApp must not apply phoneScale zoom shrinkage');
  assert.ok(donorApp.includes('Cool blood donation facts'), 'DonorHome includes cool blood donation facts');
  assert.equal((donorApp.match(/<DonorCoolFacts\s*\/>/g) || []).length, 2, 'DonorCoolFacts appears on both pre-booking welcome and active DonorHome views');
});

test('Figma Donor deliverables cover all 19 screens with linked prototype flows, clean named SVG layers, and builder plugin', () => {
  const figmaRoot = path.resolve(rootDir, '..', 'figma');
  const donorSvgDir = path.join(figmaRoot, 'donor-svg');
  const donorPluginDir = path.join(figmaRoot, 'donor-plugin');
  const svgFiles = fs.readdirSync(donorSvgDir).filter((f) => f.endsWith('.svg')).sort();

  assert.equal(svgFiles.length, 21, 'figma/donor-svg contains 00-all-donor-screens.svg + 00-prototype-flows.svg + D01..D19');
  assert.ok(svgFiles.includes('00-all-donor-screens.svg'));
  assert.ok(svgFiles.includes('00-prototype-flows.svg'));
  for (let i = 1; i <= 19; i += 1) {
    const prefix = `D${String(i).padStart(2, '0')}-`;
    assert.ok(svgFiles.some((f) => f.startsWith(prefix)), `Missing Donor SVG starting with ${prefix}`);
  }

  for (const file of svgFiles) {
    const svg = fs.readFileSync(path.join(donorSvgDir, file), 'utf8');
    assert.ok(svg.startsWith('<?xml version="1.0"'), `${file} has XML declaration`);
    assert.equal((svg.match(/<svg[\s>]/g) || []).length, 1, `${file} has no nested <svg> elements for clean Figma import`);
    if (svg.includes(BRAND_ARTWORK.markPath)) {
      assert.ok(svg.includes('fill-rule="evenodd"'), `${file} preserves fill-rule="evenodd" on brand mark`);
    }
  }

  const protoSvg = fs.readFileSync(path.join(donorSvgDir, '00-prototype-flows.svg'), 'utf8');
  assert.ok(protoSvg.includes('Flow Lanes') && protoSvg.includes('Prototype Connections'), '00-prototype-flows.svg renders swimlanes and connection layer');

  const pluginManifest = JSON.parse(fs.readFileSync(path.join(donorPluginDir, 'manifest.json'), 'utf8'));
  assert.equal(pluginManifest.main, 'code.js');
  const pluginCode = fs.readFileSync(path.join(donorPluginDir, 'code.js'), 'utf8');
  assert.equal((pluginCode.match(/screen\('D/g) || []).length, 19, 'Donor Figma plugin registers all 19 screens (D01..D19)');
  assert.ok(pluginCode.includes('figma.group('), 'Donor Figma plugin uses native Figma groups');
  assert.ok(pluginCode.includes('01 · Prototype Flows (Linked)'), 'Donor Figma plugin creates linked prototype page');
  assert.ok(pluginCode.includes('setReactionsAsync'), 'Donor Figma plugin wires interactive Figma prototype reactions');
  assert.ok(pluginCode.includes('flowStartingPoints'), 'Donor Figma plugin configures flowStartingPoints');
  const linksMatch = pluginCode.match(/const PROTOTYPE_LINKS = (\[.*?\]);/s);
  assert.ok(linksMatch, 'Donor Figma plugin embeds PROTOTYPE_LINKS matrix');
  const links = JSON.parse(linksMatch[1]);
  assert.ok(links.length >= 80, 'Prototype links cover all interactive triggers across D01–D19');
  const coveredSources = new Set(links.map((l) => l.from));
  for (let i = 1; i <= 19; i += 1) {
    const sid = `D${String(i).padStart(2, '0')}`;
    assert.ok(coveredSources.has(sid), `Screen ${sid} has outgoing prototype link(s)`);
  }
  assert.ok(pluginCode.includes(BRAND_ARTWORK.markPath), 'Donor Figma plugin embeds canonical markPath');
  assert.ok(pluginCode.includes(BRAND_ARTWORK.accentDotPath), 'Donor Figma plugin embeds canonical accentDotPath');

  const docs = fs.readFileSync(path.join(figmaRoot, 'DONOR-SCREENS.md'), 'utf8');
  assert.ok(docs.includes('D01') && docs.includes('D19'), 'DONOR-SCREENS.md documents D01–D19');
  const protoDocs = fs.readFileSync(path.join(figmaRoot, 'DONOR-PROTOTYPE-FLOWS.md'), 'utf8');
  assert.ok(
    protoDocs.includes('D01') && protoDocs.includes('D19') && protoDocs.includes('After Delay'),
    'DONOR-PROTOTYPE-FLOWS.md documents full flow wiring'
  );
});
