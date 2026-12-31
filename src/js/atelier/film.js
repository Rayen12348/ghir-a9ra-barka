// The network film: who sent what to whom, drawn from the traffic captured while the programs ran.
import { h, s, fill, plural } from './core.js';

const PROTO = { TCP: 'TCP', UDP: 'UDP', RMI: 'RMI (JRMP)', GIOP: 'CORBA (IIOP)', JMS: 'JMS' };
let serial = 0;
export function filmView(film, { empty = 'Aucun échange sur le réseau.', play = true } = {}) {
  const root = h('div.fm');
  if (!film?.messages?.length) { root.append(h('p.at-soft', empty)); return root; }
  const id = `fm${serial += 1}`;
  const light = film.messages.filter((m) => m.leger).length;
  let all = light === film.messages.length; // nothing but openings and closings: show them
  let picked = null;
  let lines = [];
  let frame = 0;
  const board = h('div.fm-board');
  const card = h('div.fm-card', { hidden: true });
  root.append(h('div.fm-bar', h('span.at-soft', `${plural(film.messages.length, 'échange capturé', 'échanges capturés')}${film.coupe ? ' (les premiers)' : ''}. Clique sur une flèche.`),
    h('button.at-link', { type: 'button', onclick: () => run() }, 'Rejouer'),
    light && !all ? h('label.at-tick', h('input', { type: 'checkbox', onchange: (e) => { all = e.target.checked; draw(); } }), 'Détails techniques') : null), board, card);
  function draw() {
    const A = film.acteurs;
    const M = film.messages.filter((m) => all || !m.leger || m.erreur);
    const W = Math.max(560, A.length * 220);
    const top = 62;
    const H = top + Math.max(1, M.length) * 46 + 22;
    const x = Object.fromEntries(A.map((a, i) => [a.id, ((i + 0.5) * W) / A.length]));
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Échanges entre les programmes', style: { maxWidth: `${W * 1.15}px`, minWidth: `${A.length * 165}px` } });
    svg.append(s('defs', {}, ['n', 'e'].map((k) => s('marker', { id: `${id}${k}`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, s('path', { d: 'M0 .8L9 5L0 9.2z', class: `fm-tip ${k}` })))));
    for (const a of A) {
      const w = Math.max(96, a.nom.length * 8 + 26);
      svg.append(s('line', { x1: x[a.id], x2: x[a.id], y1: 44, y2: H - 6, class: 'fm-life' }), s('g', { class: `fm-who ${a.role}` }, s('rect', { x: x[a.id] - w / 2, y: 9, width: w, height: 32, rx: 9 }), s('text', { x: x[a.id], y: 30, 'text-anchor': 'middle' }, a.nom)));
    }
    lines = M.map((m, i) => {
      const y = top + i * 46 + 24;
      const x1 = x[m.de];
      const lost = !m.vers || x[m.vers] == null;
      const x2 = lost ? x1 + (x1 > W / 2 ? -110 : 110) : x[m.vers];
      const dir = x2 > x1 ? 1 : -1;
      const max = Math.max(14, Math.floor(Math.abs(x2 - x1) / 7.1));
      const cut = (t, n) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
      const g = s('g', { class: `fm-msg ${A.find((a) => a.id === m.de)?.role || 'client'}${m.leger ? ' light' : ''}${m.erreur ? ' ko' : ''}${m === picked ? ' on' : ''}`, tabindex: 0, role: 'button', 'aria-label': `${m.titre}. ${m.detail}`, onclick: () => pick(m), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(m); } } },
        s('rect', { x: Math.min(x1, x2) - 4, y: y - 26, width: Math.abs(x2 - x1) + 8, height: 40, rx: 7, class: 'fm-zone' }),
        s('line', { x1: x1 + 4 * dir, y1: y, x2: x2 - 5 * dir, y2: y, class: `fm-line${m.retour ? ' back' : ''}`, 'marker-end': `url(#${id}${m.erreur ? 'e' : 'n'})` }),
        lost ? s('path', { d: `M${x2 - 6} ${y - 6}l12 12m0-12l-12 12`, class: 'fm-cross' }) : null,
        s('text', { x: (x1 + x2) / 2, y: y - 8, 'text-anchor': 'middle', class: 'fm-t' }, cut(m.titre, max)),
        m.detail && (m.erreur || all) ? s('text', { x: (x1 + x2) / 2, y: y + 14, 'text-anchor': 'middle', class: 'fm-d' }, cut(m.detail, max + 6)) : null);
      svg.append(g);
      return g;
    });
    fill(board, svg);
  }
  function pick(m) {
    picked = picked === m ? null : m;
    draw();
    card.hidden = !picked;
    if (!picked) return;
    const name = (k) => film.acteurs.find((a) => a.id === k)?.nom || 'personne';
    fill(card, h('strong', m.titre), h('p.at-soft', `${name(m.de)} vers ${name(m.vers)}, ${PROTO[m.proto] || m.proto}${m.octets ? `, ${plural(m.octets, 'octet')}` : ''}, port ${m.port ?? '?'}, à ${m.t.toLocaleString('fr-FR')} ms`), m.detail ? h('p', m.detail) : null, m.hexa ? h('pre', m.hexa) : null);
  }
  function run() {
    cancelAnimationFrame(frame);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t0 = performance.now();
    const d = Math.min(420, 5000 / lines.length);
    lines.forEach((g) => g.classList.add('off'));
    const step = (t) => { const n = Math.floor((t - t0) / d); lines.forEach((g, i) => g.classList.toggle('off', i > n)); if (n < lines.length && root.isConnected) frame = requestAnimationFrame(step); else lines.forEach((g) => g.classList.remove('off')); };
    frame = requestAnimationFrame(step);
  }
  draw();
  if (play) requestAnimationFrame(() => run());
  return root;
}
export const consoles = (out) => h('div.at-consoles', Object.entries(out || {}).filter(([p]) => !['annuaire', 'courtier'].includes(p)).map(([p, t]) => h('div', h('p.at-src', p), h('div.at-console', t.trim() || h('span.no', '(rien affiché)')))));
