import { vault, items, itemsOf, typeOf, matieres, cssColor, matiereEmoji, badge, progress, recent } from '../data.js';
import { stats, mountTimer } from '../pomodoro.js';
import { icon } from '../icons.js';
import { esc, store, today } from '../util.js';
import { enhance } from '../enhance.js';
import { collab, contribTitle } from '../collab.js';
import { ago, nodeLabel } from '../contribs.js';
import { mountTodos, mountStats } from './study.js';
import { newTag } from '../annonce.js';

function activityRows() {
  const list = collab.latest(8).filter((n) => matieres.has(n.matiere));
  if (!list.length) return '<p class="empty small">Ouvre un cours et ajoute une note ou un lien : toute la classe le verra ici.</p>';
  return list.map((n) => {
    const m = matieres.get(n.matiere);
    return `<a class="row" href="#/a/${n.id}" style="--c:var(--${m.color})">
      <span class="row-icon">${icon(n.kind === 'lien' ? 'link' : 'message')}</span>
      <span class="row-main"><span class="row-title">${esc(contribTitle(n))}</span><span class="row-sub">${esc(n.author || 'anonyme')} · ${ago(n.created)} · ${esc(m.name)} › ${esc(nodeLabel(n.parent))}</span></span>
      ${n.pending ? `<span class="ct-wait">${icon('clock')}</span>` : ''}
    </a>`;
  }).join('');
}

export const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? 'Bonne nuit' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
};

// Days in a row with at least one pomodoro (today still counts as "in progress").
function streak() {
  const all = stats.all();
  const d = new Date();
  if (!all[today(d)]?.count) d.setDate(d.getDate() - 1);
  let n = 0;
  while (all[today(d)]?.count) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

// A matière as a tile: its code, what's inside, how far you are, lit in its own color.
export function matiereCard(m) {
  const list = itemsOf(m);
  const done = progress.count(m.items);
  const counts = vault.types.map((t) => [t, list.filter((i) => i.type === t.id).length]).filter(([, n]) => n);
  const prof = m.prof && !/compl[ée]ter/i.test(m.prof) ? m.prof : '';
  return `<a class="m-card spot ${list.length ? '' : 'empty-m'}" href="#/m/${m.id}" style="--c:${cssColor(m.color)}">
    <span class="m-top"><span class="m-icon">${matiereEmoji(m)}</span>${m.index < 9 ? `<span class="m-num">alt ${m.index + 1}</span>` : ''}</span>
    <h3>${esc(m.name)}</h3>
    ${prof ? `<p class="m-prof">${esc(prof)}</p>` : ''}
    <div class="m-counts">${counts.map(([t, n]) => `<span class="badge t-${t.id}">${n} ${esc(n > 1 ? t.plural : t.label)}</span>`).join('') || '<span class="muted small">pas encore de documents</span>'}</div>
    <div class="m-foot"><div class="progress"><span style="width:${list.length ? (done / list.length) * 100 : 0}%"></span></div><small>${done}/${list.length}</small></div>
  </a>`;
}

export const itemRow = (it) => {
  const m = matieres.get(it.matiere);
  return `<a class="row" href="#/n/${it.id}" style="--c:var(--${typeOf(it).color})">
    <span class="row-icon">${icon(typeOf(it).icon)}</span>
    <span class="row-main"><span class="row-title">${esc(it.title)}</span><span class="row-sub">${m ? esc(m.name) : 'Général'}</span></span>
    ${badge(it)}
    ${progress.has(it.id) ? `<span class="row-done">${icon('tick')}</span>` : ''}
  </a>`;
};

export function renderHome(view) {
  const name = store.get('name', '');
  const day = stats.day();
  const total = vault.items.length;
  const done = progress.count(vault.items.map((i) => i.id));
  const notes = vault.items.filter((i) => i.kind === 'note').length;
  const history = recent.list().slice(0, 5).map((id) => items.get(id));
  const latest = [...vault.items].sort((a, b) => (b.date ?? b.updated).localeCompare(a.date ?? a.updated)).slice(0, 5);
  const days = streak();
  const date = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const pct = total ? Math.round((done / total) * 100) : 0;
  const practice = vault.matieres.filter((m) => m.atelier).length;
  view.innerHTML = `<div class="page dash">
    ${practice ? `<a class="atelier-cta" href="#/atelier">
      <span class="atelier-cta-icon">${icon('target')}</span>
      <span class="atelier-cta-text"><strong>L’Atelier ${newTag()}</strong><span>Entraîne-toi sur ${practice} matières : QCM, exercices, labos et examens blancs, corrigés sur place.</span></span>
      <span class="atelier-cta-go">S’entraîner</span>
    </a>` : ''}
    <section class="hero spot">
      <div class="hero-main">
        <p class="eyebrow"><span class="eyebrow-dot"></span>${esc(date.charAt(0).toUpperCase() + date.slice(1))}</p>
        <h1 class="hello">${greeting()}, <span class="name" contenteditable="plaintext-only" spellcheck="false" title="Clique pour changer ton prénom">${esc(name || 'toi')}</span></h1>
        <p class="lead">${esc(vault.site.description ?? '')}</p>
        <div class="dash-actions">
          <a class="btn primary" href="#/etude">${icon('coffee')} Salle d'étude</a>
          <button class="btn" data-launch>${icon('search')} Chercher <span class="kbd">/</span></button>
          <a class="btn" href="#/graph">${icon('graph')} Graphe</a>
        </div>
      </div>
      <div class="hero-side">
        <div class="big-ring" style="--p:${total ? done / total : 0}" role="img" aria-label="${pct} % du programme vu"><div><b>${pct}<small>%</small></b><span>du programme vu</span><em>${done} / ${total}</em></div></div>
      </div>
    </section>

    <section class="stats-row">
      <div class="stat spot" style="--c:var(--red)"><span class="stat-icon">${icon('timer')}</span><div><b>${day.count}</b><span>pomodoro${day.count > 1 ? 's' : ''} aujourd'hui${day.minutes ? ` · ${day.minutes} min` : ''}</span></div></div>
      <div class="stat spot" style="--c:var(--peach)"><span class="stat-icon">${icon('flame')}</span><div><b>${days}</b><span>jour${days > 1 ? 's' : ''} d'affilée</span></div></div>
      <div class="stat spot" style="--c:var(--green)"><span class="stat-icon">${icon('book')}</span><div><b>${vault.matieres.length}</b><span>matières</span></div></div>
      <div class="stat spot" style="--c:var(--sky)"><span class="stat-icon">${icon('sticky')}</span><div><b>${notes}</b><span>fiches · ${total - notes} PDF</span></div></div>
    </section>

    <div class="bento">
      <section class="tile tile-focus spot"><h2 class="tile-h">${icon('target')} Focus</h2><div class="timer-host"></div></section>
      <section class="tile tile-todo spot"><h2 class="tile-h">${icon('pen')} À faire</h2><div class="todo-host"></div></section>
      <section class="tile tile-week spot"><h2 class="tile-h">${icon('chart')} Ma semaine</h2><div class="stats-host"></div></section>
    </div>

    <h2 class="section-h">${icon('notebook')} Mes matières <span class="count">${vault.matieres.length}</span></h2>
    <div class="m-grid">${vault.matieres.map(matiereCard).join('') || '<p class="empty">Ajoute un dossier par matière dans <code>content/</code>.</p>'}</div>

    <div class="home-cols">
      <section class="tile" style="--c:var(--accent)"><h2 class="tile-h">${icon('reset')} Reprendre</h2><div class="rows">${history.map(itemRow).join('') || '<p class="empty small">Les notes que tu ouvres apparaîtront ici.</p>'}</div></section>
      <section class="tile" style="--c:var(--yellow)"><h2 class="tile-h">${icon('sparkles')} Nouveautés</h2><div class="rows">${latest.map(itemRow).join('')}</div></section>
      ${collab.enabled ? `<section class="tile home-activity" style="--c:var(--pink)"><h2 class="tile-h">${icon('users')} Activité de la classe <span class="count live-count"></span></h2><div class="rows activity-rows">${activityRows()}</div></section>` : ''}
    </div>

    ${vault.home?.html ? `<section class="card prose home-note">${vault.home.html}</section>` : ''}
  </div>`;

  enhance(view.querySelector('.home-note') ?? view, { depth: 1 });
  const offs = [
    mountTimer(view.querySelector('.timer-host'), { compact: true }),
    mountStats(view.querySelector('.stats-host')),
  ];
  mountTodos(view.querySelector('.todo-host'));

  const rows = view.querySelector('.activity-rows');
  if (rows) {
    let t = null;
    const paint = () => {
      rows.innerHTML = activityRows();
      const c = view.querySelector('.live-count');
      c.textContent = collab.state === 'online' && collab.online.total ? `${collab.online.total} en ligne` : '';
    };
    paint();
    const later = () => {
      clearTimeout(t);
      t = setTimeout(paint, 300);
    };
    offs.push(collab.events.on(later), collab.status.on(later), () => clearTimeout(t));
  }
  const nameEl = view.querySelector('.name');
  nameEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      nameEl.blur();
    }
  });
  nameEl.addEventListener('blur', () => {
    const value = nameEl.textContent.trim().slice(0, 30);
    store.set('name', value);
    nameEl.textContent = value || 'toi';
  });
  return () => offs.forEach((off) => off?.());
}
