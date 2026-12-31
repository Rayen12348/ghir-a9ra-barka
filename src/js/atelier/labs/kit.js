// What every laboratory shares: the page, the sliders, the drawing board, the challenges.
import { h, s, fill, record, save, active, inline } from '../core.js';

export { h, s, fill, inline };
// The page: title, what to do, then the content.
export const page = ({ lab, tabs }, ...content) => h('div.at-lab', h('header', h('div', h('h1.mid', lab.nom), h('p', lab.desc)), tabs), content);
export const panel = (title, ...c) => h('section.at-panel', title ? h('h2', title) : null, c);
export const two = (a, b) => h('div.at-two', h('div', a), h('div', b));
export const button = (t, onclick, main) => h(`button.at-btn.small${main ? '.pri' : ''}`, { type: 'button', onclick }, t);
// A slider: knob('k', { min, max, step, value, show }, change) → { el, value, set }
export function knob(label, { min, max, step = 1, value, show = String }, change) {
  const out = h('output', show(value));
  const i = h('input', { type: 'range', min, max, step, 'aria-label': label, oninput: () => { api.value = +i.value; out.textContent = show(api.value); change?.(api.value); } });
  i.value = value;
  const api = { el: h('label.at-knob', h('span', { html: inline(label) }), out, i), value, set(v) { api.value = v; i.value = v; out.textContent = show(v); } };
  return api;
}
export function choice(options, value, change) {
  const el = h('div.at-seg', { role: 'group' }, options.map(([k, t]) => h('button', { type: 'button', data: { k }, 'aria-pressed': String(k === value), onclick: () => { api.set(k); change?.(k); } }, t)));
  const api = { el, value, set(k) { api.value = k; for (const b of el.children) b.setAttribute('aria-pressed', String(b.dataset.k === String(k))); } };
  return api;
}
export const tick = (label, value, change) => { const i = h('input', { type: 'checkbox', onchange: () => { api.value = i.checked; change?.(i.checked); } }); i.checked = value; const api = { el: h('label.at-row', { style: { margin: '8px 0', gap: '9px' } }, i, h('span', label)), value, set(v) { i.checked = v; api.value = v; } }; return api; };
export const table = (head, rows) => h('div.tab', h('table', head ? h('thead', h('tr', head.map((c) => h('th', c?.nodeType ? c : { html: inline(c) })))) : null, h('tbody', rows.map((r) => h('tr', r.map((c, i) => (c?.nodeType && /^T[DH]$/.test(c.tagName) ? c : h(i ? 'td' : 'th', c?.nodeType ? c : { html: inline(String(c)) }))))))));
export const legend = (l) => h('div.at-legend', l.map(([c, t]) => h('span', h('i', { style: { background: c } }), t)));

// Challenges: [{ id, t, ok: (state) => bool }]. check(state) ticks them, once and for all.
export function challenges(m, lab, list) {
  const L = (record(m.id).labos[lab.id] ??= {});
  L.defis ??= {};
  const items = list.map((c) => h('li' + (L.defis[c.id] ? '.ok' : ''), { html: inline(c.t) }));
  const el = h('section.at-panel', h('h2', 'Défis'), h('ol.at-chal', items));
  return {
    el,
    check(state) { list.forEach((c, i) => { if (L.defis[c.id]) return; let ok = false; try { ok = c.ok(state); } catch { ok = false; } if (ok) { L.defis[c.id] = 1; items[i].classList.add('ok'); active(m.id); save(m.id, true); } }); },
  };
}
// Axes for a plot: plot({ w, h, x: [min, max], y: [min, max] }) → { svg, X, Y, inv }
export function plot({ w = 640, h: H = 420, x, y, pad = 34, ticks = 5, labels = ['', ''] }) {
  const X = (v) => pad + ((v - x[0]) / (x[1] - x[0])) * (w - pad - 14);
  const Y = (v) => H - pad - ((v - y[0]) / (y[1] - y[0])) * (H - pad - 26);
  const nice = (a, b) => { const raw = (b - a) / ticks; const p = 10 ** Math.floor(Math.log10(raw)); const st = [1, 2, 5, 10].map((k) => k * p).find((k) => k >= raw); const out = []; for (let v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) out.push(Math.round(v * 1e6) / 1e6); return out; };
  const back = s('g');
  for (const v of nice(...x)) back.append(s('line', { class: 'gr', x1: X(v), x2: X(v), y1: Y(y[0]), y2: Y(y[1]) }), s('text', { x: X(v), y: H - pad + 17, 'text-anchor': 'middle' }, String(v).replace('.', ',')));
  for (const v of nice(...y)) back.append(s('line', { class: 'gr', x1: X(x[0]), x2: X(x[1]), y1: Y(v), y2: Y(v) }), s('text', { x: pad - 7, y: Y(v) + 4, 'text-anchor': 'end' }, String(v).replace('.', ',')));
  back.append(s('line', { class: 'ax', x1: X(x[0]), x2: X(x[1]), y1: Y(Math.max(y[0], Math.min(0, y[1]))), y2: Y(Math.max(y[0], Math.min(0, y[1]))) }), s('line', { class: 'ax', x1: X(Math.max(x[0], Math.min(0, x[1]))), x2: X(Math.max(x[0], Math.min(0, x[1]))), y1: Y(y[0]), y2: Y(y[1]) }));
  back.append(s('text', { x: w - 14, y: H - 4, 'text-anchor': 'end' }, labels[0]), s('text', { x: 6, y: 13 }, labels[1]));
  const front = s('g');
  const svg = s('svg', { class: 'at-svg', viewBox: `0 0 ${w} ${H}`, role: 'img' }, back, front);
  // From a pointer event to the plot's own numbers.
  const inv = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [x[0] + ((p.x - pad) / (w - pad - 14)) * (x[1] - x[0]), y[0] + ((H - pad - p.y) / (H - pad - 26)) * (y[1] - y[0])]; };
  return { svg, front, back, X, Y, inv };
}
// Lets the points of a plot be moved: onmove(index, x, y)
export function drag(svg, inv, onmove, onend) {
  let i = null;
  svg.addEventListener('pointerdown', (e) => { const t = e.target.closest('[data-i]'); if (!t) return; i = +t.dataset.i; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
  svg.addEventListener('pointermove', (e) => { if (i != null) onmove(i, ...inv(e)); });
  for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, () => { if (i != null) { i = null; onend?.(); } });
}
export const COLORS = ['var(--blue)', 'var(--peach)', 'var(--green)', 'var(--pink)', 'var(--yellow)', 'var(--teal)', 'var(--mauve)', 'var(--red)'];
