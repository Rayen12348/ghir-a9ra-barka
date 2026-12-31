// Diagrams to know by heart.
import { h, fill, record, save, active, plural, pct, say } from '../core.js';
import { openCourse } from '../drawer.js';
import { again } from '../main.js';
import { bilanDessin, schemaDessin, schemaEtiquettes, schemaVu, noterDessin, noterEtiquettes } from '../diagram.js';

export function schemaList(m) {
  const R = record(m.id).schemas;
  return {
    title: 'Schémas',
    el: h('div.at-page', h('header.at-title', h('h1', 'Schémas'), h('p', 'Replace d’abord les étiquettes, puis redessine-le de mémoire : c’est ce qu’on te demandera sur la copie.')),
      h('ul.at-lines', m.schemas.map((x) => { const e = R[x.id] || {}; const u = `#/atelier/${m.id}/schemas/${x.id}`; return h('li', h('div', h('a.t', { href: u }, x.titre), h('p.at-src', m.chap[x.c].nom + (x.examen ? `, ${x.examen}` : ''))), h('div.at-levels', h(`a${e.e >= 0.95 ? '.ok' : e.e != null ? '.on' : ''}`, { href: `${u}/etiquettes` }, e.e != null ? `Étiquettes ${pct(e.e)}` : 'Étiquettes'), h(`a${e.d >= 0.8 ? '.ok' : e.d != null ? '.on' : ''}`, { href: `${u}/memoire` }, e.d != null ? `De mémoire ${pct(e.d)}` : 'De mémoire'))); }))),
  };
}
export function schema(m, id, mode) {
  const x = m.schemas.find((y) => y.id === id);
  if (!x) return { el: h('div.at-page', h('h1', 'Ce schéma n’existe pas')) };
  const e = (record(m.id).schemas[id] ??= {});
  mode ||= e.e >= 0.95 ? 'memoire' : 'etiquettes';
  const out = h('div');
  const keep = (r, k) => { e[k] = Math.max(e[k] || 0, r.part); active(m.id); save(m.id, true); };
  const end = (r, extra) => {
    fill(out, h('section.at-fix', h('h2', pct(r.part)), extra, h('h3', 'Le schéma complet'), schemaVu(x), h('div.at-prose', h('p', { html: x.note })),
      h('div.at-row', mode === 'etiquettes' ? h('a.at-btn.pri', { href: `#/atelier/${m.id}/schemas/${id}/memoire` }, 'Le refaire de mémoire') : null, h('button.at-btn', { onclick: again }, 'Recommencer'), h('button.at-btn', { onclick: () => openCourse(m, x.section || x.c) }, 'Cours'))));
    out.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  let game;
  if (mode === 'etiquettes') game = schemaEtiquettes(x, { fini: async (rep) => { const r = noterEtiquettes(x, rep); keep(r, 'e'); const F = Object.values(r.cases).filter((c) => !c.ok); end(r, h('p', F.length ? `${plural(F.length, 'erreur')}, en rouge sur ton schéma.` : 'Tout est à sa place.')); return r; } });
  else {
    const d = (e.brouillon ??= { noeuds: [], liens: [] });
    game = h('div', schemaDessin(d, () => save(m.id)), h('div.at-row', h('button.at-btn.pri', { onclick: () => { if (!d.noeuds.length) { say('Pose au moins un cadre avant de corriger.'); return; } const r = noterDessin(x, d); keep(r, 'd'); end(r, bilanDessin(r)); } }, 'Corriger mon schéma'), h('button.at-btn', { onclick: () => { delete e.brouillon; save(m.id, true); again(); } }, 'Planche vide'), x.aide ? h('details.at-more', h('summary', 'Un coup de pouce'), h('p', { html: x.aide })) : null));
  }
  return {
    title: x.titre,
    el: h('div.at-page', h('a.at-back', { href: `#/atelier/${m.id}/schemas` }, 'Schémas'), h('h1.mid', { html: x.q }), h('div.at-seg', { role: 'group' }, [['etiquettes', 'Étiquettes'], ['memoire', 'De mémoire']].map(([k, t]) => h('a', { href: `#/atelier/${m.id}/schemas/${id}/${k}`, 'aria-current': k === mode ? 'page' : null }, t))), game, out),
  };
}
