// Checks a MongoDB exercise: the student's commands and the solution run on two copies of
// the same data, then what they return and what they leave behind are compared.
import { base, shell, state, eq, text } from './mongo-core.js';
import { DATA } from './mongo-data.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cut = (s, n = 900) => (s.length > n ? `${s.slice(0, n)}\n…` : s);
const box = (t) => `<div class="code"><pre><code>${esc(cut(t))}</code></pre></div>`;
const key = (d) => text(d?._id ?? d);
// Ignore an _id made up by the server.
const tidy = (d) => (d && typeof d === 'object' && !Array.isArray(d) && d._id?.s ? Object.fromEntries(Object.entries(d).filter(([k]) => k !== '_id')) : d);

function compare(x, mine, wanted, tests) {
  const A = [].concat(mine.value ?? []);
  const B = [].concat(wanted.value ?? []);
  if (!Array.isArray(wanted.value)) { const ok = eq(mine.value ?? null, wanted.value ?? null); tests.push({ n: 'Le bon résultat', ok, d: ok ? '' : `Attendu : ${box(text(wanted.value))} Obtenu : ${box(mine.text || '(rien)')}` }); return; }
  const loose = (L) => L.map((d) => text(d)).sort().join('\n');
  const n = A.length === B.length;
  tests.push({ n: `${B.length} résultat(s) attendu(s)`, ok: n, d: n ? '' : `Ta commande en renvoie ${A.length}. Regarde le filtre.` });
  const fields = (L) => [...new Set(L.flatMap((d) => (d && typeof d === 'object' ? Object.keys(d) : [])))].sort().join(', ');
  const f = fields(A) === fields(B);
  tests.push({ n: 'Les bons champs', ok: f, d: f ? '' : `Attendus : <code>${esc(fields(B)) || '(aucun)'}</code>. Obtenus : <code>${esc(fields(A)) || '(aucun)'}</code>.` });
  const c = loose(A) === loose(B);
  if (n && f) tests.push({ n: 'Les bonnes valeurs', ok: c, d: c ? '' : `Attendu : ${box(wanted.text)} Obtenu : ${box(mine.text)}` });
  if (wanted.cursor?.s || x.ordre) { const o = c && A.every((d, i) => eq(d, B[i])); tests.push({ n: 'Dans le bon ordre', ok: o, d: o ? '' : 'Regarde le tri : 1 pour croissant, -1 pour décroissant.' }); }
}

export function verifierMongo(x, files) {
  const name = Object.keys(files)[0];
  const src = files[name];
  const sol = x.fichiers.find((f) => f.nom === name).sol;
  const mine = base(DATA[x.donnees || 'boutique']);
  const ref = base(DATA[x.donnees || 'boutique']);
  if (x.avant) { shell(mine, x.avant); shell(ref, x.avant); }
  const A = shell(mine, src).filter((r) => r.code);
  const B = shell(ref, sol);
  const bad = A.find((r) => r.error);
  const shown = A.filter((r) => r.text || r.error).map((r) => `<span class="in">atelier&gt; ${esc(r.code)}</span>\n${r.error ? `<span class="er">${esc(r.error)}</span>` : esc(cut(r.text))}`).join('\n\n');
  if (!A.length) return { ok: false, titre: 'Rien à exécuter.', tests: [], shown };
  if (bad) return { ok: false, titre: 'Ta commande s’arrête sur une erreur.', message: `<p>${esc(bad.error)}</p>`, tests: [], marques: [{ line: bad.line, text: bad.error }], shown };
  const tests = [];
  const reads = B.map((r, i) => [r, i]).filter(([r]) => r.cursor || (Array.isArray(r.value)) || /\.(countDocuments|findOne|distinct)\(/.test(r.code));
  if (reads.length) {
    const mineReads = A.filter((r) => r.cursor || Array.isArray(r.value) || /\.(countDocuments|findOne|distinct)\(/.test(r.code));
    if (mineReads.length < reads.length) tests.push({ n: `${reads.length} lecture(s) demandée(s)`, ok: false, d: `Je n’en trouve que ${mineReads.length}.` });
    else reads.forEach(([r], i) => compare(x, mineReads[i], r, tests));
  }
  const sa = state(mine);
  const sb = state(ref);
  const start = state(base(DATA[x.donnees || 'boutique']));
  for (const c of new Set([...Object.keys(sa), ...Object.keys(sb)])) {
    const L = (s) => (s[c] || []).map(tidy).map((d) => text(d)).sort();
    const [a, b] = [L(sa), L(sb)];
    if (b.join() === L(start).join() && a.join() === b.join()) continue;
    const ok = a.join('\n') === b.join('\n');
    const miss = b.filter((d) => !a.includes(d));
    tests.push({ n: `La collection <code>${esc(c)}</code> est dans l’état attendu`, ok, d: ok ? '' : sb[c] ? `Il devrait y avoir : ${box(miss.slice(0, 3).join('\n') || `${b.length} document(s), et non ${a.length}`)}${sa[c] ? '' : 'Cette collection n’existe pas chez toi.'}` : 'Cette collection ne devrait pas exister. Vérifie son nom.' });
  }
  const idx = (db) => Object.values(db.colls).flatMap((c) => c.indexes.map((i) => `${c.name}.${i.name}`)).sort().join();
  if (idx(ref) !== idx(base(DATA[x.donnees || 'boutique']))) tests.push({ n: 'Le bon index', ok: idx(mine) === idx(ref), d: 'Vérifie les champs de l’index, leur ordre et leur sens.' });
  for (const [re, msg] of x.exige || []) if (!new RegExp(re).test(src)) tests.push({ n: msg, ok: false, d: '' });
  for (const [re, msg] of x.essais || []) { const r = shell(mine, re)[0]; const refused = Boolean(r.error); const w = Boolean(shell(ref, re)[0].error); tests.push({ n: msg, ok: refused === w, d: r.error ? `Réponse : <code>${esc(r.error)}</code>` : 'Le document est accepté.' }); }
  return { ok: tests.length > 0 && tests.every((t) => t.ok), tests, shown };
}
export default {
  note: 'Ctrl + Entrée pour exécuter et vérifier',
  async verifier(x, files, { zone } = {}) {
    const r = verifierMongo(x, files);
    if (zone && r.shown) zone.innerHTML = `<div class="at-console" tabindex="0">${r.shown}</div>`;
    return r;
  },
};
export { key };
