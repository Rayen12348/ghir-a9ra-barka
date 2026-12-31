// k-NN by hand: move the points and the "?", watch the vote and the border.
import { page, panel, two, button, knob, choice, tick, challenges, table, legend, plot, drag, h, s, fill } from './kit.js';
import { SETS, make, score, nearest, vote, knn, raster, dot, pc, NAMES } from './ml-core.js';
import { num, rng } from '../core.js';

// Age and income: the age decides, the income only has bigger numbers.
const people = (seed, n) => { const r = rng(seed); return Array.from({ length: n }, () => { const x = r() * 10; const c = +(x + (r() - 0.5) * 1.6 > 5); return { x, y: r() * 10, c }; }); };
export default async ({ m, lab, tabs }) => {
  let set = 'taches';
  let L = make('taches', 41, 3);
  let V = make('taches', 80, 1003);
  let q = { x: 5, y: 5.2 };
  const P = plot({ w: 660, h: 470, x: [0, 10], y: [0, 10], labels: ['feature 1', 'feature 2'] });
  const k = knob('k, le nombre de voisins', { min: 1, max: 41, value: 5 }, () => draw());
  const dist = choice([['euclide', 'Euclidienne'], ['manhattan', 'Manhattan']], 'euclide', () => draw());
  const poids = choice([['non', 'Vote simple'], ['oui', 'Pondéré, 1/d']], 'non', () => draw());
  const scale = tick('Mettre les deux features à l’échelle', false, () => draw());
  const what = choice([...Object.entries(SETS).filter(([a]) => a !== 'cercle').map(([a, b]) => [a, b[0]]), ['gens', 'Âge et revenu']], set, (v) => { set = v; fresh(); });
  const scores = h('div');
  const votes = h('div');
  const lines = s('g'); const dots = s('g'); const bg = s('g'); const ask = s('g');
  P.front.append(bg, lines, dots, ask);
  let seed = 3;
  function fresh() { seed += 1; L = set === 'gens' ? people(seed, 41) : make(set, 41, seed); V = set === 'gens' ? people(seed + 500, 80) : make(set, 80, seed + 500); scale.el.hidden = set !== 'gens'; draw(); }
  const defis = challenges(m, lab, [
    { id: 'un', t: '**k = 1** : obtiens 100 % sur le train et moins sur la validation. Quel nom porte ce défaut ?', ok: (z) => z.k === 1 && z.tr === 1 && z.va < 1 },
    { id: 'tout', t: 'Règle k pour que le modèle réponde **la même classe partout**.', ok: (z) => z.k === 41 && z.flat },
    { id: 'desaccord', t: 'Place le « ? » là où le vote **simple** et le vote **pondéré** ne disent pas la même chose.', ok: (z) => z.k > 1 && z.a !== z.b },
    { id: 'echelle', t: 'Jeu **Âge et revenu** : mets à l’échelle et gagne au moins 10 points de validation.', ok: (z) => z.set === 'gens' && z.scaled && z.va - z.raw >= 0.1 },
    { id: 'mieux', t: 'Jeu **Groupes qui se mêlent** : trouve un k qui fait mieux que k = 1 sur la validation, avec un train **sous** 100 %.', ok: (z) => z.set === 'bruit' && z.tr < 1 && z.va > z.va1 },
  ]);
  // Real units for age and income: 1 square = 5.2 years, or 9 500 dinars.
  const opts = (sc) => ({ d: dist.value, weighted: poids.value === 'oui', ...(set === 'gens' && !sc ? { sx: 5.2, sy: 9500 } : {}) });
  function draw(light = false) {
    const o = opts(scale.value);
    const f = knn(L, k.value, o);
    fill(bg, raster(P, f, light ? { nx: 48, ny: 32 } : {}));
    const N = nearest(L, q.x, q.y, k.value, o);
    fill(lines, N.slice(0, 40).map((n) => s('line', { x1: P.X(q.x), y1: P.Y(q.y), x2: P.X(n.p.x), y2: P.Y(n.p.y), stroke: n.p.c ? 'var(--peach)' : 'var(--blue)', 'stroke-width': 1.6, opacity: 0.75 })));
    fill(dots, L.map((p, i) => dot(P, p, { i })));
    fill(ask, s('circle', { cx: P.X(q.x), cy: P.Y(q.y), r: 13, fill: 'var(--mantle)', stroke: 'var(--text)', 'stroke-width': 2, 'data-i': L.length, style: { cursor: 'grab' } }), s('text', { x: P.X(q.x), y: P.Y(q.y) + 5, 'text-anchor': 'middle', style: { fontSize: '15px', fontWeight: 700, fill: 'var(--text)', pointerEvents: 'none' } }, '?'));
    const A = vote(N, false); const B = vote(N, true); const W = o.weighted ? B : A;
    const dec = (n) => (set === 'gens' && !scale.value ? num(n, 0) : num(n, 2));
    fill(votes, h('p', 'Le « ? » est classé ', h('b', NAMES[W.c]), ` : ${NAMES[0]} ${num(W.t[0], 2)}, ${NAMES[1]} ${num(W.t[1], 2)}.`), table(['Voisin', 'Distance', 'Classe', 'Poids 1/d'], N.slice(0, 7).map((n, i) => [String(i + 1), dec(n.d), NAMES[n.p.c], num(1 / Math.max(n.d, 1e-9), set === 'gens' && !scale.value ? 5 : 2)])), N.length > 7 ? h('p.at-soft', `… et ${N.length - 7} autre(s).`) : null);
    if (light) return;
    const tr = score(f, L); const va = score(f, V);
    const raw = set === 'gens' ? score(knn(L, k.value, opts(false)), V) : va;
    const va1 = score(knn(L, 1, o), V);
    fill(scores, table(null, [['Train (41 points)', h('b', pc(tr))], ['Validation (80 points cachés)', h('b', pc(va))]]), h('p.at-soft', k.value === 1 ? 'Chaque point est son propre voisin : 100 % sur le train ne prouve rien.' : tr - va > 0.12 ? 'Grand écart entre train et validation : sur-apprentissage.' : k.value > 30 ? 'k est énorme : le modèle ne regarde presque plus où il est.' : 'Compare toujours sur la validation, jamais sur le train.'));
    const corners = [[0.5, 0.5], [9.5, 0.5], [0.5, 9.5], [9.5, 9.5], [5, 5]].map((c) => f(...c));
    defis.check({ k: k.value, tr, va, va1, raw, set, scaled: scale.value, a: A.c, b: B.c, flat: new Set(corners).size === 1 });
  }
  drag(P.svg, P.inv, (i, x, y) => { const t = i === L.length ? q : L[i]; t.x = Math.min(9.9, Math.max(0.1, x)); t.y = Math.min(9.9, Math.max(0.1, y)); draw(true); }, () => draw());
  scale.el.hidden = true;
  draw();
  return { el: page({ lab, tabs }, two([what.el, P.svg, legend([['var(--blue)', 'rond'], ['var(--peach)', 'carré']]), h('p.at-soft', 'Glisse n’importe quel point, ou le « ? ». Le fond montre ce que le modèle répondrait à chaque endroit.')], [panel('Réglages', k.el, dist.el, poids.el, scale.el, h('div.at-row', button('Autres points', fresh))), panel('Scores', scores), panel('Le vote', votes), defis.el])) };
};
