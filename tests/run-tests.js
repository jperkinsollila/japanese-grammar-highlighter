// Node test runner:  node tests/run-tests.js [--only 1,2,3] [--quiet]
// Loads kuromoji with the dictionary from node_modules and runs every rule's examples.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { runAllTests } from './test-core.js';
import { runStageTests } from './stages-test.js';
import { runSyncTests } from './sync-test.js';
import { runExposureTests, runStoreTests, runDisplayEquivalence } from './exposure-test.js';

const require = createRequire(import.meta.url);
const kuromoji = require('kuromoji');
const here = path.dirname(fileURLToPath(import.meta.url));
const rulesFile = JSON.parse(readFileSync(path.join(here, '../src/grammar-rules.json'), 'utf8'));
const patternsFile = JSON.parse(readFileSync(path.join(here, '../src/particle-patterns.json'), 'utf8'));

const args = process.argv.slice(2);
const onlyIdx = args.indexOf('--only');
const only = onlyIdx >= 0 ? args[onlyIdx + 1].split(',').flatMap(expandRange) : null;
const quiet = args.includes('--quiet');

function expandRange(x) {
  const m = /^(\d+)-(\d+)$/.exec(x);
  if (x === 'patterns') return patternsFile.patterns.map((p) => p.id);
  if (!m) return [x];
  const out = [];
  for (let i = +m[1]; i <= +m[2]; i++) out.push(String(i));
  return out;
}

const dicPath = path.join(path.dirname(require.resolve('kuromoji/package.json')), 'dict');
const stageFails = runStageTests();
console.log(stageFails.length ? 'FAIL CSV/stage tests\n     ' + stageFails.join('\n     ') : 'PASS CSV/stage tests');
const syncFails = await runSyncTests();
console.log(syncFails.length ? 'FAIL sync tests\n     ' + syncFails.join('\n     ') : 'PASS sync tests (merge rule + Worker against SQLite)');
const exposureFails = [...await runExposureTests(), ...await runStoreTests()];
console.log(exposureFails.length ? 'FAIL exposure tests\n     ' + exposureFails.join('\n     ') : 'PASS exposure tests (dedupe per day, device merge via Worker, tabs, prune)');

kuromoji.builder({ dicPath }).build((err, tokenizer) => {
  if (err) throw err;
  const tokenize = (s) => tokenizer.tokenize(s);
  const eq = only ? { fails: [], sentences: 0 } : runDisplayEquivalence(rulesFile, patternsFile, tokenize);
  console.log(eq.fails.length ? 'FAIL display unchanged by exposure matching\n     ' + eq.fails.join('\n     ') : `PASS display unchanged by exposure matching (${eq.sentences} sentences × 4 random active sets)`);
  const { results, problems } = runAllTests(rulesFile, tokenize, { only, patternsFile });
  for (const pr of problems) console.log('FAIL rules file: ' + pr);
  let pass = 0, fail = 0, stub = 0, moved = 0;
  for (const r of results) {
    if (r.status === 'pass') { pass++; if (!quiet) console.log(`PASS #${r.id} ${r.rule.pattern}`); }
    else if (r.status === 'stub') { stub++; if (!quiet) console.log(`STUB #${r.id} ${r.rule.pattern}`); }
    else if (r.status === 'moved') { moved++; }
    else {
      fail++;
      console.log(`FAIL #${r.id} ${r.rule.pattern}`);
      for (const f of r.failures) console.log('     ' + f);
    }
  }
  console.log(`\n${pass} passed, ${fail} failed, ${stub} unsupported stubs, ${moved} moved to particle patterns (of ${results.length})`);
  process.exit(fail || stageFails.length || syncFails.length || exposureFails.length || eq.fails.length || problems.length ? 1 : 0);
});
