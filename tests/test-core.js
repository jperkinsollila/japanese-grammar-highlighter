// Shared test logic: used by tests/run-tests.js (Node) and tests/test-page.html (browser).
//
// Each supported rule has tests.match (sentences that must produce a highlight for that #)
// and tests.miss (near-misses that must not). In a match sentence, 【...】 marks the exact
// expected highlight. A discontinuous pattern uses one bracket per piece:
// "【まだ】食べ【ていない】" expects the highlight pieces まだ…ていない.

import { compileRules, analyzeText, resolveMatches } from '../src/core/engine.js';
import { compilePatterns } from '../src/core/patterns.js';

const BRACKETS = /【([^】]*)】/g;

export function parseExample(src) {
  const pieces = [];
  let plain = '';
  let last = 0;
  let m;
  BRACKETS.lastIndex = 0;
  while ((m = BRACKETS.exec(src))) {
    plain += src.slice(last, m.index);
    pieces.push(m[1]);
    plain += m[1];
    last = m.index + m[0].length;
  }
  plain += src.slice(last);
  return { plain, expected: pieces.length ? pieces.join('…') : null };
}

function segText(text, m) {
  return m.segs.map(([a, b]) => text.slice(a, b)).join('…');
}

export function runAllTests(rulesFile, tokenize, { only, patternsFile } = {}) {
  const compiled = compileRules(rulesFile);
  const patterns = patternsFile ? compilePatterns(patternsFile) : null;
  const byId = new Map(compiled.map((r) => [r.id, r]));
  if (patterns) for (const p of patterns.list) byId.set(p.id, p);
  // Tests treat every supported point as active, so overlap resolution is exercised fully.
  const analyze = (text) => resolveMatches(analyzeText(compiled, tokenize, text, null, patterns), byId);
  const results = [];
  const problems = validateRulesFile(rulesFile, patternsFile);
  for (const [id, rule] of Object.entries(rulesFile.rules)) {
    if (only && !only.includes(id)) continue;
    if (!rule.supported) {
      results.push({ id, rule, status: rule.movedTo ? 'moved' : 'stub', failures: [] });
      continue;
    }
    const failures = [];
    const tests = rule.tests || {};
    const match = tests.match || [];
    const miss = tests.miss || [];
    if (match.length < 3) failures.push(`needs ≥3 match examples (has ${match.length})`);
    if (miss.length < 1) failures.push('needs ≥1 near-miss example');
    for (const ex of match) {
      const { plain, expected } = parseExample(ex);
      const ms = analyze(plain).filter((m) => m.id === id);
      if (!ms.length) {
        failures.push(`no match: ${plain}  ⟶ ${describe(compiled, tokenize, plain)}`);
      } else if (expected && !ms.some((m) => segText(plain, m) === expected)) {
        failures.push(`span: ${plain}  expected 【${expected}】 got ${ms.map((m) => '【' + segText(plain, m) + '】').join(' ')}`);
      }
    }
    for (const ex of miss) {
      const { plain } = parseExample(ex);
      const ms = analyze(plain).filter((m) => m.id === id);
      if (ms.length) failures.push(`false hit: ${plain}  got ${ms.map((m) => '【' + segText(plain, m) + '】').join(' ')}`);
    }
    results.push({ id, rule, status: failures.length ? 'fail' : 'pass', failures });
  }
  if (patterns) {
    const particleIds = new Set(Object.values(patternsFile.particleRules || {}));
    for (const p of patternsFile.patterns) {
      if (only && !only.includes(p.id)) continue;
      results.push({ id: p.id, rule: { ...p, pattern: p.surfaces.join(' / ') }, status: 'pass', failures: [] });
      const failures = results[results.length - 1].failures;
      const t = p.tests || {};
      if ((t.match || []).length < 3) failures.push(`needs ≥3 match examples (has ${(t.match || []).length})`);
      if ((t.miss || []).length < 1) failures.push('needs ≥1 near-miss example');
      for (const ex of t.match || []) {
        const { plain, expected } = parseExample(ex);
        const all = analyze(plain);
        const ms = all.filter((m) => m.id === p.id);
        if (!ms.length) { failures.push(`no match: ${plain}  ⟶ ${describe(compiled, tokenize, plain)}`); continue; }
        if (expected && !ms.some((m) => segText(plain, m) === expected)) failures.push(`span: ${plain}  expected 【${expected}】 got ${ms.map((m) => '【' + segText(plain, m) + '】').join(' ')}`);
        // the single particles inside the pattern must not show separately
        for (const m of ms) {
          const inner = all.filter((o) => particleIds.has(o.id) && o.start >= m.start && o.end <= m.end);
          if (inner.length) failures.push(`single particle(s) #${inner.map((o) => o.id).join(', #')} still shown inside 【${segText(plain, m)}】 in ${plain}`);
        }
      }
      for (const ex of t.miss || []) {
        const { plain } = parseExample(ex);
        const ms = analyze(plain).filter((m) => m.id === p.id);
        if (ms.length) failures.push(`false hit: ${plain}  got ${ms.map((m) => '【' + segText(plain, m) + '】').join(' ')}`);
      }
      for (const [ex, want] of t.meanings || []) {
        const { plain, expected } = parseExample(ex);
        const m = analyze(plain).find((x) => x.id === p.id && (!expected || segText(plain, x) === expected));
        if (!m) { failures.push(`meaning check: no match in ${plain}`); continue; }
        const shown = m.meanings.map((k) => p.meanings[k].text);
        const neg = want.startsWith('!');
        const needle = neg ? want.slice(1) : want;
        const has = shown.some((x) => x.includes(needle));
        if (has === neg) failures.push(`meaning: ${plain} ${neg ? 'should NOT show' : 'should show'} "${needle}"; shows: ${shown.join(' | ')}`);
      }
      if (failures.length) results[results.length - 1].status = 'fail';
    }
  }
  return { results, problems };
}

// Detected particle patterns for a sentence, with the meanings chosen for it (for demos).
export function describePatterns(rulesFile, patternsFile, tokenize, text) {
  const compiled = compileRules(rulesFile);
  const patterns = compilePatterns(patternsFile);
  const byId = new Map(compiled.map((r) => [r.id, r]));
  for (const p of patterns.list) byId.set(p.id, p);
  return resolveMatches(analyzeText(compiled, tokenize, text, null, patterns), byId).map((m) => {
    const p = patterns.byId.get(m.id);
    const r = rulesFile.rules[m.id];
    return { id: m.id, text: segText(text, m), pattern: !!p, label: p ? p.surfaces[0] : r.pattern, meanings: p ? m.meanings.map((k) => p.meanings[k].text) : [r.meaning] };
  });
}

// For failure messages: what *did* match, so a broken rule is easy to diagnose.
function describe(compiled, tokenize, plain) {
  const toks = tokenize(plain).map((k) => `${k.surface_form}[${k.basic_form}|${k.pos},${k.pos_detail_1}|${k.conjugated_form}]`).join(' ');
  return toks;
}

// Structural checks on grammar-rules.json (reported as failures by both runners).
export function validateRulesFile(rulesFile, patternsFile) {
  const problems = [];
  const pids = new Set();
  for (const p of (patternsFile && patternsFile.patterns) || []) {
    if (!p.id || /^\d+$/.test(p.id)) problems.push(`pattern "${p.id}": id must be a non-numeric string`);
    if (pids.has(p.id)) problems.push(`pattern "${p.id}": duplicate id`);
    pids.add(p.id);
    if (!p.surfaces || !p.surfaces.length) problems.push(`pattern "${p.id}": needs "surfaces"`);
    if (!p.meanings || !p.meanings.some((m) => !m.when)) problems.push(`pattern "${p.id}": needs at least one default meaning (no "when")`);
  }
  const ids = new Set([...Object.keys(rulesFile.rules), ...pids]);
  for (const [id, r] of Object.entries(rulesFile.rules)) {
    if (!/^[1-9]\d*$/.test(id)) problems.push(`#${id}: key must be a positive integer`);
    for (const k of ['level', 'pattern', 'meaning']) if (!r[k]) problems.push(`#${id}: missing "${k}"`);
    if (typeof r.supported !== 'boolean') problems.push(`#${id}: "supported" must be true or false`);
    if (r.supported && !r.seq && !r.alts) problems.push(`#${id}: supported rule needs "seq" or "alts"`);
    if (r.movedTo && !pids.has(r.movedTo)) problems.push(`#${id}: movedTo unknown pattern "${r.movedTo}"`);
    for (const x of r.subsumes || []) if (!ids.has(String(x))) problems.push(`#${id}: subsumes unknown #${x}`);
  }
  return problems;
}
