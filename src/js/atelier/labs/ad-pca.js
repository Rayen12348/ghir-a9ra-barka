// Principal components from any small table, in the course's steps, each one shown.
import { page, panel, two, button, choice, challenges, table, plot, h, s, fill, inline, COLORS } from './kit.js';
import { num } from '../core.js';

const T = (v, d = 3) => { const r = Math.abs(v) < 5e-4 ? 0 : v; return num(r, d).replace(',', '{,}').replace(/\u202f/g, '\\,').replace('−', '-'); };
const mat = (M, d) => `\\begin{pmatrix} ${M.map((r) => r.map((v) => T(v, d)).join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;
// Eigenvalues and vectors of a symmetric matrix (Jacobi rotations), largest first
export function eigen(A) {
  const n = A.length; const M = A.map((r) => [...r]); const V = M.map((_, i) => M.map((__, j) => +(i === j)));
  for (let k = 0; k < 100; k += 1) {
    let p = 0; let q = 1; let max = 0;
    for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) if (Math.abs(M[i][j]) > max) { max = Math.abs(M[i][j]); p = i; q = j; }
    if (max < 1e-12) break;
    const t = 0.5 * Math.atan2(2 * M[p][q], M[p][p] - M[q][q]); const c = Math.cos(t); const d = Math.sin(t);
    for (let i = 0; i < n; i += 1) { const a = M[i][p]; const b = M[i][q]; M[i][p] = c * a + d * b; M[i][q] = -d * a + c * b; }
    for (let i = 0; i < n; i += 1) { const a = M[p][i]; const b = M[q][i]; M[p][i] = c * a + d * b; M[q][i] = -d * a + c * b; }
    for (let i = 0; i < n; i += 1) { const a = V[i][p]; const b = V[i][q]; V[i][p] = c * a + d * b; V[i][q] = -d * a + c * b; }
  }
  return M.map((_, i) => { let u = V.map((r) => r[i]); const lead = u.reduce((a, b) => (Math.abs(b) > Math.abs(a) + 1e-9 ? b : a), 0); if (lead < 0) u = u.map((v) => -v); return { l: Math.max(0, M[i][i]), u }; }).sort((a, b) => b.l - a.l);
}
export function pca(X, norm) {
  const n = X.length; const p = X[0].length; const J = [...Array(p).keys()];
  const g = J.map((j) => X.reduce((t, r) => t + r[j], 0) / n);
  const Xc = X.map((r) => r.map((v, j) => v - g[j]));
  const sd = J.map((j) => Math.sqrt(Xc.reduce((t, r) => t + r[j] ** 2, 0) / n));
  const Z = norm ? Xc.map((r) => r.map((v, j) => (sd[j] > 1e-9 ? v / sd[j] : 0))) : Xc;
  const S = J.map((i) => J.map((j) => Z.reduce((t, r) => t + r[i] * r[j], 0) / n));
  const E = eigen(S); const total = E.reduce((t, e) => t + e.l, 0);
  const Y = Z.map((r) => E.map((e) => r.reduce((t, v, j) => t + v * e.u[j], 0)));
  const C = J.map((j) => E.map((e) => { const w = norm ? 1 : sd[j]; return w > 1e-9 ? (Math.sqrt(e.l) * e.u[j]) / w : 0; }));
  return { n, p, g, Xc, sd, Z, S, E, total, Y, C };
}
const SETS = {
  norm: ['L’exemple du chapitre III', [[2, 4, 1], [4, 2, 3], [6, 6, 5]], true],
  quatre: ['Le tableau 4 × 3', [[1, 2, 3], [2, 3, 4], [3, 2, 1], [4, 3, 2]], false],
  deux: ['Trois points alignés', [[1, 1], [2, 2], [3, 3]], false],
  notes: ['Notes de six étudiants', [[14, 15, 8, 9], [9, 8, 14, 15], [12, 13, 12, 11], [17, 16, 10, 8], [7, 9, 16, 14], [11, 10, 11, 13]], true],
};
export default async ({ m, lab, tabs }) => {
  let X; let step = 1; let cur = 'norm';
  const norm = choice([['non', 'ACP simple'], ['oui', 'ACP normée']], 'oui', () => draw());
  const grid = h('div'); const steps = h('div'); const side = h('div');
  const set = choice(Object.entries(SETS).map(([k, v]) => [k, v[0]]), cur, (k) => load(k));
  const defis = challenges(m, lab, [
    { id: 'tout', t: 'Déroule les **dix étapes** de l’exemple du chapitre III.', ok: (z) => z.set === 'norm' && z.step === 10 },
    { id: 'un', t: 'Un tableau d’au moins 3 variables où le premier axe porte **plus de 95 %**.', ok: (z) => z.p >= 3 && z.R.E[0].l / z.R.total > 0.95 },
    { id: 'egal', t: 'Deux variables **sans lien** en ACP normée : les deux axes portent 50 % chacun.', ok: (z) => z.norm && z.p === 2 && z.R.total > 1.9 && Math.abs(z.R.E[0].l - z.R.E[1].l) < 0.02 },
    { id: 'unite', t: 'En ACP **simple**, multiplie une colonne par 10 ou plus : elle prend tout le premier axe.', ok: (z) => { const V = z.R.sd.map((v) => v * v); const k = V.indexOf(Math.max(...V)); const o = V.filter((_, i) => i !== k); return !z.norm && z.p > 1 && V[k] > 40 * Math.max(...o) && Math.min(...o) > 0.05 && Math.abs(z.R.E[0].u[k]) > 0.97; } },
  ]);
  function load(k) { cur = k; X = SETS[k][1].map((r) => [...r]); norm.set(SETS[k][2] ? 'oui' : 'non'); step = 1; draw(); }
  const cell = (i, j) => h('td', h('input', { type: 'text', inputmode: 'decimal', value: num(X[i][j]).replace(/\u202f/g, ''), 'aria-label': `Individu ${i + 1}, variable ${j + 1}`, style: { width: '64px', padding: '5px 8px' }, onchange: (e) => { const v = Number(e.target.value.replace(',', '.')); if (Number.isFinite(v) && Math.abs(v) < 1e5) X[i][j] = v; draw(); } }));
  function draw() {
    const on = norm.value === 'oui';
    const R = pca(X, on);
    const flat = R.sd.findIndex((v) => v < 1e-9);
    fill(grid, h('div.tab', h('table', h('thead', h('tr', h('th'), X[0].map((_, j) => h('th', `X${j + 1}`)))), h('tbody', X.map((r, i) => h('tr', h('th', `Ind. ${i + 1}`), r.map((_, j) => cell(i, j))))))),
      h('div.at-toolbar', button('+ individu', () => { if (X.length < 8) { X.push(X[0].map(() => 5)); draw(); } }), button('− individu', () => { if (X.length > 3) { X.pop(); draw(); } }), button('+ variable', () => { if (X[0].length < 4) { X.forEach((r, i) => r.push((i * 7) % 5 + 1)); draw(); } }), button('− variable', () => { if (X[0].length > 2) { X.forEach((r) => r.pop()); draw(); } })), flat >= 0 && on ? h('p.at-note', `X${flat + 1} est constante : son écart-type est nul, on ne peut pas la réduire.`) : null);
    const M = on ? 'R' : '\\Sigma'; const Zn = on ? 'Z' : 'X_c';
    const L = R.E.map((e) => e.l);
    const kept = L.filter((l) => l > 1e-6).length;
    const eq = `\\lambda = ${L.map((l) => T(l)).join(' \\;;\\; ')}`;
    const one = R.Y[0][0];
    const S = [
      ['Le tableau et son centre', `$g = (${R.g.map((v) => T(v)).join(' \\;;\\; ')})$ : la moyenne de chaque colonne.`],
      ['Centrer', `$X_c = ${mat(R.Xc)}$. Chaque colonne a une somme nulle.`],
      on ? ['Réduire', `$\\sigma = (${R.sd.map((v) => T(v)).join(' \\;;\\; ')})$, puis $Z = ${mat(R.Z)}$.`] : ['Réduire ?', 'Non : en ACP **simple**, on garde $X_c$. C’est correct si les variables ont la même unité et le même ordre de grandeur.'],
      [on ? 'La matrice des corrélations' : 'La matrice de covariance', `$${M} = \\frac{1}{${R.n}} ${Zn}^T ${Zn} = ${mat(R.S)}$`],
      ['Les valeurs propres', `$\\det(${M} - \\lambda I) = 0$ donne $${eq}$. Contrôle : leur somme vaut **${num(R.total, 3)}**, ${on ? 'le nombre de variables' : 'la trace de Σ'}.`],
      ['Les vecteurs propres, normalisés', `$U = ${mat(R.p === 1 ? [[1]] : R.E[0].u.map((_, j) => R.E.map((e) => e.u[j])))}$, un axe par **colonne**. Le signe d’une colonne est libre.${L.some((l, i) => i && Math.abs(l - L[i - 1]) < 1e-6 && l > 1e-6) ? ' Deux valeurs propres sont égales : dans leur plan, tout couple d’axes perpendiculaires convient.' : ''}`],
      ['Les composantes principales', `$Y = ${Zn}\\,U = ${mat(R.Y)}$. Individu 1, axe 1 : $${R.Z[0].map((v, j) => `${j && v * R.E[0].u[j] >= 0 ? '+' : ''} ${T(v * R.E[0].u[j])}`).join(' ')} = ${T(one)}$.`],
      ['La variance expliquée', table(['Axe', 'λ', 'Part', 'Cumul'], L.map((l, i) => [String(i + 1), num(l, 3), `${num((l / R.total) * 100, 1)} %`, `${num((L.slice(0, i + 1).reduce((a, b) => a + b, 0) / R.total) * 100, 1)} %`]))],
      ['Le cercle des corrélations', table(['Variable', 'Axe 1', 'Axe 2'], R.C.map((c, j) => [`X${j + 1}`, num(c[0], 3), num(c[1], 3)])), circle(R)],
      ['Interpréter', read(R, kept)],
    ];
    fill(steps, S.slice(0, step).map(([t, b, x], i) => panel(`Étape ${i + 1} : ${t}`, typeof b === 'string' ? h('div', { html: inline(b), style: { overflowX: 'auto', padding: '4px 0' } }) : b, x || null)), h('div.at-row', step < 10 ? button(`Étape ${step + 1} : ${S[step][0].toLowerCase()}`, () => { step += 1; draw(); steps.lastChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, true) : null, step < 10 ? button('Tout dérouler', () => { step = 10; draw(); }) : button('Recommencer', () => { step = 1; draw(); })));
    fill(side, step >= 7 ? panel('Les individus, sur le plan (1, 2)', plan(R)) : null);
    defis.check({ set: cur, step, p: R.p, R, norm: on });
  }
  function read(R, kept) {
    const pr = (R.E[0].l / R.total) * 100; const two2 = ((R.E[0].l + R.E[1].l) / R.total) * 100;
    const pos = R.C.map((c, j) => [j, c[0]]).filter((c) => Math.abs(c[1]) > 0.5);
    const up = pos.filter((c) => c[1] > 0).map((c) => `X${c[0] + 1}`); const dn = pos.filter((c) => c[1] < 0).map((c) => `X${c[0] + 1}`);
    const o = R.Y.map((r, i) => [i + 1, r[0]]).sort((a, b) => b[1] - a[1]);
    const twins = []; R.C.forEach((c, i) => R.C.forEach((d, j) => { if (j > i) { const r = c.reduce((t, v, k) => t + v * d[k], 0); if (Math.abs(r) > 0.98) twins.push(`X${i + 1} et X${j + 1} (r ${r > 0 ? '≈ 1' : '≈ −1'})`); } }));
    return h('ul', [pr > 80 ? `Le premier axe porte ${num(pr, 1)} % de l’inertie : un seul axe résume bien le nuage.` : `Les deux premiers axes portent ${num(two2, 1)} % de l’inertie : on garde le plan (1, 2).`, dn.length && up.length ? `L’axe 1 oppose ${up.join(', ')} à ${dn.join(', ')}.` : `Sur l’axe 1, ${[...up, ...dn].join(', ') || 'aucune variable'} va dans le même sens : il range les individus des petites valeurs aux grandes.`, `L’individu ${o[0][0]} est tout à droite, l’individu ${o.at(-1)[0]} tout à gauche.`, ...(twins.length ? [`Même information : ${twins.join(' ; ')}.`] : []), ...(kept < R.p ? ['Une valeur propre est nulle : aucune variance dans cette direction, une variable se déduit des autres.'] : [])].map((t) => h('li', t)));
  }
  function plan(R) {
    const k = Math.max(0.5, ...R.Y.flatMap((r) => [Math.abs(r[0]), Math.abs(r[1])])) * 1.25;
    const P = plot({ w: 420, h: 360, x: [-k, k], y: [-k, k], labels: ['axe 1', 'axe 2'] });
    fill(P.front, R.Y.map((r, i) => [s('circle', { cx: P.X(r[0]), cy: P.Y(r[1]), r: 6, fill: COLORS[i % 8] }), s('text', { x: P.X(r[0]) + 10, y: P.Y(r[1]) + 4, style: { fill: 'var(--text)', fontWeight: 600 } }, i + 1)]).flat());
    return P.svg;
  }
  function circle(R) {
    const c = 170; const r = 132;
    return s('svg', { class: 'at-svg', viewBox: `0 0 ${2 * c} ${2 * c}`, style: { maxWidth: '360px' } }, s('circle', { cx: c, cy: c, r, fill: 'none', class: 'ax' }), s('line', { x1: c - r - 12, x2: c + r + 12, y1: c, y2: c, class: 'gr' }), s('line', { y1: c - r - 12, y2: c + r + 12, x1: c, x2: c, class: 'gr' }), s('text', { x: 2 * c - 4, y: c - 7, 'text-anchor': 'end' }, 'axe 1'), s('text', { x: c + 7, y: 14 }, 'axe 2'),
      R.C.map((q, j) => { const x = c + q[0] * r; const y = c - q[1] * r; const a = Math.atan2(-q[1], q[0]); return [s('line', { x1: c, y1: c, x2: x, y2: y, stroke: COLORS[j], 'stroke-width': 2.6 }), s('path', { d: `M${x} ${y}L${x - 11 * Math.cos(a - 0.4)} ${y - 11 * Math.sin(a - 0.4)}L${x - 11 * Math.cos(a + 0.4)} ${y - 11 * Math.sin(a + 0.4)}z`, fill: COLORS[j] }), s('text', { x: c + q[0] * (r + 17), y: c - q[1] * (r + 17) + 4 + R.C.slice(0, j).filter((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) < 0.12).length * 14, 'text-anchor': 'middle', style: { fill: COLORS[j], fontWeight: 700 } }, `X${j + 1}`)]; }).flat());
  }
  load('norm');
  return { el: page({ lab, tabs }, set.el, two(steps, [panel('Ton tableau', norm.el, grid), side, defis.el])) };
};
