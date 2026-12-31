// Ciphers for the security labs: the classical ones, a complete DES, small RSA.
export const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const FR = { E: 17.4, A: 8.1, S: 7.9, I: 7.5, T: 7.2, N: 7.1, R: 6.6, U: 6.4, L: 5.5, O: 5.4, D: 3.7, C: 3.3, P: 3, M: 3, V: 1.8, Q: 1.4, F: 1.1, B: 0.9, G: 0.9, H: 0.8, J: 0.6, X: 0.4, Y: 0.3, Z: 0.3, K: 0.1, W: 0.1 };
export const mod = (x, n = 26) => ((x % n) + n) % n;
export const clean = (t, space = true) => t.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/Œ/g, 'OE').replace(/[^A-Z]+/g, space ? ' ' : '').trim();
const each = (t, f) => { let i = 0; return t.replace(/[A-Z]/g, (c) => { const r = f(AZ.indexOf(c), i); i += 1; return AZ[mod(r)]; }); };
export const caesar = (t, k) => each(t, (c) => c + k);
export const vigenere = (t, key, sign = 1) => each(t, (c, i) => c + sign * AZ.indexOf(key[i % key.length]));
export const substitute = (t, map) => t.replace(/[A-Z]/g, (c) => map[c] ?? '·');
export function transpose(t, m, n) { const g = t.padEnd(m * n, 'X').slice(0, m * n); let r = ''; for (let j = 0; j < n; j += 1) for (let i = 0; i < m; i += 1) r += g[i * n + j]; return r; }
export const untranspose = (t, m, n) => transpose(t, n, m);
export const counts = (t) => { const c = {}; for (const x of t.replace(/[^A-Z]/g, '')) c[x] = (c[x] || 0) + 1; return c; };

// ── DES, bit by bit, with the official tables ──
const l = (s) => s.trim().split(/\s+/).map(Number);
export const T = {
  IP: l('58 50 42 34 26 18 10 2 60 52 44 36 28 20 12 4 62 54 46 38 30 22 14 6 64 56 48 40 32 24 16 8 57 49 41 33 25 17 9 1 59 51 43 35 27 19 11 3 61 53 45 37 29 21 13 5 63 55 47 39 31 23 15 7'),
  E: l('32 1 2 3 4 5 4 5 6 7 8 9 8 9 10 11 12 13 12 13 14 15 16 17 16 17 18 19 20 21 20 21 22 23 24 25 24 25 26 27 28 29 28 29 30 31 32 1'),
  P: l('16 7 20 21 29 12 28 17 1 15 23 26 5 18 31 10 2 8 24 14 32 27 3 9 19 13 30 6 22 11 4 25'),
  PC1: l('57 49 41 33 25 17 9 1 58 50 42 34 26 18 10 2 59 51 43 35 27 19 11 3 60 52 44 36 63 55 47 39 31 23 15 7 62 54 46 38 30 22 14 6 61 53 45 37 29 21 13 5 28 20 12 4'),
  PC2: l('14 17 11 24 1 5 3 28 15 6 21 10 23 19 12 4 26 8 16 7 27 20 13 2 41 52 31 37 47 55 30 40 51 45 33 48 44 49 39 56 34 53 46 42 50 36 29 32'),
  SHIFT: l('1 1 2 2 2 2 2 2 1 2 2 2 2 2 2 1'),
  S: [
    '14 4 13 1 2 15 11 8 3 10 6 12 5 9 0 7 0 15 7 4 14 2 13 1 10 6 12 11 9 5 3 8 4 1 14 8 13 6 2 11 15 12 9 7 3 10 5 0 15 12 8 2 4 9 1 7 5 11 3 14 10 0 6 13',
    '15 1 8 14 6 11 3 4 9 7 2 13 12 0 5 10 3 13 4 7 15 2 8 14 12 0 1 10 6 9 11 5 0 14 7 11 10 4 13 1 5 8 12 6 9 3 2 15 13 8 10 1 3 15 4 2 11 6 7 12 0 5 14 9',
    '10 0 9 14 6 3 15 5 1 13 12 7 11 4 2 8 13 7 0 9 3 4 6 10 2 8 5 14 12 11 15 1 13 6 4 9 8 15 3 0 11 1 2 12 5 10 14 7 1 10 13 0 6 9 8 7 4 15 14 3 11 5 2 12',
    '7 13 14 3 0 6 9 10 1 2 8 5 11 12 4 15 13 8 11 5 6 15 0 3 4 7 2 12 1 10 14 9 10 6 9 0 12 11 7 13 15 1 3 14 5 2 8 4 3 15 0 6 10 1 13 8 9 4 5 11 12 7 2 14',
    '2 12 4 1 7 10 11 6 8 5 3 15 13 0 14 9 14 11 2 12 4 7 13 1 5 0 15 10 3 9 8 6 4 2 1 11 10 13 7 8 15 9 12 5 6 3 0 14 11 8 12 7 1 14 2 13 6 15 0 9 10 4 5 3',
    '12 1 10 15 9 2 6 8 0 13 3 4 14 7 5 11 10 15 4 2 7 12 9 5 6 1 13 14 0 11 3 8 9 14 15 5 2 8 12 3 7 0 4 10 1 13 11 6 4 3 2 12 9 5 15 10 11 14 1 7 6 0 8 13',
    '4 11 2 14 15 0 8 13 3 12 9 7 5 10 6 1 13 0 11 7 4 9 1 10 14 3 5 12 2 15 8 6 1 4 11 13 12 3 7 14 10 15 6 8 0 5 9 2 6 11 13 8 1 4 10 7 9 5 0 15 14 2 3 12',
    '13 2 8 4 6 15 11 1 10 9 3 14 5 0 12 7 1 15 13 8 10 3 7 4 12 5 6 11 0 14 9 2 7 11 4 1 9 12 14 2 0 6 10 13 15 3 5 8 2 1 14 7 4 10 8 13 15 12 9 0 3 5 6 11'].map(l),
};
const IPinv = T.IP.reduce((r, v, i) => { r[v - 1] = i + 1; return r; }, []);
const perm = (b, t) => t.map((i) => b[i - 1]);
const xor = (a, b) => a.map((v, i) => v ^ b[i]);
const left = (b, n) => [...b.slice(n), ...b.slice(0, n)];
export const bits = (bytes) => bytes.flatMap((v) => Array.from({ length: 8 }, (_, i) => (v >> (7 - i)) & 1));
export const bytes = (b) => Array.from({ length: b.length / 8 }, (_, i) => b.slice(i * 8, i * 8 + 8).reduce((a, v) => a * 2 + v, 0));
export const hex = (b) => Array.from({ length: b.length / 4 }, (_, i) => b.slice(i * 4, i * 4 + 4).reduce((a, v) => a * 2 + v, 0).toString(16).toUpperCase()).join('');
export const fromHex = (t) => [...t].flatMap((c) => { const v = parseInt(c, 16); return [8, 4, 2, 1].map((k) => +Boolean(v & k)); });
export const ascii = (t, n = 8) => bits([...t.padEnd(n, ' ').slice(0, n)].map((c) => c.charCodeAt(0) & 255));
export function subkeys(key) { const cd = perm(key, T.PC1); let C = cd.slice(0, 28); let D = cd.slice(28); return T.SHIFT.map((n) => { C = left(C, n); D = left(D, n); return { C, D, k: perm([...C, ...D], T.PC2) }; }); }
export function round(R, k) { const e = perm(R, T.E); const x = xor(e, k); const boxes = Array.from({ length: 8 }, (_, i) => { const q = x.slice(i * 6, i * 6 + 6); const r = q[0] * 2 + q[5]; const c = q[1] * 8 + q[2] * 4 + q[3] * 2 + q[4]; const v = T.S[i][r * 16 + c]; return { q, r, c, v }; }); const s = boxes.flatMap((b) => [8, 4, 2, 1].map((w) => +Boolean(b.v & w))); return { e, x, boxes, s, f: perm(s, T.P) }; }
export function des(block, key, back = false) {
  const K = subkeys(key); if (back) K.reverse();
  const ip = perm(block, T.IP); let L = ip.slice(0, 32); let R = ip.slice(32);
  const steps = K.map(({ k }) => { const f = round(R, k); const n = xor(L, f.f); const o = { L, R, k, ...f, nL: R, nR: n }; L = R; R = n; return o; });
  return { ip, steps, out: perm([...R, ...L], IPinv) };
}
// A quick DES for pictures: the same tables, S-boxes and P merged into 32-bit words
const SP = T.S.map((S, b) => Array.from({ length: 64 }, (_, i) => { const v = S[((i >> 5) * 2 + (i & 1)) * 16 + ((i >> 1) & 15)]; const w = Array(32).fill(0); for (let k = 0; k < 4; k += 1) w[b * 4 + k] = (v >> (3 - k)) & 1; return perm(w, T.P).reduce((a, x) => (a * 2 + x) >>> 0, 0); }));
export function fast(key) {
  const K = subkeys(key).map(({ k }) => Array.from({ length: 8 }, (_, i) => k.slice(i * 6, i * 6 + 6).reduce((a, v) => a * 2 + v, 0)));
  const word = (b) => b.reduce((a, v) => (a * 2 + v) >>> 0, 0);
  const run = (block, back) => { const p = perm(block, T.IP); let L = word(p.slice(0, 32)); let R = word(p.slice(32)); for (let i = 0; i < 16; i += 1) { const k = K[back ? 15 - i : i]; const r = ((R << 31) | (R >>> 1)) >>> 0; let f = 0; for (let j = 0; j < 8; j += 1) { const six = j === 7 ? ((R & 31) << 1) | (R >>> 31) : (r >>> (26 - 4 * j)) & 63; f ^= SP[j][six ^ k[j]]; } const n = (L ^ f) >>> 0; L = R; R = n; } const o = []; for (const w of [R, L]) for (let i = 31; i >= 0; i -= 1) o.push((w >>> i) & 1); return perm(o, IPinv); };
  return { enc: (b) => run(b, false), dec: (b) => run(b, true) };
}
export const ecb = (B, c) => B.map(c.enc);
export const cbc = (B, c, iv) => { let p = iv; return B.map((b) => (p = c.enc(xor(b, p)))); };
export const cbcBack = (C, c, iv) => C.map((b, i) => xor(c.dec(b), i ? C[i - 1] : iv));
export { xor };

// ── small RSA ──
export const pow = (a, e, n) => { let r = 1; let x = a % n; for (let k = e; k > 0; k = Math.floor(k / 2)) { if (k % 2) r = (r * x) % n; x = (x * x) % n; } return r; };
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const inverse = (e, f) => { let [a, b, u, v] = [f, e, 0, 1]; while (b) { const q = Math.floor(a / b); [a, b] = [b, a - q * b]; [u, v] = [v, u - q * v]; } return a === 1 ? mod(u, f) : 0; };
export const prime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i += 1) if (n % i === 0) return false; return true; };
// A toy digest: small, but one letter changed changes it
export const digest = (t, n) => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 1000003; return 2 + (h % (n - 2)); };
