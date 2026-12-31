// A MongoDB console in the page: collections in memory, filters and updates by mingo,
// indexes and execution plans rebuilt from the rules of the course.
import * as M from '../../../vendor/atelier/mongo.js';

export class ObjectId { constructor(s) { this.s = s || [...Array(24)].map(() => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join(''); } toString() { return this.s; } toJSON() { return { $oid: this.s }; } }
const clone = (x) => (x instanceof Date ? new Date(x) : x instanceof ObjectId ? x : Array.isArray(x) ? x.map(clone) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, clone(v)])) : x);
export const eq = (a, b) => a === b || (a instanceof Date && b instanceof Date && +a === +b) || (a instanceof ObjectId && b instanceof ObjectId && a.s === b.s) || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => eq(x, b[i]))) || (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b) && !(a instanceof Date) && !(b instanceof Date) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && eq(a[k], b[k]))) || (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-9);
// As mongosh prints it.
export function text(x, d = 0) {
  const p = '  '.repeat(d);
  if (x === null || x === undefined) return String(x);
  if (typeof x === 'string') return `'${x.replace(/'/g, "\\'")}'`;
  if (x instanceof Date) return `ISODate('${x.toISOString().replace('.000Z', '.000Z')}')`;
  if (x instanceof ObjectId) return `ObjectId('${x.s}')`;
  if (Array.isArray(x)) { if (!x.length) return '[]'; const one = `[ ${x.map((y) => text(y, d + 1)).join(', ')} ]`; return one.length < 74 && !one.includes('\n') ? one : `[\n${x.map((y) => `${p}  ${text(y, d + 1)}`).join(',\n')}\n${p}]`; }
  if (typeof x === 'object') { const E = Object.entries(x); if (!E.length) return '{}'; const key = (k) => (/^[\w$]+$/.test(k) ? k : `'${k}'`); const one = `{ ${E.map(([k, v]) => `${key(k)}: ${text(v, d + 1)}`).join(', ')} }`; return one.length < 74 && !one.includes('\n') ? one : `{\n${E.map(([k, v]) => `${p}  ${key(k)}: ${text(v, d + 1)}`).join(',\n')}\n${p}}`; }
  return String(x);
}

const OPS = new Set(['$eq', '$ne', '$gt', '$gte', '$lt', '$lte', '$in', '$nin', '$exists', '$regex', '$options', '$all', '$size', '$elemMatch', '$not', '$type', '$mod']);
const TOP = new Set(['$and', '$or', '$nor', '$expr', '$text', '$where', '$comment']);
function checkFilter(f) {
  if (f === undefined) return;
  if (f === null || typeof f !== 'object' || Array.isArray(f)) throw new Error('Le filtre doit être un objet : { champ: valeur }.');
  for (const [k, v] of Object.entries(f)) {
    if (k[0] === '$') { if (!TOP.has(k)) throw new Error(OPS.has(k) ? `${k} se place à l’intérieur du champ : { champ: { ${k}: valeur } }.` : `unknown top level operator: ${k}`); if (Array.isArray(v)) v.forEach(checkFilter); } else if (v && typeof v === 'object' && !(v instanceof Date) && !(v instanceof ObjectId) && !(v instanceof RegExp) && !Array.isArray(v)) for (const o of Object.keys(v)) if (o[0] === '$' && !OPS.has(o)) throw new Error(`unknown operator: ${o}`);
  }
}
const TYPES = { string: (v) => typeof v === 'string', number: (v) => typeof v === 'number', int: (v) => Number.isInteger(v), double: (v) => typeof v === 'number', long: (v) => Number.isInteger(v), decimal: (v) => typeof v === 'number', bool: (v) => typeof v === 'boolean', object: (v) => v && typeof v === 'object' && !Array.isArray(v), array: Array.isArray, date: (v) => v instanceof Date, objectId: (v) => v instanceof ObjectId };
function broken(schema, v, at = '') {
  if (schema.bsonType && ![].concat(schema.bsonType).some((t) => TYPES[t]?.(v))) return `${at || 'le document'} doit être de type ${[].concat(schema.bsonType).join(' ou ')}`;
  for (const r of schema.required || []) if (!(r in v)) return `le champ requis « ${r} » est absent`;
  if (schema.enum && !schema.enum.some((e) => eq(e, v))) return `${at} doit valoir ${schema.enum.join(', ')}`;
  if (schema.minimum != null && v < schema.minimum) return `${at} doit être au moins ${schema.minimum}`;
  if (schema.maximum != null && v > schema.maximum) return `${at} doit être au plus ${schema.maximum}`;
  if (schema.minLength != null && v.length < schema.minLength) return `${at} doit avoir au moins ${schema.minLength} caractères`;
  if (schema.pattern && !new RegExp(schema.pattern).test(v)) return `${at} ne suit pas le motif demandé`;
  for (const [k, s] of Object.entries(schema.properties || {})) if (v && k in v) { const e = broken(s, v[k], k); if (e) return e; }
  if (schema.items && Array.isArray(v)) for (const x of v) { const e = broken(schema.items, x, `un élément de ${at}`); if (e) return e; }
  return null;
}
const get = (d, path) => path.split('.').reduce((o, k) => (Array.isArray(o) && !/^\d+$/.test(k) ? o.map((x) => x?.[k]) : o?.[k]), d);
const isOp = (v) => v && typeof v === 'object' && !(v instanceof Date) && !(v instanceof ObjectId) && !Array.isArray(v) && Object.keys(v).some((k) => k[0] === '$');

class Coll {
  constructor(db, name) { this.db = db; this.name = name; this.docs = []; this.indexes = [{ name: '_id_', key: { _id: 1 }, unique: true }]; this.validator = null; }
  // Which index, following the prefix rule, and how many documents are read.
  plan(filter = {}, sort = null) {
    const total = this.docs.length;
    let best = null;
    for (const ix of this.indexes) {
      const F = Object.keys(ix.key);
      const used = [];
      for (const f of F) { if (!(f in filter)) break; used.push(f); if (isOp(filter[f]) && !('$in' in filter[f]) && !('$eq' in filter[f])) break; }
      const equal = used.filter((f) => !isOp(filter[f])).length;
      const S = sort ? Object.entries(sort) : [];
      const from = F.slice(equal);
      const dir = S.length && from[0] === S[0][0] ? Math.sign(ix.key[from[0]]) * Math.sign(S[0][1]) : 0;
      const sorts = S.length > 0 && S.every(([f, d], i) => from[i] === f && Math.sign(ix.key[f]) * Math.sign(d) === dir);
      if (!used.length && !sorts) continue;
      const bound = Object.fromEntries(used.map((f) => [f, filter[f]]));
      const read = used.length ? new M.Query(bound).find(this.docs).all().length : total;
      if (!best || read < best.read || (read === best.read && sorts && !best.sorts)) best = { ix, read, sorts, used };
    }
    return { index: best?.ix ?? null, read: best ? best.read : total, sorts: best ? best.sorts : false, used: best?.used ?? [] };
  }
  find(filter = {}, proj) { checkFilter(filter); return new Cursor(this, filter, proj); }
  findOne(filter = {}, proj) { return this.find(filter, proj).limit(1).toArray()[0] ?? null; }
  insertOne(doc) {
    if (!doc || typeof doc !== 'object' || Array.isArray(doc)) throw new Error('insertOne attend un document : { champ: valeur }.');
    const d = clone('_id' in doc ? doc : { _id: new ObjectId(), ...doc });
    for (const ix of this.indexes.filter((x) => x.unique)) { const F = Object.keys(ix.key); if (this.docs.some((e) => F.every((f) => eq(get(e, f), get(d, f))))) throw new Error(`E11000 duplicate key error collection: ${this.name} index: ${ix.name} dup key: ${text(Object.fromEntries(F.map((f) => [f, get(d, f)])))}`); }
    const why = this.validator && broken(this.validator, d);
    if (why) throw new Error(`Document failed validation : ${why}.`);
    this.docs.push(d);
    return { acknowledged: true, insertedId: d._id };
  }
  insertMany(list) { if (!Array.isArray(list)) throw new Error('insertMany attend une liste : [ { … }, { … } ].'); const ids = {}; list.forEach((d, i) => { ids[i] = this.insertOne(d).insertedId; }); return { acknowledged: true, insertedIds: ids }; }
  insert(d) { const r = Array.isArray(d) ? this.insertMany(d) : this.insertOne(d); this.db.warn('DeprecationWarning: Collection.insert() is deprecated. Use insertOne, insertMany, or bulkWrite.'); return r; }
  change(filter, up, many, opt = {}) {
    checkFilter(filter);
    if (!up || typeof up !== 'object') throw new Error('Il manque la modification : { $set: { … } }.');
    if (!Array.isArray(up) && !Object.keys(up).every((k) => k[0] === '$')) throw new Error('Update document requires atomic operators : écris { $set: { … } } ou { $inc: { … } }.');
    const hit = new M.Query(filter).find(this.docs).all();
    if (!hit.length && opt.upsert) { const base = Object.fromEntries(Object.entries(filter).filter(([k, v]) => k[0] !== '$' && !isOp(v))); const d = { _id: base._id ?? new ObjectId(), ...clone(base) }; this.docs.push(d); M.updateOne([d], {}, up); return { acknowledged: true, insertedId: d._id, matchedCount: 0, modifiedCount: 0, upsertedCount: 1 }; }
    let n = 0;
    for (const d of many ? hit : hit.slice(0, 1)) {
      const before = clone(d);
      for (const [f, by] of Object.entries(up.$inc || {})) if (typeof by !== 'number') throw new Error(`Cannot increment with non-numeric argument: {${f}: ${text(by)}}`);
      M.updateOne([d], {}, up);
      const why = this.validator && broken(this.validator, d);
      if (why) { for (const k of Object.keys(d)) delete d[k]; Object.assign(d, before); throw new Error(`Document failed validation : ${why}.`); }
      if (!eq(before, d)) n += 1;
    }
    return { acknowledged: true, insertedId: null, matchedCount: many ? hit.length : Math.min(1, hit.length), modifiedCount: n, upsertedCount: 0 };
  }
  updateOne(f, u, o) { return this.change(f, u, false, o); }
  updateMany(f, u, o) { return this.change(f, u, true, o); }
  replaceOne(f, doc) { const d = this.docs.find((x) => new M.Query(f).test(x)); if (!d) return { acknowledged: true, matchedCount: 0, modifiedCount: 0 }; const id = d._id; for (const k of Object.keys(d)) delete d[k]; Object.assign(d, { _id: id }, clone(doc)); return { acknowledged: true, matchedCount: 1, modifiedCount: 1 }; }
  drop() { delete this.db.colls[this.name]; return true; }
  deleteOne(f) { if (f === undefined) throw new Error('deleteOne attend un filtre.'); return this.remove(f, 1); }
  deleteMany(f) { if (f === undefined) throw new Error('deleteMany attend un filtre : {} pour tout supprimer.'); return this.remove(f, Infinity); }
  remove(f, max) { checkFilter(f); const hit = new Set(new M.Query(f).find(this.docs).all().slice(0, max)); this.docs = this.docs.filter((d) => !hit.has(d)); return { acknowledged: true, deletedCount: hit.size }; }
  countDocuments(f = {}) { checkFilter(f); return new M.Query(f).find(this.docs).all().length; }
  estimatedDocumentCount() { return this.docs.length; }
  count(f) { return this.countDocuments(f); }
  distinct(field, f = {}) { const out = []; for (const d of new M.Query(f).find(this.docs).all()) for (const v of [].concat(get(d, field) ?? [])) if (!out.some((x) => eq(x, v))) out.push(v); return out.sort((a, b) => (a < b ? -1 : 1)); }
  aggregate(pipe = []) { const L = [].concat(pipe); const db = this.db; const out = new M.Aggregator(L, { collectionResolver: (n) => db.colls[n]?.docs ?? [] }).run(clone(this.docs)); return new Result(out); }
  createIndex(key, opt = {}) { if (!key || typeof key !== 'object') throw new Error('createIndex attend { champ: 1 } ou { champ: -1 }.'); const name = Object.entries(key).map(([k, v]) => `${k}_${v}`).join('_'); if (!this.indexes.some((x) => x.name === name)) this.indexes.push({ name, key: { ...key }, ...(opt.unique ? { unique: true } : {}) }); return name; }
  getIndexes() { return this.indexes.map((x) => ({ v: 2, key: x.key, name: x.name, ...(x.unique && x.name !== '_id_' ? { unique: true } : {}) })); }
  dropIndex(k) { const name = typeof k === 'string' ? k : Object.entries(k).map(([a, b]) => `${a}_${b}`).join('_'); if (name === '_id_') throw new Error('cannot drop _id index'); const n = this.indexes.length; this.indexes = this.indexes.filter((x) => x.name !== name); if (n === this.indexes.length) throw new Error(`index not found with name [${name}]`); return { nIndexesWas: n, ok: 1 }; }
}
class Result { constructor(l) { this.l = l; } toArray() { return this.l; } forEach(f) { this.l.forEach(f); } }
class Cursor {
  constructor(c, filter, proj) { this.c = c; this.f = filter; this.p = proj; this.s = null; this.k = 0; this.n = Infinity; }
  sort(s) { if (!s || typeof s !== 'object') throw new Error('sort attend un objet : { prix: -1 }.'); for (const v of Object.values(s)) if (v !== 1 && v !== -1) throw new Error('Dans sort, écris 1 (croissant) ou -1 (décroissant).'); this.s = s; return this; }
  skip(k) { this.k = k; return this; }
  limit(n) { this.n = n || Infinity; return this; }
  pretty() { return this; }
  toArray() {
    let q = new M.Query(this.f).find(this.c.docs, this.p && Object.keys(this.p).length ? this.p : undefined);
    if (this.p) { const v = Object.entries(this.p).filter(([k]) => k !== '_id').map(([, x]) => Boolean(x)); if (v.includes(true) && v.includes(false)) throw new Error('Cannot do exclusion on field in inclusion projection : ne mélange pas les 1 et les 0, sauf pour _id.'); }
    if (this.s) q = q.sort(this.s);
    if (this.k) q = q.skip(this.k);
    if (this.n < Infinity) q = q.limit(this.n);
    return clone(q.all());
  }
  count() { return this.c.countDocuments(this.f); }
  size() { return this.toArray().length; }
  forEach(f) { this.toArray().forEach(f); }
  map(f) { return new Result(this.toArray().map(f)); }
  next() { return this.toArray()[0] ?? null; }
  hasNext() { return this.toArray().length > 0; }
  explain() {
    const p = this.c.plan(this.f, this.s);
    const n = this.toArray().length;
    const early = this.n < Infinity && (!this.s || p.sorts);
    const read = early ? Math.min(p.read, this.k + n) : p.read;
    let stage = p.index ? { stage: 'FETCH', inputStage: { stage: 'IXSCAN', indexName: p.index.name, keyPattern: p.index.key } } : { stage: 'COLLSCAN', ...(Object.keys(this.f).length ? { filter: this.f } : {}) };
    if (this.s && !p.sorts) stage = { stage: 'SORT', sortPattern: this.s, inputStage: stage };
    if (this.k) stage = { stage: 'SKIP', skipAmount: this.k, inputStage: stage };
    if (this.n < Infinity) stage = { stage: 'LIMIT', limitAmount: this.n, inputStage: stage };
    return { queryPlanner: { winningPlan: stage }, executionStats: { executionSuccess: true, nReturned: n, totalKeysExamined: p.index ? read : 0, totalDocsExamined: early && !p.index ? Math.min(this.c.docs.length, read) : read } };
  }
}

export function base(data = {}) {
  const db = { colls: {}, out: [], warn(t) { this.out.push(t); } };
  for (const [name, docs] of Object.entries(data)) { const c = (db.colls[name] = new Coll(db, name)); c.docs = clone(docs); }
  return db;
}
const proxyOf = (db) => new Proxy({}, {
  get(_, k) {
    if (typeof k === 'symbol' || k === 'then') return undefined;
    if (k === 'createCollection') return (n, o = {}) => { if (db.colls[n]) throw new Error(`Collection ${n} already exists.`); const c = (db.colls[n] = new Coll(db, n)); c.validator = o.validator?.$jsonSchema ?? null; return { ok: 1 }; };
    if (k === 'getCollectionNames') return () => Object.keys(db.colls).sort();
    if (k === 'getCollection') return (n) => (db.colls[n] ??= new Coll(db, n));
    if (k === 'dropDatabase') return () => { db.colls = {}; return { ok: 1 }; };
    return db.colls[k] ??= new Coll(db, k);
  },
});
// Splits the text into statements: a newline ends one when every bracket is closed.
export function statements(src) {
  const out = [];
  let cur = '';
  let d = 0;
  let q = null;
  let start = 1;
  let line = 1;
  const push = () => { if (cur.trim()) out.push({ t: cur.trim().replace(/;$/, ''), line: start }); cur = ''; };
  for (let i = 0; i < src.length; i += 1) {
    const c = src[i];
    if (c === '\n') line += 1;
    if (q) { cur += c; if (c === '\\') cur += src[++i] ?? ''; else if (c === q) q = null; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i += 1; i -= 1; continue; }
    if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i); const b = src.slice(i, e < 0 ? undefined : e); line += b.split('\n').length - 1; i = e < 0 ? src.length : e + 1; continue; }
    if ('"\'`'.includes(c)) q = c;
    if ('([{'.includes(c)) d += 1;
    if (')]}'.includes(c)) d -= 1;
    if ((c === ';' || c === '\n') && d <= 0) { if (c === '\n' && /^\s*\./.test(src.slice(i + 1)) && cur.trim()) { cur += c; continue; } push(); start = line; continue; }
    if (!cur.trim() && !/\s/.test(c)) start = line;
    cur += c;
  }
  push();
  if (d > 0) throw Object.assign(new Error('Une parenthèse ou une accolade n’est pas refermée.'), { line: start });
  return out;
}
const explainError = (e) => {
  const m = e.message;
  let r;
  if ((r = m.match(/^(\w+) is not defined/))) return `« ${r[1]} » n’existe pas. Un texte s’écrit entre guillemets.`;
  if (/is not a function/.test(m)) return `${m.replace(/.*?\.(\w+) is not a function/, '« $1 » n’est pas une méthode de MongoDB')}. Vérifie les majuscules.`;
  if (e instanceof SyntaxError) return `Erreur de syntaxe : ${/missing \)/.test(m) ? 'il manque une parenthèse ou une virgule' : /Unexpected identifier/.test(m) ? 'il manque une virgule ou des guillemets' : /Unexpected token '}'/.test(m) ? 'une accolade est mal placée' : m}.`;
  return m;
};
// Runs the text on the database → [{ code, value, text, error, line }]
export function shell(db, src) {
  const out = [];
  const env = { db: proxyOf(db), ISODate: (s) => (s ? new Date(s) : new Date()), Date, ObjectId: (s) => new ObjectId(s), NumberInt: Number, NumberLong: Number, NumberDecimal: Number, print: (...a) => db.out.push(a.map((x) => (typeof x === 'string' ? x : text(x))).join(' ')), printjson: (x) => db.out.push(text(x)), EJSON: JSON };
  const scope = {};
  let L;
  try { L = statements(src); } catch (e) { return [{ code: src, error: e.message, line: e.line }]; }
  for (const { t, line } of L) {
    db.out = [];
    try {
      let v;
      let m;
      if (/^show\s+(collections|tables)$/i.test(t)) v = { raw: Object.keys(db.colls).sort().join('\n') || '(aucune collection)' };
      else if (/^show\s+(dbs|databases)$/i.test(t)) v = { raw: 'admin\nconfig\nlocal\natelier' };
      else if ((m = t.match(/^use\s+(\w+)$/i))) v = { raw: `switched to db ${m[1]}` };
      else if (/^(it|exit|quit)$/i.test(t)) v = { raw: '' };
      else {
        // const x = … is kept for the following lines.
        m = t.match(/^(?:const|let|var)\s+(\w+)\s*=\s*([\s\S]+)$/);
        const names = [...Object.keys(env), ...Object.keys(scope)];
        // eslint-disable-next-line no-new-func
        const f = new Function(...names, `"use strict"; return (${m ? m[2] : t}\n);`);
        v = f(...Object.values(env), ...Object.values(scope));
        if (m) { scope[m[1]] = v; v = undefined; }
      }
      const r = v instanceof Cursor || v instanceof Result ? v.toArray() : v instanceof Coll ? `atelier.${v.name}` : v;
      out.push({ code: t, line, value: r, cursor: v instanceof Cursor ? v : null, text: [...db.out, v?.raw !== undefined ? v.raw : r === undefined ? '' : typeof r === 'string' ? r : Array.isArray(r) && (v instanceof Cursor || v instanceof Result) ? (r.length ? `[\n${r.slice(0, 20).map((x) => `  ${text(x, 1)}`).join(',\n')}\n]${r.length > 20 ? `\nType "it" for more : ${r.length - 20} autres documents` : ''}` : '(aucun document)') : text(r)].filter(Boolean).join('\n') });
    } catch (e) { out.push({ code: t, line, error: explainError(e) }); break; }
  }
  return out;
}
export const state = (db) => Object.fromEntries(Object.entries(db.colls).filter(([, c]) => c.docs.length || c.validator).map(([n, c]) => [n, c.docs]));
