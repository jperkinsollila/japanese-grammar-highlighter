// Text collection: turns a block element into analysis text plus a character map back to
// (text node, offset). <rt>/<rp> are skipped so furigana never reaches the tokenizer, and
// ASCII whitespace (HTML source formatting) is dropped so "食べ\n  ている" still matches.
// The DOM itself is never modified here.

export const UI_ATTR = 'data-jgh-ui';

const BLOCK_TAGS = new Set([
  'P', 'DIV', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'TD', 'TH', 'DD', 'DT', 'BLOCKQUOTE',
  'SECTION', 'ARTICLE', 'MAIN', 'ASIDE', 'HEADER', 'FOOTER', 'BODY', 'PRE', 'FIGCAPTION',
  'CAPTION', 'SUMMARY', 'DETAILS', 'NAV', 'FORM', 'TABLE', 'UL', 'OL', 'DL', 'ADDRESS', 'FIGURE',
]);
const SKIP_TAGS = new Set([
  'RT', 'RP', 'SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'TITLE',
  'TEMPLATE', 'IFRAME', 'SVG', 'MATH', 'CANVAS', 'VIDEO', 'AUDIO', 'BUTTON',
]);

export const JP_RE = /[぀-ヿ㐀-䶿一-鿿]/;
const KANA_RE = /[぀-ヿ]/;

export function isBlockEl(el) {
  return BLOCK_TAGS.has(el.nodeName.toUpperCase());
}

function skipEl(el) {
  return SKIP_TAGS.has(el.nodeName.toUpperCase()) || el.hasAttribute(UI_ATTR) || el.isContentEditable;
}

// Nearest block ancestor of a text node, or null if the node sits in skipped content.
export function findBlock(node, root) {
  let el = node.nodeType === 1 ? node : node.parentElement;
  while (el) {
    if (skipEl(el)) return null;
    if (isBlockEl(el) || el === root) return el;
    el = el.parentElement;
  }
  return null;
}

// Japanese text with at least one kana: plain kanji lists / Chinese text are not analysed.
export function looksJapanese(s) {
  return KANA_RE.test(s);
}

export function collectBlock(block) {
  const nodes = [];
  let text = '';
  const nodeIdx = [];
  const offs = [];
  const walker = block.ownerDocument.createTreeWalker(block, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      if (n.nodeType === 3) return NodeFilter.FILTER_ACCEPT;
      if (n === block) return NodeFilter.FILTER_SKIP;
      if (skipEl(n) || isBlockEl(n)) return NodeFilter.FILTER_REJECT; // nested blocks are their own unit
      return NodeFilter.FILTER_SKIP;
    },
  });
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const v = n.nodeValue;
    if (!v) continue;
    const ni = nodes.length;
    nodes.push(n);
    for (let i = 0; i < v.length; i++) {
      const c = v.charCodeAt(i);
      if (c === 0x20 || c === 0x0a || c === 0x0d || c === 0x09) continue;
      text += v[i];
      nodeIdx.push(ni);
      offs.push(i);
    }
  }
  return { text, nodes, nodeIdx: Int32Array.from(nodeIdx), offs: Int32Array.from(offs) };
}

// Map an analysis-text segment [a, b) to DOM Ranges, one per text node touched.
// A range never spans two text nodes, so ruby <rt> between them is never painted.
export function segmentToRanges(map, a, b, doc) {
  const out = [];
  let i = a;
  while (i < b) {
    const ni = map.nodeIdx[i];
    let j = i;
    while (j + 1 < b && map.nodeIdx[j + 1] === ni) j++;
    const node = map.nodes[ni];
    if (node.isConnected) {
      const r = doc.createRange();
      r.setStart(node, map.offs[i]);
      r.setEnd(node, map.offs[j] + 1);
      out.push(r);
    }
    i = j + 1;
  }
  return out;
}
