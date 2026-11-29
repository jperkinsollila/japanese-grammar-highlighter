// Read / write src/grammar-rules.json in its compact, diff-friendly layout
// (one rule per block, short arrays on one line).
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const RULES_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), 'grammar-rules.json');

export function readRules(file = RULES_PATH) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

export function formatRules(data) {
  const rules = {};
  for (const id of Object.keys(data.rules).sort((a, b) => a - b)) rules[id] = data.rules[id];
  const out = { ...data, rules };
  let json = JSON.stringify(out, null, 2);
  // collapse arrays of scalars onto one line
  json = json.replace(/\[\n\s+([^\[\]{}]*?)\n\s+\]/g, (m, inner) => '[' + inner.split(/,\n\s+/).join(', ') + ']');
  return json + '\n';
}

export function writeRules(data, file = RULES_PATH) {
  writeFileSync(file, formatRules(data));
}

// node src/rules-io.js  → re-format grammar-rules.json in place (after hand edits)
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  writeRules(readRules());
  console.log('formatted', RULES_PATH);
}
