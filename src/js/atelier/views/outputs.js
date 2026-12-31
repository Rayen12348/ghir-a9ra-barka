// "What does it print?": guess, then see the recording of the program really running.
import { h, fill, record, save, active, plain } from '../core.js';
import { films } from '../data.js';
import { openCourse } from '../drawer.js';
import { filmView, consoles } from '../film.js';
import { again } from '../main.js';

export function outputList(m) {
  const R = record(m.id).sorties;
  return {
    title: 'Que s’affiche-t-il ?',
    el: h('div.at-page', h('header.at-title', h('h1', 'Que s’affiche-t-il ?'), h('p', 'Lis le programme, écris ce que tu attends, puis regarde ce qu’une vraie exécution a donné.')),
      m.chapitres.map((c) => {
        const l = m.sorties.filter((x) => x.c === c.id);
        return l.length ? h('section', h('h2', c.nom), h('ul.at-lines', l.map((x) => h('li', h('div', h('a.t', { href: `#/atelier/${m.id}/sorties/${x.id}` }, x.titre), h('p.at-soft', { html: x.q })), h('span.at-state' + (R[x.id]?.ok ? '.ok' : ''), R[x.id] ? (R[x.id].ok ? 'trouvé' : 'à revoir') : 'à faire'))))) : null;
      })),
  };
}
const same = (a, b) => { const t = (v) => String(v).split('\n').map((l) => plain(l).replace(/\s+/g, '')).filter(Boolean).join('\n'); return t(a) === t(b); };
export function output(m, id) {
  const x = m.sorties.find((y) => y.id === id);
  if (!x) return { el: h('div.at-page', h('h1', 'Ce programme n’existe pas')) };
  const next = m.sorties[m.sorties.indexOf(x) + 1];
  const out = h('div', { 'aria-live': 'polite' });
  let area = null;
  let done = false;
  const answer = async (ok, button) => {
    if (done) return;
    done = true;
    const R = record(m.id).sorties;
    R[id] = { ok: ok || undefined, n: (R[id]?.n || 0) + 1 };
    active(m.id);
    save(m.id, true);
    if (area) area.readOnly = true;
    go?.remove();
    const rec = (await films(m.id))?.sorties[id];
    fill(out, h('div.at-win' + (ok ? '' : '.ko'), h('strong', ok ? 'Exactement.' : 'Pas tout à fait.')), button,
      h('section.at-rec', h('h3', 'La vraie exécution'), rec ? [consoles(rec.sorties), rec.raison === 'bloque' ? h('p.at-soft', 'Le programme ne s’est pas terminé tout seul : il attendait encore.') : null, rec.film ? filmView(rec.film) : null] : h('div.at-console', x.r)),
      h('div.at-model.at-prose', { html: x.e }),
      h('div.at-row', next ? h('a.at-btn.pri', { href: `#/atelier/${m.id}/sorties/${next.id}` }, 'Programme suivant') : h('a.at-btn.pri', { href: `#/atelier/${m.id}/sorties` }, 'Retour à la liste'), h('button.at-btn', { onclick: again }, 'Refaire'), h('button.at-btn', { onclick: () => openCourse(m, x.sec || x.c) }, 'Cours')));
  };
  let go = null;
  let ask;
  if (x.o) {
    const B = x.o.map((o, i) => h('button.at-btn', { type: 'button', onclick: () => { B.forEach((b, j) => { b.disabled = true; if (j === x.a) b.classList.add('good'); else if (j === i) b.classList.add('bad'); }); answer(i === x.a); } , html: o }));
    ask = h('div.at-choices', B);
  } else {
    area = h('textarea.at-write.mono', { rows: Math.max(2, x.r.split('\n').length), spellcheck: 'false', autocapitalize: 'off', placeholder: 'Ce que le programme affiche', 'aria-label': 'Ta réponse', onkeydown: (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) go.click(); } });
    go = h('button.at-btn.pri', { onclick: () => { if (area.value.trim()) answer(same(area.value, x.r)); else area.focus(); } }, 'Vérifier');
    ask = h('div', area, h('div.at-row', go));
  }
  return {
    title: x.titre,
    el: h('div.at-page', h('a.at-back', { href: `#/atelier/${m.id}/sorties` }, 'Que s’affiche-t-il ?'), h('h1.mid', { html: x.q }),
      h('div.at-sources' + (x.fichiers.length > 1 ? '.two' : ''), x.fichiers.map((f) => h('div.code', h('p.code-t', f.nom), h('pre', h('code', { html: f.html }))))), ask, out),
  };
}
