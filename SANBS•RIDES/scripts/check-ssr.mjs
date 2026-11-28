import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Writable } from 'node:stream';
import React from 'react';
import { renderToPipeableStream, renderToString } from 'react-dom/server';
import { createServer } from 'vite';
import { BRAND_ARTWORK } from '../src/design-system/tokens.js';
import { STORAGE_KEY } from '../src/domain.js';

/* Two things are verified here:
   1. the brand artwork survives server rendering on the opening screens, and
   2. every role team app is wired end to end — the generated local team folder
      pins its role before the app module loads, and that role renders its own
      workspace and no other team's. */

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const APP_DIR = resolve(SCRIPT_DIR, '..');
const ROOT_DIR = resolve(APP_DIR, '..');

const AUTH_SESSION_KEY = `${STORAGE_KEY}:auth-session`;
const WORKSPACE_ROLE_KEY = `${STORAGE_KEY}:workspace-role`;

const store = new Map();
const storageStub = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => { store.set(key, String(value)); },
  removeItem: (key) => { store.delete(key); },
  clear: () => { store.clear(); },
};
globalThis.localStorage = storageStub;
globalThis.sessionStorage = storageStub;

/* The four workspaces are lazy-loaded, so renderToString would only emit their
   Suspense fallback. renderToPipeableStream waits for the real components. */
function renderApp(element, timeoutMs = 30_000) {
  return new Promise((done, fail) => {
    let html = '';
    const collector = new Writable({
      write(chunk, encoding, callback) { html += chunk.toString(); callback(); },
    });
    const timer = setTimeout(() => fail(new Error('workspace render timed out')), timeoutMs);
    const { pipe } = renderToPipeableStream(element, {
      onAllReady: () => pipe(collector),
      onError: (error) => { clearTimeout(timer); fail(error); },
    });
    collector.on('finish', () => { clearTimeout(timer); done(html); });
  });
}

/* Markers unique to each team's workspace, taken from src/roles/*.jsx. */
const ROLE_MARKERS = {
  donor: ['donor-experience', 'donor-home-page'],
  driver: ['driver-experience', 'YOUR SHIFT'],
  staff: ['staff-console', 'Transport arrivals'],
  operations: ['ops-model-sidebar', 'Dispatch queue'],
};

const { ROLES, writeTeamPages, TEAM_DIR } = await import(
  pathToFileURL(join(ROOT_DIR, 'deploy', 'dev-teams.mjs')).href
);

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' });

try {
  const { AuthFlow } = await vite.ssrLoadModule('/src/components/AuthFlow.jsx');
  const { default: App } = await vite.ssrLoadModule('/src/App.jsx');

  const strip = (s) => s.replace(/<!-- -->/g, '');
  const authProps = {
    screen: 'splash',
    defaultRole: 'donor',
    registeredAccounts: [],
    onNavigate: () => {},
    onEnterDemo: () => {},
    onLogin: () => {},
    onSignup: () => {},
    onToast: () => {},
  };
  const splashHtml = strip(renderToString(React.createElement(AuthFlow, authProps)));
  const loginHtml = strip(renderToString(React.createElement(AuthFlow, { ...authProps, screen: 'login' })));

  store.clear();
  const appHtml = strip(await renderApp(React.createElement(App)));

  for (const [name, html] of [
    ['Splash', splashHtml],
    ['Login', loginHtml],
    ['App', appHtml],
  ]) {
    assert.ok(html.includes(BRAND_ARTWORK.viewBox), `${name} renders redesigned logo viewBox`);
    assert.ok(html.includes(BRAND_ARTWORK.accentDotPath), `${name} renders blood-drop path on i`);
    assert.ok(html.includes(BRAND_ARTWORK.submarkPath), `${name} renders SANBS submark path`);
  }

  assert.ok(!splashHtml.includes('<h1>RIDE</h1>'), 'Splash screen has no duplicate RIDE title');

  /* ── 1. the generated team folders pin their role before the app loads ─── */
  const teamPaths = writeTeamPages({ relayPort: 8787 });
  assert.equal(teamPaths.length, ROLES.length, 'a local team folder is generated for every role');
  for (const role of ROLES) {
    const folder = join(TEAM_DIR, role.dir);
    const html = readFileSync(join(folder, 'index.html'), 'utf8');
    const config = readFileSync(join(folder, 'app-config.js'), 'utf8');
    const pinAt = config.indexOf(`window.SANBS_TEAM_APP = '${role.pin}';`);
    assert.ok(pinAt >= 0, `team/${role.dir}/app-config.js pins "${role.pin}"`);
    assert.ok(
      html.includes('<script src="./app-config.js"></script>'),
      `team/${role.dir}/index.html loads its pin`,
    );
    assert.ok(
      html.indexOf('<script src="./app-config.js"></script>') < html.indexOf('<script type="module" src="/src/main.jsx">'),
      `team/${role.dir} sets the pin before the app module runs`,
    );
    assert.ok(
      html.includes(`<title>${role.title} · local team app</title>`),
      `team/${role.dir} is titled for its role`,
    );
  }

  /* ── 2. each role renders its own workspace and nobody else's ──────────── */
  const teamSizes = [];
  for (const role of ROLES) {
    store.clear();
    globalThis.window = { SANBS_TEAM_APP: role.pin, location: { search: '', href: `http://localhost/team/${role.dir}/` } };
    store.set(AUTH_SESSION_KEY, JSON.stringify({ authenticated: true, role: role.pin, userName: 'CI Check' }));
    store.set(WORKSPACE_ROLE_KEY, role.pin);

    const html = strip(await renderApp(React.createElement(App)));
    assert.ok(html.includes(`role-panel-${role.pin}`), `${role.pin} workspace panel is mounted`);
    for (const other of ROLES) {
      if (other.pin === role.pin) continue;
      assert.ok(!html.includes(`role-panel-${other.pin}`), `${role.pin} window must not mount ${other.pin}'s panel`);
    }
    for (const marker of ROLE_MARKERS[role.pin]) {
      assert.ok(html.includes(marker), `${role.pin} workspace renders "${marker}"`);
    }
    for (const other of ROLES) {
      if (other.pin === role.pin) continue;
      for (const marker of ROLE_MARKERS[other.pin]) {
        assert.ok(!html.includes(marker), `${role.pin} workspace must not render ${other.pin}'s "${marker}"`);
      }
    }
    assert.ok(html.includes(BRAND_ARTWORK.accentDotPath), `${role.pin} workspace renders the blood-drop logo`);
    teamSizes.push(`${role.pin}=${html.length}`);
  }
  delete globalThis.window;

  console.log(
    `SSR CI verified OK — Splash=${splashHtml.length} Login=${loginHtml.length} App=${appHtml.length}`
  );
  console.log(`Team apps CI verified OK — ${teamSizes.join(' ')} (folders: ${teamPaths.join(', ')})`);
} finally {
  await vite.close();
}
