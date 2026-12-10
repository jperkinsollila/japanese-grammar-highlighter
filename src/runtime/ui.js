// UI: popup, settings panel, floating button, download notice.
// Everything lives in one shadow root so page CSS (ttsu themes, vertical writing-mode)
// cannot leak in, and our CSS cannot leak out.

import { UI_ATTR } from './textmap.js';
import { swatch } from './render.js';

const CSS = `
:host { all: initial; }
* { box-sizing: border-box; }
.root { writing-mode: horizontal-tb; direction: ltr; font: 14px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans JP", sans-serif; }
.light { --bg: #fdfcf9; --fg: #22201c; --muted: #6b6760; --line: #d9d4ca; --accent: #3d7bd9; --btn: #efebe3; }
.dark  { --bg: #26282b; --fg: #e9e6df; --muted: #a29d94; --line: #44474c; --accent: #7aa7ee; --btn: #34373b; }
.popup { position: fixed; z-index: 2147483646; max-width: min(340px, calc(100vw - 16px)); background: var(--bg); color: var(--fg);
  border: 1px solid var(--line); border-radius: 10px; box-shadow: 0 6px 24px rgba(0,0,0,.25); padding: 10px 12px; }
.item + .item { border-top: 1px solid var(--line); margin-top: 8px; padding-top: 8px; }
.head { display: flex; gap: 8px; align-items: baseline; }
.dot { width: 10px; height: 10px; border-radius: 50%; flex: none; align-self: center; }
.id { color: var(--muted); font-variant-numeric: tabular-nums; }
.pat { font-weight: 600; font-size: 15px; }
.mean { margin-top: 2px; }
.span { margin-top: 4px; color: var(--muted); font-size: 13px; }
.span b { color: var(--fg); font-weight: 600; }
.stage { margin-left: auto; font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; }
.fab { position: fixed; left: 10px; bottom: 44px; z-index: 2147483645; width: 34px; height: 34px; border-radius: 50%;
  border: 1px solid var(--line); background: var(--bg); color: var(--fg); opacity: .55; font: 600 15px/32px "Noto Sans JP", sans-serif;
  text-align: center; padding: 0; cursor: pointer; box-shadow: 0 2px 6px rgba(0,0,0,.2); }
.fab:active { opacity: 1; }
.fab.off { text-decoration: line-through; }
.overlay { position: fixed; inset: 0; z-index: 2147483647; background: rgba(0,0,0,.35); display: flex; align-items: center; justify-content: center; padding: 16px; }
.panel { background: var(--bg); color: var(--fg); border-radius: 12px; width: min(460px, 100%); max-height: calc(100vh - 32px); overflow: auto; padding: 16px; box-shadow: 0 10px 40px rgba(0,0,0,.35); }
.panel h2 { margin: 0 0 12px; font-size: 17px; }
.panel.wide { width: min(940px, 100%); }
.seen { margin-top: 4px; color: var(--muted); font-size: 12.5px; }
.xscroll { overflow: auto; max-height: 62vh; border: 1px solid var(--line); border-radius: 8px; }
.stats { border-collapse: collapse; font-size: 12.5px; width: 100%; font-variant-numeric: tabular-nums; }
.stats th, .stats td { padding: 4px 6px; border-bottom: 1px solid var(--line); text-align: right; white-space: nowrap; }
.stats th { position: sticky; top: 0; background: var(--bg); color: var(--muted); font-weight: 500; cursor: pointer; user-select: none; }
.stats th.on { color: var(--fg); }
.stats .l { text-align: left; }
.stats td.pat { white-space: normal; min-width: 9em; }
.stats tr.zero td { color: var(--muted); }
.fchips .lbl { align-self: center; color: var(--muted); font-size: 12.5px; margin-right: 2px; }
.panel h3 { margin: 16px 0 6px; font-size: 13px; color: var(--muted); text-transform: uppercase; letter-spacing: .05em; }
.row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 6px 0; }
.row label { flex: 1; }
.btn { background: var(--btn); color: var(--fg); border: 1px solid var(--line); border-radius: 8px; padding: 8px 12px; font: inherit; cursor: pointer; }
.btn.primary { background: var(--accent); color: #fff; border-color: transparent; }
textarea { width: 100%; min-height: 56px; font: inherit; color: var(--fg); background: var(--btn); border: 1px solid var(--line); border-radius: 8px; padding: 8px; }
.note { color: var(--muted); font-size: 12.5px; }
.warn { color: #c0392b; font-size: 12.5px; }
.dark .warn { color: #f08070; }
.legend { display: flex; flex-wrap: wrap; gap: 6px; }
.prog { width: 100%; border-collapse: collapse; font-size: 12.5px; margin: 6px 0 2px; font-variant-numeric: tabular-nums; }
.prog th, .prog td { padding: 2px 4px; text-align: right; border-bottom: 1px solid var(--line); white-space: nowrap; }
.prog th { color: var(--muted); font-weight: 500; }
.prog th:first-child, .prog td:first-child { text-align: left; }
.prog .pct { color: var(--muted); }
.prog tr.tot td { font-weight: 600; border-bottom: none; }
.chip { display: inline-flex; align-items: center; gap: 5px; border: 1px solid var(--line); border-radius: 999px; padding: 2px 8px; font-size: 12.5px; }
.switch { width: 42px; height: 24px; flex: none; appearance: none; -webkit-appearance: none; background: var(--line); border-radius: 12px; position: relative; cursor: pointer; margin: 0; }
.switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left .15s; }
.switch:checked { background: var(--accent); }
.switch:checked::after { left: 21px; }
.actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 16px; }
.means { margin: 4px 0 0; padding-left: 18px; }
.means li { margin: 1px 0; }
.other, .comp { margin-top: 4px; color: var(--muted); font-size: 12.5px; }
.seg { display: inline-flex; border: 1px solid var(--line); border-radius: 8px; overflow: hidden; flex: none; }
.seg button { font: inherit; font-size: 12.5px; padding: 5px 9px; border: 0; background: var(--btn); color: var(--fg); cursor: pointer; }
.seg button + button { border-left: 1px solid var(--line); }
.seg button.on { background: var(--accent); color: #fff; }
.seg button:disabled { opacity: .45; cursor: default; }
.popup .seg { margin-top: 8px; }
.filters { display: flex; gap: 8px; margin-bottom: 8px; }
.filters input { flex: 1; }
.fchips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
.fchips button { font: inherit; font-size: 13px; padding: 5px 11px; border: 1px solid var(--line); border-radius: 999px; background: var(--btn); color: var(--fg); cursor: pointer; }
.fchips button.on { background: var(--accent); border-color: var(--accent); color: #fff; }
.filters input { font: inherit; color: var(--fg); background: var(--btn); border: 1px solid var(--line); border-radius: 8px; padding: 6px 8px; min-width: 0; }
.filters input { flex: 1; }
.list { border: 1px solid var(--line); border-radius: 8px; max-height: 46vh; overflow: auto; }
.gp { display: flex; align-items: center; gap: 10px; padding: 7px 10px; }
.gp + .gp { border-top: 1px solid var(--line); }
.gp .txt { flex: 1; min-width: 0; }
.gp .meta { color: var(--muted); font-size: 12px; }
.gp .p { font-weight: 600; }
.gp .m { font-size: 12.5px; color: var(--muted); }
details summary { cursor: pointer; color: var(--muted); font-size: 13px; margin-top: 16px; }
.notice { position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); z-index: 2147483646; background: var(--bg); color: var(--fg);
  border: 1px solid var(--line); border-radius: 999px; padding: 6px 14px; font-size: 13px; box-shadow: 0 4px 16px rgba(0,0,0,.2); }
`;

function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v);
  }
  for (const kid of kids) if (kid != null) e.append(kid);
  return e;
}

// Guess whether the page around `node` is dark, from its effective background colour.
export function pageIsDark(node) {
  let e = node && (node.nodeType === 1 ? node : node.parentElement);
  for (; e; e = e.parentElement) {
    const bg = getComputedStyle(e).backgroundColor;
    const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(bg);
    if (m && (m[4] === undefined || +m[4] > 0.5)) {
      const lum = 0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3];
      return lum < 128;
    }
  }
  return matchMedia('(prefers-color-scheme: dark)').matches;
}

const STAGE_LABEL = { learn: 'learning', faint: 'faint', known: 'known' };
const STAGE_BUTTONS = [['learn', 'Learn'], ['faint', 'Faint'], ['known', 'Known ✓']];

export class UI {
  constructor(handlers) {
    this.h = handlers; // { getSettings, saveSettings, setStage, stageOf, listRules, importCsv, status }
    this.host = document.createElement('div');
    this.host.setAttribute(UI_ATTR, '');
    this.shadow = this.host.attachShadow({ mode: 'open' });
    // Keep the page from seeing keys and touches inside our UI. Readers such as ttsu listen for
    // keydown on window and, for any key bound to a reader shortcut, blur the focused element
    // and cancel the key, which made typing in the search box impossible.
    for (const type of ['keydown', 'keyup', 'keypress', 'beforeinput', 'input', 'change', 'wheel', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'focusin', 'focusout']) {
      this.host.addEventListener(type, (e) => { if (!(type === 'keydown' && e.key === 'Escape')) e.stopPropagation(); });
    }
    this.shadow.append(el('style', { text: CSS }));
    this.root = el('div', { class: 'root light' });
    this.shadow.append(this.root);
    this.popupEl = null;
    this.fabEl = null;
    this.noticeEl = null;
    this.panelEl = null;
  }

  mount() {
    if (!this.host.isConnected) (document.body || document.documentElement).append(this.host);
  }

  contains(target) {
    return target === this.host || (target && this.host.contains(target));
  }

  setTheme(dark) {
    this.root.className = 'root ' + (dark ? 'dark' : 'light');
  }

  // ---------- popup ----------
  showPopup(items, x, y, dark) {
    this.mount();
    this.closePopup();
    this.setTheme(dark);
    const box = el('div', { class: 'popup', role: 'dialog' });
    for (const it of items) {
      const color = it.style === 'faint' ? 'rgba(128,128,128,.6)' : swatch(+it.style.slice(1));
      box.append(el('div', { class: 'item' },
        el('div', { class: 'head' },
          el('span', { class: 'dot', style: `background:${color}` }),
          el('span', { class: 'id', text: (/^\d+$/.test(it.id) ? '#' : '') + it.id }),
          el('span', { class: 'pat', text: it.pattern }),
          el('span', { class: 'stage', text: STAGE_LABEL[it.stage] || '' })),
        it.meaning ? el('div', { class: 'mean', text: it.meaning }) : null,
        it.meanings ? el('ul', { class: 'means' }, ...it.meanings.map((t) => el('li', { text: t }))) : null,
        it.otherMeanings && it.otherMeanings.length ? el('div', { class: 'other' }, 'Other uses: ', ...it.otherMeanings.map((t, k) => (k ? ' · ' : '') + t)) : null,
        it.components ? el('div', { class: 'comp', text: 'Parts: ' + it.components.join(' + ') }) : null,
        el('div', { class: 'span' }, '「', el('b', { text: it.text }), '」'),
        it.seen ? el('div', { class: 'seen', text: `Seen ${it.seen.total}× in total · ${it.seen.last30} in the last 30 days` }) : null,
        this.stageButtons(it.id, it.stage, () => this.closePopup())));
    }
    this.root.append(box);
    this.popupEl = box;
    // Position near the tap, clamped to the viewport.
    const r = box.getBoundingClientRect();
    const vw = innerWidth, vh = innerHeight;
    let left = Math.min(Math.max(8, x - r.width / 2), vw - r.width - 8);
    let top = y + 18;
    if (top + r.height > vh - 8) top = Math.max(8, y - r.height - 18);
    box.style.left = left + 'px';
    box.style.top = top + 'px';
  }

  closePopup() {
    if (this.popupEl) { this.popupEl.remove(); this.popupEl = null; return true; }
    return false;
  }

  get popupOpen() { return !!this.popupEl; }

  // ---------- floating button ----------
  updateFab() {
    const s = this.h.getSettings();
    if (!s.showButton) { if (this.fabEl) { this.fabEl.remove(); this.fabEl = null; } return; }
    this.mount();
    if (!this.fabEl) {
      this.fabEl = el('button', { class: 'fab', title: 'Grammar highlighter', 'aria-label': 'Grammar highlighter settings', text: '文',
        onclick: (e) => { e.stopPropagation(); this.openPanel(); } });
      this.root.append(this.fabEl);
    }
    this.fabEl.classList.toggle('off', !s.enabled);
  }

  // ---------- notice ----------
  notice(text) {
    this.mount();
    if (!text) { if (this.noticeEl) { this.noticeEl.remove(); this.noticeEl = null; } return; }
    if (!this.noticeEl) { this.noticeEl = el('div', { class: 'notice', role: 'status' }); this.root.append(this.noticeEl); }
    this.noticeEl.textContent = text;
  }

  // Learn / Faint / Known segmented control. Nothing pressed = not set (the default).
  // Tapping the pressed button again clears it. Saves immediately.
  // Per-level table under the status line: Known / total (%), Faint, Learn, Not set.
  progressTable(p) {
    if (!p) return null;
    const label = { particles: 'Particles' };
    const row = (name, r, cls) => el('tr', { class: cls || '' },
      el('td', { text: name }),
      el('td', {}, `${r.known}/${r.total} `, el('span', { class: 'pct', text: `${r.total ? Math.round((100 * r.known) / r.total) : 0}%` })),
      el('td', { text: String(r.faint) }), el('td', { text: String(r.learn) }), el('td', { text: String(r.unset) }));
    return el('div', {},
      el('table', { class: 'prog' },
        el('thead', {}, el('tr', {}, ...['', 'Known', 'Faint', 'Learn', 'Not set'].map((t) => el('th', { text: t })))),
        el('tbody', {}, ...p.rows.map((r) => row(label[r.key] || r.key, r)), row('Total', p.total, 'tot'))),
      el('div', { class: 'note', text: `Known counts as done. Not set = untouched (follows the default). Not detectable: ${p.notDetectable}` }));
  }

  stageButtons(id, current, after, disabled) {
    const seg = el('div', { class: 'seg', role: 'group', 'aria-label': 'Stage for #' + id });
    let cur = current;
    for (const [st, label] of STAGE_BUTTONS) {
      const b = el('button', { text: label, 'aria-pressed': String(st === current) });
      b.dataset.st = st;
      if (st === current) b.className = 'on';
      if (disabled) b.disabled = true;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (cur === st) return;
        cur = st;
        this.h.setStage(id, cur);
        for (const x of seg.children) { const on = x.dataset.st === cur; x.className = on ? 'on' : ''; x.setAttribute('aria-pressed', String(on)); }
        if (after) after(cur);
      });
      seg.append(b);
    }
    return seg;
  }

  // ---------- settings panel ----------
  openPanel() {
    this.mount();
    this.closePopup();
    if (this.panelEl) this.panelEl.remove();
    this.setTheme(pageIsDark(document.body));
    const s = this.h.getSettings();

    const top = el('div');
    const renderTop = () => {
      const st = this.h.status();
      top.replaceChildren(...[
        el('div', { class: 'note', text: st.line }),
        this.progressTable(st.progress),
        st.unsupported.length ? el('div', { class: 'warn', text: `Marked but not detectable yet: #${st.unsupported.join(', #')}` }) : null,
        st.strong.length > 30 ? el('div', { class: 'note', text: `${st.strong.length} points on Learn. Clear the ones you know with Known ✓, one by one while reading, or a whole level at once with "Set all shown" below.` }) : null,
        el('h3', { text: 'Learning now' }),
        (() => {
          const legend = el('div', { class: 'legend' });
          for (const p of st.strong.length > 30 ? [] : st.strong) {
            legend.append(el('span', { class: 'chip', title: p.meaning || '' },
              el('span', { class: 'dot', style: `background:${swatch(p.color)}` }), `${/^\d+$/.test(p.id) ? '#' + p.id : ''} ${p.pattern}`.trim()));
          }
          if (st.strong.length > 30) legend.append(el('span', { class: 'note', text: 'Use the list filter below to see them.' }));
          if (!st.strong.length) legend.append(el('span', { class: 'note', text: 'Nothing yet. Set a few points to Learn in the list below. While reading, tap a highlight and press Known ✓ once you have it.' }));
          return legend;
        })()].filter(Boolean));
    };
    renderTop();

    // Grammar list with search + level filter
    const rules = this.h.listRules();
    const search = el('input', { type: 'search', placeholder: 'Search 〜ている, 57, "even if"…', 'aria-label': 'Search grammar' });
    // Filter chips instead of a <select>: plain buttons only need a click, so they work even
    // where the page cancels the touch/mouse-down that opens a native picker.
    const level = { value: this.lastFilter || 'N5' };
    let lastQ = null;
    const chips = el('div', { class: 'fchips', role: 'group', 'aria-label': 'Filter' });
    for (const [v, t] of [['mine', 'Learn + Faint'], ['known', 'Known'], ['N5', 'N5'], ['N4', 'N4'], ['N3', 'N3'], ['N2', 'N2'], ['N1', 'N1'], ['all', 'All']]) {
      chips.append(el('button', { type: 'button', 'data-filter': v, text: t, onclick: () => { level.value = v; search.value = ''; lastQ = ''; renderList(); } }));
    }
    const markChips = () => { for (const b of chips.children) { const on = b.dataset.filter === level.value; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); } };
    const list = el('div', { class: 'list' });
    let shownIds = [];
    const bulk = el('div', { class: 'row' }, el('span', { class: 'note', text: 'Set all shown:' }),
      ...[['learn', 'Learn'], ['faint', 'Faint'], ['known', 'Known ✓']].map(([st, label]) => el('button', { class: 'btn', text: label, onclick: () => {
        if (!shownIds.length) return;
        this.h.setStages(shownIds, st);
        renderTop(); renderList();
      } })));
    const renderList = () => {
      this.lastFilter = level.value;
      markChips();
      const q = search.value.trim().toLowerCase().replace(/^#/, '');
      const rows = [];
      for (const r of rules) {
        const stage = this.h.stageOf(r.id);
        if (q) {
          const hay = `${r.id} ${r.pattern} ${r.meaning}`.toLowerCase();
          if (!(r.id === q || hay.includes(q))) continue;
        } else if (level.value === 'mine') {
          if (stage !== 'learn' && stage !== 'faint') continue;
        } else if (level.value === 'known') {
          if (stage !== 'known') continue;
        } else if (level.value !== 'all' && r.level !== level.value) continue;
        rows.push(el('div', { class: 'gp', 'data-id': r.supported ? r.id : '' },
          el('div', { class: 'txt' },
            el('div', {}, el('span', { class: 'meta', text: `${r.particle ? 'particle' : '#' + r.id} · ${r.level} ` }), el('span', { class: 'p', text: r.pattern })),
            el('div', { class: 'm', text: r.supported ? r.meaning : r.meaning + ' (not detectable yet)' })),
          this.stageButtons(r.id, stage, () => { renderTop(); if ((level.value === 'mine' || level.value === 'known') && !q) renderList(); }, !r.supported)));
        if (rows.length >= 450) break;
      }
      shownIds = rows.map((r) => r.dataset.id).filter(Boolean);
      if (!rows.length) rows.push(el('div', { class: 'gp' }, el('div', { class: 'note', text: level.value === 'mine' && !q ? 'Nothing on Learn or Faint yet. Pick a level above.' : 'No matches.' })));
      list.replaceChildren(...rows);
    };
    // 'input' normally; keyup / compositionend / change as fallbacks for keyboards and IMEs
    // that don't send input events reliably. Same value twice is a no-op.
    const onSearch = () => { if (search.value === lastQ) return; lastQ = search.value; renderList(); };
    for (const t of ['input', 'keyup', 'compositionend', 'change', 'search']) search.addEventListener(t, onSearch);
    // Tapping the box focuses it even if the page cancelled the pointer-down.
    search.addEventListener('click', () => { if (this.shadow.activeElement !== search) search.focus(); });
    renderList();

    const toggle = (key, label, note) => {
      const input = el('input', { type: 'checkbox', class: 'switch', role: 'switch' });
      input.checked = !!s[key];
      input.addEventListener('change', () => { this.h.saveSettings({ [key]: input.checked }); this.updateFab(); renderTop(); });
      return el('div', { class: 'row' }, el('label', {}, label, note ? el('div', { class: 'note', text: note }) : null), input);
    };

    // Optional: bulk-set stages from a tracker CSV.
    const fileInput = el('input', { type: 'file', accept: '.csv,text/csv', style: 'display:none' });
    const importMsg = el('div', { class: 'note' });
    fileInput.addEventListener('change', async () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      try {
        const res = await this.h.importCsv(await f.text(), f.name);
        importMsg.className = 'note';
        importMsg.textContent = `Imported ${res.count} rows: ${res.strong} Learn, ${res.caught} Faint.` + (res.warnings.length ? ` ${res.warnings.length} warning(s): ${res.warnings.slice(0, 3).join(' ')}` : '');
        renderTop(); renderList();
      } catch (e) {
        importMsg.className = 'warn';
        importMsg.textContent = 'Import failed: ' + e.message;
      }
    });

    this.panelEl = el('div', { class: 'overlay', onclick: (e) => { if (e.target === this.panelEl) this.closePanel(); } },
      el('div', { class: 'panel', role: 'dialog', 'aria-label': 'Grammar highlighter settings' },
        el('h2', { text: 'Grammar highlighter' }),
        el('div', { class: 'row' }, el('span', { class: 'note', text: 'How often each point turns up in what you read.' }),
          el('button', { class: 'btn', text: 'Exposure stats', onclick: () => this.openStats() })),
        top,
        el('h3', { text: 'Grammar list' }),
        el('div', { class: 'filters' }, search),
        chips,
        list,
        bulk,
        el('div', { class: 'note', text: 'Learn = colour highlight · Faint = light underline · Known ✓ = you know it (no highlight). Saved automatically.' }),
        el('h3', { text: 'Display' }),
        toggle('enabled', 'Highlighting on'),
        toggle('caughtUnderline', 'Show Faint points', 'Turn off to hide the light underlines.'),
        (() => {
          const input = el('input', { type: 'checkbox', class: 'switch', role: 'switch' });
          input.checked = (s.defaultStage || 'learn') === 'learn';
          input.addEventListener('change', () => { this.h.saveSettings({ defaultStage: input.checked ? 'learn' : 'none' }); renderTop(); renderList(); });
          return el('div', { class: 'row' }, el('label', {}, 'Highlight points you haven\'t marked', el('div', { class: 'note', text: 'On: everything starts on Learn and you mark what you know. Off: only points you set to Learn or Faint show.' })), input);
        })(),
        toggle('showButton', 'Show floating 文 button', 'Settings stay reachable from the Violentmonkey menu.'),
        this.syncSection(() => { renderTop(); renderList(); }),
        el('details', {},
          el('summary', { text: 'Optional: import stages from a tracker CSV' }),
          el('div', { class: 'note', text: 'Not needed for normal use. A CSV with "#" and "Stage" columns sets many points at once (Confirmed/Heard → Learn, Caught → Faint) and replaces your current marks.' }),
          el('div', { class: 'row' }, el('div', { class: 'note', text: s.csvInfo ? `Last import: ${s.csvInfo.name} (${s.csvInfo.count} rows)` : '' }),
            el('button', { class: 'btn', text: 'Import CSV…', onclick: () => fileInput.click() })),
          fileInput, importMsg),
        el('div', { class: 'actions' },
          el('button', { class: 'btn primary', text: 'Done', onclick: () => this.closePanel() }))));
    this.root.append(this.panelEl);
  }

  // Cloud sync (optional) + manual JSON backup.
  syncSection(refresh) {
    const box = el('details', {});
    const render = (msg) => {
      const info = this.h.syncInfo();
      const configured = !!(info.url && info.token);
      box.open = configured || box.open;
      const status = el('div', { class: info.lastError && !msg ? 'warn' : 'note', text: msg ||
        (info.lastError ? `Last sync failed: ${info.lastError}`
          : info.lastSyncAt ? `Last synced ${new Date(info.lastSyncAt).toLocaleString()}`
            : configured ? 'Not synced yet.' : 'Not set up. Fill in the Worker URL and token to enable the Sync button.') });
      const url = el('input', { type: 'url', placeholder: 'https://grammar-sync.<you>.workers.dev', 'aria-label': 'Sync URL', value: info.url || '' });
      const token = el('input', { type: 'password', placeholder: 'Sync token', 'aria-label': 'Sync token', value: info.token || '', autocomplete: 'off' });
      const syncBtn = configured ? el('button', { class: 'btn primary', text: 'Sync now', onclick: async () => {
        syncBtn.disabled = true; syncBtn.textContent = 'Syncing…';
        try {
          const r = await this.h.syncNow();
          refresh();
          const ex = r.exposure || {};
          render(`Synced just now: sent ${r.sent}, ${r.changed} change(s) received.` + (ex.error ? ` (${ex.error})` : ` Exposure: ${ex.devices} device(s).`));
        } catch (e) { render(); }
      } }) : null;
      const claimN = info.unclaimed;
      const claim = claimN ? el('div', {},
        el('div', { class: 'note', text: `${claimN} selection(s) on this device date from before sync and have no timestamp, so they are never uploaded. Claim them once to push them on the next sync. Only do this on the device whose selections you want to keep.` }),
        el('button', { class: 'btn', text: `Claim existing selections (${claimN})`, onclick: () => { this.h.claimExisting(); render(); } })) : null;

      // backup
      const fileInput = el('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
      const backupMsg = el('div', { class: 'note' });
      fileInput.addEventListener('change', async () => {
        const f = fileInput.files && fileInput.files[0];
        if (!f) return;
        try {
          const n = this.h.importBackup(await f.text());
          backupMsg.className = 'note';
          backupMsg.textContent = `Imported: ${n} item(s) updated (newer local changes kept).`;
          refresh();
        } catch (e) { backupMsg.className = 'warn'; backupMsg.textContent = 'Import failed: ' + e.message; }
      });
      const exportBtn = el('button', { class: 'btn', text: 'Export JSON', onclick: () => {
        const blob = new Blob([this.h.exportBackup()], { type: 'application/json' });
        const a = el('a', { href: URL.createObjectURL(blob), download: `grammar-progress-${new Date().toISOString().slice(0, 10)}.json` });
        this.root.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      } });

      box.replaceChildren(...[
        el('summary', { text: configured ? 'Sync & backup' : 'Optional: sync & backup' }),
        el('div', { class: 'row' }, status, syncBtn),
        claim,
        el('div', { class: 'filters' }, url),
        el('div', { class: 'filters' }, token,
          el('button', { class: 'btn', text: 'Save', onclick: () => { this.h.saveSync(url.value, token.value); render(); } })),
        el('div', { class: 'note', text: 'Your marks stay on this device. Sync merges them with your own Cloudflare Worker: the newest change to each point wins. A device with nothing marked only receives.' }),
        el('div', { class: 'row' }, el('span', { class: 'note', text: 'Backup file:' }), exportBtn,
          el('button', { class: 'btn', text: 'Import JSON…', onclick: () => fileInput.click() })),
        fileInput, backupMsg,
      ].filter(Boolean));
    };
    render();
    return box;
  }

  // ---------- exposure stats ----------
  openStats() {
    this.mount();
    this.closePopup();
    if (this.panelEl) this.panelEl.remove();
    this.setTheme(pageIsDark(document.body));
    const all = this.h.exposureRows();
    const COLS = [
      ['level', 'Level', 'l'], ['id', '#', 'l'], ['pattern', 'Pattern', 'l pat'], ['status', 'Status', 'l'],
      ['total', 'Total', ''], ['last30', '30 days', ''], ['first', 'First seen', ''], ['last', 'Last seen', ''], ['pages', 'Pages', ''],
    ];
    const LEVELS = { N5: 0, N4: 1, N3: 2, N2: 3, N1: 4 };
    const day = (d) => (d == null ? '–' : new Date(d * 86400000).toISOString().slice(0, 10));
    const view = this.statsView || (this.statsView = { sort: 'total', dir: -1, status: 'all', level: 'all' });
    const cmp = {
      level: (a, b) => (LEVELS[a.level] ?? 9) - (LEVELS[b.level] ?? 9),
      id: (a, b) => (/^\d+$/.test(a.id) ? +a.id : 1e6) - (/^\d+$/.test(b.id) ? +b.id : 1e6) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
      pattern: (a, b) => a.pattern.localeCompare(b.pattern, 'ja'),
      status: (a, b) => a.status.localeCompare(b.status),
      first: (a, b) => (a.first ?? 1e9) - (b.first ?? 1e9),
      last: (a, b) => (a.last ?? -1) - (b.last ?? -1),
    };
    const summary = el('div', { class: 'note' });
    const tbody = el('tbody');
    const head = el('tr');
    const chipRow = (label, key, opts) => {
      const row = el('div', { class: 'fchips', role: 'group', 'aria-label': label }, el('span', { class: 'lbl', text: label }));
      for (const [v, t] of opts) row.append(el('button', { type: 'button', 'data-v': v, text: t, onclick: () => { view[key] = v; render(); } }));
      return row;
    };
    const statusChips = chipRow('Status', 'status', [['all', 'All'], ['learn', 'Learn'], ['faint', 'Faint'], ['known', 'Known'], ['not set', 'Not set']]);
    const levelChips = chipRow('Level', 'level', [['all', 'All'], ['N5', 'N5'], ['N4', 'N4'], ['N3', 'N3'], ['N2', 'N2'], ['N1', 'N1'], ['particle', 'Particles']]);
    const render = () => {
      for (const [row, key] of [[statusChips, 'status'], [levelChips, 'level']]) {
        for (const b of row.querySelectorAll('button')) { const on = b.dataset.v === view[key]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
      }
      const rows = all.filter((r) => (view.status === 'all' || r.status === view.status) &&
        (view.level === 'all' || (view.level === 'particle' ? !/^\d+$/.test(r.id) : r.level === view.level)));
      const c = cmp[view.sort] || ((a, b) => (a[view.sort] || 0) - (b[view.sort] || 0));
      rows.sort((a, b) => view.dir * c(a, b) || cmp.level(a, b) || cmp.id(a, b));
      head.replaceChildren(...COLS.map(([k, t, cls]) => el('th', {
        class: (cls.split(' ')[0] || '') + (view.sort === k ? ' on' : ''), scope: 'col', 'aria-sort': view.sort === k ? (view.dir > 0 ? 'ascending' : 'descending') : 'none',
        text: t + (view.sort === k ? (view.dir > 0 ? ' ▲' : ' ▼') : ''),
        onclick: () => { if (view.sort === k) view.dir = -view.dir; else { view.sort = k; view.dir = ['total', 'last30', 'pages', 'last'].includes(k) ? -1 : 1; } render(); },
      })));
      tbody.replaceChildren(...rows.map((r) => el('tr', { class: r.total ? '' : 'zero', title: r.examples.length ? r.examples.join('\n') : (r.detectable === false ? 'not detectable yet' : '') },
        el('td', { class: 'l', text: r.level }), el('td', { class: 'l', text: /^\d+$/.test(r.id) ? '#' + r.id : 'particle' }),
        el('td', { class: 'l pat', text: r.pattern }), el('td', { class: 'l', text: r.status }),
        el('td', { text: String(r.total) }), el('td', { text: String(r.last30) }),
        el('td', { text: day(r.first) }), el('td', { text: day(r.last) }), el('td', { text: String(r.pages) }))));
      const seen = rows.filter((r) => r.total > 0).length;
      summary.textContent = `${rows.length} point(s) shown · ${seen} seen at least once · ${rows.length - seen} never seen. Tap a column to sort.`;
    };
    const download = (text, type, ext) => {
      const blob = new Blob([text], { type });
      const a = el('a', { href: URL.createObjectURL(blob), download: `grammar-exposure-${new Date().toISOString().slice(0, 10)}.${ext}` });
      this.root.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    };
    const info = this.h.exposureInfo();
    render();
    this.panelEl = el('div', { class: 'overlay', onclick: (e) => { if (e.target === this.panelEl) this.closePanel(); } },
      el('div', { class: 'panel wide', role: 'dialog', 'aria-label': 'Grammar exposure stats' },
        el('div', { class: 'row' }, el('h2', { text: 'Exposure stats', style: 'margin:0' }),
          el('div', { class: 'actions' },
            el('button', { class: 'btn', text: 'CSV', title: 'Export CSV', onclick: () => download(this.h.exposureCsv(), 'text/csv', 'csv') }),
            el('button', { class: 'btn', text: 'JSON', title: 'Export JSON', onclick: () => download(this.h.exposureJson(), 'application/json', 'json') }),
            el('button', { class: 'btn', text: 'Settings', onclick: () => this.openPanel() }),
            el('button', { class: 'btn', text: 'Close', onclick: () => this.closePanel() }))),
        el('div', { class: 'note', text: `Counted on this device since v1.7.0${info.devices > 1 ? ` plus ${info.devices - 1} synced device(s)` : ''}. One encounter = one match in text near the screen, once per page and sentence per day, whatever the point's status. Hover a row (desktop) for recent example sentences; the CSV / JSON exports include them.` }),
        statusChips, levelChips, summary,
        el('div', { class: 'xscroll' }, el('table', { class: 'stats' }, el('thead', {}, head), tbody))));
    this.root.append(this.panelEl);
  }

  closePanel() {
    if (this.panelEl) { this.panelEl.remove(); this.panelEl = null; }
  }
}
