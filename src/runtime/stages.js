import { stageOfEntry } from '../core/sync.js';

// CSV import and stage → highlight mapping. Pure functions (unit-tested in Node).

// RFC 4180-style CSV: quoted fields, "" escapes, CRLF/LF, optional BOM.
export function parseCsv(text) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = [];
  let row = [];
  let field = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else q = false;
      } else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim() !== ''));
}

const HEADER_ALIASES = {
  id: ['#', 'id', 'no', 'no.', 'number'],
  level: ['level', 'jlpt'],
  pattern: ['pattern', 'grammar'],
  meaning: ['meaning', 'english'],
  stage: ['stage', 'status'],
};

export const STAGES = ['confirmed', 'heard', 'caught', 'automatic', 'cold', 'unknown', ''];

// Returns { rows: {id: {stage, pattern, meaning, level}}, warnings: [] }
export function importGrammarCsv(text) {
  const table = parseCsv(text);
  if (!table.length) throw new Error('The CSV file is empty.');
  const header = table[0].map((h) => h.trim().toLowerCase());
  const col = {};
  for (const [key, names] of Object.entries(HEADER_ALIASES)) {
    col[key] = header.findIndex((h) => names.includes(h));
  }
  if (col.id < 0) throw new Error('No "#" column found in the CSV header.');
  if (col.stage < 0) throw new Error('No "Stage" column found in the CSV header.');
  const rows = {};
  const warnings = [];
  for (let r = 1; r < table.length; r++) {
    const cells = table[r];
    const rawId = (cells[col.id] || '').trim();
    if (!rawId) continue;
    if (!/^\d+$/.test(rawId)) { warnings.push(`Row ${r + 1}: "#" is not a number ("${rawId}"), skipped.`); continue; }
    const id = String(parseInt(rawId, 10));
    let stage = (cells[col.stage] || '').trim().toLowerCase();
    if (!STAGES.includes(stage)) {
      warnings.push(`#${id}: unknown stage "${cells[col.stage]}", treated as no highlight.`);
      stage = 'unknown';
    }
    if (rows[id]) warnings.push(`#${id} appears more than once; the last row wins.`);
    rows[id] = {
      stage,
      pattern: col.pattern >= 0 ? (cells[col.pattern] || '').trim() : '',
      meaning: col.meaning >= 0 ? (cells[col.meaning] || '').trim() : '',
      level: col.level >= 0 ? (cells[col.level] || '').trim() : '',
    };
  }
  return { rows, warnings };
}

export function parseIdList(text) {
  const ids = new Set();
  for (const part of String(text || '').split(/[\s,、，;]+/)) {
    const m = /^#?(\d+)(?:-(\d+))?$/.exec(part.trim());
    if (!m) continue;
    const a = parseInt(m[1], 10);
    const b = m[2] ? parseInt(m[2], 10) : a;
    for (let i = Math.min(a, b); i <= Math.max(a, b) && i - a < 500; i++) ids.add(String(i));
  }
  return ids;
}

// In-script progress values (what the popup / grammar list buttons set).
export const LEARN = 'learn';   // strong colour
export const FAINT = 'faint';   // faint underline
export const KNOWN = 'known';   // you know it: no highlight
export const NONE = 'none';     // not studying: no highlight

// Effective stage of one grammar point: a choice made in the script wins; otherwise the
// optional CSV stage (Confirmed/Heard → learn, Caught → faint, Automatic → known);
// otherwise the default for untouched points (settings.defaultStage, normally Learn).
export function effectiveStage(settings, id) {
  return chosenStage(settings, id) || settings.defaultStage || LEARN;
}

// The stage the user actually chose (in the script or via the CSV), or null when the point is
// untouched and just follows the default.
export function chosenStage(settings, id) {
  const p = stageOfEntry((settings.progress || {})[id]); // { stage, updated_at } or legacy string
  if (p) return p;
  const row = (settings.csvRows || {})[id];
  if (!row) return null;
  if (row.stage === 'confirmed' || row.stage === 'heard') return LEARN;
  if (row.stage === 'caught') return FAINT;
  if (row.stage === 'automatic') return KNOWN;
  return NONE;
}

// Per-level progress table for the settings panel, worked out from the rule list itself
// (listRules() rows: { id, level, supported, particle }), so new points are counted as added.
// Rows N5…N1, particle patterns, Total. Only detectable points count; the rest are reported
// as `notDetectable`. Columns count the chosen stage: known / faint / learn, and "not set"
// for untouched points (and ones set to off), so each row adds up to its total.
export const PROGRESS_ROWS = ['N5', 'N4', 'N3', 'N2', 'N1', 'particles'];
export function levelProgress(settings, rules) {
  const blank = () => ({ total: 0, known: 0, faint: 0, learn: 0, unset: 0 });
  const rows = new Map(PROGRESS_ROWS.map((k) => [k, blank()]));
  const total = blank();
  let notDetectable = 0;
  for (const r of rules) {
    if (!r.supported) { notDetectable++; continue; }
    const row = rows.get(r.particle ? 'particles' : r.level);
    if (!row) continue;
    const st = chosenStage(settings, r.id);
    const col = st === KNOWN ? 'known' : st === FAINT ? 'faint' : st === LEARN ? 'learn' : 'unset';
    for (const x of [row, total]) { x.total++; x[col]++; }
  }
  return { rows: PROGRESS_ROWS.map((key) => ({ key, ...rows.get(key) })), total, notDetectable };
}

// Fixed colour per point: numbered points use # mod palette, particle patterns a hash of
// their id, so marking other points never changes a point's colour.
export function colorIndex(id, n) {
  if (/^\d+$/.test(id)) return Number(id) % n;
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % n;
}

// Which rules to highlight and how. Returns { strong: [ids sorted], faint: Set, colorOf: Map }
// allIds: every grammar point that exists (untouched ones take the default stage).
export function computeActive(settings, paletteSize, allIds = []) {
  const strong = new Set();
  const faint = new Set();
  const ids = new Set([...allIds, ...Object.keys(settings.csvRows || {}), ...Object.keys(settings.progress || {})]);
  for (const id of ids) {
    const st = effectiveStage(settings, id);
    if (st === LEARN) strong.add(id);
    else if (st === FAINT && settings.caughtUnderline) faint.add(id);
  }
  const sorted = [...strong].sort((a, b) => (+a || 1e9) - (+b || 1e9) || (a < b ? -1 : 1));
  // Colour is tied to the # itself, so marking other points never changes a point's colour.
  const colorOf = new Map(sorted.map((id) => [id, colorIndex(id, paletteSize)]));
  return { strong: sorted, faint, colorOf };
}

export const DEFAULT_SETTINGS = {
  enabled: true,
  caughtUnderline: true,
  showButton: true,
  defaultStage: 'learn', // stage of points you haven't marked: 'learn' or 'none'
  progress: {}, // { "29": { stage: "known", updated_at: 1733… | null } } — only user actions stamp
  sync: null, // { url, token, lastSyncAt, lastError } — optional cloud sync
  csvRows: {}, // optional CSV import
  csvInfo: null, // { name, importedAt, count }
};
