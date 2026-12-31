// AWS IoT Core rules: SELECT … FROM 'topic filter' WHERE …, applied to JSON messages.
import { matches, validFilter } from './mqtt-core.js';
export class RegleErreur extends Error { constructor(t, line) { super(t); this.line = line; } }
export function readRule(src) {
  const T = []; let l = 1;
  const clean = src.replace(/--.*$/gm, '');
  for (const m of clean.matchAll(/(\n)|\s+|('(?:[^']|'')*'|"[^"]*")|(\d+(?:\.\d+)?)|([A-Za-z_][\w$]*)|(<>|!=|<=|>=|[-+*/%=<>(),.;])|(.)/g)) {
    if (m[1]) l += 1; else if (m[2]) T.push({ t: 'str', v: m[2].slice(1, -1), l }); else if (m[3]) T.push({ t: 'num', v: +m[3], l }); else if (m[4]) T.push({ t: 'id', v: m[4], l }); else if (m[5]) T.push({ t: 'op', v: m[5], l }); else if (m[6]) throw new RegleErreur(m[6] === '’' || m[6] === '‘' ? 'Utilise l’apostrophe droite \' autour des textes.' : m[6] === "'" ? 'Une apostrophe n’est jamais fermée.' : `Caractère inattendu : ${m[6]}`, l);
  }
  T.push({ t: 'end', v: 'la fin', l });
  let p = 0; const up = () => String(T[p].v).toUpperCase(); const is = (w) => (T[p].t === 'id' || T[p].t === 'op') && up() === w;
  const opt = (w) => (is(w) ? T[p++] : null); const eat = (w, why) => opt(w) || fail(why || `On attend ${w}, pas « ${T[p].v} ».`);
  const fail = (t) => { throw new RegleErreur(t, T[p].l); };
  const KW = ['FROM', 'WHERE', 'AS', 'AND', 'OR', 'NOT', 'SELECT'];
  const or = () => { let a = and(); while (opt('OR')) a = { k: 'or', a, b: and() }; return a; };
  const and = () => { let a = not(); while (opt('AND')) a = { k: 'and', a, b: not() }; return a; };
  const not = () => (opt('NOT') ? { k: 'not', a: not() } : cmp());
  const cmp = () => { const a = add(); for (const o of ['=', '<>', '!=', '<=', '>=', '<', '>']) if (opt(o)) { if (o === '=' && opt('=')) fail('En SQL, l’égalité s’écrit avec un seul « = ».'); return { k: 'cmp', o, a, b: add() }; } return a; };
  const add = () => { let a = mul(); while (is('+') || is('-')) a = { k: 'bin', o: T[p++].v, a, b: mul() }; return a; };
  const mul = () => { let a = at(); while (is('/') || is('%') || (is('*') && a)) a = { k: 'bin', o: T[p++].v, a, b: at() }; return a; };
  const at = () => {
    if (opt('(')) { const a = or(); eat(')'); return a; } if (opt('-')) return { k: 'neg', a: at() };
    const t = T[p]; if (t.t === 'num' || t.t === 'str') { p += 1; return { k: 'lit', v: t.v }; }
    if (t.t !== 'id' || KW.includes(up())) fail(t.v === '*' ? '« * » prend tout le message : il s’écrit seul.' : `Il manque un champ ou une valeur avant « ${t.v} ».`);
    p += 1; if (opt('(')) { const A = []; while (!is(')')) { A.push(or()); if (!opt(',')) break; } eat(')'); return { k: 'fn', n: t.v.toLowerCase(), A, l: t.l }; }
    const P = [t.v]; while (opt('.')) P.push(T[p++].v); return { k: 'path', P };
  };
  eat('SELECT', 'Une règle commence par SELECT.');
  const S = []; do { if (opt('*')) S.push({ all: true }); else { const x = or(); const as = opt('AS') ? T[p++].v : x.k === 'path' ? x.P.at(-1) : x.n || 'valeur'; S.push({ x, as }); } } while (opt(','));
  eat('FROM', `Après la liste des champs, on attend FROM, pas « ${T[p].v} ».`);
  if (T[p].t !== 'str') fail('Le filtre de topic s’écrit entre apostrophes : FROM \'usine/+/temperature\'.');
  const from = T[p++].v; const e = validFilter(from); if (e) { p -= 1; fail(e); }
  const where = opt('WHERE') ? or() : null; opt(';'); if (T[p].t !== 'end') fail(`« ${T[p].v} » : inattendu ici.`);
  return { S, from, where };
}
export function applyRule(r, { topic, payload, t = 0 }) {
  if (!matches(r.from, topic)) return null;
  const un = Symbol('undefined');
  const ev = (x) => {
    switch (x.k) {
      case 'lit': return x.v; case 'path': { let v = payload; for (const k of x.P) v = v == null || !(k in Object(v)) ? un : v[k]; return v; }
      case 'neg': return -ev(x.a); case 'not': return ev(x.a) !== true; case 'and': return ev(x.a) === true && ev(x.b) === true; case 'or': return ev(x.a) === true || ev(x.b) === true;
      case 'cmp': { const a = ev(x.a); const b = ev(x.b); if (a === un || b === un) return false; if (typeof a !== typeof b) return x.o === '<>' || x.o === '!='; return { '=': a === b, '<>': a !== b, '!=': a !== b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[x.o]; }
      case 'bin': { const a = ev(x.a); const b = ev(x.b); if (a === un || b === un) return un; return x.o === '+' ? a + b : x.o === '-' ? a - b : x.o === '*' ? a * b : x.o === '/' ? a / b : a % b; }
      case 'fn': { const A = x.A.map(ev); if (x.n === 'topic') return A.length ? topic.split('/')[A[0] - 1] ?? un : topic; if (x.n === 'timestamp') return t; if (x.n === 'round') return Math.round(A[0]); if (x.n === 'abs') return Math.abs(A[0]); if (x.n === 'upper') return String(A[0]).toUpperCase(); if (x.n === 'lower') return String(A[0]).toLowerCase(); throw new RegleErreur(`La fonction ${x.n}() n’est pas connue ici : topic(n), timestamp(), round(), abs(), upper(), lower().`, x.l); }
      default: return un;
    }
  };
  if (r.where && ev(r.where) !== true) return null;
  const o = {}; for (const f of r.S) if (f.all) Object.assign(o, payload); else { const v = ev(f.x); if (v !== un) o[f.as] = v; }
  return o;
}
