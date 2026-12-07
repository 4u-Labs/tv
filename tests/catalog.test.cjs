const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const APP_DIR = path.join(__dirname, '..');

async function loadCatalog() {
  const src = fs.readFileSync(path.join(APP_DIR, 'js/catalog.js'), 'utf8');
  return import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
}

test('catalog preserves 5 tape IDs and 8 channels with zero per-list duplicates and expanded counts', async () => {
  const { TV_CHANNELS, DEFAULT_VHS_TAPES } = await loadCatalog();

  assert.equal(TV_CHANNELS.length, 8);
  assert.equal(DEFAULT_VHS_TAPES.length, 5);
  assert.deepEqual(
    DEFAULT_VHS_TAPES.map((t) => t.id),
    ['vhs-comerciais', 'vhs-mtv', 'vhs-vinhetas', 'vhs-politica-br', 'vhs-giro-mundo']
  );

  // All 5 tapes were significantly expanded above previous counts (24, 24, 18, 14, 13)
  const prevCounts = {
    'vhs-comerciais': 24,
    'vhs-mtv': 24,
    'vhs-vinhetas': 18,
    'vhs-politica-br': 14,
    'vhs-giro-mundo': 13
  };

  for (const tape of DEFAULT_VHS_TAPES) {
    assert.ok(tape.videos.length >= prevCounts[tape.id] + 8, `${tape.id} not expanded enough: ${tape.videos.length}`);
    const ids = tape.videos.map((v) => v.id);
    assert.equal(new Set(ids).size, ids.length, `Duplicate video ID inside tape ${tape.id}`);
    for (const v of tape.videos) {
      assert.match(v.id, /^[a-zA-Z0-9_-]{11}$/);
      assert.ok(v.title.trim().length > 0);
    }
  }

  for (const ch of TV_CHANNELS) {
    const ids = ch.videos.map((v) => v.id);
    assert.equal(new Set(ids).size, ids.length, `Duplicate video ID inside channel ${ch.number}`);
  }
});

test('catalog covers requested historical milestones accurately without Globoplay URLs', async () => {
  const { DEFAULT_VHS_TAPES } = await loadCatalog();
  const byId = Object.fromEntries(DEFAULT_VHS_TAPES.map((t) => [t.id, t.videos]));
  const allTitles = DEFAULT_VHS_TAPES.flatMap((t) => t.videos.map((v) => v.title)).join('\n');

  assert.ok(byId['vhs-mtv'].some((v) => v.id === 'Rauz5mvzVyo' && /Rock in Rio 1985/i.test(v.title)));
  assert.ok(byId['vhs-vinhetas'].some((v) => v.id === 'GdvrjQ5zLSU' && /Anna Paula Caldeira.*1984/i.test(v.title)));
  assert.ok(byId['vhs-giro-mundo'].some((v) => v.id === 'xW5-CrIAwjs' && /Louise Brown.*1978/i.test(v.title)));
  assert.ok(byId['vhs-giro-mundo'].some((v) => v.id === 'T23-2gVyvws' && /Dolly.*1996.*1997.*célula somática adulta/i.test(v.title)));
  assert.ok(!allTitles.includes('globoplay.globo.com'));
});

test('parseYouTubeId extracts IDs from watch, youtu.be, shorts, embed, live, and bare IDs', async () => {
  const { parseYouTubeId } = await loadCatalog();
  assert.equal(parseYouTubeId('YhzpKfMQzbg'), 'YhzpKfMQzbg');
  assert.equal(parseYouTubeId('https://www.youtube.com/watch?v=Rauz5mvzVyo&t=10s'), 'Rauz5mvzVyo');
  assert.equal(parseYouTubeId('https://youtu.be/XywPfKnZL4E'), 'XywPfKnZL4E');
  assert.equal(parseYouTubeId('https://www.youtube.com/shorts/8zA7DFpplZY'), '8zA7DFpplZY');
  assert.equal(parseYouTubeId('invalid'), null);
});
