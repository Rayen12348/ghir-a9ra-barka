// Grow a decision tree by choosing the questions, then compare with CART and a forest.
import { page, panel, two, button, knob, choice, challenges, table, legend, plot, h, s, fill, inline } from './kit.js';
import { score, gini, split, bestSplit, cart, walk, leaves, forest, raster, dot, pc } from './ml-core.js';
import { num, rng, plural } from '../core.js';

const VAR = { x: 'révision', y: 'absences' };
const CLASSE = ['ajourné', 'admis'];
const T = (v) => num(v, 2);
// Hours of work and absences decide, with a little noise.
const students = (seed, n) => { const r = rng(seed); return Array.from({ length: n }, () => { const x = Math.round(r() * 95) / 10 + 0.2; const y = Math.round(r() * 95) / 10 + 0.2; const c = +(x > 6.4 ? y < 7.8 : x > 3.4 ? y < 4.2 : false); return { x, y, c: r() < 0.07 ? 1 - c : c }; }); };
export default async ({ m, lab, tabs }) => {
  let seed = 2;
  let L; let V; let tree; let at; let mode; let zero;
  const P = plot({ w: 640, h: 440, x: [0, 10], y: [0, 10], labels: ['révision (h par semaine)', 'absences'] });
  const bg = s('g'); const cut = s('g'); const dots = s('g');
  P.front.append(bg, dots, cut);
  const v = choice([['x', 'révision ≤ seuil ?'], ['y', 'absences ≤ seuil ?']], 'x', () => draw());
  const t = knob('Seuil', { min: 0.5, max: 9.5, step: 0.1, value: 5, show: T }, () => draw());
  const calc = h('div'); const view = h('div'); const scores = h('div');
  const who = choice([['moi', 'Mon arbre'], ['cart', 'CART, sans limite'], ['cart3', 'CART, max_depth = 3'], ['foret', 'Forêt de 50 arbres']], 'moi', (k) => { mode = k; draw(); });
  const defis = challenges(m, lab, [
    { id: 'nulle', t: 'Trouve une question au **gain presque nul** (moins de 0,005) avec au moins 5 élèves de chaque côté.', ok: (z) => z.gain < 0.005 && z.a >= 5 && z.b >= 5 },
    { id: 'meilleure', t: 'À la racine, pose **la meilleure première question**, celle que CART choisirait.', ok: (z) => z.root },
    { id: 'pure', t: 'Obtiens une feuille **pure** d’au moins 8 élèves.', ok: (z) => z.pure },
    { id: 'cinq', t: 'Dépasse **85 %** de validation avec **5 feuilles au plus**.', ok: (z) => z.mine && z.va > 0.85 && z.leaves <= 5 },
    { id: 'coeur', t: 'Compare CART sans limite et la forêt : lequel a **100 %** sur le train et la **moins bonne** validation ?', ok: (z) => z.seen.has('cart') && z.seen.has('foret') },
  ]);
  const seen = new Set();
  function fresh() { seed += 1; L = students(seed, 60); V = students(seed + 900, 200); tree = { L, g: gini(L), box: [0, 10, 0, 10], c: +(L.filter((p) => p.c).length * 2 > L.length) }; at = tree; zero = false; draw(); }
  const all = (n) => (n.q ? [...all(n.A), ...all(n.B)] : [n]);
  function ask() {
    const q = split(at.L, v.value, t.value);
    if (!q.A.length || !q.B.length) return;
    const kid = (S, box) => ({ L: S, g: gini(S), box, up: at, c: +(S.filter((p) => p.c).length * 2 > S.length) });
    const [x0, x1, y0, y1] = at.box;
    const root = at === tree && Math.abs(q.gain - bestSplit(L).gain) < 0.004;
    at.q = q;
    at.A = kid(q.A, v.value === 'x' ? [x0, t.value, y0, y1] : [x0, x1, y0, t.value]);
    at.B = kid(q.B, v.value === 'x' ? [t.value, x1, y0, y1] : [x0, x1, t.value, y1]);
    zero = root;
    at = all(tree).sort((a, b) => b.g * b.L.length - a.g * a.L.length)[0];
    draw();
    zero = false;
  }
  // The tree, drawn as boxes from the root down
  function sketch(root) {
    const pos = new Map();
    let k = 0;
    let deep = 0;
    (function place(n, d) { deep = Math.max(deep, d); if (n.q) { place(n.A, d + 1); place(n.B, d + 1); pos.set(n, [(pos.get(n.A)[0] + pos.get(n.B)[0]) / 2, d]); } else { pos.set(n, [k, d]); k += 1; } }(root, 0));
    const W = Math.max(3, k) * 104; const H = (deep + 1) * 84;
    const X = (n) => pos.get(n)[0] * 104 + 52 + (W - k * 104) / 2; const Y = (n) => pos.get(n)[1] * 84 + 30;
    const g = s('svg', { class: 'at-svg', viewBox: `0 0 ${W} ${H}`, style: { maxHeight: '420px', maxWidth: `${W * 1.25}px`, margin: '0 auto' } });
    for (const [n] of pos) if (n.q) for (const [c, w] of [[n.A, 'oui'], [n.B, 'non']]) g.append(s('line', { x1: X(n), y1: Y(n) + 22, x2: X(c), y2: Y(c) - 22, class: 'ax' }), s('text', { x: (X(n) + X(c)) / 2 + (w === 'oui' ? -14 : 14), y: (Y(n) + Y(c)) / 2 + 2, 'text-anchor': 'middle' }, w));
    for (const [n] of pos) {
      const c = n.c ? 'var(--peach)' : 'var(--blue)';
      const ones = n.L.filter((p) => p.c).length;
      const e = s('g', { style: { cursor: root === tree && !n.q ? 'pointer' : 'default' }, onclick: () => { if (root === tree && !n.q) { at = n; draw(); } } }, s('rect', { x: X(n) - 49, y: Y(n) - 22, width: 98, height: 44, rx: 9, fill: `color-mix(in srgb, ${c} ${Math.round(34 - n.g * 50)}%, var(--mantle))`, stroke: n === at && root === tree ? 'var(--text)' : c, 'stroke-width': n === at && root === tree ? 2.4 : 1.2 }),
        s('text', { x: X(n), y: Y(n) - 4, 'text-anchor': 'middle', style: { fill: 'var(--text)', fontWeight: 600, fontSize: '11.5px' } }, n.q ? `${VAR[n.q.v]} ≤ ${T(n.q.t)}` : CLASSE[n.c]), s('text', { x: X(n), y: Y(n) + 12, 'text-anchor': 'middle', style: { fontSize: '11px' } }, `${n.L.length - ones} / ${ones} · G ${num(n.g, 3)}`));
      g.append(e);
    }
    return h('div', { style: { overflowX: 'auto' } }, g);
  }
  let grown = {};
  function draw() {
    const S = at.L;
    const q = split(S, v.value, t.value);
    const mine = who.value === 'moi';
    if (grown.of !== L) grown = { of: L };
    const M = mine ? { c: walk(tree), n: leaves(tree), root: tree } : who.value === 'foret' ? (grown.foret ??= (() => { const F = forest(L, 50, 7); return { c: F.classe, part: F.part, n: 0 }; })()) : (grown[who.value] ??= (() => { const C = cart(L, { depth: who.value === 'cart3' ? 3 : 99 }); return { c: walk(C), n: leaves(C), root: C }; })());
    seen.add(who.value);
    fill(bg, raster(P, M.part || M.c));
    const [x0, x1, y0, y1] = at.box;
    fill(dots, L.map((p) => { const e = dot(P, p); if (mine && !S.includes(p)) e.setAttribute('opacity', 0.28); return e; }));
    fill(cut, mine ? [s('rect', { x: P.X(x0) + 1, y: P.Y(y1) + 1, width: P.X(x1) - P.X(x0) - 2, height: P.Y(y0) - P.Y(y1) - 2, fill: 'none', stroke: 'var(--text)', 'stroke-width': 1.8, style: { pointerEvents: 'none' } }), v.value === 'x' ? (t.value > x0 && t.value < x1 ? s('line', { x1: P.X(t.value), x2: P.X(t.value), y1: P.Y(y0), y2: P.Y(y1), stroke: 'var(--c)', 'stroke-width': 3 }) : null) : t.value > y0 && t.value < y1 ? s('line', { x1: P.X(x0), x2: P.X(x1), y1: P.Y(t.value), y2: P.Y(t.value), stroke: 'var(--c)', 'stroke-width': 3 }) : null] : []);
    const cnt = (A) => { const o = A.filter((p) => p.c).length; return `${A.length - o} / ${o}`; };
    const none = !q.A.length || !q.B.length;
    fill(calc, table(['', CLASSE.join(' / '), 'Gini'], [['Ce groupe', cnt(S), num(q.g, 4)], ['Oui', cnt(q.A), q.A.length ? num(gini(q.A), 4) : '–'], ['Non', cnt(q.B), q.B.length ? num(gini(q.B), 4) : '–']]),
      none ? h('p.at-soft', 'Tout le monde est du même côté : cette question ne sépare rien ici.') : h('p', { html: inline(`Moyenne : $\\frac{${q.A.length}}{${S.length}} \\times ${num(gini(q.A), 3).replace(',', '{,}')} + \\frac{${q.B.length}}{${S.length}} \\times ${num(gini(q.B), 3).replace(',', '{,}')} = ${num(q.w, 4).replace(',', '{,}')}$. **Gain : ${num(q.gain, 4)}**`) }));
    go.disabled = none || !mine || at.g === 0;
    fill(view, M.root ? (mine ? sketch(tree) : sketchCart(M.root)) : h('p.at-soft', 'Cinquante arbres : chacun a reçu un tirage avec remise des élèves (bootstrap) et ne regarde qu’une feature au hasard à chaque question. Ils votent. Le fond est plus foncé là où ils sont d’accord.'));
    const tr = score(M.c, L); const va = score(M.c, V);
    fill(scores, table(null, [['Train (60 élèves)', h('b', pc(tr))], ['Validation (200 élèves)', h('b', pc(va))], ...(M.n ? [['Feuilles', String(M.n)]] : [])]), at.g === 0 && mine ? h('p.at-soft', 'Cette feuille est pure : plus rien à demander ici. Clique sur une autre feuille.') : null);
    defis.check({ gain: none ? 1 : q.gain, a: q.A.length, b: q.B.length, root: zero, pure: mine && tree.q && all(tree).some((n) => n.g === 0 && n.L.length >= 8), mine, va, leaves: M.n, seen });
  }
  const sketchCart = (C) => (leaves(C) <= 14 ? sketch(C) : h('p.at-soft', `${plural(leaves(C), 'feuille')} : l’arbre entier ne tient pas à l’écran. Il a isolé chaque erreur du train dans son propre petit rectangle.`));
  const go = button('Poser cette question', ask, true);
  fresh();
  return { el: page({ lab, tabs }, two([P.svg, legend([['var(--blue)', 'rond : ajourné'], ['var(--peach)', 'carré : admis']]), panel('L’arbre', h('p.at-soft', 'Clique sur une feuille pour la couper à son tour.'), view)], [panel('La prochaine question', v.el, t.el, calc, h('div.at-row', go, button('Recommencer', () => { seed -= 1; fresh(); }), button('Autres élèves', fresh))), panel('Qui décide ?', who.el, scores), defis.el])) };
};
