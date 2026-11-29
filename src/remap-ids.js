// Re-key grammar-rules.json to the # numbering in your grammar.csv.
//
//   node src/remap-ids.js path/to/grammar.csv            → dry run: prints the proposed mapping
//   node src/remap-ids.js path/to/grammar.csv --write    → rewrites src/grammar-rules.json
//
// Matching is by the Pattern cell (variants split on " / "), with Level and Meaning as
// tie-breakers (e.g. 〜が "subject" vs 〜が "but"). Every CSV row ends up with an entry:
// matched rows inherit the rule (matchers + tests), unmatched rows become
// "supported": false stubs. Rules that match no CSV row are kept under "unassigned" so no
// work is lost; move them by hand if the report shows a near miss.
// Cross-references in "subsumes" are renumbered too. A backup is written next to the file.
import { readFileSync, copyFileSync } from 'node:fs';
import { importGrammarCsv } from './runtime/stages.js';
import { readRules, writeRules, RULES_PATH } from './rules-io.js';

const [csvPath, ...flags] = process.argv.slice(2);
if (!csvPath) {
  console.error('usage: node src/remap-ids.js grammar.csv [--write]');
  process.exit(2);
}
const write = flags.includes('--write');

const norm = (s) => s.normalize('NFKC').replace(/[〜~～\s・]/g, '').replace(/[()（）]/g, '').toLowerCase();
const variants = (p) => String(p || '').split(/\s*[\/／]\s*/).map(norm).filter(Boolean);
const bigrams = (s) => { const out = new Set(); for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2)); if (s.length === 1) out.add(s); return out; };
const jaccard = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / (a.size + b.size - n || 1); };
const words = (s) => new Set(String(s || '').toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2));

function score(row, rule) {
  const rv = variants(row.pattern), uv = variants(rule.pattern);
  let s = 0;
  if (rv.some((v) => uv.includes(v))) s = 1;
  else if (rv.length && uv.length) s = 0.85 * jaccard(bigrams(rv.join('|')), bigrams(uv.join('|')));
  if (row.level && rule.level && row.level.toUpperCase() === rule.level.toUpperCase()) s += 0.05;
  const mw = words(row.meaning), rw = words(rule.meaning);
  if (mw.size && rw.size) s += 0.15 * jaccard(mw, rw);
  return s;
}

const { rows } = importGrammarCsv(readFileSync(csvPath, 'utf8'));
const data = readRules();
const oldRules = { ...data.rules, ...(data.unassigned || {}) };

const pairs = [];
for (const [newId, row] of Object.entries(rows)) {
  if (!row.pattern) continue;
  for (const [oldId, rule] of Object.entries(oldRules)) {
    const s = score(row, rule);
    if (s >= 0.55) pairs.push({ newId, oldId, s });
  }
}
pairs.sort((a, b) => b.s - a.s || (a.newId === a.oldId ? -1 : 1));
const newToOld = new Map();
const oldToNew = new Map();
for (const p of pairs) {
  if (newToOld.has(p.newId) || oldToNew.has(p.oldId)) continue;
  newToOld.set(p.newId, p);
  oldToNew.set(p.oldId, p.newId);
}

const out = {};
const report = [];
for (const [newId, row] of Object.entries(rows).sort((a, b) => a[0] - b[0])) {
  const p = newToOld.get(newId);
  if (p) {
    const rule = structuredClone(oldRules[p.oldId]);
    rule.pattern = row.pattern || rule.pattern;
    rule.meaning = row.meaning || rule.meaning;
    rule.level = row.level || rule.level;
    if (rule.subsumes) rule.subsumes = rule.subsumes.map((x) => oldToNew.get(String(x))).filter(Boolean);
    out[newId] = rule;
    report.push(`#${newId.padEnd(4)} ← rule #${p.oldId.padEnd(4)} ${p.s >= 1 ? '     ' : `(${p.s.toFixed(2)})`} ${row.pattern}${p.s < 1 ? `   ≈ ${oldRules[p.oldId].pattern}` : ''}`);
  } else {
    out[newId] = { level: row.level, pattern: row.pattern, meaning: row.meaning, supported: false, note: 'No rule yet (added by remap-ids from grammar.csv).' };
    report.push(`#${newId.padEnd(4)}   (no rule → stub)       ${row.pattern}`);
  }
}
const unassigned = {};
for (const [oldId, rule] of Object.entries(oldRules)) {
  if (!oldToNew.has(oldId)) unassigned[oldId] = { ...rule, subsumes: undefined };
}

console.log(report.join('\n'));
const supported = Object.values(out).filter((r) => r.supported).length;
console.log(`\n${Object.keys(out).length} CSV rows: ${newToOld.size} matched to rules (${supported} supported), ${Object.keys(out).length - newToOld.size} stubs.`);
console.log(`${Object.keys(unassigned).length} rules matched no CSV row` + (Object.keys(unassigned).length ? `: ${Object.entries(unassigned).map(([id, r]) => `#${id} ${r.pattern}`).join(', ')}` : '.'));

if (write) {
  copyFileSync(RULES_PATH, RULES_PATH.replace(/\.json$/, '.before-remap.json'));
  writeRules({ ...data, rules: out, unassigned: Object.keys(unassigned).length ? unassigned : undefined });
  console.log(`\nWrote ${RULES_PATH} (backup: grammar-rules.before-remap.json). Run: npm test && npm run build`);
} else {
  console.log('\nDry run. Re-run with --write to apply.');
}
