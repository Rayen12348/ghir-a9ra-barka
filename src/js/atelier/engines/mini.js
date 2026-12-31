// A small language to write Map and Reduce: Python-like code, or the French pseudo-code
// of the exam (fonction … si … alors … fin si). Everything it can do is below; nothing
// here touches the page.
class Erreur extends Error { constructor(msg, line) { super(msg); this.line = line; } }
export { Erreur };

// ── French pseudo-code → the same indented form ─────────────────────────
const FR = /^\s*(fonction|procédure|procedure|si |pour |tant ?que |fin\b|sinon)|←|<-|\b[ée]mettre\s*\(/im;
function translate(src) {
  let depth = 0;
  return src.split('\n').map((raw) => {
    const str = [];
    let l = raw.replace(/"[^"]*"|(?<!\p{L})'[^']*'/gu, (s) => { str.push(s); return `\u0001${str.length - 1}\u0001`; }).replace(/\/\/.*$|#.*$/, '').replace(/(\p{L})[’'](?=\p{L})/gu, '$1 ').trim();
    const back = (s) => s.replace(/\u0001(\d+)\u0001/g, (_, i) => str[+i]);
    if (!l) return '';
    const out = (s, d = depth) => '  '.repeat(Math.max(0, d)) + back(s);
    let m;
    if (/^(fin\b.*|finsi|finpour|fintantque)$/i.test(l)) { depth -= 1; return ''; }
    if (/^(début|debut)$/i.test(l)) return '';
    l = l.replace(/←|<-/g, '=').replace(/≠|<>/g, '!=').replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/(^|\s)n est pas(?: égale? à)?(?=\s)/g, '$1!=').replace(/(^|\s)est(?: égale? à)?(?=\s)/g, '$1==').replace(/×/g, '*').replace(/÷/g, '/').replace(/;$/, '');
    if ((m = l.match(/^(?:fonction|procédure|procedure)\s+([\p{L}\w]+)\s*\((.*)\)\s*:?$/iu))) { const r = out(`def ${m[1]}(${m[2].replace(/\s*:\s*[\p{L}\w<> ]+/gu, '')}):`); depth += 1; return r; }
    if ((m = l.match(/^sinon\s+si\s+(.*?)\s*(?:alors)?\s*:?$/i))) return out(`elif ${m[1]}:`, depth - 1);
    if (/^sinon\s*:?$/i.test(l)) return out('else:', depth - 1);
    if ((m = l.match(/^si\s+(.*?)\s*(?:alors)?\s*:?$/i))) { const r = out(`if ${m[1]}:`); depth += 1; return r; }
    if ((m = l.match(/^pour\s+(?:chaque\s+|tout\s+)?([\p{L}\w]+)\s+(?:dans|de la liste|in)\s+(.*?)\s*(?:faire)?\s*:?$/iu))) { const r = out(`for ${m[1]} in ${m[2]}:`); depth += 1; return r; }
    if ((m = l.match(/^pour\s+([\p{L}\w]+)\s+(?:de|allant de|=)\s+(.*?)\s+(?:à|a|jusqu à)\s+(.*?)\s*(?:faire)?\s*:?$/iu))) { const r = out(`for ${m[1]} in range(${m[2]}, (${m[3]}) + 1):`); depth += 1; return r; }
    if ((m = l.match(/^tant\s*que\s+(.*?)\s*(?:faire)?\s*:?$/i))) { const r = out(`while ${m[1]}:`); depth += 1; return r; }
    if ((m = l.match(/^(?:retourner|renvoyer)\s*(.*)$/i))) return out(`return ${m[1]}`);
    return out(l);
  }).join('\n');
}

// ── Reading the code ─────────────────────────────────────────────────────
const TOK = /\s+|(?<c>#.*)|(?<n>\d+\.?\d*)|(?<s>f?"(?:[^"\\]|\\.)*"|f?'(?:[^'\\]|\\.)*')|(?<w>[\p{L}_][\p{L}\w]*)|(?<o>\*\*|\/\/|[-+*/%<>=!]=|[-+*/%<>=()[\]{},:.])/uy;
const WORDS = { et: 'and', ou: 'or', non: 'not', vrai: 'True', faux: 'False', dans: 'in' };
function lex(text, line, fr) {
  const out = [];
  TOK.lastIndex = 0;
  while (TOK.lastIndex < text.length) {
    const at = TOK.lastIndex;
    const m = TOK.exec(text);
    if (!m) throw new Erreur(`Je ne comprends pas « ${text.slice(at, at + 12).trim()} ».`, line);
    const g = m.groups;
    if (g.c) break;
    if (g.n) out.push({ t: 'n', v: Number(g.n) });
    else if (g.s) out.push({ t: 's', f: g.s[0] === 'f', v: g.s.replace(/^f/, '').slice(1, -1).replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\(.)/g, '$1') });
    else if (g.w) out.push({ t: 'w', v: (fr && WORDS[g.w.toLowerCase()]) || g.w });
    else if (g.o) out.push({ t: 'o', v: g.o });
  }
  return out;
}
const PREC = { or: 1, and: 2, in: 4, 'not in': 4, is: 4, 'is not': 4, '==': 4, '!=': 4, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '//': 6, '%': 6, '**': 8 };
function parser(toks, line) {
  let i = 0;
  const is = (v) => toks[i] && toks[i].t !== 's' && toks[i].v === v;
  const want = (v) => { if (!is(v)) throw new Erreur(toks[i] ? `Il manque « ${v} » avant « ${toks[i].v} ».` : `Il manque « ${v} » à la fin de la ligne.`, line); i += 1; };
  const list = (end) => { const L = []; while (!is(end)) { L.push(expr(0)); if (!is(end)) want(','); } i += 1; return L; };
  function atom() {
    const k = toks[i];
    if (!k) throw new Erreur('La ligne s’arrête trop tôt.', line);
    i += 1;
    if (k.t === 'n') return { k: 'v', v: k.v };
    if (k.t === 's') return k.f ? { k: 'f', p: k.v.split(/\{([^}]*)\}/).map((x, n) => (n % 2 ? parser(lex(x, line), line).all() : x)) } : { k: 'v', v: k.v };
    if (k.t === 'w') {
      if (k.v === 'True') return { k: 'v', v: true };
      if (k.v === 'False') return { k: 'v', v: false };
      if (k.v === 'None') return { k: 'v', v: null };
      if (k.v === 'not') return { k: 'not', a: expr(3) };
      if (k.v === 'lambda') { const p = []; while (!is(':')) { p.push(toks[i++].v); if (is(',')) i += 1; } i += 1; return { k: 'lambda', p, b: expr(0) }; }
      return { k: 'n', v: k.v };
    }
    if (k.v === '-') return { k: 'neg', a: expr(7) };
    if (k.v === '(') {
      if (is(')')) { i += 1; return { k: 't', l: [] }; }
      const e = expr(0);
      if (is('for')) { const c = comp(e); want(')'); return c; }
      if (!is(',')) { want(')'); return e; }
      const L = [e];
      while (is(',')) { i += 1; if (is(')')) break; L.push(expr(0)); }
      want(')');
      return { k: 't', l: L };
    }
    if (k.v === '[') { if (is(']')) { i += 1; return { k: 'l', l: [] }; } const e = expr(0); if (is('for')) { const c = comp(e); want(']'); return c; } const L = [e]; while (is(',')) { i += 1; if (is(']')) break; L.push(expr(0)); } want(']'); return { k: 'l', l: L }; }
    if (k.v === '{') { const P = []; while (!is('}')) { const a = expr(0); want(':'); P.push([a, expr(0)]); if (!is('}')) want(','); } i += 1; return { k: 'd', l: P }; }
    throw new Erreur(`« ${k.v} » n’est pas à sa place.`, line);
  }
  function comp(e) { i += 1; const v = names(); want('in'); const src = expr(1); let c = null; if (is('if')) { i += 1; c = expr(1); } return { k: 'comp', e, v, src, c }; }
  function names() { const L = []; const par = is('('); if (par) i += 1; do { if (is(',')) i += 1; if (toks[i]?.t !== 'w') throw new Erreur('Il manque un nom de variable.', line); L.push(toks[i++].v); } while (is(',')); if (par) want(')'); return L; }
  function post() {
    let e = atom();
    for (;;) {
      if (is('(')) { i += 1; const a = []; while (!is(')')) { if (toks[i]?.t === 'w' && toks[i + 1]?.v === '=') { i += 2; expr(0); } else { const x = expr(0); a.push(is('for') ? comp(x) : x); } if (!is(')')) want(','); } i += 1; e = { k: 'call', f: e, a }; } else if (is('[')) {
        i += 1;
        const a = is(':') ? null : expr(0);
        if (is(':')) { i += 1; const b = is(']') ? null : expr(0); want(']'); e = { k: 'slice', o: e, a, b }; } else { want(']'); e = { k: 'idx', o: e, i: a }; }
      } else if (is('.')) { i += 1; if (toks[i]?.t !== 'w') throw new Erreur('Il manque un nom après le point.', line); e = { k: 'attr', o: e, n: toks[i++].v }; } else return e;
    }
  }
  function expr(min) {
    let a = post();
    for (;;) {
      const k = toks[i];
      if (!k || k.t === 'n' || k.t === 's') return a;
      let op = k.v;
      if (op === 'not' && toks[i + 1]?.v === 'in') op = 'not in';
      if (op === 'is' && toks[i + 1]?.v === 'not') op = 'is not';
      if (op === 'if' && min === 0) { i += 1; const c = expr(1); want('else'); a = { k: 'tern', c, a, b: expr(0) }; continue; }
      const p = PREC[op];
      if (!p || p < min || (p === min && min)) return a;
      i += op.includes(' ') ? 2 : 1;
      const b = expr(op === '**' ? p - 1 : p);
      if (op === '=') throw new Erreur('Pour comparer, écris « == ».', line);
      a = { k: 'op', op, a, b };
    }
  }
  return {
    expr, names, is, want, end: () => i >= toks.length, next: () => toks[i++], peek: () => toks[i],
    tuple() { const e = expr(0); if (!is(',')) return e; const L = [e]; while (is(',')) { i += 1; if (i >= toks.length || is('=')) break; L.push(expr(0)); } return { k: 't', l: L }; },
    all() { const e = this.tuple(); if (i < toks.length) throw new Erreur(toks[i].v === '=' ? 'Pour comparer, écris « == ».' : `« ${toks[i].v} » n’est pas à sa place.`, line); return e; },
  };
}
function parse(src) {
  const fr = FR.test(src) && !/^\s*def\s/m.test(src);
  const text = fr ? translate(src) : src;
  const L = [];
  // A bracket left open continues on the next line.
  let hold = null;
  text.split('\n').forEach((raw, n) => {
    const s = raw.replace(/\t/g, '    ');
    if (!hold && (!s.trim() || s.trim().startsWith('#'))) return;
    const toks = lex(s.trim(), n + 1, fr);
    if (hold) hold.toks.push(...toks); else hold = { d: s.search(/\S/), toks, n: n + 1 };
    const open = hold.toks.reduce((a, k) => a + (k.t === 'o' ? ('([{'.includes(k.v) ? 1 : ')]}'.includes(k.v) ? -1 : 0) : 0), 0);
    if (open <= 0) { if (hold.toks.length) L.push(hold); hold = null; }
  });
  if (hold) throw new Erreur('Une parenthèse n’est pas refermée.', hold.n);
  let i = 0;
  function block(d) {
    const out = [];
    while (i < L.length && L[i].d === d) out.push(stmt());
    if (i < L.length && L[i].d > d) throw new Erreur('Cette ligne est trop décalée vers la droite.', L[i].n);
    return out;
  }
  function body(l) {
    if (i >= L.length || L[i].d <= l.d) throw new Erreur(fr ? 'Il manque des instructions sous cette ligne.' : 'Il faut des lignes décalées vers la droite sous celle-ci.', l.n);
    return block(L[i].d);
  }
  function stmt() {
    const l = L[i++];
    const p = parser(l.toks, l.n);
    const k = l.toks[0];
    const n = l.n;
    const head = () => { p.next(); const c = p.expr(0); if (p.is('=')) throw new Erreur('Pour comparer, écris « == ».', n); p.want(':'); return c; };
    const rest = () => { if (p.end()) return body(l); L.splice(i, 0, { d: l.d + 1, toks: l.toks.slice(l.toks.lastIndexOf(p.peek())), n }); return block(l.d + 1); };
    if (k.t === 'w') {
      if (k.v === 'def') { p.next(); const name = p.next()?.v; p.want('('); const a = []; while (!p.is(')')) { a.push(p.next().v); if (p.is(':')) { p.next(); p.expr(0); } if (!p.is(')')) p.want(','); } p.want(')'); p.want(':'); return { k: 'def', name, a, b: rest(), n }; }
      if (k.v === 'if') {
        const s = { k: 'if', c: head(), b: rest(), e: null, n };
        if (i < L.length && L[i].d === l.d && ['elif', 'else'].includes(L[i].toks[0].v)) { if (L[i].toks[0].v === 'elif') { L[i].toks[0] = { t: 'w', v: 'if' }; s.e = [stmt()]; } else { const q = L[i++]; const o = parser(q.toks, q.n); o.next(); o.want(':'); s.e = body(q); } }
        return s;
      }
      if (k.v === 'for') { p.next(); const v = p.names(); p.want('in'); const src2 = p.expr(0); p.want(':'); return { k: 'for', v, src: src2, b: rest(), n }; }
      if (k.v === 'while') return { k: 'while', c: head(), b: rest(), n };
      if (k.v === 'return') { p.next(); return { k: 'ret', e: p.end() ? null : p.all(), n }; }
      if (k.v === 'pass') return { k: 'pass', n };
      if (k.v === 'break' || k.v === 'continue') return { k: k.v, n };
      if (k.v === 'import' || k.v === 'from') throw new Erreur('Pas besoin d’import ici : tout est déjà fourni.', n);
      if (k.v === 'print') return { k: 'e', e: p.all(), n };
    }
    const t = p.tuple();
    if (p.end()) return { k: 'e', e: t, n };
    const o = p.next();
    if (o.v === '=') return { k: '=', t, e: p.all(), n };
    if (['+=', '-=', '*=', '/='].includes(o.v)) return { k: '=', t, e: { k: 'op', op: o.v[0], a: t, b: p.all() }, n };
    throw new Erreur(`« ${o.v} » n’est pas à sa place.`, n);
  }
  const prog = block(L[0]?.d ?? 0);
  if (i < L.length) throw new Erreur('Cette ligne n’est pas bien alignée.', L[i].n);
  return prog;
}

// ── Running it ───────────────────────────────────────────────────────────
// Tuples are frozen arrays, so (a, 1) and [a, 1] print differently.
export const tuple = (...l) => { const a = [...l]; a.tuple = true; return a; };
export const show = (v) => (v === null || v === undefined ? 'None' : v === true ? 'True' : v === false ? 'False' : typeof v === 'number' ? String(Math.round(v * 1e6) / 1e6) : typeof v === 'string' ? v : Array.isArray(v) ? (v.tuple ? `(${v.map(show).join(', ')})` : `[${v.map(show).join(', ')}]`) : v instanceof Map ? `{${[...v].map(([a, b]) => `${show(a)}: ${show(b)}`).join(', ')}}` : 'fonction');
export const same = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a)) : Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => same(x, b[i])) : a === b);
const BREAK = {};
const NEXT = {};
const num = (x) => { const t = String(x).trim(); if (t === '' || Number.isNaN(Number(t))) throw new Error(`« ${show(x)} » n’est pas un nombre.`); return Number(t); };
const seq = (x) => { if (x instanceof Map) return [...x.keys()]; if (typeof x === 'string') return [...x]; if (!Array.isArray(x)) throw new Error(`« ${show(x)} » n’est pas une liste.`); return x; };
const cmp = (a, b) => { if (Array.isArray(a) && Array.isArray(b)) { for (let i = 0; i < Math.min(a.length, b.length); i += 1) { const c = cmp(a[i], b[i]); if (c) return c; } return a.length - b.length; } if (typeof a !== typeof b) throw new Error(`Impossible de comparer « ${show(a)} » et « ${show(b)} » : l’un est un texte, l’autre un nombre.`); return a < b ? -1 : a > b ? 1 : 0; };
const split = (s, sep) => (sep === undefined || sep === null ? String(s).trim().split(/\s+/).filter(Boolean) : String(s).split(sep));
const truth = (v) => (Array.isArray(v) ? v.length > 0 : v instanceof Map ? v.size > 0 : Boolean(v));

export function program(src, { emit, print = () => {}, names = {} } = {}) {
  const code = parse(src);
  let steps = 0;
  const F = {
    emit, print: (...a) => print(a.map(show).join(' ')), len: (x) => (x instanceof Map ? x.size : typeof x === 'string' ? x.length : seq(x).length), sum: (l) => seq(l).reduce((a, x) => { if (typeof x !== 'number') throw new Error(`sum : « ${show(x)} » n’est pas un nombre.${typeof x === 'string' ? ' Convertis-le avec float().' : ''}`); return a + x; }, 0),
    min: (...a) => (a.length > 1 ? a : seq(a[0])).reduce((x, y) => (cmp(y, x) < 0 ? y : x)), max: (...a) => (a.length > 1 ? a : seq(a[0])).reduce((x, y) => (cmp(y, x) > 0 ? y : x)),
    int: (x) => Math.trunc(num(x)), float: num, str: show, abs: Math.abs, round: (x, d = 0) => Math.round(x * 10 ** d) / 10 ** d, range: (a, b, c = 1) => { const [x, y] = b === undefined ? [0, a] : [a, b]; const l = []; for (let i = x; c > 0 ? i < y : i > y; i += c) { l.push(i); if (l.length > 1e5) throw new Error('Liste trop longue.'); } return l; },
    list: (x = []) => [...seq(x)], sorted: (l) => [...seq(l)].sort(cmp), enumerate: (l) => seq(l).map((x, i) => tuple(i, x)), zip: (a, b) => seq(a).slice(0, b.length).map((x, i) => tuple(x, b[i])), set: (l = []) => seq(l).filter((x, i, L) => L.findIndex((y) => same(x, y)) === i), dict: () => new Map(), tuple: (l) => tuple(...seq(l)), split,
  };
  Object.assign(F, { emettre: emit, 'émettre': emit, Emettre: emit, 'Émettre': emit, EMIT: emit, Emit: emit, yield: emit, 'découper': split, decouper: split, nombre: num, reel: num, 'réel': num, entier: F.int, somme: F.sum, taille: F.len, longueur: F.len, maximum: F.max, minimum: F.min, arrondir: F.round, afficher: F.print, texte: show });
  const G = new Map(Object.entries({ ...F, ...names }));
  const METHODS = {
    split: (s, a) => split(s, a), strip: (s) => s.trim(), lower: (s) => s.toLowerCase(), upper: (s) => s.toUpperCase(), replace: (s, a, b) => s.split(a).join(b), startswith: (s, a) => s.startsWith(a), endswith: (s, a) => s.endsWith(a), join: (s, l) => seq(l).map(show).join(s), isdigit: (s) => /^\d+$/.test(s), count: (s, a) => (typeof s === 'string' ? s.split(a).length - 1 : s.filter((x) => same(x, a)).length), index: (s, a) => (typeof s === 'string' ? s.indexOf(a) : s.findIndex((x) => same(x, a))), find: (s, a) => s.indexOf(a),
    append: (l, x) => { l.push(x); return null; }, sort: (l) => { l.sort(cmp); return null; }, items: (d) => [...d].map(([a, b]) => tuple(a, b)), keys: (d) => [...d.keys()], values: (d) => [...d.values()], get: (d, k, e = null) => (d.has(k) ? d.get(k) : e),
  };
  const ev = (e, S) => {
    if ((steps += 1) > 3e6) throw new Error('Le programme tourne sans fin.');
    switch (e.k) {
      case 'v': return e.v;
      case 'n': { const v = S.has(e.v) ? S.get(e.v) : G.get(e.v); if (v === undefined && !S.has(e.v) && !G.has(e.v)) throw new Error(`« ${e.v} » n’existe pas. Vérifie son nom.`); return v; }
      case 'f': return e.p.map((x) => (typeof x === 'string' ? x : show(ev(x, S)))).join('');
      case 't': return tuple(...e.l.map((x) => ev(x, S)));
      case 'l': return e.l.map((x) => ev(x, S));
      case 'd': return new Map(e.l.map(([a, b]) => [ev(a, S), ev(b, S)]));
      case 'not': return !truth(ev(e.a, S));
      case 'neg': return -ev(e.a, S);
      case 'tern': return truth(ev(e.c, S)) ? ev(e.a, S) : ev(e.b, S);
      case 'lambda': return (...a) => { const T = new Map(S); e.p.forEach((n, i) => T.set(n, a[i])); return ev(e.b, T); };
      case 'comp': { const T = new Map(S); const out = []; for (const x of seq(ev(e.src, S))) { bind(e.v, x, T); if (!e.c || truth(ev(e.c, T))) out.push(ev(e.e, T)); } return out; }
      case 'slice': { const o = ev(e.o, S); return o.slice(e.a ? ev(e.a, S) : 0, e.b ? ev(e.b, S) : undefined); }
      case 'idx': { const o = ev(e.o, S); let i = ev(e.i, S); if (o instanceof Map) { if (!o.has(i)) throw new Error(`La clé « ${show(i)} » n’existe pas.`); return o.get(i); } if (typeof o !== 'string' && !Array.isArray(o)) throw new Error(`« ${show(o)} » n’est pas une liste : on ne peut pas écrire [${show(i)}].`); if (i < 0) i += o.length; if (!(i in Object(o))) throw new Error(`Il n’y a pas d’élément n° ${show(i)} : la liste en a ${o.length}, et on compte à partir de 0.`); return o[i]; }
      case 'attr': throw new Error(`« .${e.n} » doit être suivi de parenthèses.`);
      case 'call': {
        const a = () => e.a.map((x) => ev(x, S));
        if (e.f.k === 'attr') { const o = ev(e.f.o, S); const f = METHODS[e.f.n]; if (!f) throw new Error(`La méthode « .${e.f.n} » n’existe pas ici.`); if (o == null) throw new Error(`« .${e.f.n} » est appelé sur une valeur vide.`); return f(o, ...a()); }
        const f = ev(e.f, S);
        if (typeof f !== 'function') throw new Error(`« ${e.f.v ?? show(f)} » n’est pas une fonction.`);
        return f(...a()) ?? null;
      }
      case 'op': {
        if (e.op === 'and') { const x = ev(e.a, S); return truth(x) ? ev(e.b, S) : x; }
        if (e.op === 'or') { const x = ev(e.a, S); return truth(x) ? x : ev(e.b, S); }
        const x = ev(e.a, S);
        const y = ev(e.b, S);
        switch (e.op) {
          case '==': case 'is': return same(x, y);
          case '!=': case 'is not': return !same(x, y);
          case '<': return cmp(x, y) < 0; case '>': return cmp(x, y) > 0; case '<=': return cmp(x, y) <= 0; case '>=': return cmp(x, y) >= 0;
          case 'in': return typeof y === 'string' ? y.includes(x) : y instanceof Map ? y.has(x) : seq(y).some((z) => same(z, x));
          case 'not in': return typeof y === 'string' ? !y.includes(x) : y instanceof Map ? !y.has(x) : !seq(y).some((z) => same(z, x));
          case '+': if (Array.isArray(x) && Array.isArray(y)) return x.tuple ? tuple(...x, ...y) : [...x, ...y]; if (typeof x !== typeof y) throw new Error(`On ne peut pas additionner « ${show(x)} » et « ${show(y)} ». Convertis le texte avec float().`); return x + y;
          case '%': return ((x % y) + y) % y;
          default: if (typeof x !== 'number' || typeof y !== 'number') throw new Error(`« ${e.op} » demande deux nombres. Convertis le texte avec float().`); if ((e.op === '/' || e.op === '//') && y === 0) throw new Error('Division par zéro.'); return e.op === '-' ? x - y : e.op === '*' ? x * y : e.op === '/' ? x / y : e.op === '//' ? Math.floor(x / y) : x ** y;
        }
      }
      default: throw new Error('Expression inconnue.');
    }
  };
  const bind = (names2, v, S) => { if (names2.length === 1) { S.set(names2[0], v); return; } const l = seq(v); if (l.length !== names2.length) throw new Error(`${names2.length} variables pour ${l.length} valeur(s).`); names2.forEach((n, i) => S.set(n, l[i])); };
  const assign = (t, v, S) => {
    if (t.k === 'n') S.set(t.v, v);
    else if (t.k === 't') { const l = seq(v); if (l.length !== t.l.length) throw new Error(`${t.l.length} variables pour ${l.length} valeur(s).`); t.l.forEach((x, i) => assign(x, l[i], S)); } else if (t.k === 'idx') { const o = ev(t.o, S); const i = ev(t.i, S); if (o instanceof Map) o.set(i, v); else o[i < 0 ? i + o.length : i] = v; } else throw new Error('On ne peut pas donner de valeur à ça.');
  };
  const run = (b, S) => {
    for (const s of b) {
      try {
        if (s.k === 'e') ev(s.e, S);
        else if (s.k === '=') assign(s.t, ev(s.e, S), S);
        else if (s.k === 'if') { const r = run(truth(ev(s.c, S)) ? s.b : s.e || [], S); if (r) return r; } else if (s.k === 'for') { for (const x of [...seq(ev(s.src, S))]) { bind(s.v, x, S); const r = run(s.b, S); if (r === BREAK) break; if (r && r !== NEXT) return r; } } else if (s.k === 'while') { while (truth(ev(s.c, S))) { const r = run(s.b, S); if (r === BREAK) break; if (r && r !== NEXT) return r; } } else if (s.k === 'ret') return { v: s.e ? ev(s.e, S) : null };
        else if (s.k === 'break') return BREAK;
        else if (s.k === 'continue') return NEXT;
        else if (s.k === 'def') { const f = (...a) => { if (a.length !== s.a.length) throw new Error(`${s.name} attend ${s.a.length} paramètre(s), il en reçoit ${a.length}.`); const T = new Map(); s.a.forEach((n, i) => T.set(n, a[i])); return run(s.b, T)?.v ?? null; }; f.arity = s.a.length; (S === top ? G : S).set(s.name, f); }
      } catch (e) { if (e instanceof Erreur) throw e; if (e instanceof RangeError) throw new Erreur('La fonction s’appelle elle-même sans fin.', s.n); throw new Erreur(e.message, s.n); }
    }
    return null;
  };
  const top = new Map();
  run(code, top);
  const pick = (...n) => { for (const [k, v] of [...G, ...top]) if (typeof v === 'function' && v.arity !== undefined && n.includes(k.toLowerCase())) return v; return null; };
  return { mapper: pick('mapper', 'map'), reducer: pick('reducer', 'reduce'), combiner: pick('combiner', 'combine'), get: (n) => top.get(n) ?? G.get(n) };
}

// ── A MapReduce job ──────────────────────────────────────────────────────
export const hashOf = (k) => { let h = 7; for (const c of show(k)) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
const group = (pairs) => { const G = []; for (const [k, v] of pairs) { const g = G.find((x) => same(x[0], k)); if (g) g[1].push(v); else G.push([k, [v]]); } return G.sort((a, b) => { try { return cmp(a[0], b[0]); } catch { return 0; } }); };
// splits: [[line, …], …] → every stage, to be checked or shown
export function job(src, splits, { reducers = 1, combiner = true } = {}) {
  let out = null;
  const emit = (...a) => { if (a.length !== 2) throw new Error(`emit demande une clé et une valeur : emit(clé, valeur). Ici il y en a ${a.length}.`); if (Array.isArray(a[0]) && !a[0].tuple) throw new Error('Une clé ne peut pas être une liste.'); if (!out) throw new Error('emit s’utilise dans une fonction.'); out.push(a); return null; };
  const p = program(src, { emit });
  if (!p.mapper) throw new Erreur('Je ne trouve pas de fonction mapper.', 1);
  if (!p.reducer) throw new Erreur('Je ne trouve pas de fonction reducer.', 1);
  const call = (f, a) => { const o = (out = []); f(...a); out = null; return o; };
  let n = 0;
  const maps = splits.map((lines) => lines.map((l) => { n += 1; return { in: l, out: call(p.mapper, p.mapper.arity >= 2 ? [n, l] : [l]) }; }));
  const mapped = maps.map((m) => m.flatMap((x) => x.out));
  const combined = p.combiner && combiner ? mapped.map((m) => group(m).flatMap(([k, v]) => call(p.combiner, [k, v]))) : null;
  const sent = combined || mapped;
  const parts = Array.from({ length: reducers }, () => []);
  for (const m of sent) for (const kv of m) parts[hashOf(kv[0]) % reducers].push(kv);
  const grouped = parts.map(group);
  const reduced = grouped.map((g) => g.flatMap(([k, v]) => call(p.reducer, [k, v])));
  return { maps, mapped, combined, sent, parts, grouped, reduced, result: reduced.flat(), pairs: { mapped: mapped.flat().length, sent: sent.flat().length } };
}
