/* Shared Figma-plugin node primitives for the SANBS RIDE screen builders.
   Emitted verbatim into each generated code.js (before its main()), so every
   role builder creates nodes identically: vectors with even-odd winding,
   lucide stroke icons, token type, device bezels, the live sea. */
export const FIGMA_HELPERS = `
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

`;
