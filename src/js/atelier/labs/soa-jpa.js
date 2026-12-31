// A method name, cut into pieces, turned into SQL and run on a real table. Then the other way round.
import { page, panel, two, button, choice, challenges, table, h, fill, inline } from './kit.js';
import { derive, select, KEYWORDS } from '../engines/spring-core.js';
import { ENTITIES, phrase, canon, javaClass } from './soa-data.js';
import { rng, escape, num } from '../core.js';

const cap = (x) => x[0].toUpperCase() + x.slice(1);
const TYPE = (t) => (/int|Integer|double/.test(t) ? 'number' : t === 'Date' ? 'date' : 'text');
const START = { Compte: 'findByTitulaireAndSoldeGreaterThanEqual', Livre: 'findByDisponibleTrueOrderByPrixAsc', Vol: 'findByDepartAndArrivee', Reservation: 'countByPayeeFalse' };
const DEF = { titulaire: 'Salah', solde: 500, description: 'courant', dateCreation: '2025-01-01', dateDernierMouvement: '2025-06-01', auteur: 'Leila', titre: 'XML', prix: 300, annee: 2020, depart: 'Tunis', arrivee: 'Paris', compagnie: 'Tunisair', porte: 'A', dateVol: '2026-02-01', client: 'Salah', chambre: 12, montant: 100, numero: 'TU512', numCompte: 'C1', isbn: '978-1', id: 1 };
// Cuts the name as Spring reads it: [text, kind, what it means]
export function pieces(name, E, q) {
  const out = []; const m = name.match(/^(find|read|get|query|search|stream|count|exists|delete|remove)(.*?)(By)/); const act = { find: 'lire', count: 'compter', exists: 'existe-t-il ?', delete: 'supprimer' }[q.action]; out.push([m[1] + m[2] + m[3], 'a', act + (q.limit ? `, ${q.limit} au plus` : '')]);
  let rest = name.slice(m[0].length); const cut = rest.search(/OrderBy[A-Z]/); let tail = ''; if (cut >= 0) { tail = rest.slice(cut); rest = rest.slice(0, cut); }
  q.conds.forEach((g, i) => { g.forEach((c, j) => { if (i || j) { const w = j ? 'And' : 'Or'; rest = rest.slice(w.length); out.push([w, 'l', w === 'And' ? 'et' : 'ou']); } const f = cap(c.f); out.push([f, 'f', `colonne ${c.f}`]); rest = rest.slice(f.length); const nx = rest.search(/(And|Or)(?=[A-Z])/); const k = nx >= 0 ? rest.slice(0, nx) : rest; rest = rest.slice(k.length); out.push([k || '(rien)', 'k', `${c.sql}${c.ic ? ', sans casse' : ''}`]); }); });
  if (tail) { out.push(['OrderBy', 'a', 'trier']); let t = tail.slice(7); for (const o of q.order) { const f = cap(o.f); out.push([f, 'f', `colonne ${o.f}`]); t = t.slice(f.length); const w = t.startsWith('Desc') ? 'Desc' : t.startsWith('Asc') ? 'Asc' : ''; t = t.slice(w.length); out.push([w || '(rien)', 'k', o.desc ? 'décroissant' : 'croissant']); } }
  return out;
}
const TINT = { a: 'var(--mauve)', f: 'var(--blue)', k: 'var(--peach)', l: 'var(--overlay2)' };

export default async ({ m, lab, tabs }) => {
  let E = ENTITIES.Compte; let mode = 'lire'; let vals = {}; let ask = null; let seed = Date.now() % 1e6; let streak = 0; let shown = false; const seen = {};
  const defis = challenges(m, lab, [
    { id: 'deux', t: 'Combine **deux** conditions et un **tri**.', ok: (z) => z.q?.conds.flat().length >= 2 && z.q.order.length },
    { id: 'entre', t: 'Écris une méthode qui prend **deux** paramètres pour **une seule** colonne.', ok: (z) => z.q?.conds.flat().some((c) => c.n === 2) },
    { id: 'zero', t: 'Une condition **sans aucun** paramètre.', ok: (z) => z.q?.conds.flat().length && z.q.n === 0 },
    { id: 'by', t: 'Retrouve le piège : trie tous les comptes sans filtrer, avec le **By** qu’il faut.', ok: (z) => z.E.name === 'Compte' && !z.q?.conds.length && z.q?.order.length },
    { id: 'ou', t: 'Avec **Or**, obtiens **plus** de lignes qu’avec And.', ok: (z) => z.more },
    { id: 'cinq', t: 'Dans l’autre sens : **5 bonnes réponses de suite**.', ok: () => streak >= 5 },
  ]);
  const ent = choice(Object.keys(ENTITIES).map((k) => [k, k]), 'Compte', (k) => { E = ENTITIES[k]; vals = {}; field.value = START[k]; if (mode === 'lire') read(); else next(); });
  const dir = choice([['lire', 'Du nom vers le SQL'], ['ecrire', 'De la phrase vers le nom']], 'lire', (k) => { mode = k; if (k === 'lire') { field.value = START[E.name]; read(); } else next(); });
  const field = h('input', { type: 'text', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'aria-label': 'Nom de la méthode', style: { width: '100%', fontFamily: 'var(--font-mono)', fontSize: '15px' }, oninput: () => { if (mode === 'lire') read(); }, onkeydown: (e) => { if (e.key === 'Enter' && mode === 'ecrire') (shown ? next : answer)(); } });
  const top = h('div'); const out = h('div', { role: 'status' }); const side = h('div');
  const chips = (L) => h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '7px', margin: '14px 0' } }, L.map(([t, k, d]) => h('div', { style: { padding: '7px 11px', borderRadius: '10px', border: `1px solid color-mix(in srgb, ${TINT[k]} 45%, transparent)`, background: `color-mix(in srgb, ${TINT[k]} 11%, transparent)` } }, h('div', { style: { fontFamily: 'var(--font-mono)', fontWeight: 650 } }, t), h('div.at-soft', { style: { fontSize: '13px' } }, d))));
  const bad = (e) => h('div.at-trouble', h('p', { html: '<b>L’application ne démarre pas.</b>' }), h('p', { html: inline(escape(e.message)) }));
  const show = (rows) => (rows.length ? table(Object.keys(E.fields), rows.map((r) => Object.keys(E.fields).map((k) => (r[k] == null ? 'null' : typeof r[k] === 'number' ? num(r[k]) : String(r[k]))))) : h('p.at-soft', 'Aucune ligne.'));
  const args = (q) => { const A = []; q.conds.flat().forEach((c, i) => { for (let j = 0; j < c.n; j += 1) { const v = vals[`${i}.${j}`] ?? (c.k.endsWith('In') ? String(DEF[c.f]) : TYPE(E.fields[c.f]) === 'number' ? DEF[c.f] * (j ? 4 : 1) : j ? '2025-12-31' : DEF[c.f]); A.push(/In$/.test(c.k) ? String(v).split(/\s*,\s*/).map((x) => (TYPE(E.fields[c.f]) === 'number' ? +x : x)) : TYPE(E.fields[c.f]) === 'number' ? +v : v); } }); return A; };
  function result(q, zone) {
    const A = args(q); const rows = select(q, E.data, A);
    fill(zone, q.n ? h('div.at-row', { style: { flexWrap: 'wrap', marginBottom: '12px' } }, q.conds.flat().flatMap((c, i) => Array.from({ length: c.n }, (_, j) => h('label', h('span.at-soft', { style: { marginRight: '7px' } }, `${c.f}${c.n > 1 ? ` ${j + 1}` : ''}`), h('input', { type: c.k.endsWith('In') ? 'text' : TYPE(E.fields[c.f]), value: Array.isArray(A[i]) ? A[i].join(', ') : A[q.conds.flat().slice(0, i).reduce((a, x) => a + x.n, 0) + j], 'aria-label': `Paramètre ${c.f} ${j + 1}`, style: { width: '150px' }, onchange: (e) => { vals[`${i}.${j}`] = e.target.value; result(q, zone); } }))))) : null,
      { count: () => h('p', { html: `Elle renvoie <b>${rows.length}</b>.` }), exists: () => h('p', { html: `Elle renvoie <b>${rows.length > 0}</b>.` }), delete: () => [h('p', { html: `Elle supprimerait <b>${rows.length}</b> ligne(s). Sans <code>@Transactional</code> : erreur 500.` }), show(rows)] }[q.action]?.() ?? show(rows));
    if (q.conds.length > 1) { const and = { ...q, conds: [q.conds.flat()] }; if (rows.length > select(and, E.data, A).length) seen.more = true; }
  }
  const signature = (q, name) => { const J = { int: 'int', double: 'double', Integer: 'Integer', Date: 'Date', String: 'String', boolean: 'boolean' }; const P = q.conds.flat().flatMap((c) => (c.n === 2 ? [`${J[E.fields[c.f]]} min`, `${J[E.fields[c.f]]} max`] : c.n ? [/In$/.test(c.k) ? `List<${cap(E.fields[c.f])}> ${c.f}` : `${J[E.fields[c.f]]} ${c.f}`] : [])); return `${{ count: 'long', exists: 'boolean', delete: '@Transactional\nvoid' }[q.action] || (q.limit === 1 ? E.name : `List<${E.name}>`)} ${name}(${P.join(', ')});`; };
  function read() {
    const name = field.value.trim(); fill(top); let q;
    try { q = derive(name, E); } catch (e) { fill(out, name ? bad(e) : null); return; }
    const zone = h('div'); fill(out, chips(pieces(name, E, q)), h('h3', 'Le SQL'), h('div.at-console', q.sql), h('h3', 'Dans le repository'), h('div.at-console', signature(q, name)), h('h3', 'Sur la table'), zone); result(q, zone); defis.check({ q, E, ...seen });
  }
  function next() { shown = false; ask = phrase(E, rng(seed += 1)); field.value = ''; fill(top, h('p', { style: { fontSize: '17px' }, html: inline(ask.text) })); fill(out, h('div.at-row', button('Vérifier', answer, true), button('Voir la réponse', () => { streak = 0; reveal(null); }), h('span.at-soft', streak ? `${streak} de suite` : ''))); }
  function reveal(ok, why) {
    shown = true; const q = derive(ask.name, E); const zone = h('div');
    fill(out, ok == null ? null : h('p', { class: ok ? 'at-win' : '', html: ok ? 'C’est ça.' : why }), h('p', { html: `${ok ? 'Le nom attendu' : 'La réponse'} : <code>${ask.name}</code>` }), chips(pieces(ask.name, E, q)), h('div.at-console', q.sql), zone, h('div.at-row', button('Suivante', next, true), h('span.at-soft', streak ? `${streak} de suite` : ''))); result(q, zone); defis.check({ E, ...seen });
  }
  function answer() {
    const w = derive(ask.name, E); let q; const name = field.value.trim(); if (!name) return;
    try { q = derive(name, E); } catch (e) { streak = 0; fill(out, bad(e), h('div.at-row', button('Vérifier', answer, true), button('Voir la réponse', () => reveal(null)))); return; }
    if (canon(q) === canon(w)) { streak += 1; reveal(true); return; }
    streak = 0; const L = []; const V = { find: 'findBy', count: 'countBy', delete: 'deleteBy', exists: 'existsBy' };
    if (q.action !== w.action) L.push(`L’action attendue est <code>${V[w.action]}</code>.`);
    const a = q.conds.flat(); const b = w.conds.flat(); for (const c of b) { const x = a.find((y) => y.f === c.f); if (!x) L.push(`Il manque une condition sur <code>${c.f}</code>.`); else if (x.sql !== c.sql) L.push(`Sur <code>${c.f}</code>, tu as écrit <code>${escape(x.sql)}</code>. Relis la phrase.`); } for (const c of a) if (!b.some((y) => y.f === c.f)) L.push(`<code>${c.f}</code> n’est pas dans la phrase.`);
    if (a.length === b.length && q.conds.length !== w.conds.length) L.push(`Entre les deux conditions : ${w.conds.length > 1 ? '<code>Or</code>' : '<code>And</code>'}.`);
    if (JSON.stringify(q.order) !== JSON.stringify(w.order)) L.push(w.order.length ? 'Le tri n’est pas le bon.' : 'La phrase ne demande aucun tri.');
    fill(out, h('div.at-trouble', h('ul', { html: L.map((x) => `<li>${x}</li>`).join('') || '<li>Ce n’est pas la même requête.</li>' })), h('div.at-row', button('Vérifier', answer, true), button('Voir la réponse', () => reveal(null))));
  }
  const words = table(['Mot-clé', 'Paramètres', 'SQL'], KEYWORDS.filter(([k]) => k && !/^Is(?!Null|NotNull)/.test(k) && !['Null', 'NotNull', 'StartsWith', 'EndsWith', 'Contains', 'NotContains', 'Equals'].includes(k)).map(([k, n, sq]) => [h('th', h('code', k)), String(n), h('code', sq)]));
  const cls = h('div.at-console', { style: { fontSize: '12.5px' } }); const sync = () => { cls.textContent = javaClass(E); }; ent.el.addEventListener('click', sync); sync();
  read();
  return { el: page({ lab, tabs }, two([panel('', h('div.at-row', { style: { justifyContent: 'space-between', flexWrap: 'wrap' } }, ent.el, dir.el), top, h('div', { style: { marginTop: '14px' } }, field), out), side], [defis.el, panel('L’entité', cls), h('details.at-panel', h('summary', 'Le tableau des mots-clés'), h('p.at-soft', 'En janvier 2026, il était fourni avec le sujet.'), words)])) };
};
