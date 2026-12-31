// Under- and over-fitting: raise the complexity of a model and watch the two errors part.
import { page, panel, two, button, knob, challenges, table, legend, plot, h, s, fill } from './kit.js';
import { num, rng } from '../core.js';

const truth = (x) => 5 + 3.1 * Math.sin(x * 0.75) - 0.12 * (x - 5) ** 2 + 0.9;
const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
// Least squares on Legendre polynomials (steady up to a high degree), by QR
function fit(L, deg) {
  const u = (x) => (x - 5) / 5;
  const row = (x) => { const t = u(x); const P = [1, t]; for (let k = 2; k <= deg; k += 1) P.push(((2 * k - 1) * t * P[k - 1] - (k - 1) * P[k - 2]) / k); return P.slice(0, deg + 1); };
  const A = L.map((p) => row(p.x)); const b = L.map((p) => p.y); const n = deg + 1;
  const R = Array.from({ length: n }, () => Array(n).fill(0)); const c = Array(n).fill(0);
  for (let j = 0; j < n; j += 1) {
    for (let k = 0; k < j; k += 1) { let d = 0; for (let i = 0; i < A.length; i += 1) d += A[i][k] * A[i][j]; R[k][j] = d; for (let i = 0; i < A.length; i += 1) A[i][j] -= d * A[i][k]; }
    const z = Math.sqrt(A.reduce((t, r) => t + r[j] ** 2, 0)); R[j][j] = z;
    for (const r of A) r[j] = z > 1e-9 ? r[j] / z : 0;
    let d = 0; for (let i = 0; i < A.length; i += 1) { d += A[i][j] * b[i]; } c[j] = d; for (let i = 0; i < A.length; i += 1) b[i] -= d * A[i][j];
  }
  const w = Array(n).fill(0);
  for (let j = n - 1; j >= 0; j -= 1) { let t = c[j]; for (let k = j + 1; k < n; k += 1) t -= R[j][k] * w[k]; w[j] = R[j][j] > 1e-9 ? t / R[j][j] : 0; }
  return (x) => row(x).reduce((t, v, i) => t + v * w[i], 0);
}
const err = (f, L) => Math.sqrt(L.reduce((t, p) => t + (f(p.x) - p.y) ** 2, 0) / L.length);
export default async ({ m, lab, tabs }) => {
  let seed = 4; let L; let V; let E;
  const MAX = 14;
  const P = plot({ w: 640, h: 400, x: [0, 10], y: [-2, 12], labels: ['x', 'y'] });
  const Q = plot({ w: 640, h: 300, x: [0, MAX + 0.5], y: [0, 3], labels: ['complexité (degré)', 'erreur'] });
  const deg = knob('Complexité du modèle (degré du polynôme)', { min: 1, max: MAX, value: 1 }, () => draw());
  const size = knob('Points d’entraînement', { min: 16, max: 200, step: 2, value: 18 }, () => data());
  const noise = knob('Bruit', { min: 0, max: 2, step: 0.1, value: 1, show: (v) => num(v, 1) }, () => data());
  const out = h('div');
  const defis = challenges(m, lab, [
    { id: 'simple', t: 'Montre un **underfitting** : les deux erreurs sont élevées et proches.', ok: (z) => z.d <= 2 && z.tr > 1.5 && z.va - z.tr < 0.8 },
    { id: 'complexe', t: 'Montre un **overfitting** : l’erreur de validation vaut plus du **double** de l’erreur train.', ok: (z) => z.va > 2 * z.tr },
    { id: 'bon', t: 'Avec au moins 0,8 de bruit, règle la complexité sur le **minimum de la validation**.', ok: (z) => z.noise >= 0.8 && z.d === z.best },
    { id: 'plus', t: 'Garde la complexité à **12 ou plus** et réduis l’écart sous **0,2** en ajoutant des points.', ok: (z) => z.d >= 12 && z.va - z.tr < 0.2 && z.n > 60 && z.noise >= 0.8 },
    { id: 'droite', t: 'Avec **200 points** et une **droite** : ajouter des données ne sauve pas un modèle trop simple.', ok: (z) => z.d === 1 && z.n === 200 },
  ]);
  function data() {
    const r = rng(seed); const mk = (n) => Array.from({ length: n }, (_, i) => { const x = n > 60 && n === 200 ? r() * 10 : ((i + r()) / n) * 10; return { x, y: truth(x) + gauss(r) * noise.value }; });
    L = mk(size.value); V = Array.from({ length: 150 }, () => { const x = 0.2 + r() * 9.6; return { x, y: truth(x) + gauss(r) * noise.value }; });
    E = Array.from({ length: MAX }, (_, i) => { const f = fit(L, i + 1); return [err(f, L), err(f, V)]; });
    draw();
  }
  function draw() {
    const f = fit(L, deg.value);
    const path = (g, a) => { let d = ''; for (let i = 0; i <= 240; i += 1) { const x = (i / 240) * 10; d += `${i ? 'L' : 'M'}${P.X(x).toFixed(1)} ${P.Y(Math.max(-3, Math.min(13, g(x)))).toFixed(1)}`; } return s('path', { d, fill: 'none', ...a }); };
    fill(P.front, path(truth, { stroke: 'var(--overlay1)', 'stroke-width': 1.6, 'stroke-dasharray': '5 5' }), V.slice(0, 60).map((p) => s('circle', { cx: P.X(p.x), cy: P.Y(p.y), r: 3.4, fill: 'none', stroke: 'var(--peach)', opacity: 0.75 })), L.map((p) => s('circle', { cx: P.X(p.x), cy: P.Y(p.y), r: 4.6, fill: 'var(--blue)', stroke: 'var(--mantle)' })), path(f, { stroke: 'var(--c)', 'stroke-width': 3 }));
    const cap = (v) => Math.min(3, v);
    const line = (k, c) => s('path', { d: E.map((e, i) => `${i ? 'L' : 'M'}${Q.X(i + 1)} ${Q.Y(cap(e[k]))}`).join(''), fill: 'none', stroke: c, 'stroke-width': 2.4 });
    const best = E.reduce((b, e, i) => (e[1] < E[b][1] ? i : b), 0) + 1;
    fill(Q.front, s('line', { x1: Q.X(deg.value), x2: Q.X(deg.value), y1: Q.Y(0), y2: Q.Y(3), stroke: 'var(--c)', 'stroke-width': 2, 'stroke-dasharray': '4 4' }), line(0, 'var(--blue)'), line(1, 'var(--peach)'), E.map((e, i) => [s('circle', { cx: Q.X(i + 1), cy: Q.Y(cap(e[0])), r: 3.6, fill: 'var(--blue)' }), s('rect', { x: Q.X(i + 1) - 3.4, y: Q.Y(cap(e[1])) - 3.4, width: 6.8, height: 6.8, fill: 'var(--peach)' })]).flat());
    const [tr, va] = E[deg.value - 1];
    fill(out, table(null, [['Erreur train', h('b', num(tr))], ['Erreur validation', h('b', num(va))], ['Écart', num(va - tr)]]), h('p', va > 1.7 * tr && deg.value > best ? 'Sur-apprentissage : la courbe passe par les points du train, bruit compris.' : tr > noise.value + 0.6 ? 'Sous-apprentissage : le modèle est trop simple, même sur le train.' : deg.value === best ? 'C’est le meilleur choix sur la validation.' : 'Les deux erreurs sont proches.'));
    defis.check({ d: deg.value, tr, va, best, n: size.value, noise: noise.value });
  }
  data();
  return { el: page({ lab, tabs }, two([P.svg, legend([['var(--blue)', 'train'], ['var(--peach)', 'validation (creux)'], ['var(--c)', 'le modèle'], ['var(--overlay1)', 'la vraie courbe, inconnue']]), h('h3', 'L’erreur selon la complexité'), Q.svg], [panel('Réglages', deg.el, size.el, noise.el, h('div.at-row', button('Autres points', () => { seed += 1; data(); }))), panel('Résultat', out), defis.el, h('p.at-soft', 'Le modèle est ici un polynôme, plus facile à dessiner. L’idée est la même pour k, C, γ ou la profondeur d’un arbre.')])) };
};
