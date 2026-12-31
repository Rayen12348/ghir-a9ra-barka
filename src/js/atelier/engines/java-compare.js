// Without Java: is each key line of the solution in the student's file? Names of variables are free,
// the "Type x =" in front too. Works on the text only, so it can't tell if the program runs.
import { plain as words } from '../exos/outils.js';

const plain = (x) => String(x ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'");
export const tight = (x) => plain(x).replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:"])\/\/.*/gm, '$1').replace(/[“”]/g, '"').replace(/\s+/g, ' ').replace(/ ?([(){}[\];,=<>+.*:?!&|]) ?/g, '$1').trim();
const KEEP = new Set('new int double long float boolean char byte short void public private protected static final return while if else for do try catch finally null true false throws throw extends implements import package this super in out inout err java javax org omg module interface struct typedef sequence string octet unsigned class instanceof synchronized'.split(' '));
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function pattern(line, name = '') {
  let t = tight(line).replace(/;$/, '');
  if (/\.properties$/.test(name)) return esc(t);
  let head = '';
  const m = t.match(/^(?:final )?(?:[\w.]+(?:<[^=]*>)?(?:\[\])* )?\w+=(?!=)/);
  if (m) { head = '(?:(?:final )?(?:[\\w.<>,[\\]]+ )?\\w+=)?'; t = t.slice(m[0].length); }
  const T = t.match(/"(?:[^"\\]|\\.)*"|[A-Za-z_]\w*|\d+|[\s\S]/g) || [];
  return head + T.map((x, i) => (/^[a-z]\w*$/.test(x) && !KEEP.has(x) && T[i + 1] !== '(' && T[i - 1] !== '.' ? '\\w+' : esc(x))).join('');
}
const last = (t, i) => t.slice(0, i).split('\n').reverse().map((l) => l.match(/^\s*(?:\/\/|#)\s*(.+)$/)?.[1]).find(Boolean);
/** The lines that carry a blank, with every accepted answer: [{ file, label, line, ok, at }] */
export function keyLines(x, files) {
  const out = [];
  for (const f of x.fichiers) {
    if (f.donne || f.cache || !f.trous) continue;
    const mine = tight(files[f.nom]);
    let at = 0;
    for (const l of f.trous.texte.split('\n')) {
      const ids = [...l.matchAll(/\uE000(\d+)\uE001/g)].map((k) => +k[1]);
      if (ids.length) {
        const whole = (pick) => l.replace(/\uE000(\d+)\uE001/g, (_, i) => pick(f.trous.trous[i]));
        const ways = [whole((t) => t[0]), ...ids.flatMap((i) => f.trous.trous[i].slice(1).map((alt) => whole((t) => (t === f.trous.trous[i] ? alt : t[0]))))];
        const hit = ways.map((w) => mine.search(new RegExp(pattern(w, f.nom)))).find((k) => k >= 0) ?? -1;
        out.push({ file: f.nom, label: last(f.trous.texte, at), line: ways[0].trim(), ok: hit >= 0, at: hit });
      }
      at += l.length + 1;
    }
  }
  return out;
}
/** A repaired program: the changed lines are there, the faulty ones are gone. */
export function repaired(x, files) {
  const out = [];
  for (const f of x.fichiers) {
    if (f.sol === f.base) continue;
    const lines = (t) => t.split('\n').map((l) => ({ l: l.trim(), k: tight(l) })).filter((l) => l.k);
    const S = lines(f.sol);
    const B = lines(f.base);
    const mine = tight(files[f.nom]);
    const own = lines(files[f.nom] || '').map((l) => l.k);
    const count = (L, k) => L.filter((y) => (y.k ?? y) === k).length;
    for (const { l, k } of S) if (count(S, k) > count(B, k)) out.push({ file: f.nom, line: l, ok: k.length > 3 ? new RegExp(pattern(l, f.nom)).test(mine) : true });
    for (const { l, k } of B) if (count(B, k) > count(S, k)) out.push({ file: f.nom, line: l, gone: true, ok: count(own, k) < count(B, k) });
    // Moved, not changed: the order must be the solution's.
    if (S.map((y) => y.k).sort().join('\n') === B.map((y) => y.k).sort().join('\n')) {
      const i = S.findIndex((y, n) => y.k !== B[n]?.k);
      out.push({ file: f.nom, line: S[i].l, moved: true, ok: own.join('\n') === S.map((y) => y.k).join('\n') });
    }
  }
  return out;
}

const pts = (x) => Math.round(x * 100) / 100;
const has = (re, t) => new RegExp(re).test(t);
const comments = (t) => [...String(t ?? '').matchAll(/\/\/(.*)|\/\*([\s\S]*?)\*\//g)].map((m) => m[1] || m[2]).join(' ');
/** The grading of the DAR atelier, without running anything. ran: the copy compiled and worked, so its code counts. */
export function gradeStep(e, r = {}, ran = false) {
  const L = [];
  const add = (n, ok, p, x = {}) => L.push({ n, ok: Boolean(ok), p, ...x });
  if (e.libre) add(`le but de l’étape : ${e.libre.but}`, has(e.libre.re, words(r.titre)), e.libre.p);
  if (e.instructions) {
    const mine = e.instructions.map((_, i) => r.lignes?.[i] || {});
    const S = mine.map((x) => tight(x.code));
    const free = S.map((t, i) => Boolean(t) && !has(e.instructions[i].re, t));
    e.instructions.forEach((k, i) => {
      const j = S[i] && has(k.re, S[i]) ? i : S.findIndex((t, n) => free[n] && has(k.re, t));
      if (j >= 0) free[j] = false;
      const com = words([mine[i].com, comments(mine[i].code), j >= 0 && j !== i ? mine[j].com : ''].join(' '));
      add(k.but, j >= 0 || (ran && S[i]), k.p / 2, { i, k: 'code', moved: j >= 0 && j !== i });
      add('son utilité', com && has(k.comRe, com), k.p / 2, { i, k: 'com' });
    });
  } else if (e.type === 'reponse') {
    const t = words(r.texte);
    const tot = e.cles.reduce((a, c) => a + c.p, 0);
    for (const k of e.cles) add(k.nom, t && has(k.re, t), (e.points * k.p) / tot);
  } else {
    const t = e.type === 'jndi' ? String(r.code || '').replace(/[ \t]+/g, ' ') : tight(r.code);
    for (const k of e.criteres) add(k.nom, t.trim() && ((ran && e.type !== 'commande') || has(k.re, t)), k.p);
  }
  return { points: pts(L.filter((x) => x.ok).reduce((a, x) => a + x.p, 0)), list: L };
}
