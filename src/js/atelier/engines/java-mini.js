// A small Java: enough to read and run the controllers, entities and repositories of the course.
// parse(source) → { types: [{ kind, name, notes, fields, methods, ext }] } ; run(method, …) executes a body.
export class JavaError extends Error { constructor(message, line, kind = 'compile') { super(message); this.line = line; this.kind = kind; } }
export class Thrown extends Error { constructor(type, message, status = 500) { super(message); this.type = type; this.status = status; } }

const OPS = ['>>>=', '->', '::', '...', '++', '--', '&&', '||', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '@', '{', '}', '(', ')', '[', ']', ';', ',', '.', '=', '<', '>', '!', '?', ':', '+', '-', '*', '/', '%', '&', '|'];
export function lex(src) {
  const T = [];
  let i = 0;
  let line = 1;
  const push = (t, v) => T.push({ t, v, line });
  while (i < src.length) {
    const c = src[i];
    if (c === '\n') { line += 1; i += 1; continue; }
    if (/\s/.test(c)) { i += 1; continue; }
    if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i += 1; continue; }
    if (src.startsWith('/*', i)) { const e = src.indexOf('*/', i + 2); if (e < 0) throw new JavaError('ce commentaire /* n’est jamais fermé', line); line += src.slice(i, e).split('\n').length - 1; i = e + 2; continue; }
    if (c === '"') {
      let v = '';
      let j = i + 1;
      while (j < src.length && src[j] !== '"') { if (src[j] === '\n') throw new JavaError('il manque un guillemet à la fin du texte', line); if (src[j] === '\\') { j += 1; v += { n: '\n', t: '\t' }[src[j]] ?? src[j]; } else v += src[j]; j += 1; }
      if (j >= src.length) throw new JavaError('il manque un guillemet à la fin du texte', line);
      push('str', v); i = j + 1; continue;
    }
    if (/[“”«»]/.test(c)) throw new JavaError('utilise des guillemets droits " et non « ou “', line);
    if (c === "'") { const m = src.slice(i).match(/^'(\\?.)'/); if (!m) throw new JavaError('en Java, un texte s’écrit entre guillemets doubles', line); push('str', m[1]); i += m[0].length; continue; }
    const n = src.slice(i).match(/^\d[\d_]*(\.\d+)?([eE][-+]?\d+)?[dDfFlL]?/);
    if (n) { const x = n[0].replace(/_/g, ''); T.push({ t: 'num', v: parseFloat(x), dec: /[.dDfFeE]/.test(x), line }); i += n[0].length; continue; }
    const w = src.slice(i).match(/^[\p{L}_$][\p{L}\p{N}_$]*/u);
    if (w) { push('id', w[0]); i += w[0].length; continue; }
    const o = OPS.find((y) => src.startsWith(y, i));
    if (!o) throw new JavaError(`caractère inattendu : ${c}`, line);
    push('op', o); i += o.length;
  }
  T.push({ t: 'end', v: 'la fin du fichier', line });
  return T;
}

const MODS = new Set(['public', 'private', 'protected', 'static', 'final', 'abstract', 'default', 'synchronized', 'sealed']);
const RESERVED = new Set(['return', 'if', 'else', 'for', 'while', 'new', 'class', 'interface', 'null', 'true', 'false', 'throw', 'try', 'this']);
export function parse(src) {
  const T = lex(src);
  let p = 0;
  const at = (v, k = 0) => T[p + k].v === v && T[p + k].t !== 'str';
  const line = () => T[p].line;
  const fail = (m, l = T[p].line) => { throw new JavaError(m, l); };
  const eat = (v, why) => { if (!at(v)) { const prev = T[p - 1]; fail(why || (v === ';' ? 'il manque un point-virgule' : `j’attends « ${v} », je trouve « ${T[p].v} »`), v === ';' || v === ')' ? prev?.line ?? line() : line()); } p += 1; };
  const opt = (v) => at(v) && (p += 1, true);
  const id = (what = 'un nom') => { if (T[p].t !== 'id') fail(`j’attends ${what}, je trouve « ${T[p].v} »`); return T[p++].v; };

  function type() {
    let n = id('un type');
    while (at('.') && T[p + 1].t === 'id') { p += 1; n = id(); } // java.sql.Date → Date
    const args = [];
    if (opt('<')) { if (!at('>')) do { args.push(at('?') ? (p += 1, { n: '?', args: [] }) : type()); if (at('extends')) { p += 1; type(); } } while (opt(',')); eat('>'); }
    let arr = 0;
    while (at('[') && at(']', 1)) { p += 2; arr += 1; }
    return { n, args, arr };
  }
  const tryType = () => { const k = p; try { const t = type(); return t; } catch { p = k; return null; } };
  function note() {
    const l = line();
    eat('@');
    const name = id('le nom de l’annotation');
    const args = {};
    if (opt('(')) {
      if (!at(')')) do { if (T[p].t === 'id' && at('=', 1)) { const k = id(); p += 1; args[k] = value(); } else args.value = value(); } while (opt(','));
      eat(')', `il manque une parenthèse après @${name}(…)`);
    }
    return { name, args, line: l };
  }
  function value() { if (at('@')) return note(); if (opt('{')) { const L = []; if (!at('}')) do { L.push(value()); } while (opt(',')); eat('}'); return { k: 'arr', L }; } return expr(); }
  function mods() { const notes = []; const m = []; for (;;) { if (at('@') && !at('interface', 1)) notes.push(note()); else if (T[p].t === 'id' && MODS.has(T[p].v)) m.push(T[p++].v); else return { notes, m }; } }

  function typeDecl() {
    const { notes, m } = mods();
    const l = line();
    const kind = id('class ou interface');
    if (!['class', 'interface', 'record', 'enum'].includes(kind)) fail(`j’attends « class » ou « interface », je trouve « ${kind} »`, l);
    const x = { kind, name: id('le nom de la classe'), notes, m, line: l, ext: null, fields: [], methods: [], ctors: [] };
    if (at('<')) { p -= 1; type(); }
    if (kind === 'record') { eat('('); x.fields = params().map((f) => ({ ...f })); eat(')'); }
    if (opt('extends')) { x.ext = type(); while (opt(',')) type(); }
    if (opt('implements')) do { type(); } while (opt(','));
    eat('{', `il manque l’accolade ouvrante de ${x.name}`);
    if (kind === 'enum') { while (!at('}') && !at(';')) { id(); opt(','); } opt(';'); }
    while (!at('}')) { if (T[p].t === 'end') fail(`il manque l’accolade fermante de ${x.name}`); member(x); }
    p += 1;
    return x;
  }
  function params() { const L = []; if (at(')')) return L; do { const { notes } = mods(); const t = type(); if (T[p].t !== 'id') fail('il manque le nom du paramètre'); L.push({ notes, type: t, name: id(), line: line() }); } while (opt(',')); return L; }
  function member(x) {
    if (opt(';')) return;
    const { notes, m } = mods();
    const l = line();
    if (['class', 'interface', 'record', 'enum'].includes(T[p].v)) { typeDecl(); return; }
    if (at('<')) { eat('<'); while (!at('>')) p += 1; p += 1; }
    if (T[p].t === 'id' && T[p].v === x.name && at('(', 1)) { p += 2; const ps = params(); eat(')'); x.ctors.push({ params: ps, notes, line: l, body: block() }); return; }
    if (T[p].t !== 'id') fail(`je ne comprends pas « ${T[p].v} » ici`);
    const t = type();
    if (at('(')) fail(`il manque le type de retour de ${t.n}(…)`, l);
    const name = id('un nom');
    if (opt('(')) {
      const ps = params();
      eat(')', 'il manque une parenthèse fermante après les paramètres');
      if (opt('throws')) do { type(); } while (opt(','));
      const f = { name, type: t, params: ps, notes, m, line: l };
      if (at('{')) f.body = block(); else if (x.kind === 'interface') eat(';'); else fail(`la méthode ${name} n’a pas de corps { … }`);
      x.methods.push(f);
      return;
    }
    const f = { name, type: t, notes, m, line: l };
    if (opt('=')) f.init = expr();
    x.fields.push(f);
    while (opt(',')) { const g = { ...f, name: id(), init: undefined }; if (opt('=')) g.init = expr(); x.fields.push(g); }
    eat(';');
  }
  function block() { eat('{'); const L = []; while (!at('}')) { if (T[p].t === 'end') fail('il manque une accolade fermante }'); L.push(statement()); } p += 1; return { k: 'block', L }; }
  function statement() {
    const l = line();
    if (at('{')) return block();
    if (opt(';')) return { k: 'block', L: [] };
    if (opt('return')) { const e = at(';') ? null : expr(); eat(';'); return { k: 'return', e, line: l }; }
    if (opt('if')) { eat('('); const c = expr(); eat(')'); const a = statement(); const b = opt('else') ? statement() : null; return { k: 'if', c, a, b, line: l }; }
    if (opt('while')) { eat('('); const c = expr(); eat(')'); return { k: 'while', c, a: statement(), line: l }; }
    if (opt('for')) {
      eat('(');
      const k = p;
      const t = tryType();
      if (t && T[p].t === 'id' && at(':', 1)) { const n = id(); p += 1; const e = expr(); eat(')'); return { k: 'each', n, e, a: statement(), line: l }; }
      p = k;
      const i = at(';') ? null : simple(); eat(';'); const c = at(';') ? null : expr(); eat(';'); const u = at(')') ? null : expr(); eat(')');
      return { k: 'for', i, c, u, a: statement(), line: l };
    }
    if (opt('throw')) { const e = expr(); eat(';'); return { k: 'throw', e, line: l }; }
    if (opt('try')) { const a = block(); const C = []; while (opt('catch')) { eat('('); mods(); type(); while (opt('|')) type(); const n = id(); eat(')'); C.push({ n, b: block() }); } const f = opt('finally') ? block() : null; return { k: 'try', a, C, f }; }
    const s = simple();
    eat(';');
    return s;
  }
  function simple() {
    const l = line();
    const k = p;
    mods();
    if (T[p].t === 'id' && !RESERVED.has(T[p].v)) {
      const t = tryType();
      if (t && T[p].t === 'id' && !RESERVED.has(T[p].v) && (at('=', 1) || at(';', 1) || at(',', 1))) { const n = id(); const e = opt('=') ? expr() : null; return { k: 'var', n, type: t, e, line: l }; }
    }
    p = k;
    return { k: 'do', e: expr(), line: l };
  }

  // Expressions, from the loosest to the tightest
  function expr() {
    if (T[p].t === 'id' && at('->', 1)) { const n = id(); p += 1; return { k: 'fn', P: [n], b: at('{') ? block() : { k: 'return', e: expr() } }; }
    if (at('(')) { let d = 0; let k = p; for (; k < T.length; k += 1) { if (T[k].t === 'op' && T[k].v === '(') d += 1; if (T[k].t === 'op' && T[k].v === ')') { d -= 1; if (!d) break; } } if (T[k + 1]?.v === '->') { p += 1; const P = []; while (!at(')')) { if (T[p + 1].t === 'id') p += 1; P.push(id()); opt(','); } p += 2; return { k: 'fn', P, b: at('{') ? block() : { k: 'return', e: expr() } }; } }
    const a = ternary();
    for (const o of ['=', '+=', '-=', '*=', '/=']) if (at(o)) { const l = line(); p += 1; if (!['name', 'get', 'idx'].includes(a.k)) fail('on ne peut rien affecter à gauche de « = »', l); return { k: 'set', o, a, b: expr(), line: l }; }
    return a;
  }
  function ternary() { const c = bin(0); if (!opt('?')) return c; const a = expr(); eat(':'); return { k: 'if?', c, a, b: expr() }; }
  const LV = [['||'], ['&&'], ['==', '!='], ['<', '>', '<=', '>=', 'instanceof'], ['+', '-'], ['*', '/', '%']];
  function bin(i) { if (i === LV.length) return unary(); let a = bin(i + 1); while (LV[i].includes(T[p].v) && T[p].t !== 'str') { const o = T[p].v; const l = line(); p += 1; a = { k: 'bin', o, a, b: o === 'instanceof' ? { k: 'lit', v: type().n } : bin(i + 1), line: l }; } if (at('=') && i === 2 && 0) fail(''); return a; }
  function unary() {
    if (opt('!')) return { k: 'not', a: unary() };
    if (opt('-')) return { k: 'neg', a: unary() };
    if (at('(') && T[p + 1].t === 'id') { const k = p; p += 1; const t = tryType(); if (t && at(')') && (T[p + 1].t === 'id' || T[p + 1].t === 'num' || T[p + 1].t === 'str' || at('(', 1)) && /^(int|double|long|float|String|Integer|Double|[A-Z]\w*)$/.test(t.n)) { p += 1; return { k: 'cast', t, a: unary() }; } p = k; }
    return postfix();
  }
  const args = () => { const L = []; if (!at(')')) do { L.push(expr()); } while (opt(',')); eat(')', 'il manque une parenthèse fermante'); return L; };
  function postfix() {
    let a = primary();
    for (;;) {
      const l = line();
      if (at('.')) { p += 1; if (at('<')) { while (!at('>')) p += 1; p += 1; } const n = at('class') ? (p += 1, 'class') : id('le nom de la méthode'); if (opt('(')) a = { k: 'call', o: a, n, args: args(), line: l }; else a = { k: 'get', o: a, n, line: l }; } else if (at('::')) { p += 1; a = { k: 'ref', o: a, n: at('new') ? (p += 1, 'new') : id(), line: l }; } else if (opt('[')) { const i = expr(); eat(']'); a = { k: 'idx', a, i, line: l }; } else if (at('++') || at('--')) { const o = T[p++].v; a = { k: 'set', o: '+=', a, b: { k: 'lit', v: o === '++' ? 1 : -1 }, line: l }; } else return a;
    }
  }
  function primary() {
    const t = T[p];
    if (t.t === 'num') { p += 1; return { k: 'lit', v: t.v, dec: t.dec }; }
    if (t.t === 'str') { p += 1; return { k: 'lit', v: t.v }; }
    if (opt('(')) { const e = expr(); eat(')'); return e; }
    if (t.t === 'id') {
      if (opt('true')) return { k: 'lit', v: true };
      if (opt('false')) return { k: 'lit', v: false };
      if (opt('null')) return { k: 'lit', v: null };
      if (opt('this')) return { k: 'this' };
      if (opt('new')) { const ty = type(); if (opt('{') || at('[')) fail('les tableaux ne sont pas pris en charge ici'); eat('('); const a = args(); return { k: 'new', type: ty, args: a, line: t.line }; }
      p += 1;
      if (opt('(')) return { k: 'call', o: null, n: t.v, args: args(), line: t.line };
      return { k: 'name', n: t.v, line: t.line };
    }
    return fail(t.t === 'end' ? 'le fichier s’arrête trop tôt : une accolade ou une parenthèse manque' : `il manque quelque chose avant « ${t.v} »`);
  }

  const types = [];
  while (T[p].t !== 'end') {
    if (at('import') || at('package')) { while (!at(';') && T[p].t !== 'end') p += 1; eat(';'); continue; }
    types.push(typeDecl());
  }
  return { types };
}

// ── Running a method body ────────────────────────────────────────────────
class Return { constructor(v) { this.v = v; } }
export const truthy = (v) => { if (typeof v !== 'boolean') throw new Thrown('IncompatibleTypes', 'la condition doit être un booléen'); return v; };
export const str = (v) => (v === null || v === undefined ? 'null' : v?.$date ?? (typeof v === 'object' ? v.$type || 'objet' : String(v)));
const eq = (a, b) => (a?.$date && b?.$date ? a.$date === b.$date : (a ?? null) === (b ?? null));
const cmp = (a, b) => { const x = a?.$date ?? a; const y = b?.$date ?? b; return x < y ? -1 : x > y ? 1 : 0; };
// env: { vars, self, host } ; host.call(object, name, args, line) answers what the language doesn't know.
export function exec(n, env) {
  switch (n.k) {
    case 'block': { const inner = { ...env, vars: Object.create(env.vars) }; for (const x of n.L) { const r = exec(x, inner); if (r instanceof Return) return r; } return undefined; }
    case 'return': return new Return(n.e ? ev(n.e, env) : undefined);
    case 'if': return truthy(ev(n.c, env)) ? exec(n.a, env) : n.b ? exec(n.b, env) : undefined;
    case 'var': env.vars[n.n] = n.e ? ev(n.e, env) : null; env.host.types?.(n, env); return undefined;
    case 'do': ev(n.e, env); return undefined;
    case 'while': for (let i = 0; truthy(ev(n.c, env)); i += 1) { if (i > 1e4) throw new Thrown('Timeout', 'cette boucle ne s’arrête pas'); const r = exec(n.a, env); if (r instanceof Return) return r; } return undefined;
    case 'for': { const e = { ...env, vars: Object.create(env.vars) }; if (n.i) exec(n.i, e); for (let i = 0; !n.c || truthy(ev(n.c, e)); i += 1) { if (i > 1e4) throw new Thrown('Timeout', 'cette boucle ne s’arrête pas'); const r = exec(n.a, e); if (r instanceof Return) return r; if (n.u) ev(n.u, e); } return undefined; }
    case 'each': { const L = ev(n.e, env); if (L === null) throw new Thrown('NullPointerException', 'la liste vaut null'); for (const v of L) { const e = { ...env, vars: Object.create(env.vars) }; e.vars[n.n] = v; const r = exec(n.a, e); if (r instanceof Return) return r; } return undefined; }
    case 'throw': { const e = ev(n.e, env); throw e?.$throw ? e.$throw : new Thrown(e?.$type || 'RuntimeException', str(e?.message ?? '')); }
    case 'try': try { const r = exec(n.a, env); if (r instanceof Return) return r; } catch (e) { if (!(e instanceof Thrown) || !n.C.length) throw e; const x = { ...env, vars: Object.create(env.vars) }; x.vars[n.C[0].n] = { $type: e.type, message: e.message }; const r = exec(n.C[0].b, x); if (r instanceof Return) return r; } finally { if (n.f) exec(n.f, env); } return undefined;
    default: throw new JavaError('instruction inconnue', n.line);
  }
}
export function ev(n, env) {
  switch (n.k) {
    case 'lit': return n.v;
    case 'this': return env.self;
    case 'name': if (n.n in env.vars) return env.vars[n.n]; if (env.self && n.n in env.self) return env.self[n.n]; if (/^[A-Z]/.test(n.n)) return { $class: n.n }; throw new JavaError(`la variable « ${n.n} » n’existe pas`, n.line);
    case 'get': { const o = ev(n.o, env); if (o === null) throw new Thrown('NullPointerException', `on lit .${n.n} sur null`); return env.host.get(o, n.n, n.line); }
    case 'idx': return ev(n.a, env)[ev(n.i, env)];
    case 'not': return !truthy(ev(n.a, env));
    case 'neg': return -ev(n.a, env);
    case 'cast': { const v = ev(n.a, env); return /^(int|long|Integer|Long)$/.test(n.t.n) ? Math.trunc(v) : v; }
    case 'if?': return truthy(ev(n.c, env)) ? ev(n.a, env) : ev(n.b, env);
    case 'fn': return (...a) => { const vars = Object.create(env.vars); n.P.forEach((q, i) => { vars[q] = a[i]; }); const r = exec(n.b, { ...env, vars }); return r instanceof Return ? r.v : undefined; };
    case 'ref': return (x) => env.host.call(x, n.n, [], n.line);
    case 'set': {
      let v = ev(n.b, env);
      if (n.o !== '=') { const old = ev(n.a, env); v = n.o === '+=' ? (typeof old === 'string' ? old + str(v) : old + v) : n.o === '-=' ? old - v : n.o === '*=' ? old * v : old / v; }
      if (n.a.k === 'name') { let s = env.vars; while (s && !Object.hasOwn(s, n.a.n)) s = Object.getPrototypeOf(s); if (s) s[n.a.n] = v; else if (env.self && n.a.n in env.self) env.self[n.a.n] = v; else throw new JavaError(`la variable « ${n.a.n} » n’existe pas`, n.line); } else if (n.a.k === 'get') { const o = ev(n.a.o, env); if (o === null) throw new Thrown('NullPointerException', `on écrit .${n.a.n} sur null`); if (o !== env.self) throw new JavaError(`« ${n.a.n} » est privé : passe par son setter`, n.line); o[n.a.n] = v; }
      return v;
    }
    case 'bin': {
      if (n.o === '&&') return truthy(ev(n.a, env)) && truthy(ev(n.b, env));
      if (n.o === '||') return truthy(ev(n.a, env)) || truthy(ev(n.b, env));
      const a = ev(n.a, env); const b = ev(n.b, env);
      if (n.o === '==') return eq(a, b);
      if (n.o === '!=') return !eq(a, b);
      if (n.o === 'instanceof') return a?.$type === b;
      if (n.o === '+' && (typeof a === 'string' || typeof b === 'string')) return str(a) + str(b);
      if (a === null || b === null) throw new Thrown('NullPointerException', `une valeur null dans un calcul « ${n.o} »`);
      if (['<', '>', '<=', '>='].includes(n.o)) { const c = cmp(a, b); return { '<': c < 0, '>': c > 0, '<=': c <= 0, '>=': c >= 0 }[n.o]; }
      return { '+': a + b, '-': a - b, '*': a * b, '/': a / b, '%': a % b }[n.o];
    }
    case 'new': return env.host.make(n.type, n.args.map((x) => ev(x, env)), n.line);
    case 'call': {
      const A = () => n.args.map((x) => ev(x, env));
      if (!n.o) { const f = env.methods?.find((y) => y.name === n.n && y.params.length === n.args.length); if (!f) throw new JavaError(`la méthode ${n.n}(…) n’existe pas dans cette classe`, n.line); return invoke(f, A(), env); }
      const o = ev(n.o, env);
      if (o === null || o === undefined) throw new Thrown('NullPointerException', n.o.k === 'name' ? `« ${n.o.n} » vaut null quand on appelle .${n.n}()` : `on appelle .${n.n}() sur null`);
      if (o === env.self) return invoke(env.methods.find((y) => y.name === n.n), A(), env);
      return env.host.call(o, n.n, A(), n.line);
    }
    default: throw new JavaError('expression inconnue', n.line);
  }
}
export function invoke(f, values, env) {
  const vars = {};
  f.params.forEach((q, i) => { vars[q.name] = values[i]; });
  const r = exec(f.body, { ...env, vars });
  return r instanceof Return ? r.v : undefined;
}
// The type of an expression written "a.b(…)": the last call of a method body, for messages.
export const note = (x, ...names) => x.notes.find((y) => names.includes(y.name));
export const lit = (e) => (e?.k === 'lit' ? e.v : e?.k === 'arr' ? lit(e.L[0]) : e?.k === 'bin' && e.o === '+' ? `${lit(e.a)}${lit(e.b)}` : undefined);
