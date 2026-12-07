const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const APP_DIR = path.join(__dirname, '..');

async function loadPwa() {
  const src = fs.readFileSync(path.join(APP_DIR, 'js/pwa.js'), 'utf8');
  return import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
}

test('PWA controller captures beforeinstallprompt without auto-prompting and handles accepted install', async () => {
  const { createPwaInstallController } = await loadPwa();
  const listeners = {};
  let prompted = 0;

  const win = {
    matchMedia: () => ({ matches: false }),
    addEventListener: (ev, fn) => { listeners[ev] = fn; },
    removeEventListener: () => {}
  };
  const nav = { userAgent: 'Mozilla/5.0 (Linux; Android 14)', maxTouchPoints: 5, standalone: false };

  const states = [];
  const ctrl = createPwaInstallController({ win, nav, onStateChange: (s) => states.push(s) });

  assert.equal(ctrl.getState().installed, false);
  assert.equal(ctrl.getState().canPrompt, false);
  assert.equal(ctrl.getState().platform, 'android');

  let defaultPrevented = false;
  listeners.beforeinstallprompt({
    preventDefault: () => { defaultPrevented = true; },
    prompt: async () => { prompted += 1; },
    userChoice: Promise.resolve({ outcome: 'accepted' })
  });

  assert.equal(defaultPrevented, true);
  assert.equal(prompted, 0);
  assert.equal(ctrl.getState().canPrompt, true);

  const res = await ctrl.triggerInstall();
  assert.equal(prompted, 1);
  assert.equal(res.mode, 'native');
  assert.equal(res.outcome, 'accepted');
  assert.equal(ctrl.getState().installed, true);
});

test('PWA controller falls back to platform instructions on iOS Safari and hides in standalone', async () => {
  const { createPwaInstallController } = await loadPwa();

  const iosCtrl = createPwaInstallController({
    win: { matchMedia: () => ({ matches: false }), addEventListener: () => {} },
    nav: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', maxTouchPoints: 5, standalone: false }
  });
  const iosRes = await iosCtrl.triggerInstall();
  assert.deepEqual(iosRes, { mode: 'instructions', platform: 'ios' });

  const standaloneCtrl = createPwaInstallController({
    win: { matchMedia: () => ({ matches: true }), addEventListener: () => {} },
    nav: { userAgent: 'Mozilla/5.0 (Windows NT 10.0)', standalone: false }
  });
  assert.equal(standaloneCtrl.getState().installed, true);
});

test('manifest.webmanifest has valid start_url, scope, icons, and existing PNG assets', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(APP_DIR, 'manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
  for (const icon of manifest.icons) {
    assert.ok(fs.existsSync(path.join(APP_DIR, icon.src)), `Missing icon: ${icon.src}`);
  }
});
