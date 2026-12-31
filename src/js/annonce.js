// The announcement of a big change to the site: shown once per browser, on entering.
// For the next one, change ID and the text; everyone sees it again.
// (The documents each push brings are announced by news.js, without writing anything.)
import { icon } from './icons.js';
import { go, store } from './util.js';

const ID = 'atelier-2027';
const n = (x) => x.toLocaleString('fr-FR');

// How much there is to practise on, counted from the atelier itself.
async function figures() {
  try {
    const list = await (await fetch('data/atelier/index.json', { signal: AbortSignal.timeout(4000) })).json();
    const sum = (f) => list.reduce((a, m) => a + (f(m) || 0), 0);
    return { qcm: sum((m) => m.n.qcm), exos: sum((m) => m.n.exos), labos: sum((m) => m.labos.length), examens: sum((m) => m.n.examens) };
  } catch {
    return null; // slow or no network: the same lines, without the numbers
  }
}

export async function startAnnonce() {
  if (store.get('annonce', null) === ID) return;
  const seen = () => store.set('annonce', ID);
  const inside = () => location.hash.startsWith('#/atelier');
  if (inside()) return seen();
  const f = await figures();
  if (inside()) return seen(); // already found it while this was loading
  const line = (i, count, one, text) => `<li>${icon(i)}<div><b>${f ? `${n(count)} ` : ''}${f ? one : one.charAt(0).toUpperCase() + one.slice(1)}</b><span>${text}</span></div></li>`;
  const el = document.createElement('dialog');
  el.className = 'annonce';
  el.setAttribute('aria-labelledby', 'annonce-t');
  el.innerHTML = `
    <header class="annonce-top">
      <button class="annonce-x" data-close title="Fermer" aria-label="Fermer">${icon('x')}</button>
      <p>Nouvelle version du site</p>
      <h2 id="annonce-t">L’Atelier est ouvert</h2>
      <p>Tu peux maintenant t’entraîner sur chaque matière, et savoir tout de suite si tu as juste.</p>
    </header>
    <ul class="annonce-list">
      ${line('check', f?.qcm, 'questions', 'de QCM, corrigées tout de suite')}
      ${line('pen', f?.exos, 'exercices', 'avec d’autres valeurs à chaque essai')}
      ${line('target', f?.labos, 'labos', 'pour manipuler ce que dit le cours')}
      ${line('exam', f?.examens, 'examens', 'des vrais sujets et des examens blancs')}
    </ul>
    <footer class="annonce-foot">
      <button class="btn new-btn" data-open autofocus>${icon('target')} Ouvrir l’Atelier</button>
      <button class="btn" data-close>Plus tard</button>
      <small>Il reste dans le menu et sur l’accueil, en jaune.</small>
    </footer>`;
  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-open]')) { el.close(); go('#/atelier'); } else if (e.target === el || e.target.closest('[data-close]')) el.close();
  });
  el.addEventListener('keydown', (e) => e.stopPropagation()); // not the site's shortcuts behind it
  el.addEventListener('close', () => { seen(); el.remove(); });
  document.body.append(el);
  el.showModal();
}

// "nouveau" stays beside the atelier's links until it has been opened once.
export const atelierIsNew = () => !store.get('atelierOuvert', false);
export function atelierOpened() {
  if (!atelierIsNew()) return;
  store.set('atelierOuvert', true);
  document.querySelectorAll('.new-tag').forEach((t) => t.remove());
}
export const newTag = () => (atelierIsNew() ? '<em class="new-tag">nouveau</em>' : '');
