// The proofreading desk: click what is wrong, name the mistake by choosing its correction.
import { page, panel, two, button, challenges, table, h, fill, inline } from './kit.js';
import { DOCS } from './pro-docs.js';
import { shuffle, escape } from '../core.js';

export default async ({ m, lab, tabs }) => {
  let D = DOCS[0]; let st; const seen = { clean: new Set(), done: new Set(), kinds: new Set() };
  const defis = challenges(m, lab, [
    { id: 'un', t: 'Corrige un document **en entier**.', ok: () => seen.done.size >= 1 }, { id: 'juste', t: 'Un document sans **aucune fausse alerte** et sans mauvaise correction.', ok: () => seen.clean.size >= 1 },
    { id: 'mails', t: 'Les **trois** e-mails.', ok: () => ['mail1', 'relance', 'prof'].every((k) => seen.done.has(k)) }, { id: 'lettre', t: 'La lettre, sans faute : **Vous, Moi, Nous**.', ok: () => seen.clean.has('lettre') }, { id: 'tous', t: 'Les **six** documents.', ok: () => seen.done.size >= DOCS.length },
  ]);
  const pick = h('div.at-row', { style: { flexWrap: 'wrap', gap: '7px' } }); const doc = h('div.doc.at-doc'); const side = h('div', { role: 'status' }); const sum = h('div');
  const start = (d) => { D = d; st = { fixed: {}, false: 0, wrong: 0, at: null, say: null, opts: {}, end: false }; draw(); };
  const faults = () => D.blocs.map((b, i) => [b[1], i]).filter(([x]) => typeof x === 'object');
  function click(i) { const x = D.blocs[i][1]; if (st.fixed[i] !== undefined || st.end) return; if (typeof x === 'object') { st.at = i; st.say = null; } else { st.at = null; st.false += 1; st.say = [false, `« ${escape(x.length > 90 ? `${x.slice(0, 90)}…` : x)} » : rien à redire ici.`]; } draw(); }
  function fix(i, t) { const x = D.blocs[i][1]; if (t === x.o[0]) { st.fixed[i] = 1; st.at = null; st.say = [true, `<b>${x.k[0].toUpperCase()}${x.k.slice(1)}.</b> ${inline(x.w)}`]; seen.kinds.add(x.k); } else { st.wrong += 1; st.say = [false, `Pas mieux : « ${escape(t)} ». Demande-toi ce que le lecteur doit **savoir** ou **faire** après cette ligne.`.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')]; } if (faults().every(([, k]) => st.fixed[k])) finish(true); draw(); }
  function finish(won) { st.end = true; if (won) { seen.done.add(D.id); if (!st.false && !st.wrong) seen.clean.add(D.id); } else for (const [, i] of faults()) st.fixed[i] ??= 0; st.at = null; defis.check(); }
  function draw() {
    fill(pick, DOCS.map((d) => h('button.at-chip', { type: 'button', 'aria-pressed': String(d === D), style: seen.done.has(d.id) ? { borderColor: 'var(--ok)' } : {}, onclick: () => start(d) }, d.nom)));
    fill(doc, D.blocs.map(([k, x], i) => { const bad = typeof x === 'object'; const done = st.fixed[i]; const text = bad ? (done !== undefined ? x.o[0] : x.t) : x; const el = h(k === 'h' ? 'h4' : k === 'titre' ? 'p.nm' : 'p', k === 'h' || k === 'titre' ? text : h('button', { type: 'button', class: `at-ligne${done === 1 ? ' ok' : done === 0 ? ' vu' : ''}${st.at === i ? ' sel' : ''}`, onclick: () => click(i) }, text, done !== undefined ? h('s', x.t) : null)); return el; }));
    const F = faults(); const n = F.filter(([, i]) => st.fixed[i]).length; const x = st.at != null ? D.blocs[st.at][1] : null; if (x) st.opts[st.at] ??= shuffle(x.o);
    fill(side, h('p', { html: inline(`${D.type}. ${D.but}`) }), x ? [h('h3', 'Oui, il y a quelque chose. Que mets-tu à la place ?'), h('div.at-opts', st.opts[st.at].map((t) => h('button.at-opt', { type: 'button', onclick: () => fix(st.at, t) }, h('span', t))))] : null, st.say ? h('p', { html: `<span style="color:var(--${st.say[0] ? 'ok' : 'ko'})">${st.say[0] ? 'Oui.' : 'Non.'}</span> ${st.say[1]}` }) : !x && !st.end ? h('p.at-soft', 'Lis comme un recruteur pressé. Clique sur chaque ligne qui ne va pas.') : null);
    fill(sum, h('p', { html: `<b>${n}</b> correction(s) sur ${F.length}. Fausses alertes : <b>${st.false}</b>. Mauvaises corrections : <b>${st.wrong}</b>.` }), st.end ? [h('p', n === F.length ? (st.false + st.wrong ? 'Document prêt. Recommence pour le faire sans erreur.' : 'Un sans-faute : ce document peut partir.') : 'Voici ce qu’il fallait voir.'), table(['Erreur', 'Pourquoi'], F.map(([y]) => [y.k, y.w])), h('div.at-row', button('Recommencer', () => start(D)), button('Document suivant', () => start(DOCS[(DOCS.indexOf(D) + 1) % DOCS.length]), true))] : h('div.at-row', button('Montrer ce qui reste', () => { finish(false); draw(); }))); defis.check();
  }
  start(D);
  return { el: page({ lab, tabs }, panel('', pick), two([doc], [panel('Ton œil de recruteur', side), panel('Où en es-tu ?', sum), defis.el]), h('p.at-soft', 'Les erreurs sont celles que cite le cours, avec quelques compléments. Personnes, entreprises et numéros sont inventés.')) };
};
