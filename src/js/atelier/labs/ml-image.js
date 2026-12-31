// HOG and LBP, pixel by pixel, on a 10 × 10 image the student paints.
import { page, panel, two, button, knob, choice, tick, challenges, table, h, s, fill, inline } from './kit.js';
import { num, rng } from '../core.js';

const N = 10;
const MODELS = {
  vertical: ['Bord vertical', (x) => (x < 5 ? 30 : 220)],
  horizontal: ['Bord horizontal', (x, y) => (y < 5 ? 30 : 220)],
  diagonale: ['Diagonale', (x, y) => (x + y < 9 ? 40 : 210)],
  damier: ['Damier', (x, y) => ((x + y) % 2 ? 210 : 50)],
  uni: ['Uni', () => 128],
  degrade: ['Dégradé', (x) => 20 + x * 23],
};
const tx = (v, d = 2) => num(v, d).replace(',', '{,}').replace(/\u202f/g, '\\,');
// Neighbours, clockwise from the top left corner, weights 1, 2, 4… (the reading of the course)
const RING = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
export default async ({ m, lab, tabs }) => {
  const img = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => MODELS.vertical[1](x, y)));
  let p = [4, 4];
  const load = (k) => { const r = rng(Date.now() % 1e6); for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) img[y][x] = k === 'hasard' ? r.int(0, 255) : MODELS[k][1](x, y); draw(); };
  const ink = knob('Gris du pinceau', { min: 0, max: 255, step: 5, value: 255 }, () => { sw.style.background = `rgb(${ink.value} ${ink.value} ${ink.value})`; });
  const sw = h('span', { style: { display: 'inline-block', width: '26px', height: '26px', borderRadius: '7px', border: '1px solid var(--stroke-2)', background: '#fff' } });
  const tool = choice([['voir', 'Regarder un pixel'], ['peindre', 'Peindre']], 'voir', () => {});
  const soft = tick('Partager le vote entre deux bins (interpolation)', false, () => draw());
  const light = knob('Éclairage : ajouter à toute l’image', { min: -100, max: 100, step: 10, value: 0, show: (v) => (v > 0 ? `+${v}` : String(v)) }, () => draw());
  const C = 44;
  const board = s('svg', { class: 'at-svg', viewBox: `0 0 ${N * C} ${N * C}`, role: 'img', style: { maxWidth: '500px', cursor: 'crosshair' } });
  const hog = h('div'); const lbp = h('div'); const hist = h('div'); const lh = h('div');
  const I = (x, y) => Math.min(255, Math.max(0, img[y][x] + light.value));
  const grad = (x, y) => { const gx = I(x + 1, y) - I(x - 1, y); const gy = I(x, y + 1) - I(x, y - 1); let a = (Math.atan2(gy, gx) * 180) / Math.PI; if (a < 0) a += 180; if (a >= 180) a -= 180; return { gx, gy, m: Math.hypot(gx, gy), a }; };
  const votes = (g) => { if (!g.m) return []; if (!soft.value) return [[Math.round(g.a / 20) % 9, g.m]]; const b = Math.floor(g.a / 20); const t = (g.a - b * 20) / 20; return [[b % 9, g.m * (1 - t)], [(b + 1) % 9, g.m * t]].filter((v) => v[1] > 1e-9); };
  const code = (x, y) => RING.reduce((a, [dx, dy], i) => a + (I(x + dx, y + dy) >= I(x, y) ? 2 ** i : 0), 0);
  const defis = challenges(m, lab, [
    { id: 'zero', t: 'Obtiens un histogramme où **seul le bin 0°** est rempli. Dans quel sens est le bord ?', ok: (z) => z.bins.filter((b) => b > 0.5).length === 1 && z.bins[0] > 0 },
    { id: 'quatre', t: 'La même chose avec le bin **80° ou 100°** : il faut un gradient vertical, à peu près.', ok: (z) => z.bins[4] + z.bins[5] > 0 && z.bins.every((b, i) => i === 4 || i === 5 || b < 0.5) },
    { id: 'uni', t: 'Sur une zone **unie**, quel est le code LBP ? Choisis un pixel qui le montre.', ok: (z) => z.code === 255 && z.g.m === 0 },
    { id: 'sommet', t: 'Fabrique un pixel de code LBP **0** : plus clair que tous ses voisins.', ok: (z) => z.code === 0 },
    { id: 'eclair', t: 'Change l’**éclairage** : les codes LBP ne bougent pas, tant qu’aucun pixel n’atteint 0 ou 255.', ok: (z) => z.light !== 0 && z.safe },
  ]);
  function draw() {
    const cells = [];
    for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) cells.push(s('rect', { x: x * C, y: y * C, width: C, height: C, fill: `rgb(${I(x, y)} ${I(x, y)} ${I(x, y)})`, stroke: 'rgb(128 128 128 / .35)', 'data-x': x, 'data-y': y }));
    const bins = Array(9).fill(0);
    const codes = new Map();
    for (let y = 1; y < N - 1; y += 1) for (let x = 1; x < N - 1; x += 1) {
      const g = grad(x, y);
      for (const [b, w] of votes(g)) bins[b] += w;
      const c = code(x, y);
      codes.set(c, (codes.get(c) || 0) + 1);
      if (g.m > 4) { const t = (g.a * Math.PI) / 180; const l = 5 + Math.min(1, g.m / 255) * 13; const X = x * C + C / 2; const Y = y * C + C / 2; cells.push(s('line', { x1: X - Math.cos(t) * l, y1: Y - Math.sin(t) * l, x2: X + Math.cos(t) * l, y2: Y + Math.sin(t) * l, stroke: 'var(--c)', 'stroke-width': 3, 'stroke-linecap': 'round', style: { pointerEvents: 'none' } })); }
    }
    const [x, y] = p;
    cells.push(s('rect', { x: C, y: C, width: C * 8, height: C * 8, fill: 'none', stroke: 'var(--text)', 'stroke-width': 1.5, 'stroke-dasharray': '7 5', style: { pointerEvents: 'none' } }), s('rect', { x: (x - 1) * C, y: (y - 1) * C, width: C * 3, height: C * 3, fill: 'none', stroke: 'var(--yellow)', 'stroke-width': 2.5, rx: 4, style: { pointerEvents: 'none' } }), s('rect', { x: x * C + 1.5, y: y * C + 1.5, width: C - 3, height: C - 3, fill: 'none', stroke: 'var(--red)', 'stroke-width': 3, rx: 4, style: { pointerEvents: 'none' } }));
    fill(board, cells);
    const g = grad(x, y);
    const V = votes(g);
    fill(hog, h('p', { html: inline(`$G_x = ${I(x + 1, y)} - ${I(x - 1, y)} = ${g.gx}$ et $G_y = ${I(x, y + 1)} - ${I(x, y - 1)} = ${g.gy}$`) }), h('p', { html: inline(`$M = \\sqrt{G_x^2 + G_y^2} = ${tx(g.m, 1)}$${g.m ? ` et $\\theta = ${tx(g.a, 1)}°$ (non signée)` : ', donc aucune direction'}`) }),
      h('p.at-soft', V.length ? `Vote : ${V.map(([b, w]) => `${num(w, 1)} pour le bin ${b * 20}°`).join(' et ')}.` : 'Pas de gradient, pas de vote.'));
    const c = code(x, y);
    const bit = RING.map(([dx, dy]) => (I(x + dx, y + dy) >= I(x, y) ? 1 : 0));
    const cell = (dx, dy) => { const k = RING.findIndex(([a, b]) => a === dx && b === dy); return h('td', { style: { textAlign: 'center', background: k < 0 ? 'color-mix(in srgb, var(--red) 18%, transparent)' : bit[k] ? 'color-mix(in srgb, var(--green) 20%, transparent)' : '' } }, h('b', I(x + dx, y + dy)), k >= 0 ? h('div.at-soft', `${bit[k]} × ${2 ** k}`) : h('div.at-soft', 'centre')); };
    fill(lbp, h('div.tab', h('table', h('tbody', [-1, 0, 1].map((dy) => h('tr', [-1, 0, 1].map((dx) => cell(dx, dy))))))), h('p', 'Lu dans le sens horaire : ', h('code', bit.join(' ')), `. Code : ${bit.map((b, i) => (b ? 2 ** i : 0)).filter(Boolean).join(' + ') || '0'} = `, h('b', c)));
    const max = Math.max(...bins, 1);
    fill(hist, bars(bins.map((b, i) => [`${i * 20}°`, b, num(b, 0)]), max));
    const top = [...codes].sort((a, b) => b[1] - a[1]).slice(0, 7);
    fill(lh, bars(top.map(([k, n]) => [String(k), n, String(n)]), 64), h('p.at-soft', `${codes.size} code(s) différent(s) sur les 64 pixels de la cellule.`));
    let safe = true;
    for (const L of img) for (const v of L) if (v + light.value <= 0 || v + light.value >= 255) safe = false;
    defis.check({ bins, code: c, g, light: light.value, safe });
  }
  const bars = (l, max) => { const W = 420; const w = W / l.length; return s('svg', { class: 'at-svg', viewBox: `0 0 ${W} 132` }, l.map(([t, v, n], i) => [s('rect', { x: i * w + 5, y: 108 - (v / max) * 88, width: w - 10, height: (v / max) * 88, rx: 3, fill: 'var(--c)' }), s('text', { x: i * w + w / 2, y: 102 - (v / max) * 88, 'text-anchor': 'middle' }, n), s('text', { x: i * w + w / 2, y: 126, 'text-anchor': 'middle' }, t)]).flat()); };
  let down = false;
  const touch = (e) => {
    const t = document.elementFromPoint(e.clientX, e.clientY);
    if (!t?.dataset?.x || !board.contains(t)) return;
    const x = +t.dataset.x; const y = +t.dataset.y;
    if (tool.value === 'peindre') { img[y][x] = ink.value; draw(); } else if (x > 0 && y > 0 && x < N - 1 && y < N - 1) { p = [x, y]; draw(); }
  };
  board.addEventListener('pointerdown', (e) => { down = true; e.preventDefault(); touch(e); });
  board.addEventListener('pointermove', (e) => { if (down) touch(e); });
  board.addEventListener('pointerleave', () => { down = false; });
  board.addEventListener('pointerup', () => { down = false; });
  draw();
  return { el: page({ lab, tabs }, two([h('div.at-toolbar', tool.el), board, h('p.at-soft', 'Les traits montrent la direction du gradient. Le cadre pointillé est la cellule de 8 × 8, le cadre jaune le voisinage 3 × 3 du pixel choisi.'), h('div.at-toolbar', [...Object.entries(MODELS).map(([k, [t]]) => button(t, () => load(k))), button('Au hasard', () => load('hasard'))]), panel('Histogramme HOG de la cellule', hist, soft.el), panel('Les codes LBP les plus fréquents', lh)], [panel('Pinceau', h('div.at-toolbar', sw), ink.el, light.el), panel('HOG : ce pixel', hog), panel('LBP : ce pixel', lbp), defis.el])) };
};
