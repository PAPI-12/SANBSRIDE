#!/usr/bin/env node
/* SANBS RIDE · local team runner.
 *
 *   npm install        (repository root — also installs the app dependencies)
 *   npm run dev        (all four team folders + the prototype, with hot reload)
 *
 * One Vite dev server hosts every team as its own folder, so all four windows
 * share an origin and stay in sync exactly as they do in production:
 *
 *   http://localhost:5173/                    the prototype (workspace switcher)
 *   http://localhost:5173/team/               launcher — opens each team window
 *   http://localhost:5173/team/donor/         role-pinned donor app
 *   http://localhost:5173/team/driver/        role-pinned driver app
 *   http://localhost:5173/team/staff/         role-pinned centre-staff app
 *   http://localhost:5173/team/ops/           role-pinned transport-ops app
 *   http://localhost:8787/state               sync relay (GET/PUT)
 *
 * The team folders are generated from the real index.html and the same
 * app-config.js the deployed packages use, so what you see locally is what ships.
 * They live in SANBS•RIDES/team/, are git-ignored, and are never part of a
 * production build (Vite builds only the root index.html).
 *
 * Options
 *   --role <donor|driver|staff|ops>   generate and announce one team only
 *   --port <n>            dev server port              (default 5173)
 *   --relay-port <n>      sync relay port              (default 8787)
 *   --no-relay            skip the relay (same-origin sync still works)
 *   --packages            build, package and serve the four deploy folders on
 *                         ports 5181-5184 instead — a rehearsal of production
 *   --reinstall           force a fresh `npm install` in SANBS•RIDES
 *   --install-only        install dependencies and exit (used by root npm install)
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { dirname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const DEPLOY_DIR = dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = resolve(DEPLOY_DIR, '..');
export const APP_DIR = join(ROOT_DIR, 'SANBS•RIDES');
export const TEAM_DIR = join(APP_DIR, 'team');
const PACKAGES_DIR = join(ROOT_DIR, 'team-apps');
const BRAND_DIR = join(ROOT_DIR, 'brand-ci');
const NPM = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const argv = process.argv.slice(2);
const hasFlag = (name) => argv.includes(`--${name}`);
const valueOf = (name) => {
  const at = argv.indexOf(`--${name}`);
  return at >= 0 ? argv[at + 1] : null;
};

const PORT = Number(valueOf('port') || process.env.PORT || 5173);
const RELAY_PORT = Number(valueOf('relay-port') || process.env.RELAY_PORT || 8787);
const PACKAGE_PORT_BASE = Number(valueOf('packages-port') || 5181);
const BRAND_PORT = Number(valueOf('brand-port') || 5190);
const USE_RELAY = !hasFlag('no-relay');
const PACKAGES_MODE = hasFlag('packages');
const ONLY_ROLE = valueOf('role');

const { ROLES, appConfig } = await import(pathToFileURL(join(APP_DIR, 'scripts', 'package-team-app.mjs')).href);
export { ROLES };

export function resolveRoles(only = ONLY_ROLE) {
  if (!only) return ROLES;
  const wanted = String(only).toLowerCase();
  const matched = ROLES.filter((role) => [role.slug, role.dir, role.pin].includes(wanted));
  if (!matched.length) {
    throw new Error(`unknown role "${only}" — use one of: ${ROLES.map((r) => r.slug).join(', ')}`);
  }
  return matched;
}

const label = (text) => `[${text}]`;
const run = (command, args, cwd, name) => new Promise((done, fail) => {
  const child = spawn(command, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
  child.on('error', fail);
  child.on('exit', (code) => (code === 0 ? done() : fail(new Error(`${name || command} exited with code ${code}`))));
});

/* ── dependencies ────────────────────────────────────────────────────────── */
const depsInstalled = () => existsSync(join(APP_DIR, 'node_modules', 'vite'))
  && existsSync(join(APP_DIR, 'node_modules', '@vitejs', 'plugin-react'));

async function ensureDependencies({ force = false } = {}) {
  if (depsInstalled() && !force) return false;
  console.log(`${label('install')} SANBS•RIDES dependencies (${force ? 'forced' : 'not installed yet'})`);
  await run(NPM, ['install', '--no-audit', '--no-fund'], APP_DIR, 'npm install');
  return true;
}

/* ── generate the team folders from the real source ──────────────────────── */
function teamPage(role, sourceHtml) {
  return sourceHtml
    .replace(/<title>[^<]*<\/title>/, `<title>${role.title} · local team app</title>`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${role.title}$2`)
    .replace(/([ \t]*)<script type="module"/, '$1<script src="./app-config.js"></script>\n$1<script type="module"');
}

function launcherPage(port, relayPort) {
  const cards = ROLES.map((role) => `      <a class="card" href="./${role.dir}/">
        <span class="pin">${role.pin}</span>
        <strong>${role.label}</strong>
        <small>${role.blurb}</small>
        <code>localhost:${port}/team/${role.dir}/</code>
      </a>`).join('\n');
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex" />
    <title>SANBS RIDE · local team launcher</title>
    <style>
      :root { color-scheme: light; }
      * { box-sizing: border-box; }
      body { margin: 0; min-height: 100vh; padding: 40px 24px 56px; background: #ECEEF2; color: #0A0B0D;
             font: 400 16px/1.55 Inter, system-ui, sans-serif; }
      .wrap { width: min(100%, 940px); margin: 0 auto; }
      .dev { display: inline-block; margin-bottom: 14px; padding: 5px 11px; border-radius: 999px;
             background: #0A0B0D; color: #FFFFFF; font: 700 11px/1.4 Inter, system-ui, sans-serif;
             letter-spacing: .12em; text-transform: uppercase; }
      h1 { margin: 0 0 8px; font-size: 30px; line-height: 1.15; letter-spacing: -.01em; }
      h1 span { color: #D42127; }
      p.lede { margin: 0 0 26px; max-width: 62ch; color: #5A606D; }
      .grid { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(215px, 1fr)); }
      .card { display: grid; gap: 6px; padding: 18px; border: 1px solid #DDE0E6; border-radius: 18px;
              background: #FFFFFF; text-decoration: none; color: inherit;
              box-shadow: 0 1px 2px rgba(10,11,13,.04); transition: transform .16s ease, box-shadow .16s ease, border-color .16s ease; }
      .card:hover, .card:focus-visible { transform: translateY(-2px); border-color: #D42127;
              box-shadow: 0 12px 26px rgba(10,11,13,.10); outline: none; }
      .pin { justify-self: start; padding: 3px 9px; border-radius: 999px; background: #FCEBEC; color: #D42127;
             font: 700 11px/1.5 Inter, system-ui, sans-serif; letter-spacing: .04em; }
      .card strong { font-size: 17px; }
      .card small { color: #5A606D; font-size: 13px; }
      .card code { color: #8A9099; font: 500 11.5px/1.5 "JetBrains Mono", ui-monospace, monospace; }
      .foot { margin-top: 28px; padding-top: 20px; border-top: 1px solid #DDE0E6; color: #5A606D; font-size: 13.5px; }
      .foot a { color: #D42127; font-weight: 600; }
      .foot code { font: 500 12.5px/1.6 "JetBrains Mono", ui-monospace, monospace; color: #1F242D; }
    </style>
  </head>
  <body>
    <div class="wrap">
      <span class="dev">Development harness · not part of the product</span>
      <h1>SANBS <span>RIDE</span> · team apps</h1>
      <p class="lede">Open each team in its own window. Every window is role-pinned — there is no team
        switcher inside them — and all four stay in sync while you work.</p>
      <div class="grid">
${cards}
      </div>
      <p class="foot">
        <a href="/">Open the full prototype</a> (keeps its in-app workspace switcher).<br />
        Sync relay: <code>http://localhost:${relayPort}/state</code> ·
        Bookings, drivers, notifications and accounts mirror across every open window within ~1.5 s.
      </p>
    </div>
  </body>
</html>
`;
}

export function writeTeamPages({
  roles: wanted = ROLES,
  port = PORT,
  relayPort = RELAY_PORT,
  useRelay = USE_RELAY,
  teamDir = TEAM_DIR,
} = {}) {
  const sourceHtml = readFileSync(join(APP_DIR, 'index.html'), 'utf8');
  if (!sourceHtml.includes('<script type="module"')) {
    throw new Error('SANBS•RIDES/index.html has no module entry script to inject app-config.js before');
  }
  rmSync(teamDir, { recursive: true, force: true });
  mkdirSync(teamDir, { recursive: true });
  const syncDefault = useRelay ? `http://localhost:${relayPort}` : '';
  for (const role of wanted) {
    const dir = join(teamDir, role.dir);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), teamPage(role, sourceHtml));
    writeFileSync(join(dir, 'app-config.js'), appConfig(role, { syncDefault }));
  }
  writeFileSync(join(teamDir, 'index.html'), launcherPage(port, relayPort));
  return wanted.map((role) => `/team/${role.dir}/`);
}

/* ── child processes ─────────────────────────────────────────────────────── */
const children = [];
const staticServers = [];
function start(command, args, cwd, name, { env = process.env } = {}) {
  const child = spawn(command, args, { cwd, env, shell: process.platform === 'win32' });
  const pipe = (stream, target) => {
    let buffer = '';
    stream.setEncoding('utf8');
    stream.on('data', (chunk) => {
      buffer += chunk;
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) if (line.trim()) target.write(`${label(name)} ${line}\n`);
    });
    stream.on('end', () => { if (buffer.trim()) target.write(`${label(name)} ${buffer}\n`); });
  };
  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);
  child.on('exit', (code, signal) => {
    if (code !== 0 && code !== null && !shuttingDown) {
      console.error(`${label(name)} exited with code ${code} — shutting down`);
      shutdown(code ?? 1);
    } else if (signal) {
      console.log(`${label(name)} stopped (${signal})`);
    }
  });
  children.push(child);
  return child;
}

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    try { child.kill('SIGTERM'); } catch { /* already gone */ }
  }
  for (const server of staticServers) {
    try { server.close(); } catch { /* already closed */ }
  }
  setTimeout(() => process.exit(code), 250).unref();
}
process.on('SIGINT', () => { console.log('\n[dev] stopping…'); shutdown(0); });
process.on('SIGTERM', () => shutdown(0));
/* A crash in the runner must not leave the relay or the dev server behind. */
process.on('uncaughtException', (error) => {
  console.error(`${label('dev')} ✗ ${error.stack || error.message}`);
  shutdown(1);
});
process.on('unhandledRejection', (reason) => {
  console.error(`${label('dev')} ✗ ${reason?.stack || reason}`);
  shutdown(1);
});

/* ── readiness ───────────────────────────────────────────────────────────── */
async function waitFor(url, name, timeoutMs = 180_000) {
  const started = Date.now();
  let lastError = '';
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return true;
      lastError = `HTTP ${response.status}`;
    } catch (error) {
      lastError = error.cause?.code || error.message;
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`${name} did not become ready at ${url} (${lastError})`);
}

/* ── static serving of the packaged deploy folders (--packages) ──────────── */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.md': 'text/markdown; charset=utf-8',
};

export function serveFolder(root, port = 0) {
  const base = resolve(root);
  return new Promise((done) => {
    const server = createServer((req, res) => {
      const reply = (code, type, body) => {
        if (res.headersSent) { try { res.end(); } catch { /* already finished */ } return; }
        res.writeHead(code, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body) });
        res.end(body);
      };
      try {
        let rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '');
        if (!rel || rel.endsWith('/')) rel += 'index.html';
        const file = resolve(base, rel);
        if (file !== base && !file.startsWith(base + sep)) {
          reply(403, 'text/plain; charset=utf-8', 'forbidden');
          return;
        }
        let body;
        try {
          if (statSync(file).isDirectory()) throw new Error('directory');
          body = readFileSync(file);
        } catch {
          reply(404, 'text/plain; charset=utf-8', `not found: ${rel}`);
          return;
        }
        reply(200, MIME[extname(file)] || 'application/octet-stream', body);
      } catch (error) {
        reply(500, 'text/plain; charset=utf-8', `server error: ${error.message}`);
      }
    });
    server.listen(port, '0.0.0.0', () => {
      const served = { port: server.address().port, close: () => server.close() };
      staticServers.push(served);
      done(served);
    });
  });
}

/* ── main ────────────────────────────────────────────────────────────────── */
async function main() {
  const roles = resolveRoles();
  const installed = await ensureDependencies({ force: hasFlag('reinstall') });
  if (hasFlag('install-only')) {
    console.log(`${label('install')} ${installed ? 'dependencies installed' : 'dependencies already installed'}`);
    return;
  }

  if (USE_RELAY) {
    start(process.execPath, [join(DEPLOY_DIR, 'sync-server.mjs')], DEPLOY_DIR, 'relay', {
      env: { ...process.env, PORT: String(RELAY_PORT) },
    });
  }

  if (hasFlag('brand-only')) {
    const sheet = join(BRAND_DIR, 'index.html');
    if (!existsSync(sheet)) {
      console.error(`${label('brand')} no sheet yet — run: npm run build:ci`);
      process.exit(1);
    }
    await serveFolder(BRAND_DIR, BRAND_PORT);
    const line = '─'.repeat(72);
    console.log(`\n${line}\n  SANBS RIDE · Corporate Identity sheet\n${line}`);
    console.log(`  Brand CI          http://localhost:${BRAND_PORT}/`);
    console.log(`${line}\n  Print → PDF from the browser for the shareable brand manual.\n${line}\n`);
    return;
  }

  if (PACKAGES_MODE) {
    console.log(`${label('dev')} packaging the deploy folders (production rehearsal)`);
    await run(NPM, ['run', 'build'], APP_DIR, 'build');
    await run(NPM, ['run', 'package:all'], APP_DIR, 'package');
    const served = [];
    for (const [index, role] of ROLES.entries()) {
      const port = PACKAGE_PORT_BASE + index;
      const dir = join(PACKAGES_DIR, role.dir);
      if (!existsSync(join(dir, 'index.html'))) throw new Error(`missing package for ${role.slug}: ${dir}`);
      const listening = await serveFolder(dir, port);
      served.push({ role, port: listening.port });
    }
    announce(null, served);
    return;
  }

  const paths = writeTeamPages({ roles });
  console.log(`${label('dev')} generated ${paths.length} team folder${paths.length > 1 ? 's' : ''} in ${relative(ROOT_DIR, TEAM_DIR)}/`);
  if (existsSync(join(BRAND_DIR, 'index.html'))) {
    await serveFolder(BRAND_DIR, BRAND_PORT);
    console.log(`${label('dev')} serving the Corporate Identity sheet on :${BRAND_PORT}`);
  } else {
    console.log(`${label('dev')} brand sheet not built yet — run npm run build:ci to add it on :${BRAND_PORT}`);
  }
  start(NPM, ['run', 'dev', '--', '--port', String(PORT), '--strictPort'], APP_DIR, 'vite');
  await waitFor(`http://127.0.0.1:${PORT}/`, 'the Vite dev server');
  announce(paths, null);
}

function announce(teamPaths, servedPackages) {
  const line = '─'.repeat(72);
  console.log(`\n${line}`);
  console.log('  SANBS RIDE · running locally — open each team in its own window');
  console.log(line);
  if (servedPackages) {
    console.log('  Packaged deploy folders (production rehearsal, no hot reload):');
    for (const { role, port } of servedPackages) {
      console.log(`    ${role.label.padEnd(15)} http://localhost:${port}/   (pinned: ${role.pin})`);
    }
  } else {
    console.log(`  Prototype         http://localhost:${PORT}/`);
    console.log(`  Team launcher     http://localhost:${PORT}/team/`);
    for (const role of resolveRoles()) {
      console.log(`    ${role.label.padEnd(15)} http://localhost:${PORT}/team/${role.dir}/   (pinned: ${role.pin})`);
    }
  }
  if (USE_RELAY) console.log(`  Sync relay        http://localhost:${RELAY_PORT}/state`);
  if (existsSync(join(BRAND_DIR, 'index.html'))) {
    console.log(`  Brand CI sheet    http://localhost:${BRAND_PORT}/   (print → PDF)`);
  }
  console.log(line);
  if (servedPackages) {
    console.log('  Each folder is its own origin here, so the windows sync through the relay');
    console.log('  above — exactly like four separate deployments. Ctrl+C stops everything.');
  } else {
    console.log('  All windows share one origin, so bookings, drivers, notifications and');
    console.log('  accounts mirror between them live. Press Ctrl+C to stop everything.');
  }
  console.log(`${line}\n`);
}

const invokedDirectly = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  main().catch((error) => {
    console.error(`${label('dev')} ✗ ${error.message}`);
    shutdown(1);
    process.exitCode = 1;
  });
}
