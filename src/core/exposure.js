// Exposure tracking: how often each grammar point turns up in what you read.
//
// One encounter = one match the resolver keeps (as if every point were on Learn) in a sentence
// the highlighter analysed. It is deduplicated per calendar day on
// (page, sentence, point, n-th match of that point in the sentence), so re-renders, scrolling
// and reloads on the same day don't count twice; the same text on a later day does count.
//
// Storage is one log per device. Only that device ever writes its log, so syncing just copies
// logs around (the newer `rev` of a device's log wins) and the display sums all of them:
// syncing twice, or from both devices, can never double count or lose counts.
//
// Log shape (compact; 500+ points × a year of reading):
//   { v: 1, device: 'd…', rev: <int, +1 per write>, updated: <ms>, points: {
//       <id>: { t: total, d: { <day>: n, … last ~90 days }, f: firstDay, l: lastDay,
//               p: [page hash, …] (distinct pages), x: [[day, 'sentence'], … ≤ 3, newest last] } } }
// Days are local calendar days counted from 1970-01-01 (integers).

export const KEEP_DAYS = 90;
export const MAX_EXAMPLES = 3;
export const EXAMPLE_LEN = 80;
export const MAX_PAGES = 5000; // per point per device; beyond this new pages stop being added

export function dayNum(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

export function dayString(day) {
  return new Date(day * 86400000).toISOString().slice(0, 10);
}

// FNV-1a 32-bit → base36 (≤ 7 chars). Used for page identities and dedupe keys.
export function hash32(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}

// Page identity: origin + path + query (the #fragment is ignored). ttsu keeps the book id in
// the query, so one book is one "page"; chapters are told apart by their sentences.
export function pageKeyOf(loc) {
  return hash32(`${loc.origin}${loc.pathname}${loc.search}`);
}

export function newDeviceId() {
  const a = new Uint8Array(8);
  (globalThis.crypto || { getRandomValues: (x) => { for (let i = 0; i < x.length; i++) x[i] = Math.random() * 256; return x; } }).getRandomValues(a);
  return 'd' + [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function newLog(device) {
  return { v: 1, device, rev: 0, updated: 0, points: {} };
}

// Encounters in one analysed sentence. `resolved` are the sentence's matches after overlap
// resolution with every point shown, in any order. Returns [{ id, key }].
export function sentenceEvents(resolved, sentence, page, day) {
  const sorted = [...resolved].sort((a, b) => a.start - b.start || a.end - b.end);
  const nth = new Map();
  const out = [];
  for (const m of sorted) {
    const n = nth.get(m.id) || 0;
    nth.set(m.id, n + 1);
    out.push({ id: m.id, key: hash32(`${day}|${page}|${sentence}|${m.id}|${n}`) + '.' + hash32(`${m.id}|${n}|${sentence}`) });
  }
  return out;
}

// Seen-set for dedupe: only today's keys are kept.
export function freshSeen(seen, day) {
  return seen && seen.day === day ? seen : { day, keys: [] };
}

// Apply encounters to this device's log. `seen` is { day, keys: [] } and is updated in place.
// Events whose key is already in `seen` are skipped. Returns the number counted.
export function record(log, seen, events, { day, page, sentence }) {
  const keys = seen.keySet || (seen.keySet = new Set(seen.keys));
  let n = 0;
  for (const ev of events) {
    if (keys.has(ev.key)) continue;
    keys.add(ev.key);
    seen.keys.push(ev.key);
    const p = log.points[ev.id] || (log.points[ev.id] = { t: 0, d: {}, f: day, l: day, p: [], x: [] });
    p.t++;
    p.d[day] = (p.d[day] || 0) + 1;
    if (day < p.f) p.f = day;
    if (day > p.l) p.l = day;
    if (page && !p.p.includes(page) && p.p.length < MAX_PAGES) p.p.push(page);
    if (sentence) {
      const s = sentence.length > EXAMPLE_LEN ? sentence.slice(0, EXAMPLE_LEN - 1) + '…' : sentence;
      if (!p.x.some((e) => e[1] === s)) {
        p.x.push([day, s]);
        if (p.x.length > MAX_EXAMPLES) p.x.shift();
      }
    }
    n++;
  }
  return n;
}

// Drop daily detail older than KEEP_DAYS (totals, first/last seen and pages are kept).
export function prune(log, today) {
  const cut = today - KEEP_DAYS;
  for (const p of Object.values(log.points)) {
    for (const d of Object.keys(p.d)) if (+d < cut) delete p.d[d];
  }
  return log;
}

// Remote logs from a sync reply: keep the newer rev per device, never our own device.
export function mergeRemote(remotes, incoming, ownDevice) {
  const out = { ...(remotes || {}) };
  let changed = 0;
  for (const log of incoming || []) {
    if (!log || typeof log.device !== 'string' || log.device === ownDevice || !log.points) continue;
    const cur = out[log.device];
    if (!cur || (log.rev || 0) > (cur.rev || 0)) { out[log.device] = log; changed++; }
  }
  return { remotes: out, changed };
}

// Combined view across devices for one point id list. Sums counts, unions pages, takes the
// earliest first / latest last seen and the newest examples.
export function combine(logs, today) {
  const from30 = today - 29;
  const out = new Map();
  for (const log of logs) {
    if (!log || !log.points) continue;
    for (const [id, p] of Object.entries(log.points)) {
      let c = out.get(id);
      if (!c) { c = { total: 0, last30: 0, first: null, last: null, pages: new Set(), examples: [] }; out.set(id, c); }
      c.total += p.t || 0;
      for (const [d, n] of Object.entries(p.d || {})) if (+d >= from30 && +d <= today) c.last30 += n;
      if (p.f != null && (c.first == null || p.f < c.first)) c.first = p.f;
      if (p.l != null && (c.last == null || p.l > c.last)) c.last = p.l;
      for (const h of p.p || []) c.pages.add(h);
      for (const e of p.x || []) c.examples.push(e);
    }
  }
  for (const c of out.values()) {
    const seen = new Set();
    c.examples = c.examples.sort((a, b) => b[0] - a[0]).filter((e) => !seen.has(e[1]) && seen.add(e[1])).slice(0, MAX_EXAMPLES).map((e) => e[1]);
    c.pages = c.pages.size;
  }
  return out;
}

export const EMPTY_STATS = Object.freeze({ total: 0, last30: 0, first: null, last: null, pages: 0, examples: [] });

// Rows for the stats view / export: every point, including ones never seen.
// points: [{ id, level, pattern, status }]
export function statsRows(points, combined) {
  return points.map((pt) => {
    const c = combined.get(pt.id) || EMPTY_STATS;
    return { ...pt, total: c.total, last30: c.last30, first: c.first, last: c.last, pages: c.pages, examples: c.examples };
  });
}

function csvCell(v) {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows) {
  const head = ['id', 'level', 'pattern', 'status', 'total', 'last_30_days', 'first_seen', 'last_seen', 'distinct_pages', 'examples'];
  const lines = [head.join(',')];
  for (const r of rows) {
    lines.push([r.id, r.level, r.pattern, r.status, r.total, r.last30, r.first == null ? '' : dayString(r.first), r.last == null ? '' : dayString(r.last), r.pages, (r.examples || []).join(' | ')].map(csvCell).join(','));
  }
  return lines.join('\n') + '\n';
}

// Light shape check for logs that arrive from storage or the network.
export function validLog(log) {
  return !!log && typeof log === 'object' && typeof log.device === 'string' && log.device.length <= 64 &&
    Number.isSafeInteger(log.rev || 0) && log.points && typeof log.points === 'object';
}
