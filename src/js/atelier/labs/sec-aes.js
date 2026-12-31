// DES from the inside: one round at a time, every table, and the avalanche.
import { page, panel, two, button, knob, choice, challenges, table, legend, h, s, fill } from './kit.js';
import { ascii, bytes, des, fromHex, hex, subkeys, T } from './sec-core.js';
import { rng } from '../core.js';

const group = (b, n) => b.join('').replace(new RegExp(`(.{${n}})(?=.)`, 'g'), '$1 ');
const diff = (a, b) => a.reduce((t, v, i) => t + (v ^ b[i]), 0);
export default async ({ m, lab, tabs }) => {
  let text = 'BONJOUR!'; let K = fromHex('133457799BBCDFF1'); let flip = 0; let what = 'message'; let box = 5;
  const zone = h('div'); const curve = h('div'); const res = h('div'); const key = h('div');
  const defis = challenges(m, lab, [
    { id: 'tour', t: 'Trouve le **premier tour** où un seul bit changé en a déjà modifié **au moins 20** sur 64.', ok: (z) => z.d[z.r] >= 20 && (z.r === 1 || z.d[z.r - 1] < 20) && z.moved },
    { id: 'cle', t: 'Change un bit de la **clé** au lieu du message : le résultat final change quand même d’au moins 24 bits.', ok: (z) => z.what === 'cle' && z.end >= 24 },
    { id: 'parite', t: 'Change un bit de la clé **sans rien changer** au chiffré. Lequel, et pourquoi ?', ok: (z) => z.what === 'cle' && z.end === 0 && z.moved },
    { id: 'faible', t: 'Trouve une clé dont les **16 sous-clés sont identiques**.', ok: (z) => new Set(z.keys).size === 1 },
    { id: 'miroir', t: 'Va au **tour 16**, puis **déchiffre** : le premier tour utilise K16.', ok: (z) => z.back },
  ]);
  let back = false; let moved = false;
  const msg = h('input', { type: 'text', value: text, maxlength: 8, 'aria-label': 'Message, 8 caractères', style: { fontFamily: 'var(--font-mono)', width: '150px' }, oninput: () => { text = msg.value; draw(); } });
  const kin = h('input', { type: 'text', value: hex(K), maxlength: 16, spellcheck: 'false', 'aria-label': 'Clé, 16 chiffres hexadécimaux', style: { fontFamily: 'var(--font-mono)', width: '210px' }, oninput: () => { const v = kin.value.toUpperCase().replace(/[^0-9A-F]/g, ''); if (v.length === 16) { K = fromHex(v); draw(); } } });
  const r = knob('Tour', { min: 1, max: 16, value: 1 }, () => draw());
  const bit = knob('Bit changé', { min: 1, max: 64, value: 1 }, (v) => { flip = v - 1; moved = true; draw(); });
  const which = choice([['message', 'un bit du message'], ['cle', 'un bit de la clé']], what, (v) => { what = v; moved = true; draw(); });
  const dir = choice([['non', 'Chiffrer'], ['oui', 'Déchiffrer']], 'non', (v) => { back = v === 'oui'; draw(); });
  const mono = (t) => h('code.at-mono', { style: { overflowWrap: 'anywhere' } }, t);
  function draw() {
    const M = ascii(text);
    const E = des(M, K);
    const D = back ? des(E.out, K, true) : E;
    const st = D.steps[r.value - 1];
    const no = back ? 17 - r.value : r.value;
    const M2 = [...M]; const K2 = [...K]; (what === 'cle' ? K2 : M2)[flip] ^= 1;
    const F = des(M2, K2);
    const d = [diff(E.ip, F.ip), ...E.steps.map((q, i) => diff([...q.nL, ...q.nR], [...F.steps[i].nL, ...F.steps[i].nR]))];
    const end = diff(E.out, F.out);
    const b = st.boxes[box - 1];
    fill(zone, panel(`Tour ${r.value}, avec la sous-clé K${no}`, table(['', 'Taille', 'Valeur'], [
      [back ? 'R, en entrée' : 'R', '32', mono(hex(st.R))], ['E(R) : expansion', '48', mono(group(st.e, 6))], [`K${no}`, '48', mono(group(st.k, 6))], [`E(R) ⊕ K${no}`, '48', mono(group(st.x, 6))], ['Sortie des 8 S-boxes', '32', mono(group(st.s, 4))], ['P : c’est f(R, K)', '32', mono(hex(st.f))], ['L ⊕ f(R, K) : le nouveau R', '32', mono(hex(st.nR))], ['Le nouveau L : l’ancien R', '32', mono(hex(st.nL))]])),
      panel('Dans les S-boxes', h('div.at-seg', st.boxes.map((q, i) => h('button', { type: 'button', 'aria-pressed': String(i + 1 === box), onclick: () => { box = i + 1; draw(); } }, `S${i + 1}`))), h('p', 'Entrée ', mono(b.q.join('')), ` : ligne ${b.q[0]}${b.q[5]} = ${b.r}, colonne ${b.q.slice(1, 5).join('')} = ${b.c}. La case contient `, h('b', b.v), ', donc la sortie est ', mono(b.v.toString(2).padStart(4, '0')), '.'),
        h('div.tab', h('table.at-cells', h('thead', h('tr', h('th', `S${box}`), Array.from({ length: 16 }, (_, i) => h('th', { style: { color: i === b.c ? 'var(--c)' : '' } }, i)))), h('tbody', [0, 1, 2, 3].map((i) => h('tr', h('th', { style: { color: i === b.r ? 'var(--c)' : '' } }, i.toString(2).padStart(2, '0')), T.S[box - 1].slice(i * 16, i * 16 + 16).map((v, j) => h('td', { style: { background: i === b.r && j === b.c ? 'color-mix(in srgb, var(--c) 34%, transparent)' : i === b.r || j === b.c ? 'var(--fill)' : '', fontWeight: i === b.r && j === b.c ? 700 : 400 } }, v)))))))),
      panel('Un seul bit changé', h('div.at-toolbar', which.el), bit.el, curve));
    const W = 660; const X = (i) => 34 + (i / 16) * (W - 60); const Y = (v) => 160 - (v / 48) * 140;
    fill(curve, s('svg', { class: 'at-svg', viewBox: `0 0 ${W} 190` }, [0, 16, 32, 48].map((v) => [s('line', { x1: X(0), x2: X(16), y1: Y(v), y2: Y(v), class: v === 32 ? 'ax' : 'gr' }), s('text', { x: X(0) - 6, y: Y(v) + 4, 'text-anchor': 'end' }, v)]).flat(), s('path', { d: d.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join(''), fill: 'none', stroke: 'var(--c)', 'stroke-width': 2.6 }), d.map((v, i) => [s('circle', { cx: X(i), cy: Y(v), r: i === r.value ? 6.5 : 4, fill: i === r.value ? 'var(--text)' : 'var(--c)' }), i % 2 ? null : s('text', { x: X(i), y: 182, 'text-anchor': 'middle' }, i ? `tour ${i}` : 'IP')]).flat()), h('p', `Après le tour ${r.value} : `, h('b', `${d[r.value]} bits différents`), ` sur 64. À la fin : ${end}.${end === 0 ? ' Ce bit de la clé est un bit de parité : PC-1 l’enlève tout de suite.' : ''}`), h('p.at-soft', 'Autour de 32, la moitié des bits : on ne peut plus deviner d’où vient le changement. C’est l’effet d’avalanche.'));
    const O = back ? D.out : E.out;
    fill(res, table(null, back ? [['Entrée : le chiffré', mono(hex(E.out))], ['Sortie : le clair', mono(hex(O))], ['En texte', mono(String.fromCharCode(...bytes(O)))]] : [['Clair', mono(hex(M))], ['Après IP', mono(hex(E.ip))], ['Chiffré', mono(hex(O))]]));
    const S = subkeys(K);
    fill(key, table(['', 'Sous-clé, 48 bits'], S.map((q, i) => [h('th', { style: { color: i + 1 === no ? 'var(--c)' : '' } }, `K${i + 1}`), mono(hex(q.k))])));
    defis.check({ d, r: r.value, end, what, moved, keys: S.map((q) => hex(q.k)), back: back && r.value === 1 && seen16 });
    if (r.value === 16 && !back) seen16 = true;
  }
  let seen16 = false;
  const rand = () => { const q = rng(Date.now() % 1e9); K = Array.from({ length: 64 }, () => q.int(0, 1)); kin.value = hex(K); draw(); };
  draw();
  return { el: page({ lab, tabs }, two([zone], [panel('Entrée', h('label', { style: { display: 'grid', gap: '4px' } }, h('span.at-soft', 'Message, 8 caractères'), msg), h('label', { style: { display: 'grid', gap: '4px', margin: '10px 0' } }, h('span.at-soft', 'Clé, en hexadécimal'), kin), h('div.at-row', button('Clé au hasard', rand), button('Clé nulle', () => { K = Array(64).fill(0); kin.value = hex(K); draw(); })), dir.el, r.el, res), panel('Les 16 sous-clés', h('details', h('summary', 'Les voir'), key)), defis.el, h('p.at-soft', 'Vérifié contre OpenSSL. DES ne protège plus rien aujourd’hui : 56 bits, c’est trop peu.')])) };
};
