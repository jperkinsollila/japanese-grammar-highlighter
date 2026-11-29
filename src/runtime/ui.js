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
.chip { display: inline-flex; align-items: center; gap: 5px; border: 1px solid var(--line); border-radius: 999px; padding: 2px 8px; font-size: 12.5px; }
.switch { width: 42px; height: 24px; flex: none; appearance: none; -webkit-appearance: none; background: var(--line); border-radius: 12px; position: relative; cursor: pointer; margin: 0; }
.switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left .15s; }
.switch:checked { background: var(--accent); }
.switch:checked::after { left: 21px; }
.actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 16px; }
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

export class UI {
  constructor(handlers) {
    this.h = handlers; // { getSettings, saveSettings, importCsv, status }
    this.host = document.createElement('div');
    this.host.setAttribute(UI_ATTR, '');
    this.shadow = this.host.attachShadow({ mode: 'open' });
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
          el('span', { class: 'id', text: '#' + it.id }),
          el('span', { class: 'pat', text: it.pattern }),
          el('span', { class: 'stage', text: it.stage || '' })),
        it.meaning ? el('div', { class: 'mean', text: it.meaning }) : null,
        el('div', { class: 'span' }, '「', el('b', { text: it.text }), '」')));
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

  // ---------- settings panel ----------
  openPanel() {
    this.mount();
    this.closePopup();
    if (this.panelEl) this.panelEl.remove();
    this.setTheme(pageIsDark(document.body));
    const s = this.h.getSettings();
    const st = this.h.status();

    const fileInput = el('input', { type: 'file', accept: '.csv,text/csv', style: 'display:none' });
    const importMsg = el('div', { class: 'note' });
    fileInput.addEventListener('change', async () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      try {
        const res = await this.h.importCsv(await f.text(), f.name);
        importMsg.className = 'note';
        importMsg.textContent = `Imported ${res.count} rows: ${res.strong} strong, ${res.caught} caught.` + (res.warnings.length ? ` ${res.warnings.length} warning(s): ${res.warnings.slice(0, 3).join(' ')}` : '');
        this.openPanel();
      } catch (e) {
        importMsg.className = 'warn';
        importMsg.textContent = 'Import failed: ' + e.message;
      }
    });

    const toggle = (key, label, note) => {
      const input = el('input', { type: 'checkbox', class: 'switch', role: 'switch' });
      input.checked = !!s[key];
      input.addEventListener('change', () => { this.h.saveSettings({ [key]: input.checked }); this.updateFab(); });
      return el('div', { class: 'row' }, el('label', {}, label, note ? el('div', { class: 'note', text: note }) : null), input);
    };

    const ids = el('textarea', { placeholder: 'e.g. 57, 63, 120-125', 'aria-label': 'Active grammar IDs' });
    ids.value = s.manualIds || '';

    const legend = el('div', { class: 'legend' });
    for (const p of st.strong) {
      legend.append(el('span', { class: 'chip', title: p.meaning || '' },
        el('span', { class: 'dot', style: `background:${swatch(p.color)}` }), `#${p.id} ${p.pattern}`));
    }
    if (!st.strong.length) legend.append(el('span', { class: 'note', text: 'No strong points yet: import your CSV or type IDs below.' }));

    const info = s.csvInfo
      ? `Last import: ${s.csvInfo.name} (${s.csvInfo.count} rows, ${new Date(s.csvInfo.importedAt).toLocaleString()})`
      : 'No CSV imported yet.';

    this.panelEl = el('div', { class: 'overlay', onclick: (e) => { if (e.target === this.panelEl) this.closePanel(); } },
      el('div', { class: 'panel', role: 'dialog', 'aria-label': 'Grammar highlighter settings' },
        el('h2', { text: 'Grammar highlighter' }),
        el('div', { class: 'note', text: st.line }),
        st.unsupported.length ? el('div', { class: 'warn', text: `Active but not detectable yet: #${st.unsupported.join(', #')}` }) : null,
        st.strong.length > 20 ? el('div', { class: 'warn', text: `${st.strong.length} strong points are active; colours repeat after 12. Consider fewer at a time.` }) : null,
        el('h3', { text: 'Active now' }), legend,
        el('h3', { text: 'Stages from CSV' }),
        el('div', { class: 'row' }, el('div', { class: 'note', text: info }),
          el('button', { class: 'btn primary', text: 'Import CSV', onclick: () => fileInput.click() })),
        fileInput, importMsg,
        el('div', { class: 'note', text: 'Re-importing replaces all stages. Confirmed/Heard → strong highlight, Caught → faint underline.' }),
        el('h3', { text: 'Extra active IDs' }), ids,
        el('div', { class: 'note', text: 'Comma-separated # values (ranges like 120-125 work). These always get a strong highlight.' }),
        el('h3', { text: 'Display' }),
        toggle('enabled', 'Highlighting on'),
        toggle('caughtUnderline', 'Faint underline for Caught points'),
        toggle('showButton', 'Show floating 文 button', 'The settings stay reachable from the Violentmonkey menu.'),
        el('div', { class: 'actions' },
          el('button', { class: 'btn', text: 'Close', onclick: () => this.closePanel() }),
          el('button', { class: 'btn primary', text: 'Save IDs', onclick: () => { this.h.saveSettings({ manualIds: ids.value }); this.openPanel(); } }))));
    this.root.append(this.panelEl);
  }

  closePanel() {
    if (this.panelEl) { this.panelEl.remove(); this.panelEl = null; }
  }
}
