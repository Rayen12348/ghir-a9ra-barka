// The guides' hand-drawn figures: <svg class="sk" data-n="name">, drawn by rough.js in the page.
import { h } from './core.js';

const SETS = {
  'big-data': () => import('./croquis/big-data.js'),
  'machine-learning': () => import('./croquis/machine-learning.js'),
  'analyse-de-donnees-avec-r': () => import('./croquis/analyse-de-donnees-avec-r.js'),
  'securite-informatique': () => import('./croquis/securite-informatique.js'),
  iot: () => import('./croquis/iot.js'),
  'soa-et-services-web': () => import('./croquis/soa-et-services-web.js'),
  'virtualisation-et-cloud': () => import('./croquis/virtualisation-et-cloud.js'),
  'developpement-mobile': () => import('./croquis/developpement-mobile.js'),
  entreprenariat: () => import('./croquis/entreprenariat.js'),
  'environnement-professionnel': () => import('./croquis/environnement-professionnel.js'),
  'applications-reparties': () => import('./croquis/applications-reparties.js'),
};
let rough = null;
const loadRough = () => (rough ??= new Promise((ok, ko) => document.head.append(h('script', { src: 'vendor/atelier/rough.js', onload: ok, onerror: () => ko(new Error('rough.js')) }))));

export async function sketches(root, id) {
  const all = [...root.querySelectorAll('svg.sk:not([data-ok])')];
  if (!all.length || !SETS[id]) return;
  for (const v of all) v.dataset.ok = '';
  try {
    const [set] = await Promise.all([SETS[id](), loadRough(), document.fonts.load('600 20px Caveat'), document.fonts.load('700 20px Caveat')]);
    all.forEach((v, i) => { try { if (!set.dessiner(v, i)) v.closest('figure')?.remove(); } catch (e) { console.error(v.dataset.n, e); v.closest('figure')?.remove(); } });
  } catch (e) { console.error(e); }
}
