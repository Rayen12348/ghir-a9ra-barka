// A small Python, enough for the IoT course: classes, dataclass, f-strings, comprehensions, json, random, time and
// paho-mqtt on a simulated broker. Time is virtual: time.sleep(5) advances the clock and lets messages arrive.
import { broker } from './mqtt-core.js';
export class PyError extends Error { constructor(type, text, line) { super(text); this.type = type; this.line = line; } }
class Stop extends Error {}
class Ret { constructor(v) { this.v = v; } }
const BRK = { b: 1 }; const CNT = { c: 1 };
export class Fl { constructor(v) { this.v = v; } }
class Tup { constructor(l) { this.l = l; } }
class PSet { constructor(l = []) { this.m = new Map(l.map((x) => [keyOf(x), x])); } }
export class Dict {
  constructor(L = []) { this.m = new Map(); L.forEach(([k, v]) => this.set(k, v)); }
  set(k, v) { const q = keyOf(k); this.m.set(q, [this.m.get(q)?.[0] ?? k, v]); }
  get(k) { return this.m.get(keyOf(k))?.[1]; }
  has(k) { return this.m.has(keyOf(k)); }
  del(k) { this.m.delete(keyOf(k)); }
  get items() { return [...this.m.values()]; }
}
class Fn { constructor(o) { Object.assign(this, o); } }
class Cls { constructor(name, base, d) { this.name = name; this.base = base; this.d = d; } find(k) { return k in this.d ? this.d[k] : this.base?.find(k); } }
export class Obj { constructor(c) { this.c = c; this.d = {}; } }
const keyOf = (k) => (typeof k === 'string' ? `s${k}` : k instanceof Tup ? `t${k.l.map(keyOf).join(',')}` : typeof k === 'number' || k instanceof Fl || typeof k === 'boolean' ? `n${+num(k)}` : k === null ? 'N' : 'o');
const isNum = (x) => typeof x === 'number' || x instanceof Fl || typeof x === 'boolean';
const num = (x) => (x instanceof Fl ? x.v : +x);
const mk = (v, f) => (f ? new Fl(v) : v);
export const truthy = (x) => !(x === null || x === false || x === '' || (isNum(x) && num(x) === 0) || (Array.isArray(x) && !x.length) || (x instanceof Dict && !x.m.size) || (x instanceof PSet && !x.m.size) || (x instanceof Tup && !x.l.length));
const typeName = (x) => (x === null ? 'NoneType' : typeof x === 'string' ? 'str' : typeof x === 'boolean' ? 'bool' : typeof x === 'number' ? 'int' : x instanceof Fl ? 'float' : Array.isArray(x) ? 'list' : x instanceof Dict ? 'dict' : x instanceof Tup ? 'tuple' : x instanceof PSet ? 'set' : x instanceof Obj ? x.c.name : 'function');
const flStr = (v) => { if (!Number.isFinite(v)) return String(v).toLowerCase().replace('infinity', 'inf'); if (Number.isInteger(v) && Math.abs(v) < 1e16) return `${v}.0`; return String(v).replace(/e\+?(-?)(\d)$/, 'e$10$2'); };
export function repr(x) {
  if (x === null || x === undefined) return 'None';
  if (typeof x === 'string') return x.includes("'") && !x.includes('"') ? `"${x}"` : `'${x.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;
  if (typeof x === 'boolean') return x ? 'True' : 'False';
  if (typeof x === 'number') return String(x);
  if (x instanceof Fl) return flStr(x.v);
  if (Array.isArray(x)) return `[${x.map(repr).join(', ')}]`;
  if (x instanceof Tup) return `(${x.l.map(repr).join(', ')}${x.l.length === 1 ? ',' : ''})`;
  if (x instanceof PSet) return x.m.size ? `{${[...x.m.values()].map(repr).join(', ')}}` : 'set()';
  if (x instanceof Dict) return `{${x.items.map(([k, v]) => `${repr(k)}: ${repr(v)}`).join(', ')}}`;
  if (x instanceof Obj) return x.c.fields ? `${x.c.name}(${x.c.fields.map((f) => `${f.name}=${repr(x.d[f.name])}`).join(', ')})` : `<${x.c.name} object>`;
  if (x instanceof Cls) return `<class '${x.name}'>`;
  return '<function>';
}
export const str = (x) => (typeof x === 'string' ? x : repr(x));
export const dumps = (x) => { if (x === null) return 'null'; if (typeof x === 'string') return JSON.stringify(x).replace(/[\u007f-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`); if (typeof x === 'boolean') return String(x); if (isNum(x)) return repr(x); if (Array.isArray(x) || x instanceof Tup) return `[${(x.l || x).map(dumps).join(', ')}]`; if (x instanceof Dict) return `{${x.items.map(([k, v]) => `${JSON.stringify(str(k))}: ${dumps(v)}`).join(', ')}}`; throw new PyError('TypeError', `Object of type ${typeName(x)} is not JSON serializable`); };
const fromJs = (x, raw) => (x === null || typeof x === 'string' || typeof x === 'boolean' ? x : typeof x === 'number' ? mk(x, !Number.isInteger(x) || (raw && new RegExp(`(^|[^\\d.])${x}\\.0+(\\D|$)`).test(raw))) : Array.isArray(x) ? x.map((y) => fromJs(y, raw)) : new Dict(Object.entries(x).map(([k, v]) => [k, fromJs(v, raw)])));

// ── Reading ──
const KW = new Set('and or not in is if elif else for while def class return import from as pass break continue lambda try except finally raise with global del assert None True False'.split(' '));
export function lex(src) {
  const T = []; const ind = [0]; let par = 0; const L = src.replace(/\t/g, '    ').split('\n');
  const err = (t, l) => { throw new PyError('SyntaxError', t, l); };
  for (let i = 0; i < L.length; i += 1) {
    let s = L[i]; let p = 0; const ln = i + 1;
    if (!par) { if (/^\s*(#.*)?$/.test(s)) continue; p = s.match(/^ */)[0].length; if (p > ind.at(-1)) { ind.push(p); T.push({ t: 'in', l: ln }); } while (p < ind.at(-1)) { ind.pop(); T.push({ t: 'out', l: ln }); } if (p !== ind.at(-1)) err('Indentation : cette ligne ne s’aligne avec aucun bloc.', ln); }
    while (p < s.length) {
      const r = s.slice(p); let m;
      if ((m = r.match(/^\s+/))) { p += m[0].length; continue; }
      if (r[0] === '#') break;
      if ((m = r.match(/^\\$/))) { i += 1; s = L[i] || ''; p = 0; continue; }
      if ((m = r.match(/^([fFrRbB]{0,2})("""|''')/))) { let body = r.slice(m[0].length); const st = ln; while (!body.includes(m[2])) { i += 1; if (i >= L.length) err('Chaîne à trois guillemets jamais fermée.', st); body += `\n${L[i]}`; } const e = body.indexOf(m[2]); T.push({ t: 'str', v: body.slice(0, e), f: /f/i.test(m[1]), l: st }); s = body; p = e + 3; continue; }
      if ((m = r.match(/^([fFrRbB]{0,2})("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/))) { const raw = m[2].slice(1, -1); T.push({ t: 'str', v: /r/i.test(m[1]) ? raw : raw.replace(/\\(.)/g, (_, c) => ({ n: '\n', t: '\t' }[c] ?? c)), f: /f/i.test(m[1]), l: ln }); p += m[0].length; continue; }
      if (/^["']/.test(r)) err('Guillemet jamais fermé.', ln);
      if ((m = r.match(/^(\d[\d_]*\.?\d*(?:[eE][-+]?\d+)?|\.\d+)/))) { const v = m[0].replace(/_/g, ''); T.push({ t: 'num', v: /[.eE]/.test(v) ? new Fl(+v) : +v, l: ln }); p += m[0].length; continue; }
      if ((m = r.match(/^[\p{L}_][\p{L}\p{N}_]*/u))) { T.push({ t: KW.has(m[0]) ? 'kw' : 'id', v: m[0], l: ln }); p += m[0].length; continue; }
      if ((m = r.match(/^(\*\*=|\/\/=|->|\*\*|\/\/|[-+*/%]=|==|!=|<=|>=|:=|[-+*/%<>=()[\]{}.,:@|&^~;])/))) { if ('([{'.includes(m[0])) par += 1; if (')]}'.includes(m[0])) { par -= 1; if (par < 0) err(`« ${m[0]} » en trop.`, ln); } T.push({ t: 'op', v: m[0], l: ln }); p += m[0].length; continue; }
      err(`Caractère inattendu : ${r[0]}`, ln);
    }
    if (!par && T.length && T.at(-1).t !== 'nl') T.push({ t: 'nl', l: ln });
  }
  if (par) err('Une parenthèse ou une accolade n’est jamais fermée.', L.length);
  while (ind.length > 1) { ind.pop(); T.push({ t: 'out', l: L.length }); }
  T.push({ t: 'end', l: L.length });
  return T;
}
const BIN = [['or'], ['and'], null, ['==', '!=', '<', '>', '<=', '>=', 'in', 'is', 'not'], ['|'], ['^'], ['&'], ['+', '-'], ['*', '/', '//', '%']];
export function parse(src) {
  const T = lex(src); let p = 0;
  const at = (v) => T[p].v === v && (T[p].t === 'op' || T[p].t === 'kw');
  const err = (t, l = T[p].l) => { throw new PyError('SyntaxError', t, l); };
  const seen = () => (T[p].t === 'nl' ? 'la fin de la ligne' : T[p].t === 'end' ? 'la fin du programme' : T[p].t === 'in' ? 'une indentation' : T[p].t === 'out' ? 'la fin du bloc' : `« ${T[p].v instanceof Fl ? T[p].v.v : T[p].v} »`);
  const eat = (v) => { if (!at(v)) err(v === ':' ? `Il manque « : » à la fin de cette ligne.` : `On attend « ${v} », pas ${seen()}.`); return T[p++]; };
  const opt = (v) => (at(v) ? T[p++] : null);
  const id = () => (T[p].t === 'id' ? T[p++].v : err(`On attend un nom, pas ${seen()}.`));
  function block() {
    eat(':');
    if (T[p].t !== 'nl') { const L = simple(); return L; }
    p += 1; if (T[p].t !== 'in') err('Il manque un bloc indenté sous cette ligne.', T[p - 1].l); p += 1;
    const L = []; while (T[p].t !== 'out' && T[p].t !== 'end') L.push(...stmt()); if (T[p].t === 'out') p += 1; return L;
  }
  const simple = () => { const L = [small()]; while (opt(';')) { if (T[p].t === 'nl') break; L.push(small()); } if (T[p].t !== 'nl' && T[p].t !== 'end') err(`${seen()} : inattendu ici.`); if (T[p].t === 'nl') p += 1; return L; };
  function params(end) {
    const P = []; while (!at(end)) { opt('*'); opt('**'); const n = id(); if (end === ')' && opt(':')) expr(); P.push({ n, d: opt('=') ? expr() : null }); if (!opt(',')) break; } return P;
  }
  function stmt() {
    const l = T[p].l;
    if (T[p].t === 'in') err('Cette ligne est trop décalée vers la droite.');
    if (at('@')) { const D = []; while (opt('@')) { D.push(expr()); if (T[p].t === 'nl') p += 1; } const s = stmt()[0]; s.deco = D; return [s]; }
    if (opt('def')) { const n = id(); eat('('); const P = params(')'); eat(')'); if (opt('->')) expr(); return [{ k: 'def', n, P, b: block(), l }]; }
    if (opt('class')) { const n = id(); let base = null; if (opt('(')) { if (!at(')')) base = expr(); eat(')'); } return [{ k: 'class', n, base, b: block(), l }]; }
    if (opt('if')) { const C = [[expr(), block()]]; let e = null; for (;;) { if (opt('elif')) C.push([expr(), block()]); else { if (opt('else')) e = block(); break; } } return [{ k: 'if', C, e, l }]; }
    if (opt('while')) { const c = expr(); return [{ k: 'while', c, b: block(), l }]; }
    if (opt('for')) { const t = targets(); eat('in'); const x = exprs(); return [{ k: 'for', t, x, b: block(), l }]; }
    if (opt('try')) { const b = block(); const H = []; let f = null; while (opt('except')) { let ty = null; let n = null; if (!at(':')) { ty = expr(); if (opt('as')) n = id(); } H.push({ ty, n, b: block() }); } if (opt('finally')) f = block(); return [{ k: 'try', b, H, f, l }]; }
    if (opt('with')) { const x = expr(); const n = opt('as') ? id() : null; return [{ k: 'with', x, n, b: block(), l }]; }
    return simple();
  }
  const targets = () => { const L = [post()]; while (opt(',')) L.push(post()); return L.length > 1 ? { k: 'tuple', L } : L[0]; };
  function small() {
    const l = T[p].l;
    if (opt('pass')) return { k: 'pass', l }; if (opt('break')) return { k: 'break', l }; if (opt('continue')) return { k: 'continue', l };
    if (opt('return')) return { k: 'return', x: T[p].t === 'nl' || at(';') ? null : exprs(), l };
    if (opt('raise')) return { k: 'raise', x: T[p].t === 'nl' ? null : expr(), l };
    if (opt('global')) { const L = [id()]; while (opt(',')) L.push(id()); return { k: 'global', L, l }; }
    if (opt('del')) return { k: 'del', x: post(), l };
    if (opt('assert')) { const x = expr(); return { k: 'assert', x, m: opt(',') ? expr() : null, l }; }
    if (opt('import')) { const L = []; do { let n = id(); while (opt('.')) n += `.${id()}`; L.push([n, opt('as') ? id() : null]); } while (opt(',')); return { k: 'import', L, l }; }
    if (opt('from')) { let n = id(); while (opt('.')) n += `.${id()}`; eat('import'); const L = []; const par = opt('('); do { const a = at('*') ? T[p++].v : id(); L.push([a, opt('as') ? id() : a]); } while (opt(',')); if (par) eat(')'); return { k: 'from', n, L, l }; }
    const x = exprs();
    if (opt(':')) { expr(); return { k: 'set', T: [x], x: opt('=') ? exprs() : null, ann: true, l }; }
    if (at('=')) { const C = [x]; while (opt('=')) C.push(exprs()); const v = C.pop(); C.forEach((t) => { if (!['name', 'attr', 'idx', 'tuple', 'list'].includes(t.k)) err('On ne peut pas affecter une valeur à cette expression. Pour comparer, c’est « == ».', l); }); return { k: 'set', T: C, x: v, l }; }
    for (const o of ['+=', '-=', '*=', '/=', '//=', '%=', '**=']) if (opt(o)) return { k: 'aug', o: o.slice(0, -1), t: x, x: exprs(), l };
    return { k: 'expr', x, l };
  }
  const exprs = () => { const x = expr(); if (!at(',')) return x; const L = [x]; while (opt(',')) { if (T[p].t === 'nl' || at('=') || at(')')) break; L.push(expr()); } return { k: 'tuple', L, l: x.l }; };
  function expr() {
    const l = T[p].l;
    if (opt('lambda')) { const P = params(':'); eat(':'); return { k: 'lambda', P, x: expr(), l }; }
    const x = bin(0); if (at('if')) { p += 1; const c = bin(0); if (!at('else')) err('Une condition sur une ligne a besoin de « else ».'); p += 1; return { k: 'tern', c, a: x, b: expr(), l }; } return x;
  }
  function bin(i) {
    if (i === 2) { const l = T[p].l; if (opt('not')) return { k: 'not', x: bin(2), l }; return bin(3); }
    if (i === BIN.length) return unary();
    let x = bin(i + 1);
    if (i === 3) { const C = []; while (BIN[3].includes(T[p].v) && T[p].t !== 'str' && T[p].t !== 'id') { if (at('in') && noIn) break; let o = T[p++].v; if (o === 'not') { eat('in'); o = 'not in'; } else if (o === 'is' && opt('not')) o = 'is not'; C.push([o, bin(4)]); } return C.length ? { k: 'cmp', x, C, l: x.l } : x; }
    while (BIN[i].includes(T[p].v) && (T[p].t === 'op' || T[p].t === 'kw')) { const o = T[p++]; x = { k: i < 2 ? 'log' : 'bin', o: o.v, a: x, b: bin(i + 1), l: o.l }; } return x;
  }
  let noIn = false;
  function unary() { const l = T[p].l; if (opt('-')) return { k: 'neg', x: unary(), l }; if (opt('+')) return unary(); const x = post(); if (opt('**')) return { k: 'bin', o: '**', a: x, b: unary(), l }; return x; }
  const comp = () => { const F = []; while (opt('for')) { noIn = true; const t = targets(); noIn = false; eat('in'); const x = bin(0); const I = []; while (opt('if')) I.push(bin(0)); F.push({ t, x, I }); } return F; };
  function post() {
    let x = atom();
    for (;;) {
      const l = T[p].l;
      if (opt('.')) x = { k: 'attr', x, n: id(), l };
      else if (opt('(')) { const A = []; const K = []; while (!at(')')) { if (T[p].t === 'id' && T[p + 1].v === '=' && T[p + 1].t === 'op') { const n = id(); p += 1; K.push([n, expr()]); } else { const st = opt('*'); const e = expr(); if (at('for')) A.push({ k: 'comp', ty: 'list', x: e, F: comp(), l }); else { if (K.length) err('Un argument sans nom ne peut pas suivre un argument nommé.'); A.push(st ? { k: 'star', x: e } : e); } } if (!opt(',')) break; } eat(')'); x = { k: 'call', f: x, A, K, l }; } else if (opt('[')) { let a = null; if (!at(':')) a = exprs(); if (opt(':')) { const b = at(']') || at(':') ? null : expr(); const c = opt(':') && !at(']') ? expr() : null; eat(']'); x = { k: 'slice', x, a, b, c, l }; } else { eat(']'); x = { k: 'idx', x, i: a, l }; } } else return x;
    }
  }
  function fstring(s, l) {
    const P = []; let b = ''; let i = 0;
    while (i < s.length) {
      if (s[i] === '{' && s[i + 1] === '{') { b += '{'; i += 2; } else if (s[i] === '}' && s[i + 1] === '}') { b += '}'; i += 2; } else if (s[i] === '{') {
        let d = 0; let j = i + 1; let q = null; for (; j < s.length; j += 1) { const c = s[j]; if (q) { if (c === q) q = null; } else if (c === '"' || c === "'") q = c; else if ('([{'.includes(c)) d += 1; else if (')]'.includes(c) || (c === '}' && d)) d -= 1; else if (c === '}') break; }
        const inner = s.slice(i + 1, j); let cut = -1; d = 0; q = null; for (let k = 0; k < inner.length; k += 1) { const c = inner[k]; if (q) { if (c === q) q = null; } else if (c === '"' || c === "'") q = c; else if ('([{'.includes(c)) d += 1; else if (')]}'.includes(c)) d -= 1; else if (c === ':' && !d) { cut = k; break; } }
        if (b) P.push(b); b = ''; const e = cut < 0 ? inner : inner.slice(0, cut); let X; try { X = parse(e.trim())[0].x; } catch (er) { throw new PyError('SyntaxError', `Dans {${inner}} : ${er.message}`, l); } P.push({ x: X, f: cut < 0 ? '' : inner.slice(cut + 1) }); i = j + 1;
      } else { b += s[i]; i += 1; }
    }
    if (b) P.push(b); return { k: 'fstr', P, l };
  }
  function atom() {
    const t = T[p]; const l = t.l;
    if (t.t === 'num') { p += 1; return { k: 'lit', v: t.v, l }; }
    if (t.t === 'str') { let x = null; while (T[p].t === 'str') { const s = T[p++]; const y = s.f ? fstring(s.v, l) : { k: 'lit', v: s.v, l }; x = x ? { k: 'bin', o: '+', a: x, b: y, l } : y; } return x; }
    if (t.t === 'id') { p += 1; return { k: 'name', n: t.v, l }; }
    if (opt('None')) return { k: 'lit', v: null, l }; if (opt('True')) return { k: 'lit', v: true, l }; if (opt('False')) return { k: 'lit', v: false, l };
    if (opt('(')) { if (opt(')')) return { k: 'tuple', L: [], l }; const x = expr(); if (at('for')) { const F = comp(); eat(')'); return { k: 'comp', ty: 'list', x, F, l }; } if (at(',')) { const L = [x]; while (opt(',')) { if (at(')')) break; L.push(expr()); } eat(')'); return { k: 'tuple', L, l }; } eat(')'); return x; }
    if (opt('[')) { if (opt(']')) return { k: 'list', L: [], l }; const x = expr(); if (at('for')) { const F = comp(); eat(']'); return { k: 'comp', ty: 'list', x, F, l }; } const L = [x]; while (opt(',')) { if (at(']')) break; L.push(expr()); } eat(']'); return { k: 'list', L, l }; }
    if (opt('{')) { if (opt('}')) return { k: 'dict', L: [], l }; const x = expr(); if (opt(':')) { const v = expr(); if (at('for')) { const F = comp(); eat('}'); return { k: 'comp', ty: 'dict', x, v, F, l }; } const L = [[x, v]]; while (opt(',')) { if (at('}')) break; const a = expr(); eat(':'); L.push([a, expr()]); } eat('}'); return { k: 'dict', L, l }; } const L = [x]; while (opt(',')) { if (at('}')) break; L.push(expr()); } eat('}'); return { k: 'set_', L, l }; }
    return err(`${seen()} : inattendu ici.`);
  }
  const P = []; while (T[p].t !== 'end') P.push(...stmt()); return P;
}

// ── Running ──
const fmt = (v, f) => {
  if (!f) return str(v); const m = f.match(/^(?:(.)?([<>^]))?([+])?(0)?(\d+)?(,)?(?:\.(\d+))?([dfs%])?$/); if (!m) throw new PyError('ValueError', `Format inconnu : ${f}`);
  let s; if (m[8] === '%') s = `${(num(v) * 100).toFixed(m[7] ?? 6)}%`; else if (m[8] === 'f' || (m[7] && isNum(v))) s = num(v).toFixed(m[7] ?? 6); else s = m[7] ? str(v).slice(0, +m[7]) : str(v);
  if (m[6]) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); if (m[3] && isNum(v) && num(v) >= 0) s = `+${s}`;
  const w = +(m[5] || 0); if (s.length < w) { const c = m[1] || (m[4] ? '0' : ' '); const n = w - s.length; const al = m[2] || (isNum(v) ? '>' : '<'); s = al === '>' ? c.repeat(n) + s : al === '<' ? s + c.repeat(n) : c.repeat(n >> 1) + s + c.repeat(n - (n >> 1)); } return s;
};
const round = (x, n) => { // like Python: the exact binary value decides, a true tie goes to the even digit
  const v = num(x); const d = n == null ? 0 : num(n); const f = x instanceof Fl; if (!Number.isFinite(v)) return x;
  if (d < 0) { const p = 10 ** -d; return mk(Math.round(v / p) * p, f); }
  let r = +v.toFixed(d); const tail = Math.abs(v).toFixed(Math.min(100, d + 40)).split('.')[1].slice(d);
  if (/^50*$/.test(tail)) { const low = Math.floor(Math.abs(v) * 10 ** d); r = Math.sign(v) * ((low % 2 ? low + 1 : low) / 10 ** d); }
  return n == null ? r : mk(r, f);
};
export function run(src, o = {}) {
  const out = []; let steps = 0; let clock = o.debut ?? 1767168000; const start = clock; const limit = o.duree ?? 60;
  let seed = o.graine ?? 7; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return ((seed >>> 8) & 0xffffff) / 0x1000000; };
  const B = o.broker || broker({ acl: o.acl, now: () => clock - start }); const net = { clients: [], tls: [] };
  const waiting = [...(o.arrive || [])].map(([t, topic, payload, x]) => ({ t, topic, payload, ...x })).sort((a, b) => a.t - b.t);
  let cur = 0;
  const err = (type, t, l = cur) => { throw new PyError(type, t, l); };
  const arrive = (until) => { while (waiting.length && waiting[0].t <= until - start) { const m = waiting.shift(); clock = Math.max(clock, start + m.t); if (m.coupe !== undefined) { net.down = m.coupe; continue; } if (!B.clients.has('_test')) B.connect('_test'); const a = B.acl; B.acl = null; B.publish('_test', m.topic, m.payload, { qos: m.qos || 0, retain: m.retain }); B.acl = a; } };
  const advance = (s) => { const to = clock + s; arrive(to); clock = to; if (clock - start > limit) throw new Stop(); };
  const scope = (up) => ({ v: Object.create(null), up, g: null });
  const G = scope(null);
  const NAT = (f, n) => new Fn({ nat: f, n });
  const iter = (x) => { if (Array.isArray(x)) return x; if (x instanceof Tup) return x.l; if (typeof x === 'string') return [...x]; if (x instanceof Dict) return x.items.map((i) => i[0]); if (x instanceof PSet) return [...x.m.values()]; return err('TypeError', `'${typeName(x)}' object is not iterable`); };
  const cmp = (a, b) => { if (isNum(a) && isNum(b)) return num(a) - num(b); if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0; const A = a?.l || a; const C = b?.l || b; if (Array.isArray(A) && Array.isArray(C)) { for (let i = 0; i < Math.min(A.length, C.length); i += 1) { const c = cmp(A[i], C[i]); if (c) return c; } return A.length - C.length; } return err('TypeError', `'<' not supported between instances of '${typeName(a)}' and '${typeName(b)}'`); };
  const eq = (a, b) => (isNum(a) && isNum(b) ? num(a) === num(b) : a === b || (typeName(a) === typeName(b) && !(a instanceof Obj && !a.c.fields) && typeof a === 'object' && a !== null && repr(a) === repr(b)));
  const op = (o2, a, b) => {
    if (isNum(a) && isNum(b)) { const f = a instanceof Fl || b instanceof Fl; const x = num(a); const y = num(b); if (['/', '//', '%'].includes(o2) && y === 0) err('ZeroDivisionError', 'division by zero'); switch (o2) { case '+': return mk(x + y, f); case '-': return mk(x - y, f); case '*': return mk(x * y, f); case '/': return new Fl(x / y); case '//': return mk(Math.floor(x / y), f); case '%': return mk(((x % y) + y) % y, f); case '**': return mk(x ** y, f || y < 0); case '|': return x | y; case '&': return x & y; case '^': return x ^ y; default: } }
    if (o2 === '+') { if (typeof a === 'string' && typeof b === 'string') return a + b; if (Array.isArray(a) && Array.isArray(b)) return [...a, ...b]; if (typeof a === 'string' || typeof b === 'string') err('TypeError', typeof a === 'string' ? `can only concatenate str (not "${typeName(b)}") to str` : `unsupported operand type(s) for +: '${typeName(a)}' and 'str'`); }
    if (o2 === '*' && typeof b === 'number') { if (typeof a === 'string') return a.repeat(Math.max(0, b)); if (Array.isArray(a)) return Array.from({ length: b }, () => a).flat(); }
    if (o2 === '%' && typeof a === 'string') { const L = b instanceof Tup ? [...b.l] : [b]; return a.replace(/%(\.\d+)?([sdf])/g, (_, d, t) => fmt(L.shift(), t === 's' ? '' : `${d || ''}${t}`)); }
    if (o2 === '|' && a instanceof Dict && b instanceof Dict) return new Dict([...a.items, ...b.items]);
    return err('TypeError', `unsupported operand type(s) for ${o2}: '${typeName(a)}' and '${typeName(b)}'`);
  };
  const look = (n, s) => { for (let e = s; e; e = e.up) if (n in e.v) return e.v[n]; if (n in BI) return BI[n]; return err('NameError', `name '${n}' is not defined`); };
  const kwOf = (K, n, d) => (n in K ? K[n] : d);
  function call(f, A = [], K = {}, l = cur) {
    if (++steps > 400000) err('RuntimeError', 'Le programme tourne trop longtemps.');
    if (f instanceof Fn) {
      if (f.nat) return f.nat(A, K);
      const s = scope(f.s); const args = f.self !== undefined ? [f.self, ...A] : A;
      if (args.length > f.P.length) err('TypeError', `${f.n}() takes ${f.P.length} positional argument${f.P.length > 1 ? 's' : ''} but ${args.length} ${args.length > 1 ? 'were' : 'was'} given`, l);
      f.P.forEach((p, i) => { if (i < args.length) s.v[p.n] = args[i]; else if (p.n in K) s.v[p.n] = K[p.n]; else if (p.d) s.v[p.n] = f.D[i]; else err('TypeError', `${f.n}() missing 1 required positional argument: '${p.n}'`, l); });
      for (const k of Object.keys(K)) if (!f.P.some((p) => p.n === k)) err('TypeError', `${f.n}() got an unexpected keyword argument '${k}'`, l);
      if (f.x) return ev(f.x, s); const r = body(f.b, s); return r instanceof Ret ? r.v : null;
    }
    if (f instanceof Cls) {
      if (f.exc) { const e = new Obj(f); e.d.args = A; return e; }
      const x = new Obj(f);
      if (f.fields) { f.fields.forEach((q, i) => { if (i < A.length) x.d[q.name] = A[i]; else if (q.name in K) x.d[q.name] = K[q.name]; else if (q.fac) x.d[q.name] = call(q.fac); else if (q.def !== undefined) x.d[q.name] = q.def; else err('TypeError', `${f.name}.__init__() missing 1 required positional argument: '${q.name}'`, l); }); const bad = Object.keys(K).find((k) => !f.fields.some((q) => q.name === k)); if (bad) err('TypeError', `${f.name}.__init__() got an unexpected keyword argument '${bad}'`, l); const pi = f.find('__post_init__'); if (pi) call(bind(pi, x)); return x; }
      const init = f.find('__init__'); if (init) call(bind(init, x), A, K, l); else if (A.length) err('TypeError', `${f.name}() takes no arguments`, l); return x;
    }
    return err('TypeError', `'${typeName(f)}' object is not callable`, l);
  }
  const bind = (f, self) => new Fn({ ...f, self });
  const MET = {
    str: { split: (s, [d]) => (d == null ? s.trim().split(/\s+/).filter(Boolean) : s.split(d)), strip: (s) => s.trim(), upper: (s) => s.toUpperCase(), lower: (s) => s.toLowerCase(), startswith: (s, [a]) => s.startsWith(a), endswith: (s, [a]) => s.endsWith(a), join: (s, [L]) => iter(L).map((x) => (typeof x === 'string' ? x : err('TypeError', `sequence item: expected str instance, ${typeName(x)} found`))).join(s), replace: (s, [a, b]) => s.split(a).join(b), format: (s, A) => { let i = 0; return s.replace(/\{(\d*)(?::([^}]*))?\}/g, (_, n, f) => fmt(A[n === '' ? i++ : +n], f)); }, encode: (s) => s, decode: (s) => s, count: (s, [a]) => s.split(a).length - 1, find: (s, [a]) => s.indexOf(a), title: (s) => s.replace(/\b\p{L}/gu, (c) => c.toUpperCase()), isdigit: (s) => /^\d+$/.test(s) },
    list: { append: (l, [x]) => { l.push(x); return null; }, extend: (l, [x]) => { l.push(...iter(x)); return null; }, pop: (l, [i]) => { if (!l.length) err('IndexError', 'pop from empty list'); return i == null ? l.pop() : l.splice(i < 0 ? l.length + i : i, 1)[0]; }, popleft: (l) => l.shift(), appendleft: (l, [x]) => { l.unshift(x); return null; }, insert: (l, [i, x]) => { l.splice(i, 0, x); return null; }, clear: (l) => { l.length = 0; return null; }, copy: (l) => [...l], index: (l, [x]) => { const i = l.findIndex((y) => eq(x, y)); return i < 0 ? err('ValueError', `${repr(x)} is not in list`) : i; }, count: (l, [x]) => l.filter((y) => eq(x, y)).length, remove: (l, [x]) => { const i = l.findIndex((y) => eq(x, y)); if (i < 0) err('ValueError', 'list.remove(x): x not in list'); l.splice(i, 1); return null; }, reverse: (l) => { l.reverse(); return null; }, sort: (l, A, K) => { const s = BI.sorted.nat([l], K); l.splice(0, l.length, ...s); return null; } },
    dict: { get: (d, [k, x = null]) => (d.has(k) ? d.get(k) : x), items: (d) => d.items.map((i) => new Tup(i)), keys: (d) => d.items.map((i) => i[0]), values: (d) => d.items.map((i) => i[1]), update: (d, [x], K) => { (x instanceof Dict ? x.items : []).forEach(([k, v]) => d.set(k, v)); Object.entries(K).forEach(([k, v]) => d.set(k, v)); return null; }, pop: (d, [k, x]) => { if (!d.has(k)) return x === undefined ? err('KeyError', repr(k)) : x; const v = d.get(k); d.del(k); return v; }, setdefault: (d, [k, x = null]) => { if (!d.has(k)) d.set(k, x); return d.get(k); }, copy: (d) => new Dict(d.items), clear: (d) => { d.m.clear(); return null; } },
    set: { add: (s, [x]) => { s.m.set(keyOf(x), x); return null; }, discard: (s, [x]) => { s.m.delete(keyOf(x)); return null; } },
  };
  const attr = (x, n) => {
    if (x instanceof Obj) { if (n in x.d) return x.d[n]; const v = x.c.find(n); if (v !== undefined) return v instanceof Fn && !v.nat ? bind(v, x) : v instanceof Fn ? NAT((A, K) => v.nat([x, ...A], K)) : v; return err('AttributeError', `'${x.c.name}' object has no attribute '${n}'`); }
    if (x instanceof Cls) { const v = x.find(n); if (v !== undefined) return v; return err('AttributeError', `type object '${x.name}' has no attribute '${n}'`); }
    if (x?.mod) { if (n in x.mod) return x.mod[n]; return err('AttributeError', `module '${x.nom}' has no attribute '${n}'`); }
    const M = MET[typeName(x)]; if (M && n in M) return NAT((A, K) => M[n](x, A, K), n);
    return err('AttributeError', `'${typeName(x)}' object has no attribute '${n}'`);
  };
  const index = (x, i) => { if (x instanceof Dict) return x.has(i) ? x.get(i) : x.fac ? (x.set(i, call(x.fac)), x.get(i)) : err('KeyError', repr(i)); const L = x instanceof Tup ? x.l : x; if (Array.isArray(L) || typeof L === 'string') { if (typeof i !== 'number') err('TypeError', `list indices must be integers or slices, not ${typeName(i)}`); const j = i < 0 ? L.length + i : i; if (j < 0 || j >= L.length) err('IndexError', `${typeName(x)} index out of range`); return L[j]; } if (x instanceof Cls) return x; return err('TypeError', `'${typeName(x)}' object is not subscriptable`); };
  function ev(x, s) {
    if (x.l) cur = x.l;
    switch (x.k) {
      case 'lit': return x.v; case 'name': return look(x.n, s);
      case 'fstr': return x.P.map((q) => (typeof q === 'string' ? q : fmt(ev(q.x, s), q.f))).join('');
      case 'list': return x.L.map((y) => ev(y, s)); case 'tuple': return new Tup(x.L.map((y) => ev(y, s))); case 'set_': return new PSet(x.L.map((y) => ev(y, s)));
      case 'dict': return new Dict(x.L.map(([a, b]) => [ev(a, s), ev(b, s)]));
      case 'comp': { const R = []; const c = scope(s); const go = (i) => { if (i === x.F.length) { R.push(x.ty === 'dict' ? [ev(x.x, c), ev(x.v, c)] : ev(x.x, c)); return; } for (const v of [...iter(ev(x.F[i].x, c))]) { set(x.F[i].t, v, c); if (x.F[i].I.every((q) => truthy(ev(q, c)))) go(i + 1); } }; go(0); return x.ty === 'dict' ? new Dict(R) : R; }
      case 'attr': { const v = ev(x.x, s); cur = x.l; return attr(v, x.n); } case 'idx': { const v = ev(x.x, s); const i = ev(x.i, s); cur = x.l; return index(v, i); }
      case 'slice': { const v = ev(x.x, s); const L = v instanceof Tup ? v.l : v; const n = (q) => (q ? num(ev(q, s)) : undefined); const c = n(x.c); let R = c === -1 ? [...L].reverse() : L.slice(n(x.a) ?? 0, n(x.b)); if (c > 1) R = [...R].filter((_, i) => i % c === 0); return typeof v === 'string' ? (Array.isArray(R) ? R.join('') : R) : v instanceof Tup ? new Tup(R) : R; }
      case 'neg': { const v = ev(x.x, s); return isNum(v) ? mk(-num(v), v instanceof Fl) : err('TypeError', `bad operand type for unary -: '${typeName(v)}'`); }
      case 'not': return !truthy(ev(x.x, s)); case 'tern': return truthy(ev(x.c, s)) ? ev(x.a, s) : ev(x.b, s);
      case 'log': { const a = ev(x.a, s); return x.o === 'or' ? (truthy(a) ? a : ev(x.b, s)) : truthy(a) ? ev(x.b, s) : a; }
      case 'bin': { const a = ev(x.a, s); const b = ev(x.b, s); cur = x.l; return op(x.o, a, b); }
      case 'cmp': { let a = ev(x.x, s); for (const [o2, y] of x.C) { const b = ev(y, s); let r; if (o2 === '==') r = eq(a, b); else if (o2 === '!=') r = !eq(a, b); else if (o2 === 'is') r = a === b; else if (o2 === 'is not') r = a !== b; else if (o2.endsWith('in')) { r = b instanceof Dict ? b.has(a) : typeof b === 'string' ? b.includes(a) : iter(b).some((z) => eq(a, z)); if (o2 === 'not in') r = !r; } else { const c = cmp(a, b); r = o2 === '<' ? c < 0 : o2 === '>' ? c > 0 : o2 === '<=' ? c <= 0 : c >= 0; } if (!r) return false; a = b; } return true; }
      case 'lambda': return new Fn({ P: x.P, D: x.P.map((p) => (p.d ? ev(p.d, s) : undefined)), x: x.x, s, n: '<lambda>' });
      case 'call': { const f = ev(x.f, s); const A = x.A.flatMap((a) => (a.k === 'star' ? iter(ev(a.x, s)) : [ev(a, s)])); const K = {}; x.K.forEach(([n, v]) => { K[n] = ev(v, s); }); cur = x.l; return call(f, A, K, x.l); }
      default: return err('SyntaxError', 'expression');
    }
  }
  function set(t, v, s) {
    if (t.k === 'name') { let e = s; if (s.g?.has(t.n)) e = G; e.v[t.n] = v; } else if (t.k === 'attr') { const o2 = ev(t.x, s); if (o2 instanceof Obj) o2.d[t.n] = v; else if (o2 instanceof Cls) o2.d[t.n] = v; else err('AttributeError', `'${typeName(o2)}' object has no attribute '${t.n}'`); } else if (t.k === 'idx') { const o2 = ev(t.x, s); const i = ev(t.i, s); if (o2 instanceof Dict) o2.set(i, v); else if (Array.isArray(o2)) { const j = i < 0 ? o2.length + i : i; if (j >= o2.length) err('IndexError', 'list assignment index out of range'); o2[j] = v; } else err('TypeError', `'${typeName(o2)}' object does not support item assignment`); } else if (t.L) { const L = iter(v); if (L.length !== t.L.length) err('ValueError', L.length > t.L.length ? `too many values to unpack (expected ${t.L.length})` : `not enough values to unpack (expected ${t.L.length}, got ${L.length})`); t.L.forEach((y, i) => set(y, L[i], s)); }
  }
  const body = (L, s) => { for (const x of L) { const r = ex(x, s); if (r) return r; } return null; };
  function ex(x, s) {
    if (++steps > 400000) err('RuntimeError', 'Le programme tourne trop longtemps : boucle sans fin ?', x.l); cur = x.l;
    switch (x.k) {
      case 'pass': return null; case 'break': return BRK; case 'continue': return CNT; case 'expr': ev(x.x, s); return null;
      case 'return': return new Ret(x.x ? ev(x.x, s) : null);
      case 'set': { if (!x.x) { if (s.cls && x.ann) s.cls.push({ name: x.T[0].n }); return null; } const v = ev(x.x, s); if (s.cls && x.ann) s.cls.push({ name: x.T[0].n, def: v?.fac ? undefined : v, fac: v?.fac }); x.T.forEach((t) => set(t, v, s)); return null; }
      case 'aug': { const a = ev(x.t, s); const b = ev(x.x, s); cur = x.l; if (Array.isArray(a) && x.o === '+') { a.push(...iter(b)); return null; } if (x.t.k === 'name' && !(x.t.n in s.v) && s !== G && !s.g?.has(x.t.n)) err('UnboundLocalError', `cannot access local variable '${x.t.n}' : ajoute « global ${x.t.n} »`); set(x.t, op(x.o, a, b), s); return null; }
      case 'if': for (const [c, b] of x.C) if (truthy(ev(c, s))) return body(b, s); return x.e ? body(x.e, s) : null;
      case 'while': while (truthy(ev(x.c, s))) { const r = body(x.b, s); if (r === BRK) break; if (r instanceof Ret) return r; if (++steps > 400000) err('RuntimeError', 'Boucle sans fin : il manque peut-être un time.sleep ou un break.', x.l); } return null;
      case 'for': for (const v of [...iter(ev(x.x, s))]) { set(x.t, v, s); const r = body(x.b, s); if (r === BRK) break; if (r instanceof Ret) return r; } return null;
      case 'def': { let f = new Fn({ n: x.n, P: x.P, D: x.P.map((p) => (p.d ? ev(p.d, s) : undefined)), b: x.b, s: s.cls ? s.up : s }); for (const d of x.deco || []) f = call(ev(d, s), [f]); s.v[x.n] = f; return null; }
      case 'class': { const c = scope(s); c.cls = []; body(x.b, c); const base = x.base ? ev(x.base, s) : null; let C = new Cls(x.n, base instanceof Cls ? base : null, c.v); if (base?.exc) C.exc = true; C.ann = c.cls; for (const d of x.deco || []) { const f = ev(d, s); C = call(f, [C]) ?? C; } s.v[x.n] = C; return null; }
      case 'global': s.g = new Set([...(s.g || []), ...x.L]); return null;
      case 'del': if (x.x.k === 'idx') { const o2 = ev(x.x.x, s); const i = ev(x.x.i, s); if (o2 instanceof Dict) { if (!o2.has(i)) err('KeyError', repr(i)); o2.del(i); } else o2.splice(i, 1); } else delete s.v[x.x.n]; return null;
      case 'assert': if (!truthy(ev(x.x, s))) err('AssertionError', x.m ? str(ev(x.m, s)) : ''); return null;
      case 'raise': { const e = x.x ? ev(x.x, s) : null; const c = e instanceof Cls ? e : e?.c; const y = new PyError(c?.name || 'RuntimeError', e?.d?.args?.map(str).join(', ') ?? '', x.l); y.obj = e; throw y; }
      case 'with': { const v = ev(x.x, s); if (x.n) s.v[x.n] = v; return body(x.b, s); }
      case 'try': { let r = null; try { r = body(x.b, s); } catch (e) { if (!(e instanceof PyError)) { if (x.f) body(x.f, s); throw e; } const h = x.H.find((q) => { if (!q.ty) return true; const c = ev(q.ty, s); return (c.l || [c]).some((k) => k.name === 'Exception' || k.name === e.type || (k.name === 'OSError' && e.type === 'ConnectionRefusedError') || (k.name === 'ValueError' && e.type === 'JSONDecodeError')); }); if (!h) { if (x.f) body(x.f, s); throw e; } if (h.n) { const o2 = new Obj(new Cls(e.type, null, {})); o2.d.args = [e.message]; o2.exc = e; s.v[h.n] = NATSTR(e); } r = body(h.b, s); } if (x.f) { const q = body(x.f, s); if (q) return q; } return r; }
      case 'import': for (const [n, as] of x.L) { const m = MOD(n); if (as) s.v[as] = m; else { const P = n.split('.'); if (P.length === 1) s.v[n] = m; else { let c = m; for (let i = P.length - 1; i > 0; i -= 1) c = { mod: { [P[i]]: c }, nom: P[i - 1] }; s.v[P[0]] = c; } } } return null;
      case 'from': { const m = MOD(x.n); for (const [n, as] of x.L) { if (n === '*') Object.assign(s.v, m.mod); else if (n in m.mod) s.v[as] = m.mod[n]; else { try { s.v[as] = MOD(`${x.n}.${n}`); } catch { err('ImportError', `cannot import name '${n}' from '${x.n}'`, x.l); } } } return null; }
      default: return err('SyntaxError', x.k);
    }
  }
  const NATSTR = (e) => e.message;
  const exc = (n) => { const c = new Cls(n, null, {}); c.exc = true; return c; };
  const BI = {
    print: NAT((A, K) => { out.push({ t: clock - start, s: A.map(str).join(str(kwOf(K, 'sep', ' '))) }); return null; }),
    len: NAT(([x]) => (x instanceof Dict || x instanceof PSet ? x.m.size : x instanceof Tup ? x.l.length : typeof x === 'string' || Array.isArray(x) ? x.length : err('TypeError', `object of type '${typeName(x)}' has no len()`))),
    range: NAT((A) => { const [a, b, c] = A.length === 1 ? [0, A[0], 1] : [A[0], A[1], A[2] ?? 1]; const R = []; if (c > 0) for (let i = a; i < b && R.length < 200000; i += c) R.push(i); else for (let i = a; i > b; i += c) R.push(i); return R; }),
    str: NAT(([x = '']) => str(x)), repr: NAT(([x]) => repr(x)), bool: NAT(([x]) => truthy(x)),
    int: NAT(([x = 0]) => { if (isNum(x)) return Math.trunc(num(x)); if (/^\s*[-+]?\d+\s*$/.test(x)) return +x; return err('ValueError', `invalid literal for int() with base 10: ${repr(x)}`); }),
    float: NAT(([x = 0]) => { if (isNum(x)) return new Fl(num(x)); if (typeof x === 'string' && x.trim() !== '' && Number.isFinite(+x)) return new Fl(+x); return typeof x === 'string' ? err('ValueError', `could not convert string to float: ${repr(x)}`) : err('TypeError', `float() argument must be a string or a real number, not '${typeName(x)}'`); }),
    round: NAT(([x, n], K) => round(x, n ?? K.ndigits)), abs: NAT(([x]) => mk(Math.abs(num(x)), x instanceof Fl)),
    sum: NAT(([L, s0 = 0]) => iter(L).reduce((a, b) => op('+', a, b), s0)),
    sorted: NAT(([L], K) => { const k = K.key ? (x) => call(K.key, [x]) : (x) => x; const R = iter(L).map((x) => [k(x), x]).sort((a, b) => cmp(a[0], b[0])).map((x) => x[1]); return truthy(K.reverse ?? false) ? R.reverse() : R; }),
    enumerate: NAT(([L, s0 = 0]) => iter(L).map((x, i) => new Tup([i + s0, x]))), zip: NAT((A) => { const L = A.map(iter); return Array.from({ length: Math.min(...L.map((x) => x.length)) }, (_, i) => new Tup(L.map((x) => x[i]))); }),
    any: NAT(([L]) => iter(L).some(truthy)), all: NAT(([L]) => iter(L).every(truthy)), list: NAT(([x]) => (x == null ? [] : [...iter(x)])), tuple: NAT(([x]) => new Tup(x == null ? [] : [...iter(x)])), set: NAT(([x]) => new PSet(x == null ? [] : iter(x))),
    dict: NAT(([x], K) => new Dict([...(x instanceof Dict ? x.items : x ? iter(x).map((y) => iter(y)) : []), ...Object.entries(K)])), reversed: NAT(([x]) => [...iter(x)].reverse()), map: NAT(([f, L]) => iter(L).map((x) => call(f, [x]))), filter: NAT(([f, L]) => iter(L).filter((x) => truthy(call(f, [x])))),
    isinstance: NAT(([x, c]) => (c?.l || [c]).some((k) => (k instanceof Cls ? x instanceof Obj && (x.c === k || x.c.base === k) : { float: x instanceof Fl, int: typeof x === 'number' || typeof x === 'boolean', str: typeof x === 'string', dict: x instanceof Dict, list: Array.isArray(x), bool: typeof x === 'boolean' }[Object.keys(BI).find((n) => BI[n] === k)]))),
    __import_json: NAT(([s]) => fromJs(JSON.parse(s), s)), type: NAT(([x]) => ({ mod: { __name__: typeName(x) }, nom: 'type' })), super: NAT(() => new Obj(new Cls('super', null, { __init__: NAT(() => null) }))), input: NAT(() => ''), __name__: '__main__',
    Exception: exc('Exception'), ValueError: exc('ValueError'), KeyError: exc('KeyError'), TypeError: exc('TypeError'), OSError: exc('OSError'), ConnectionError: exc('ConnectionError'), ConnectionRefusedError: exc('ConnectionRefusedError'), KeyboardInterrupt: exc('KeyboardInterrupt'), ZeroDivisionError: exc('ZeroDivisionError'), RuntimeError: exc('RuntimeError'), object: new Cls('object', null, {}),
  };
  const mm = (f) => NAT((A, K) => { const L = A.length === 1 ? iter(A[0]) : A; if (!L.length) { if ('default' in K) return K.default; err('ValueError', `${f < 0 ? 'min' : 'max'}() arg is an empty sequence`); } const k = K.key ? (x) => call(K.key, [x]) : (x) => x; return L.reduce((a, b) => (cmp(k(b), k(a)) * f > 0 ? b : a)); });
  BI.min = mm(-1); BI.max = mm(1);
  // paho-mqtt: a client is a node of the simulated broker
  const clientOf = () => {
    const fire = (x, n, A) => { const f = x.d[n]; if (!f) return; const P = f.P?.length - (f.self !== undefined ? 1 : 0); call(f, P && P < A.length ? A.slice(0, P) : A); };
    const D = {
      connect: ([x, host, port = 1883], K) => { port = K.port ?? port; if (o.hote && host !== o.hote) err('ConnectionRefusedError', `[Errno 111] Connection refused : aucun broker sur ${host}`); if (net.down) err('ConnectionRefusedError', '[Errno 111] Connection refused'); if (port === 8883 && !x.tls) err('ConnectionError', 'Le port 8883 attend une connexion TLS : appelle d’abord tls_set().'); if (o.compte && (x.user !== o.compte[0] || x.pw !== o.compte[1])) err('ConnectionRefusedError', 'Connexion refusée : identifiants inconnus.'); x.port = port; x.con = true; net.clients.push({ id: x.id, port, tls: !!x.tls, user: x.user }); B.connect(x.id, { message: (m) => { const M = new Obj(new Cls('MQTTMessage', null, {})); Object.assign(M.d, { topic: m.topic, payload: m.payload, qos: m.qos, retain: m.retained || false }); fire(x, 'on_message', [x, null, M]); } }); const rc = 0; fire(x, 'on_connect', [x, null, new Dict(), rc, null]); return 0; },
      publish: ([x, topic, payload = null, qos = 0, retain = false], K) => {
        const R = new Obj(new Cls('MQTTMessageInfo', null, { wait_for_publish: NAT(() => null), is_published: NAT(() => true) })); payload = K.payload ?? payload; qos = K.qos ?? qos; retain = truthy(K.retain ?? retain);
        if (payload instanceof Dict || Array.isArray(payload) || payload instanceof Obj) err('TypeError', 'payload must be a string, bytearray, int, float or None. : un dictionnaire doit passer par json.dumps()');
        if (![0, 1, 2].includes(qos)) err('ValueError', 'Invalid QoS level.'); if (/[+#]/.test(topic)) err('ValueError', 'Publish topic cannot contain wildcards.');
        if (!x.con || net.down) { R.d.rc = 4; net.lost = (net.lost || 0) + 1; return R; } B.publish(x.id, topic, payload === null ? '' : str(payload), { qos, retain }); R.d.rc = 0; return R;
      },
      subscribe: ([x, topic, qos = 0], K) => { qos = K.qos ?? qos; for (const [f, q] of Array.isArray(topic) ? topic.map((t) => t.l) : topic instanceof Tup ? [topic.l] : [[topic, qos]]) { const r = B.subscribe(x.id, f, q); if (r.error && /joker|niveau|fin/.test(r.error)) err('ValueError', `Invalid subscription filter. ${r.error}`); } return new Tup([0, 1]); },
      loop_forever: ([x]) => { x.loop = true; arrive(start + limit); throw new Stop(); }, loop_start: ([x]) => { x.loop = true; return 0; }, loop_stop: () => null, loop: ([, t = 1]) => { advance(num(t)); return 0; },
      disconnect: ([x]) => { x.con = false; B.disconnect(x.id); return 0; }, is_connected: ([x]) => !!x.con && !net.down,
      username_pw_set: ([x, u, p], K) => { x.user = u ?? K.username; x.pw = p ?? K.password; return null; }, tls_set: ([x], K) => { x.tls = true; net.tls.push(K); return null; }, will_set: ([x, t], K) => { x.will = [t, K]; return null; },
    };
    const C = new Cls('Client', null, Object.fromEntries(Object.entries(D).map(([k, f]) => [k, NAT(f)])));
    return NAT((A, K) => { const x = new Obj(C); x.id = K.client_id ?? A.find((a) => typeof a === 'string') ?? `client-${net.clients.length + 1}`; x.d.on_message = null; x.d.on_connect = null; return x; });
  };
  const DT = () => { const x = new Obj(new Cls('datetime', null, {})); const iso = new Date(clock * 1000).toISOString().slice(0, 19); x.d = { isoformat: NAT(() => iso), strftime: NAT(([f]) => f.replace('%Y', iso.slice(0, 4)).replace('%m', iso.slice(5, 7)).replace('%d', iso.slice(8, 10)).replace('%H', iso.slice(11, 13)).replace('%M', iso.slice(14, 16)).replace('%S', iso.slice(17, 19))), timestamp: NAT(() => new Fl(clock)), hour: +iso.slice(11, 13) }; return x; };
  const T_ANY = new Cls('typing', null, {});
  const MODS = {
    time: () => ({ time: NAT(() => new Fl(clock)), sleep: NAT(([s]) => { advance(num(s)); return null; }), strftime: NAT(([f]) => DT().d.strftime.nat([f])) }),
    random: () => ({ uniform: NAT(([a, b]) => new Fl(num(a) + rnd() * (num(b) - num(a)))), randint: NAT(([a, b]) => a + Math.floor(rnd() * (b - a + 1))), random: NAT(() => new Fl(rnd())), choice: NAT(([L]) => iter(L)[Math.floor(rnd() * iter(L).length)]), gauss: NAT(([m, s]) => new Fl(num(m) + num(s) * Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd()))), seed: NAT(() => null) }),
    json: () => ({ dumps: NAT(([x], K) => (K.indent ? JSON.stringify(JSON.parse(dumps(x)), null, K.indent) : dumps(x))), loads: NAT(([s]) => { if (typeof s !== 'string') err('TypeError', `the JSON object must be str, bytes or bytearray, not ${typeName(s)}`); try { return fromJs(JSON.parse(s), s); } catch (e) { if (e instanceof PyError) throw e; return err('JSONDecodeError', 'Expecting value: line 1 column 1 (char 0)'); } }), JSONDecodeError: exc('JSONDecodeError') }),
    math: () => ({ ceil: NAT(([x]) => Math.ceil(num(x))), floor: NAT(([x]) => Math.floor(num(x))), sqrt: NAT(([x]) => new Fl(Math.sqrt(num(x)))), pi: new Fl(Math.PI) }),
    statistics: () => ({ mean: NAT(([L]) => { const l = iter(L); if (!l.length) err('StatisticsError', 'mean requires at least one data point'); return op('/', l.reduce((a, b) => op('+', a, b), 0), l.length); }) }),
    collections: () => ({ deque: NAT(([L]) => (L == null ? [] : [...iter(L)])), defaultdict: NAT(([f]) => { const d = new Dict(); d.fac = f; return d; }) }),
    dataclasses: () => ({ dataclass: NAT(([C]) => { if (!(C instanceof Cls)) return BI_DC; C.fields = C.ann.map((f) => ({ ...f })); for (const f of C.fields) if (Array.isArray(f.def) || f.def instanceof Dict) err('ValueError', `mutable default ${typeName(f.def)} for field ${f.name} is not allowed: use default_factory`); return C; }), field: NAT((A, K) => (K.default_factory ? { fac: K.default_factory } : K.default)), asdict: NAT(([x]) => new Dict(x.c.fields.map((f) => [f.name, x.d[f.name]]))) }),
    typing: () => ({ Dict: T_ANY, List: T_ANY, Optional: T_ANY, Any: T_ANY, Tuple: T_ANY }), datetime: () => ({ datetime: { mod: { now: NAT(DT), utcnow: NAT(DT) }, nom: 'datetime' }, timezone: { mod: { utc: null }, nom: 'timezone' } }), ssl: () => ({ PROTOCOL_TLSv1_2: 5, CERT_REQUIRED: 2 }), os: () => ({ environ: new Dict(), getenv: NAT(([, d = null]) => d) }), sys: () => ({ exit: NAT(() => { throw new Stop(); }) }),
    'paho.mqtt.client': () => ({ Client: clientOf(), CallbackAPIVersion: { mod: { VERSION1: 1, VERSION2: 2 }, nom: 'CallbackAPIVersion' }, MQTT_ERR_SUCCESS: 0 }),
  };
  let BI_DC; const cache = {};
  const MOD = (n) => { if (cache[n]) return cache[n]; if (!MODS[n]) { if (n === 'paho.mqtt' || n === 'paho') return { mod: { client: MOD('paho.mqtt.client') }, nom: n }; err('ModuleNotFoundError', `No module named '${n}'`); } cache[n] = { mod: MODS[n](), nom: n }; if (n === 'dataclasses') BI_DC = cache[n].mod.dataclass; return cache[n]; };
  const R = { out, broker: B, net, env: G.v, eval: (code) => { const P = parse(code); let v = null; for (const x of P) { if (x.k === 'expr') v = ev(x.x, G); else ex(x, G); } return v; }, call, get temps() { return clock - start; } };
  const before = o.avant ? parse(o.avant) : null;
  try { if (before) body(before, G); body(parse(src), G); if (net.clients.length && !net.down) arrive(start + limit); } catch (e) { if (e instanceof Stop) R.stop = true; else if (e instanceof PyError) { e.line ??= cur; R.error = e; } else if (e instanceof RangeError) R.error = new PyError('RecursionError', 'maximum recursion depth exceeded', cur); else throw e; }
  return R;
}
