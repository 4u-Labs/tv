/**
 * Main-thread controller for TV Retrô's on-demand local semantic search Web Worker.
 */

export function createSemanticClient({
  workerUrl = './js/semantic-worker.js?v=2.5.3',
  expectedCatalogHash = null,
  onStateChange = () => {}
} = {}) {
  let worker = null;
  let status = typeof Worker === 'function' ? 'idle' : 'unsupported';
  let progressPct = 0;
  let metrics = { initMs: null, lastQueryMs: null, modelBytes: 28400431, fromCache: false };
  let errorMessage = '';
  let requestSeq = 0;
  const pendingQueries = new Map();

  function emit() {
    onStateChange(getState());
  }

  function getState() {
    return {
      status,
      progressPct,
      metrics: { ...metrics },
      errorMessage
    };
  }

  function ensureWorker() {
    if (worker || status === 'unsupported') return worker;
    try {
      worker = new Worker(workerUrl);
      worker.addEventListener('message', (e) => {
        const msg = e.data || {};
        if (msg.type === 'CACHE_STATUS') {
          if (msg.cached && status === 'idle') {
            enable();
          }
        } else if (msg.type === 'PROGRESS') {
          status = 'loading';
          progressPct = msg.pct || 0;
          emit();
        } else if (msg.type === 'READY') {
          status = 'ready';
          progressPct = 100;
          metrics = { ...metrics, ...(msg.metrics || {}) };
          emit();
        } else if (msg.type === 'INCOMPATIBLE') {
          status = 'incompatible';
          errorMessage = msg.reason || 'incompatible-index';
          emit();
        } else if (msg.type === 'ERROR') {
          status = 'error';
          errorMessage = msg.message || 'worker-error';
          emit();
        } else if (msg.type === 'RESULTS') {
          metrics.lastQueryMs = msg.queryMs ?? metrics.lastQueryMs;
          const cb = pendingQueries.get(msg.requestId);
          if (cb) {
            pendingQueries.delete(msg.requestId);
            const scoreMap = new Map(msg.scores || []);
            cb(scoreMap, msg.queryMs);
          }
        }
      });
      worker.addEventListener('error', (err) => {
        status = 'error';
        errorMessage = err?.message || 'worker-error';
        emit();
      });
    } catch (err) {
      status = 'unsupported';
      errorMessage = err?.message || 'worker-unsupported';
      emit();
    }
    return worker;
  }

  function checkCachedAndAutoInit() {
    const w = ensureWorker();
    if (!w) return;
    w.postMessage({ type: 'CHECK_CACHE' });
  }

  function enable() {
    if (status === 'ready' || status === 'loading' || status === 'unsupported') return;
    const w = ensureWorker();
    if (!w) return;
    status = 'loading';
    progressPct = 1;
    errorMessage = '';
    emit();
    w.postMessage({ type: 'INIT', expectedCatalogHash });
  }

  function query(text, cb) {
    if (status !== 'ready' || !worker || !text || !text.trim()) return 0;
    const id = ++requestSeq;
    // Keep only latest pending callback to avoid stale UI updates
    pendingQueries.clear();
    pendingQueries.set(id, cb);
    worker.postMessage({ type: 'QUERY', requestId: id, text });
    return id;
  }

  function dispose() {
    pendingQueries.clear();
    if (worker) {
      worker.terminate();
      worker = null;
    }
  }

  return {
    getState,
    checkCachedAndAutoInit,
    enable,
    query,
    dispose
  };
}
