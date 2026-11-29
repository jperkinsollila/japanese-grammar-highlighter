// Dev helper: print kuromoji tokens for each argument sentence.
const kuromoji = require('kuromoji');
const path = require('path');
kuromoji.builder({ dicPath: path.join(__dirname, '../node_modules/kuromoji/dict') }).build((err, t) => {
  if (err) throw err;
  for (const s of process.argv.slice(2)) {
    console.log('## ' + s);
    console.log(t.tokenize(s).map(k => `${k.surface_form}[${k.basic_form}|${k.pos},${k.pos_detail_1},${k.pos_detail_2}|${k.conjugated_type}|${k.conjugated_form}]`).join(' '));
  }
});
