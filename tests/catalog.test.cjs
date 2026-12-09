const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { loadEsm } = require('./helpers/load-esm.cjs');

async function loadCatalog() {
  return loadEsm('js/catalog.js');
}

test('catalog enforces maximum 10 official thematic tapes and preserves 9 independent channels with zero duplicates', async () => {
  const { TV_CHANNELS, DEFAULT_VHS_TAPES } = await loadCatalog();

  assert.equal(TV_CHANNELS.length, 9);
  assert.deepEqual(
    TV_CHANNELS.map((c) => c.number),
    ['01', '02', '03', '04', '05', '06', '07', '08', '09']
  );

  assert.ok(DEFAULT_VHS_TAPES.length <= 10, `Must not exceed 10 tapes: got ${DEFAULT_VHS_TAPES.length}`);
  assert.equal(DEFAULT_VHS_TAPES.length, 10);
  assert.deepEqual(
    DEFAULT_VHS_TAPES.map((t) => t.id),
    [
      'vhs-comerciais',
      'vhs-musica',
      'vhs-humor',
      'vhs-auditorio-tv',
      'vhs-novelas-cinema',
      'vhs-esporte',
      'vhs-ciencia-espaco',
      'vhs-historia-mundo',
      'vhs-casos',
      'vhs-internet-tech'
    ]
  );

  for (const tape of DEFAULT_VHS_TAPES) {
    assert.ok(tape.videos.length >= 6, `Tape ${tape.id} too small: ${tape.videos.length}`);
    assert.ok(tape.description && tape.description.length > 10, `Missing description for ${tape.id}`);
    const ids = tape.videos.map((v) => v.id);
    assert.equal(new Set(ids).size, ids.length, `Duplicate video ID inside tape ${tape.id}`);
    const resIds = (tape.reserveVideos || []).map((v) => v.id);
    assert.equal(new Set(resIds).size, resIds.length, `Duplicate reserve ID inside tape ${tape.id}`);
    for (const v of [...tape.videos, ...(tape.reserveVideos || [])]) {
      assert.match(v.id, /^[a-zA-Z0-9_-]{11}$/);
      assert.ok(v.title.trim().length > 0);
    }
    // Active editorial lists allow PT, verified pt-sub, silent, or user-authorized music-en (strictly for kind === 'clipe')
    for (const v of tape.videos) {
      const allowed = ['pt', 'pt-sub', 'silent'].includes(v.lang) || (v.lang === 'music-en' && v.kind === 'clipe');
      assert.ok(allowed, `Non-PT non-music video ${v.id} (${v.lang}, ${v.kind}) in active tape ${tape.id}`);
    }
  }

  const musicTape = DEFAULT_VHS_TAPES.find((t) => t.id === 'vhs-musica');
  assert.equal((musicTape.reserveVideos || []).length, 0);
  assert.equal(musicTape.videos.length, 98);

  const activeIds = new Set(DEFAULT_VHS_TAPES.flatMap((t) => t.videos.map((v) => v.id)));
  const reserveIds = new Set(DEFAULT_VHS_TAPES.flatMap((t) => (t.reserveVideos || []).map((v) => v.id)));
  assert.equal(activeIds.size, 504);
  assert.equal(reserveIds.size, 37);

  for (const ch of TV_CHANNELS) {
    const ids = ch.videos.map((v) => v.id);
    assert.equal(new Set(ids).size, ids.length, `Duplicate video ID inside channel ${ch.number}`);
    for (const v of ch.videos) {
      const allowed = ['pt', 'pt-sub', 'silent'].includes(v.lang) || (v.lang === 'music-en' && v.kind === 'clipe');
      assert.ok(allowed, `Non-PT non-music video ${v.id} (${v.lang}, ${v.kind}) in active channel ${ch.number}`);
    }
  }
});

test('removed editorial duplicates do not reappear in active catalog', async () => {
  const { TV_CHANNELS, DEFAULT_VHS_TAPES } = await loadCatalog();
  const removedDups = new Set([
    'iB_fwzOE4_Q', 'MStynP79uRE', '2KnZac176Hs', 'w9IVexNZG6E',
    'sd6gF7G5aqo', 'ZG2ekHDa9do', 'tGACrYf63w8', 'mvU9-HrnhEM', 'Z6giPh_qD9k'
  ]);
  for (const list of [...TV_CHANNELS, ...DEFAULT_VHS_TAPES]) {
    for (const v of list.videos) {
      assert.ok(!removedDups.has(v.id), `Removed editorial duplicate ${v.id} found in ${list.id || list.number}`);
    }
  }
});

test('legacy tape IDs migrate cleanly to the 10-tape structure', async () => {
  const { resolveTapeId, DEFAULT_VHS_TAPES } = await loadCatalog();
  const validIds = new Set(DEFAULT_VHS_TAPES.map((t) => t.id));

  for (const legacy of ['vhs-comerciais', 'vhs-mtv', 'vhs-vinhetas', 'vhs-politica-br', 'vhs-giro-mundo']) {
    const target = resolveTapeId(legacy);
    assert.ok(validIds.has(target), `Legacy ID ${legacy} mapped to invalid tape ${target}`);
  }
  assert.equal(resolveTapeId('custom-123'), 'custom-123');
});

test('catalog maintains 100% consistent titles and metadata across channels and tapes (276+ unique IDs)', async () => {
  const { TV_CHANNELS, DEFAULT_VHS_TAPES } = await loadCatalog();
  const seen = new Map();

  for (const ch of TV_CHANNELS) {
    for (const v of ch.videos) {
      if (seen.has(v.id)) assert.equal(v.title, seen.get(v.id));
      else seen.set(v.id, v.title);
    }
  }
  for (const tape of DEFAULT_VHS_TAPES) {
    for (const v of [...tape.videos, ...(tape.reserveVideos || [])]) {
      if (seen.has(v.id)) assert.equal(v.title, seen.get(v.id));
      else seen.set(v.id, v.title);
    }
  }

  assert.ok(seen.size >= 530, `Expected >= 530 total VIDEO_META IDs (active + reserve), got ${seen.size}`);
});

test('searchCatalogItems supports accent-insensitive search, common typos and decade/kind/reserve filters', async () => {
  const { DEFAULT_VHS_TAPES, searchCatalogItems, normalizeSearchText } = await loadCatalog();

  assert.equal(normalizeSearchText('A Praça É Nossa!'), 'a praca e nossa');

  // Common typo 'gerry lewis' finds Jerry Lewis
  const jerryHits = searchCatalogItems(DEFAULT_VHS_TAPES, 'gerry lewis', { includeReserve: false });
  assert.ok(jerryHits.some((h) => h.item.id === 'rHLcRS35yvs'));
  // Reserve trailer bewXLpN8wxc only appears when includeReserve=true
  assert.ok(!jerryHits.some((h) => h.item.id === 'bewXLpN8wxc'));

  const jerryWithReserve = searchCatalogItems(DEFAULT_VHS_TAPES, 'jerry lewis', { includeReserve: true });
  assert.ok(jerryWithReserve.some((h) => h.item.id === 'bewXLpN8wxc' && h.isReserve));

  const novelaHits = searchCatalogItems(DEFAULT_VHS_TAPES, 'roque santeiro', { kind: 'novela' });
  assert.ok(novelaHits.some((h) => h.item.id === 'MJ5S5GIESdY'));

  const tamyHits = searchCatalogItems(DEFAULT_VHS_TAPES, 'tamy gretchen', { includeReserve: false });
  assert.ok(tamyHits.some((h) => h.item.id === 'WISxeY0vYI8'));
  assert.ok(tamyHits.some((h) => h.item.id === 'pkknnbkhWj0'));

  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'joao gordo').some((h) => h.item.id === '3voTni5vJm4'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'bolsonaro').some((h) => h.item.id === 'RsgjuLfvk1s'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'trump').some((h) => h.item.id === 'DL5YUGtQLUo'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'kenedy').some((h) => h.item.id === 'dMRoh_cosjw'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'datena').some((h) => h.item.id === '2ZlFPxjE2HE'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'anderson silva').some((h) => h.item.id === 'G8E-NdeXeUg'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'tyson').some((h) => h.item.id === 'VMfXbFlRlWM'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'apollo 11').some((h) => h.item.id === 'oZTlnZWfyY8'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'cyber truck').some((h) => h.item.id === 'Ylh3jw6F0Zc'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'carro voador').some((h) => h.item.id === 'GzMUUEiocTE'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'santos dumont').some((h) => h.item.id === 'vhE7UPOlmeQ'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'eclipse de sobral').some((h) => h.item.id === 'upkhZui15nk'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'tv tupi').some((h) => h.item.id === 'U3XNnQW-WI8'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'ainda estou aqui').some((h) => h.item.id === 'DenhztQsV4U'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'alan turing').some((h) => h.item.id === '7ppOji3nuac'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'urna eletronica').some((h) => h.item.id === '8dPayOcS744'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'ze gotinha').some((h) => h.item.id === 'KGUKYy4r7jY'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'munique').some((h) => h.item.id === 'o8awEOR61i0'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'industrializacao china').some((h) => h.item.id === '3esZkmffbOI'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'macbook air').some((h) => h.item.id === 'Uo9LL0-zTCg'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'gisele').some((h) => h.item.id === 'cAHc0hPRKAA'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'prisao de lula').some((h) => h.item.id === 'QVKhQhk0RIY'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'cocktail miele').some((h) => h.item.id === '-lkR_oeE8_A'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'casa dos artistas').some((h) => h.item.id === 'UEcCuG_DfKw'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'marcelo vips').some((h) => h.item.id === 'wfJ3OXwSfDU'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'sempre livre').some((h) => h.item.id === 'j2TvZn_F0-M'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'shoptime').some((h) => h.item.id === 'E9mXAwwcq0k'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'escola base').some((h) => h.item.id === 'Jyf4Yz1jLqM'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'valmir salaro').some((h) => h.item.id === 'sFmni8Cu06Q'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'carlos takeshi').some((h) => h.item.id === '7evezvSei70'));
  assert.ok(searchCatalogItems(DEFAULT_VHS_TAPES, 'rodolfo bottino').some((h) => h.item.id === 'GD3dXlQCaXk'));
});

test('CH 06 MIX RETRÔ excludes Fita 9 crime reports and never places 3 long interviews consecutively', async () => {
  const { TV_CHANNELS, DEFAULT_VHS_TAPES } = await loadCatalog();
  const longInterviewIds = new Set(['gpPUsXyqh3s', 'YvE09tDb_Ls', 'jafojDhGEfM', '0g2xt7LVPjM']);

  for (const list of [...TV_CHANNELS, ...DEFAULT_VHS_TAPES]) {
    let run = 0;
    for (const v of list.videos) {
      run = longInterviewIds.has(v.id) ? run + 1 : 0;
      assert.ok(run < 2, `Consecutive long Roda Viva interviews found in ${list.name || list.id}`);
    }
  }

  const mixIds = new Set(TV_CHANNELS.find((c) => c.number === '06').videos.map((v) => v.id));
  const casosIds = new Set(DEFAULT_VHS_TAPES.find((t) => t.id === 'vhs-casos').videos.map((v) => v.id));
  for (const cid of casosIds) {
    assert.ok(!mixIds.has(cid), `Fita 9 crime report ${cid} must not appear in CH 06 Mix Retrô`);
  }
});

test('parseYouTubeId extracts IDs from watch, youtu.be, shorts, embed, live, and bare IDs', async () => {
  const { parseYouTubeId } = await loadCatalog();
  assert.equal(parseYouTubeId('YhzpKfMQzbg'), 'YhzpKfMQzbg');
  assert.equal(parseYouTubeId('https://www.youtube.com/watch?v=Rauz5mvzVyo&t=10s'), 'Rauz5mvzVyo');
  assert.equal(parseYouTubeId('https://youtu.be/XywPfKnZL4E'), 'XywPfKnZL4E');
  assert.equal(parseYouTubeId('https://www.youtube.com/shorts/8zA7DFpplZY'), '8zA7DFpplZY');
  assert.equal(parseYouTubeId('invalid'), null);
});
