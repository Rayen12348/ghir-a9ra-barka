import { esc } from '../util.js';
import { icon } from '../icons.js';

export function notFound(view, message = 'Cette page n’existe pas.') {
  view.innerHTML = `<div class="page center">
    <span class="lost-icon">${icon('logo')}</span>
    <p class="hand">page blanche…</p>
    <h1>Introuvable</h1>
    <p class="muted">${esc(message)}</p>
    <a class="btn primary" href="#/">retour au tableau de bord</a>
  </div>`;
}
