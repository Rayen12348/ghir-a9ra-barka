// Loads the atelier's content: a light index for every matière, then one file per matière opened.
import { matieres } from '../data.js';

let index = null;
const loaded = new Map();
const get = async (url) => {
  const r = await fetch(`data/atelier/${url}`);
  if (!r.ok) throw new Error(`${url} : HTTP ${r.status}`);
  return r.json();
};
export async function loadIndex() {
  index ??= get('index.json').then((l) => l.filter((m) => matieres.has(m.id)).map((m) => ({ ...m, nom: matieres.get(m.id).name, couleur: matieres.get(m.id).color })).sort((a, b) => matieres.get(a.id).index - matieres.get(b.id).index));
  return index;
}

// The exercises with changing numbers live in code, one file per matière.
const EXOS = {
  'big-data': () => import('./exos/big-data.js'),
  'machine-learning': () => import('./exos/machine-learning.js'),
  'analyse-de-donnees-avec-r': () => import('./exos/analyse-de-donnees.js'),
  'securite-informatique': () => import('./exos/securite.js'),
  iot: () => import('./exos/iot.js'),
  'virtualisation-et-cloud': () => import('./exos/cloud.js'),
  'developpement-mobile': () => import('./exos/mobile.js'),
  'applications-reparties': () => import('./exos/dar.js'),
  entreprenariat: () => import('./exos/entreprenariat.js'),
  'environnement-professionnel': () => import('./exos/environnement.js'),
  'soa-et-services-web': () => import('./exos/soa.js'),
};
export async function loadMatiere(id) {
  if (!loaded.has(id)) {
    loaded.set(id, (async () => {
      const [m, cours, exos] = await Promise.all([get(`${id}.json`), get(`${id}-cours.json`), EXOS[id]?.() ?? null]);
      const v = matieres.get(id);
      return Object.assign(m, { nom: v.name, couleur: v.color, cours, exos: exos?.default ?? [], byId: new Map(m.qcm.map((q) => [q.id, q])), chap: Object.fromEntries(m.chapitres.map((c) => [c.id, c])) });
    })());
    loaded.get(id).catch(() => loaded.delete(id));
  }
  return loaded.get(id);
}

// Recordings of real runs (DAR), loaded the first time one is shown.
const recordings = new Map();
export function films(id) {
  if (!recordings.has(id)) recordings.set(id, get(`${id}-films.json`).catch(() => { recordings.delete(id); return null; }));
  return recordings.get(id);
}
