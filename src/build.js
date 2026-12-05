// Build: node src/build.js  →  dist/grammar-highlighter.user.js
// Bundles the runtime, the matcher, kuromoji's tokenizer code and grammar-rules.json into
// one installable userscript. The ~18 MB dictionary is NOT bundled; it is fetched once at
// runtime and cached in IndexedDB.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileRules } from './core/engine.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const config = JSON.parse(readFileSync(path.join(here, 'config.json'), 'utf8'));
const rules = JSON.parse(readFileSync(path.join(here, 'grammar-rules.json'), 'utf8'));

// Fail the build on a rule that does not compile, before anything is written.
compileRules(rules);

const meta = [
  '// ==UserScript==',
  `// @name         ${config.name}`,
  `// @namespace    ${config.namespace}`,
  `// @version      ${pkg.version}`,
  `// @description  ${config.description}`,
  ...config.matches.map((m) => `// @match        ${m}`),
  '// @grant        GM_getValue',
  '// @grant        GM_setValue',
  '// @grant        GM_addValueChangeListener',
  '// @grant        GM_registerMenuCommand',
  '// @grant        GM_xmlhttpRequest',
  '// @connect      cdn.jsdelivr.net',
  '// @connect      workers.dev',
  '// @connect      *',
  '// @run-at       document-idle',
  '// @noframes',
  '// ==/UserScript==',
  '',
  `// Built ${new Date().toISOString().slice(0, 10)} from src/ (see README.md). Rules: ${Object.keys(rules.rules).length} entries.`,
  '// Bundles kuromoji.js (Apache-2.0, https://github.com/takuyaa/kuromoji.js).',
  '',
].join('\n');

const res = await build({
  entryPoints: [path.join(here, 'runtime/main.js')],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['firefox115', 'chrome105'],
  alias: { path: path.join(here, 'path-shim.js') },
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'none',
  minify: false,
  write: false,
  charset: 'utf8',
  logLevel: 'warning',
});
mkdirSync(path.join(root, 'dist'), { recursive: true });
const out = path.join(root, 'dist/grammar-highlighter.user.js');
writeFileSync(out, meta + res.outputFiles[0].text);
console.log(`wrote ${path.relative(root, out)} (${(readFileSync(out).length / 1024).toFixed(0)} KB)`);
