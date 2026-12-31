// Classical ciphers: encrypt with them, then break them with letter frequencies.
import { page, panel, two, button, knob, choice, challenges, table, legend, h, s, fill } from './kit.js';
import { AZ, FR, clean, caesar, vigenere, substitute, transpose, untranspose, counts, mod } from './sec-core.js';
import { num, rng, plural } from '../core.js';

const TEXTS = [
  'LE PIRATE ECOUTE LE RESEAU DE LA CLINIQUE PENDANT TOUTE LA NUIT ET IL ENREGISTRE LES MESSAGES DES MEDECINS POUR LES LIRE PLUS TARD ET RETROUVER LES DOSSIERS DES PATIENTS',
  'LA SECURITE NE DEPEND PAS DU SECRET DE LA METHODE MAIS DU SECRET DE LA CLE ET UN BON SYSTEME RESTE SOLIDE MEME SI TOUT LE MONDE CONNAIT SON FONCTIONNEMENT EN DETAIL',
  'AVANT DE PARTIR EN VOYAGE ELLE A CHANGE TOUS SES MOTS DE PASSE ET ELLE A NOTE LES NOUVEAUX DANS UN CARNET QUI EST RESTE SUR LA TABLE DE LA CUISINE PRES DE LA FENETRE',
  'UN MESSAGE CHIFFRE QUI EST ASSEZ LONG GARDE LES TRACES DE LA LANGUE CAR LES LETTRES LES PLUS UTILISEES REVIENNENT TOUJOURS PLUS SOUVENT QUE LES AUTRES DANS LE TEXTE',
];
const KEYS = ['SOIN', 'CLE', 'LUNE', 'PONT', 'MER', 'TOUR'];
export default async ({ m, lab, tabs }) => {
  let kind = 'cesar'; let act = 'chiffrer'; let dead = false;
  const zone = h('div');
  const defis = challenges(m, lab, [
    { id: 'cesar', t: 'Casse un **César** sans essayer plus de trois décalages.', ok: (z) => z.won === 'cesar' && z.tries <= 3 },
    { id: 'sub', t: 'Casse une **substitution** complète avec les fréquences.', ok: (z) => z.won === 'sub' },
    { id: 'vig', t: 'Casse un **Vigenère** : d’abord la longueur de la clé, puis chaque César.', ok: (z) => z.won === 'vig' },
    { id: 'trans', t: 'Casse une **transposition** : retrouve le bon tableau.', ok: (z) => z.won === 'trans' },
    { id: 'deux', t: 'Chiffre un mot avec Vigenère pour que **deux lettres identiques** donnent deux lettres **différentes**.', ok: (z) => z.kind === 'vig' && z.split },
  ]);
  const input = (label, value, change, w) => { const i = h('input', { type: 'text', spellcheck: 'false', autocapitalize: 'characters', 'aria-label': label, value, style: { fontFamily: 'var(--font-mono)', width: w || '100%' }, oninput: () => change(i.value) }); return h('label', { style: { display: 'grid', gap: '5px', margin: '10px 0' } }, h('span.at-soft', label), i); };
  const cells = (rows) => h('div.tab', h('table.at-cells', h('tbody', rows.map(([t, L]) => h('tr', h('th', t), L.map((c) => h('td', c)))))));
  // Letter frequencies: bars for the text, a mark for French
  function bars(text, mark) {
    const C = counts(text); const n = Object.values(C).reduce((a, b) => a + b, 0) || 1; const W = 680; const w = W / 26; const y = (p) => 128 - Math.min(24, p) * 4.7;
    return s('svg', { class: 'at-svg', viewBox: `0 0 ${W} 152`, role: 'img', 'aria-label': 'Fréquences des lettres' }, [...AZ].map((c, i) => { const p = ((C[c] || 0) / n) * 100; const f = mark(c); return [s('rect', { x: i * w + 4, y: y(p), width: w - 8, height: 128 - y(p), rx: 2, fill: 'var(--c)' }), f != null ? s('line', { x1: i * w + 1, x2: i * w + w - 1, y1: y(f), y2: y(f), stroke: 'var(--text)', 'stroke-width': 2 }) : null, s('text', { x: i * w + w / 2, y: 145, 'text-anchor': 'middle' }, c)]; }).flat());
  }
  const win = (z) => { defis.check({ ...z, won: z.k }); return h('div.at-win', h('strong', 'Message retrouvé. '), z.t); };

  /* encrypt */
  let clear = 'ATTAQUE A MIDI'; let k = 3; let key = 'CLE'; let grid = [3, 4]; let map = null;
  const newMap = (r) => { const a = r.shuffle([...AZ]); return Object.fromEntries([...AZ].map((c, i) => [c, a[i]])); };
  function encrypt() {
    const out = h('div');
    const text = input('Message clair', clear, (v) => { clear = v; show(); });
    const set = kind === 'cesar' ? knob('Décalage k', { min: 0, max: 25, value: k }, (v) => { k = v; show(); }).el : kind === 'vig' ? input('Clé, en lettres', key, (v) => { key = clean(v, false) || 'A'; show(); }, '200px') : kind === 'sub' ? button('Tirer une autre clé', () => { map = newMap(rng(Math.random() * 1e9)); show(); }) : h('div', knob('m, les lignes', { min: 2, max: 8, value: grid[0] }, (v) => { grid[0] = v; show(); }).el, knob('n, les colonnes', { min: 2, max: 8, value: grid[1] }, (v) => { grid[1] = v; show(); }).el);
    function show() {
      const t = clean(clear);
      const L = [...t.replace(/ /g, '')].slice(0, 26);
      const line = L.join('');
      if (kind === 'trans') {
        const [a, b] = grid; const g = line.slice(0, a * b).padEnd(a * b, 'X'); const c = transpose(g, a, b);
        fill(out, h('p', `On écrit en lignes dans un tableau ${a} × ${b}, puis on lit colonne par colonne.`), h('div.tab', { style: { width: 'fit-content' } }, h('table.at-cells', h('tbody', Array.from({ length: a }, (_, i) => h('tr', [...g.slice(i * b, i * b + b)].map((x) => h('td', x))))))), h('p', 'Chiffré : ', h('code.at-mono', c)), line.length > a * b ? h('p.at-soft', `Seules les ${a * b} premières lettres tiennent dans le tableau.`) : line.length < a * b ? h('p.at-soft', 'Les cases vides sont remplies avec X.') : null, h('p.at-soft', 'Les lettres sont les mêmes, à d’autres places : les fréquences ne changent pas du tout.'));
        return;
      }
      const c = kind === 'cesar' ? caesar(line, k) : kind === 'vig' ? vigenere(line, key) : substitute(line, map);
      const v = (x) => AZ.indexOf(x);
      fill(out, cells(kind === 'cesar' ? [['Clair', L], ['Rang', L.map(v)], [`+ ${k}`, L.map((x) => v(x) + k)], ['mod 26', L.map((x) => mod(v(x) + k))], ['Chiffré', [...c]]] : kind === 'vig' ? [['Clair', L], ['Clé', L.map((_, i) => key[i % key.length])], ['Calcul', L.map((x, i) => `${v(x)}+${v(key[i % key.length])}`)], ['mod 26', L.map((x, i) => mod(v(x) + v(key[i % key.length])))], ['Chiffré', [...c]]] : [['Clair', L], ['Chiffré', [...c]]]),
        kind === 'sub' ? [h('h3', 'La clé'), cells([['Clair', [...AZ].slice(0, 13)], ['Chiffré', [...AZ].slice(0, 13).map((x) => map[x])]]), cells([['Clair', [...AZ].slice(13)], ['Chiffré', [...AZ].slice(13).map((x) => map[x])]])] : null,
        h('p.at-soft', kind === 'vig' ? 'Une même lettre claire peut donner plusieurs lettres chiffrées.' : 'Une même lettre claire donne toujours la même lettre chiffrée : les fréquences de la langue restent visibles.'));
      const seen = new Map(); let split = false; L.forEach((x, i) => { if (seen.has(x) && seen.get(x) !== c[i]) split = true; seen.set(x, c[i]); });
      defis.check({ kind, split });
    }
    fill(zone, panel('', text, set, out));
    show();
  }

  /* break */
  function crack() {
    const r = rng(Math.floor(Math.random() * 1e9));
    const plain = r.pick(TEXTS);
    const head = (c) => h('div.at-console', { style: { fontSize: '14px', lineHeight: 1.8 } }, c);
    if (kind === 'cesar') {
      const real = r.int(2, 24); const c = caesar(plain, real); let tries = 0; const out = h('div'); let done = false;
      const g = knob('Mon décalage', { min: 0, max: 25, value: 0 }, () => paint());
      const go = button('Essayer ce décalage', () => { if (done) return; tries += 1; const t = caesar(c, -g.value); done = g.value === real; fill(out, head(t), done ? win({ k: 'cesar', tries, t: `La clé était k = ${real}, trouvée en ${plural(tries, 'essai')}.` }) : h('p.at-soft', `Essai n° ${tries} : ce n’est pas du français.`)); }, true);
      const f = h('div');
      const paint = () => fill(f, bars(c, (x) => FR[AZ[mod(AZ.indexOf(x) - g.value)]]));
      paint();
      fill(zone, panel('Le message intercepté', head(c)), panel('Fréquences', f, legend([['var(--c)', 'le message chiffré'], ['var(--text)', 'le français, décalé de k']]), h('p.at-soft', 'Fais glisser le français jusqu’à ce que les traits tombent sur le haut des barres. La plus haute est sans doute un E.'), g.el, h('div.at-row', go, button('Autre message', crack))), out);
    } else if (kind === 'sub') {
      const M = newMap(r); const back = Object.fromEntries(Object.entries(M).map(([a, b]) => [b, a])); const c = substitute(plain, M); const guess = {}; let on = null;
      const order = Object.entries(counts(c)).sort((a, b) => b[1] - a[1]); const n = order.reduce((a, b) => a + b[1], 0);
      const words = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '14px 16px' } }); const pad = h('div'); const msg = h('div');
      const put = (x) => { if (!on) return; for (const q of Object.keys(guess)) if (guess[q] === x) delete guess[q]; if (x) guess[on] = x; else delete guess[on]; const next = order.find(([q]) => !guess[q]); if (x && next) on = next[0]; paint(); };
      const paint = () => {
        fill(words, c.split(' ').map((w) => h('span', { style: { display: 'inline-flex', gap: '2px' } }, [...w].map((q) => h('button', { type: 'button', onclick: () => { on = q; paint(); }, style: { display: 'grid', justifyItems: 'center', padding: '2px 4px', borderRadius: '6px', minWidth: '21px', background: q === on ? 'color-mix(in srgb, var(--c) 30%, transparent)' : '', font: '14px/1.45 var(--font-mono)' } }, h('b', { style: { color: guess[q] ? 'var(--text)' : 'var(--overlay0)' } }, guess[q] || '·'), h('small', { style: { color: 'var(--overlay1)', fontSize: '11px' } }, q))))));
        const used = new Set(Object.values(guess));
        fill(pad, h('p', on ? `La lettre chiffrée ${on} (${num((((counts(c)[on]) || 0) / n) * 100, 1)} %) vaut :` : 'Choisis une lettre du message.'), h('div.at-toolbar', { style: { gap: '5px' } }, [...AZ].map((x) => h('button.at-chip', { type: 'button', 'aria-pressed': String(guess[on] === x), style: { opacity: used.has(x) && guess[on] !== x ? 0.4 : 1, fontFamily: 'var(--font-mono)' }, onclick: () => put(x) }, x)), button('Effacer', () => put(null))));
        const ok = order.filter(([q]) => guess[q] === back[q]).length;
        fill(msg, ok === order.length ? win({ k: 'sub', t: 'Sans jamais connaître la clé, avec 26! possibilités.' }) : h('p.at-soft', `${Object.keys(guess).length} lettres placées sur ${order.length}.`));
      };
      on = order[0][0];
      paint();
      fill(zone, panel('Le message intercepté', words, msg), panel('Ma supposition', pad), two(panel('Fréquences du message', table(['Lettre', 'Fois', '%'], order.slice(0, 9).map(([q, v]) => [q, String(v), num((v / n) * 100, 1)]))), panel('Le français', table(['Lettre', '%'], Object.entries(FR).slice(0, 9).map(([q, v]) => [q, num(v, 1)])), h('p.at-soft', 'Mots courts : LA, LE, DE, ET, UN, LES, EST. Fins : -ENT, -ION, -ES.'))), h('div.at-row', button('Aide : montrer une lettre', () => { const q = order.find(([x]) => guess[x] !== back[x]); if (q) { on = q[0]; put(back[q[0]]); } }), button('Autre message', crack)));
      zone.onkeydown = null;
    } else if (kind === 'vig') {
      const real = r.pick(KEYS); const t = TEXTS.filter((x) => x !== plain).concat(plain).join(' ').replace(/ /g, '').slice(0, 420); const c = vigenere(t, real); let len = 1; let sh = [0]; const box = h('div'); const out = h('div');
      const ic = (x) => { const C = Object.values(counts(x)); const n = C.reduce((a, b) => a + b, 0); return C.reduce((a, b) => a + b * (b - 1), 0) / (n * (n - 1)); };
      const part = (n, i) => [...c].filter((_, j) => j % n === i).join('');
      const mean = (n) => Array.from({ length: n }, (_, i) => ic(part(n, i))).reduce((a, b) => a + b, 0) / n;
      const L = knob('Longueur supposée de la clé', { min: 1, max: 8, value: 1 }, (v) => { len = v; sh = Array(v).fill(0); paint(); });
      const paint = () => {
        fill(box, table(['Longueur', ...[1, 2, 3, 4, 5, 6, 7, 8].map(String)], [['Indice de coïncidence', ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (mean(n) > 0.066 ? `**${num(mean(n), 3)}**` : num(mean(n), 3)))]]), h('p.at-soft', 'Le français fait environ 0,075, des lettres au hasard 0,038. Garde la longueur où l’indice est le plus haut : sa moitié peut déjà le faire monter un peu (complément).'),
          Array.from({ length: len }, (_, i) => { const f = h('div'); const g = knob(`Lettre ${i + 1} de la clé`, { min: 0, max: 25, value: sh[i], show: (v) => AZ[v] }, (v) => { sh[i] = v; line(); draw(); }); const draw = () => fill(f, bars(part(len, i), (x) => FR[AZ[mod(AZ.indexOf(x) - sh[i])]])); draw(); return h('details', { open: i < 2 }, h('summary', `Groupe ${i + 1} : une lettre sur ${len}`), f, g.el); }));
        line();
      };
      const line = () => { const kk = sh.map((v) => AZ[v]).join(''); const ok = kk === real || (kk.length % real.length === 0 && real.repeat(kk.length / real.length) === kk); fill(out, head(vigenere(c, kk, -1).slice(0, 170)), ok ? win({ k: 'vig', t: `La clé était ${real}.` }) : h('p.at-soft', `Clé essayée : ${kk}`)); };
      fill(zone, panel('Le message intercepté', head(c)), panel('Chercher la clé', L.el, box), panel('Déchiffré avec ta clé', out), h('div.at-row', button('Autre message', crack)));
      paint();
    } else {
      const w = plain.replace(/ /g, ''); const [a, b] = r.pick([[4, 6], [6, 4], [3, 8], [8, 3], [5, 6], [6, 5], [4, 9], [6, 6], [3, 10]]); const g = w.slice(0, a * b); const c = transpose(g, a, b); const n = a * b; const out = h('div');
      const D = Array.from({ length: n }, (_, i) => i + 1).filter((x) => x > 1 && x < n && n % x === 0);
      fill(zone, panel('Le message intercepté', head(c), h('p', `Il fait ${n} lettres. Le tableau a donc m × n = ${n} cases : ${D.length} tableaux possibles, à part une seule ligne ou une seule colonne.`)), panel('Essayer un tableau', h('div.at-toolbar', D.map((x) => button(`${x} × ${n / x}`, () => { const t = untranspose(c, x, n / x); fill(out, h('div.tab', { style: { width: 'fit-content' } }, h('table.at-cells', h('tbody', Array.from({ length: x }, (_, i) => h('tr', [...t.slice((i * n) / x, ((i + 1) * n) / x)].map((q) => h('td', q))))))), h('p', 'Lu par lignes : ', h('code.at-mono', t)), t === g ? win({ k: 'trans', t: `La clé était (${x}, ${n / x}).` }) : h('p.at-soft', 'Pas du français.')); }))), out), h('div.at-row', button('Autre message', crack)));
    }
  }
  const draw = () => { if (dead) return; map ??= newMap(rng(4)); if (act === 'chiffrer') encrypt(); else crack(); };
  const K = choice([['cesar', 'César'], ['sub', 'Substitution'], ['vig', 'Vigenère'], ['trans', 'Transposition']], kind, (v) => { kind = v; draw(); });
  const A = choice([['chiffrer', 'Chiffrer'], ['casser', 'Casser']], act, (v) => { act = v; draw(); });
  draw();
  return { el: page({ lab, tabs }, h('div.at-toolbar', K.el, A.el), two(zone, defis.el)), destroy: () => { dead = true; } };
};
