// ECB, CBC and a stream cipher, on a picture and on a bank transfer. The block cipher is a real DES.
import { page, panel, two, button, choice, challenges, table, h, fill } from './kit.js';
import { fast, ascii, bits, bytes, hex, ecb, cbc, cbcBack } from './sec-core.js';
import { rng } from '../core.js';

const W = 128; const H = 88; // 8 grey pixels = one 64-bit block
function mountain() {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const poly = (f, p) => { g.fillStyle = f; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); };
  g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.beginPath(); g.arc(102, 20, 10, 0, 7); g.fill();
  poly('#707070', [[0, 88], [44, 18], [92, 88]]); poly('#404040', [[52, 88], [92, 36], [128, 80], [128, 88]]); poly('#fff', [[33, 36], [44, 18], [56, 36], [48, 32], [42, 38]]); g.fillStyle = '#202020'; g.fillRect(0, 76, W, 12);
  const d = g.getImageData(0, 0, W, H).data; return Array.from({ length: W * H }, (_, i) => Math.round(d[i * 4] / 32) * 32 % 256 || (d[i * 4] > 200 ? 255 : 0));
}
const toBlocks = (px) => Array.from({ length: px.length / 8 }, (_, i) => bits(px.slice(i * 8, i * 8 + 8)));
const same = (B) => { const s = new Map(); B.forEach((b) => { const k = hex(b); s.set(k, (s.get(k) || 0) + 1); }); return [...s.values()].filter((n) => n > 1).reduce((a, n) => a + n, 0); };
export default async ({ m, lab, tabs }) => {
  const px = mountain(); const B = toBlocks(px); let seed = 11; let key; let iv; let ci; let C;
  const zone = h('div');
  const defis = challenges(m, lab, [
    { id: 'voir', t: 'Compare les deux images chiffrées : dans laquelle **reconnaît-on encore la montagne** ?', ok: (z) => z.seen },
    { id: 'deux', t: 'Abîme un bloc chiffré en **CBC** : combien de blocs clairs sont touchés ?', ok: (z) => z.hurt === 2 },
    { id: 'un', t: 'La même chose en **ECB** : un seul.', ok: (z) => z.hurt === 1 && z.mode === 'ecb' },
    { id: 'banque', t: 'Sans la clé, transforme **0100** en **9100** dans le virement chiffré par flux.', ok: (z) => z.text === 'VIREMENT 9100 DT' },
    { id: 'iv', t: 'Change seulement l’**IV** : le message chiffré en CBC devient tout différent.', ok: (z) => z.iv },
  ]);
  const paint = (P) => { const c = h('canvas', { width: W, height: H, style: { width: '100%', imageRendering: 'pixelated', borderRadius: '10px', display: 'block' } }); const g = c.getContext('2d'); const d = g.createImageData(W, H); P.forEach((v, i) => { d.data[i * 4] = v; d.data[i * 4 + 1] = v; d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; }); g.putImageData(d, 0, 0); return c; };
  const flat = (X) => X.flatMap((b) => bytes(b));
  function fresh() { const r = rng(seed); seed += 1; key = Array.from({ length: 64 }, () => r.int(0, 1)); iv = Array.from({ length: 64 }, () => r.int(0, 1)); ci = fast(key); C = { ecb: ecb(B, ci), cbc: cbc(B, ci, iv) }; }
  fresh();
  const fig = (t, el, sub) => h('figure', { style: { margin: 0, textAlign: 'left' } }, el, h('figcaption', h('b', t), sub ? h('div', sub) : null));

  function picture() {
    let mode = 'cbc'; const out = h('div');
    const top = h('div');
    const all = () => { fill(top, h('div.at-three', fig('L’image claire', paint(px), '1 408 blocs de 64 bits'), fig('Chiffrée en ECB', paint(flat(C.ecb)), `${same(C.ecb)} blocs ont un jumeau`), fig('Chiffrée en CBC', paint(flat(C.cbc)), `${same(C.cbc)} blocs ont un jumeau`))); };
    const pick = choice([['ecb', 'ECB'], ['cbc', 'CBC']], mode, (v) => { mode = v; hurt(null); });
    function hurt(i) {
      const X = C[mode].map((b) => [...b]);
      if (i != null) X[i] = X[i].map((v, k) => (k % 3 ? v : 1 - v));
      const back = mode === 'ecb' ? X.map(ci.dec) : cbcBack(X, ci, iv);
      const bad = back.filter((b, k) => hex(b) !== hex(B[k])).length;
      const c = paint(flat(X)); c.style.cursor = 'crosshair'; c.onclick = (e) => { const q = c.getBoundingClientRect(); const x = Math.floor(((e.clientX - q.x) / q.width) * (W / 8)); const y = Math.floor(((e.clientY - q.y) / q.height) * H); hurt(y * (W / 8) + x); };
      fill(out, h('div.at-duo', fig('L’image chiffrée : clique pour abîmer un bloc', c), fig('Ce que le destinataire déchiffre', paint(flat(back)), i == null ? 'Tout est revenu.' : bad === 1 ? 'Un seul bloc est faux.' : `${bad} blocs sont faux : celui-là en entier, et quelques bits du suivant. Ensuite, CBC se répare.`)));
      defis.check({ seen: true, hurt: i == null ? 0 : bad, mode });
    }
    all(); hurt(null);
    fill(zone, panel('La même image, la même clé', top, h('p.at-soft', 'En ECB, deux blocs clairs identiques donnent deux blocs chiffrés identiques : le ciel et la montagne gardent leur forme.'), h('div.at-row', button('Autre clé', () => { fresh(); all(); hurt(null); }))), panel('Une erreur pendant le transport', pick.el, out));
  }
  function text() {
    let t = 'OUI OUI OUI OUI NON NON NON NON '; let v = [...iv]; let changed = false; const out = h('div');
    const i = h('input', { type: 'text', value: t, maxlength: 48, 'aria-label': 'Message', style: { width: '100%', fontFamily: 'var(--font-mono)' }, oninput: () => { t = i.value; draw(); } });
    const draw = () => { const n = Math.max(1, Math.ceil(t.length / 8)); const M = Array.from({ length: n }, (_, k) => ascii(t.slice(k * 8, k * 8 + 8))); const E = ecb(M, ci); const K = cbc(M, ci, v); const dup = (L, b) => L.filter((x) => hex(x) === hex(b)).length > 1; const show = (L, b) => h('code', { style: { color: dup(L, b) ? 'var(--red)' : '' } }, hex(b)); fill(out, h('p', 'IV : ', h('code.at-mono', hex(v))), table(['Bloc', 'Clair', 'ECB', 'CBC'], M.map((b, k) => [String(k + 1), h('code', t.slice(k * 8, k * 8 + 8).padEnd(8, '␣').replace(/ /g, '␣')), show(E, E[k]), show(K, K[k])])), h('p.at-soft', 'En rouge, les blocs qui se répètent. L’intrus sait alors que les blocs clairs sont les mêmes.')); defis.check({ iv: changed }); };
    draw();
    fill(zone, panel('Bloc par bloc', h('p.at-soft', 'Le message est coupé en blocs de 8 caractères (64 bits).'), i, out, h('div.at-row', button('Changer l’IV', () => { const r = rng(seed); seed += 1; v = Array.from({ length: 64 }, () => r.int(0, 1)); changed = true; draw(); }, true), button('Autre clé', () => { fresh(); draw(); }))));
  }
  function stream() {
    const plain = 'VIREMENT 0100 DT'; const r = rng(seed); seed += 1; const S = Array.from({ length: 16 }, () => r.int(0, 255)); const P = [...plain].map((c) => c.charCodeAt(0)); let mask = Array(16).fill(0); let at = 10; const out = h('div');
    const bin = (v) => v.toString(2).padStart(8, '0').replace(/(.{4})/, '$1 ');
    const draw = () => {
      const read = P.map((p, i) => String.fromCharCode(p ^ mask[i])).join('');
      fill(out, h('div.tab', h('table.at-cells', h('tbody', h('tr', h('th', 'Chiffré'), P.map((p, i) => h('td', { style: { cursor: 'pointer', background: i === at ? 'color-mix(in srgb, var(--c) 26%, transparent)' : '' }, onclick: () => { at = i; draw(); } }, (p ^ S[i]).toString(16).padStart(2, '0').toUpperCase()))), h('tr', h('th', 'Masque Δ'), mask.map((v) => h('td', v ? h('b', v.toString(16).padStart(2, '0').toUpperCase()) : '00'))), h('tr', h('th', 'Reçu'), P.map((p, i) => h('td', (p ^ S[i] ^ mask[i]).toString(16).padStart(2, '0').toUpperCase())))))),
        h('h3', `Octet ${at + 1} : change ses bits`), h('div.at-toolbar', { style: { gap: '4px' } }, [7, 6, 5, 4, 3, 2, 1, 0].map((k) => h('button.at-chip', { type: 'button', 'aria-pressed': String(Boolean((mask[at] >> k) & 1)), style: { fontFamily: 'var(--font-mono)' }, onclick: () => { mask[at] ^= 1 << k; draw(); } }, String((mask[at] >> k) & 1)))),
        h('p.at-soft', `Le message commence par « ${plain.slice(0, 8)} » : l’intrus devine le format, donc la place de chaque chiffre. « 0 » s’écrit ${bin(48)}, « 1 » ${bin(49)}, « 9 » ${bin(57)}.`), h('h3', 'La banque déchiffre et lit'), h('div.at-console', { style: { fontSize: '19px' } }, read), h('p.at-soft', read === plain ? 'Rien n’a changé.' : 'Aucune alarme : le chiffrement protège la confidentialité, pas l’intégrité. Il fallait une signature.'));
      defis.check({ text: read });
    };
    draw();
    fill(zone, panel('Modifier sans la clé', h('p', 'Chiffré par flux : C = M ⊕ S. Si tu envoies C ⊕ Δ, la banque lit M ⊕ Δ. Clique sur un octet, puis sur ses bits.'), out, h('div.at-row', button('Tout remettre à zéro', () => { mask = Array(16).fill(0); draw(); }))));
  }
  const what = choice([['image', 'Une image'], ['texte', 'Un texte'], ['flux', 'Un virement']], 'image', (k) => ({ image: picture, texte: text, flux: stream })[k]());
  picture();
  return { el: page({ lab, tabs }, what.el, two(zone, defis.el)) };
};
