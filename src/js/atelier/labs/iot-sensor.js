// MCH-007, the course's bottle filler: it measures every 5 s, decides, and talks to the cloud. Or not.
import { page, panel, two, button, knob, tick, choice, challenges, table, plot, h, s, fill } from './kit.js';
import { num } from '../core.js';

const EVERY = [[1, 'chaque mesure'], [12, '1 moyenne par minute'], [60, '1 moyenne par 5 min'], [720, '1 moyenne par heure']];
const N = 110; const SIZE = 100;
const clock = (t) => [t / 3600, (t / 60) % 60, t % 60].map((x) => String(Math.floor(x)).padStart(2, '0')).join(':');
const NAME = { RUNNING: ['Running', 'var(--green)'], WARNING: ['Running, warning', 'var(--yellow)'], FAULT: ['Fault', 'var(--red)'], MAINTENANCE: ['Maintenance', 'var(--blue)'], BROKEN: ['Abîmée', 'var(--red)'] };

export function machine(o) {
  const z = { t: 0, temp: 77, heat: 0, state: 'RUNNING', over: 0, bag: [], seen: [], telemetry: 0, alerts: 0, lost: 0, buffer: [], cut: false, cutFor: 0, n: 0, pts: [], log: [], hot: null, delay: null, late: [], spike: 0, last: null, measured: 0 };
  const say = (text, k = '') => { z.log.unshift({ at: clock(z.t), text, k }); z.log.length = Math.min(z.log.length, 60); };
  const u = (a, b) => a + o.rnd() * (b - a);
  const cool = () => { z.temp += z.heat; z.heat = 0; };
  const stop = (who) => { if (z.state === 'FAULT' || z.state === 'BROKEN') return; z.state = 'FAULT'; cool(); z.stoppedBy = who; z.stoppedCut = z.cut; z.delay = z.hot == null ? null : z.t - z.hot; say(`${who === 'edge' ? 'L’edge' : 'Le cloud'} arrête la machine${z.delay == null ? '' : `, ${z.delay} s après le dépassement`}.`, 'er'); };
  // What reaches the cloud: a message, now or after the outage
  const send = (msg) => { if (z.cut) { if (o.store) z.buffer.push(msg); else z.lost += msg.of; return false; } if (msg.k === 'alert') z.alerts += 1; else z.telemetry += 1; z.last = msg; if (o.where === 'cloud' && msg.k !== 'alert') z.late.push({ at: z.t + 2, v: msg.max ?? msg.temperature }); return true; };
  z.cutLine = (v) => { z.cut = v; if (v) { z.cutFor = 0; z.lostAt = z.lost; say('Internet est coupé.', 'er'); } else { const n = z.buffer.length; for (const b of z.buffer.splice(0)) send(b); z.saved = n > 0 && z.cutFor >= 60 && z.lost === z.lostAt; say(n ? `Internet revient : ${n} message(s) gardé(s) sur place partent d’un coup.` : `Internet revient. ${z.lost - (z.lostAt || 0)} mesure(s) perdue(s).`, n ? 'in' : ''); } };
  z.repair = () => { z.state = 'MAINTENANCE'; z.heat = 0; z.fix = 6; say('Maintenance : 30 secondes, puis elle repart.'); };
  z.step = (quiet) => {
    z.t += 5; z.n += 1;
    if (z.state === 'MAINTENANCE') { z.temp += (72 - z.temp) * .3; z.fix -= 1; if (z.fix <= 0) { z.state = 'RUNNING'; z.over = 0; z.hot = null; z.temp = 76; say('La machine redémarre.', 'in'); } } else if (z.state === 'FAULT' || z.state === 'BROKEN') z.temp += (45 - z.temp) * .04;
    else { z.temp = Math.max(70, Math.min(85, z.temp + (77.2 - z.temp) * .08 + u(-1.5, 1.5))); if (z.heat) z.heat += 2.4; }
    const on = z.state === 'RUNNING' || z.state === 'WARNING';
    const real = z.temp + z.heat;
    const read = Math.round((z.spike ? 98 : real) * 100) / 100; const glitch = z.spike; z.spike = 0;
    const x = { temperature: read, vibration: Math.round((on ? u(1.5, 3.5) + z.heat / 14 : 0) * 100) / 100, pressure: Math.round((on ? u(5, 7) : 0) * 100) / 100, energy: Math.round((on ? u(1, 2) + z.heat / 40 : .1) * 100) / 100 };
    z.measured += 1; z.now = x;
    if (on && real > o.fault && z.hot == null) z.hot = z.t; if (on && real <= o.fault) z.hot = null;
    // Decide, on site
    let sent = false;
    if (on && o.where === 'edge') {
      z.over = read > o.fault ? z.over + 1 : 0;
      if (z.over >= o.hold) { stop('edge'); send({ k: 'alert', of: 0, status: 'FAULT', temperature: read }); sent = true; if (glitch) z.fooled = true; } else { const w = read > o.warn; if (w && z.state === 'RUNNING') { z.state = 'WARNING'; if (!quiet) say(`${num(read)} °C : warning.`, 'wa'); send({ k: 'alert', of: 0, status: 'WARNING', temperature: read }); sent = true; } else if (!w && z.state === 'WARNING') z.state = 'RUNNING'; if (glitch) { z.ignored = true; say('Une seule mesure à 98 °C, puis tout redevient normal : l’edge l’ignore.', 'in'); } }
    }
    // Communicate
    z.bag.push(x);
    if (z.bag.length >= o.every) { const L = z.bag.splice(0); const avg = (k) => Math.round((L.reduce((a, b) => a + b[k], 0) / L.length) * 100) / 100; const msg = { k: 'telemetry', of: L.length, temperature: avg('temperature'), vibration: avg('vibration'), pressure: avg('pressure'), energy: avg('energy') }; sent = send(msg) || sent; }
    // Decide, far away: only what arrived, and later
    if (o.where === 'cloud') { const L = z.late.filter((l) => l.at <= z.t); z.late = z.late.filter((l) => l.at > z.t); if (on && !z.cut && L.some((l) => l.v > o.fault)) stop('cloud'); }
    if ((z.state === 'RUNNING' || z.state === 'WARNING') && real > 110) { z.state = 'BROKEN'; cool(); z.brokenCut = z.cut; say(`${num(real)} °C : personne n’a arrêté la machine. Le moteur est grillé.`, 'er'); }
    if (z.cut) z.cutFor += 5;
    if (!quiet) { z.pts.push({ t: z.t, v: read, st: z.state, sent }); if (z.pts.length > N) z.pts.shift(); }
    return z;
  };
  z.say = say;
  return z;
}

export default async ({ m, lab, tabs }) => {
  const o = { every: 1, warn: 82, fault: 90, hold: 1, where: 'edge', store: false, rnd: Math.random };
  const done = {}; let z = machine(o); let timer = null; let day = null;
  const defis = challenges(m, lab, [
    { id: 'tout', t: 'Envoie **tout** pendant une journée. Combien de messages ?', ok: () => done.day === 17280 },
    { id: 'minute', t: 'Même journée, **12 fois moins** de messages.', ok: () => done.day === 1440 },
    { id: 'edge', t: 'Surchauffe **pendant une coupure** : la machine s’arrête quand même.', ok: () => z.state === 'FAULT' && z.stoppedBy === 'edge' && z.stoppedCut },
    { id: 'cloud', t: 'Montre pourquoi le cloud est « inadapté aux systèmes de sécurité critiques » : laisse-le décider, et **grille le moteur**.', ok: () => z.state === 'BROKEN' && o.where === 'cloud' },
    { id: 'tampon', t: 'Coupe Internet **au moins une minute** et ne perds **aucune** mesure.', ok: () => z.saved },
    { id: 'pic', t: 'Le capteur se trompe une fois (98 °C) : la machine **ne doit pas** s’arrêter.', ok: () => z.ignored },
  ]);
  const top = h('div'); const chart = h('div'); const nums = h('div'); const last = h('pre.at-console', { style: { fontSize: '13px' } }); const log = h('div.at-console', { style: { maxHeight: '230px' } }); const dayOut = h('div');
  const P = plot({ w: 720, h: 270, x: [0, N], y: [40, 115], labels: ['', '°C'] });
  P.back.querySelectorAll('text').forEach((t) => { if (+t.getAttribute('y') > 270 - 34 + 10 && t.getAttribute('text-anchor') === 'middle') t.remove(); });
  fill(chart, P.svg);
  // The filler and its conveyor
  const belt = s('g'); const lamp = s('circle', { cx: 356, cy: 26, r: 9 }); const word = s('text', { x: 376, y: 31, style: 'font-size:16px;font-weight:650;fill:var(--text)' }); const net = s('text', { x: 706, y: 31, 'text-anchor': 'end', style: 'font-size:14px' });
  const bottle = (x, full) => s('g', { transform: `translate(${x} 0)` }, s('path', { d: 'M-11 116V84q0-8 6-12V58h10v14q6 4 6 12v32z', fill: 'var(--surface0)', stroke: 'var(--overlay0)', 'stroke-width': 1.6 }), full ? s('rect', { x: -9, y: 116 - 34 * full, width: 18, height: 34 * full, rx: 3, fill: 'var(--c)', opacity: .75 }) : null);
  fill(top, s('svg', { class: 'at-svg', viewBox: '0 0 720 140', role: 'img', 'aria-label': 'La remplisseuse' }, s('text', { x: 14, y: 31, style: 'font-size:16px;font-weight:700;fill:var(--text)' }, 'MCH-007'), s('text', { x: 98, y: 31, style: 'font-size:14px' }, 'remplisseuse, ligne 2'), belt, s('rect', { x: 0, y: 117, width: 720, height: 9, rx: 4, fill: 'var(--overlay0)' }), s('rect', { x: 338, y: 40, width: 44, height: 12, rx: 4, fill: 'var(--subtext0)' }), lamp, word, net));
  let move = 0;
  const every = h('select', { 'aria-label': 'Ce que l’edge envoie', onchange: () => { o.every = +every.value; z.bag = []; paint(); } }, EVERY.map(([v, t]) => h('option', { value: v }, t)));
  const where = choice([['edge', 'L’edge'], ['cloud', 'Le cloud']], 'edge', (v) => { o.where = v; z.late = []; paint(); });
  const warn = knob('Seuil warning', { min: 72, max: 100, value: 82, show: (v) => `${v} °C` }, (v) => { o.warn = v; paint(); });
  const fault = knob('Seuil fault', { min: 80, max: 108, value: 90, show: (v) => `${v} °C` }, (v) => { o.fault = v; paint(); });
  const hold = knob('Mesures de suite avant l’arrêt', { min: 1, max: 5, value: 1 }, (v) => { o.hold = v; });
  const store = tick('Garder les messages pendant une coupure', false, (v) => { o.store = v; });
  const cut = h('button.at-btn.small', { type: 'button', onclick: () => { z.cutLine(!z.cut); paint(); } });
  const speed = choice([[0, 'Pause'], [1000, '× 5'], [160, '× 30'], [50, '× 100']], matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160, (v) => run(+v));
  function run(ms) { clearInterval(timer); timer = ms ? setInterval(() => { if (!el.isConnected && z.n > 3) { clearInterval(timer); return; } z.step(); paint(); }, ms) : null; }
  function paint() {
    const [name, color] = NAME[z.state]; const on = z.state === 'RUNNING' || z.state === 'WARNING';
    lamp.setAttribute('fill', color); word.textContent = `${name}, ${z.now ? num(z.now.temperature) : 77} °C`; net.textContent = z.cut ? `Internet coupé${z.buffer.length ? `, ${z.buffer.length} en attente` : ''}` : 'Internet : connecté'; net.style.fill = z.cut ? 'var(--red)' : '';
    if (on) move = (move + 12) % 60; fill(belt, Array.from({ length: 14 }, (_, i) => { const x = i * 60 - 60 + move; return bottle(x, x < 345 ? 0 : x < 375 ? .5 : 1); }));
    const L = z.pts; const X = (i) => P.X(i + N - L.length); fill(P.front, [[o.warn, 'var(--yellow)', 'warning'], [o.fault, 'var(--red)', 'fault']].map(([v, c, t]) => s('g', s('line', { x1: P.X(0), x2: P.X(N), y1: P.Y(v), y2: P.Y(v), stroke: c, 'stroke-width': 1.6, 'stroke-dasharray': '6 5' }), s('text', { x: P.X(0) + 5, y: P.Y(v) - 5, style: `fill:${c}` }, `${t} ${v} °C`))),
      L.length > 1 ? s('polyline', { points: L.map((p, i) => `${X(i)},${P.Y(Math.min(115, p.v))}`).join(' '), fill: 'none', stroke: 'var(--c)', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }) : null,
      L.map((p, i) => (p.sent ? s('rect', { x: X(i) - 1.5, y: 240, width: 3, height: 9, fill: 'var(--c)' }) : null)), s('text', { x: P.X(0), y: 264 }, `Un trait = un message vers le cloud. Il est ${clock(z.t)}.`));
    fill(nums, table(['Depuis le début', ''], [['Mesures', num(z.measured)], ['Messages de télémétrie', num(z.telemetry)], ['Alertes envoyées tout de suite', num(z.alerts)], ['Mesures perdues', z.lost ? `**${num(z.lost)}**` : '0'], ['Réaction au dernier dépassement', z.delay == null ? 'aucune' : `${z.delay} s`]]));
    last.textContent = z.last ? JSON.stringify({ device: 'MCH-007', ...(z.last.k === 'alert' ? { status: z.last.status, temperature: z.last.temperature } : { temperature: z.last.temperature, vibration: z.last.vibration, pressure: z.last.pressure, energy: z.last.energy }) }, null, 1) : 'Rien n’est encore parti.';
    log.innerHTML = z.log.map((l) => `<div class="${l.k}"><span class="no">${l.at}</span>  ${l.text}</div>`).join('') || '<span class="no">Rien à signaler.</span>';
    cut.textContent = z.cut ? 'Rétablir Internet' : 'Couper Internet'; defis.check();
  }
  function oneDay() {
    const d = machine({ ...o, rnd: Math.random }); for (let i = 0; i < 17280; i += 1) d.step(true); done.day = d.telemetry; const b = d.telemetry * SIZE;
    fill(dayOut, h('p', { html: `<b>${num(d.measured)}</b> mesures, <b>${num(d.telemetry)}</b> messages de télémétrie, ${num(b / 1e6)} Mo à ${SIZE} octets par message${o.every > 1 ? ` : <b>${num(17280 / d.telemetry)} fois moins</b> que tout envoyer` : ''}.` }), o.every >= 60 ? h('p.at-soft', 'Une moyenne aussi longue cache les pics : garde les alertes à l’edge.') : null); defis.check();
  }
  const el = page({ lab, tabs }, two([
    panel('', top, chart, h('div.at-row', speed.el)),
    panel('Provoquer', h('div.at-row', button('Surchauffe', () => { if (z.state === 'RUNNING' || z.state === 'WARNING') { z.heat = 2; z.say('Le palier s’use : la température monte.', 'wa'); paint(); } }, true), button('Une mesure fausse', () => { z.spike = 1; }), cut, button('Réparer', () => { z.repair(); paint(); }), button('Recommencer', () => { z = machine(o); paint(); }))),
    panel('Journal de la machine', log)], [
    panel('Ce que fait l’edge', h('label.at-field', h('span', 'Il envoie'), every), h('p', { style: { margin: '12px 0 6px' } }, 'Qui décide d’arrêter ?'), where.el, warn.el, fault.el, hold.el, store.el),
    defis.el, panel('Une journée d’un coup', h('div.at-row', button('Simuler 24 heures', oneDay, true)), dayOut),
    panel('Compteurs', nums), panel('Le dernier message', last)]), h('p.at-soft', 'Les plages normales, l’intervalle de 5 s et les 4 états viennent du cours. La surchauffe, les seuils et le délai de 2 s vers le cloud sont notre simulation.'));
  for (let i = 0; i < 40; i += 1) z.step(); paint(); run(+speed.value);
  return { el, destroy: () => clearInterval(timer) };
};
