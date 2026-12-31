// Short ways to write the content of a matière (see atelier/big-data for an example).
// const { un, plusieurs, vf, nb, paires, ordre, trous, bug } = pour('hdfs')   → questions of that chapter
export function pour(chap) {
  const x = (o) => (typeof o === 'string' ? { sec: `${chap}-${o}` } : o || {});
  return {
    // The right answer comes first; the page shuffles them.
    un: (q, opts, exp, o) => ({ chap, type: 'single', q, opts, a: 0, exp, ...x(o) }),
    plusieurs: (q, bons, faux, exp, o) => ({ chap, type: 'multi', q, opts: [...bons, ...faux], a: bons.map((_, i) => i), exp, ...x(o) }),
    vf: (q, a, exp, o) => ({ chap, type: 'tf', q, a, exp, ...x(o) }),
    nb: (q, a, u, exp, o) => ({ chap, type: 'num', q, a, u, exp, tol: Math.abs(a) * 0.006, ...x(o) }),
    paires: (q, pairs, exp, o) => ({ chap, type: 'match', q, pairs, exp, ...x(o) }),
    ordre: (q, items, exp, o) => ({ chap, type: 'order', q, items, exp, ...x(o) }),
    // brut holds {{right|wrong|wrong}}
    trous: (q, brut, exp, o) => { const blanks = []; const t = brut.replace(/\{\{((?:\{[^{}]*\}|[^{}])+)\}\}/g, (_, l) => { const p = l.split('|'); blanks.push({ o: p, a: p[0] }); return `[[${blanks.length - 1}]]`; }); return { chap, type: 'fill', q, brut: t, blanks, exp, ...x(o) }; },
    // The wrong line starts with "!!"
    bug: (q, lang, src, exp, o) => { const l = src.replace(/^\n|\n\s*$/g, '').split('\n'); const a = l.findIndex((y) => y.includes('!!')); return { chap, type: 'bug', q, lang, lignes: l.map((y) => y.replace('!!', '')), a, exp, ...x(o) }; },
  };
}
// Written questions: cle(name, pattern on the answer in lower case without accents, points)
export const cle = (nom, re, p = 1) => ({ nom, re, p });
export const texte = (id, chap, section, q, cles, modele, o = {}) => ({ id, chap, section: section ? `${chap}-${section}` : undefined, q, cles, modele, ...o });
// Tables: each row is [head, [answer, pattern], …]
export const tableau = (id, chap, section, titre, q, colonnes, lignes, o = {}) => ({ id, chap, section: section ? `${chap}-${section}` : undefined, titre, q, colonnes, tetes: lignes.map((l) => l[0]), cellules: lignes.map((l) => l.slice(1).map(([modele, re]) => ({ modele, re }))), ...o });
// Diagrams: n(id, text, pattern, role, x, y, w, h) and a(from, to, text, pattern, options), on a board 900 wide.
export const n = (id, t, re, r, x, y, w = 170, h = 54, o = {}) => ({ id, t, re, r, x, y, w, h, ...o });
export const a = (de, vers, t = '', re = null, o = {}) => ({ de, vers, t, re, ...o });
