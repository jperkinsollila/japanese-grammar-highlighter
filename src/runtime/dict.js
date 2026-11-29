// kuromoji dictionary: downloaded once from jsDelivr, cached in IndexedDB, then offline.
//
// The files are kept gzip-compressed in IndexedDB (~18 MB) and inflated with the browser's
// native DecompressionStream on each page load, so nothing large runs in JavaScript.
// Note: IndexedDB is per site, so each site (reader.ttsu.app, syosetu, …) caches its own copy.

import DictionaryLoader from 'kuromoji/src/loader/DictionaryLoader.js';
import Tokenizer from 'kuromoji/src/Tokenizer.js';

export const DICT_VERSION = 'kuromoji-0.1.2';
export const DICT_BASE = 'https://cdn.jsdelivr.net/npm/kuromoji@0.1.2/dict/';
export const DICT_FILES = [
  'base.dat.gz', 'check.dat.gz', 'tid.dat.gz', 'tid_pos.dat.gz', 'tid_map.dat.gz', 'cc.dat.gz',
  'unk.dat.gz', 'unk_pos.dat.gz', 'unk_map.dat.gz', 'unk_char.dat.gz', 'unk_compat.dat.gz', 'unk_invoke.dat.gz',
];
// Approximate sizes, only used to show download progress before Content-Length arrives.
const APPROX_TOTAL = 17_800_000;

const DB_NAME = 'jgh-dictionary';
const STORE = 'files';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idb(db, mode, fn) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const store = tx.objectStore(STORE);
    const out = fn(store);
    tx.oncomplete = () => resolve(out && 'result' in out ? out.result : undefined);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

async function readCache(db) {
  const version = await idb(db, 'readonly', (s) => s.get('version'));
  if (version !== DICT_VERSION) return null;
  const files = {};
  for (const f of DICT_FILES) {
    const buf = await idb(db, 'readonly', (s) => s.get(f));
    if (!buf) return null;
    files[f] = buf;
  }
  return files;
}

async function writeCache(db, files) {
  await idb(db, 'readwrite', (s) => {
    for (const [k, v] of Object.entries(files)) s.put(v, k);
    s.put(DICT_VERSION, 'version');
  });
}

function download(url, onProgress) {
  return new Promise((resolve, reject) => {
    const gmXhr = typeof GM_xmlhttpRequest === 'function' ? GM_xmlhttpRequest
      : typeof GM !== 'undefined' && GM.xmlHttpRequest ? GM.xmlHttpRequest : null;
    if (gmXhr) {
      // GM_xmlhttpRequest bypasses page CSP / CORS. @connect cdn.jsdelivr.net is declared.
      gmXhr({
        method: 'GET', url, responseType: 'arraybuffer',
        onprogress: (e) => onProgress(e.loaded || 0),
        onload: (r) => (r.status >= 200 && r.status < 300 && r.response ? resolve(r.response) : reject(new Error(`HTTP ${r.status} for ${url}`))),
        onerror: () => reject(new Error('network error for ' + url)),
        ontimeout: () => reject(new Error('timeout for ' + url)),
      });
    } else {
      fetch(url).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
        return r.arrayBuffer();
      }).then(resolve, reject);
    }
  });
}

async function gunzip(buf) {
  const bytes = new Uint8Array(buf);
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return buf; // already inflated by the transport
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}

// Returns a kuromoji Tokenizer. `ui.progress(fraction)` / `ui.done()` drive the notice,
// and are only called when a download is actually needed.
export async function loadTokenizer(ui) {
  let db = null;
  let files = null;
  try {
    db = await openDb();
    files = await readCache(db);
  } catch (e) {
    console.warn('[grammar-highlighter] IndexedDB unavailable, dictionary will not be cached', e);
  }
  if (!files) {
    ui.progress(0);
    const loaded = {};
    files = {};
    let total = 0;
    for (const f of DICT_FILES) {
      files[f] = await download(DICT_BASE + f, (n) => {
        loaded[f] = n;
        total = Object.values(loaded).reduce((a, b) => a + b, 0);
        ui.progress(Math.min(0.99, total / APPROX_TOTAL));
      });
      loaded[f] = files[f].byteLength;
    }
    if (db) {
      try { await writeCache(db, files); } catch (e) { console.warn('[grammar-highlighter] could not cache dictionary', e); }
    }
    ui.done();
  }
  const inflated = {};
  await Promise.all(DICT_FILES.map(async (f) => { inflated[f] = await gunzip(files[f]); }));

  const loader = new DictionaryLoader('');
  loader.loadArrayBuffer = (file, cb) => {
    const name = file.split('/').pop();
    if (inflated[name]) cb(null, inflated[name]);
    else cb(new Error('missing dictionary file ' + name));
  };
  const dic = await new Promise((resolve, reject) => loader.load((err, d) => (err ? reject(err) : resolve(d))));
  return new Tokenizer(dic);
}

export async function clearDictionaryCache() {
  const db = await openDb();
  await idb(db, 'readwrite', (s) => s.clear());
}
