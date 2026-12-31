// A real SVM: C, the kernel and gamma, and what they do to the margin.
import { page, panel, two, button, knob, choice, challenges, table, legend, plot, drag, h, s, fill } from './kit.js';
import { SETS, make, score, svm, raster, contour, dot, pc } from './ml-core.js';
import { num } from '../core.js';

const lg = (v) => { const x = 10 ** v; return num(x, x < 0.1 ? 3 : x < 1 ? 2 : x < 10 ? 1 : 0); };
export default async ({ m, lab, tabs }) => {
  let set = 'taches';
  let seed = 5;
  let L = make(set, 36, seed);
  let V = make(set, 120, seed + 500);
  const P = plot({ w: 660, h: 470, x: [0, 10], y: [0, 10], labels: ['feature 1', 'feature 2'] });
  const C = knob('C', { min: -2, max: 2, step: 0.25, value: 0, show: lg }, () => draw());
  const g = knob('γ (gamma)', { min: -2, max: 1.5, step: 0.25, value: 0, show: lg }, () => draw());
  const d = knob('d, le degré', { min: 2, max: 5, value: 2 }, () => draw());
  const kernel = choice([['lineaire', 'Linéaire'], ['poly', 'Polynomial'], ['rbf', 'RBF']], 'lineaire', () => draw());
  const what = choice(Object.entries(SETS).map(([a, b]) => [a, b[0]]), set, (v) => { set = v; fresh(); });
  const out = h('div');
  const layer = s('g'); const dots = s('g');
  P.front.append(layer, dots);
  let first = null;
  function fresh() { seed += 1; L = make(set, 36, seed); V = make(set, 120, seed + 500); first = null; draw(); }
  const defis = challenges(m, lab, [
    { id: 'marge', t: 'Noyau **linéaire**, jeu **Groupes qui se mêlent** : obtiens une marge **deux fois plus large** qu’avec C = 100.', ok: (z) => z.set === 'bruit' && z.kernel === 'lineaire' && z.marge > 2 * z.serree },
    { id: 'cercle', t: 'Jeu **Un groupe au centre** : dépasse **95 %** de validation. Le noyau linéaire n’y arrivera pas.', ok: (z) => z.set === 'cercle' && z.va > 0.95 },
    { id: 'coeur', t: 'Provoque un **sur-apprentissage** : 100 % sur le train, au moins 12 points de moins sur la validation.', ok: (z) => z.tr === 1 && z.tr - z.va >= 0.12 },
    { id: 'gerer', t: 'Jeu **Deux lunes** : au moins **95 %** de validation avec **moins de 20** vecteurs de support.', ok: (z) => z.set === 'lunes' && z.va >= 0.95 && z.sv < 20 },
    { id: 'inutile', t: 'Jeu **Deux groupes**, linéaire : déplace un point qui n’est **pas** un vecteur de support, sans que la frontière bouge.', ok: (z) => z.still },
  ]);
  let moved = null;
  function draw(light = false) {
    const M = svm(L, { C: 10 ** C.value, kernel: kernel.value, g: 10 ** g.value, d: d.value, max: light ? 6000 : 200000 });
    g.el.hidden = kernel.value !== 'rbf';
    d.el.hidden = kernel.value !== 'poly';
    const on = new Set(M.sv.map((v) => v.i));
    const n = light ? 40 : 80;
    fill(layer, raster(P, (x, y) => M.classe(x, y), light ? { nx: 48, ny: 32 } : {}), contour(P, M.f, 1, { stroke: 'var(--subtext0)', 'stroke-width': 1.3, 'stroke-dasharray': '6 5' }, n), contour(P, M.f, -1, { stroke: 'var(--subtext0)', 'stroke-width': 1.3, 'stroke-dasharray': '6 5' }, n), contour(P, M.f, 0, { stroke: 'var(--text)', 'stroke-width': 2.4 }, n));
    fill(dots, L.map((p, i) => [on.has(i) ? s('circle', { cx: P.X(p.x), cy: P.Y(p.y), r: 11, fill: 'none', stroke: 'var(--text)', 'stroke-width': 1.5 }) : null, dot(P, p, { i })]).flat());
    if (light) return;
    const tr = score(M.classe, L); const va = score(M.classe, V);
    const inMargin = L.filter((p) => (p.c ? 1 : -1) * M.f(p.x, p.y) < 0.999).length;
    fill(out, table(null, [['Train (36 points)', h('b', pc(tr))], ['Validation (120 points)', h('b', pc(va))], ['Vecteurs de support', h('b', String(M.sv.length))], ['Points dans la marge, ou du mauvais côté', String(inMargin)], ...(M.marge ? [['Largeur de la marge, 2/‖w‖', num(M.marge, 2)]] : [])]),
      h('p.at-soft', tr === 1 && va < 0.9 ? 'Le modèle contourne chaque point : il apprend par cœur. Diminue γ ou C.' : M.sv.length > 28 ? 'Presque tous les points servent de support : la frontière dépend de tout le monde.' : 'Seuls les points entourés tiennent la frontière. Les autres pourraient disparaître.'));
    const key = M.w ? [...M.w, M.b].map((v) => v.toFixed(3)).join() : '';
    const still = Boolean(moved != null && first && M.w && key === first.key && !on.has(moved) && !first.on.has(moved));
    if (moved == null || !still) first = { key, on };
    const serree = kernel.value === 'lineaire' ? svm(L, { C: 100 }).marge : 0;
    defis.check({ set, kernel: kernel.value, marge: M.marge, serree, tr, va, sv: M.sv.length, still: still && set === 'taches' });
    moved = null;
  }
  drag(P.svg, P.inv, (i, x, y) => { moved = i; L[i].x = Math.min(9.9, Math.max(0.1, x)); L[i].y = Math.min(9.9, Math.max(0.1, y)); draw(true); }, () => draw());
  draw();
  return { el: page({ lab, tabs }, two([what.el, P.svg, legend([['var(--blue)', 'rond'], ['var(--peach)', 'carré'], ['var(--text)', 'trait plein : la frontière'], ['var(--subtext0)', 'pointillés : les bords de la marge']]), h('p.at-soft', 'Les points **entourés** sont les vecteurs de support. Glisse-les, puis glisse les autres : tout n’a pas le même effet.'.replace(/\*\*/g, ''))], [panel('Réglages', kernel.el, C.el, g.el, d.el, h('div.at-row', button('Autres points', fresh))), panel('Résultat', out), defis.el])) };
};
