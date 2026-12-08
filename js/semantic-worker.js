/**
 * Dedicated Web Worker for local semantic search in TV Retrô.
 * Model: sentence-transformers/static-similarity-mrl-multilingual-v1 (256d INT8, Apache-2.0)
 * Runs 100% locally in the browser; caches assets in exclusive bucket 'tv-retro-ai-v1'.
 */

const AI_CACHE_NAME = 'tv-retro-ai-v1';
const MODEL_BASE = '../models/static-mrl-multilingual-v1-d256-int8/';
const DATA_BASE = '../data/';

let state = {
  ready: false,
  vocab: null,
  unkId: 100,
  dim: 256,
  embMatrix: null, // Int8Array (vocabSize * dim)
  embScales: null, // Float32Array (vocabSize)
  catalogIds: null, // string[]
  catalogVecs: null // Float32Array (N * dim)
};

function stripAccents(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function basicTokenize(text) {
  const clean = stripAccents(String(text || '').toLowerCase());
  const out = [];
  let buf = '';
  for (const ch of clean) {
    if (/\s/u.test(ch) || /\p{C}/u.test(ch)) {
      if (buf) {
        out.push(buf);
        buf = '';
      }
    } else if (/[\p{P}\p{S}]/u.test(ch)) {
      if (buf) {
        out.push(buf);
        buf = '';
      }
      out.push(ch);
    } else {
      buf += ch;
    }
  }
  if (buf) out.push(buf);
  return out;
}

function wordpieceTokenize(text, vocab, unkId) {
  const tokens = basicTokenize(text);
  const ids = [];
  for (const tok of tokens) {
    if (tok.length > 100) {
      ids.push(unkId);
      continue;
    }
    let start = 0;
    const subIds = [];
    let bad = false;
    while (start < tok.length) {
      let end = tok.length;
      let cur = null;
      while (start < end) {
        const sub = (start > 0 ? '##' : '') + tok.slice(start, end);
        const found = vocab.get(sub);
        if (found !== undefined) {
          cur = found;
          break;
        }
        end -= 1;
      }
      if (cur === null) {
        bad = true;
        break;
      }
      subIds.push(cur);
      start = end;
    }
    if (bad) ids.push(unkId);
    else for (const id of subIds) ids.push(id);
  }
  return ids;
}

function encodeQuery(text) {
  const ids = wordpieceTokenize(text, state.vocab, state.unkId);
  const dim = state.dim;
  const mean = new Float32Array(dim);
  if (!ids.length) return mean;

  for (const id of ids) {
    const scale = state.embScales[id];
    const offset = id * dim;
    for (let d = 0; d < dim; d++) {
      mean[d] += state.embMatrix[offset + d] * scale;
    }
  }
  const invN = 1 / ids.length;
  let normSq = 0;
  for (let d = 0; d < dim; d++) {
    mean[d] *= invN;
    normSq += mean[d] * mean[d];
  }
  const norm = Math.sqrt(normSq);
  if (norm > 1e-12) {
    for (let d = 0; d < dim; d++) mean[d] /= norm;
  }
  return mean;
}

async function fetchWithAiCache(url, onProgress = null) {
  let cache = null;
  try {
    if (typeof caches !== 'undefined') {
      cache = await caches.open(AI_CACHE_NAME);
      const hit = await cache.match(url);
      if (hit && hit.ok) {
        return { response: hit, fromCache: true };
      }
    }
  } catch {
    // Ignore CacheStorage restrictions
  }

  const res = await fetch(url, { credentials: 'same-origin' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} loading ${url}`);
  }

  if (!onProgress || !res.body || typeof res.body.getReader !== 'function') {
    if (cache) {
      try { await cache.put(url, res.clone()); } catch {}
    }
    return { response: res, fromCache: false };
  }

  const total = Number(res.headers.get('content-length')) || 0;
  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    onProgress(loaded, total);
  }
  const blob = new Blob(chunks, { type: res.headers.get('content-type') || 'application/octet-stream' });
  const bufferedRes = new Response(blob, {
    status: res.status,
    statusText: res.statusText,
    headers: res.headers
  });
  if (cache) {
    try { await cache.put(url, bufferedRes.clone()); } catch {}
  }
  return { response: bufferedRes, fromCache: false };
}

async function checkCachedStatus() {
  try {
    if (typeof caches === 'undefined') return false;
    const cache = await caches.open(AI_CACHE_NAME);
    const urls = [
      new URL(MODEL_BASE + 'model-manifest.json', self.location.href).href,
      new URL(MODEL_BASE + 'vocab.txt', self.location.href).href,
      new URL(MODEL_BASE + 'scales.f32', self.location.href).href,
      new URL(MODEL_BASE + 'embeddings.int8', self.location.href).href
    ];
    for (const u of urls) {
      const m = await cache.match(u);
      if (!m) return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function initModel(expectedCatalogHash) {
  const t0 = performance.now();
  const resolveUrl = (rel) => new URL(rel, self.location.href).href;

  const [manifestWrap, idxJsonWrap, idxBinWrap] = await Promise.all([
    fetchWithAiCache(resolveUrl(MODEL_BASE + 'model-manifest.json')),
    fetch(resolveUrl(DATA_BASE + 'semantic-index.json'), { credentials: 'same-origin' }).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status} semantic-index.json`);
      return { response: r, fromCache: false };
    }),
    fetch(resolveUrl(DATA_BASE + 'semantic-index.bin'), { credentials: 'same-origin' }).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status} semantic-index.bin`);
      return { response: r, fromCache: false };
    })
  ]);

  const manifest = await manifestWrap.response.json();
  const idxJson = await idxJsonWrap.response.json();

  if (
    manifest.modelId !== idxJson.modelId ||
    manifest.modelVariant !== idxJson.modelVariant ||
    manifest.modelVersion !== idxJson.modelVersion ||
    manifest.tokenizer !== idxJson.tokenizer ||
    manifest.dim !== idxJson.dim ||
    (expectedCatalogHash && idxJson.catalogHash !== expectedCatalogHash)
  ) {
    self.postMessage({
      type: 'INCOMPATIBLE',
      reason: 'model-index-mismatch'
    });
    return;
  }

  const embTotal = manifest.files?.['embeddings.int8']?.size || 27105024;
  self.postMessage({ type: 'PROGRESS', pct: 5, loadedBytes: 0, totalBytes: manifest.totalBytes });

  const [vocabWrap, scalesWrap] = await Promise.all([
    fetchWithAiCache(resolveUrl(MODEL_BASE + 'vocab.txt')),
    fetchWithAiCache(resolveUrl(MODEL_BASE + 'scales.f32'))
  ]);

  self.postMessage({ type: 'PROGRESS', pct: 12, loadedBytes: 0, totalBytes: manifest.totalBytes });

  const embWrap = await fetchWithAiCache(resolveUrl(MODEL_BASE + 'embeddings.int8'), (loaded, total) => {
    const denom = total || embTotal;
    const pct = Math.min(96, 12 + Math.round((loaded / denom) * 84));
    self.postMessage({ type: 'PROGRESS', pct, loadedBytes: loaded, totalBytes: manifest.totalBytes });
  });

  const [vocabText, scalesBuf, embBuf, idxBinBuf] = await Promise.all([
    vocabWrap.response.text(),
    scalesWrap.response.arrayBuffer(),
    embWrap.response.arrayBuffer(),
    idxBinWrap.response.arrayBuffer()
  ]);

  const vocabLines = vocabText.split(/\r?\n/);
  const vocab = new Map();
  for (let i = 0; i < vocabLines.length; i++) {
    const tok = vocabLines[i];
    if (tok) vocab.set(tok, i);
  }

  const dim = manifest.dim;
  const nVideos = idxJson.videoCount;
  const idxInt8Bytes = nVideos * dim;
  const idxInt8 = new Int8Array(idxBinBuf, 0, idxInt8Bytes);
  const idxScales = new Float32Array(idxBinBuf, idxInt8Bytes, nVideos);
  const catalogVecs = new Float32Array(nVideos * dim);
  for (let i = 0; i < nVideos; i++) {
    const s = idxScales[i];
    const base = i * dim;
    for (let d = 0; d < dim; d++) {
      catalogVecs[base + d] = idxInt8[base + d] * s;
    }
  }

  state = {
    ready: true,
    vocab,
    unkId: manifest.unkTokenId ?? 100,
    dim,
    embMatrix: new Int8Array(embBuf),
    embScales: new Float32Array(scalesBuf),
    catalogIds: idxJson.ids,
    catalogVecs
  };

  const initMs = Math.round(performance.now() - t0);
  self.postMessage({
    type: 'READY',
    metrics: {
      initMs,
      modelBytes: manifest.totalBytes,
      videoCount: nVideos,
      fromCache: Boolean(embWrap.fromCache)
    }
  });
}

function handleQuery(requestId, text) {
  if (!state.ready) return;
  const t0 = performance.now();
  const qVec = encodeQuery(text);
  const dim = state.dim;
  const n = state.catalogIds.length;
  const vecs = state.catalogVecs;
  const scores = [];

  for (let i = 0; i < n; i++) {
    const base = i * dim;
    let dot = 0;
    for (let d = 0; d < dim; d++) {
      dot += qVec[d] * vecs[base + d];
    }
    if (dot >= 0.24) {
      scores.push([state.catalogIds[i], Number(dot.toFixed(4))]);
    }
  }

  const queryMs = Number((performance.now() - t0).toFixed(2));
  self.postMessage({ type: 'RESULTS', requestId, scores, queryMs });
}

self.addEventListener('message', async (event) => {
  const msg = event.data || {};
  try {
    if (msg.type === 'CHECK_CACHE') {
      const cached = await checkCachedStatus();
      self.postMessage({ type: 'CACHE_STATUS', cached });
    } else if (msg.type === 'INIT') {
      await initModel(msg.expectedCatalogHash || null);
    } else if (msg.type === 'QUERY') {
      handleQuery(msg.requestId, msg.text || '');
    }
  } catch (err) {
    self.postMessage({
      type: 'ERROR',
      message: err?.message || 'Semantic worker error'
    });
  }
});
