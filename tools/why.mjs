// Dev helper: node tools/why.mjs "文" ... → tokens, raw matches and resolved matches
// (numbered rules and particle patterns; ✓ = shown, ✗ = hidden by a longer / subsuming match).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { compileRules, analyzeText, resolveMatches } from '../src/core/engine.js';
import { compilePatterns } from '../src/core/patterns.js';
const require = createRequire(import.meta.url);
const kuromoji = require('kuromoji');
const rules = JSON.parse(readFileSync(new URL('../src/grammar-rules.json', import.meta.url)));
const compiled = compileRules(rules);
const patterns = compilePatterns(JSON.parse(readFileSync(new URL('../src/particle-patterns.json', import.meta.url))));
const byId = new Map(compiled.map((r) => [r.id, r]));
for (const p of patterns.list) byId.set(p.id, p);
const label = (id) => (rules.rules[id] ? `#${id} ${rules.rules[id].pattern}` : `[${id}] ${patterns.byId.get(id).surfaces.join('/')}`);
kuromoji.builder({ dicPath: 'node_modules/kuromoji/dict' }).build((e, t) => {
  for (const s of process.argv.slice(2)) {
    const tok = (x) => t.tokenize(x);
    console.log('## ' + s);
    console.log('  ' + tok(s).map((k) => `${k.surface_form}[${k.basic_form}|${k.pos},${k.pos_detail_1},${k.pos_detail_2}|${k.conjugated_type}|${k.conjugated_form}]`).join(' '));
    const raw = analyzeText(compiled, tok, s, undefined, patterns);
    const res = new Set(resolveMatches(raw, byId));
    for (const m of raw) console.log(`  ${res.has(m) ? '✓' : '✗'} ${label(m.id)}  【${m.segs.map(([a, b]) => s.slice(a, b)).join('…')}】`);
  }
});
