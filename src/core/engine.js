// Grammar matching engine. Pure JS, no DOM: runs in the userscript and in Node tests.
//
// A rule's `seq` (or each sequence in `alts`) is a list of elements. An element is a
// string in a small DSL, or an object for groups. See README "Rule format" for the
// full reference. Summary:
//
//   "て|で"            surface is て or で (bare values = surface)
//   "b:いる|てる"       basic (dictionary) form
//   "p:助詞,接続助詞"   part-of-speech path prefix (pos,detail1,detail2,detail3)
//   "f:連用"            conjugated form prefix      "t:五段" conjugation type prefix
//   "r:ヨウ"            reading (katakana)
//   "x:方$" "X:出す$"   regular expression on surface / basic form
//   "T:にもかかわらず"  text spanning one or more whole tokens
//   "!p:名詞"           negate a condition; join conditions with &  ("b:ない&p:助動詞")
//   "~..."              context token: must match but is not highlighted
//   "...?" "...*" "...+" "...{1,3}"  quantifiers (greedy)
//   "gap:6"             lazily skip up to 6 tokens (never across 。！？)
//   "?=spec" "?!spec"   lookahead / negative lookahead (zero width)
//   "?<=spec" "?<!spec" lookbehind / negative lookbehind
//   "A || B"            one token matching spec A or spec B (different keys)
//   "$NAME"             macro from the rules file's "macros" table
//   {"look": "!", "seq": ["gap:4", "b:かかる"]}  lookahead of a whole sequence ("=", "!")
//   {"alt": [[...], [...]], "q": "?", "mark": false}   alternation group

import { matchPatterns } from './patterns.js';

const SENT_END = /^[。！？!?\n]$/;

export function compileRules(rulesFile) {
  const macros = rulesFile.macros || {};
  const compiled = [];
  for (const [id, r] of Object.entries(rulesFile.rules)) {
    if (!r.supported) continue;
    const seqs = (r.alts || [r.seq]).filter(Boolean);
    if (!seqs.length) continue;
    try {
      const alts = seqs.map((s) => compileSeq(s, macros, 0));
      compiled.push({
        id: String(id),
        alts,
        subsumes: new Set((r.subsumes || []).map(String)),
        weak: !!r.weak,
        // optional sentence-level guards (regex source strings in the rule)
        ifSentence: r.ifSentence ? new RegExp(r.ifSentence) : null,
        unlessSentence: r.unlessSentence ? new RegExp(r.unlessSentence) : null,
        req: alts.map(requiredAtoms),
      });
    } catch (e) {
      throw new Error(`rule #${id}: ${e.message}`);
    }
  }
  return compiled;
}

function compileSeq(seq, macros, depth) {
  if (depth > 8) throw new Error('macro recursion too deep');
  const out = [];
  for (const el of seq) out.push(compileEl(el, macros, depth));
  return out;
}

function compileEl(el, macros, depth) {
  if (Array.isArray(el)) return { kind: 'group', alts: [compileSeq(el, macros, depth + 1)], min: 1, max: 1, mark: true };
  if (typeof el === 'object' && el.look) {
    // {"look": "!" | "=" | "<!" | "<=", "seq": [...]}: zero-width check of a whole sequence
    const inner = { kind: 'group', alts: [compileSeq(el.seq, macros, depth + 1)], min: 1, max: 1, mark: false };
    return { kind: 'look', behind: el.look.startsWith('<'), neg: el.look.endsWith('!'), inner };
  }
  if (typeof el === 'object') {
    const [min, max] = quant(el.q || '');
    const alts = (el.alt || [el.seq]).map((s) => compileSeq(s, macros, depth + 1));
    return { kind: 'group', alts, min, max, mark: el.mark !== false };
  }
  let s = String(el).trim();
  // lookaround
  const lk = /^\?(<?)([=!])/.exec(s);
  if (lk) {
    const inner = compileEl(s.slice(lk[0].length), macros, depth);
    return { kind: 'look', behind: lk[1] === '<', neg: lk[2] === '!', inner };
  }
  let mark = true;
  if (s.startsWith('~')) { mark = false; s = s.slice(1); }
  if (s.includes('||')) {
    // "A || B": one token matching either full spec
    const parts = s.split('||').map((x) => x.trim());
    let q = '';
    const qm = /(\{\d+,\d+\}|[?*+])$/.exec(parts[parts.length - 1]);
    if (qm) { q = qm[0]; parts[parts.length - 1] = parts[parts.length - 1].slice(0, -q.length); }
    const [min, max] = quant(q);
    return { kind: 'group', alts: parts.map((x) => [compileEl(x, macros, depth + 1)]), min, max, mark };
  }
  let q = '';
  const qm = /(\{\d+,\d+\}|[?*+])$/.exec(s);
  if (qm && s.length > qm[0].length) { q = qm[0]; s = s.slice(0, -q.length); }
  const [min, max] = quant(q);
  if (s.startsWith('gap:')) return { kind: 'gap', max: parseInt(s.slice(4), 10) || 5 };
  if (s.startsWith('$')) {
    const amp = s.indexOf('&');
    const name = amp < 0 ? s.slice(1) : s.slice(1, amp);
    const m = macros[name];
    if (m === undefined) throw new Error(`unknown macro $${name}`);
    if (amp >= 0) {
      // "$NAME&cond": extra conditions on a single-token macro
      if (typeof m !== 'string') throw new Error(`macro $${name} is not a single token; cannot add conditions`);
      return compileEl((mark ? '' : '~') + m + s.slice(amp) + q, macros, depth + 1);
    }
    const inner = Array.isArray(m) ? m : [m];
    const altsDef = typeof m === 'object' && !Array.isArray(m) ? m.alt : null;
    const alts = altsDef ? altsDef.map((a) => compileSeq(a, macros, depth + 1)) : [compileSeq(inner, macros, depth + 1)];
    return { kind: 'group', alts, min, max, mark };
  }
  if (s === '_') return { kind: 'tok', conds: [], min, max, mark };
  const conds = s.split('&').map(parseCond);
  const text = conds.find((c) => c.key === 'T');
  if (text) return { kind: 'text', values: [...text.values].sort((a, b) => b.length - a.length), conds: conds.filter((c) => c !== text), min: Math.min(min, 1), max: 1, mark };
  return { kind: 'tok', conds, min, max, mark };
}

function quant(q) {
  if (q === '?') return [0, 1];
  if (q === '*') return [0, 50];
  if (q === '+') return [1, 50];
  const m = /^\{(\d+),(\d+)\}$/.exec(q);
  if (m) return [parseInt(m[1], 10), parseInt(m[2], 10)];
  return [1, 1];
}

function parseCond(c) {
  let neg = false;
  if (c.startsWith('!')) { neg = true; c = c.slice(1); }
  let key = 's';
  const m = /^([sbpftrTxX]):/.exec(c);
  if (m) { key = m[1]; c = c.slice(2); }
  if (key === 'x' || key === 'X') return { key, neg, re: new RegExp(c) };
  return { key, neg, values: c.split('|') };
}

function testCond(tok, c) {
  let ok;
  switch (c.key) {
    case 's': ok = c.values.includes(tok.s); break;
    case 'b': ok = c.values.includes(tok.b); break;
    case 'r': ok = c.values.includes(tok.r); break;
    case 'p': ok = c.values.some((v) => tok.p.startsWith(v)); break;
    case 'f': ok = c.values.some((v) => tok.f.startsWith(v)); break;
    case 't': ok = c.values.some((v) => tok.t.startsWith(v)); break;
    case 'x': ok = c.re.test(tok.s); break;
    case 'X': ok = c.re.test(tok.b); break;
    default: ok = false;
  }
  return c.neg ? !ok : ok;
}

function testTok(tok, conds) {
  if (!tok) return false;
  for (const c of conds) if (!testCond(tok, c)) return false;
  return true;
}

// Literal atoms that must appear in the sentence for an alternative to have any chance.
// Used as a cheap prefilter so most rules are skipped without backtracking.
function requiredAtoms(seq) {
  const atoms = [];
  for (const el of seq) {
    if (el.kind === 'tok' && el.min > 0) {
      const c = el.conds.find((x) => !x.neg && (x.key === 's' || x.key === 'b'));
      if (c) atoms.push(c.values);
    } else if (el.kind === 'text' && el.min > 0) {
      atoms.push(el.values.map((v) => v[0]));
    }
  }
  return atoms;
}

function passesPrefilter(atomSets, sentence) {
  outer: for (const atoms of atomSets) {
    for (const vals of atoms) {
      let any = false;
      for (const v of vals) {
        if (sentence.words.has(v) || sentence.text.includes(v)) { any = true; break; }
      }
      if (!any) continue outer;
    }
    return true;
  }
  return false;
}

// Convert kuromoji tokens to the compact shape the matcher uses.
export function normalizeTokens(kTokens) {
  let pos = 0;
  return kTokens.map((k) => {
    const start = typeof k.word_position === 'number' ? k.word_position - 1 : pos;
    const s = k.surface_form;
    pos = start + s.length;
    const b = k.basic_form && k.basic_form !== '*' ? k.basic_form : s;
    const p = [k.pos, k.pos_detail_1, k.pos_detail_2, k.pos_detail_3].join(',');
    return { s, b, p, f: k.conjugated_form || '*', t: k.conjugated_type || '*', r: k.reading || '', start, end: start + s.length };
  });
}

// Run all rules over one tokenized sentence. Returns non-overlapping-resolved matches:
// [{ id, segs: [[start, end], ...], start, end }] with character offsets into `text`.
// `patterns` (optional): result of compilePatterns(). Particle patterns are matched first;
// numbered matches lying inside a pattern (に and は inside には, と inside によると) are
// dropped whether or not the pattern is active, so toggling に never affects には and vice versa.
export function matchSentence(compiled, toks, text, patterns) {
  const sentence = { text, words: new Set() };
  for (const t of toks) { sentence.words.add(t.s); sentence.words.add(t.b); }
  const raw = [];
  for (const rule of compiled) {
    if (!passesPrefilter(rule.req, sentence)) continue;
    if (rule.ifSentence && !rule.ifSentence.test(text)) continue;
    if (rule.unlessSentence && rule.unlessSentence.test(text)) continue;
    for (const seq of rule.alts) {
      for (let i = 0; i < toks.length; i++) {
        const res = matchAt(seq, toks, i);
        if (res) {
          const m = toMatch(rule.id, res, toks);
          if (m) raw.push(m);
        }
      }
    }
  }
  const pms = patterns ? matchPatterns(patterns, toks, text) : [];
  if (!pms.length) return dedupeSelf(raw);
  // Anything lying entirely inside a pattern is a fragment of it (に・は in には, と in によると),
  // unless the rule names that pattern in `subsumes` (sentence-final 〜とは over the と+は pattern).
  const sub = new Map(compiled.map((r) => [r.id, r.subsumes]));
  const kept = raw.filter((m) => !pms.some((pm) => m.start >= pm.start && m.end <= pm.end && !sub.get(m.id)?.has(pm.id)));
  return [...dedupeSelf(kept), ...pms];
}

function matchAt(seq, toks, i) {
  let result = null;
  run(seq, 0, i, [], true, toks, (ti, marks) => { result = { from: i, to: ti, marks }; return true; });
  return result;
}

// Continuation-passing backtracking. `k(ti, marks)` returns true to stop the search.
function run(seq, ei, ti, marks, markOn, toks, k) {
  if (ei === seq.length) return k(ti, marks);
  const el = seq[ei];
  const next = (ti2, marks2) => run(seq, ei + 1, ti2, marks2, markOn, toks, k);
  switch (el.kind) {
    case 'tok': {
      let n = 0;
      while (n < el.max && ti + n < toks.length && testTok(toks[ti + n], el.conds)) n++;
      for (let c = n; c >= el.min; c--) {
        const add = [];
        for (let j = 0; j < c; j++) add.push([ti + j, markOn && el.mark]);
        if (next(ti + c, marks.concat(add))) return true;
      }
      return false;
    }
    case 'text': {
      for (const v of el.values) {
        let acc = '';
        let j = ti;
        while (j < toks.length && acc.length < v.length) { acc += toks[j].s; j++; }
        if (acc === v && (el.conds.length === 0 || testTok(toks[ti], el.conds))) {
          const add = [];
          for (let x = ti; x < j; x++) add.push([x, markOn && el.mark]);
          if (next(j, marks.concat(add))) return true;
        }
      }
      if (el.min === 0) return next(ti, marks);
      return false;
    }
    case 'gap': {
      for (let c = 0; c <= el.max; c++) {
        if (c > 0) {
          const t = toks[ti + c - 1];
          if (!t || SENT_END.test(t.s)) return false;
        }
        const add = [];
        for (let j = 0; j < c; j++) add.push([ti + j, false]);
        if (next(ti + c, marks.concat(add))) return true;
      }
      return false;
    }
    case 'look': {
      const idx = el.behind ? ti - 1 : ti;
      let ok;
      if (el.inner.kind === 'tok') ok = testTok(toks[idx], el.inner.conds);
      else if (el.inner.kind === 'text') {
        ok = false;
        for (const v of el.inner.values) {
          if (el.behind) {
            let acc = ''; let j = idx;
            while (j >= 0 && acc.length < v.length) { acc = toks[j].s + acc; j--; }
            if (acc === v) ok = true;
          } else {
            let acc = ''; let j = idx;
            while (j < toks.length && acc.length < v.length) { acc += toks[j].s; j++; }
            if (acc === v) ok = true;
          }
        }
      } else {
        ok = false;
        if (!el.behind) run([el.inner], 0, ti, [], false, toks, () => { ok = true; return true; });
      }
      if (ok === el.neg) return false;
      return next(ti, marks);
    }
    case 'group': {
      const rep = (count, ti2, marks2) => {
        if (count < el.max) {
          for (const alt of el.alts) {
            const stop = run(alt, 0, ti2, marks2, markOn && el.mark, toks, (ti3, marks3) => {
              if (ti3 === ti2 && count >= el.min) return false; // no useless empty iterations
              return rep(count + 1, ti3, marks3);
            });
            if (stop) return true;
          }
        }
        if (count >= el.min) return next(ti2, marks2);
        return false;
      };
      return rep(0, ti, marks);
    }
    default:
      throw new Error('bad element ' + el.kind);
  }
}

function toMatch(id, res, toks) {
  const marked = res.marks.filter((m) => m[1]).map((m) => m[0]).sort((a, b) => a - b);
  if (!marked.length) return null;
  const segs = [];
  for (const ti of marked) {
    const t = toks[ti];
    const last = segs[segs.length - 1];
    if (last && last[1] === t.start) last[1] = t.end;
    else if (!last || last[1] < t.start) segs.push([t.start, t.end]);
  }
  return { id, segs, start: segs[0][0], end: segs[segs.length - 1][1] };
}

function markedLen(m) {
  return m.segs.reduce((a, s) => a + s[1] - s[0], 0);
}

function covers(a, b) {
  // every segment of b lies inside a's overall span
  return b.segs.every((s) => s[0] >= a.start && s[1] <= a.end);
}

function overlaps(a, b) {
  return a.segs.some((x) => b.segs.some((y) => x[0] < y[1] && y[0] < x[1]));
}

function dedupeSelf(raw) {
  // Same rule overlapping itself (e.g. matched from two start tokens): keep the longer match.
  raw.sort((a, b) => a.start - b.start || markedLen(b) - markedLen(a));
  const kept = [];
  for (const m of raw) {
    const i = kept.findIndex((k) => k.id === m.id && overlaps(k, m));
    if (i < 0) kept.push(m);
    else if (markedLen(m) > markedLen(kept[i])) kept[i] = m;
  }
  return kept;
}

// Overlap resolution among the points that will actually be shown.
// A match is hidden when another shown match covers it and either
//   - the other rule lists it in `subsumes` (〜てもいい hides 〜ても), or
//   - it is a `weak` rule (particles, て-form, ます...) and the other match is longer.
// Everything else may nest: two genuinely different points can both highlight.
export function resolveMatches(matches, rulesById, isShown = () => true) {
  const shown = matches.filter((m) => isShown(m.id));
  return shown.filter((m) => {
    const r = rulesById.get(m.id);
    return !shown.some((o) => {
      if (o === m || !covers(o, m)) return false;
      const ro = rulesById.get(o.id);
      if (ro.subsumes.has(m.id)) return true;
      return r.weak && markedLen(o) > markedLen(m);
    });
  });
}

// Split text into analysis chunks (sentences), at most maxLen chars each.
export function splitSentences(text, maxLen = 160) {
  const out = [];
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const isEnd = /[。！？!?\n]/.test(ch);
    if (isEnd || i - start + 1 >= maxLen) {
      let end = i + 1;
      // keep closing quotes/brackets with the sentence
      while (end < text.length && /[」』）)】〕"’”]/.test(text[end])) end++;
      out.push([start, end]);
      start = end;
      i = end - 1;
    }
  }
  if (start < text.length) out.push([start, text.length]);
  return out;
}

// Analyse a full text block with a tokenizer function (string -> kuromoji tokens).
export function analyzeText(compiled, tokenize, text, cache, patterns) {
  const all = [];
  for (const [s, e] of splitSentences(text)) {
    const sent = text.slice(s, e);
    if (!/[぀-ヿ㐀-鿿]/.test(sent)) continue;
    let ms = cache && cache.get(sent);
    if (!ms) {
      ms = matchSentence(compiled, normalizeTokens(tokenize(sent)), sent, patterns);
      if (cache) cache.set(sent, ms);
    }
    for (const m of ms) all.push({ ...m, segs: m.segs.map(([a, b]) => [a + s, b + s]), start: m.start + s, end: m.end + s });
  }
  return all;
}
