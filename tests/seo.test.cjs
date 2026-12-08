const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const APP_DIR = path.join(__dirname, '..');

test('WebP hero images exist and are smaller than raster fallbacks', () => {
  const png = fs.statSync(path.join(APP_DIR, 'assets/tv-vcr.png')).size;
  const webp = fs.statSync(path.join(APP_DIR, 'assets/tv-vcr.webp')).size;
  assert.ok(webp < png * 0.3, `Expected WebP (${webp}) to be much smaller than PNG (${png})`);

  const jpgHero = fs.statSync(path.join(APP_DIR, 'assets/landing-hero.jpg')).size;
  const webpHero = fs.statSync(path.join(APP_DIR, 'assets/landing-hero.webp')).size;
  assert.ok(webpHero < jpgHero, `Expected landing-hero.webp (${webpHero}) to be smaller than JPG (${jpgHero})`);
});

test('index.html and landing.html have canonical, meta robots, h1, WebP picture, and valid JSON-LD', () => {
  for (const [file, canonical, webpAsset, dimsRx] of [
    ['index.html', 'https://4u.ia.br/app/tv/', /assets\/tv-vcr\.webp\?v=2\.5\.1/, /width="819"[^>]*height="1024"/s],
    ['landing.html', 'https://4u.ia.br/app/tv/landing.html', /assets\/landing-hero\.webp\?v=2\.5\.1/, /width="1024"[^>]*height="576"/s]
  ]) {
    const html = fs.readFileSync(path.join(APP_DIR, file), 'utf8');
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}" />`), `Missing canonical in ${file}`);
    assert.match(html, /<meta name="robots" content="index, follow/i);
    assert.match(html, /<h1[\s>]/i);
    assert.match(html, webpAsset);
    assert.match(html, dimsRx);

    const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(ldMatch, `Missing JSON-LD in ${file}`);
    const parsed = JSON.parse(ldMatch[1]);
    assert.ok(parsed['@context'] === 'https://schema.org');
  }
});

test('sitemap.xml and all 11 static catalog pages exist with canonicals, JSON-LD, and TV deep links', () => {
  const sitemap = fs.readFileSync(path.join(APP_DIR, 'sitemap.xml'), 'utf8');
  assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);

  const expectedLocs = [
    'https://4u.ia.br/app/tv/',
    'https://4u.ia.br/app/tv/landing.html',
    'https://4u.ia.br/app/tv/acervo.html',
    'https://4u.ia.br/app/tv/fitas/comerciais-e-jingles.html',
    'https://4u.ia.br/app/tv/fitas/musica-e-clipes.html',
    'https://4u.ia.br/app/tv/fitas/humor-e-comedia.html',
    'https://4u.ia.br/app/tv/fitas/auditorio-e-tv.html',
    'https://4u.ia.br/app/tv/fitas/novelas-e-cinema.html',
    'https://4u.ia.br/app/tv/fitas/esporte-historico.html',
    'https://4u.ia.br/app/tv/fitas/ciencia-medicina-e-espaco.html',
    'https://4u.ia.br/app/tv/fitas/historia-politica-e-mundo.html',
    'https://4u.ia.br/app/tv/fitas/casos-e-repercussao.html',
    'https://4u.ia.br/app/tv/fitas/internet-e-tecnologia.html'
  ];

  for (const loc of expectedLocs) {
    assert.ok(sitemap.includes(`<loc>${loc}</loc>`), `Missing ${loc} in sitemap.xml`);
  }

  const acervo = fs.readFileSync(path.join(APP_DIR, 'acervo.html'), 'utf8');
  assert.ok(acervo.includes('https://4u.ia.br/app/tv/acervo.html'));
  assert.match(acervo, /index\.html\?tape=/);

  const fitasDir = path.join(APP_DIR, 'fitas');
  const files = fs.readdirSync(fitasDir).filter((f) => f.endsWith('.html'));
  assert.equal(files.length, 10);

  for (const f of files) {
    const html = fs.readFileSync(path.join(fitasDir, f), 'utf8');
    assert.ok(html.includes(`<link rel="canonical" href="https://4u.ia.br/app/tv/fitas/${f}" />`), `Missing canonical in ${f}`);
    assert.match(html, /\.\.\/index\.html\?tape=[^"&]+&amp;v=[a-zA-Z0-9_-]{11}/, `Missing deep links in ${f}`);
    const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(ldMatch, `Missing JSON-LD in ${f}`);
    JSON.parse(ldMatch[1]);
  }
});

test('app.js supports URL deep links (?tape=, ?v=, ?ch=, ?q=)', () => {
  const app = fs.readFileSync(path.join(APP_DIR, 'js/app.js'), 'utf8');
  assert.match(app, /function applyDeepLinkFromUrl\(\)/);
  assert.match(app, /resolveVideoPlaybackTarget\(getAllTapes\(\)/);
});
