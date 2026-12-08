const fs = require('node:fs');
const path = require('node:path');

const APP_DIR = path.join(__dirname, '../..');
const cache = new Map();

function bundleToDataUrl(absPath) {
  const realPath = path.resolve(absPath);
  if (cache.has(realPath)) return cache.get(realPath);

  let src = fs.readFileSync(realPath, 'utf8');
  const dir = path.dirname(realPath);

  src = src.replace(
    /((?:import|export)\s+[\s\S]*?\s+from\s+)(['"])(\.[^'"]+)\2/g,
    (full, prefix, quote, spec) => {
      const cleanSpec = spec.split('?')[0];
      const target = path.resolve(dir, cleanSpec);
      const dataUrl = bundleToDataUrl(target);
      return `${prefix}${quote}${dataUrl}${quote}`;
    }
  );

  const dataUrl = 'data:text/javascript;base64,' + Buffer.from(src).toString('base64');
  cache.set(realPath, dataUrl);
  return dataUrl;
}

async function loadEsm(relPath) {
  const absPath = path.resolve(APP_DIR, relPath);
  return import(bundleToDataUrl(absPath));
}

module.exports = { loadEsm };
