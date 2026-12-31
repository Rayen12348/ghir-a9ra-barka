// A series on an axis: slide the values, everything the course computes follows.
import { page, panel, two, button, challenges, table, legend, h, s, fill, inline } from './kit.js';
import { num, plural } from '../core.js';

const T = (v, d = 3) => num(v, d).replace(',', '{,}').replace(/\u202f/g, '\\,');
export function describe(L) {
  const S = [...L].sort((a, b) => a - b); const n = S.length;
  const mean = S.reduce((a, b) => a + b, 0) / n;
  const V = S.reduce((a, b) => a + (b - mean) ** 2, 0) / n; const sd = Math.sqrt(V);
  const count = new Map(); S.forEach((v) => count.set(v, (count.get(v) || 0) + 1));
  const top = Math.max(...count.values());
  return { S, n, mean, V, sd, r1: Math.ceil(n / 4), r3: Math.ceil((3 * n) / 4), q1: S[Math.ceil(n / 4) - 1], q3: S[Math.ceil((3 * n) / 4) - 1], med: n % 2 ? S[(n - 1) / 2] : (S[n / 2 - 1] + S[n / 2]) / 2, mode: top > 1 ? [...count].filter((c) => c[1] === top).map((c) => c[0]) : [], b1: sd > 1e-9 ? S.reduce((a, b) => a + (b - mean) ** 3, 0) / (n * sd ** 3) : 0 };
}
export default async ({ m, lab, tabs }) => {
  let L = [10, 1, 8, 14, 10, 13, 10, 14, 1];
  const W = 760; const H = 330; const MAX = 20;
  const X = (v) => 30 + (v / MAX) * (W - 60);
  const svg = s('svg', { class: 'at-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'La série sur un axe' });
  const type = h('input', { type: 'text', 'aria-label': 'La série', spellcheck: 'false', style: { flex: 1, minWidth: '200px' }, onchange: () => { const v = (type.value.match(/\d+/g) || []).map(Number).filter((x) => x <= MAX).slice(0, 30); if (v.length > 1) { L = v; draw(); } } });
  const res = h('div'); const how = h('div'); const say = h('p');
  const defis = challenges(m, lab, [
    { id: 'med', t: 'Écarte la moyenne d’**au moins 2** au-dessus de la médiane.', ok: (d) => d.mean - d.med >= 2 },
    { id: 'sym', t: 'Fabrique une série d’au moins 5 valeurs différentes, parfaitement **symétrique** : β₁ = 0.', ok: (d) => d.n >= 5 && d.sd > 0 && Math.abs(d.b1) < 1e-9 && new Set(d.S).size >= 5 },
    { id: 'gauche', t: 'Obtiens une série **étalée à gauche**, avec β₁ sous **−1**.', ok: (d) => d.b1 < -1 },
    { id: 'huit', t: 'Retrouve la série du cours dont la variance vaut **8** et la moyenne **12**, avec 5 valeurs.', ok: (d) => d.n === 5 && Math.abs(d.V - 8) < 1e-9 && d.mean === 12 },
    { id: 'iq', t: 'Garde une étendue d’au moins **15** avec un **IQ de 0**.', ok: (d) => d.S.at(-1) - d.S[0] >= 15 && d.q1 === d.q3 },
    { id: 'juste', t: 'Une série dont **N/4 tombe juste** : le rang ne s’arrondit pas.', ok: (d) => d.n % 4 === 0 && d.n >= 8 },
  ]);
  function draw() {
    const d = describe(L);
    const base = 172;
    const stack = new Map();
    const pts = L.map((v, i) => { const k = stack.get(v) || 0; stack.set(v, k + 1); return s('g', {}, s('circle', { cx: X(v), cy: base - 13 - k * 21, r: 9.5, fill: 'var(--c)', stroke: 'var(--mantle)', 'stroke-width': 1.5, 'data-i': i, style: { cursor: 'grab' } }), s('text', { x: X(v), y: base - 9 - k * 21, 'text-anchor': 'middle', style: { fill: 'var(--on-accent)', fontSize: '10.5px', fontWeight: 650, pointerEvents: 'none' } }, v)); });
    const axis = Array.from({ length: MAX + 1 }, (_, v) => [s('line', { x1: X(v), x2: X(v), y1: base, y2: base + 5, class: 'ax' }), v % 2 ? null : s('text', { x: X(v), y: base + 19, 'text-anchor': 'middle' }, v)]).flat();
    const y = 246; const lo = d.S[0]; const hi = d.S.at(-1);
    const mark = (v, c, t, dy) => [s('line', { x1: X(v), x2: X(v), y1: 24, y2: base, stroke: c, 'stroke-width': 2, 'stroke-dasharray': '5 4' }), s('text', { x: X(v), y: dy, 'text-anchor': 'middle', style: { fill: c, fontWeight: 600 } }, t)];
    const box = [s('line', { x1: X(lo), x2: X(d.q1), y1: y, y2: y, class: 'ax' }), s('line', { x1: X(d.q3), x2: X(hi), y1: y, y2: y, class: 'ax' }), ...[lo, hi].map((v) => s('line', { x1: X(v), x2: X(v), y1: y - 12, y2: y + 12, class: 'ax' })), s('rect', { x: X(d.q1), y: y - 23, width: Math.max(2, X(d.q3) - X(d.q1)), height: 46, rx: 4, fill: 'color-mix(in srgb, var(--c) 24%, transparent)', stroke: 'var(--c)', 'stroke-width': 1.6 }), s('line', { x1: X(d.med), x2: X(d.med), y1: y - 23, y2: y + 23, stroke: 'var(--text)', 'stroke-width': 4 }),
      ...[[lo, 'min', 0], [d.q1, 'Q1', 1], [d.med, 'médiane', 0], [d.q3, 'Q3', 1], [hi, 'max', 0]].map(([v, t, k]) => s('text', { x: X(v), y: y + 44 + k * 17, 'text-anchor': 'middle' }, `${t} ${num(v, 1)}`))];
    fill(svg, s('line', { x1: X(0), x2: X(MAX), y1: base, y2: base, class: 'ax' }), axis, mark(d.mean, 'var(--red)', `moyenne ${num(d.mean, 2)}`, 16), pts, box);
    if (document.activeElement !== type) type.value = L.join(' ');
    const sum3 = d.S.reduce((a, b) => a + (b - d.mean) ** 3, 0);
    fill(res, table(null, [['Moyenne', h('b', num(d.mean, 3))], ['Mode', d.mode.length ? d.mode.map((v) => num(v)).join(' et ') : 'aucun'], ['Médiane', num(d.med, 2)], ['Q1, Q3', `${num(d.q1)} et ${num(d.q3)}`], ['IQ', num(d.q3 - d.q1)], ['Étendue', num(hi - lo)], ['Variance', num(d.V, 3)], ['Écart-type', num(d.sd, 3)], ['Asymétrie β₁', num(d.b1, 3)]]));
    fill(how, h('p.at-mono', d.S.map((v, i) => [h('span', { style: { padding: '1px 4px', borderRadius: '5px', background: i === d.r1 - 1 || i === d.r3 - 1 ? 'color-mix(in srgb, var(--c) 30%, transparent)' : '' } }, v), ' '])),
      [`$N = ${d.n}$, donc la médiane est ${d.n % 2 ? `la valeur de rang ${(d.n + 1) / 2}` : `au milieu des rangs ${d.n / 2} et ${d.n / 2 + 1}`} : **${num(d.med, 2)}**.`, `$N/4 = ${T(d.n / 4)}$, rang **${d.r1}** : Q1 = **${num(d.q1)}**. $3N/4 = ${T((3 * d.n) / 4)}$, rang **${d.r3}** : Q3 = **${num(d.q3)}**.`, `$V = ${T(d.S.reduce((a, b) => a + b * b, 0) / d.n)} - ${T(d.mean)}^2 = ${T(d.V)}$`, d.sd > 0 ? `$\\beta_1 = \\frac{${T(sum3, 1)}}{${d.n} \\times ${T(d.sd ** 3, 2)}} = ${T(d.b1)}$` : 'Toutes les valeurs sont égales : l’écart-type est nul, β₁ n’a pas de sens.'].map((t) => h('p', { html: inline(t) })));
    say.textContent = Math.abs(d.b1) < 0.15 ? 'La série est à peu près symétrique : moyenne et médiane se touchent presque.' : d.b1 > 0 ? 'Étalée à droite : quelques grandes valeurs tirent la moyenne.' : 'Étalée à gauche : quelques petites valeurs tirent la moyenne vers le bas.';
    defis.check(d);
  }
  let on = null;
  const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return Math.min(MAX, Math.max(0, Math.round(((p.x - 30) / (W - 60)) * MAX))); };
  svg.addEventListener('pointerdown', (e) => { const t = e.target.closest('[data-i]'); if (!t) return; on = +t.dataset.i; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
  svg.addEventListener('pointermove', (e) => { if (on == null) return; const v = at(e); if (v !== L[on]) { L[on] = v; draw(); } });
  for (const k of ['pointerup', 'pointercancel']) svg.addEventListener(k, () => { on = null; });
  const load = (v) => () => { L = [...v]; draw(); };
  draw();
  return { el: page({ lab, tabs }, two([svg, legend([['var(--red)', 'moyenne'], ['var(--text)', 'médiane'], ['var(--c)', 'de Q1 à Q3']]), say, h('div.at-toolbar', type, button('Ajouter une valeur', () => { if (L.length < 30) { L.push(10); draw(); } }), button('Enlever la dernière', () => { if (L.length > 2) { L.pop(); draw(); } })), h('div.at-toolbar', button('L’exercice du cours', load([10, 1, 8, 14, 10, 13, 10, 14, 1])), button('2, 2, 3, 9', load([2, 2, 3, 9])), button('Salaires', load([3, 3, 4, 4, 5, 20]))), panel('Le calcul, comme sur ta copie', how)], [panel('Résultats', res, h('p.at-soft', 'On divise par N, comme dans le cours.')), defis.el])) };
};
