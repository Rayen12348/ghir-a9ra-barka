// Flash cards: say the answer out loud, turn the card, tell whether you knew it.
import { h, fill, record, answered, isDue, shuffle, plural } from '../core.js';
import { sketches } from '../sketches.js';

export function cards(m) {
  const R = record(m.id).cartes;
  const el = h('div.at-page.narrow');
  let chap = null;
  let queue = [];
  let i = 0;
  let known = 0;
  let open = false;
  const start = (c) => {
    chap = c;
    const pool = m.cartes.filter((x) => !c || x.c === c);
    const d = pool.filter((x) => isDue(R[x.id]));
    const n = pool.filter((x) => !R[x.id]);
    queue = [...shuffle(d), ...shuffle(n), ...shuffle(pool.filter((x) => R[x.id] && !d.includes(x)))].slice(0, 20);
    i = 0;
    known = 0;
    draw();
  };
  const menu = () => fill(el, h('header.at-title', h('h1', 'Cartes'), h('p', 'Dis la réponse à voix haute, retourne la carte, puis dis si tu la savais. Celles que tu rates reviennent.')),
    h('ul.at-lines', [null, ...m.chapitres.filter((c) => m.cartes.some((x) => x.c === c.id))].map((c) => { const l = m.cartes.filter((x) => !c || x.c === c.id); const ok = l.filter((x) => (R[x.id]?.b || 0) >= 2).length; return h('li', h('div', h('button.t.at-as-link', { onclick: () => start(c?.id) }, c ? c.nom : 'Toutes les cartes')), h('span.at-state', `${ok} sues sur ${l.length}`)); })));
  const answer = (ok) => { answered(m, queue[i].id, ok, 'cartes'); if (ok) known += 1; else if (queue.filter((x) => x === queue[i]).length < 3) queue.push(queue[i]); i += 1; open = false; draw(); };
  function draw() {
    if (i >= queue.length) { fill(el, h('h1', `${plural(known, 'carte sue', 'cartes sues')}`), h('div.at-row', h('button.at-btn.pri', { onclick: () => start(chap) }, 'Encore'), h('button.at-btn', { onclick: menu }, 'Choisir un chapitre'))); return; }
    const c = queue[i];
    fill(el, h('div.at-h', h('button.at-back.at-as-link', { onclick: menu }, 'Cartes'), h('span.at-soft', `${i + 1} sur ${queue.length}`)),
      h('div.at-flash' + (open ? '.open' : ''), h('p.at-chap', m.chap[c.c].nom), h('p.r', { html: c.r }), open ? h('div.v.at-prose', { html: c.v }) : null),
      h('div.at-row', open ? [h('button.at-btn.pri', { onclick: () => answer(true) }, 'Je savais'), h('button.at-btn', { onclick: () => answer(false) }, 'À revoir')] : h('button.at-btn.pri', { onclick: turn }, 'Retourner'), h('span.at-soft.at-keys', open ? 'O : je savais, N : à revoir' : 'Espace pour retourner')));
    if (open) sketches(el, m.id);
  }
  function turn() { open = true; draw(); }
  const press = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || !queue.length || i >= queue.length || e.target.closest?.('input, textarea')) return; const k = e.key.toLowerCase(); if (!open && k === ' ') { e.preventDefault(); e.stopPropagation(); turn(); } else if (open && (k === 'o' || k === 'n')) { e.preventDefault(); e.stopPropagation(); answer(k === 'o'); } };
  addEventListener('keydown', press, true);
  menu();
  return { title: 'Cartes', el, destroy: () => removeEventListener('keydown', press, true) };
}
