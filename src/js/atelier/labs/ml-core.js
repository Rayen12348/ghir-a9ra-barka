// The Machine Learning labs: small data sets, k-NN, a real SVM (SMO), CART trees, and their drawings.
import { s } from './kit.js';
import { rng } from '../core.js';

const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const inside = (v) => Math.min(9.7, Math.max(0.3, v));
const pt = (x, y, c) => ({ x: Math.round(inside(x) * 100) / 100, y: Math.round(inside(y) * 100) / 100, c });
// Every set lives in a 10 × 10 square. c is the class, 0 or 1.
export const SETS = {
  taches: ['Deux groupes', (r, n) => Array.from({ length: n }, (_, i) => (i % 2 ? pt(3.1 + gauss(r) * 1.05, 3.4 + gauss(r) * 1.1, 0) : pt(6.9 + gauss(r) * 1.05, 6.6 + gauss(r) * 1.1, 1)))],
  bruit: ['Groupes qui se mêlent', (r, n) => Array.from({ length: n }, (_, i) => (i % 2 ? pt(4 + gauss(r) * 1.7, 4.2 + gauss(r) * 1.6, 0) : pt(6.2 + gauss(r) * 1.6, 6.1 + gauss(r) * 1.6, 1)))],
  lunes: ['Deux lunes', (r, n) => Array.from({ length: n }, (_, i) => { const t = Math.PI * r(); return i % 2 ? pt(3.6 + 2.9 * Math.cos(t) + gauss(r) * 0.5, 4.6 + 3 * Math.sin(t) + gauss(r) * 0.5, 0) : pt(6.4 - 2.9 * Math.cos(t) + gauss(r) * 0.5, 5.6 - 3 * Math.sin(t) + gauss(r) * 0.5, 1); })],
  cercle: ['Un groupe au centre', (r, n) => Array.from({ length: n }, (_, i) => { const t = 2 * Math.PI * r(); const d = i % 2 ? r() * 1.7 : 3.1 + r() * 1.4; return pt(5 + d * Math.cos(t), 5 + d * Math.sin(t), i % 2 ? 0 : 1); })],
};
export const make = (k, n, seed) => SETS[k][1](rng(seed), n);
export const score = (f, L) => L.filter((p) => f(p.x, p.y) === p.c).length / L.length;

// ── k-NN ──
export const DIST = { euclide: (dx, dy) => Math.hypot(dx, dy), manhattan: (dx, dy) => Math.abs(dx) + Math.abs(dy) };
export function nearest(L, x, y, k, { d = 'euclide', sx = 1, sy = 1 } = {}) {
  return L.map((p, i) => ({ p, i, d: DIST[d]((p.x - x) * sx, (p.y - y) * sy) })).sort((a, b) => a.d - b.d).slice(0, k);
}
export const vote = (N, weighted) => { const t = [0, 0]; for (const n of N) t[n.p.c] += weighted ? 1 / Math.max(n.d, 1e-9) : 1; return { t, c: t[1] === t[0] ? N[0].p.c : +(t[1] > t[0]) }; };
export const knn = (L, k, o) => (x, y) => vote(nearest(L, x, y, k, o), o.weighted).c;

// ── SVM: the dual problem, solved pair by pair (SMO, second-order choice of the pair) ──
export const KERNEL = { lineaire: () => (a, b) => (a.x - 5) * (b.x - 5) + (a.y - 5) * (b.y - 5), poly: ({ d }) => (a, b) => ((a.x - 5) * (b.x - 5) / 4 + (a.y - 5) * (b.y - 5) / 4 + 1) ** d, rbf: ({ g }) => (a, b) => Math.exp(-g * ((a.x - b.x) ** 2 + (a.y - b.y) ** 2)) };
export function svm(L, { C, kernel = 'lineaire', g = 1, d = 2, max = 200000 }) {
  const K = KERNEL[kernel]({ g, d });
  const n = L.length;
  const Q = L.map((a) => L.map((b) => K(a, b)));
  const y = L.map((p) => (p.c ? 1 : -1));
  const a = new Float64Array(n);
  const F = Float64Array.from(y, (v) => -v); // F_i = Σ a_j y_j K_ij − y_i
  let b = 0;
  for (let it = 0; it < max; it += 1) {
    let i = -1; let j = -1; let up = Infinity; let lo = -Infinity;
    for (let k = 0; k < n; k += 1) {
      if ((y[k] > 0 ? a[k] < C - 1e-9 : a[k] > 1e-9) && F[k] < up) { up = F[k]; i = k; }
    }
    let gain = -1;
    for (let k = 0; k < n; k += 1) {
      if (!(y[k] > 0 ? a[k] > 1e-9 : a[k] < C - 1e-9)) continue;
      if (F[k] > lo) lo = F[k];
      const v = F[k] - up;
      if (v > 0) { const z = (v * v) / Math.max(1e-9, Q[i][i] + Q[k][k] - 2 * Q[i][k]); if (z > gain) { gain = z; j = k; } }
    }
    b = -(up + lo) / 2;
    if (i < 0 || j < 0 || lo - up < 1e-3) break;
    const eta = Math.max(1e-9, Q[i][i] + Q[j][j] - 2 * Q[i][j]);
    let t = (F[j] - F[i]) / eta; // y_i a_i rises by t, y_j a_j falls by t
    t = Math.min(t, y[i] > 0 ? C - a[i] : a[i], y[j] > 0 ? a[j] : C - a[j]);
    a[i] += y[i] * t;
    a[j] -= y[j] * t;
    for (let k = 0; k < n; k += 1) F[k] += t * (Q[i][k] - Q[j][k]);
  }
  const sv = L.map((p, i) => ({ p, i, a: a[i], y: y[i] })).filter((v) => v.a > 1e-6);
  const f = (x, z) => { let t = b; const q = { x, y: z }; for (const v of sv) t += v.a * v.y * K(v.p, q); return t; };
  const w = kernel === 'lineaire' ? sv.reduce((t, v) => [t[0] + v.a * v.y * (v.p.x - 5), t[1] + v.a * v.y * (v.p.y - 5)], [0, 0]) : null;
  return { f, sv, w, b, classe: (x, z) => +(f(x, z) > 0), marge: w ? 2 / Math.hypot(...w) : null };
}

// ── CART ──
export const gini = (L) => { const p = L.filter((q) => q.c).length / (L.length || 1); return 1 - p * p - (1 - p) * (1 - p); };
export function split(L, v, t) { const A = L.filter((p) => p[v] <= t); const B = L.filter((p) => p[v] > t); const g = gini(L); const w = (A.length * gini(A) + B.length * gini(B)) / (L.length || 1); return { v, t, A, B, g, w, gain: g - w }; }
export function bestSplit(L, vars = ['x', 'y'], leaf = 1) {
  let best = null;
  for (const v of vars) { const S = [...new Set(L.map((p) => p[v]))].sort((a, b) => a - b); for (let i = 1; i < S.length; i += 1) { const q = split(L, v, Math.round(((S[i] + S[i - 1]) / 2) * 1000) / 1000); if (q.A.length < leaf || q.B.length < leaf) continue; if (!best || q.gain > best.gain + 1e-12) best = q; } }
  return best;
}
export function cart(L, { depth = 99, leaf = 1, vars, r } = {}) {
  const node = { L, n: L.length, un: L.filter((p) => p.c).length, g: gini(L) };
  node.c = +(node.un * 2 > node.n);
  if (depth > 0 && node.g > 0) { const q = bestSplit(L, vars && r ? r.some(['x', 'y'], vars) : ['x', 'y'], leaf); if (q && q.gain > 1e-9) { node.q = q; node.A = cart(q.A, { depth: depth - 1, leaf, vars, r }); node.B = cart(q.B, { depth: depth - 1, leaf, vars, r }); } }
  return node;
}
export const walk = (T) => (x, y) => { let n = T; while (n.q) n = (n.q.v === 'x' ? x : y) <= n.q.t ? n.A : n.B; return n.c; };
export const leaves = (T) => (T.q ? leaves(T.A) + leaves(T.B) : 1);
export function forest(L, n, seed) { const r = rng(seed); const F = Array.from({ length: n }, () => walk(cart(L.map(() => r.pick(L)), { vars: 1, r }))); return { part: (x, y) => F.reduce((a, f) => a + f(x, y), 0) / n, classe: (x, y) => +(F.reduce((a, f) => a + f(x, y), 0) * 2 > n) }; }

// ── drawing ──
const tone = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || '#888';
// Colours the background by class: f(x, y) → 0…1 (the part of class 1)
export function raster(P, f, { nx = 96, ny = 64, x = [0, 10], y = [0, 10] } = {}) {
  const c = document.createElement('canvas');
  c.width = nx; c.height = ny;
  const g = c.getContext('2d');
  const A = tone('--blue'); const B = tone('--peach');
  for (let i = 0; i < nx; i += 1) for (let j = 0; j < ny; j += 1) {
    const v = f(x[0] + ((i + 0.5) / nx) * (x[1] - x[0]), y[1] - ((j + 0.5) / ny) * (y[1] - y[0]));
    g.globalAlpha = 0.1 + 0.22 * Math.abs(v * 2 - 1);
    g.fillStyle = v >= 0.5 ? B : A;
    g.fillRect(i, j, 1, 1);
  }
  return s('image', { href: c.toDataURL(), x: P.X(x[0]), y: P.Y(y[1]), width: P.X(x[1]) - P.X(x[0]), height: P.Y(y[0]) - P.Y(y[1]), preserveAspectRatio: 'none', style: { imageRendering: 'pixelated' } });
}
// The line where f = v (marching squares)
export function contour(P, f, v, attrs, n = 70) {
  const G = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => f((i * 10) / n, (j * 10) / n) - v));
  let d = '';
  const at = (a, b) => a / (a - b);
  for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) {
    const [a, b, c, e] = [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]];
    const q = [];
    if (a > 0 !== b > 0) q.push([i + at(a, b), j]);
    if (b > 0 !== c > 0) q.push([i + 1, j + at(b, c)]);
    if (e > 0 !== c > 0) q.push([i + at(e, c), j + 1]);
    if (a > 0 !== e > 0) q.push([i, j + at(a, e)]);
    for (let k = 0; k + 1 < q.length; k += 2) d += `M${P.X((q[k][0] * 10) / n).toFixed(1)} ${P.Y((q[k][1] * 10) / n).toFixed(1)}L${P.X((q[k + 1][0] * 10) / n).toFixed(1)} ${P.Y((q[k + 1][1] * 10) / n).toFixed(1)}`;
  }
  return s('path', { d, fill: 'none', ...attrs });
}
// A point: a disc for class 0, a square for class 1, so the colour is never alone. Hollow = validation.
export function dot(P, p, { i, hollow, r = 6, title } = {}) {
  const c = p.c ? 'var(--peach)' : 'var(--blue)';
  const a = { fill: hollow ? 'none' : c, stroke: hollow ? c : 'var(--mantle)', 'stroke-width': hollow ? 1.6 : 1.2, ...(i != null ? { 'data-i': i, style: { cursor: 'grab' } } : { style: { pointerEvents: 'none' } }) };
  const e = p.c ? s('rect', { x: P.X(p.x) - r + 0.6, y: P.Y(p.y) - r + 0.6, width: 2 * r - 1.2, height: 2 * r - 1.2, rx: 1.5, ...a }) : s('circle', { cx: P.X(p.x), cy: P.Y(p.y), r, ...a });
  if (title) e.append(s('title', {}, title));
  return e;
}
export const pc = (v) => `${Math.round(v * 100)}\u00a0%`;
export const NAMES = ['rond', 'carré'];
