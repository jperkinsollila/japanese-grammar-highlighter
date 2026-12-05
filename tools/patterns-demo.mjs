// node tools/patterns-demo.mjs ["文" ...] — print each sentence with its detected particle
// patterns (and the meaning(s) chosen), plus the other points found. No args = built-in list.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describePatterns } from '../tests/test-core.js';

const require = createRequire(import.meta.url);
const kuromoji = require('kuromoji');
const rules = JSON.parse(readFileSync(new URL('../src/grammar-rules.json', import.meta.url)));
const patterns = JSON.parse(readFileSync(new URL('../src/particle-patterns.json', import.meta.url)));
const sentences = process.argv.slice(2).length ? process.argv.slice(2) : [
  '日本の歴史について話しました。', '先生に対して失礼です。', '駅に行くには、バスが便利です。', '私には分からない。',
  '学生ではありません。', '東京では雪が降った。', 'でも、行きたくない。', '何でも食べます。', '愛とは何か。',
  '天気予報によると、明日は雨です。',
  // negative / contrast cases
  '日本には四季がある。', '本を読んでも分からない。', '二人とも来た。', '彼が来るとは思わなかった。', '気にかけている。',
];
kuromoji.builder({ dicPath: new URL('../node_modules/kuromoji/dict', import.meta.url).pathname }).build((e, t) => {
  if (e) throw e;
  for (const s of sentences) {
    const ms = describePatterns(rules, patterns, (x) => t.tokenize(x), s);
    console.log(s);
    const pats = ms.filter((m) => m.pattern);
    if (!pats.length) console.log('   (no particle pattern)');
    for (const m of pats) console.log(`   【${m.text}】 ${m.id}: ${m.meanings.join(' | ')}`);
    const others = ms.filter((m) => !m.pattern).map((m) => `#${m.id} ${m.text}`);
    if (others.length) console.log(`   other points: ${others.join(', ')}`);
  }
});
