// "Le réseau en direct": replay what every program of the course really sent, guess the next
// message, and, on this PC with the Java server on, run your own programs one by one.
import { page, panel, choice, button, challenges, tick, h, fill } from './kit.js';
import { record, save, say, plural, shuffle } from '../core.js';
import { films } from '../data.js';
import { filmView, consoles } from '../film.js';
import { editor, langOf, colour } from '../editor.js';
import { javaOn, javaPost, javaStream } from '../engines/java-link.js';
import { trouble } from '../engines/java.js';

const START = { files: [
  { nom: 'EchoServer.java', code: 'import java.net.*;\nimport java.io.*;\n\npublic class EchoServer {\n    public static void main(String[] args) throws Exception {\n        ServerSocket ss = new ServerSocket(2000);\n        System.out.println("j\'attends un client");\n        while (true) {\n            Socket s = ss.accept();\n            BufferedReader in = new BufferedReader(new InputStreamReader(s.getInputStream()));\n            PrintWriter out = new PrintWriter(s.getOutputStream(), true);\n            String ligne;\n            while ((ligne = in.readLine()) != null) {\n                System.out.println("reçu : " + ligne);\n                out.println("écho de " + ligne);\n            }\n            s.close();\n        }\n    }\n}' },
  { nom: 'EchoClient.java', code: 'import java.net.*;\nimport java.io.*;\nimport java.util.Scanner;\n\npublic class EchoClient {\n    public static void main(String[] args) throws Exception {\n        Socket s = new Socket("localhost", 2000);\n        PrintWriter out = new PrintWriter(s.getOutputStream(), true);\n        BufferedReader in = new BufferedReader(new InputStreamReader(s.getInputStream()));\n        Scanner clavier = new Scanner(System.in);\n        System.out.println("écris quelque chose :");\n        while (clavier.hasNextLine()) {\n            out.println(clavier.nextLine());\n            System.out.println(in.readLine());\n        }\n    }\n}' }], annuaire: false, courtier: false };

/* ── the recorded exchanges ─────────────────────────────────────────── */
function recorded(m, rec, chal) {
  const has = (f) => f?.messages?.length > 1;
  const groups = m.chapitres.map((c) => [c.nom, [
    ...m.code.filter((x) => x.c === c.id && !x.bug && has(rec.katas[x.id]?.film)).map((x) => ({ k: `k:${x.id}`, x, film: rec.katas[x.id].film, out: rec.katas[x.id].sorties, t: x.titre })),
    ...m.code.filter((x) => x.c === c.id && x.bug && has(rec.bugs[x.id]?.avant.film)).map((x) => ({ k: `b:${x.id}`, x, bug: true, film: rec.bugs[x.id].avant.film, out: rec.bugs[x.id].avant.sorties, t: `En panne : ${x.titre}` })),
  ]]).filter(([, l]) => l.length);
  const all = groups.flatMap(([, l]) => l);
  let cur = all.find((x) => x.k === 'k:corba-robot') || all[0];
  let mode = 'jeu';
  const zone = h('div');
  const pick = h('select', { 'aria-label': 'Programme', onchange: () => { cur = all.find((x) => x.k === pick.value); draw(); } }, groups.map(([n, l]) => h('optgroup', { label: n }, l.map((x) => h('option', { value: x.k }, x.t)))));
  pick.value = cur.k;
  const how = choice([['jeu', 'Deviner la suite'], ['film', 'Voir le film']], mode, (v) => { mode = v; draw(); });
  const sources = () => h('details.at-more', h('summary', cur.bug ? 'Le programme en panne' : 'Le code de ces programmes'), h('div.at-sources.two', cur.x.fichiers.filter((f) => !f.cache).map((f) => h('div.code', h('p.code-t', f.nom), h('pre', h('code', { html: colour(cur.bug ? f.base : f.sol, langOf(f.nom)) }))))));
  function draw() {
    if (mode === 'film') { fill(zone, filmView(cur.film), h('h3', 'Ce que les programmes ont affiché'), consoles(cur.out), sources(), h('p', h('a.at-link', { href: `#/atelier/${m.id}/code/${cur.x.id}` }, cur.bug ? 'Réparer ce programme' : 'Écrire ce programme'))); return; }
    game();
  }
  function game() {
    const strong = cur.film.messages.filter((x) => !x.leger);
    const M = (cur.x.c === 'sockets' && cur.film.messages.length <= 9) || strong.length < 2 ? cur.film.messages : strong.slice(0, 14);
    const name = (k) => cur.film.acteurs.find((a) => a.id === k)?.nom || 'personne';
    const label = (x) => `${name(x.de)} → ${name(x.vers)} : ${x.titre}`;
    let k = 0;
    let slips = 0;
    const board = h('div');
    const ask = h('div');
    const step = () => {
      fill(board, k ? filmView({ ...cur.film, messages: M.slice(0, k).map((x) => ({ ...x, leger: false })) }, { play: false }) : h('p.at-soft', `En scène : ${cur.film.acteurs.map((a) => a.nom).join(', ')}. Tout est lancé, rien n’a encore été envoyé.`));
      if (k >= M.length) {
        const fam = { TCP: 'sockets', UDP: 'sockets', RMI: 'rmi', GIOP: 'corba', JMS: 'jms' };
        const kinds = new Set(cur.film.messages.map((x) => fam[x.proto]));
        fill(ask, h('div.at-win' + (slips ? '.ko' : ''), h('strong', slips ? `Fini, avec ${plural(slips, 'erreur')}.` : 'Tout l’échange, sans une erreur.'), slips ? ' Recommence pour le valider.' : ''), h('div.at-row', button('Recommencer', game, slips > 0), button('Voir le film complet', () => { mode = 'film'; how.set('film'); draw(); }, !slips)), consoles(cur.out), sources());
        if (!slips) chal.check({ fini: cur.x.c === 'sockets' ? 'sockets' : ['corba', 'jms', 'rmi'].find((f) => kinds.has(f)) || 'sockets', n: M.length });
        return;
      }
      const right = label(M[k]);
      const others = shuffle([...new Set([...M.map(label), ...M.map((x) => `${name(x.vers)} → ${name(x.de)} : ${x.titre}`)])].filter((t) => t !== right && !t.startsWith('personne')));
      const twin = `${name(M[k].vers)} → ${name(M[k].de)} : ${M[k].titre}`;
      const O = shuffle([right, ...new Set([...(others.includes(twin) ? [twin] : []), ...others])].slice(0, 4));
      const said = h('p.at-soft', { 'aria-live': 'polite' }, `Message ${k + 1} sur ${M.length}. Qu’est-ce qui part maintenant ?`);
      const B = O.map((t) => h('button.at-btn', { type: 'button', onclick: (e) => { if (t === right) { k += 1; step(); return; } slips += 1; e.currentTarget.classList.add('bad'); e.currentTarget.disabled = true; said.textContent = why(M[k], t); } }, t));
      fill(ask, said, h('div.at-choices.col', B));
    };
    const why = (x, t) => (t === `${name(x.vers)} → ${name(x.de)} : ${x.titre}` ? 'Le bon message, mais dans le mauvais sens. Qui a besoin de quoi, à ce moment ?' : x.retour ? 'Pas encore. Une demande vient de partir : qui doit y répondre ?' : 'Pas maintenant. Demande-toi ce que chaque programme sait déjà.');
    fill(zone, board, ask);
    step();
  }
  draw();
  return h('div', h('div.at-toolbar', pick, how.el), zone);
}

/* ── your own programs, on this PC ──────────────────────────────────── */
function own(m, lab) {
  const R = (record(m.id).labos[lab.id] ??= {});
  const L = (R.atelier ??= structuredClone(START));
  const keep = () => save(m.id);
  let gone = false;
  let run = null; // the open network
  let id = null;
  let count = 0;
  let on = L.files[0].nom;
  let timer = 0;
  let turn = 0;
  const procs = new Map();
  const eds = new Map();
  const tabs = h('div.at-files', { role: 'tablist', 'aria-label': 'Fichiers' });
  const paper = h('div.at-paper');
  const notes = h('div');
  const state = h('span.at-soft', { 'aria-live': 'polite' });
  const phase = h('span.at-soft', { 'aria-live': 'polite' });
  const programs = h('div.at-programs');
  const screens = h('div');
  const net = h('div', h('p.at-soft', 'Ouvre le réseau, puis lance tes programmes : chaque message échangé apparaîtra ici.'));
  const file = (n) => L.files.find((f) => f.nom === n);
  const pack = (c) => c.match(/^\s*package\s+([\w.]+)\s*;/m)?.[1];
  const mains = () => L.files.filter((f) => f.nom.endsWith('.java') && /static\s+(?:final\s+)?void\s+main\s*\(/.test(f.code)).map((f) => `${pack(f.code) ? `${pack(f.code)}.` : ''}${f.nom.replace(/\.java$/, '')}`);

  async function show(n) {
    on = n;
    fill(tabs, L.files.map((f) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(f.nom === on), onclick: () => show(f.nom) }, f.nom)));
    if (!eds.has(n)) {
      const f = file(n);
      eds.set(n, await editor({ text: f.code, lang: langOf(n, 'java'), label: n, run: () => { if (!run) open(); }, change: (t) => { f.code = t; keep(); if (id) phase.textContent = 'Code modifié : ferme puis rouvre le réseau pour le recompiler.'; soon(); } }));
    }
    if (on === n && !gone) fill(paper, eds.get(n).el);
  }
  const askName = (text, value) => {
    const n = prompt(text, value)?.trim();
    if (!n) return null;
    if (!/^[\w.-]{1,80}\.(java|idl|properties)$/.test(n)) { say('Le nom doit finir par .java, .idl ou .properties, sans espace ni accent.'); return null; }
    if (file(n)) { say('Ce fichier existe déjà.'); return null; }
    return n;
  };
  function add() {
    const n = askName('Nom du nouveau fichier', 'MaClasse.java');
    if (!n) return;
    const c = n.replace(/\.\w+$/, '');
    L.files.push({ nom: n, code: n.endsWith('.java') ? `public class ${c} {\n\n}` : n.endsWith('.idl') ? `module ${c.toLowerCase()} {\n    interface ${c} {\n\n    };\n};` : 'java.naming.factory.initial = com.sun.jndi.rmi.registry.RegistryContextFactory\njava.naming.provider.url = rmi://localhost:1099' });
    keep(); show(n); soon();
  }
  const drop = (n) => { eds.get(n)?.destroy(); eds.delete(n); };
  function rename() { const n = askName('Nouveau nom', on); if (!n) return; const f = file(on); drop(on); f.nom = n; keep(); show(n); soon(); }
  function remove() { if (L.files.length < 2) { say('Il faut garder au moins un fichier.'); return; } if (!confirm(`Supprimer ${on} ?`)) return; L.files = L.files.filter((f) => f.nom !== on); drop(on); keep(); show(L.files[0].nom); soon(); }
  function model(e) {
    const x = m.code.find((y) => y.id === e.target.value);
    e.target.value = '';
    if (!x || !confirm(`Remplacer tes fichiers par « ${x.titre} », la solution complète ?`)) return;
    close();
    [...eds.keys()].forEach(drop);
    L.files = x.fichiers.map((f) => ({ nom: f.nom, code: f.sol }));
    L.annuaire = x.c === 'corba' || L.files.some((f) => /iiop:|CNCtx/.test(f.code));
    L.courtier = x.c === 'jms';
    dir.set(L.annuaire); jms.set(L.courtier);
    keep(); show(L.files[0].nom); soon();
  }
  const from = h('select', { 'aria-label': 'Partir d’un programme du cours', onchange: model }, h('option', { value: '' }, 'Partir d’un programme du cours'), m.chapitres.map((c) => { const K = m.code.filter((x) => x.c === c.id && !x.bug); return K.length ? h('optgroup', { label: c.nom }, K.map((x) => h('option', { value: x.id }, x.titre))) : null; }));

  // Compiled at each pause in the typing
  function soon() {
    clearTimeout(timer);
    drawPrograms();
    timer = setTimeout(async () => {
      const t = turn += 1;
      const r = await javaPost('/api/verifier', { fichiers: L.files }).catch(() => null);
      if (!r || t !== turn || gone) return;
      const n = r.fiches.filter((f) => f.grave).length;
      state.textContent = n ? plural(n, 'erreur') : 'ça compile';
      tell(r.fiches);
    }, 500);
  }
  const tell = (F) => { for (const [n, ed] of eds) ed.mark(F.filter((f) => f.fichier === n && f.ligne).map((f) => ({ line: f.ligne, text: f.titre.replace(/[`*]/g, '') }))); fill(notes, F.slice(0, 5).map((f) => trouble(f, m))); };

  // The private network
  const order = (o) => javaPost('/api/labo/ordre', { id, ordre: o }).catch(() => say('Le réseau est fermé. Ouvre-le de nouveau.'));
  function drawPrograms() {
    const M = mains();
    fill(programs, M.length ? M.map((x) => {
      const args = h('input', { type: 'text', placeholder: 'arguments', 'aria-label': `Arguments de ${x}`, spellcheck: 'false' });
      return h('div.at-program', h('code', x), args, h('button.at-btn.small', { type: 'button', disabled: !id, onclick: () => { const c = x.split('.').at(-1); const r = /serv/i.test(c) ? 'serveur' : /client/i.test(c) ? 'client' : c.toLowerCase(); count += 1; order({ lancer: { id: procs.has(r) ? `${r}-${count}` : r, main: x, args: args.value.trim() ? args.value.trim().split(/\s+/) : [] } }); } }, 'Lancer'));
    }) : h('p.at-soft', 'Aucun fichier ne contient de méthode main.'));
  }
  function screen(p, what) {
    const out = h('div.at-console');
    const key = h('input', { type: 'text', placeholder: 'écrire au clavier, puis Entrée', 'aria-label': `Clavier de ${p}`, spellcheck: 'false', onkeydown: (e) => { if (e.key !== 'Enter') return; e.preventDefault(); order({ p, texte: `${key.value}\n` }); out.append(h('span.in', `${key.value}\n`)); key.value = ''; } });
    const head = h('p.at-src', what);
    const where = h('div');
    const foot = h('div.at-toolbar', key, h('button.at-link', { type: 'button', title: 'Comme Ctrl + D dans un terminal', onclick: () => { order({ p, fin: true }); key.disabled = true; } }, 'Fin de saisie'), h('button.at-link', { type: 'button', onclick: () => order({ tuer: p }) }, 'Arrêter'));
    screens.prepend(h('div', head, out, where, foot));
    procs.set(p, { out, head, where, foot });
  }
  const main = h('button.at-btn.pri', { type: 'button', onclick: () => (run ? close() : open()) }, 'Compiler et ouvrir le réseau');
  const stuck = h('button.at-btn', { type: 'button', hidden: true, onclick: () => order({ piles: true }) }, 'Où sont-ils bloqués ?');
  async function open() {
    main.textContent = 'Fermer le réseau';
    phase.textContent = 'Compilation…';
    procs.clear();
    fill(screens);
    count = 1;
    let failed = false;
    fill(net, h('p.at-soft', 'Le trafic s’affichera ici, au fur et à mesure.'));
    run = javaStream('/api/labo', { fichiers: L.files, annuaire: L.annuaire, courtier: L.courtier }, (ev) => {
      if (gone) return;
      const c = procs.get(ev.p);
      if (ev.e === 'compile') { tell(ev.fiches); failed = !ev.ok; if (ev.ok) { id = ev.id; phase.textContent = 'Démarrage du réseau…'; } else phase.textContent = 'Le code ne compile pas : regarde les explications sous l’éditeur.'; } else if (ev.e === 'libre') { phase.textContent = 'Réseau ouvert. Lance le serveur d’abord, puis le client.'; stuck.hidden = false; drawPrograms(); } else if (ev.e === 'lance') screen(ev.p, ev.quoi);
      else if (ev.e === 'sortie' && c) { c.out.append(ev.f === 'err' ? h('span.er', ev.d) : ev.d); c.out.scrollTop = c.out.scrollHeight; } else if (ev.e === 'film') fill(net, filmView(ev.film, { play: false }));
      else if (ev.e === 'fini' && c) { c.foot.remove(); fill(c.where); c.head.append(ev.signal ? ', arrêté' : ev.code ? `, planté (code ${ev.code})` : ', terminé'); } else if (ev.e === 'fiches' && c) fill(c.where, ev.fiches.map((f) => trouble(f, m)));
      else if (ev.e === 'etats' && c) fill(c.where, ev.etats.length ? ev.etats.filter((x) => x.proc === ev.p).map((x) => h('p.at-soft', `Arrêté sur ${x.ligne ? `${x.fichier}, ligne ${x.ligne}` : x.quoi}, dans ${x.quoi} : il ${x.attend}.`)) : h('p.at-soft', 'Ce programme n’attend rien : il calcule, ou il a fini.'));
    });
    await run.done.catch((e) => { if (e.name !== 'AbortError' && !gone) say(e.message); });
    run = null;
    id = null;
    if (gone) return;
    main.textContent = 'Compiler et ouvrir le réseau';
    stuck.hidden = true;
    for (const c of procs.values()) c.foot.remove();
    if (!failed) phase.textContent = 'Réseau fermé.';
    drawPrograms();
  }
  function close() { if (id) order({ stop: true }); const r = run; setTimeout(() => r?.stop(), 1500); }
  const dir = tick('Annuaire CORBA (tnameserv), port 900', L.annuaire, (v) => { L.annuaire = v; keep(); });
  const jms = tick('Courtier JMS (ActiveMQ)', L.courtier, (v) => { L.courtier = v; keep(); });
  show(on);
  soon();
  return {
    el: h('div.at-two.even', h('div', h('div.at-toolbar', from, h('button.at-link', { type: 'button', onclick: add }, 'Ajouter un fichier'), h('button.at-link', { type: 'button', onclick: rename }, 'Renommer'), h('button.at-link', { type: 'button', onclick: remove }, 'Supprimer')), h('div.at-desk', tabs, paper), h('p', state), notes),
      h('div', panel('Le réseau privé', h('p.at-soft', 'Tes programmes tournent dans un réseau isolé de ta machine. Les ports 1099, 900 et 2000 y sont toujours libres.'), dir.el, jms.el, h('div.at-row', main, stuck), h('p', phase), programs), screens, panel('Le trafic, en direct', net))),
    destroy() { gone = true; clearTimeout(timer); if (id) order({ stop: true }); run?.stop(); eds.forEach((e) => e.destroy()); },
  };
}

export default async function dar({ m, lab, tabs }) {
  const [rec, java] = await Promise.all([films(m.id), javaOn()]);
  const chal = challenges(m, lab, [
    { id: 'sockets', t: 'Retrouve tous les messages d’un programme à **sockets**, sans erreur', ok: (s) => s.fini === 'sockets' },
    { id: 'rmi', t: 'La même chose pour un programme **RMI** : annuaire, stub, appel', ok: (s) => s.fini === 'rmi' && s.n >= 5 },
    { id: 'corba', t: 'Et pour un programme **CORBA**, au moins six messages', ok: (s) => s.fini === 'corba' && s.n >= 6 },
    { id: 'jms', t: 'Et pour **JMS** (complément)', ok: (s) => s.fini === 'jms' },
  ]);
  const zone = h('div');
  let live = null;
  const set = (v) => {
    live?.destroy();
    live = null;
    if (v === 'moi') { live = own(m, lab); fill(zone, live.el); } else fill(zone, recorded(m, rec, chal), chal.el);
  };
  const what = choice([['cours', 'Les programmes du cours'], ['moi', 'Mes programmes']], 'cours', set);
  set('cours');
  return { el: page({ lab, tabs }, java ? what.el : h('p.at-soft', 'Pour lancer tes propres programmes, ouvre le site sur ton PC avec le serveur Java allumé. Ici, tu travailles sur les échanges enregistrés.'), zone), destroy: () => live?.destroy() };
}
