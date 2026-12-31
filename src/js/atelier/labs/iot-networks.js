// Six wireless networks and what they can carry: how far, how much, for how long on one battery.
import { page, panel, two, button, knob, tick, choice, challenges, table, h, s, fill, inline } from './kit.js';
import { num } from '../core.js';

// r, kbps: the course's table (p. 30). The rest is our own rough energy model (watts, joules).
const NET = {
  ble: { nom: 'Bluetooth LE', r: 100, kbps: () => 2000, idle: 1e-5, tx: .03, bps: 1e6, over: 5e-4, prix: 1, mur: 4, sel: 'très faible' },
  zigbee: { nom: 'Zigbee', r: 100, kbps: () => 250, idle: 3e-5, tx: .1, bps: 25e4, over: 3e-3, prix: 1.1, mur: 4, sel: 'faible' },
  wifi: { nom: 'Wi-Fi', r: 25, kbps: () => 1e6, idle: 1e-3, tx: 1, bps: 2e7, over: .3, prix: 2, mur: 1, sel: 'modérée' },
  lora: { nom: 'LoRaWAN', r: 1e4, kbps: (d) => 50 * (0.3 / 50) ** Math.max(0, Math.min(1, Math.log10(Math.max(d, 500) / 500) / Math.log10(20))), idle: 5e-6, tx: .13, bps: null, over: .01, prix: 1.2, mur: 3, sel: 'ultra-faible' },
  nbiot: { nom: 'NB-IoT', r: 1e4, kbps: (d) => 200 * .1 ** Math.max(0, Math.min(1, Math.log10(Math.max(d, 1000) / 1000))), idle: 1.5e-5, tx: .7, bps: null, over: .25, prix: 1.6, mur: 1.3, sel: 'très faible' },
  lte: { nom: 'LTE / 5G', r: 3e4, kbps: () => 1e5, idle: 1.5e-2, tx: 2, bps: 2e7, over: 1, prix: 3, mur: 2.5, sel: 'élevée' },
};
const SIZE = [[1, '1 octet'], [10, '10 octets'], [50, '50 octets'], [100, '100 octets'], [200, '200 octets'], [1e3, '1 ko'], [1e4, '10 ko'], [1e5, '100 ko'], [5e5, '500 ko']];
const EVERY = [[1, 'chaque seconde'], [10, 'toutes les 10 s'], [60, 'chaque minute'], [600, 'toutes les 10 min'], [3600, 'chaque heure'], [86400, 'une fois par jour']];
const LIFE = [[0, 'branché au courant'], [1, 'une pile, 1 an'], [5, 'une pile, 5 ans'], [10, 'une pile, 10 ans']];
const TASKS = [
  { id: 'sol', nom: 'Sondes de sol', t: 'Un champ. La passerelle est à la ferme, à 4 km. Humidité une fois par heure, et personne ne veut changer les piles.', d: 4000, size: 50, every: 3600, life: 5, best: 'lora' },
  { id: 'camera', nom: 'Caméra d’un magasin', t: 'Une image de surveillance continue, à 15 m de la box, près d’une prise.', d: 15, size: 5e5, every: 1, life: 0, best: 'wifi' },
  { id: 'lampes', nom: '60 ampoules', t: 'Tout un bâtiment, jusqu’à 300 m et plusieurs murs. Elles doivent s’allumer **dès qu’on appuie**.', d: 300, size: 10, every: 10, life: 0, mur: true, relais: 59, vite: true, best: 'zigbee' },
  { id: 'montre', nom: 'Montre et téléphone', t: 'Le rythme cardiaque, chaque minute, vers le téléphone dans la poche. Une petite pile bouton pour un an.', d: 2, size: 200, every: 60, life: 1, pile: .08, tel: true, best: 'ble' },
  { id: 'eau', nom: 'Compteurs d’eau', t: 'Toute une ville, un relevé par jour, compteurs **dans les caves**, 10 ans sans y toucher.', d: 6000, size: 100, every: 86400, life: 10, mur: true, best: 'nbiot' },
  { id: 'camion', nom: 'Camion de livraison', t: 'La vidéo de la route, en roulant dans tout le pays.', d: 8000, size: 4e5, every: 1, life: 0, mobile: true, best: 'lte' },
];
const FREE = { id: 'libre', nom: 'Mon idée', t: 'À toi : décris un objet avec les réglages, puis cherche son réseau.', d: 500, size: 100, every: 600, life: 5 };
const dist = (d) => (d >= 1000 ? `${num(d / 1000, 1)} km` : `${num(d, 0)} m`);
const rate = (k) => (k >= 1e6 ? `${num(k / 1e6, 1)} Gbps` : k >= 1000 ? `${num(k / 1000, 1)} Mbps` : k >= .1 ? `${num(k, 1)} kbps` : 'presque rien');
const span = (y) => (y >= 15 ? '15 ans et plus' : y >= 1 ? `${num(y, 1)} ans` : y * 365 >= 2 ? `${num(y * 365, 0)} jours` : `${num(y * 8760, 0)} heures`);

export function judge(k, q) {
  const n = NET[k]; const mesh = k === 'zigbee' && q.relais ? q.relais + 1 : 1; const reach = (n.r / (q.mur ? n.mur : 1)) * mesh;
  const kb = n.kbps(q.d); const need = (q.size * 8) / q.every / 1000; const bps = n.bps || kb * 1000;
  const perYear = n.idle * 31.5e6 + (31.5e6 / q.every) * (n.over + ((q.size * 8) / bps) * n.tx); const years = Math.min(15, (32400 * .8 * (q.pile || 1)) / perYear);
  const why = [];
  if (q.d > reach) why.push(`la portée : ${dist(reach)}${q.mur ? ' à travers les murs' : ''}, il faut ${dist(q.d)}`);
  if (need > kb) why.push(`le débit : ${rate(kb)}, il faut ${rate(need)}`);
  if (q.life && years < q.life) why.push(`la pile : ${span(years)}, il faut ${q.life} an${q.life > 1 ? 's' : ''}`);
  if (q.mobile && !['lte', 'nbiot'].includes(k)) why.push('le mouvement : loin de la passerelle, plus rien ; il faut un réseau d’opérateur');
  if (q.vite && ['lora', 'nbiot'].includes(k)) why.push('le délai : pour économiser, l’objet dort et n’écoute presque jamais');
  if (q.tel && k === 'zigbee') why.push('le téléphone : il n’a pas de radio Zigbee');
  return { k, n, reach, kb, need, years, why, ok: !why.length };
}
const bestOf = (q) => Object.keys(NET).map((k) => judge(k, q)).filter((r) => r.ok).sort((a, b) => a.n.prix - b.n.prix)[0];

export default async ({ m, lab, tabs }) => {
  let q = { ...TASKS[0] }; let net = null; let open = false; const got = new Set();
  const defis = challenges(m, lab, [...TASKS.map((t) => ({ id: t.id, t: `**${t.nom}** : trouve le réseau le plus adapté.`, ok: () => got.has(t.id) })), { id: 'triangle', t: 'Dans « Mon idée », invente un objet qu’**aucun** réseau ne peut servir. Relis le triangle impossible.', ok: () => q.id === 'libre' && !bestOf(q) }]);
  const W = 720; const H = 330; const O = [38, H / 2]; const R = (d) => 26 + (Math.log10(Math.max(1, d)) / Math.log10(2e4)) * 630; const back = (r) => 2e4 ** Math.max(0, Math.min(1, (r - 26) / 630));
  const svg = s('svg', { class: 'at-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'La carte, distances en échelle logarithmique' }); let angle = -.12;
  const story = h('p'); const verdict = h('div', { role: 'status' }); const compare = h('div');
  const pick = h('div.at-toolbar', { style: { gap: '7px', flexWrap: 'wrap' } }, TASKS.concat(FREE).map((t) => h('button.at-chip', { type: 'button', data: { k: t.id }, onclick: () => { q = { relais: 0, mur: false, mobile: false, ...t }; net = null; open = false; sync(); draw(); } }, t.nom)));
  const nets = choice(Object.entries(NET).map(([k, n]) => [k, n.nom]), null, (k) => { net = k; draw(); }); nets.el.style.flexWrap = 'wrap';
  const sel = (label, L, key) => { const e = h('select', { 'aria-label': label, onchange: () => { q[key] = +e.value; mine(); } }, L.map(([v, t]) => h('option', { value: v }, t))); return { el: h('label.at-field', h('label', h('span', label), e)), set: (v) => { e.value = v; } }; };
  const far = knob('Distance', { min: 0, max: 100, value: 0, show: (v) => dist(Math.round(back(26 + v * 6.3))) }, (v) => { q.d = Math.round(back(26 + v * 6.3)); mine(); });
  const size = sel('Un envoi pèse', SIZE, 'size'); const every = sel('Il part', EVERY, 'every'); const life = sel('Énergie', LIFE, 'life');
  const mur = tick('Murs épais ou sous-sol', false, (v) => { q.mur = v; mine(); }); const mob = tick('L’objet voyage loin', false, (v) => { q.mobile = v; mine(); }); const relais = knob('Autres objets Zigbee qui relaient', { min: 0, max: 60, value: 0 }, (v) => { q.relais = v; mine(); });
  function sync() { far.set(Math.round((R(q.d) - 26) / 6.3)); far.el.querySelector('output').textContent = dist(q.d); size.set(q.size); if (!SIZE.some(([v]) => v === q.size)) size.set(5e5); every.set(q.every); life.set(q.life); mur.set(!!q.mur); mob.set(!!q.mobile); relais.set(q.relais || 0); nets.set(net); }
  // As soon as a setting moves, it is no longer the mission as given.
  function mine() { if (q.id !== 'libre') { q = { ...q, id: 'libre', nom: 'Mon idée', t: 'Tu as changé la mission : c’est maintenant ton idée.', best: null }; open = false; } draw(); }
  svg.addEventListener('pointerdown', (e) => { if (!e.target.closest('[data-i]')) return; svg.setPointerCapture(e.pointerId); const mv = (x) => { const p = new DOMPoint(x.clientX, x.clientY).matrixTransform(svg.getScreenCTM().inverse()); const dx = p.x - O[0]; const dy = p.y - O[1]; angle = Math.max(-.32, Math.min(.32, Math.atan2(dy, Math.max(1, dx)))); q.d = Math.round(back(Math.hypot(dx, dy))); mine(); sync(); }; const up = () => { svg.removeEventListener('pointermove', mv); svg.removeEventListener('pointerup', up); }; svg.addEventListener('pointermove', mv); svg.addEventListener('pointerup', up); });
  function draw() {
    for (const b of pick.children) b.setAttribute('aria-pressed', String(b.dataset.k === q.id));
    story.innerHTML = inline(q.t); const r = net && judge(net, q); const [x, y] = [O[0] + Math.cos(angle) * R(q.d), O[1] + Math.sin(angle) * R(q.d)];
    fill(svg, r ? s('circle', { cx: O[0], cy: O[1], r: R(Math.min(r.reach, 2e4)), fill: 'var(--c)', opacity: .16 }) : null,
      [10, 100, 1000, 1e4].map((d) => [s('circle', { cx: O[0], cy: O[1], r: R(d), fill: 'none', class: 'gr' }), s('text', { x: O[0] + R(d) - 5, y: H - 8, 'text-anchor': 'end' }, dist(d))]).flat(),
      s('line', { x1: O[0], y1: O[1], x2: x, y2: y, stroke: r ? (r.ok ? 'var(--ok)' : 'var(--ko)') : 'var(--overlay0)', 'stroke-width': 3, 'stroke-dasharray': r?.ok ? null : '7 7' }),
      s('circle', { cx: O[0], cy: O[1], r: 14, fill: 'var(--c)' }), s('text', { x: 12, y: O[1] + 34 }, 'passerelle'),
      s('circle', { cx: x, cy: y, r: 13, fill: 'var(--peach)', 'data-i': 0, style: 'cursor:grab' }), s('text', { x, y: y - 21, 'text-anchor': x > 600 ? 'end' : 'middle', style: 'fill:var(--text);font-size:14px;font-weight:620' }, `${q.nom}, ${dist(q.d)}`));
    const best = bestOf(q); if (r?.ok && q.best && q.best === net) got.add(q.id);
    fill(verdict, !r ? h('p.at-soft', 'Choisis un réseau.') : h('div', h('p', { html: r.ok ? (best.k === net ? `<b>${r.n.nom} convient.</b> Il est aussi le moins cher de ceux qui conviennent.` : `<b>${r.n.nom} marcherait</b>, mais ${best.n.nom} suffit, pour moins cher. La règle : le réseau le plus simple qui répond au besoin.`) : `<b>${r.n.nom} ne convient pas.</b> Ce qui bloque :` }), r.ok ? null : h('ul', r.why.map((w) => h('li', w))), h('p.at-soft', `Portée ${dist(r.reach)}. Débit à cette distance ${rate(r.kb)}, besoin ${rate(r.need)}. Consommation ${r.n.sel}${q.life ? `, environ ${span(r.years)} sur la pile` : ''}.`)), h('div.at-row', button(open ? 'Cacher la comparaison' : 'Comparer les six', () => { open = !open; draw(); })));
    fill(compare, open ? table(['Réseau', 'Portée', 'Débit ici', 'Sur pile', 'Verdict'], Object.keys(NET).map((k) => { const j = judge(k, q); return [j.n.nom, dist(j.reach), rate(j.kb), span(j.years), j.ok ? (best.k === k ? '**le bon choix**' : 'possible') : j.why.map((w) => w.split(' :')[0]).join(', ')]; })) : null);
    defis.check();
  }
  sync(); draw();
  return { el: page({ lab, tabs }, panel('', pick), two([panel('', story, svg, h('p.at-soft', 'Déplace l’objet. Chaque cercle est dix fois plus loin que le précédent.'), nets.el), panel('Le verdict', verdict, compare)], [defis.el, panel('L’objet', far.el, size.el, every.el, life.el, mur.el, mob.el, relais.el), h('p.at-soft', 'Portées et débits : le tableau du cours (p. 30). La durée de la pile est un ordre de grandeur calculé par nous, pour deux piles AA.')])) };
};
