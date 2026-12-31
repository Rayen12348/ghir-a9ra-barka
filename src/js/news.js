// "Nouveau sur le site": a card after each push, listing the documents it brought.
//
//  - in a tab that was already open: data/news.json is checked every few minutes and
//    when the tab comes back to the front. After a newer push the page reloads by
//    itself, then shows the card. Someone in the middle of something (a PDF, a song, a
//    half written note…) gets the card with a "recharger" button instead, and the page
//    reloads once they are done or go to another page;
//  - on a later visit: what was pushed since the card was last closed.
//
// What each student has seen stays in their browser: `at`, everything up to that push,
// and `ids`, the documents opened one by one from the card since then.
import { vault, matieres } from './data.js';
import { icon } from './icons.js';
import { songs } from './songs.js';
import { pomodoro } from './pomodoro.js';
import { esc, store } from './util.js';

const EVERY = 3 * 60_000;
const DAY = 86_400_000;
const SHOWN = 4;

const time = (iso) => Date.parse(iso) || 0;
let seen = null;
let known = 0; // the most recent push this tab knows about
let waiting = null; // a push this tab still has to reload for
let lastCheck = 0;
let card = null;

function save(next) {
  seen = next;
  store.set('news', seen);
}

// New documents first, then the changed ones, the latest at the top.
function unseen(items) {
  return items
    .filter((i) => i.matiere && time(i.updated) > seen.at && !seen.ids.includes(i.id))
    .map((i) => ({ ...i, isNew: time(i.added) > seen.at }))
    .sort((a, b) => b.isNew - a.isNew || time(b.updated) - time(a.updated));
}

function close() {
  if (!card) return;
  const el = card;
  card = null;
  el.classList.add('out');
  setTimeout(() => el.remove(), 260);
}

// `stale`: this tab still runs the version from before the push.
function show(items, pushedAt, stale) {
  card?.remove();
  card = null;
  if (!items.length && !stale) return;
  const more = items.length - SHOWN;
  const el = document.createElement('section');
  el.className = 'news';
  el.setAttribute('role', 'status');
  el.innerHTML = `
    <div class="news-head">${icon('bell')}<span>${items.length ? 'Nouveau sur le site' : 'Le site a été mis à jour'}</span>
      <button class="icon-btn sm" data-close title="Fermer" aria-label="Fermer">${icon('x')}</button></div>
    ${items.length ? `<ul class="news-list">${items.slice(0, SHOWN).map((i) => `
      <li><a href="#/n/${esc(i.id)}" data-id="${esc(i.id)}"><b>${esc(i.title)}</b>
        <small><span class="${i.isNew ? 'is-new' : ''}">${i.isNew ? 'nouveau' : 'mis à jour'}</span> · ${esc(matieres.get(i.matiere)?.name ?? '')}</small></a></li>`).join('')}</ul>` : ''}
    ${more > 0 ? `<p class="news-more">et ${more} autre${more > 1 ? 's' : ''} document${more > 1 ? 's' : ''}</p>` : ''}
    ${stale ? '<button class="btn primary sm wide" data-reload>recharger la page</button>' : ''}`;
  const allSeen = () => save({ at: Math.max(seen.at, time(pushedAt)), ids: [] });
  el.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-id]');
    if (link) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return; // opened in another tab
      const left = items.filter((i) => i.id !== link.dataset.id);
      if (left.length) save({ ...seen, ids: [...seen.ids, link.dataset.id] });
      else allSeen();
      if (stale) {
        // This tab doesn't have the new document yet: load the new version on its page.
        e.preventDefault();
        history.pushState(null, '', link.getAttribute('href'));
        location.reload();
      } else show(left, pushedAt, false);
    } else if (e.target.closest('[data-reload]')) {
      allSeen();
      location.reload();
    } else if (e.target.closest('[data-close]')) {
      allSeen();
      close();
    }
  });
  document.body.append(el);
  card = el;
}

// Something a reload would cut off: a song, the timer (its chime needs a click on the
// page first), a video, or text not saved yet.
function working() {
  if ((songs.active && songs.playing) || pomodoro.running || document.fullscreenElement) return true;
  if ([...document.querySelectorAll('video, audio')].some((v) => !v.paused || (v.currentTime > 0 && !v.ended))) return true;
  if (document.querySelector('.pop, .launcher:not([hidden]), [data-busy]')) return true;
  return [...document.querySelectorAll('textarea, input, [contenteditable="true"]')].some((f) => f === document.activeElement
    || (f.isContentEditable ? f.textContent.trim() : !['range', 'checkbox', 'radio', 'button'].includes(f.type) && f.value !== f.defaultValue));
}

// A PDF or a page already scrolled: a reload would lose the place.
function reading() {
  if (!location.hash.startsWith('#/n/')) return false;
  const view = document.getElementById('view');
  return view.scrollTop > 150 || Boolean(view.querySelector('iframe, embed, object'));
}

// Once per push and per tab: if the old version comes back anyway (slow network, kept
// copy), the button stays but the page never reloads in a loop.
function autoReload() {
  try {
    if (sessionStorage.getItem('cozy.newsReload') === waiting) return false;
    sessionStorage.setItem('cozy.newsReload', waiting);
  } catch {
    return false;
  }
  location.reload();
  return true;
}

async function check() {
  if (waiting && !working() && !reading() && autoReload()) return;
  if (Date.now() - lastCheck < 30_000) return;
  lastCheck = Date.now();
  try {
    const res = await fetch('data/news.json', { cache: 'no-cache' });
    if (!res.ok) return;
    const news = await res.json();
    if (time(news.pushedAt) <= known) return;
    known = time(news.pushedAt);
    waiting = news.pushedAt;
    if (!working() && !reading() && autoReload()) return;
    show(unseen(news.items), news.pushedAt, true);
  } catch { /* offline, or the site is paused: next time */ }
}

export function startNews() {
  if (vault.site.dev || !vault.pushedAt) return;
  known = time(vault.pushedAt);
  seen = store.get('news', null);
  if (!seen) {
    // First time with this feature: the last two days for someone who already used the
    // site, nothing for a newcomer (everything is new to them).
    const regular = store.get('history', []).length > 0;
    save({ at: known - (regular ? 2 * DAY : 0), ids: [] });
  }
  show(unseen(vault.items), vault.pushedAt, false);
  setInterval(check, EVERY);
  // Going to another page is a good moment: that page opens in the new version.
  window.addEventListener('hashchange', () => waiting && !working() && autoReload());
  document.addEventListener('visibilitychange', check);
  // Closed in another tab of this browser: no need to close it here too.
  window.addEventListener('storage', (e) => {
    if (e.key !== 'cozy.news') return;
    seen = store.get('news', seen);
    if (card && !card.querySelector('[data-reload]')) show(unseen(vault.items), vault.pushedAt, false);
  });
}
