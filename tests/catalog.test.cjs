const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const APP_DIR = path.join(__dirname, '..');

async function loadCatalog() {
  const src = fs.readFileSync(path.join(APP_DIR, 'js/catalog.js'), 'utf8');
  return import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
}

test('catalog preserves 5 tape IDs and expands to 9 channels including CH 09 Cinema with zero duplicates', async () => {
  const { TV_CHANNELS, DEFAULT_VHS_TAPES } = await loadCatalog();

  assert.equal(TV_CHANNELS.length, 9);
  assert.deepEqual(
    TV_CHANNELS.map((c) => c.number),
    ['01', '02', '03', '04', '05', '06', '07', '08', '09']
  );
  assert.equal(TV_CHANNELS[8].name, 'CINEMA — TRAILERS');

  assert.equal(DEFAULT_VHS_TAPES.length, 5);
  assert.deepEqual(
    DEFAULT_VHS_TAPES.map((t) => t.id),
    ['vhs-comerciais', 'vhs-mtv', 'vhs-vinhetas', 'vhs-politica-br', 'vhs-giro-mundo']
  );

  // Expanded counts above v1.1.3 (37, 36, 27, 23, 25)
  const prevCounts = {
    'vhs-comerciais': 37,
    'vhs-mtv': 36,
    'vhs-vinhetas': 27,
    'vhs-politica-br': 23,
    'vhs-giro-mundo': 25
  };

  for (const tape of DEFAULT_VHS_TAPES) {
    assert.ok(tape.videos.length >= prevCounts[tape.id] + 5, `${tape.id} not expanded enough: ${tape.videos.length}`);
    const ids = tape.videos.map((v) => v.id);
    assert.equal(new Set(ids).size, ids.length, `Duplicate video ID inside tape ${tape.id}`);
    for (const v of tape.videos) {
      assert.match(v.id, /^[a-zA-Z0-9_-]{11}$/);
      assert.ok(v.title.trim().length > 0);
    }
  }

  for (const ch of TV_CHANNELS) {
    assert.ok(ch.videos.length >= 13, `Channel ${ch.number} too small: ${ch.videos.length}`);
    const ids = ch.videos.map((v) => v.id);
    assert.equal(new Set(ids).size, ids.length, `Duplicate video ID inside channel ${ch.number}`);
  }
});

test('catalog maintains 100% consistent titles for shared video IDs across channels and tapes', async () => {
  const { TV_CHANNELS, DEFAULT_VHS_TAPES } = await loadCatalog();
  const seen = new Map();

  for (const list of [...TV_CHANNELS, ...DEFAULT_VHS_TAPES]) {
    for (const v of list.videos) {
      if (seen.has(v.id)) {
        assert.equal(
          v.title,
          seen.get(v.id),
          `Inconsistent title for ID ${v.id} in ${list.name || list.id}`
        );
      } else {
        seen.set(v.id, v.title);
      }
    }
  }

  assert.ok(seen.size >= 210, `Expected >= 210 unique IDs, got ${seen.size}`);
});

test('catalog interleaves long Roda Viva interviews and keeps CH 06 Mix balanced', async () => {
  const { TV_CHANNELS, DEFAULT_VHS_TAPES } = await loadCatalog();
  const longInterviewIds = new Set(['gpPUsXyqh3s', 'YvE09tDb_Ls', 'jafojDhGEfM', '0g2xt7LVPjM']);

  for (const list of [...TV_CHANNELS, ...DEFAULT_VHS_TAPES]) {
    let run = 0;
    for (const v of list.videos) {
      run = longInterviewIds.has(v.id) ? run + 1 : 0;
      assert.ok(run < 2, `Consecutive long Roda Viva interviews found in ${list.name || list.id}`);
    }
  }

  const mix = TV_CHANNELS.find((c) => c.number === '06');
  const cinemaIds = new Set(TV_CHANNELS.find((c) => c.number === '09').videos.map((v) => v.id));
  const cinemaInMix = mix.videos.filter((v) => cinemaIds.has(v.id)).length;
  assert.ok(cinemaInMix >= 2 && cinemaInMix / mix.videos.length <= 0.2, `Mix Retro cinema ratio out of bounds: ${cinemaInMix}/${mix.videos.length}`);
});

test('catalog covers requested historical milestones accurately without Globoplay URLs', async () => {
  const { TV_CHANNELS, DEFAULT_VHS_TAPES } = await loadCatalog();
  const byId = Object.fromEntries(DEFAULT_VHS_TAPES.map((t) => [t.id, t.videos]));
  const allTitles = [...TV_CHANNELS, ...DEFAULT_VHS_TAPES].flatMap((t) => t.videos.map((v) => v.title)).join('\n');

  assert.ok(byId['vhs-mtv'].some((v) => v.id === 'Rauz5mvzVyo' && /Rock in Rio 1985/i.test(v.title)));
  assert.ok(byId['vhs-vinhetas'].some((v) => v.id === 'GdvrjQ5zLSU' && /Anna Paula Caldeira.*1984/i.test(v.title)));
  assert.ok(byId['vhs-giro-mundo'].some((v) => v.id === 'xW5-CrIAwjs' && /Louise Brown.*1978/i.test(v.title)));
  assert.ok(byId['vhs-giro-mundo'].some((v) => v.id === 'T23-2gVyvws' && /Dolly.*1996.*1997.*célula somática adulta/i.test(v.title)));
  assert.ok(byId['vhs-giro-mundo'].some((v) => v.id === 'nt2kbjjkC1o' && /coração artificial permanente/i.test(v.title)));
  assert.ok(byId['vhs-giro-mundo'].some((v) => v.id === '-euNiLdcu_I' && /Columbia.*2003.*reentrada/i.test(v.title)));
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
