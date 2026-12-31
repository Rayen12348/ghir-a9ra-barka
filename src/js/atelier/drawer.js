// A panel on the right with the course, opened from an exercise without leaving it.
import { h, fill, plain, strip } from './core.js';
import { sketches } from './sketches.js';

let open = null;
export function closeCourse() { open?.(); open = null; }

// The section of the course that shares the most words with a question.
export function bestSection(m, chap, q) {
  const c = m.cours.find((x) => x.id === chap);
  if (!c) return null;
  const words = new Set(plain(strip(`${q.q} ${q.e || ''} ${[].concat(q.o || []).filter((_, i) => [].concat(q.a).includes(i)).join(' ')}`)).split(/[^a-z0-9$]+/).filter((w) => w.length > 3));
  let best = c.sections[0];
  let top = -1;
  for (const sec of c.sections) {
    const t = plain(strip(sec.html));
    const title = plain(strip(sec.titre));
    let n = 0;
    for (const w of words) n += (t.includes(w) ? 1 : 0) + (title.includes(w) ? 2 : 0);
    if (n > top) { top = n; best = sec; }
  }
  return best;
}
export function findSection(m, ref) {
  for (const c of m.cours) {
    if (c.id === ref) return { c, sec: c.sections[0] };
    const sec = c.sections.find((x) => x.id === ref);
    if (sec) return { c, sec };
  }
  return null;
}

export function openCourse(m, ref, { find = null } = {}) {
  closeCourse();
  let at = findSection(m, ref) || { c: m.cours[0], sec: m.cours[0].sections[0] };
  if (find && at.c.id === ref) at = { c: at.c, sec: bestSection(m, ref, find) || at.sec };
  const last = document.activeElement;
  const body = h('div.at-drawer-b.at-prose');
  const pick = h('select', { 'aria-label': 'Section', onchange: () => show(at.c.sections[pick.value]) });
  const link = h('a.at-link', { href: '#' }, 'Ouvrir la page');
  const show = (sec) => {
    pick.value = at.c.sections.indexOf(sec);
    link.href = `#/atelier/${m.id}/cours/${at.c.id}/${sec.id}`;
    fill(body, h('h2', { html: sec.titre || at.c.nom }), h('div', { html: sec.html }));
    body.scrollTop = 0;
    sketches(body, m.id);
  };
  fill(pick, at.c.sections.map((x, i) => h('option', { value: i }, strip(x.titre || at.c.nom))));
  const el = h('aside.at-drawer', { 'aria-label': 'Cours', style: { '--c': getComputedStyle(document.querySelector('.at')).getPropertyValue('--c') } }, h('header', pick, link, h('button.at-btn.small', { onclick: closeCourse }, 'Fermer')), body);
  const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeCourse(); } };
  const leave = () => closeCourse();
  document.body.append(el);
  addEventListener('keydown', esc, true);
  addEventListener('hashchange', leave);
  open = () => { el.remove(); removeEventListener('keydown', esc, true); removeEventListener('hashchange', leave); last?.focus?.({ preventScroll: true }); };
  show(at.sec);
  el.querySelector('button').focus();
}
