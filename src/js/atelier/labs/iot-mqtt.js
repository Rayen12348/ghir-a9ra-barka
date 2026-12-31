// A broker with its clients. The link loses packets when asked to: that is what tells QoS 0, 1 and 2 apart.
import { page, panel, button, knob, tick, choice, challenges, table, h, s, fill } from './kit.js';
import { broker, validFilter, readAcl } from '../engines/mqtt-core.js';
import { escape, num } from '../core.js';

const T = (id, what = 'telemetry', line = 2) => `factory/production-line-${line}/machine/${id}/${what}`;
const ACL = `# Chaque machine : écrire SA télémétrie, lire SES commandes
user MCH-007
topic write factory/production-line-2/machine/MCH-007/telemetry
topic read factory/production-line-2/machine/MCH-007/commands

user MCH-003
topic write factory/production-line-1/machine/MCH-003/telemetry
topic read factory/production-line-1/machine/MCH-003/commands

# Le poste de contrôle lit tout et commande
user controle
topic read factory/#
topic write factory/+/machine/+/commands

user tableau
topic read factory/+/machine/+/telemetry

# « intrus » n'est écrit nulle part : il n'a aucun droit`;
const WHO = [['MCH-007', 'machine, ligne 2'], ['MCH-003', 'machine, ligne 1'], ['intrus', 'on ne sait pas qui'], ['tableau', 'tableau de bord'], ['controle', 'poste de contrôle'], ['cloud', 'vers le cloud']];

// One hop with its handshake, on a link that loses packets. → { copies received, packets: [[direction, name, lost]] }
export function hop(qos, loss, rnd = Math.random) {
  const P = []; let copies = 0;
  const go = (dir, name) => { const lost = rnd() < loss; P.push([dir, name, lost]); return !lost; };
  if (qos === 0) return { copies: go('→', 'PUBLISH') ? 1 : 0, packets: P };
  if (qos === 1) { for (let i = 0; i < 60; i += 1) { if (go('→', i ? 'PUBLISH (renvoi)' : 'PUBLISH')) { copies += 1; if (go('←', 'PUBACK')) break; } } return { copies, packets: P }; }
  for (let i = 0; i < 60; i += 1) if (go('→', i ? 'PUBLISH (renvoi)' : 'PUBLISH')) { copies = 1; if (go('←', 'PUBREC')) break; }
  for (let i = 0; i < 60; i += 1) if (go('→', i ? 'PUBREL (renvoi)' : 'PUBREL') && go('←', 'PUBCOMP')) break;
  return { copies, packets: P };
}

export default async ({ m, lab, tabs }) => {
  const seen = { late: false, dup: false, exact: false, min: false, back: false, denied: false, two: false };
  let B; let boxes; let trace; let acl = false; let count = 0; let load = 0;
  const loss = knob('Pertes sur le réseau', { min: 0, max: 60, step: 5, value: 0, show: (v) => `${v} %` });
  const defis = challenges(m, lab, [
    { id: 'joker', t: 'Avec **un seul** abonnement à joker, le tableau de bord reçoit la télémétrie des **deux** machines, et rien d’autre.', ok: () => seen.two },
    { id: 'retain', t: 'Publie avec **retain**, puis abonne un client : il reçoit la dernière valeur tout de suite.', ok: () => seen.late },
    { id: 'min', t: 'Publie en QoS 2 un message qui arrive en **QoS 0**. Qui a décidé ?', ok: () => seen.min },
    { id: 'doublon', t: 'Sur un réseau qui perd des paquets, obtiens un **doublon**.', ok: () => seen.dup },
    { id: 'exact', t: 'Avec au moins **40 %** de pertes, envoie 20 messages : 20 reçus, **ni plus ni moins**.', ok: () => seen.exact },
    { id: 'coupure', t: 'Débranche un abonné, publie, rebranche-le : il **rattrape** le message.', ok: () => seen.back },
    { id: 'acl', t: 'Fais refuser par l’ACL un arrêt de MCH-007 envoyé par **l’intrus**.', ok: () => seen.denied },
  ]);
  const board = h('div'); const cards = h('div.at-tiles'); const log = h('div.at-console', { tabindex: 0, style: { maxHeight: '330px' } }); const bench = h('div'); const kept = h('div');

  function reset() {
    B = broker(); boxes = {}; trace = []; count = 0; load = 0;
    for (const [id] of WHO) { boxes[id] = []; B.connect(id, { persistent: true, message: (x) => receive(id, x) }); }
    if (acl) B.acl = readAcl(rules.value).rules;
    B.subscribe('controle', 'factory/#', 1); B.subscribe('MCH-007', T('MCH-007', 'commands'), 2);
  }
  // From the broker to one subscriber
  function receive(id, x) {
    const r = hop(x.qos, loss.value / 100); load += r.packets.length;
    trace.push({ t: 'hop', a: 'broker', b: id, r, qos: x.qos });
    for (let i = 0; i < r.copies; i += 1) boxes[id].unshift({ ...x, copy: i, n: count });
    if (r.copies > 1) seen.dup = true;
    if (x.qos === 0 && x.sent === 2 && r.copies) seen.min = true;
    if (x.retained) seen.late = true;
  }
  const publish = (id, topic, payload, o) => {
    count += 1; const r = hop(o.qos, loss.value / 100); load += r.packets.length;
    trace.push({ t: 'send', a: id, topic, payload, o, r });
    if (r.copies > 1) seen.dup = true;
    let out = {};
    if (!r.copies) out = B.publish(id, topic, payload, o).error && acl ? { error: 'perdu' } : {};
    if (r.copies) for (let i = 0; i < r.copies; i += 1) { out = B.publish(id, topic, payload, o); if (out.error) { trace.push({ t: 'no', a: id, e: out.error, topic }); if (acl && id === 'intrus' && /MCH-007\/commands$/.test(topic)) seen.denied = true; break; } }
    return out;
  };
  // ── What can be typed
  const who = h('select', { 'aria-label': 'Qui publie' }, WHO.map(([id]) => h('option', { value: id }, id)));
  const topic = h('input', { type: 'text', 'aria-label': 'Topic', value: T('MCH-007'), spellcheck: 'false', list: 'at-topics', style: { width: '100%', fontFamily: 'var(--font-mono)', fontSize: '13px' } });
  const list = h('datalist', { id: 'at-topics' }, [T('MCH-007'), T('MCH-003', 'telemetry', 1), T('MCH-007', 'commands'), T('MCH-003', 'commands', 1), T('MCH-007', 'status')].map((v) => h('option', { value: v })));
  const load1 = h('input', { type: 'text', 'aria-label': 'Message', value: '{"temperature": 74.86}', spellcheck: 'false', style: { width: '100%', fontFamily: 'var(--font-mono)' } });
  who.onchange = () => { const id = who.value; if (id.startsWith('MCH')) { topic.value = T(id, 'telemetry', id === 'MCH-003' ? 1 : 2); load1.value = '{"temperature": 74.86}'; } else { topic.value = T('MCH-007', 'commands'); load1.value = 'stop'; } };
  const qos = choice([[0, 'QoS 0'], [1, 'QoS 1'], [2, 'QoS 2']], 0);
  const keep = tick('retain : le broker garde ce message', false);
  const note = h('p.at-soft', { role: 'status' });
  function once() {
    trace = []; const r = publish(who.value, topic.value.trim(), load1.value, { qos: +qos.value, retain: keep.value });
    note.textContent = r.error === 'perdu' ? '' : r.error || ''; draw(true);
  }
  function many() {
    trace = []; load = 0; for (const k of Object.keys(boxes)) boxes[k] = [];
    const q = +qos.value; const n0 = count;
    for (let i = 1; i <= 20; i += 1) { const e = publish(who.value, topic.value.trim(), `n° ${i}`, { qos: q, retain: keep.value }); if (e.error && e.error !== 'perdu') { note.textContent = e.error; draw(); return; } }
    note.textContent = '';
    const rows = Object.entries(boxes).filter(([id]) => id !== who.value && B.clients.get(id).subs.length).map(([id, L]) => { const u = new Set(L.map((x) => x.payload)).size; return { id, got: L.length, u, dup: L.length - u, lost: 20 - u, qos: L[0]?.qos }; }).filter((r) => r.got || r.lost === 20);
    fill(bench, rows.some((r) => r.got) || loss.value ? [table(['20 messages vers', 'Reçus', 'Perdus', 'Doublons'], rows.filter((r) => r.got).map((r) => [r.id + (r.qos != null ? ` (QoS ${r.qos})` : ''), String(r.got), r.lost ? `**${r.lost}**` : '0', r.dup ? `**${r.dup}**` : '0'])), h('p.at-soft', `${num(load)} paquets sur le réseau pour ces ${count - n0} messages, accusés et renvois compris.`)] : h('p.at-soft', 'Personne n’est abonné à ce topic.'));
    if (loss.value >= 40 && rows.some((r) => r.got === 20 && !r.dup && !r.lost && r.qos === 2)) seen.exact = true;
    draw();
  }
  const rules = h('textarea', { rows: 15, spellcheck: 'false', 'aria-label': 'Fichier ACL', style: { width: '100%', fontFamily: 'var(--font-mono)', fontSize: '13px' } }); rules.value = ACL;
  const aclNote = h('p.at-soft', { role: 'status' });
  const useAcl = () => { const r = readAcl(rules.value); B.acl = acl ? r.rules : null; aclNote.innerHTML = r.errors.length ? r.errors.map((e) => `Ligne ${e.line} : ${escape(e.text)}`).join('<br>') : acl ? `${r.rules.length} règles appliquées. Tout ce qui n’est pas permis est refusé.` : 'Sans ACL, n’importe quel client publie et lit partout.'; draw(); };
  const aclOn = tick('Appliquer ces règles', false, (v) => { acl = v; useAcl(); });
  rules.oninput = () => { if (acl) useAcl(); };

  // ── The picture
  const place = (i) => (i < 3 ? [96, 46 + i * 92] : [664, 46 + (i - 3) * 92]);
  const at = (id) => (id === 'broker' ? [380, 138] : place(WHO.findIndex(([x]) => x === id)));
  function scene(move) {
    const svg = s('svg', { class: 'at-svg', viewBox: '0 0 760 276', role: 'img', 'aria-label': 'Les clients autour du broker' });
    WHO.forEach(([id, d], i) => { const [x, y] = place(i); const c = B.clients.get(id); const side = i < 3 ? 1 : -1; svg.append(s('line', { x1: x + side * 82, y1: y, x2: 380 - side * 74, y2: 138, stroke: c.on ? 'var(--overlay0)' : 'var(--red)', 'stroke-width': 2, 'stroke-dasharray': c.on ? null : '4 7' }), s('rect', { x: x - 82, y: y - 25, width: 164, height: 50, rx: 12, fill: 'var(--surface0)', stroke: c.on ? 'var(--c)' : 'var(--overlay0)', 'stroke-width': 1.6, opacity: c.on ? 1 : .55 }), s('text', { x, y: y - 3, 'text-anchor': 'middle', style: 'font-weight:650;font-size:15px;fill:var(--text)' }, id), s('text', { x, y: y + 15, 'text-anchor': 'middle', style: 'font-size:12.5px' }, c.on ? d : 'débranché')); });
    svg.append(s('rect', { x: 306, y: 100, width: 148, height: 76, rx: 16, fill: 'var(--c)' }), s('text', { x: 380, y: 134, 'text-anchor': 'middle', style: 'font-weight:700;font-size:18px;fill:var(--on-accent)' }, 'Broker'), s('text', { x: 380, y: 155, 'text-anchor': 'middle', style: 'font-size:12.5px;fill:var(--on-accent)' }, `${B.kept.size} message(s) gardé(s)`));
    fill(board, svg);
    if (!move || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fly = (a, b, lost, wait) => { const [x1, y1] = at(a); const [x2, y2] = at(b); const e = lost ? .5 : 1; const dot = s('circle', { r: 8, cx: x1, cy: y1, fill: lost ? 'var(--red)' : 'var(--c)', opacity: 0 }); svg.append(dot); const an = dot.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${(x2 - x1) * e}px, ${(y2 - y1) * e}px)`, opacity: lost ? 0 : 1 }], { duration: 620, delay: wait, easing: 'ease-in-out', fill: 'backwards' }); an.onfinish = () => dot.remove(); };
    let first = true;
    for (const x of trace) { if (x.t === 'send') { fly(x.a, 'broker', !x.r.copies, 0); first = false; } if (x.t === 'hop') fly('broker', x.b, !x.r.copies, first ? 0 : 640); }
  }
  const steps = (r) => r.packets.map(([d, n, lost]) => `<span class="${lost ? 'er' : 'no'}">${d} ${n}${lost ? ' perdu' : ''}</span>`).join('  ');
  function draw(move) {
    scene(move);
    // One subscription is enough for both machines
    { const c = B.clients.get('tableau'); const L = boxes.tableau; seen.two ||= c.subs.length === 1 && /[+#]/.test(c.subs[0].filter) && L.some((x) => /MCH-007\/telemetry$/.test(x.topic)) && L.some((x) => /MCH-003\/telemetry$/.test(x.topic)) && L.every((x) => /telemetry$/.test(x.topic)) && !/#$/.test(c.subs[0].filter); }
    fill(cards, WHO.map(([id]) => {
      const c = B.clients.get(id); const f = h('input', { type: 'text', 'aria-label': `Abonnement de ${id}`, placeholder: 'factory/+/machine/+/telemetry', spellcheck: 'false', style: { width: '100%', fontFamily: 'var(--font-mono)', fontSize: '13px' } }); const q = h('select', { 'aria-label': `QoS demandée par ${id}` }, [0, 1, 2].map((v) => h('option', { value: v }, `QoS ${v}`))); const err = h('p.at-soft', { style: { color: 'var(--red)' } });
      const add = () => { const v = f.value.trim(); const e = validFilter(v); trace = []; const r = e ? { error: e } : B.subscribe(id, v, +q.value); if (r.error) err.textContent = r.error; else { trace.unshift({ t: 'sub', a: id, topic: v, qos: q.value }); draw(true); } };
      f.onkeydown = (e) => { if (e.key === 'Enter') add(); };
      return h('div.at-panel', { style: { margin: 0, opacity: c.on ? 1 : .7 } }, h('div.at-h', h('strong', id), h('button.at-link', { type: 'button', onclick: () => { trace = []; if (c.on) B.disconnect(id); else { const n = c.queue.length; B.connect(id); if (n) seen.back = true; } draw(true); } }, c.on ? 'débrancher' : 'rebrancher')),
        c.subs.map((x) => h('div.at-row', { style: { gap: '7px', margin: '4px 0' } }, h('code', { style: { fontSize: '12.5px', overflowWrap: 'anywhere', flex: 1 } }, x.filter), h('span.at-soft', `QoS ${x.qos}`), h('button.at-link', { type: 'button', 'aria-label': `Retirer ${x.filter}`, onclick: () => { B.unsubscribe(id, x.filter); trace = []; draw(); } }, 'retirer'))),
        c.on ? h('div', { style: { display: 'grid', gap: '7px', marginTop: '8px' } }, f, h('div.at-row', q, button('S’abonner', add)), err) : h('p.at-soft', c.queue.length ? `${c.queue.length} message(s) l’attendent chez le broker.` : 'Le broker garde ses abonnements (session persistante).'),
        boxes[id].length ? h('div.at-console', { style: { maxHeight: '118px', fontSize: '12.5px', padding: '9px 11px', marginTop: '9px' } }, boxes[id].slice(0, 25).map((x) => h('div', h('span.no', `${x.topic.replace(/^.*machine\//, '…/')} `), x.payload || '(vide)', x.copy ? h('span.er', ' doublon') : null, x.retained ? h('span.in', ' retenu') : null, h('span.no', ` QoS ${x.qos}`)))) : null);
    }));
    log.innerHTML = trace.length ? trace.slice(0, 60).map((x) => (x.t === 'send' ? `<b>${escape(x.a)}</b> publie sur ${escape(x.topic)} en QoS ${x.o.qos}\n   ${steps(x.r)}` : x.t === 'sub' ? `<b>${escape(x.a)}</b> s’abonne à ${escape(x.topic)} en QoS ${x.qos}` : x.t === 'no' ? `<span class="er">Le broker refuse ${escape(x.a)} : ${escape(x.e)}</span>` : `broker → <b>${escape(x.b)}</b> en QoS ${x.qos}${x.r.copies > 1 ? ` : <span class="er">${x.r.copies} exemplaires</span>` : x.r.copies ? '' : ' : <span class="er">jamais arrivé</span>'}\n   ${steps(x.r)}`)).join('\n') : '<span class="no">Publie un message : chaque paquet s’écrira ici.</span>';
    fill(kept, B.kept.size ? table(['Topic', 'Dernière valeur'], [...B.kept].map(([k, v]) => [h('code', k), v.payload])) : h('p.at-soft', 'Rien : aucun message n’a été publié avec retain.'));
    defis.check(seen);
  }
  reset();
  const el = page({ lab, tabs },
    h('div.at-two', h('div', panel('', board), cards), h('div',
      panel('Publier', h('div', { style: { display: 'grid', gap: '10px' } }, who, topic, list, load1, qos.el), keep.el, loss.el, h('div.at-row', button('Publier', once, true), button('Publier 20 messages', many)), note, bench),
      defis.el, panel('Messages gardés (retain)', kept))),
    panel('Les paquets du dernier envoi', log),
    panel('Les droits (ACL)', aclOn.el, rules, aclNote, h('div.at-row', button('Remettre les règles du départ', () => { rules.value = ACL; useAcl(); }), button('Tout remettre à zéro', () => { reset(); fill(bench); note.textContent = ''; draw(); }))));
  useAcl();
  return { el };
};
