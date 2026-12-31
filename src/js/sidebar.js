import { vault, itemsOf, cssColor, matiereEmoji, progress } from './data.js';
import { icon } from './icons.js';
import { esc, store, relTime } from './util.js';
import { newTag } from './annonce.js';

let el;
let activePath = '';
const open = new Set(store.get('tree.open', []));
const closedTypes = new Set(store.get('tree.closedTypes', []));

const inAtelier = () => activePath === '/atelier' || activePath.startsWith('/atelier/');
// Where "Atelier" leads: the same activity when already there, else the matière being read.
export function atelierLink(id) {
  const [, , here, tab] = activePath.split('/');
  if (inAtelier()) return id ? `#/atelier/${id}${here && tab ? `/${tab}` : ''}` : '#/atelier';
  const m = id ?? (/^\/m\//.test(activePath) ? here : vault.items.find((i) => `/n/${i.id}` === activePath)?.matiere);
  return m && vault.matieres.some((x) => x.id === m && x.atelier) ? `#/atelier/${m}` : '#/atelier';
}
// The exercises of each matière, with how far the student is.
function practice() {
  const here = decodeURIComponent(activePath.split('/')[2] ?? '');
  return vault.matieres.filter((m) => m.atelier).map((m) => {
    const p = Math.round((store.get(`atelier.${m.id}`)?.maitrise ?? 0) * 100);
    return `<a class="tree-at ${m.id === here ? 'on' : ''}" href="${atelierLink(m.id)}" style="--c:${cssColor(m.color)}"><span class="tree-emoji">${matiereEmoji(m)}</span><span class="tree-m-name">${esc(m.name)}</span><span class="tree-count" title="Maîtrise">${p} %</span></a>`;
  }).join('');
}

function tree() {
  return vault.matieres.map((m) => {
    const list = itemsOf(m);
    const done = progress.count(m.items);
    const groups = vault.types.map((t) => [t, list.filter((i) => i.type === t.id)]).filter(([, l]) => l.length);
    const canvases = m.canvases.length > 1 ? m.canvases.slice(1) : [];
    return `<details class="tree-m" data-m="${m.id}" style="--c:${cssColor(m.color)}" ${open.has(m.id) ? 'open' : ''}>
      <summary><span class="chev">${icon('chevron')}</span><span class="tree-emoji">${matiereEmoji(m)}</span><a class="tree-m-name" href="#/m/${m.id}" data-path="/m/${m.id}">${esc(m.name)}</a><span class="tree-count" title="${done} vus sur ${list.length}">${list.length ? `${done}/${list.length}` : '—'}</span></summary>
      ${canvases.map((cid) => `<a class="tree-item canvas-link" href="#/c/${cid.slice(2)}" data-path="/c/${cid.slice(2)}">${icon('canvas')} ${esc(vault.canvases.find((c) => c.id === cid)?.title ?? '')}</a>`).join('')}
      ${groups.map(([t, l]) => `<details class="tree-t" data-key="${m.id}:${t.id}" ${closedTypes.has(`${m.id}:${t.id}`) ? '' : 'open'}>
        <summary style="--tc:var(--${t.color})"><span class="chev">${icon('chevron')}</span><span class="tree-t-dot"></span>${esc(t.plural)}<span class="tree-count">${l.length}</span></summary>
        ${l.map((it) => `<a class="tree-item ${progress.has(it.id) ? 'done' : ''}" href="#/n/${it.id}" data-path="/n/${it.id}" title="${esc(it.title)}"><span>${esc(it.title)}</span>${it.kind === 'pdf' ? '<small>pdf</small>' : ''}</a>`).join('')}
      </details>`).join('')}
      ${list.length ? '' : '<p class="tree-empty">rien pour le moment</p>'}
    </details>`;
  }).join('');
}

function render() {
  const scroll = el.querySelector('.side-scroll')?.scrollTop ?? 0;
  const general = vault.items.filter((i) => !i.matiere);
  const total = vault.items.length;
  const done = progress.count(vault.items.map((i) => i.id));
  el.innerHTML = `
    <a class="brand" href="#/" data-path="/">
      <span class="brand-mark">${icon('logo')}</span>
      <span class="brand-text"><b>${esc(vault.site.title)}</b>${vault.site.classe ? `<small>${esc(vault.site.classe)}</small>` : ''}</span>
    </a>
    <div class="side-scroll">
      <nav class="side-nav">
        <a class="side-link" href="#/" data-path="/">${icon('home')}<span>Tableau de bord</span><kbd>h</kbd></a>
        <a class="side-link side-atelier" href="${atelierLink()}" data-atelier>${icon('target')}<span>Atelier</span>${newTag()}<kbd>a</kbd></a>
        <a class="side-link" href="#/etude" data-path="/etude">${icon('coffee')}<span>Salle d'étude</span><kbd>e</kbd></a>
        <a class="side-link" href="#/graph" data-path="/graph">${icon('graph')}<span>Graphe</span><kbd>g</kbd></a>
        <button class="side-link" data-launch>${icon('search')}<span>Rechercher</span><kbd>/</kbd></button>
      </nav>
      <div class="side-title"><span>Mes matières</span><span class="side-title-n">${vault.matieres.length}</span></div>
      <div class="side-seg" role="group" aria-label="Ouvrir une matière dans"><a data-go="cours">Cours</a><a data-go="atelier">Atelier</a></div>
      <div class="tree tree-cours">${tree()}</div>
      <div class="tree tree-atelier" hidden></div>
      ${general.length ? `<div class="side-title"><span>Général</span></div><div class="tree">${general.map((it) => `<a class="tree-item flat" href="#/n/${it.id}" data-path="/n/${it.id}"><span>${esc(it.title)}</span></a>`).join('')}</div>` : ''}
    </div>
    <div class="side-foot">
      <div class="side-progress">
        <span>Ma progression</span><b>${total ? Math.round((done / total) * 100) : 0}%</b>
        <div class="progress"><span style="width:${total ? (done / total) * 100 : 0}%"></span></div>
      </div>
      <small>${icon('sparkles')} mis à jour ${relTime(vault.builtAt)}</small>
    </div>`;
  el.querySelector('.side-scroll').scrollTop = scroll;
  setActive(activePath, false);
}

export function setActive(path, reveal = true) {
  activePath = path;
  el.querySelectorAll('.active, .current').forEach((a) => a.classList.remove('active', 'current'));
  const at = inAtelier();
  const here = at ? decodeURIComponent(path.split('/')[2] ?? '') : null;
  el.querySelector('[data-atelier]').href = atelierLink();
  el.querySelector('[data-atelier]').classList.toggle('active', at);
  el.querySelector('.tree-cours').hidden = at;
  const box = el.querySelector('.tree-atelier');
  box.hidden = !at;
  if (at) box.innerHTML = practice();
  for (const a of el.querySelectorAll('[data-go]')) {
    a.classList.toggle('on', (a.dataset.go === 'atelier') === at);
    a.href = a.dataset.go === 'atelier' ? (at ? `#${path}` : atelierLink()) : at ? (here ? `#/m/${here}` : '#/') : `#${path}`;
  }
  const link = el.querySelector(`.side-scroll [data-path="${CSS.escape(path)}"]`);
  if (!link) return;
  link.classList.add('active');
  link.closest('.tree-m')?.classList.add('current');
  if (!reveal) return;
  for (let d = link.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
  link.scrollIntoView({ block: 'nearest' });
}

export function mountSidebar(host) {
  el = host;
  render();
  progress.events.on(render);
  el.addEventListener('toggle', (e) => {
    const d = e.target;
    if (d.dataset.m) {
      if (d.open) open.add(d.dataset.m);
      else open.delete(d.dataset.m);
      store.set('tree.open', [...open]);
    } else if (d.dataset.key) {
      if (d.open) closedTypes.delete(d.dataset.key);
      else closedTypes.add(d.dataset.key);
      store.set('tree.closedTypes', [...closedTypes]);
    }
  }, true);
  // A link inside <summary> should navigate without folding the matière.
  el.addEventListener('click', (e) => {
    const a = e.target.closest('summary a');
    if (!a) return;
    e.preventDefault();
    location.hash = a.getAttribute('href');
  });
}
