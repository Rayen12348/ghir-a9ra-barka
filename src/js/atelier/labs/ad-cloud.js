// A cloud of points, your own line against the least squares, and the covariance as rectangles.
import { page, panel, two, button, choice, tick, challenges, table, legend, plot, drag, h, s, fill, inline } from './kit.js';
import { num } from '../core.js';

const T = (v, d = 3) => num(v, d).replace(',', '{,}').replace(/\u202f/g, '\\,').replace('−', '-');
export function pairs(P) {
  const n = P.length; const a = (f) => P.reduce((t, p) => t + f(p), 0) / n;
  const mx = a((p) => p.x); const my = a((p) => p.y);
  const vx = a((p) => (p.x - mx) ** 2); const vy = a((p) => (p.y - my) ** 2); const c = a((p) => (p.x - mx) * (p.y - my));
  const r = vx > 1e-9 && vy > 1e-9 ? c / Math.sqrt(vx * vy) : 0; const k = vx > 1e-9 ? c / vx : 0;
  return { n, mx, my, vx, vy, c, r, a: k, b: my - k * mx };
}
const SETS = { cours: ['Les 5 étudiants du cours', [[1, 8], [2, 10], [3, 11], [4, 14], [5, 17]]], baisse: ['Ça descend', [[1, 17], [3, 14], [4, 15], [6, 9], [8, 8], [9, 4]]], rien: ['Aucun lien', [[1, 9], [2, 15], [4, 5], [5, 13], [7, 7], [8, 14], [9, 8]]], courbe: ['Une courbe', [[1, 16], [2, 11], [3, 7.5], [5, 4], [7, 7.5], [8, 11], [9, 16]]], isole: ['Un point isolé', [[1, 5], [1.5, 6], [2, 5.2], [2.4, 6.2], [1.8, 5.6], [9, 18]]] };
export default async ({ m, lab, tabs }) => {
  let P; let L; let moves = 0;
  const G = plot({ w: 680, h: 480, x: [0, 10], y: [0, 20], labels: ['X', 'Y'] });
  const back = s('g'); const line = s('g'); const dots = s('g');
  G.front.append(back, line, dots);
  const rect = tick('Montrer les rectangles de la covariance', true, () => draw());
  const best = tick('Montrer la droite des moindres carrés', false, () => draw());
  const set = choice(Object.entries(SETS).map(([k, v]) => [k, v[0]]), 'cours', (k) => load(k));
  const res = h('div'); const mine = h('div'); const how = h('div');
  const defis = challenges(m, lab, [
    { id: 'droite', t: 'Sans afficher la vraie droite, place la tienne avec une erreur **à moins de 5 %** du minimum.', ok: (z) => !z.best && z.moves > 0 && z.e <= z.min * 1.05 + 1e-9 && z.min > 0.01 },
    { id: 'moins', t: 'Obtiens une corrélation sous **−0,9**, avec au moins 5 points.', ok: (z) => z.r < -0.9 && z.n >= 5 },
    { id: 'zero', t: 'Un lien **évident** entre X et Y, mais |r| sous **0,1**. Quelle forme ?', ok: (z) => Math.abs(z.r) < 0.1 && z.set === 'courbe' },
    { id: 'isole', t: 'Jeu **Un point isolé** : déplace **ce seul point** pour faire tomber r sous **0,3**.', ok: (z) => z.set === 'isole' && z.r < 0.3 },
    { id: 'un', t: 'Aligne tous les points : r vaut **1**, à 0,002 près.', ok: (z) => z.r > 0.998 && z.n >= 4 },
  ]);
  let name = 'cours';
  function load(k) { name = k; P = SETS[k][1].map(([x, y]) => ({ x, y })); L = [{ x: 0.8, y: 10 }, { x: 9.2, y: 12 }]; moves = 0; draw(); }
  function draw() {
    const d = pairs(P);
    const col = (v) => (v >= 0 ? 'var(--green)' : 'var(--red)');
    fill(back, rect.value ? P.map((p) => { const v = (p.x - d.mx) * (p.y - d.my); return s('rect', { x: Math.min(G.X(p.x), G.X(d.mx)), y: Math.min(G.Y(p.y), G.Y(d.my)), width: Math.abs(G.X(p.x) - G.X(d.mx)), height: Math.abs(G.Y(p.y) - G.Y(d.my)), fill: col(v), opacity: 0.16, stroke: col(v) }); }) : null, s('line', { x1: G.X(d.mx), x2: G.X(d.mx), y1: G.Y(0), y2: G.Y(20), stroke: 'var(--overlay1)', 'stroke-dasharray': '4 5' }), s('line', { x1: G.X(0), x2: G.X(10), y1: G.Y(d.my), y2: G.Y(d.my), stroke: 'var(--overlay1)', 'stroke-dasharray': '4 5' }), s('text', { x: G.X(d.mx) + 6, y: G.Y(d.my) - 7, style: { fill: 'var(--text)', fontWeight: 600 } }, 'G'));
    const a = Math.abs(L[1].x - L[0].x) < 0.05 ? 0 : (L[1].y - L[0].y) / (L[1].x - L[0].x); const b = L[0].y - a * L[0].x;
    const seg = (k, o, c, w) => { let p = [[0, o], [10, k * 10 + o]]; if (Math.abs(k) > 1e-6) p = p.map(([x, y]) => (y > 20 ? [(20 - o) / k, 20] : y < 0 ? [-o / k, 0] : [x, y])); return s('line', { x1: G.X(p[0][0]), y1: G.Y(p[0][1]), x2: G.X(p[1][0]), y2: G.Y(p[1][1]), stroke: c, 'stroke-width': w }); };
    fill(line, P.map((p) => s('line', { x1: G.X(p.x), x2: G.X(p.x), y1: G.Y(p.y), y2: G.Y(Math.min(20, Math.max(0, a * p.x + b))), stroke: 'var(--yellow)', 'stroke-width': 1.4 })), best.value ? seg(d.a, d.b, 'var(--text)', 2.4) : null, seg(a, b, 'var(--c)', 2.8));
    fill(dots, P.map((p, i) => s('circle', { cx: G.X(p.x), cy: G.Y(p.y), r: 8, fill: 'var(--blue)', stroke: 'var(--mantle)', 'stroke-width': 1.5, 'data-i': i, style: { cursor: 'grab' } })), L.map((p, i) => s('rect', { x: G.X(p.x) - 8, y: G.Y(p.y) - 8, width: 16, height: 16, rx: 3, fill: 'var(--c)', stroke: 'var(--mantle)', 'stroke-width': 1.5, transform: `rotate(45 ${G.X(p.x)} ${G.Y(p.y)})`, 'data-i': P.length + i, style: { cursor: 'grab' } })));
    const E = (k, o) => P.reduce((t, p) => t + (p.y - k * p.x - o) ** 2, 0) / P.length;
    const e = E(a, b); const min = E(d.a, d.b);
    fill(res, table(null, [['G', `(${num(d.mx)} ; ${num(d.my)})`], ['V(X), V(Y)', `${num(d.vx, 3)} et ${num(d.vy, 3)}`], ['cov(X, Y)', h('b', { style: { color: col(d.c) } }, num(d.c, 3))], ['r', h('b', num(d.r, 3))]]), h('p.at-soft', Math.abs(d.r) < 0.2 ? 'Pas de lien linéaire. Regarde quand même le dessin.' : `Lien ${d.r > 0 ? 'positif' : 'négatif'} et ${Math.abs(d.r) > 0.85 ? 'fort' : Math.abs(d.r) > 0.5 ? 'moyen' : 'faible'}.`));
    fill(mine, h('p', { html: inline(`Ta droite : $\\hat{Y} = ${T(a, 2)}\\,X ${b < 0 ? '-' : '+'} ${T(Math.abs(b), 2)}$`) }), h('p', 'Moyenne des écarts au carré (traits jaunes) : ', h('b', num(e, 2)), best.value ? `. Le minimum possible est ${num(min, 2)}.` : `. ${e < min * 1.05 ? 'C’est presque le minimum.' : e < min * 1.5 ? 'Tu brûles.' : 'On peut faire mieux.'}`));
    fill(how, [`$\\text{cov} = \\frac{1}{${d.n}}\\left(${P.slice(0, 9).map((p) => T((p.x - d.mx) * (p.y - d.my), 2)).join(' + ').replace(/\+ -/g, '- ')}\\right) = ${T(d.c)}$`, `$r = \\frac{${T(d.c)}}{\\sqrt{${T(d.vx)} \\times ${T(d.vy)}}} = ${T(d.r)}$`, ...(best.value ? [`$a = \\frac{${T(d.c)}}{${T(d.vx)}} = ${T(d.a)}$ et $b = ${T(d.my, 2)} - ${d.a < 0 ? `(${T(d.a)})` : T(d.a)} \\times ${T(d.mx, 2)} = ${T(d.b)}$`] : [])].map((t) => h('p', { html: inline(t), style: { overflowX: 'auto' } })));
    defis.check({ ...d, e, min, best: best.value, moves, set: name });
  }
  drag(G.svg, G.inv, (i, x, y) => { const t = i < P.length ? P[i] : L[i - P.length]; if (i >= P.length) moves += 1; t.x = Math.round(Math.min(10, Math.max(0, x)) * 10) / 10; t.y = Math.round(Math.min(20, Math.max(0, y)) * 5) / 5; draw(); });
  load('cours');
  return { el: page({ lab, tabs }, two([set.el, G.svg, legend([['var(--blue)', 'les individus'], ['var(--c)', 'ta droite, par ses deux losanges'], ['var(--green)', 'produit positif'], ['var(--red)', 'produit négatif']]), h('div.at-toolbar', button('Ajouter un point', () => { if (P.length < 12) { P.push({ x: 5, y: 10 }); draw(); } }), button('Enlever le dernier', () => { if (P.length > 3) { P.pop(); draw(); } })), panel('Le calcul', how)], [panel('Le nuage', res, rect.el), panel('Ta droite', mine, best.el), defis.el])) };
};
