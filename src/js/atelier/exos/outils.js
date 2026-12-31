// What the exercises need and the page shares: random numbers, reading an answer, checking it.
export const shuffle = (list, r = Math.random) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
// Seeded random numbers, so an exercise can be shown again exactly as it was.
export function rng(seed) {
  let a = seed >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  r.pick = (l) => l[Math.floor(r() * l.length)];
  r.some = (l, n) => shuffle(l, r).slice(0, n);
  r.shuffle = (l) => shuffle(l, r);
  return r;
}

export const plain = (x) => String(x ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘`]/g, "'").replace(/œ/g, 'oe').replace(/\s+/g, ' ').trim();
// "1 234,5", "1.5", "3/4", "25 %", "2,5e3" → a number, or null
export function toNumber(x) {
  let t = String(x ?? '').trim().replace(/[\s\u00a0\u202f]/g, '').replace(',', '.').replace(/[%°]$/, '').replace(/−/g, '-');
  if (/^[-+]?\d+(\.\d+)?\/\d+(\.\d+)?$/.test(t)) { const [a, b] = t.split('/'); return +b ? a / b : null; }
  t = t.replace(/[×x*]10\^?(-?\d+)$/i, 'e$1');
  return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? Number(t) : null;
}
// Is this answer right? f.t: 'choix' (a list), 'txt' (a text or patterns; casse: capitals count), else a number.
export const right = (f, v) => {
  if (f.t === 'choix') return v === f.a;
  if (f.t === 'txt') { const base = f.casse ? (x) => String(x ?? '').replace(/[’‘`]/g, "'").trim() : plain; const c = (x) => base(x).replace(/[\s,;.()[\]{}"]+/g, f.serre === false ? ' ' : ''); return [].concat(f.a).some((a) => (a instanceof RegExp ? a.test(base(v)) : c(a) === c(v))); }
  const n = toNumber(v);
  return n != null && Math.abs(n - f.a) <= (f.tol ?? Math.abs(f.a) * 0.005) + 1e-9;
};
// Writing numbers in a statement: 1 234,5
export const fr = (x, d = 4) => Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace(/\u202f|\u00a0/g, ' ');
// The same inside $…$: 1\,234{,}5
export const tx = (x, d = 4) => fr(x, d).replace(',', '{,}').replace(/ /g, '\\,'); // the comma first: "\," has one too
