// The course, one chapter per page, with links to the site's own documents.
import { h, fill, record, save, pct, plural, strip } from '../core.js';
import { items } from '../../data.js';
import { sketches } from '../sketches.js';

const docs = (c) => [['resume', 'Le résumé'], ['video', 'Le film']].filter(([k]) => c?.[k] && items.has(c[k])).map(([k, t]) => h('a.at-btn', { href: `#/n/${c[k]}` }, t));
export function courseList(m) {
  const R = record(m.id);
  const row = (c) => { const n = c.sections.filter((s) => R.lu[s.id]).length; return h('li', h('div', h('a.t', { href: `#/atelier/${m.id}/cours/${c.id}` }, c.nom), h('p.at-soft', { html: c.phrase || '' })), h('span.at-state' + (n === c.sections.length ? '.ok' : ''), c.annexe ? '' : n ? pct(n / c.sections.length) : plural(c.sections.length, 'section'))); };
  const guide = [...items.values()].find((i) => i.matiere === m.id && i.type === 'touskie');
  const film = [...items.values()].find((i) => i.matiere === m.id && /\/video-/.test(i.id));
  return {
    title: 'Cours',
    el: h('div.at-page', h('header.at-title', h('h1', 'Cours'), h('p', 'Le contenu du guide complet, section par section. Coche ce que tu as compris : c’est compté dans ta maîtrise.')),
      h('div.at-row', guide ? h('a.at-btn', { href: `#/n/${guide.id}` }, 'Le guide en PDF') : null, film ? h('a.at-btn', { href: `#/n/${film.id}` }, 'Le film du cours') : null, h('a.at-btn', { href: `#/m/${m.id}` }, 'Tous les documents')),
      h('section', h('ul.at-lines', m.cours.filter((c) => !c.annexe).map(row))),
      m.cours.some((c) => c.annexe) ? h('section', h('h2', 'Pour réviser'), h('ul.at-lines', m.cours.filter((c) => c.annexe).map(row))) : null),
  };
}
export function chapter(m, id, sec) {
  const c = m.cours.find((x) => x.id === id);
  if (!c) return { el: h('div.at-page', h('h1', 'Ce chapitre n’existe pas')) };
  const R = record(m.id);
  const i = m.cours.indexOf(c);
  const next = m.cours[i + 1];
  const prev = m.cours[i - 1];
  const toc = h('nav.at-toc', { 'aria-label': 'Sections' }, h('a.at-back', { href: `#/atelier/${m.id}/cours` }, 'Tous les chapitres'), c.sections.filter((s) => s.titre).map((s) => h('a', { href: `#/atelier/${m.id}/cours/${c.id}/${s.id}`, data: { s: s.id }, onclick: (e) => { e.preventDefault(); go(s.id, true); } }, h('span.n', s.no), h('span', { html: s.titre }))));
  const mark = (s) => { const b = h('button.at-read', { 'aria-pressed': String(Boolean(R.lu[s.id])), onclick: () => { if (R.lu[s.id]) delete R.lu[s.id]; else R.lu[s.id] = 1; save(m.id); const on = Boolean(R.lu[s.id]); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Compris' : 'J’ai compris'; toc.querySelector(`[data-s="${s.id}"]`)?.classList.toggle('done', on); } }, R.lu[s.id] ? 'Compris' : 'J’ai compris'); return b; };
  for (const s of c.sections) if (R.lu[s.id]) toc.querySelector(`[data-s="${s.id}"]`)?.classList.add('done');
  const own = m.chap[c.id];
  const act = own ? [
    m.qcm.some((q) => q.c === c.id) ? h('a.at-btn.pri', { href: `#/atelier/${m.id}/qcm/serie/${c.id}` }, 'QCM sur ce chapitre') : null,
    m.exos.some((x) => x.c === c.id) ? h('a.at-btn', { href: `#/atelier/${m.id}/exos/${m.exos.find((x) => x.c === c.id).id}` }, 'Exercices') : null,
    ...docs(own)] : [];
  const article = h('article.at-prose', h('h1', c.nom), c.phrase ? h('p.at-lead', { html: c.phrase }) : null, act.length ? h('div.at-row', act) : null,
    c.sections.map((s) => h('section', { id: `s-${s.id}` }, s.titre ? h('h2', s.no ? h('span.n', s.no) : null, h('span', { html: s.titre })) : null, h('div', { html: s.html }), c.annexe ? null : mark(s))),
    h('div.at-row.at-bottom', prev ? h('a.at-btn', { href: `#/atelier/${m.id}/cours/${prev.id}` }, `Avant : ${prev.nom}`) : null, next ? h('a.at-btn.pri', { href: `#/atelier/${m.id}/cours/${next.id}` }, `Suite : ${next.nom}`) : null));
  const el = h('div.at-course', toc, article);
  const go = (sid, smooth) => { article.querySelector(`#s-${CSS.escape(sid)}`)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' }); history.replaceState(history.state, '', `#/atelier/${m.id}/cours/${c.id}/${sid}`); };
  let spy = null;
  return {
    title: c.nom, el, keepScroll: false,
    mounted() {
      sketches(article, m.id).then(() => { if (sec) go(sec); });
      if (sec) requestAnimationFrame(() => go(sec));
      spy = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { toc.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); toc.querySelector(`[data-s="${e.target.id.slice(2)}"]`)?.classList.add('on'); } }, { rootMargin: '-10% 0px -75% 0px' });
      article.querySelectorAll('section').forEach((x) => spy.observe(x));
    },
    destroy: () => spy?.disconnect(),
  };
}
export { fill, strip };
