const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const APP_DIR = path.join(__dirname, '..');

async function loadI18n() {
  const src = fs.readFileSync(path.join(APP_DIR, 'js/i18n.js'), 'utf8');
  return import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
}

test('PT and EN dictionaries have identical keys and non-empty strings', async () => {
  const { I18N, tr } = await loadI18n();
  const ptKeys = Object.keys(I18N.pt).sort();
  const enKeys = Object.keys(I18N.en).sort();
  assert.deepEqual(enKeys, ptKeys);

  for (const key of ptKeys) {
    assert.ok(typeof I18N.pt[key] === 'string' && I18N.pt[key].trim().length > 0, `Empty PT key: ${key}`);
    assert.ok(typeof I18N.en[key] === 'string' && I18N.en[key].trim().length > 0, `Empty EN key: ${key}`);
  }

  assert.equal(tr('en', 'osdPrevVideoErr', { code: 150 }), 'Error 150 on previous video');
  assert.equal(tr('pt', 'osdPrevVideoErr', { code: 150 }), 'Erro 150 no vídeo anterior');
  assert.match(I18N.pt.shortcutsHtml, /<kbd>1<\/kbd>–<kbd>9<\/kbd>/);
  assert.match(I18N.en.shortcutsHtml, /<kbd>1<\/kbd>–<kbd>9<\/kbd>/);
});

test('app.js uses centralized tr() instead of hardcoded Portuguese handler strings', () => {
  const appSrc = fs.readFileSync(path.join(APP_DIR, 'js/app.js'), 'utf8');
  const forbidden = [
    "'SEM SINAL'",
    "'PULANDO...'",
    "'CANAL VAZIO'",
    "'Vídeos indisponíveis neste canal'",
    "'Digite um nome para a fita VHS.'",
    "'Cole pelo menos um link ou ID válido do YouTube.'",
    "'SOM DESLIGADO'",
    "'TV AO VIVO'"
  ];
  for (const needle of forbidden) {
    assert.ok(!appSrc.includes(needle), `Found hardcoded PT string in app.js: ${needle}`);
  }
});

test('index.html preserves PT | EN selector, 1-9 shortcuts, dynamic year, 14 4u-Labs links, and PayPal', () => {
  const html = fs.readFileSync(path.join(APP_DIR, 'index.html'), 'utf8');
  assert.match(html, /id="lang-pt"/);
  assert.match(html, /id="lang-en"/);
  assert.match(html, /<kbd>1<\/kbd>–<kbd>9<\/kbd>/);
  assert.match(html, /id="hub-year"/);
  assert.match(html, /id="top-search-input"/);
  assert.match(html, /id="dock-search"/);
  assert.match(html, /id="search-modal"/);
  assert.ok(!html.includes('id="startup-hint"'), 'Legacy #startup-hint should be replaced by search UI');
  assert.match(html, /id="shelf-search"/);
  assert.match(html, /id="toggle-captions"/);
  assert.match(html, /id="custom-tape-section"/);

  const requiredLinks = [
    'https://4u.ia.br/',
    'https://4u.ia.br/loja/index.php',
    'https://4u.ia.br/suporte.html',
    'https://4u.ia.br/sobre.html',
    'https://4u.ia.br/termos.html',
    'https://4u.ia.br/politica.html',
    'https://github.com/4u-Labs',
    'https://4u-labs.github.io/',
    'https://alternativeto.net/user/4u-ia-br/added/',
    'https://www.youtube.com/@fbr4g4',
    'https://www.instagram.com/fbr4g4/',
    'https://www.facebook.com/fbr4g4/',
    'https://x.com/fbr4g4',
    'https://www.linkedin.com/in/fbr4g4/',
    'https://www.paypal.com/ncp/payment/L7YRCS984T33N'
  ];
  for (const url of requiredLinks) {
    assert.ok(html.includes(url), `Missing official 4u-Labs link: ${url}`);
  }
});

test('landing.html and css/landing.css exist with 4u-Labs links, PT/EN switcher and catalog import', () => {
  const landing = fs.readFileSync(path.join(APP_DIR, 'landing.html'), 'utf8');
  assert.ok(fs.existsSync(path.join(APP_DIR, 'css/landing.css')));
  assert.match(landing, /id="landing-lang-pt"/);
  assert.match(landing, /id="landing-lang-en"/);
  assert.match(landing, /href="index\.html"/);
  assert.match(landing, /\.\/js\/catalog\.js\?v=2\.5\.1/);
  assert.ok(landing.includes('https://www.paypal.com/ncp/payment/L7YRCS984T33N'));
  assert.ok(landing.includes('https://4u.ia.br/loja/index.php'));
});
