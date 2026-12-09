const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { loadEsm } = require('./helpers/load-esm.cjs');

const APP_DIR = path.join(__dirname, '..');

function loadSemanticVectorsFromFiles() {
  const modelDir = path.join(APP_DIR, 'models/static-mrl-multilingual-v1-d256-int8');
  const dataDir = path.join(APP_DIR, 'data');
  const manifest = JSON.parse(fs.readFileSync(path.join(modelDir, 'model-manifest.json'), 'utf8'));
  const idxJson = JSON.parse(fs.readFileSync(path.join(dataDir, 'semantic-index.json'), 'utf8'));
  const vocabLines = fs.readFileSync(path.join(modelDir, 'vocab.txt'), 'utf8').split(/\r?\n/);
  const vocab = new Map();
  for (let i = 0; i < vocabLines.length; i++) {
    if (vocabLines[i]) vocab.set(vocabLines[i], i);
  }
  const scalesBuf = fs.readFileSync(path.join(modelDir, 'scales.f32'));
  const embBuf = fs.readFileSync(path.join(modelDir, 'embeddings.int8'));
  const idxBinBuf = fs.readFileSync(path.join(dataDir, 'semantic-index.bin'));

  const embScales = new Float32Array(scalesBuf.buffer, scalesBuf.byteOffset, scalesBuf.byteLength / 4);
  const embMatrix = new Int8Array(embBuf.buffer, embBuf.byteOffset, embBuf.byteLength);

  const dim = manifest.dim;
  const n = idxJson.videoCount;
  const idxInt8 = new Int8Array(idxBinBuf.buffer, idxBinBuf.byteOffset, n * dim);
  const idxScales = new Float32Array(idxBinBuf.buffer, idxBinBuf.byteOffset + n * dim, n);
  const catalogVecs = new Float32Array(n * dim);
  for (let i = 0; i < n; i++) {
    const s = idxScales[i];
    const base = i * dim;
    for (let d = 0; d < dim; d++) catalogVecs[base + d] = idxInt8[base + d] * s;
  }

  function stripAccents(str) {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function basicTokenize(text) {
    const clean = stripAccents(String(text || '').toLowerCase());
    const out = [];
    let buf = '';
    for (const ch of clean) {
      if (/\s/u.test(ch) || /\p{C}/u.test(ch)) {
        if (buf) { out.push(buf); buf = ''; }
      } else if (/[\p{P}\p{S}]/u.test(ch)) {
        if (buf) { out.push(buf); buf = ''; }
        out.push(ch);
      } else {
        buf += ch;
      }
    }
    if (buf) out.push(buf);
    return out;
  }
  function encode(text) {
    const ids = [];
    for (const tok of basicTokenize(text)) {
      let start = 0;
      const subIds = [];
      let bad = false;
      while (start < tok.length) {
        let end = tok.length;
        let cur = null;
        while (start < end) {
          const sub = (start > 0 ? '##' : '') + tok.slice(start, end);
          const found = vocab.get(sub);
          if (found !== undefined) { cur = found; break; }
          end -= 1;
        }
        if (cur === null) { bad = true; break; }
        subIds.push(cur);
        start = end;
      }
      if (bad) ids.push(manifest.unkTokenId);
      else for (const id of subIds) ids.push(id);
    }
    const mean = new Float32Array(dim);
    if (!ids.length) return mean;
    for (const id of ids) {
      const s = embScales[id];
      const off = id * dim;
      for (let d = 0; d < dim; d++) mean[d] += embMatrix[off + d] * s;
    }
    let normSq = 0;
    for (let d = 0; d < dim; d++) {
      mean[d] /= ids.length;
      normSq += mean[d] * mean[d];
    }
    const norm = Math.sqrt(normSq);
    if (norm > 1e-12) for (let d = 0; d < dim; d++) mean[d] /= norm;
    return mean;
  }

  function scoreQuery(text) {
    const qv = encode(text);
    const map = new Map();
    for (let i = 0; i < n; i++) {
      const base = i * dim;
      let dot = 0;
      for (let d = 0; d < dim; d++) dot += qv[d] * catalogVecs[base + d];
      if (dot >= 0.24) map.set(idxJson.ids[i], dot);
    }
    return map;
  }

  return { manifest, idxJson, scoreQuery };
}

test('Senna / sena / airton sena match Ayrton Senna and NEVER match Senado', async () => {
  const { DEFAULT_VHS_TAPES } = await loadEsm('js/catalog.js');
  const { searchCatalog, normalizeSearchText } = await loadEsm('js/search-engine.js');

  for (const q of ['senna', 'sena', 'airton sena']) {
    const out = searchCatalog(DEFAULT_VHS_TAPES, q);
    assert.ok(out.results.length >= 4, `Expected >=4 Senna results for "${q}", got ${out.results.length}`);
    assert.ok(out.results.some((r) => r.item.id === 'gpPUsXyqh3s'), `"${q}" should find Roda Viva Ayrton Senna`);
    assert.ok(!out.results.some((r) => /senado/i.test(r.item.title)), `"${q}" must NEVER match Senado`);
  }
});

test('Lula disambiguation: Presidente Lula prioritizes politics, Lula offers groups, Celula never matches Lula', async () => {
  const { DEFAULT_VHS_TAPES } = await loadEsm('js/catalog.js');
  const { searchCatalog, normalizeSearchText } = await loadEsm('js/search-engine.js');

  // "lulla" typo finds Lula
  const lulla = searchCatalog(DEFAULT_VHS_TAPES, 'lulla');
  assert.ok(lulla.results.some((r) => r.item.id === 'Igg170gb_ZI'));

  // "presidente lula" prioritizes political videos ahead of "Zóio de Lula"
  const presLula = searchCatalog(DEFAULT_VHS_TAPES, 'presidente lula');
  assert.ok(presLula.results.length >= 3);
  assert.ok(presLula.results[0].entityIds.includes('ent-lula-politica'));
  const zoioIdx = presLula.results.findIndex((r) => r.item.id === 'HzbOhR_b0XM');
  assert.ok(zoioIdx === -1 || zoioIdx > 2, 'Zóio de Lula must not outrank political Lula videos');

  // Ambiguous "lula" includes both politics and music AND produces disambiguation groups
  const ambig = searchCatalog(DEFAULT_VHS_TAPES, 'lula');
  assert.ok(ambig.results.some((r) => r.item.id === 'Igg170gb_ZI'));
  assert.ok(ambig.results.some((r) => r.item.id === 'HzbOhR_b0XM'));
  assert.ok(ambig.groups.some((g) => g.entityId === 'ent-lula-politica'));
  assert.ok(ambig.groups.some((g) => g.entityId === 'ent-zoio-de-lula'));

  // "celula" / "célula" finds active Dolly / cellphones, NEVER Lula (and reserve Dolly only when includeReserve=true)
  const cel = searchCatalog(DEFAULT_VHS_TAPES, 'célula');
  assert.ok(cel.results.some((r) => r.item.id === 'uzJytEuCQ78'));
  assert.ok(!cel.results.some((r) => /\blula\b/.test(normalizeSearchText(r.item.title)) || r.entityIds.includes('ent-lula-politica') || r.entityIds.includes('ent-zoio-de-lula')));
  const celRes = searchCatalog(DEFAULT_VHS_TAPES, 'célula', { includeReserve: true });
  assert.ok(celRes.results.some((r) => r.item.id === 'T23-2gVyvws' && r.isReserve));
});

test('Typo tolerance, case/accents/punctuation, and Tape 8 politics precision', async () => {
  const { DEFAULT_VHS_TAPES } = await loadEsm('js/catalog.js');
  const { searchCatalog, normalizeSearchText } = await loadEsm('js/search-engine.js');

  const pol = searchCatalog(DEFAULT_VHS_TAPES, 'Poltica!!!');
  assert.ok(pol.results.length >= 5);
  assert.ok(!pol.results.some((r) => r.item.id === 'HzbOhR_b0XM'), 'Zóio de Lula must not match politica');
  assert.ok(!pol.results.some((r) => r.item.id === '3esZkmffbOI'), 'China industrialization must not match politica just from Tape 8 name');

  assert.ok(searchCatalog(DEFAULT_VHS_TAPES, 'inteligencia artifical').results.some((r) => r.item.id === 'SkX6MKU9gAQ'));
  assert.ok(searchCatalog(DEFAULT_VHS_TAPES, 'ROQUI SANTEIRO').results.some((r) => r.item.id === 'MJ5S5GIESdY'));
  assert.ok(searchCatalog(DEFAULT_VHS_TAPES, 'silvo santos').results.some((r) => r.item.id === '4uJ1k5r5-0o' || /silvio santos/i.test(r.item.title)));
  assert.ok(searchCatalog(DEFAULT_VHS_TAPES, 'CHAVES!!!').results.some((r) => r.item.id === '1OUHVBhzb54'));
  for (const sq of ['shoptime', 'shop time', 'shopt time']) {
    const sh = searchCatalog(DEFAULT_VHS_TAPES, sq);
    assert.ok(sh.results.some((r) => r.item.id === 'E9mXAwwcq0k'), `"${sq}" must find Shoptime`);
    assert.ok(sh.results.some((r) => r.item.id === '7evezvSei70'), `"${sq}" must find Shoptime Infoshop`);
  }
});

test('Empty query, no-match query, dedup by ID, reserve exclusion, custom tapes, and exact playback ID', async () => {
  const { DEFAULT_VHS_TAPES } = await loadEsm('js/catalog.js');
  const { searchCatalog, resolveVideoPlaybackTarget } = await loadEsm('js/search-engine.js');

  const empty = searchCatalog(DEFAULT_VHS_TAPES, '   ');
  assert.equal(empty.queryNormalized, '');
  assert.ok(empty.results.length > 0);

  const none = searchCatalog(DEFAULT_VHS_TAPES, 'zxqwyplm');
  assert.equal(none.results.length, 0);

  // Deduplication by ID even when a video is in two tapes
  const customTapes = [{
    id: 'custom-user-1',
    label: 'Minha Seleção Especial',
    custom: true,
    videos: [
      { id: 'gpPUsXyqh3s', title: 'Roda Viva — Ayrton Senna (1986, TV Cultura)' },
      { id: '99999999999', title: 'Vídeo Pessoal de Família 1995' }
    ]
  }];
  const dedup = searchCatalog([...DEFAULT_VHS_TAPES, ...customTapes], 'ayrton senna', { limit: 100 });
  const sennaIds = dedup.results.map((r) => r.item.id);
  assert.equal(new Set(sennaIds).size, sennaIds.length, 'Results must be deduplicated by video ID');
  const rodaViva = dedup.results.find((r) => r.item.id === 'gpPUsXyqh3s');
  assert.equal(rodaViva.destinations.length, 2, 'Should track multiple tape destinations');

  // Custom tape video searchable without inventing metadata
  const customHit = searchCatalog([...DEFAULT_VHS_TAPES, ...customTapes], 'familia 1995');
  assert.equal(customHit.results.length, 1);
  assert.equal(customHit.results[0].item.id, '99999999999');

  // Reserve videos excluded by default
  const defRes = searchCatalog(DEFAULT_VHS_TAPES, 'jerry lewis', { includeReserve: false });
  assert.ok(!defRes.results.some((r) => r.item.id === 'bewXLpN8wxc'));
  const withRes = searchCatalog(DEFAULT_VHS_TAPES, 'jerry lewis', { includeReserve: true });
  assert.ok(withRes.results.some((r) => r.item.id === 'bewXLpN8wxc' && r.isReserve));

  // Playback target resolution returns exact index of videoId (never index 0 by mistake)
  const target = resolveVideoPlaybackTarget(DEFAULT_VHS_TAPES, {
    tapeId: 'vhs-esporte',
    videoId: 'gpPUsXyqh3s',
    isReserve: false
  });
  assert.ok(target);
  assert.equal(target.video.id, 'gpPUsXyqh3s');
  assert.notEqual(target.index, 0);
});

test('Real local semantic embeddings find natural Portuguese queries without title words & reject unrelated queries', async () => {
  const { DEFAULT_VHS_TAPES } = await loadEsm('js/catalog.js');
  const { searchCatalog, normalizeSearchText } = await loadEsm('js/search-engine.js');
  const { SEARCH_INDEX_HASH } = await loadEsm('js/search-data.js');
  const { manifest, idxJson, scoreQuery } = loadSemanticVectorsFromFiles();

  assert.equal(manifest.modelId, idxJson.modelId);
  assert.equal(manifest.tokenizer, idxJson.tokenizer);
  assert.equal(idxJson.catalogHash, SEARCH_INDEX_HASH);

  // Natural query with words not all present in title
  const semScores1 = scoreQuery('piloto brasileiro de fórmula um');
  const res1 = searchCatalog(DEFAULT_VHS_TAPES, 'piloto brasileiro de fórmula um', { semanticScores: semScores1 });
  assert.ok(res1.results.slice(0, 5).some((r) => /ayrton senna/i.test(r.item.title)));

  const semScores2 = scoreQuery('clonagem de animal em laboratorio');
  const res2 = searchCatalog(DEFAULT_VHS_TAPES, 'clonagem de animal em laboratorio', { semanticScores: semScores2 });
  assert.ok(res2.results.slice(0, 3).some((r) => /ovelha dolly/i.test(r.item.title)));

  // Unrelated query must return 0 results even with semantic scores enabled
  const semScoresNone = scoreQuery('como trocar pneu de bicicleta');
  const resNone = searchCatalog(DEFAULT_VHS_TAPES, 'como trocar pneu de bicicleta', { semanticScores: semScoresNone });
  assert.equal(resNone.results.length, 0);

  // Parity check: JS encoder matches precomputed Python vector for exact catalog document text (cosine > 0.999)
  const { VIDEO_META } = await loadEsm('js/catalog.js');
  const { VIDEO_ENRICHMENT, SEARCH_ENTITIES } = await loadEsm('js/search-data.js');
  const sampleId = 'gpPUsXyqh3s';
  const meta = VIDEO_META[sampleId];
  const enr = VIDEO_ENRICHMENT[sampleId];
  const entLabels = enr.entityIds.map((eid) => SEARCH_ENTITIES[eid]?.labelPt || '').join(' ');
  const doc = `${meta.title}. ${meta.tags || ''}. ${entLabels}. ${enr.subjects.join(' ')}. ${enr.summary}`;
  const parityMap = scoreQuery(doc);
  assert.ok((parityMap.get(sampleId) || 0) > 0.999, `Expected Python/JS embedding parity > 0.999, got ${parityMap.get(sampleId)}`);
});

test('Semantic client & worker handle unsupported, loading, error, and incompatible index gracefully', async () => {
  const { createSemanticClient } = await loadEsm('js/semantic-client.js');

  // Unsupported environment (no Worker global)
  const prevWorker = global.Worker;
  delete global.Worker;
  const unsupportedClient = createSemanticClient();
  assert.equal(unsupportedClient.getState().status, 'unsupported');

  // Mock Worker for loading -> incompatible -> error transitions
  let posted = [];
  let onMsg = null;
  global.Worker = class MockWorker {
    constructor() {}
    addEventListener(ev, fn) { if (ev === 'message') onMsg = fn; }
    postMessage(m) { posted.push(m); }
    terminate() {}
  };

  const client = createSemanticClient({ expectedCatalogHash: 'expected-hash' });
  client.enable();
  assert.equal(client.getState().status, 'loading');
  assert.equal(posted[0].type, 'INIT');

  onMsg({ data: { type: 'INCOMPATIBLE', reason: 'model-index-mismatch' } });
  assert.equal(client.getState().status, 'incompatible');

  // Error state
  const errClient = createSemanticClient();
  errClient.enable();
  onMsg({ data: { type: 'ERROR', message: 'offline' } });
  assert.equal(errClient.getState().status, 'error');

  if (prevWorker) global.Worker = prevWorker;
  else delete global.Worker;
});
