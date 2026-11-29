// Dev helper: node tools/why.mjs "文" ... → tokens, raw matches and resolved matches.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { compileRules, analyzeText, resolveMatches } from '../src/core/engine.js';
const require = createRequire(import.meta.url);
const kuromoji = require('kuromoji');
const rules = JSON.parse(readFileSync(new URL('../src/grammar-rules.json', import.meta.url)));
const compiled = compileRules(rules);
const byId = new Map(compiled.map((r) => [r.id, r]));
kuromoji.builder({ dicPath: 'node_modules/kuromoji/dict' }).build((e, t) => {
  for (const s of process.argv.slice(2)) {
    const tok = (x) => t.tokenize(x);
    console.log('## ' + s);
    console.log('  ' + tok(s).map((k) => `${k.surface_form}[${k.basic_form}|${k.pos},${k.pos_detail_1},${k.pos_detail_2}|${k.conjugated_type}|${k.conjugated_form}]`).join(' '));
    const raw = analyzeText(compiled, tok, s);
    const res = new Set(resolveMatches(raw, byId));
    for (const m of raw) console.log(`  ${res.has(m) ? '✓' : '✗'} #${m.id} ${rules.rules[m.id].pattern}  【${m.segs.map(([a, b]) => s.slice(a, b)).join('…')}】`);
  }
});
