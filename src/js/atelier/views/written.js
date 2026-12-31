// Written questions, graded by key ideas, and comparison tables to fill in.
import { h, fill, record, save, active, gradeText, gradeTable, plural, pct } from '../core.js';
import { openCourse } from '../drawer.js';
import { sketches } from '../sketches.js';
import { again } from '../main.js';

const state = (v) => h('span.at-state' + (v >= 0.8 ? '.ok' : ''), v == null ? 'à faire' : pct(v));
export function writtenList(m) {
  const R = record(m.id);
  return {
    title: 'Questions de cours',
    el: h('div.at-page', h('header.at-title', h('h1', 'Questions de cours'), h('p', 'Réponds avec tes mots, comme sur la copie. La correction cherche les idées attendues, pas la phrase exacte.')),
      m.chapitres.map((c) => {
        const l = [...m.textes.filter((t) => t.c === c.id).map((t) => ({ t: t.q, id: t.id, e: R.textes[t.id]?.m, k: 'Rédaction', x: t.ex })), ...m.tableaux.filter((t) => t.c === c.id).map((t) => ({ t: t.titre, id: t.id, e: R.tableaux[t.id]?.m, k: 'Tableau à remplir', x: t.ex }))];
        return l.length ? h('section', h('h2', c.nom), h('ul.at-lines', l.map((x) => h('li', h('div', h('a.t', { href: `#/atelier/${m.id}/ecrit/${x.id}`, html: x.t }), h('p.at-src', x.k + (x.x ? `, ${x.x}` : ''))), state(x.e))))) : null;
      })),
  };
}
const nextOf = (m, id) => { const all = [...m.textes, ...m.tableaux]; const order = m.chapitres.flatMap((c) => all.filter((t) => t.c === c.id)); return order[order.findIndex((t) => t.id === id) + 1]; };

export function written(m, id) {
  const t = m.textes.find((x) => x.id === id);
  if (!t) return table(m, id);
  const R = record(m.id);
  const e = (R.textes[id] ??= {});
  const next = nextOf(m, id);
  const out = h('div');
  const area = h('textarea.at-write', { rows: 7, spellcheck: 'true', lang: 'fr', placeholder: 'Écris ta réponse comme sur la copie', 'aria-label': 'Ta réponse', value: e.b || '', oninput: () => { e.b = area.value; save(m.id); btn.disabled = !area.value.trim(); } });
  const btn = h('button.at-btn.pri', { disabled: !(e.b || '').trim(), onclick: grade }, 'Corriger');
  function grade() {
    const r = gradeText(t, area.value);
    active(m.id);
    const total = r.cles.reduce((a, c) => a + c.p, 0);
    const title = h('h2');
    const update = () => { title.textContent = `${plural(r.cles.filter((c) => c.ok).length, 'idée')} sur ${r.cles.length}`; e.m = Math.max(e.m || 0, r.cles.filter((c) => c.ok).reduce((a, c) => a + c.p, 0) / total); save(m.id); };
    update();
    fill(out, h('section.at-fix', title,
      h('ul.at-ideas', r.cles.map((c) => { const li = h('li' + (c.ok ? '.ok' : '.ko'), h('span', { html: c.n })); if (!c.ok) li.append(h('button.at-link', { onclick: (ev) => { c.ok = true; li.className = 'ok'; ev.target.remove(); update(); } }, 'je l’avais dit autrement')); return li; })),
      h('h3', 'Réponse modèle'), h('div.at-prose', { html: t.modele }),
      h('div.at-row', next ? h('a.at-btn.pri', { href: `#/atelier/${m.id}/ecrit/${next.id}` }, 'Question suivante') : null, h('button.at-btn', { onclick: () => openCourse(m, t.sec || t.c) }, 'Cours'), h('button.at-btn', { onclick: () => { area.value = ''; e.b = ''; fill(out); btn.disabled = true; area.focus(); save(m.id); } }, 'Réécrire sans regarder'))));
    sketches(out, m.id);
    out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  return {
    title: 'Question de cours',
    el: h('div.at-page.narrow', h('a.at-back', { href: `#/atelier/${m.id}/ecrit` }, 'Questions de cours'), h('h1.mid', { html: t.q }), h('p.at-soft', [t.ex, t.comp ? 'Complément, hors des supports reçus.' : null].filter(Boolean).join('. ')), area, h('div.at-row', btn), out),
  };
}

export function grid(t, values, change = () => {}) {
  const I = t.tetes.map((_, i) => t.colonnes.map((c, j) => { const e = h('textarea', { rows: 1, 'aria-label': `ligne ${i + 1}, colonne ${j + 1}`, spellcheck: 'false', value: values[i]?.[j] || '', oninput: () => { (values[i] ??= [])[j] = e.value; e.style.height = 'auto'; e.style.height = `${e.scrollHeight}px`; change(); } }); return e; }));
  return {
    I,
    el: h('div.tab.at-fillin', h('table', h('thead', h('tr', h('th', { html: t.coin || '' }), t.colonnes.map((c) => h('th', { html: c })))), h('tbody', t.tetes.map((x, i) => h('tr', h('th', { scope: 'row', html: x }), I[i].map((e) => h('td', e))))))),
  };
}
export const showGrid = (G, r) => G.I.forEach((L, i) => L.forEach((e, j) => { const c = r.cells[i][j]; e.readOnly = true; e.parentNode.classList.add(c.ok ? 'good' : 'bad'); e.parentNode.append(h('div.at-model', { html: c.m })); }));

function table(m, id) {
  const t = m.tableaux.find((x) => x.id === id);
  if (!t) return { el: h('div.at-page', h('h1', 'Cette question n’existe pas')) };
  const values = [];
  const G = grid(t, values);
  const out = h('div');
  const next = nextOf(m, id);
  const btn = h('button.at-btn.pri', { onclick: () => {
    const r = gradeTable(t, values);
    active(m.id);
    const e = (record(m.id).tableaux[id] ??= {});
    e.m = Math.max(e.m || 0, r.part);
    save(m.id, true);
    showGrid(G, r);
    btn.remove();
    out.append(h('section.at-fix', h('h2', `${plural(r.good, 'case juste', 'cases justes')} sur ${r.n}`), h('p.at-soft', 'La correction est sous chaque case. Un autre mot peut être juste aussi : compare l’idée.'), h('div.at-row', next ? h('a.at-btn.pri', { href: `#/atelier/${m.id}/ecrit/${next.id}` }, 'Question suivante') : null, h('button.at-btn', { onclick: again }, 'Recommencer à vide'), h('button.at-btn', { onclick: () => openCourse(m, t.sec || t.c) }, 'Cours'))));
  } }, 'Corriger');
  return { title: 'Tableau', el: h('div.at-page', h('a.at-back', { href: `#/atelier/${m.id}/ecrit` }, 'Questions de cours'), h('h1.mid', { html: t.q }), t.ex ? h('p.at-soft', t.ex) : null, G.el, h('div.at-row', btn), out) };
}
