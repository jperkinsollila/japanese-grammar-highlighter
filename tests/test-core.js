// Shared test logic: used by tests/run-tests.js (Node) and tests/test-page.html (browser).
//
// Each supported rule has tests.match (sentences that must produce a highlight for that #)
// and tests.miss (near-misses that must not). In a match sentence, 【...】 marks the exact
// expected highlight. A discontinuous pattern uses one bracket per piece:
// "【まだ】食べ【ていない】" expects the highlight pieces まだ…ていない.

import { compileRules, analyzeText, resolveMatches } from '../src/core/engine.js';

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

export function runAllTests(rulesFile, tokenize, { only } = {}) {
  const compiled = compileRules(rulesFile);
  const byId = new Map(compiled.map((r) => [r.id, r]));
  // Tests treat every supported point as active, so overlap resolution is exercised fully.
  const analyze = (text) => resolveMatches(analyzeText(compiled, tokenize, text), byId);
  const results = [];
  const problems = validateRulesFile(rulesFile);
  for (const [id, rule] of Object.entries(rulesFile.rules)) {
    if (only && !only.includes(id)) continue;
    if (!rule.supported) {
      results.push({ id, rule, status: 'stub', failures: [] });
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
  return { results, problems };
}

// For failure messages: what *did* match, so a broken rule is easy to diagnose.
function describe(compiled, tokenize, plain) {
  const toks = tokenize(plain).map((k) => `${k.surface_form}[${k.basic_form}|${k.pos},${k.pos_detail_1}|${k.conjugated_form}]`).join(' ');
  return toks;
}

// Structural checks on grammar-rules.json (reported as failures by both runners).
export function validateRulesFile(rulesFile) {
  const problems = [];
  const ids = new Set(Object.keys(rulesFile.rules));
  for (const [id, r] of Object.entries(rulesFile.rules)) {
    if (!/^[1-9]\d*$/.test(id)) problems.push(`#${id}: key must be a positive integer`);
    for (const k of ['level', 'pattern', 'meaning']) if (!r[k]) problems.push(`#${id}: missing "${k}"`);
    if (typeof r.supported !== 'boolean') problems.push(`#${id}: "supported" must be true or false`);
    if (r.supported && !r.seq && !r.alts) problems.push(`#${id}: supported rule needs "seq" or "alts"`);
    for (const x of r.subsumes || []) if (!ids.has(String(x))) problems.push(`#${id}: subsumes unknown #${x}`);
  }
  return problems;
}
