import { matieres, matiereEmoji, cssColor } from './data.js';
import { THEMES, ACCENTS, PAIR, applyTheme, current, themeEvents } from './themes.js';
import { mountPill, mountTimer } from './pomodoro.js';
import { icon } from './icons.js';
import { collab } from './collab.js';
import { songs, mountSongs } from './songs.js';
import { mountPresence, presencePanel } from './contribs.js';
import { esc, store, clamp } from './util.js';

const FONTS = [
  { id: 'sans', label: 'Geist', css: "'Geist', system-ui, sans-serif" },
  { id: 'serif', label: 'Literata', css: "'Literata', Georgia, serif" },
  { id: 'mono', label: 'Mono', css: "'Geist Mono', ui-monospace, monospace" },
];
const reading = { font: 'sans', size: 17, ...store.get('reading', {}) };

export function applyReading() {
  const root = document.documentElement.style;
  root.setProperty('--font-read', (FONTS.find((f) => f.id === reading.font) ?? FONTS[0]).css);
  root.setProperty('--reading-size', `${reading.size}px`);
  store.set('reading', reading);
}

let pop = null;
export function closePopover() {
  if (!pop) return;
  pop.cleanup?.();
  pop.el.remove();
  pop.anchor.classList.remove('open');
  pop = null;
}

function popover(anchor, build, cls = '') {
  const same = pop?.anchor === anchor;
  closePopover();
  if (same) return;
  const el = document.createElement('div');
  el.className = `pop ${cls}`;
  document.body.append(el);
  const cleanups = [];
  build(el, (fn) => fn && cleanups.push(fn));
  const r = anchor.getBoundingClientRect();
  el.style.top = `${r.bottom + 8}px`;
  el.style.left = `${clamp(r.right - el.offsetWidth, 8, window.innerWidth - el.offsetWidth - 8)}px`;
  anchor.classList.add('open');
  pop = { el, anchor, cleanup: () => cleanups.forEach((f) => f()) };
}

document.addEventListener('pointerdown', (e) => {
  if (pop && !pop.el.contains(e.target) && !pop.anchor.contains(e.target)) closePopover();
});

function pomoPanel(el, keep) {
  el.innerHTML = `<div class="pop-title">${icon('timer')} pomodoro</div><div class="timer-host"></div>
    <a class="btn sm ghost wide" href="#/etude">${icon('coffee')} ouvrir la salle d'étude</a>`;
  keep(mountTimer(el.querySelector('.timer-host'), { compact: true }));
  el.querySelector('a').addEventListener('click', closePopover);
}

// Music: the "chansons" panel plays any song right here (YouTube's embedded player, in the mini player).
function songsPanel(el, keep) {
  el.innerHTML = `<div class="pop-title">${icon('headphones')} chansons</div><div class="songs-host"></div>`;
  keep(mountSongs(el.querySelector('.songs-host'), { autofocus: true }));
}

function mountSongsButton(el) {
  const update = () => {
    const on = songs.active && songs.playing;
    el.classList.toggle('playing', on);
    el.innerHTML = on ? '<span class="eq"><i></i><i></i><i></i><i></i></span>' : icon('headphones');
  };
  update();
  songs.events.on(update);
}

// Opens the "chansons" panel (from the launcher, the mini player or the c key).
export function openSongs() {
  const b = document.querySelector('#bar .songs-btn');
  if (b && !b.classList.contains('open')) b.click();
}

function themePanel(el, keep) {
  const render = () => {
    el.innerHTML = `
      <div class="pop-title">${icon('palette')} thème</div>
      <div class="theme-list">${Object.entries(THEMES).map(([id, t]) => `
        <button class="theme-opt ${id === current.theme ? 'on' : ''}" data-theme="${id}" style="--bg:${t.c.base};--desk:${t.c.mantle};--fg:${t.c.text};--rule:${t.dark ? t.c.surface1 : t.c.surface2};--ink:${t.c[current.accent] ?? t.c.mauve};--ink2:${t.c[PAIR[current.accent] ?? 'blue']}">
          <span class="theme-prev"><i></i><i></i><i></i><i></i></span>
          <span class="theme-name">${esc(t.label)}<small>${t.dark ? 'sombre' : 'clair'}</small></span>
        </button>`).join('')}</div>
      <div class="pop-title">couleur d’accent</div>
      <div class="accent-list">${ACCENTS.map((c) => `<button class="accent-opt ${c === current.accent ? 'on' : ''}" data-accent="${c}" style="--c:var(--${c})" title="${c}"></button>`).join('')}</div>
      <div class="pop-title">${icon('book')} lecture</div>
      <div class="chips seg">${FONTS.map((f) => `<button class="chip ${f.id === reading.font ? 'on' : ''}" data-font="${f.id}" style="font-family:${f.css}">${f.label}</button>`).join('')}</div>
      <label class="vol-row">${icon('type')}<input type="range" min="14" max="22" step="1" value="${reading.size}" data-size><span class="muted small">${reading.size}px</span></label>`;
  };
  render();
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.theme) applyTheme(b.dataset.theme, current.accent);
    if (b.dataset.accent) applyTheme(current.theme, b.dataset.accent);
    if (b.dataset.font) {
      reading.font = b.dataset.font;
      applyReading();
      render();
    }
  });
  el.addEventListener('input', (e) => {
    if (e.target.dataset.size == null) return;
    reading.size = Number(e.target.value);
    applyReading();
    e.target.nextElementSibling.textContent = `${reading.size}px`;
  });
  keep(themeEvents.on(render));
}

export function mountBar(el, { onMenu, onSearch }) {
  el.innerHTML = `
    <button class="tb-btn" data-menu title="Afficher / masquer le menu (Ctrl B)">${icon('menu')}</button>
    <nav class="tb-crumb" aria-label="Où je suis"></nav>
    <button class="tb-search" data-search title="Rechercher (Ctrl K)">${icon('search')}<span class="tb-search-text">Rechercher un cours, une fiche, une action…</span><kbd class="hide-sm">Ctrl K</kbd></button>
    <div class="tb-tools">
      ${collab.enabled ? '<button class="mod live-pill" data-pop="live"></button>' : ''}
      <button class="mod pomo-pill" data-pop="pomo"></button>
      ${songs.enabled() ? '<button class="mod icon-mod songs-btn" data-pop="songs" title="Chansons : cherche et joue ce que tu veux, ici (c)"></button>' : ''}
      <button class="mod icon-mod" data-pop="theme" title="Thème et lecture">${icon('palette')}</button>
    </div>`;

  mountPill(el.querySelector('.pomo-pill'));
  if (collab.enabled) mountPresence(el.querySelector('.live-pill'));
  if (songs.enabled()) mountSongsButton(el.querySelector('.songs-btn'));

  const panels = { pomo: [pomoPanel, 'pop-pomo'], live: [presencePanel, 'pop-live'], songs: [songsPanel, 'pop-songs'], theme: [themePanel, 'pop-theme'] };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.pop) popover(b, ...panels[b.dataset.pop]);
    else if (b.hasAttribute('data-menu')) onMenu();
    else if (b.hasAttribute('data-search')) onSearch();
  });
}

// The top bar says where you are: the matière (with its color), then the page.
export function setWorkspace(id, title) {
  const crumb = document.querySelector('#bar .tb-crumb');
  const m = id && matieres.get(id);
  if (!crumb) return;
  const page = title && title !== m?.name ? `<span class="tb-sep">/</span><span class="tb-page">${esc(title)}</span>` : '';
  crumb.innerHTML = m
    ? `<a class="tb-m" href="#/m/${m.id}" style="--c:${cssColor(m.color)}"><span class="tb-dot">${matiereEmoji(m)}</span><span>${esc(m.name)}</span></a>${page}`
    : `<span class="tb-page">${esc(title || 'Tableau de bord')}</span>`;
}
