// Progress entries and the merge rule shared by local edits, cloud sync and backup import.
//
// A progress entry is { stage, updated_at }:
//   stage       'learn' | 'faint' | 'known' | 'none'
//   updated_at  ms timestamp of the user's own change, or null.
// Timestamps are only ever set by a real user action (tapping a stage, bulk set, CSV import,
// or the explicit "Claim existing selections" button). Never on install, load, defaults,
// migrations or updates. Entries written before sync existed are plain strings ("known");
// they read as { stage, updated_at: null }.
//
// Merge rule (per id): the newer updated_at wins; null/absent loses to any real timestamp;
// on an exact tie Known wins, then Faint, then Learn (so every device resolves a tie the
// same way). A null entry still fills a slot that is absent (backup restore), unstamped.

const RANK = { known: 3, faint: 2, learn: 1, none: 0 };

export function entryOf(v) {
  if (v == null) return null;
  if (typeof v === 'string') return { stage: v === 'off' ? 'known' : v, updated_at: null };
  return { stage: v.stage, updated_at: typeof v.updated_at === 'number' ? v.updated_at : null };
}

export function stageOfEntry(v) {
  const e = entryOf(v);
  return e ? e.stage : null;
}

function ts(e) {
  if (!e) return -2; // absent
  return e.updated_at == null ? -1 : e.updated_at; // null loses to any real timestamp
}

// Returns whichever of local / incoming should be kept (local on a full tie).
export function mergeEntry(local, incoming) {
  const a = entryOf(local);
  const b = entryOf(incoming);
  const ta = ts(a);
  const tb = ts(b);
  if (tb > ta) return b;
  if (tb < ta) return a;
  if (!a) return b;
  if (b && a.updated_at != null && (RANK[b.stage] || 0) > (RANK[a.stage] || 0)) return b;
  return a;
}

// progress map ← list of entries [{ id, stage?, known?, updated_at }]
export function mergeInto(progress, items) {
  const out = { ...progress };
  let changed = 0;
  for (const it of items) {
    if (!it || typeof it.id !== 'string' || !it.id) continue;
    const inc = fromWire(it);
    const before = entryOf(out[it.id]);
    const win = mergeEntry(out[it.id], inc);
    if (win && (!before || win.stage !== before.stage || win.updated_at !== before.updated_at)) {
      out[it.id] = win;
      changed++;
    }
  }
  return { progress: out, changed };
}

// Wire format: { id, known: 0|1, stage, updated_at }. Only real timestamps are sent.
export function toWire(progress) {
  const items = [];
  for (const [id, v] of Object.entries(progress || {})) {
    const e = entryOf(v);
    if (!e || e.updated_at == null) continue;
    items.push({ id, known: e.stage === 'known' ? 1 : 0, stage: e.stage, updated_at: e.updated_at });
  }
  return items;
}

export function fromWire(it) {
  const stage = it.stage && RANK[it.stage] !== undefined ? it.stage : it.known ? 'known' : 'learn';
  const t = Number(it.updated_at);
  return { stage, updated_at: Number.isFinite(t) && t > 0 ? t : null };
}

// A user toggle: always a fresh timestamp (un-marking included; never a delete).
export function stamp(stage, now = Date.now()) {
  return { stage, updated_at: now };
}

// Entries with no timestamp (selections made before sync existed).
export function unclaimed(progress) {
  return Object.entries(progress || {}).filter(([, v]) => entryOf(v).updated_at == null).map(([id]) => id);
}

// ---- manual JSON backup ----
export function exportBackup(progress, now = Date.now()) {
  const items = Object.entries(progress || {}).map(([id, v]) => ({ id, ...entryOf(v) }));
  return { format: 'jgh-progress', version: 1, exportedAt: now, items };
}

// Import keeps the file's timestamps (never stamps new ones) and merges with the same rule.
export function importBackup(progress, json) {
  const data = typeof json === 'string' ? JSON.parse(json) : json;
  if (!data || data.format !== 'jgh-progress' || !Array.isArray(data.items)) throw new Error('Not a grammar highlighter backup file.');
  const items = data.items.map((it) => ({ id: it.id, stage: it.stage, known: it.stage === 'known' ? 1 : 0, updated_at: it.updated_at ?? null }));
  return mergeInto(progress, items);
}
