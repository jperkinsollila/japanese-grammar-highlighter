// Runs dist/grammar-highlighter.user.js inside a normal page (no Violentmonkey needed).
// Provides GM_* shims backed by localStorage. When served by tests/serve.js the dictionary
// comes from ../node_modules/kuromoji/dict/; otherwise from jsDelivr like the real script.
(function () {
  const params = new URLSearchParams(location.search);
  const KEY = 'jgh-harness:';
  const defaults = window.JGH_HARNESS_DEFAULTS || {};
  window.GM_getValue = (k, d) => {
    const v = localStorage.getItem(KEY + k);
    if (v !== null) return JSON.parse(v);
    return k in defaults ? defaults[k] : d;
  };
  window.GM_setValue = (k, v) => localStorage.setItem(KEY + k, JSON.stringify(v));
  window.GM_addValueChangeListener = () => 0;
  window.GM_registerMenuCommand = (name, fn) => {
    const b = document.createElement('button');
    b.textContent = name;
    b.className = 'harness-menu';
    b.onclick = fn;
    (document.getElementById('harness-menu') || document.body).append(b);
  };
  const localDict = params.get('dict') !== 'cdn' && location.protocol.startsWith('http');
  window.GM_xmlhttpRequest = (o) => {
    let url = o.url;
    if (localDict) url = url.replace('https://cdn.jsdelivr.net/npm/kuromoji@0.1.2/dict/', new URL('../node_modules/kuromoji/dict/', location.href).href);
    window.__gmRequests = (window.__gmRequests || 0) + 1;
    fetch(url, { method: o.method || 'GET', headers: o.headers, body: o.data }).then(async (r) => {
      if (o.responseType === 'json') {
        const text = await r.text();
        let data = null; try { data = JSON.parse(text); } catch (e) { /* not JSON */ }
        o.onload({ status: r.status, response: data, responseText: text });
        return;
      }
      const buf = await r.arrayBuffer();
      o.onprogress && o.onprogress({ loaded: buf.byteLength });
      o.onload({ status: r.status, response: buf });
    }, () => o.onerror && o.onerror());
  };
  window.jghHarnessReset = () => {
    Object.keys(localStorage).filter((k) => k.startsWith(KEY)).forEach((k) => localStorage.removeItem(k));
    location.reload();
  };
  const s = document.createElement('script');
  s.src = new URL('../dist/grammar-highlighter.user.js', document.currentScript.src).href;
  document.head.append(s);
})();
