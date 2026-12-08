import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { loadEsm } = require('../tests/helpers/load-esm.cjs');

const APP_DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

function legacyNormalize(raw) {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function legacySearch(tapes, query) {
  const q = legacyNormalize(query);
  const terms = q ? q.split(' ').filter(Boolean) : [];
  const results = [];
  for (const tape of tapes) {
    for (let index = 0; index < (tape.videos || []).length; index++) {
      const item = tape.videos[index];
      if (terms.length > 0) {
        const hay = legacyNormalize(`${item.title} ${item.tags || ''} ${tape.label} ${tape.labelEn || ''} ${item.decade || ''} ${item.kind || ''}`);
        if (!terms.every((t) => hay.includes(t))) continue;
      }
      results.push({ tape, item, index });
    }
  }
  return results;
}

function loadSemanticScorer() {
  const modelDir = path.join(APP_DIR, 'models/static-mrl-multilingual-v1-d256-int8');
  const dataDir = path.join(APP_DIR, 'data');
  const manifest = JSON.parse(fs.readFileSync(path.join(modelDir, 'model-manifest.json'), 'utf8'));
  const idxJson = JSON.parse(fs.readFileSync(path.join(dataDir, 'semantic-index.json'), 'utf8'));
  const vocabLines = fs.readFileSync(path.join(modelDir, 'vocab.txt'), 'utf8').split(/\r?\n/);
  const vocab = new Map();
  for (let i = 0; i < vocabLines.length; i++) if (vocabLines[i]) vocab.set(vocabLines[i], i);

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
    for (let d = 0; d < dim; d++) { mean[d] /= ids.length; normSq += mean[d] * mean[d]; }
    const norm = Math.sqrt(normSq);
    if (norm > 1e-12) for (let d = 0; d < dim; d++) mean[d] /= norm;
    return mean;
  }

  return function scoreQuery(text) {
    const t0 = performance.now();
    const qv = encode(text);
    const map = new Map();
    for (let i = 0; i < n; i++) {
      const base = i * dim;
      let dot = 0;
      for (let d = 0; d < dim; d++) dot += qv[d] * catalogVecs[base + d];
      if (dot >= 0.24) map.set(idxJson.ids[i], dot);
    }
    return { map, ms: performance.now() - t0 };
  };
}

const { DEFAULT_VHS_TAPES } = await loadEsm('js/catalog.js');
const { searchCatalog } = await loadEsm('js/search-engine.js');
const scoreSemantic = loadSemanticScorer();

// Warm up WeakMap item index once
searchCatalog(DEFAULT_VHS_TAPES, 'senna');

const QUERIES = [
  'sena',
  'airton sena',
  'lulla',
  'presidente lula',
  'lula',
  'célula',
  'poltica',
  'roqui santeiro',
  'silvo santos',
  'inteligencia artifical',
  'piloto brasileiro de fórmula um',
  'clonagem de animal em laboratorio',
  'atentado terrorista nas olimpiadas',
  'crescimento economico e fabricas na asia',
  'como trocar pneu de bicicleta'
];

console.log('| Consulta | Antiga (hits / topo) | Nova Lexical+Entidades (hits / topo / ms) | Nova Híbrida+IA (hits / topo / ms sem) |');
console.log('| --- | --- | --- | --- |');

for (const q of QUERIES) {
  const oldHits = legacySearch(DEFAULT_VHS_TAPES, q);
  const tLex0 = performance.now();
  const lexOut = searchCatalog(DEFAULT_VHS_TAPES, q);
  const lexMs = (performance.now() - tLex0).toFixed(2);

  const sem = scoreSemantic(q);
  const hybOut = searchCatalog(DEFAULT_VHS_TAPES, q, { semanticScores: sem.map });

  const oldTop = oldHits[0]?.item?.title?.slice(0, 36) || '-';
  const lexTop = lexOut.results[0]?.item?.title?.slice(0, 36) || '-';
  const hybTop = hybOut.results[0]?.item?.title?.slice(0, 36) || '-';

  console.log(
    `| ${q} | ${oldHits.length} (${oldTop}) | ${lexOut.total} (${lexTop}) [${lexMs} ms] | ${hybOut.total} (${hybTop}) [${sem.ms.toFixed(2)} ms] |`
  );
}
