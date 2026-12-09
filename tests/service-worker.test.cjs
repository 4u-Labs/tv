const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const APP_DIR = path.join(__dirname, '..');

function loadSw(fetchImpl) {
  const swSource = fs.readFileSync(path.join(APP_DIR, 'sw.js'), 'utf8');
  const handlers = {};
  const deleted = [];
  const putCalls = [];

  const context = {
    URL,
    fetch: fetchImpl || (async () => ({ ok: true, type: 'basic', clone() { return this; } })),
    self: {
      location: new URL('https://4u.ia.br/app/tv/sw.js'),
      addEventListener: (event, fn) => { handlers[event] = fn; },
      clients: { claim: async () => {} },
      skipWaiting: () => {}
    },
    caches: {
      keys: async () => [
        'tv-retro-v1.2.0',
        'tv-retro-v2.0.0',
        'tv-retro-v2.1.0',
        'tv-retro-v2.1.1',
        'tv-retro-v2.2.0',
        'tv-retro-v2.3.0',
        'tv-retro-v2.4.0',
        'tv-retro-v2.4.1',
        'tv-retro-v2.5.0',
        'tv-retro-v2.5.1',
        'tv-retro-v2.5.2',
        'tv-retro-v2.5.3',
        'tv-retro-ai-v1',
        'librasfacil-4ulabs-v44',
        'autolibras-v2',
        'other-app-v1'
      ],
      delete: async (key) => { deleted.push(key); return true; },
      open: async () => ({
        addAll: async () => {},
        put: async (req, res) => { putCalls.push({ req, res }); }
      }),
      match: async (req) => ({ ok: true, matchedUrl: typeof req === 'string' ? req : req.url })
    }
  };

  vm.runInNewContext(swSource, context);
  return { swSource, handlers, deleted, putCalls };
}

test('SW activation deletes only old tv-retro-* caches and preserves AI cache, Libras and other apps', async () => {
  const { handlers, deleted } = loadSw();
  let waitPromise;
  handlers.activate({ waitUntil: (p) => { waitPromise = p; } });
  await waitPromise;

  assert.deepEqual(deleted, [
    'tv-retro-v1.2.0',
    'tv-retro-v2.0.0',
    'tv-retro-v2.1.0',
    'tv-retro-v2.1.1',
    'tv-retro-v2.2.0',
    'tv-retro-v2.3.0',
    'tv-retro-v2.4.0',
    'tv-retro-v2.4.1',
    'tv-retro-v2.5.0',
    'tv-retro-v2.5.1',
    'tv-retro-v2.5.2'
  ]);
  assert.ok(!deleted.includes('tv-retro-v2.5.3'));
  assert.ok(!deleted.includes('tv-retro-ai-v1'));
  assert.ok(!deleted.includes('librasfacil-4ulabs-v44'));
  assert.ok(!deleted.includes('autolibras-v2'));
  assert.ok(!deleted.includes('other-app-v1'));
});

test('SW does not cache failed HTTP responses (404 / 500)', async () => {
  const { handlers, putCalls } = loadSw(async () => ({
    ok: false,
    status: 500,
    type: 'basic',
    clone() { return this; }
  }));

  let resPromise;
  handlers.fetch({
    request: { method: 'GET', mode: 'navigate', url: 'https://4u.ia.br/app/tv/?lang=en' },
    respondWith: (p) => { resPromise = p; }
  });
  const res = await resPromise;
  assert.equal(res.status, 500);
  assert.equal(putCalls.length, 0);
});

test('SW handles navigation requests with query parameters offline via index fallback', async () => {
  const { handlers } = loadSw(async () => { throw new Error('offline'); });

  let resPromise;
  handlers.fetch({
    request: { method: 'GET', mode: 'navigate', url: 'https://4u.ia.br/app/tv/?lang=en' },
    respondWith: (p) => { resPromise = p; }
  });
  const res = await resPromise;
  assert.equal(res.ok, true);
});

test('SW ignores POST and cross-origin requests', () => {
  const { handlers } = loadSw();
  let intercepted = false;
  handlers.fetch({
    request: { method: 'POST', url: 'https://4u.ia.br/app/tv/api' },
    respondWith: () => { intercepted = true; }
  });
  handlers.fetch({
    request: { method: 'GET', url: 'https://www.youtube.com/iframe_api' },
    respondWith: () => { intercepted = true; }
  });
  assert.equal(intercepted, false);
});

test('SW, index.html, and app.js versions are coherently aligned on v2.5.3 and model is not precached', () => {
  const sw = fs.readFileSync(path.join(APP_DIR, 'sw.js'), 'utf8');
  const html = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(APP_DIR, 'js/app.js'), 'utf8');

  assert.match(sw, /CACHE_VERSION\s*=\s*'v2\.5\.3'/);
  assert.ok(!sw.includes('embeddings.int8'), 'Model weights must load on-demand, never precached in sw.js');
  assert.match(html, /styles\.css\?v=2\.5\.3/);
  assert.match(html, /js\/app\.js\?v=2\.5\.3/);
  assert.match(app, /\.\/catalog\.js\?v=2\.5\.3/);
  assert.match(app, /\.\/search-engine\.js\?v=2\.5\.3/);
  assert.match(app, /\.\/i18n\.js\?v=2\.5\.3/);
  assert.match(app, /updateViaCache:\s*'none'/);
});

test('standard 4U favicon assets exist and are linked without icon-192 as rel="icon"', () => {
  const html = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  for (const file of ['favicon.ico', 'favicon-32x32.png', 'favicon-16x16.png']) {
    assert.ok(fs.existsSync(path.join(APP_DIR, file)), `Missing favicon asset: ${file}`);
    assert.ok(html.includes(file), `Favicon not linked in index.html: ${file}`);
  }
  assert.ok(!/<link[^>]*rel=["'](?:shortcut\s+)?icon["'][^>]*icon-192\.png/i.test(html));
});
