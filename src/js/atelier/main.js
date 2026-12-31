// The atelier: exercises for every matière. app.js loads this file the first time
// #/atelier is opened, then hands it every address that starts with it.
import { h, fill, remember, common, record, daysLeft, plural, save } from './core.js';
import { loadIndex, loadMatiere } from './data.js';
import { matiereEmoji, matieres, cssColor } from '../data.js';
import { home } from './views/home.js';
import { session } from './views/session.js';
import { qcmHome, series, mock } from './views/qcm.js';
import { writtenList, written } from './views/written.js';
import { schemaList, schema } from './views/schemas.js';
import { exoList, exo } from './views/exos.js';
import { labList, lab } from './views/labs.js';
import { codeList, code } from './views/code.js';
import { examList, exam } from './views/exams.js';
import { outputList, output } from './views/outputs.js';
import { courseList, chapter } from './views/course.js';
import { mistakes } from './views/mistakes.js';
import { cards } from './views/cards.js';

const TABS = [
  ['', 'Séance', () => true],
  ['cours', 'Cours', (m) => m.cours.length],
  ['qcm', 'QCM', (m) => m.qcm.length],
  ['exos', 'Exercices', (m) => m.exos.length],
  ['labo', 'Labo', (m) => m.labos.length],
  ['code', (m) => m.codeCourt || 'Code', (m) => m.code.length],
  ['sorties', 'Affichages', (m) => m.sorties?.length],
  ['ecrit', 'Rédaction', (m) => m.textes.length + m.tableaux.length],
  ['schemas', 'Schémas', (m) => m.schemas.length],
  ['cartes', 'Cartes', (m) => m.cartes.length],
  ['examens', 'Examens', (m) => m.examens.length + m.blancs.length],
  ['erreurs', 'Erreurs', () => true],
];
const VIEWS = {
  '': (m) => session(m),
  cours: (m, c, sec) => (c ? chapter(m, c, sec) : courseList(m)),
  qcm: (m, k, x) => (k === 'serie' ? series(m, x) : k === 'blanc' ? mock(m, x) : qcmHome(m)),
  exos: (m, id) => (id ? exo(m, id) : exoList(m)),
  labo: (m, id) => (id ? lab(m, id) : m.labos.length === 1 ? lab(m, m.labos[0].id) : labList(m)),
  code: (m, id, n) => (id ? code(m, id, n) : codeList(m)),
  sorties: (m, id) => (id ? output(m, id) : outputList(m)),
  ecrit: (m, id) => (id ? written(m, id) : writtenList(m)),
  schemas: (m, id, mode) => (id ? schema(m, id, mode) : schemaList(m)),
  cartes: (m) => cards(m),
  examens: (m, id) => (id ? exam(m, id) : examList(m)),
  erreurs: (m) => mistakes(m),
};
// Where "reprendre" can send the student back to.
const RESUME = new Set(['cours', 'exos', 'labo', 'code', 'sorties', 'ecrit', 'schemas', 'examens']);

// `alive`: false once the student has gone elsewhere while this was loading. The page
// then belongs to someone else: a late atelier must not cover it.
export async function mountAtelier(view, { title, alive }) {
  await styles();
  if (!alive()) return null;
  const nav = h('nav.at-tabs', { 'aria-label': 'Activités' });
  const head = h('header.at-head');
  const body = h('div.at-body');
  const root = h('div.at', head, body);
  let current = null;
  let shown = null;
  let token = 0;

  function paintHead(m, tab) {
    if (!m) { head.hidden = true; shown = null; return; }
    head.hidden = false;
    if (shown !== m.id) {
      shown = m.id;
      const v = matieres.get(m.id);
      fill(nav, TABS.filter((t) => t[2](m)).map(([id, t]) => h('a', { href: `#/atelier/${m.id}${id ? `/${id}` : ''}`, data: { t: id } }, typeof t === 'function' ? t(m) : t)));
      fill(head, h('a.at-m', { href: `#/m/${m.id}`, title: 'Voir les cours de cette matière' }, h('span.at-code', matiereEmoji(v)), h('span', m.nom)), nav);
    }
    for (const a of nav.children) {
      const on = a.dataset.t === tab;
      if (on) { a.setAttribute('aria-current', 'page'); a.scrollIntoView({ block: 'nearest', inline: 'center' }); } else a.removeAttribute('aria-current');
    }
  }

  async function navigate(path) {
    const mine = ++token;
    const [id = '', tab = '', a, b] = path.replace(/^\/atelier\/?/, '').split('/').map(decodeURIComponent);
    let out;
    let m = null;
    try {
      const index = await loadIndex();
      if (id && !index.some((x) => x.id === id)) out = { el: h('div.at-page', h('h1', 'Pas encore d’atelier ici'), h('p.at-soft', matieres.has(id) ? `Aucun support n’a été reçu pour ${matieres.get(id).name}, il n’y a donc rien à travailler.` : 'Cette matière n’existe pas.'), h('div.at-row', h('a.at-btn.pri', { href: '#/atelier' }, 'Toutes les matières'))) };
      else if (id) {
        if (current?.m !== id && !root.querySelector('.at-load')) body.classList.add('at-wait');
        m = await loadMatiere(id);
        if (mine !== token) return;
        current?.destroy?.();
        current = null;
        out = await (VIEWS[tab] || VIEWS[''])(m, a, b);
      } else {
        current?.destroy?.();
        current = null;
        out = await home(index);
      }
    } catch (e) {
      console.error(e);
      addEventListener('online', () => { if (mine === token) navigate(path); }, { once: true });
      out = { el: h('div.at-page', h('h1', 'Cette page n’a pas pu s’ouvrir'), h('p.at-soft', navigator.onLine === false ? 'Tu es hors ligne. Une matière s’ouvre sans réseau dès qu’elle a été ouverte une fois avec.' : e.message), h('div.at-row', h('button.at-btn.pri', { onclick: () => navigate(path) }, 'Réessayer'))) };
    }
    if (mine !== token) { out.destroy?.(); return; }
    current = { ...out, m: id };
    root.style.setProperty('--c', m ? cssColor(m.couleur) : 'var(--accent)');
    root.classList.toggle('at-full', Boolean(out.full));
    view.classList.toggle('full', Boolean(out.full));
    paintHead(m, VIEWS[tab] ? tab : '');
    body.classList.remove('at-wait');
    fill(body, out.el);
    out.mounted?.();
    if (!out.keepScroll) view.scrollTop = 0;
    if (m) {
      remember(m);
      if (a && RESUME.has(tab) && out.title) { common.dernier = { h: `#${path}`, t: out.title, m: id }; record(id).dernier = { h: `#${path}`, t: out.title }; save(''); save(id); }
    }
    title(id || null, out.title ? out.title : m ? 'Atelier' : 'Atelier');
  }

  view.replaceChildren(root);
  const again = () => navigate(location.hash.slice(1).split('?')[0]);
  root.addEventListener('at-again', again);
  return {
    navigate,
    destroy() {
      token += 1;
      current?.destroy?.();
      view.classList.remove('full');
    },
  };
}
// Draws the page again from nothing ("recommencer").
export const again = () => document.querySelector('.at')?.dispatchEvent(new Event('at-again'));

let css = null;
function styles() {
  css ??= new Promise((ok) => {
    const v = new URL(import.meta.url).search;
    const l = h('link', { rel: 'stylesheet', href: `css/atelier.css${v}`, onload: ok, onerror: ok });
    document.head.append(l);
  });
  return css;
}

export { daysLeft, plural };
