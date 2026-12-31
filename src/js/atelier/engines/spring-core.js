// A small Spring Boot: routes, injection, JSON, Spring Data JPA, with the answers the real one gives.
// app({ files: { 'X.java': source }, data: { Entity: [rows] } }) → { errors, routes, request(method, url, body), tables() }
import { parse, invoke, note, lit, str, JavaError, Thrown } from './java-mini.js';

const low = (x) => x[0].toLowerCase() + x.slice(1);
const cap = (x) => x[0].toUpperCase() + x.slice(1);
const NUM = /^(int|Integer|long|Long|short|double|Double|float|Float|BigDecimal)$/;
const INT = /^(int|Integer|long|Long|short)$/;
const PRIM = { int: 0, long: 0, short: 0, double: 0, float: 0, boolean: false };
const isDate = (t) => /^(Date|LocalDate)$/.test(t);
const date = (s) => ({ $date: s });
export const near = (w, L) => {
  const d = (a, b) => { const M = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j += 1) M[0][j] = j; for (let i = 1; i <= a.length; i += 1) for (let j = 1; j <= b.length; j += 1) M[i][j] = Math.min(M[i - 1][j] + 1, M[i][j - 1] + 1, M[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return M[a.length][b.length]; };
  return L.map((x) => [d(w.toLowerCase(), x.toLowerCase()), x]).filter(([n]) => n <= Math.max(2, w.length / 3)).sort((a, b) => a[0] - b[0])[0]?.[1];
};

// ── Derived queries: findByTitulaireAndSoldeGreaterThanEqual ─────────────
// [keyword, number of parameters, SQL, test]
const s = (v) => String(v ?? '');
const val = (v) => v?.$date ?? v;
export const KEYWORDS = [
  ['IsNotNull', 0, 'is not null', (a) => a != null], ['NotNull', 0, 'is not null', (a) => a != null], ['IsNull', 0, 'is null', (a) => a == null], ['Null', 0, 'is null', (a) => a == null],
  ['IsGreaterThanEqual', 1, '>= ?', (a, b) => a != null && a >= b], ['GreaterThanEqual', 1, '>= ?', (a, b) => a != null && a >= b], ['IsLessThanEqual', 1, '<= ?', (a, b) => a != null && a <= b], ['LessThanEqual', 1, '<= ?', (a, b) => a != null && a <= b],
  ['IsGreaterThan', 1, '> ?', (a, b) => a != null && a > b], ['GreaterThan', 1, '> ?', (a, b) => a != null && a > b], ['IsLessThan', 1, '< ?', (a, b) => a != null && a < b], ['LessThan', 1, '< ?', (a, b) => a != null && a < b],
  ['IsBetween', 2, 'between ? and ?', (a, b, c) => a != null && a >= b && a <= c], ['Between', 2, 'between ? and ?', (a, b, c) => a != null && a >= b && a <= c],
  ['IsBefore', 1, '< ?', (a, b) => a != null && a < b], ['Before', 1, '< ?', (a, b) => a != null && a < b], ['IsAfter', 1, '> ?', (a, b) => a != null && a > b], ['After', 1, '> ?', (a, b) => a != null && a > b],
  ['IsNotLike', 1, 'not like ?', (a, b) => !like(a, b)], ['NotLike', 1, 'not like ?', (a, b) => !like(a, b)], ['IsLike', 1, 'like ?', like], ['Like', 1, 'like ?', like],
  ['IsStartingWith', 1, "like '?%'", (a, b) => s(a).startsWith(b)], ['StartingWith', 1, "like '?%'", (a, b) => s(a).startsWith(b)], ['StartsWith', 1, "like '?%'", (a, b) => s(a).startsWith(b)],
  ['IsEndingWith', 1, "like '%?'", (a, b) => s(a).endsWith(b)], ['EndingWith', 1, "like '%?'", (a, b) => s(a).endsWith(b)], ['EndsWith', 1, "like '%?'", (a, b) => s(a).endsWith(b)],
  ['IsNotContaining', 1, "not like '%?%'", (a, b) => !s(a).includes(b)], ['NotContaining', 1, "not like '%?%'", (a, b) => !s(a).includes(b)], ['NotContains', 1, "not like '%?%'", (a, b) => !s(a).includes(b)],
  ['IsContaining', 1, "like '%?%'", (a, b) => a != null && s(a).includes(b)], ['Containing', 1, "like '%?%'", (a, b) => a != null && s(a).includes(b)], ['Contains', 1, "like '%?%'", (a, b) => a != null && s(a).includes(b)],
  ['IsNotIn', 1, 'not in ?', (a, b) => !b.map(val).includes(a)], ['NotIn', 1, 'not in ?', (a, b) => !b.map(val).includes(a)], ['IsIn', 1, 'in ?', (a, b) => b.map(val).includes(a)], ['In', 1, 'in ?', (a, b) => b.map(val).includes(a)],
  ['IsTrue', 0, '= true', (a) => a === true], ['True', 0, '= true', (a) => a === true], ['IsFalse', 0, '= false', (a) => a === false], ['False', 0, '= false', (a) => a === false],
  ['IsNot', 1, '<> ?', (a, b) => a !== b], ['Not', 1, '<> ?', (a, b) => a !== b], ['Equals', 1, '= ?', (a, b) => a === b], ['Is', 1, '= ?', (a, b) => a === b], ['', 1, '= ?', (a, b) => a === b],
];
function like(a, b) { return a != null && new RegExp(`^${s(b).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.')}$`).test(a); }
const COL = (x) => x.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();

// entity: { name, id, fields: { name: type } } → { action, conds: [[{ f, k, n, sql, test, ic }]], order, n, sql } ; throws Thrown when Spring would
export function derive(name, entity) {
  const bad = (m) => { throw new Thrown('PropertyReferenceException', m); };
  const m = name.match(/^(find|read|get|query|search|stream|count|exists|delete|remove)(Distinct)?(First|Top)?(\d*)([A-Z]\w*?)??(?:By(.*))?$/);
  if (!m) bad(`« ${name} » ne commence ni par findBy, ni par countBy, ni par deleteBy`);
  const action = { count: 'count', exists: 'exists', delete: 'delete', remove: 'delete' }[m[1]] || 'find';
  const props = Object.keys(entity.fields);
  const prop = (w, full) => {
    const f = props.find((q) => cap(q) === w);
    if (f) return f;
    if (props.includes(w)) return bad(`dans le nom d’une méthode, l’attribut prend une majuscule : « ${cap(w)} », pas « ${w} ».`);
    const n = near(w, props.map(cap));
    return bad(`No property '${low(w)}' found for type '${entity.name}'. L’entité ${entity.name} n’a pas d’attribut « ${low(w)} »${n ? ` : tu voulais dire « ${low(n)} » ?` : `. Elle a : ${props.join(', ')}.`}${full ? ` Lu dans « ${full} ».` : ''}`);
  };
  if (m[6] === undefined) { if (/OrderBy/.test(name)) bad(`il manque « By » avant OrderBy : ${name.replace('OrderBy', 'ByOrderBy')}. No property '${low(name.replace(/.*OrderBy/, '').replace(/(Asc|Desc)$/, '$1'))}' found`); bad(`il manque « By » dans « ${name} »`); }
  if (/Order$/.test(m[5] || '')) bad(`No property 'desc' found for type… : il manque un « By » avant OrderBy. Écris ${name.replace('OrderBy', 'ByOrderBy')}`);
  let rest = m[6];
  let order = [];
  const o = rest.match(/^(.*?)OrderBy([A-Z].*)$/);
  if (o) { rest = o[1]; const P = o[2].match(/[A-Z].*?(?:Asc|Desc)(?=[A-Z]|$)|[A-Z].*$/g); order = P.map((x) => { const d = x.match(/^(.*?)(Asc|Desc)?$/); return { f: prop(d[1], x), desc: d[2] === 'Desc' }; }); } else if (/OrderBy$/.test(rest)) bad('il manque l’attribut après OrderBy');
  let all = false;
  if (/AllIgnoreCase$/.test(rest)) { rest = rest.replace(/AllIgnoreCase$/, ''); all = true; }
  const splitOn = (t, w) => t.split(new RegExp(`${w}(?=[A-Z])`)).filter((x) => x !== '');
  const part = (t) => {
    let ic = all;
    let w = t;
    if (/(IgnoreCase|IgnoringCase)$/.test(w)) { ic = true; w = w.replace(/(IgnoreCase|IgnoringCase)$/, ''); }
    const direct = props.find((q) => cap(q) === w);
    for (const [k, n, sql, test] of direct ? [KEYWORDS.at(-1)] : KEYWORDS) if (w.endsWith(k) && w.length > k.length) { const f = k ? props.find((q) => cap(q) === w.slice(0, -k.length)) || prop(w.slice(0, -k.length), t) : prop(w, t); return { f, k: k.replace(/^Is(?=.)/, '') || 'Is', n, sql, test, ic }; }
    return bad(`je ne comprends pas « ${t} »`);
  };
  // An attribute whose name contains And or Or is rare: try the whole first.
  const conds = rest ? splitOn(rest, 'Or').map((g) => splitOn(g, 'And').map(part)) : [];
  if (/(And|Or)$/.test(rest)) bad('la condition s’arrête sur And ou Or');
  const limit = m[3] ? +(m[4] || 1) : 0;
  const w = conds.map((g) => g.map((c) => `${c.ic ? `upper(${COL(c.f)})` : COL(c.f)} ${c.sql}`).join(' and ')).join(' or ');
  const head = { find: `select ${m[2] ? 'distinct ' : ''}*`, count: 'select count(*)', exists: 'select count(*) > 0', delete: 'delete' }[action];
  const sql = `${head} from ${COL(entity.name)}${w ? ` where ${w}` : ''}${order.length ? ` order by ${order.map((x) => `${COL(x.f)} ${x.desc ? 'desc' : 'asc'}`).join(', ')}` : ''}${limit ? ` limit ${limit}` : ''}`;
  return { action, conds, order, limit, n: conds.flat().reduce((a, c) => a + c.n, 0), sql };
}
const byOrder = (order) => (a, b) => { for (const { f, desc } of order) { const x = val(a[f]); const y = val(b[f]); if (x == null || y == null) { if (x == y) continue; return (x == null ? -1 : 1) * (desc ? -1 : 1); } if (x !== y) return (x < y ? -1 : 1) * (desc ? -1 : 1); } return 0; };
export function select(q, rows, args) {
  const A = args.map((x) => (Array.isArray(x) ? x : val(x)));
  const used = [];
  let i = 0;
  for (const c of q.conds.flat()) { used.push([c, A.slice(i, i + c.n)]); i += c.n; }
  const of = new Map(used);
  const test = (r, c) => { const up = (v) => (c.ic && typeof v === 'string' ? v.toUpperCase() : v); return c.test(up(val(r[c.f])), ...of.get(c).map(up)); };
  let out = q.conds.length ? rows.filter((r) => q.conds.some((g) => g.every((c) => test(r, c)))) : [...rows];
  if (q.order.length) out = [...out].sort(byOrder(q.order));
  return q.limit ? out.slice(0, q.limit) : out;
}

// ── JPQL and simple SQL, for @Query ──────────────────────────────────────
export function jpql(text, entity, native) {
  const bad = (m) => { throw new Thrown('BadJpqlGrammarException', m); };
  const T = text.match(/'[^']*'|\d+(?:\.\d+)?|[:?][\w]+|[A-Za-z_][\w.]*|<>|!=|<=|>=|[=<>(),*%]/g) || [];
  let p = 0;
  const is = (w) => T[p]?.toUpperCase() === w;
  const eat = (w) => { if (!is(w)) bad(`j’attends ${w}, je trouve « ${T[p] ?? 'la fin'} »`); p += 1; };
  let what = 'row';
  let field = null;
  let del = false;
  if (is('DELETE')) { del = true; p += 1; } else { eat('SELECT'); if (is('DISTINCT')) p += 1; what = T[p++]; if (/^(count|sum|avg|min|max)$/i.test(what)) { eat('('); field = T[p++]; eat(')'); what = what.toUpperCase(); } }
  eat('FROM');
  const from = T[p++];
  if (native ? from.toLowerCase() !== COL(entity.name) : from !== entity.name) bad(native ? `la table « ${from} » n’existe pas : en SQL natif on donne la table, « ${COL(entity.name)} »` : `« ${from} » n’est pas une entité. JPQL manipule des **entités** : ${entity.name}, avec sa majuscule`);
  let alias = null;
  if (is('AS')) p += 1;
  if (T[p] && !['WHERE', 'ORDER'].includes(T[p].toUpperCase())) alias = T[p++];
  if (!native && !del && !alias) bad(`il manque l’alias après ${entity.name} : FROM ${entity.name} ${entity.name[0].toLowerCase()}`);
  if (!native && what === '*') bad('en JPQL on n’écrit pas « * » : on sélectionne l’alias');
  if (!native && !del && /^[A-Za-z_]/.test(what) && !/^(COUNT|SUM|AVG|MIN|MAX)$/.test(what) && what !== alias) { field = what; what = 'FIELD'; }
  const col = (w) => {
    let x = w;
    if (alias && x.startsWith(`${alias}.`)) x = x.slice(alias.length + 1); else if (!native) bad(`écris « ${alias}.${w} » : en JPQL chaque attribut suit l’alias`);
    const f = Object.keys(entity.fields).find((q) => (native ? COL(q) === x.toLowerCase() || q === x : q === x));
    return f || bad(`${entity.name} n’a pas d’attribut « ${x} »`);
  };
  const names = [];
  const operand = () => { const t = T[p++]; if (t === undefined) bad('la requête s’arrête trop tôt'); if (t[0] === ':' || t[0] === '?') { names.push(t.slice(1)); return (r, a) => val(a[t.slice(1)]); } if (t[0] === "'") return () => t.slice(1, -1); if (/^\d/.test(t)) return () => +t; if (/^(true|false)$/i.test(t)) return () => /^t/i.test(t); if (is('(') && /^(lower|upper)$/i.test(t)) { p += 1; const o = operand(); eat(')'); return (r, a) => (/^l/i.test(t) ? s(o(r, a)).toLowerCase() : s(o(r, a)).toUpperCase()); } if (is('(') && /^concat$/i.test(t)) { p += 1; const L = [operand()]; while (is(',')) { p += 1; L.push(operand()); } eat(')'); return (r, a) => L.map((o) => o(r, a)).join(''); } const f = col(t); return (r) => val(r[f]); };
  const cond = () => {
    if (is('NOT')) { p += 1; const c = cond(); return (r, a) => !c(r, a); }
    if (is('(')) { p += 1; const c = or(); eat(')'); return c; }
    const x = operand();
    let not = false;
    if (is('IS')) { p += 1; if (is('NOT')) { not = true; p += 1; } eat('NULL'); return (r, a) => (x(r, a) == null) !== not; }
    if (is('NOT')) { not = true; p += 1; }
    if (is('BETWEEN')) { p += 1; const b = operand(); eat('AND'); const c = operand(); return (r, a) => (x(r, a) >= b(r, a) && x(r, a) <= c(r, a)) !== not; }
    if (is('LIKE')) { p += 1; const pre = is('%') ? (p += 1, '%') : ''; const b = operand(); const post = is('%') ? (p += 1, '%') : ''; return (r, a) => like(x(r, a), pre + b(r, a) + post) !== not; }
    const o = T[p++];
    if (!['=', '<>', '!=', '<', '>', '<=', '>='].includes(o)) bad(`je ne comprends pas « ${o ?? 'la fin'} »`);
    const b = operand();
    return (r, a) => { const u = x(r, a); const v = b(r, a); if (u == null || v == null) return false; return { '=': u === v, '<>': u !== v, '!=': u !== v, '<': u < v, '>': u > v, '<=': u <= v, '>=': u >= v }[o]; };
  };
  const and = () => { const L = [cond()]; while (is('AND')) { p += 1; L.push(cond()); } return (r, a) => L.every((c) => c(r, a)); };
  const or = () => { const L = [and()]; while (is('OR')) { p += 1; L.push(and()); } return (r, a) => L.some((c) => c(r, a)); };
  let where = () => true;
  if (is('WHERE')) { p += 1; where = or(); }
  const order = [];
  if (is('ORDER')) { p += 1; eat('BY'); do { if (is(',')) p += 1; const f = col(T[p++]); let desc = false; if (is('DESC')) { desc = true; p += 1; } else if (is('ASC')) p += 1; order.push({ f, desc }); } while (is(',')); }
  if (p < T.length) bad(`je ne comprends pas « ${T.slice(p).join(' ')} »`);
  return { names, del, one: /^(COUNT|SUM|AVG|MIN|MAX)$/.test(what), run(rows, a) { let L = rows.filter((r) => where(r, a)); if (order.length) L = [...L].sort(byOrder(order)); if (what === 'COUNT') return L.length; if (what === 'FIELD') { const f = col(field); return L.map((r) => r[f]); } if (field) { const V = L.map((r) => val(r[col(field)])); const t = V.reduce((x, y) => x + y, 0); return { SUM: t, AVG: V.length ? t / V.length : null, MIN: Math.min(...V), MAX: Math.max(...V) }[what]; } return L; } };
}

// ── The application ──────────────────────────────────────────────────────
const MAPS = { GetMapping: 'GET', PostMapping: 'POST', PutMapping: 'PUT', DeleteMapping: 'DELETE', PatchMapping: 'PATCH' };
const KNOWN = new Set([...Object.keys(MAPS), 'RequestMapping', 'RestController', 'Controller', 'ResponseBody', 'Autowired', 'PathVariable', 'RequestBody', 'RequestParam', 'Entity', 'Id', 'GeneratedValue', 'Table', 'Column', 'Repository', 'Service', 'Component', 'Transactional', 'Query', 'Param', 'Modifying', 'OneToMany', 'ManyToOne', 'OneToOne', 'ManyToMany', 'JoinColumn', 'JsonIgnore', 'Override', 'SpringBootApplication', 'CrossOrigin', 'ResponseStatus', 'DateTimeFormat', 'RequiredArgsConstructor', 'AllArgsConstructor', 'NoArgsConstructor', 'Data', 'Getter', 'Setter', 'Transient', 'Temporal', 'NotNull', 'Valid', 'SuppressWarnings', 'FunctionalInterface', 'PersistenceContext']);
const HTTP = { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 500: 'Internal Server Error' };
const STATUS = { OK: 200, CREATED: 201, NO_CONTENT: 204, BAD_REQUEST: 400, NOT_FOUND: 404, CONFLICT: 409, INTERNAL_SERVER_ERROR: 500, FORBIDDEN: 403, UNAUTHORIZED: 401 };

export function app({ files, data = {}, auto = false }) {
  const errors = [];
  const err = (file, line, text) => { errors.push({ file, line, text }); };
  const entities = {};
  const repos = {};
  const ctrls = [];
  const all = [];
  for (const [file, src] of Object.entries(files)) {
    let R;
    try { R = parse(src); } catch (e) { if (!(e instanceof JavaError)) throw e; err(file, e.line, e.message); continue; }
    for (const t of R.types) { t.file = file; all.push(t); }
  }
  for (const t of all) {
    const names = [...t.notes, ...t.fields.flatMap((f) => f.notes), ...t.methods.flatMap((f) => [...f.notes, ...f.params.flatMap((q) => q.notes)])];
    for (const n of names) if (!KNOWN.has(n.name)) { const v = near(n.name, [...KNOWN]); err(t.file, n.line, `l’annotation @${n.name} n’existe pas${v ? ` : @${v} ?` : ''}`); }
    if (note(t, 'Entity')) {
      const E = { name: t.name, fields: {}, rel: {}, hide: new Set() };
      for (const f of t.fields) { E.fields[f.name] = f.type.n; if (note(f, 'Id')) { E.id = f.name; E.gen = Boolean(note(f, 'GeneratedValue')); } if (note(f, 'JsonIgnore')) E.hide.add(f.name); if (note(f, 'ManyToOne', 'OneToOne') && !lit(note(f, 'ManyToOne', 'OneToOne').args.mappedBy)) E.rel[f.name] = { one: f.type.n }; const r = note(f, 'OneToMany', 'ManyToMany'); if (r) E.rel[f.name] = { many: f.type.args[0]?.n, by: lit(r.args.mappedBy) }; }
      if (!E.id) err(t.file, t.line, `No identifier specified for entity : il manque @Id dans ${t.name}`);
      entities[t.name] = E;
    }
  }
  const tables = Object.fromEntries(Object.keys(entities).map((n) => [n, []]));
  for (const [n, L] of Object.entries(data)) if (entities[n]) for (const r of L) tables[n].push(Object.assign({ $type: n }, Object.fromEntries(Object.entries(entities[n].fields).map(([k, t]) => [k, r[k] == null ? PRIM[t] ?? null : isDate(t) ? date(r[k]) : r[k]]))));
  for (const [n, E] of Object.entries(entities)) for (const [f, r] of Object.entries(E.rel)) if (r.one) for (const row of tables[n]) row[f] = row[f] == null ? null : tables[r.one].find((x) => x[entities[r.one].id] === row[f]) ?? null;
  const view = (row) => { const E = entities[row.$type]; for (const [f, r] of Object.entries(E.rel)) if (r.many && r.by && !Object.hasOwn(row, `$${f}`)) Object.defineProperty(row, f, { configurable: true, enumerable: true, get: () => tables[r.many].filter((x) => x[r.by]?.[E.id] === row[E.id]), set() {} }); return row; };
  for (const n of Object.keys(tables)) tables[n].forEach(view);

  for (const t of all) if (t.kind === 'interface' && /^(Jpa|Crud|PagingAndSorting|ListCrud)Repository$/.test(t.ext?.n || '')) {
    const E = entities[t.ext.args[0]?.n];
    if (!E) { err(t.file, t.line, `Not a managed type : ${t.ext.args[0]?.n ?? 'il manque l’entité entre < >'} n’est pas une entité`); continue; }
    const want = { int: 'Integer', long: 'Long', double: 'Double' }[E.fields[E.id]] || E.fields[E.id];
    if (!t.ext.args[1]) err(t.file, t.line, 'JpaRepository demande deux types : l’entité, puis le type de son @Id');
    else if (t.ext.args[1].n !== want) err(t.file, t.line, `le deuxième type est celui de l’identifiant : ${want}, pas ${t.ext.args[1].n}`);
    const R = { name: t.name, E, M: {}, line: t.line };
    for (const f of t.methods) {
      try {
        const q = note(f, 'Query');
        const spec = q ? { q: jpql(String(lit(q.args.value) ?? ''), E, lit(q.args.nativeQuery) === true), names: f.params.map((x) => lit(note(x, 'Param')?.args.value) ?? x.name) } : derive(f.name, E);
        if (q) { for (const n of spec.q.names) if (/^\d+$/.test(n) ? +n > f.params.length || +n < 1 : !spec.names.includes(n)) throw new Thrown('', /^\d+$/.test(n) ? `?${n} : la méthode n’a que ${f.params.length} paramètre(s), numérotés à partir de 1` : `:${n} n’a pas de paramètre @Param("${n}")`); } else if (spec.n !== f.params.length) throw new Thrown('', `« ${f.name} » attend ${spec.n} paramètre(s), la méthode en déclare ${f.params.length}`);
        spec.tx = Boolean(note(f, 'Transactional') || note(t, 'Transactional'));
        spec.ret = f.type;
        spec.mod = Boolean(note(f, 'Modifying'));
        R.M[f.name] = spec;
      } catch (e) { if (!(e instanceof Thrown)) throw e; err(t.file, f.line, e.message); }
    }
    repos[t.name] = R;
  }

  const base = (E, R) => ({
    save: [1, (x) => { if (x === null) throw new Thrown('IllegalArgumentException', 'Entity must not be null'); const T = tables[E.name]; if (x[E.id] == null || (E.gen && !x[E.id])) { if (!E.gen) throw new Thrown('JpaSystemException', `Identifier of entity '${E.name}' must be manually assigned before making it persistent : l’attribut ${E.id} vaut null. As-tu oublié @RequestBody ?`); x[E.id] = Math.max(0, ...T.map((r) => r[E.id])) + 1; } const i = T.findIndex((r) => r[E.id] === x[E.id]); if (i < 0) T.push(view(x)); else if (T[i] !== x) { const keep = Object.fromEntries(Object.entries(E.rel).filter(([, r]) => r.many).map(([f]) => [f, 1])); for (const k of Object.keys(E.fields)) if (!keep[k]) T[i][k] = x[k]; return T[i]; } return x; }],
    saveAll: [1, (L) => L.map((x) => base(E, R).save[1](x))],
    findAll: [0, () => [...tables[E.name]]],
    findById: [1, (id) => ({ $type: 'Optional', v: tables[E.name].find((r) => r[E.id] === id) ?? null })],
    getReferenceById: [1, (id) => tables[E.name].find((r) => r[E.id] === id) ?? null],
    existsById: [1, (id) => tables[E.name].some((r) => r[E.id] === id)],
    count: [0, () => tables[E.name].length],
    deleteById: [1, (id) => { tables[E.name] = tables[E.name].filter((r) => r[E.id] !== id); }],
    delete: [1, (x) => { tables[E.name] = tables[E.name].filter((r) => r[E.id] !== x[E.id]); }],
    deleteAll: [0, () => { tables[E.name] = []; }],
  });
  const calls = []; // the queries made, for the console
  let tx = 0;
  function repoCall(R, name, args, line) {
    const E = R.E;
    const b = base(E, R)[name];
    if (b && !R.M[name]) { if (b[0] !== args.length) throw new JavaError(`${name} attend ${b[0]} argument(s), tu en donnes ${args.length}`, line); calls.push(`${R.name}.${name}`); return b[1](...args); }
    let q = R.M[name];
    if (!q) {
      if (!auto) { const v = near(name, [...Object.keys(R.M), ...Object.keys(base(E, R))]); throw new JavaError(`cannot find symbol : ${R.name} n’a pas de méthode ${name}(…)${v ? `. Tu voulais dire ${v} ?` : ''}`, line); }
      q = { ...derive(name, E), tx: true, ret: null };
    }
    if (q.q) { const a = {}; q.names.forEach((n, i) => { a[n] = args[i]; a[i + 1] = args[i]; }); const r = q.q.run(tables[E.name], a); if (q.q.del) { if (!q.tx && !tx) throw new Thrown('InvalidDataAccessApiUsageException', 'Executing an update/delete query : il manque @Transactional'); tables[E.name] = tables[E.name].filter((x) => !r.includes(x)); return r.length; } return wrap(r, q.ret, R, name); }
    if (q.n !== args.length) throw new JavaError(`${name} attend ${q.n} paramètre(s), tu en donnes ${args.length}`, line);
    calls.push(q.sql);
    const L = select(q, tables[E.name], args);
    if (q.action === 'count') return L.length;
    if (q.action === 'exists') return L.length > 0;
    if (q.action === 'delete') { if (!q.tx && !tx) throw new Thrown('InvalidDataAccessApiUsageException', 'No EntityManager with actual transaction available for current thread : il manque @Transactional sur la suppression'); tables[E.name] = tables[E.name].filter((x) => !L.includes(x)); return q.ret?.n === 'List' ? L : L.length; }
    return wrap(L, q.ret, R, name);
  }
  function wrap(L, ret, R, name) {
    if (!Array.isArray(L)) return L;
    if (!ret) return Object.assign([...L], { $auto: true });
    if (/^(List|Collection|Iterable|Set|Page|Stream)$/.test(ret.n)) return [...L];
    if (L.length > 1) throw new Thrown('IncorrectResultSizeDataAccessException', `query did not return a unique result : ${L.length} résultats, et ${name} renvoie un seul ${ret.n}`);
    return ret.n === 'Optional' ? { $type: 'Optional', v: L[0] ?? null } : L[0] ?? null;
  }

  // What the language asks for
  const one = (v) => (Array.isArray(v) && v.$auto ? v[0] ?? null : v);
  const lists = {
    size: (L) => L.length, isEmpty: (L) => !L.length, get: (L, i) => { if (i < 0 || i >= L.length) throw new Thrown('IndexOutOfBoundsException', `Index ${i} out of bounds for length ${L.length}`); return L[i]; }, getFirst: (L) => L[0], add: (L, x) => { L.push(x); return true; }, addAll: (L, x) => { L.push(...x); return true; }, contains: (L, x) => L.includes(x), stream: (L) => [...L], filter: (L, f) => L.filter(f), map: (L, f) => L.map(f), mapToDouble: (L, f) => L.map(f), mapToInt: (L, f) => L.map(f), sorted: (L, f) => [...L].sort(f), toList: (L) => L, collect: (L) => L, count: (L) => L.length, sum: (L) => L.reduce((a, x) => a + x, 0), forEach: (L, f) => { L.forEach((x) => f(x)); }, limit: (L, n) => L.slice(0, n), findFirst: (L) => ({ $type: 'Optional', v: L[0] ?? null }), anyMatch: (L, f) => L.some(f), allMatch: (L, f) => L.every(f), distinct: (L) => [...new Set(L)], average: (L) => ({ $type: 'Optional', v: L.length ? L.reduce((a, x) => a + x, 0) / L.length : null }), remove: (L, x) => { const i = L.indexOf(x); if (i >= 0) L.splice(i, 1); return i >= 0; },
  };
  const texts = { equals: (a, b) => a === b, equalsIgnoreCase: (a, b) => a.toLowerCase() === s(b).toLowerCase(), length: (a) => a.length, isEmpty: (a) => !a, isBlank: (a) => !a.trim(), contains: (a, b) => a.includes(b), startsWith: (a, b) => a.startsWith(b), endsWith: (a, b) => a.endsWith(b), toUpperCase: (a) => a.toUpperCase(), toLowerCase: (a) => a.toLowerCase(), trim: (a) => a.trim(), concat: (a, b) => a + b, substring: (a, i, j) => a.slice(i, j), replace: (a, b, c) => a.split(b).join(c), toString: (a) => a, compareTo: (a, b) => (a < b ? -1 : a > b ? 1 : 0) };
  const opt = { orElse: (o, x) => o.v ?? x, orElseGet: (o, f) => o.v ?? f(), get: (o) => { if (o.v == null) throw new Thrown('NoSuchElementException', 'No value present : findById n’a rien trouvé, et .get() a été appelé'); return o.v; }, isPresent: (o) => o.v != null, isEmpty: (o) => o.v == null, map: (o, f) => ({ $type: 'Optional', v: o.v == null ? null : f(o.v) }), ifPresent: (o, f) => { if (o.v != null) f(o.v); }, orElseThrow: (o, f) => { if (o.v != null) return o.v; const e = f?.(); throw e?.$throw || new Thrown(e?.$type || 'NoSuchElementException', e?.message || 'No value present'); }, getAsDouble: (o) => o.v };
  const log = [];
  const host = {
    get(o, n, line) { if (o.$class === 'HttpStatus') { if (!STATUS[n]) throw new JavaError(`HttpStatus.${n} n’existe pas`, line); return STATUS[n]; } if (o.$class) return { $class: `${o.$class}.${n}` }; if (Object.hasOwn(o, n)) throw new JavaError(`« ${n} » est privé : appelle get${cap(n)}()`, line); throw new JavaError(`« ${n} » n’existe pas`, line); },
    make(t, a, line) {
      if (/^(ArrayList|LinkedList)$/.test(t.n)) return a[0] ? [...a[0]] : [];
      if (t.n === 'ResponseStatusException') return { $throw: new Thrown('ResponseStatusException', s(a[1]), a[0]) };
      if (/Exception$/.test(t.n)) return { $type: t.n, message: a[0] ?? '' };
      if (t.n === 'ResponseEntity') return { $type: 'ResponseEntity', status: a.length > 1 ? a[1] : typeof a[0] === 'number' ? a[0] : 200, body: a.length > 1 ? a[0] : null };
      const E = entities[t.n];
      if (E) return view(Object.assign({ $type: t.n }, Object.fromEntries(Object.entries(E.fields).map(([k, ty]) => [k, PRIM[ty] ?? null]))));
      throw new JavaError(`la classe ${t.n} n’existe pas ici`, line);
    },
    call(raw, n, a, line) {
      let o = raw;
      if (o?.$repo) return repoCall(o.$repo, n, a.map(one), line);
      if (Array.isArray(o) && o.$auto && !lists[n]) o = o[0] ?? null; // auto repository: used as one object
      if (o === null) throw new Thrown('NullPointerException', `on appelle .${n}() sur null`);
      if (Array.isArray(o)) { if (!lists[n]) throw new JavaError(`une List n’a pas de méthode ${n}()`, line); return lists[n](o, ...a); }
      if (typeof o === 'string') { if (!texts[n]) throw new JavaError(`un String n’a pas de méthode ${n}()`, line); return texts[n](o, ...a); }
      if (typeof o === 'number') { if (n === 'equals') return o === a[0]; if (/Value$/.test(n)) return o; throw new JavaError(`un nombre n’a pas de méthode ${n}()`, line); }
      if (o.$date) { const f = { before: (x) => o.$date < x.$date, after: (x) => o.$date > x.$date, equals: (x) => o.$date === x.$date, isBefore: (x) => o.$date < x.$date, isAfter: (x) => o.$date > x.$date, toString: () => o.$date }[n]; if (!f) throw new JavaError(`une Date n’a pas de méthode ${n}()`, line); return f(...a); }
      if (o.$type === 'Optional') { if (!opt[n]) throw new JavaError(`incompatible types : findById renvoie un Optional, qui n’a pas de méthode ${n}(). Ajoute .orElse(null)`, line); return opt[n](o, ...a); }
      if (o.$class) {
        if (/^System\.(out|err)$/.test(o.$class)) { log.push(a.map(str).join('')); return undefined; }
        if (o.$class === 'Math') return Math[n](...a);
        if (o.$class === 'Collectors') return () => {};
        if (/^(List|Arrays)$/.test(o.$class)) return [...a];
        if (/^(String|Integer|Double)$/.test(o.$class)) return /^(parseInt|parseDouble)$/.test(n) || (n === 'valueOf' && o.$class !== 'String') ? Number(a[0]) : str(a[0]);
        if (o.$class === 'Optional') return { $type: 'Optional', v: a[0] ?? null };
        if (o.$class === 'ResponseEntity') { const R = (status, body = null) => ({ $type: 'ResponseEntity', status, body }); return { ok: () => R(200, a[0] ?? null), notFound: () => R(404), noContent: () => R(204), badRequest: () => R(400), status: () => R(a[0]), created: () => R(201), of: () => (a[0].v == null ? R(404) : R(200, a[0].v)) }[n]?.() ?? (() => { throw new JavaError(`ResponseEntity.${n} n’existe pas`, line); })(); }
        throw new JavaError(`la classe ${o.$class} n’existe pas ici`, line);
      }
      if (o.$type === 'ResponseEntity') { if (n === 'build') return o; if (n === 'body') return { ...o, body: a[0] }; throw new JavaError(`ResponseEntity n’a pas de méthode ${n}()`, line); }
      const E = entities[o.$type];
      if (E) {
        const g = n.match(/^(get|is|set)([A-Z]\w*)$/);
        const f = g && Object.keys(E.fields).find((k) => cap(k) === g[2]);
        if (f) { if (g[1] !== 'set') return o[f] ?? null; const v = one(a[0]); if (a.length !== 1) throw new JavaError(`${n} attend une valeur`, line); if (typeof v === 'string' && (NUM.test(E.fields[f]) || E.fields[f] === 'boolean')) throw new JavaError(`${n} attend un ${E.fields[f]}, pas un texte`, line); if (typeof v === 'number' && E.fields[f] === 'String') throw new JavaError(`${n} attend un String`, line); o[f] = v; return undefined; }
        if (n === 'equals') return o === a[0];
        const v = near(n, Object.keys(E.fields).flatMap((k) => [`get${cap(k)}`, `set${cap(k)}`]));
        throw new JavaError(`cannot find symbol : ${o.$type} n’a pas de méthode ${n}()${v ? `. Tu voulais dire ${v} ?` : ''}`, line);
      }
      throw new JavaError(`je ne sais pas appeler ${n}() ici`, line);
    },
  };

  // Controllers and services
  const beans = {};
  const make = (t) => {
    if (beans[t.name]) return beans[t.name];
    const self = { $type: t.name };
    const B = (beans[t.name] = { t, self, env: null });
    B.env = { vars: {}, self, methods: t.methods, host };
    const inject = (type, line) => { if (repos[type.n]) return { $repo: repos[type.n] }; const c = all.find((x) => x.name === type.n && note(x, 'Service', 'Component', 'Repository')); if (c) return { $bean: make(c) }; err(t.file, line, `Spring ne trouve rien de type ${type.n} à injecter`); return null; };
    const ctor = t.ctors.length === 1 ? t.ctors[0] : t.ctors.find((c) => note(c, 'Autowired'));
    for (const f of t.fields) self[f.name] = note(f, 'Autowired') || (note(t, 'RequiredArgsConstructor') && f.m.includes('final')) ? inject(f.type, f.line) : f.init ? undefined : PRIM[f.type.n] ?? null;
    if (ctor) invoke({ ...ctor }, ctor.params.map((q) => inject(q.type, q.line)), B.env);
    return B;
  };
  const oldCall = host.call;
  host.call = (o, n, a, line) => (o?.$bean ? (() => { const f = o.$bean.t.methods.find((y) => y.name === n); if (!f) throw new JavaError(`${o.$bean.t.name} n’a pas de méthode ${n}()`, line); return invoke(f, a, o.$bean.env); })() : oldCall(o, n, a, line));

  const routes = [];
  const join = (a, b) => `/${[a, b].join('/')}`.replace(/\/+/g, '/').replace(/(.)\/$/, b && /\/$/.test(b) ? '$1/' : '$1');
  for (const t of all) {
    if (t.kind !== 'class') continue;
    const web = note(t, 'RestController') || note(t, 'Controller');
    const maps = t.methods.filter((f) => note(f, ...Object.keys(MAPS), 'RequestMapping'));
    if (!web) { if (maps.length) err(t.file, t.line, `sans @RestController, Spring ignore ${t.name} : toutes ses URL répondent 404`); continue; }
    const B = make(t);
    const rm = note(t, 'RequestMapping');
    const pre = rm ? lit(rm.args.value ?? rm.args.path) ?? '' : '';
    ctrls.push(B);
    for (const f of maps) {
      const n = note(f, ...Object.keys(MAPS), 'RequestMapping');
      const how = MAPS[n.name] || (n.args.method?.n ?? 'GET');
      const own = lit(n.args.value ?? n.args.path) ?? '';
      const path = join(pre, own);
      const keys = [...path.matchAll(/\{(\w+)\}/g)].map((x) => x[1]);
      if ((path.match(/[{}]/g) || []).length !== keys.length * 2) err(t.file, n.line, `les accolades de "${own}" ne vont pas par deux`);
      if (/ /.test(path)) err(t.file, n.line, `il y a un espace dans l’URL "${own}"`);
      const re = new RegExp(`^${path.replace(/[.+*?^$()|[\]\\]/g, '\\$&').replace(/\{(\w+)\}/g, '([^/]+)')}$`);
      const twin = routes.find((r) => r.how === how && r.path.replace(/\{\w+\}/g, '{}') === path.replace(/\{\w+\}/g, '{}'));
      if (twin && twin.path === path) err(t.file, n.line, `Ambiguous mapping : ${how} ${path} est déjà pris par ${twin.f.name}()`);
      routes.push({ how, path, re, keys, f, B, file: t.file, line: n.line, status: note(f, 'ResponseStatus') });
    }
  }
  const convert = (raw, t, name) => {
    if (t === 'String') return raw;
    if (NUM.test(t)) { if (!(INT.test(t) ? /^-?\d+$/ : /^-?\d+(\.\d+)?$/).test(raw)) throw new Thrown('MethodArgumentTypeMismatchException', `Failed to convert value of type 'String' to required type '${t}' : « ${raw} » n’est pas un nombre (${name})`, 400); return Number(raw); }
    if (/^boolean$/i.test(t)) { if (!/^(true|false)$/.test(raw)) throw new Thrown('MethodArgumentTypeMismatchException', `« ${raw} » n’est pas un booléen (${name})`, 400); return raw === 'true'; }
    if (isDate(t)) { if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(raw)) throw new Thrown('MethodArgumentTypeMismatchException', `« ${raw} » n’est pas une date : année-mois-jour (${name})`, 400); return date(raw); }
    throw new Thrown('MethodArgumentConversionNotSupportedException', `je ne sais pas convertir « ${raw} » en ${t}`);
  };
  const fromJson = (j, E) => { const x = host.make({ n: E.name }, []); for (const [k, v] of Object.entries(j)) { const t = E.fields[k]; if (!t || E.rel[k]?.many) continue; if (v === null) { x[k] = PRIM[t] ?? null; continue; } if (E.rel[k]) { x[k] = tables[E.rel[k].one].find((r) => r[entities[E.rel[k].one].id] === (v[entities[E.rel[k].one].id] ?? v)) ?? null; continue; } if ((NUM.test(t) && typeof v !== 'number' && Number.isNaN(Number(v))) || (/^boolean$/i.test(t) && typeof v !== 'boolean') || (isDate(t) && !/^\d{4}-\d\d-\d\d/.test(v))) throw new Thrown('HttpMessageNotReadableException', `JSON parse error : « ${v} » ne va pas dans ${k}, de type ${t}`, 400); x[k] = NUM.test(t) ? Number(v) : isDate(t) ? date(v.slice(0, 10)) : t === 'String' ? String(v) : v; } return x; };
  const toJson = (v, d = 0) => {
    if (d > 24) throw new Thrown('HttpMessageNotWritableException', 'Could not write JSON : Infinite recursion. Les deux entités se contiennent l’une l’autre : ajoute @JsonIgnore d’un côté');
    if (v == null) return null;
    if (v.$date) return v.$date;
    if (Array.isArray(v)) return v.map((x) => toJson(x, d + 1));
    if (v.$type === 'Optional') return toJson(v.v, d + 1);
    if (typeof v === 'object') { const E = entities[v.$type]; if (!E) return {}; return Object.fromEntries(Object.keys(E.fields).filter((k) => !E.hide.has(k)).map((k) => [k, toJson(v[k], d + 1)])); }
    return v;
  };

  function request(how, url, body) {
    calls.length = 0;
    const [path, query = ''] = url.replace(/^https?:\/\/[^/]+/, '').split('?');
    const clean = decodeURI(path);
    const hits = routes.filter((r) => r.re.test(clean));
    const L = hits.filter((r) => r.how === how);
    const no = (status, type, message, x = {}) => ({ status, reason: HTTP[status] || '', type, message, body: null, calls: [...calls], ...x });
    if (!hits.length) return no(404, 'NoResourceFoundException', `aucune méthode ne répond à ${clean}`);
    if (!L.length) return no(405, 'HttpRequestMethodNotSupportedException', `Request method '${how}' is not supported : cette adresse accepte ${[...new Set(hits.map((r) => r.how))].join(', ')}`);
    const least = Math.min(...L.map((r) => r.keys.length));
    const best = L.filter((r) => r.keys.length === least);
    if (best.length > 1) return no(500, 'IllegalStateException', `Ambiguous handler methods mapped for '${clean}' : ${best.map((r) => `${r.f.name}()`).join(' et ')}`, { r: best[0] });
    const r = best[0];
    const q = Object.fromEntries(new URLSearchParams(query));
    const vars = {};
    clean.match(r.re).slice(1).forEach((v, i) => { vars[r.keys[i]] = v; });
    const saved = Object.fromEntries(Object.entries(tables).map(([k, T]) => [k, T.map((x) => [x, { ...x }])]));
    try {
      const args = r.f.params.map((a) => {
        const pv = note(a, 'PathVariable'); const rb = note(a, 'RequestBody'); const rp = note(a, 'RequestParam');
        const t = a.type.n;
        if (pv) { const n = lit(pv.args.value ?? pv.args.name) ?? a.name; if (!(n in vars)) throw new Thrown('MissingPathVariableException', `Required URI template variable '${n}' for method parameter type ${t} is not present : l’URL dit ${r.keys.map((k) => `{${k}}`).join(', ') || 'aucune accolade'}, le paramètre s’appelle ${n}`); return convert(vars[n], t, n); }
        if (rb) { if (body == null || body === '') throw new Thrown('HttpMessageNotReadableException', 'Required request body is missing', 400); let j; try { j = typeof body === 'string' ? JSON.parse(body) : body; } catch { if (t === 'String') return body; throw new Thrown('HttpMessageNotReadableException', 'JSON parse error : le corps n’est pas un JSON valide', 400); } if (entities[t]) return fromJson(j, entities[t]); if (t === 'List' && Array.isArray(j)) return j.map((x) => (entities[a.type.args[0]?.n] ? fromJson(x, entities[a.type.args[0].n]) : x)); return t === 'String' ? (typeof j === 'string' ? body : JSON.stringify(j)) : convert(String(j), t, a.name); }
        if (rp || !entities[t]) { const n = lit(rp?.args.value ?? rp?.args.name) ?? a.name; if (n in q) return convert(q[n], t, n); const def = lit(rp?.args.defaultValue); if (def !== undefined) return convert(def, t, n); if (rp && lit(rp.args.required) !== false) throw new Thrown('MissingServletRequestParameterException', `Required request parameter '${n}' for method parameter type ${t} is not present`, 400); if (t in PRIM) throw new Thrown('IllegalStateException', `Optional ${t} parameter '${n}' is present but cannot be translated into a null value : il manque ${n in vars || r.keys.length ? '@PathVariable' : '@RequestParam'}`); return null; }
        return host.make({ n: t }, []); // no annotation: an empty object
      });
      tx = note(r.f, 'Transactional') || note(r.B.t, 'Transactional') ? 1 : 0;
      let v = invoke(r.f, args, r.B.env);
      let status = r.status ? STATUS[(r.status.args.value ?? r.status.args.code)?.n] ?? 200 : 200;
      if (r.f.type.n === 'ResponseEntity') { if (!v || v.$type !== 'ResponseEntity') throw new JavaError('incompatible types : la méthode doit renvoyer un ResponseEntity', r.f.line); status = v.status; v = v.body; }
      const want = r.f.type;
      const list = Array.isArray(v);
      if (want.n !== 'void' && v === undefined) throw new JavaError(`il manque un return dans ${r.f.name}()`, r.f.line);
      if (list && v.$auto && !/^(List|Collection|Iterable|ResponseEntity|Object)$/.test(want.n)) v = v[0] ?? null;
      else if (v?.$type === 'Optional' && want.n !== 'Optional' && want.n !== 'ResponseEntity') throw new JavaError(`incompatible types : Optional<${want.n}> cannot be converted to ${want.n}. Ajoute .orElse(null)`, r.f.line);
      else if (list && entities[want.n]) throw new JavaError(`incompatible types : une List ne peut pas devenir un ${want.n}`, r.f.line);
      else if (!list && v !== null && /^List$/.test(want.n)) throw new JavaError('incompatible types : la méthode annonce une List', r.f.line);
      else if (typeof v === 'object' && v !== null && NUM.test(want.n)) throw new JavaError(`incompatible types : ${list ? 'une List' : v.$type} ne peut pas devenir un ${want.n}. As-tu oublié .size() ?`, r.f.line);
      const out = v === undefined ? null : typeof v === 'string' ? v : toJson(v);
      return { status, reason: HTTP[status] || '', body: out, calls: [...calls], r };
    } catch (e) {
      if (tx) for (const [k, T] of Object.entries(saved)) tables[k] = T.map(([x, y]) => { for (const f of Object.keys(y)) if (!entities[k].rel[f]?.many) x[f] = y[f]; return x; }); // rollback
      if (e instanceof JavaError) return no(500, 'Compilation', e.message, { compile: true, line: e.line, file: r.file, r });
      if (e instanceof Thrown) return no(e.status, e.type, e.message, { line: r.line, file: r.file, r });
      throw e;
    } finally { tx = 0; }
  }
  return { errors, routes, request, log, entities, repos, tables: () => Object.fromEntries(Object.entries(tables).map(([k, T]) => [k, T.map((x) => { const y = {}; for (const f of Object.keys(entities[k].fields)) if (!entities[k].rel[f]?.many) y[f] = entities[k].rel[f] ? x[f]?.[entities[entities[k].rel[f].one].id] ?? null : x[f]?.$date ?? x[f]; return y; })])) };
}
// "GET /comptes/x {json}" → [method, url, body]
export const readRequest = (l) => { const m = l.trim().match(/^([A-Z]+)\s+(\S+)(?:\s+([\s\S]+))?$/); return m ? [m[1], m[2], m[3]] : null; };
export const showBody = (b) => (b === null || b === undefined ? '' : typeof b === 'string' ? b : Array.isArray(b) ? (b.length ? `[\n${b.map((x) => `  ${JSON.stringify(x)}`).join(',\n')}\n]` : '[]') : JSON.stringify(b));
