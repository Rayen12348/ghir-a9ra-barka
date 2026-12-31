// A running VM moves to another server. Its memory changes while it is being copied: that is the whole problem.
import { page, panel, two, button, knob, tick, choice, challenges, table, legend, h, s, fill } from './kit.js';
import { num, rng } from '../core.js';

const N = 192; const COLS = 16; const STATE = .1; // GB: processor, registers and what is needed to start
const sec = (x) => (x < 1 ? `${num(x * 1000, 0)} ms` : `${num(x, 2)} s`);
// → { rounds: [{ from, gb, t, stopped }], total, down, forced }
export function preCopy({ ram, net, dirty, seuil, max }) {
  const L = []; let left = ram; let t = 0; let forced = false;
  for (let i = 0; i < 400; i += 1) {
    if (left <= seuil + 1e-9) break;
    if (t >= max) { forced = true; break; }
    const d = left / net; L.push({ at: t, gb: left, t: d }); t += d; left = Math.min(ram, d * dirty);
  }
  if (left > 1e-9) { L.push({ at: t, gb: left, t: left / net, stopped: true }); t += left / net; }
  return { rounds: L, total: t, down: L.at(-1)?.stopped ? L.at(-1).t : 0, forced, sent: L.reduce((a, r) => a + r.gb, 0) };
}
export function postCopy({ ram, net, paging }) {
  const down = STATE / net; const rest = ram - STATE; const faults = Math.round((paging ? 6 : 45) * (rest / 8) ** .7 * (1 / net) ** .4 * 10) / 10;
  return { rounds: [{ at: 0, gb: STATE, t: down, stopped: true }, { at: down, gb: rest, t: rest / net }], total: ram / net, down, faults: Math.max(1, Math.round(faults)), sent: ram };
}
export default async ({ m, lab, tabs }) => {
  const o = { ram: 8, net: 1, dirty: .25, seuil: .2, max: 60, paging: true }; let how = 'pre'; let t = 0; let raf = null; let dead = null; const seen = {}; let sets = []; let P; let Q;
  const defis = challenges(m, lab, [
    { id: 'exam', t: 'Le cas de l’examen blanc 3 : **8 Go, 1 Go/s, 0,25 Go/s** modifiés, seuil **0,2 Go**. Va jusqu’au bout, et retrouve les quantités de chaque tour.', ok: () => seen.exam },
    { id: 'jamais', t: 'Trouve une VM que le pre-copy **ne finit jamais** de copier.', ok: (z) => z.P.forced },
    { id: 'court', t: 'En pre-copy, une VM d’au moins **16 Go** arrêtée moins de **50 ms**.', ok: (z) => o.ram >= 16 && !z.P.forced && z.P.down < .05 },
    { id: 'post', t: 'Une VM pour laquelle le post-copy dure **deux fois moins** longtemps.', ok: (z) => z.Q.total * 2 <= z.P.total },
    { id: 'panne', t: 'Fais tomber la destination **pendant** la copie, dans les deux méthodes. Qui survit ?', ok: () => seen.pre && seen.post },
  ]);
  const shot = h('div'); const line = h('div'); const words = h('p', { role: 'status', style: { minHeight: '3.2em' } }); const sum = h('div');
  const pick = choice([['pre', 'Pre-copy'], ['post', 'Post-copy']], 'pre', (v) => { how = v; t = 0; dead = null; stop(); draw(); });
  const K = (name, key, p) => knob(name, { value: o[key], ...p }, (v) => { o[key] = v; calc(); });
  const knobs = [K('Mémoire de la VM', 'ram', { min: 2, max: 32, step: 1, show: (v) => `${v} Go` }), K('Débit du réseau', 'net', { min: .5, max: 10, step: .5, show: (v) => `${num(v)} Go/s` }), K('Mémoire modifiée', 'dirty', { min: 0, max: 4, step: .05, show: (v) => `${num(v)} Go/s` }), K('On suspend quand il reste', 'seuil', { min: .05, max: 1, step: .05, show: (v) => `${num(v)} Go` }), K('Pre-copy : durée maximale', 'max', { min: 10, max: 120, step: 5, show: (v) => `${v} s` })];
  const paging = tick('Post-copy avec pre-paging', true, (v) => { o.paging = v; calc(); });
  const slide = h('input', { type: 'range', min: 0, max: 1000, value: 0, 'aria-label': 'Le temps', style: { width: '100%' }, oninput: () => { stop(); t = (slide.value / 1000) * R().total; draw(); } });
  const play = h('button.at-btn.small.pri', { type: 'button', onclick: () => (raf ? (stop(), draw()) : go()) }, 'Lancer');
  const R = () => (how === 'pre' ? P : Q);
  function calc() {
    P = preCopy(o); Q = postCopy(o); t = 0; dead = null; const r = rng(7);
    const all = r.shuffle(Array.from({ length: N }, (_, i) => i)); sets = P.rounds.map((x, i) => (i ? r.shuffle(all).slice(0, Math.max(1, Math.round((x.gb / o.ram) * N))) : Array.from({ length: N }, (_, k) => k))); sets.push([]);
    stop(); draw(); defis.check({ P, Q });
  }
  function stop() { cancelAnimationFrame(raf); raf = null; play.textContent = t >= R().total ? 'Rejouer' : 'Lancer'; }
  function go() { if (t >= R().total || dead) { t = 0; dead = null; } const T = R().total; const len = Math.max(3500, Math.min(9000, T * 900)); let last = performance.now(); play.textContent = 'Pause'; const f = (now) => { t = Math.min(T, t + ((now - last) / len) * T); last = now; draw(); if (t < T) raf = requestAnimationFrame(f); else { raf = null; play.textContent = 'Rejouer'; } }; raf = requestAnimationFrame(f); }
  function at() { const L = R().rounds; let i = L.findIndex((x) => t < x.at + x.t - 1e-9); if (i < 0) i = L.length; return { i, r: L[i], f: L[i] ? (t - L[i].at) / L[i].t : 1, end: i === L.length }; }
  // For each page: what the source and the destination know of it
  function pages() {
    const { i, f, end } = at(); const S = Array(N).fill('ok'); const D = Array(N).fill('no');
    if (how === 'pre') { for (let k = 0; k <= Math.min(i, sets.length - 2); k += 1) { const L = k === i ? sets[k].slice(0, Math.floor(f * sets[k].length)) : sets[k]; for (const p of L) D[p] = 'ok'; if (k < i) for (const p of sets[k + 1] || []) if (p !== undefined && k + 1 > i - 1) D[p] = 'old'; if (k === i) { for (const p of L) D[p] = 'ok'; } } if (!end && i + 1 < sets.length && R().rounds[i + 1] && !R().rounds[i].stopped) for (const p of sets[i + 1].slice(0, Math.floor(f * sets[i + 1].length))) { S[p] = 'dirty'; if (D[p] === 'ok') D[p] = 'old'; } if (end) D.fill('ok'); } else { const n = end ? N : i === 0 ? 0 : Math.floor(3 + f * (N - 3)); const order = rng(3).shuffle(Array.from({ length: N }, (_, k) => k)); if (i > 0 || end) for (const p of order.slice(0, n)) D[p] = 'ok'; for (const p of order.slice(0, n)) S[p] = 'gone'; if (!end && i === 1) for (const p of order.slice(n, n + (o.paging ? 1 : 4))) D[p] = 'ask'; }
    return { S, D };
  }
  const FILL = { ok: 'var(--c)', no: 'var(--surface0)', dirty: 'var(--red)', old: 'var(--red)', gone: 'color-mix(in srgb, var(--c) 28%, var(--surface0))', ask: 'var(--yellow)' };
  function draw() {
    const { i, r, end } = at(); const { S, D } = pages(); const X = [20, 392]; const down = !end && r.stopped; const srcOn = how === 'pre' ? !end && !down : false; const dstOn = how === 'pre' ? end : end || i > 0;
    const lost = dead && how === 'post'; const svg = s('svg', { class: 'at-svg', viewBox: '0 0 740 300', role: 'img', 'aria-label': 'La mémoire sur les deux serveurs' });
    [['Serveur source', S, dead ? how === 'pre' : srcOn], ['Serveur destination', D, dead ? false : dstOn]].forEach(([name, L, on], k) => { svg.append(s('text', { x: X[k], y: 20, style: 'font-size:15px;font-weight:650;fill:var(--text)' }, name), s('text', { x: X[k] + 328, y: 20, 'text-anchor': 'end', style: `font-size:14px;font-weight:650;fill:${on ? 'var(--ok)' : 'var(--overlay2)'}` }, k && dead ? 'en panne' : on ? 'la VM tourne ici' : 'VM à l’arrêt')); L.forEach((c, p) => svg.append(s('rect', { x: X[k] + (p % COLS) * 20.6, y: 32 + Math.floor(p / COLS) * 21, width: 18, height: 18, rx: 4, fill: FILL[c], opacity: k && dead ? .2 : c === 'no' ? .7 : 1 }))); });
    fill(shot, svg);
    // Both methods on one scale of time
    const T = Math.max(P.total, Q.total); const W = 720; const lane = (Z, y, name, on) => [s('text', { x: 0, y: y - 6, style: `font-size:13px;${on ? 'font-weight:650;fill:var(--text)' : ''}` }, `${name} : ${sec(Z.total)}, arrêt ${sec(Z.down)}`), ...Z.rounds.map((x, k) => { const w = Math.max(3, (x.t / T) * W - 1.5); return [s('rect', { x: (x.at / T) * W, y, width: w, height: 24, rx: 4, fill: x.stopped ? 'var(--red)' : 'var(--c)', opacity: on ? (x.stopped ? 1 : .55 + (k % 2) * .25) : .3 }), w > 46 ? s('text', { x: (x.at / T) * W + w / 2, y: y + 16, 'text-anchor': 'middle', style: 'fill:var(--on-accent);font-weight:620' }, `${num(x.gb, 3)} Go`) : null]; }).flat()];
    fill(line, s('svg', { class: 'at-svg', viewBox: '0 0 720 112', role: 'img', 'aria-label': 'Durée des deux méthodes' }, lane(P, 20, 'Pre-copy', how === 'pre'), lane(Q, 74, 'Post-copy', how === 'post'), s('line', { x1: (t / T) * W, x2: (t / T) * W, y1: how === 'pre' ? 14 : 68, y2: how === 'pre' ? 50 : 104, stroke: 'var(--text)', 'stroke-width': 2.5 })));
    slide.value = (t / R().total) * 1000;
    words.innerHTML = dead ? (how === 'pre' ? '<b>La VM est sauvée.</b> La source tournait encore et possède le dernier état : on recommencera plus tard.' : i > 0 ? '<b>La VM est perdue.</b> Elle tournait déjà sur la destination, et une partie de sa mémoire n’existait plus que là.' : '<b>La VM était encore entière sur la source</b> : la panne est arrivée avant la bascule. Réessaie un peu plus tard.') : end ? `<b>Terminé en ${sec(R().total)}.</b> La VM a été arrêtée ${sec(R().down)}. ${num(R().sent, 2)} Go ont voyagé pour ${o.ram} Go de mémoire.${how === 'pre' && P.forced ? ' <b>Le délai maximal a coupé court</b> : il restait trop à copier, d’où ce long arrêt.' : ''}${how === 'post' ? ` Environ ${Q.faults} fois, la VM a attendu une page restée sur la source.` : ''}` : how === 'pre' ? (down ? `<b>On suspend la VM</b> et on copie les ${num(r.gb, 3)} Go restants.` : i ? `Tour ${i + 1} : on recopie les <b>${num(r.gb, 3)} Go</b> modifiés pendant le tour précédent.` : `Tour 1 : toute la mémoire, <b>${o.ram} Go</b>. La VM continue de travailler, et salit des pages (en rouge).`) : i ? 'La VM <b>tourne déjà</b> sur la destination. Le reste de la mémoire la rejoint ; en jaune, les pages demandées.' : '<b>La VM est suspendue</b> : on copie son état d’exécution (processeur, registres, premières pages).';
    if (end && how === 'pre' && o.ram === 8 && o.net === 1 && o.dirty === .25 && o.seuil === .2) seen.exam = true;
    fill(sum, table(['', 'Pre-copy', 'Post-copy'], [['Durée totale', sec(P.total), sec(Q.total)], ['VM arrêtée', sec(P.down) + (P.forced ? ' (délai atteint)' : ''), sec(Q.down)], ['Données envoyées', `${num(P.sent, 2)} Go`, `${num(Q.sent, 2)} Go`], ['Tours', String(P.rounds.length), '1 seul passage'], ['Panne pendant la copie', 'la source reprend', 'état partagé : perdu']]));
    crash.disabled = end || !!dead; defis.check({ P, Q });
  }
  const crash = h('button.at-btn.small', { type: 'button', onclick: () => { stop(); if (t === 0) t = R().total * .5; const { i, end } = at(); if (end) return; dead = true; if (how === 'pre') seen.pre = true; else if (i > 0) seen.post = true; draw(); } }, 'La destination tombe en panne');
  const el = page({ lab, tabs }, two([panel('', h('div.at-row', { style: { justifyContent: 'space-between', flexWrap: 'wrap' } }, pick.el, h('div.at-row', play, crash)), shot, slide, words, legend([['var(--c)', 'page à jour'], ['var(--red)', 'modifiée depuis sa copie'], ['var(--yellow)', 'demandée d’urgence']])), panel('La course', line, sum)], [panel('La VM et le réseau', knobs.map((k) => k.el), paging.el), defis.el, h('p.at-soft', 'Les tours suivent le calcul de l’examen blanc 3. L’état d’exécution du post-copy est fixé à 0,1 Go, et le nombre d’attentes est un ordre de grandeur.')]));
  calc(); return { el, destroy: () => cancelAnimationFrame(raf) };
};
