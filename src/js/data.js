import { store, emitter } from './util.js';
import { icon } from './icons.js';

export const vault = {};
export const items = new Map();
export const matieres = new Map();
export const types = new Map();
export const canvases = new Map();

export async function loadVault() {
  const res = await fetch('data/vault.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error(`data/vault.json → HTTP ${res.status}`);
  Object.assign(vault, await res.json());
  vault.types.forEach((t) => types.set(t.id, t));
  vault.matieres.forEach((m, i) => {
    m.index = i;
    matieres.set(m.id, m);
  });
  vault.items.forEach((i) => items.set(i.id, i));
  vault.canvases.forEach((c) => canvases.set(c.id, c));
}

// A document moved to another folder keeps its file name: the address it had before still finds it.
export function movedTo(id) {
  if (items.has(id)) return null;
  const parts = id.split('/');
  const found = [...items.keys()].filter((k) => k.startsWith(`${parts[0]}/`) && k.split('/').at(-1) === parts.at(-1));
  return found.length === 1 ? found[0] : null;
}

export const cssColor = (c) => (!c ? 'var(--accent)' : c.startsWith('#') ? c : `var(--${c})`);
export const typeOf = (item) => types.get(item.type) ?? types.get('autre');
export const matiereOf = (item) => matieres.get(item.matiere);
export const itemsOf = (m) => m.items.map((id) => items.get(id));

export function itemIcon(item) {
  if (item.kind === 'image') return icon('image');
  return icon(typeOf(item).icon);
}

export const badge = (item) => `<span class="badge t-${item.type}">${typeOf(item).label}${item.kind === 'pdf' ? ' · PDF' : ''}</span>`;
// A short code for a matière: its icon property, else an acronym (SOA, IoT) or the initials (ML, BD, A5).
const SMALL_WORDS = new Set(['de', 'des', 'du', 'et', 'avec', 'la', 'le', 'les', 'en', 'au', 'aux', 'à', 'd', 'l']);
export const matiereEmoji = (m) => {
  if (m.icon) return m.icon;
  const words = m.name.split(/[\s'’-]+/).filter((w) => w && !SMALL_WORDS.has(w.toLowerCase()));
  if (!words.length) return '?';
  if (/^[A-Z][A-Za-z]{1,3}$/.test(words[0]) && /[A-Z].*[A-Z]/.test(words[0])) return words[0];
  if (words.length === 1) return words[0].slice(0, 2).replace(/^./, (c) => c.toUpperCase());
  return (words[0][0] + words[1][0]).toUpperCase();
};

const htmlCache = new Map();
export function noteHtml(id) {
  if (!htmlCache.has(id)) {
    htmlCache.set(id, fetch(`data/html/${id}.html`).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.text();
    }));
  }
  return htmlCache.get(id);
}

let searchIndex;
export const loadSearch = () => (searchIndex ??= fetch('data/search.json').then((r) => r.json()).then((list) => new Map(list.map((e) => [e.id, e.text]))));

// Per-student progress, kept in this browser only.
export const progress = {
  done: new Set(store.get('done', [])),
  events: emitter(),
  has(id) {
    return this.done.has(id);
  },
  toggle(id) {
    if (this.done.has(id)) this.done.delete(id);
    else this.done.add(id);
    store.set('done', [...this.done]);
    this.events.emit(id);
  },
  count(ids) {
    return ids.filter((id) => this.done.has(id)).length;
  },
};

export const recent = {
  list: () => store.get('history', []).filter((id) => items.has(id)),
  push(id) {
    store.set('history', [id, ...store.get('history', []).filter((x) => x !== id)].slice(0, 12));
  },
};
