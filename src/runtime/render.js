// Highlight renderers.
//
// HighlightRenderer (default): CSS Custom Highlight API. Paints ranges without touching the
// DOM, which matters on ttsu: its progress/bookmark code caches text-node references, and
// splitting nodes into <span>s would corrupt them. Needs Firefox 140+ / Chrome 105+.
//
// WrapRenderer (fallback for older browsers): wraps matched text in <span>s.

import { segmentToRanges } from './textmap.js';

// Calm, mid-saturation hues. Backgrounds are translucent so they sit on white, sepia and
// dark themes alike; the underline in the same hue keeps neighbouring points distinct.
export const PALETTE = [
  [74, 144, 226], // blue
  [232, 152, 48], // amber
  [76, 175, 80], // green
  [156, 110, 214], // purple
  [38, 166, 154], // teal
  [229, 115, 145], // rose
  [160, 170, 50], // olive
  [196, 128, 82], // clay
  [79, 179, 217], // sky
  [121, 134, 203], // indigo
  [239, 125, 95], // coral
  [120, 144, 156], // slate
];

const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;

export function paletteCss(prefix) {
  let css = '';
  PALETTE.forEach((c, i) => {
    css += `::highlight(${prefix}s${i}){background-color:${rgba(c, 0.3)};text-decoration:underline 2px ${rgba(c, 0.95)};}\n`;
    css += `.${prefix}w.${prefix}s${i}{background-color:${rgba(c, 0.3)};text-decoration:underline 2px ${rgba(c, 0.95)};}\n`;
  });
  // Caught: faint dotted underline plus a barely-there tint (the tint is what remains in
  // browsers that do not paint text-decoration on ::highlight).
  css += `::highlight(${prefix}faint){background-color:rgba(128,128,128,0.10);text-decoration:underline dotted 1px rgba(128,128,128,0.85);}\n`;
  css += `.${prefix}w.${prefix}faint{text-decoration:underline dotted 1px rgba(128,128,128,0.85);}\n`;
  css += `.${prefix}w{cursor:pointer;border-radius:2px;}\n`;
  return css;
}

export function swatch(i) {
  return rgba(PALETTE[i % PALETTE.length], 0.55);
}

export class HighlightRenderer {
  static supported() {
    return typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight === 'function';
  }

  constructor(prefix) {
    this.prefix = prefix;
    this.hl = new Map();
    for (let i = 0; i < PALETTE.length; i++) this.hl.set(`s${i}`, this._make(`s${i}`, 1));
    this.hl.set('faint', this._make('faint', 0));
  }

  _make(key, priority) {
    const h = new Highlight();
    h.priority = priority;
    CSS.highlights.set(this.prefix + key, h);
    return h;
  }

  // state.map: text map; items: [{ match, style }]; style: 's3' | 'faint'
  render(state, items, doc) {
    this.clear(state);
    state.painted = [];
    for (const it of items) {
      const ranges = [];
      for (const [a, b] of it.match.segs) ranges.push(...segmentToRanges(state.map, a, b, doc));
      const h = this.hl.get(it.style);
      for (const r of ranges) h.add(r);
      state.painted.push({ ...it, ranges });
    }
  }

  clear(state) {
    if (!state.painted) return;
    for (const p of state.painted) {
      const h = this.hl.get(p.style);
      for (const r of p.ranges) h.delete(r);
    }
    state.painted = null;
  }

  // Which painted items lie under the viewport point (x, y)?
  hitTest(state, x, y) {
    if (!state.painted) return [];
    const hits = [];
    for (const p of state.painted) {
      for (const r of p.ranges) {
        if (rectsContain(r.getClientRects(), x, y)) { hits.push(p); break; }
      }
    }
    return hits;
  }

  destroy() {
    for (const k of this.hl.keys()) CSS.highlights.delete(this.prefix + k);
  }
}

export class WrapRenderer {
  constructor(prefix, beforeMutate, afterMutate) {
    this.prefix = prefix;
    this.before = beforeMutate;
    this.after = afterMutate;
  }

  render(state, items, doc) {
    this.clear(state);
    state.painted = [];
    // Collect all ranges first (offsets refer to the current map), then wrap back to front.
    const jobs = [];
    items.forEach((it, k) => {
      const p = { ...it, spans: [] };
      state.painted.push(p);
      for (const [a, b] of it.match.segs) for (const r of segmentToRanges(state.map, a, b, doc)) jobs.push({ r, p, k });
    });
    jobs.sort((x, y) => -x.r.compareBoundaryPoints(Range.START_TO_START, y.r));
    this.before();
    for (const { r, p, k } of jobs) {
      const span = doc.createElement('span');
      span.className = `${this.prefix}w ${this.prefix}${p.style}`;
      span.dataset.jghItem = String(k);
      try {
        r.surroundContents(span);
        p.spans.push(span);
      } catch (e) { /* range crosses an element boundary; skip */ }
    }
    this.after();
    state.mapStale = true;
  }

  clear(state) {
    if (!state.painted) return;
    this.before();
    for (const p of state.painted) {
      for (const s of p.spans) {
        const parent = s.parentNode;
        if (!parent) continue;
        while (s.firstChild) parent.insertBefore(s.firstChild, s);
        parent.removeChild(s);
        parent.normalize();
      }
    }
    this.after();
    state.painted = null;
    state.mapStale = true;
  }

  hitTest(state, x, y, target) {
    if (!state.painted || !target) return [];
    const hits = [];
    for (let el = target.closest(`.${this.prefix}w`); el; el = el.parentElement && el.parentElement.closest(`.${this.prefix}w`)) {
      const p = state.painted[+el.dataset.jghItem];
      if (p && !hits.includes(p)) hits.push(p);
    }
    return hits;
  }

  destroy() {}
}

function rectsContain(rects, x, y) {
  for (const r of rects) {
    if (x >= r.left - 1 && x <= r.right + 1 && y >= r.top - 1 && y <= r.bottom + 1) return true;
  }
  return false;
}
