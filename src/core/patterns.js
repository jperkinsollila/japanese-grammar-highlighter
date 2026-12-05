// Multi-token particle patterns (src/particle-patterns.json): compound particles such as
// について / によると and stacked particles such as には / では / でも.
//
// Matching works on surface strings across token boundaries, so it doesn't matter whether
// kuromoji returns について as one token (連語) or as に + つい + て. A match must start and
// end on token boundaries. Patterns run before single particles: candidates are taken
// longest first and never overlap, and the single-particle rules they cover are dropped
// (see matchSentence in engine.js).
//
// Conditions (all keys optional, all given keys must hold):
//   prevPos / prevForm / prevSurface / prevBase   previous token: POS prefix, conjugated-form
//                                                 prefix, exact surface, exact base form
//   prevQuestionWord: true                        previous token is in questionWords
//   prevNumber: true                              previous token is a number or counter
//   sentenceStart: true                           nothing but brackets/quotes before the match
//   nextText: [...]                               text right after the match starts with one of these
//   nextBase: [...], nextWindow: n                one of the next n tokens (default 4, not past
//                                                 。！？) has one of these base forms
//   not: {...} / any: [{...}, {...}]              negation / OR
//
// Pattern fields: "if" / "unless" (match conditions), "tokenPos" (every token of the match
// must have one of these POS prefixes), meanings [{text, when?, mode?}]:
//   no "when"          default meaning
//   mode "override"    when it holds, it replaces the default (several may apply)
//   mode "also"        when it holds, it is shown alongside the default
// If no override applies, the defaults plus any applicable "also" meanings are shown, so an
// ambiguous case shows every plausible reading instead of a guess.

const SENT_END = /^[。！？!?\n]$/;

export function compilePatterns(data) {
  const questionWords = new Set(data.questionWords || []);
  const list = (data.patterns || []).map((p) => ({
    ...p,
    surfaces: [...p.surfaces].sort((a, b) => b.length - a.length),
    weak: false, // patterns nest with longer numbered points (では inside 〜ではない) rather than hide
    subsumes: new Set(),
    isPattern: true,
  }));
  return { list, byId: new Map(list.map((p) => [p.id, p])), questionWords, particleRules: data.particleRules || {} };
}

function isNumberTok(t) {
  return t.p.startsWith('名詞,数') || t.p.startsWith('名詞,接尾,助数詞') || /^[0-9０-９一二三四五六七八九十百千万]+[人つ個本枚匹台回度]?$/.test(t.s);
}

function evalCond(c, ctx) {
  if (!c) return true;
  const { toks, i, j, qw, text, end } = ctx;
  const prev = toks[i - 1];
  if (c.any && !c.any.some((x) => evalCond(x, ctx))) return false;
  if (c.not && evalCond(c.not, ctx)) return false;
  if (c.prevPos && !(prev && c.prevPos.some((v) => prev.p.startsWith(v)))) return false;
  if (c.prevForm && !(prev && c.prevForm.some((v) => prev.f.startsWith(v)))) return false;
  if (c.prevSurface && !(prev && c.prevSurface.includes(prev.s))) return false;
  if (c.prevBase && !(prev && c.prevBase.includes(prev.b))) return false;
  if (c.prevQuestionWord && !(prev && (qw.has(prev.s) || qw.has(prev.b)))) return false;
  if (c.prevNumber && !(prev && isNumberTok(prev))) return false;
  if (c.sentenceStart) {
    for (let k = 0; k < i; k++) if (!toks[k].p.startsWith('記号')) return false;
  }
  if (c.nextText) {
    const after = text.slice(end);
    if (!c.nextText.some((v) => after.startsWith(v))) return false;
  }
  if (c.nextBase) {
    const win = c.nextWindow || 4;
    let ok = false;
    for (let k = j; k < toks.length && k < j + win; k++) {
      if (SENT_END.test(toks[k].s)) break;
      if (c.nextBase.includes(toks[k].b) || c.nextBase.includes(toks[k].s)) { ok = true; break; }
    }
    if (!ok) return false;
  }
  return true;
}

// Which meanings apply to this occurrence (indices into pattern.meanings).
function selectMeanings(p, ctx) {
  const overrides = [];
  const also = [];
  const defaults = [];
  p.meanings.forEach((m, k) => {
    if (!m.when) defaults.push(k);
    else if (evalCond(m.when, ctx)) (m.mode === 'also' ? also : overrides).push(k);
  });
  return overrides.length ? overrides : [...defaults, ...also];
}

// Returns non-overlapping pattern matches for one tokenized sentence:
// [{ id, segs: [[start, end]], start, end, tokFrom, tokTo, meanings: [k...], pattern: true }]
export function matchPatterns(cp, toks, text) {
  if (!cp || !cp.list.length) return [];
  const cands = [];
  for (let i = 0; i < toks.length; i++) {
    for (const p of cp.list) {
      for (const surf of p.surfaces) {
        if (!text.startsWith(surf, toks[i].start)) continue;
        // extend over whole tokens until the surface is covered exactly
        let j = i;
        let len = 0;
        while (j < toks.length && len < surf.length) { len += toks[j].s.length; j++; }
        if (len !== surf.length) continue;
        if (p.tokenPos) {
          let ok = true;
          for (let k = i; k < j; k++) if (!p.tokenPos.some((v) => toks[k].p.startsWith(v))) { ok = false; break; }
          if (!ok) continue;
        }
        const ctx = { toks, i, j, qw: cp.questionWords, text, end: toks[j - 1].end };
        if (p.if && !evalCond(p.if, ctx)) continue;
        if (p.unless && evalCond(p.unless, ctx)) continue;
        cands.push({ p, i, j, len, ctx });
        break; // surfaces are sorted longest first
      }
    }
  }
  cands.sort((a, b) => b.len - a.len || a.i - b.i);
  const taken = new Uint8Array(toks.length);
  const out = [];
  for (const c of cands) {
    let free = true;
    for (let k = c.i; k < c.j; k++) if (taken[k]) { free = false; break; }
    if (!free) continue;
    for (let k = c.i; k < c.j; k++) taken[k] = 1;
    const start = toks[c.i].start;
    const end = toks[c.j - 1].end;
    out.push({ id: c.p.id, segs: [[start, end]], start, end, tokFrom: c.i, tokTo: c.j, meanings: selectMeanings(c.p, c.ctx), pattern: true });
  }
  return out.sort((a, b) => a.start - b.start);
}
