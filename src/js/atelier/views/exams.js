// Practice exams: the paper with a timer, then your copy next to the correction, graded by you.
import { h, fill, record, save, active, answered, num, plural, day, say } from '../core.js';
import { question, clock } from './qcm.js';
import { sketches } from '../sketches.js';
import { codePart } from './code.js';
import { stepPart, askPart } from './exam-parts.js';
import { javaOn, javaStream } from '../engines/java-link.js';
import { trouble } from '../engines/java.js';
import { filmView, consoles } from '../film.js';

const best = (m, id) => { const L = record(m.id).examens.filter((x) => x.id === id); return L.length ? Math.max(...L.map((x) => (x.note / x.sur) * 20)) : null; };
export function examList(m) {
  const R = record(m.id);
  const row = (x, href, d) => { const n = best(m, x.id); const c = R.copies[x.id]; return h('li', h('div', h('a.t', { href }, `${x.titre} : ${x.sous}`), x.reel ? h('span.at-mark', 'vrai sujet') : null, h('p.at-soft', d)), h('span.at-state' + (n >= 10 ? '.ok' : ''), c ? 'copie en cours' : n != null ? `meilleure note : ${num(n, 1)}/20` : 'pas encore fait')); };
  const time = (n) => (n >= 60 ? `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60}` : ''}` : `${n} min`);
  return {
    title: 'Examens',
    el: h('div.at-page', h('header.at-title', h('h1', 'Examens'), h('p', 'Fais-les en entier, dans le temps prévu, sans le cours. ' + (m.examens.some((x) => x.java) ? 'Le code est noté par la page, ligne par ligne, et le cours aussi.' : 'Tu notes ensuite ta copie question par question, avec la correction à côté.'))),
      m.examen ? h('section.at-exam-note', h('div.at-prose', { html: m.examen })) : null,
      m.examens.length ? h('section', h('h2', 'Sujets complets'), h('ul.at-lines', m.examens.map((x) => row(x, `#/atelier/${m.id}/examens/${x.id}`, `${time(x.duree)}, ${plural(x.parties.length, 'partie')}, sur 20.`)))) : null,
      m.blancs.length ? h('section', h('h2', 'QCM blancs'), h('ul.at-lines', m.blancs.map((x) => row(x, `#/atelier/${m.id}/qcm/blanc/${x.id}`, x.desc || `${x.ids.length} questions, ${time(x.duree)}.`)))) : null),
  };
}

export function exam(m, id) {
  const x = m.examens.find((e) => e.id === id);
  if (!x) return { el: h('div.at-page', h('h1', 'Cet examen n’existe pas')) };
  const R = record(m.id);
  const el = h('div.at-page.narrow.at-exam');
  let time = null;
  const leave = [];
  const top = () => { const v = el.closest('.view'); if (v) v.scrollTop = 0; };
  const cover = () => {
    const c = R.copies[id];
    fill(el, h('a.at-back', { href: `#/atelier/${m.id}/examens` }, 'Examens'), h('header.at-title', h('h1', `${x.titre} : ${x.sous}`), x.consigne ? h('p', { html: x.consigne }) : null),
      h('ul.at-lines', x.parties.map((p) => h('li', h('span', { html: p.titre }), h('span.at-state', `${num(p.pts)} pts`)))),
      h('div.at-row', h('button.at-btn.pri', { onclick: () => start(true) }, c ? 'Reprendre ma copie' : 'Commencer, avec le chronomètre'), c ? h('button.at-btn', { onclick: () => { delete R.copies[id]; save(m.id, true); cover(); } }, 'Repartir d’une copie blanche') : h('button.at-btn', { onclick: () => start(false) }, 'Sans chronomètre'), h('button.at-btn', { onclick: () => { if (confirm('Voir la correction sans composer ? Le sujet ne pourra plus te surprendre.')) { R.copies[id] = { t: 0, r: {} }; give(true); } } }, 'Lire la correction')));
  };
  // Each answer has a key: exercise index, then question index.
  const live = {}; // key → question() or a code part, for the ones graded by the page
  function start(timed) {
    const c = (R.copies[id] ??= { t: Date.now(), r: {}, sans: !timed });
    save(m.id, true);
    const left = c.sans ? null : x.duree - (Date.now() - c.t) / 60e3;
    if (left != null && left <= 0) say('Le temps est écoulé, mais tu peux finir ta copie.');
    time = left > 0 ? clock(left, () => say('Le temps est écoulé. Termine ta phrase, puis rends ta copie.')) : null;
    const area = (k, n) => h('textarea.at-write', { rows: n, spellcheck: 'true', lang: 'fr', placeholder: 'Ta réponse', 'aria-label': 'Ta réponse', value: c.r[k] || '', oninput: (e) => { c.r[k] = e.target.value; save(m.id); } });
    fill(el, h('div.at-exam-bar', { data: { busy: '' } }, h('strong', x.titre), time?.el ?? h('span.at-soft', c.sans ? 'sans chronomètre' : 'temps écoulé'), x.intro ? h('button.at-btn', { onclick: () => paper() }, 'Le sujet') : null, h('button.at-btn.pri', { onclick: () => { if (confirm('Rendre la copie ?')) give(); } }, 'Rendre la copie')),
      x.intro ? h('div.at-prose.at-subject', { html: x.intro }) : null,
      x.parties.map((p, i) => h('section.at-part', h('div.at-h', h('h2', { html: p.titre }), h('span.at-soft', `${num(p.pts)} points`)),
        p.html ? h('div.at-prose', { html: p.html }) : null,
        p.qcm ? h('ol.at-copy', p.qcm.map((q, j) => { const w = question(m.byId.get(q)); live[`${i}.${j}`] = { q, w }; return h('li', w.el); })) : null,
        p.code ? (() => { const w = codePart(m, p, c.r[`${i}`], (v) => { c.r[`${i}`] = v; save(m.id); }); live[`${i}`] = w; leave.push(() => w.destroy?.()); return w.el; })() : null,
        p.items ? h('ol.at-items', p.items.map((q, j) => h('li', { data: { n: q.no } }, h('div.at-prose', { html: q.html }), area(`${i}.${j}`, q.pts >= 1.5 ? 5 : 3)))) : null,
        p.etape || p.ask ? (() => { const keep = (v) => { c.r[`${i}`] = v; save(m.id); }; const w = p.etape ? stepPart(p, c.r[`${i}`], keep) : askPart(m, p, c.r[`${i}`], keep); live[`${i}`] = w; return w.el; })() : null,
        !p.items && !p.qcm && !p.code && !p.etape && !p.ask ? area(`${i}`, 9) : null)),
      h('div.at-row.at-bottom', h('button.at-btn.pri', { onclick: () => { if (confirm('Rendre la copie ?')) give(); } }, 'Rendre la copie')));
    top();
    sketches(el, m.id);
  }
  // The subject again, beside the copy, for exams where every step refers to it.
  let side = null;
  function paper() {
    if (side) { side.remove(); side = null; return; }
    side = h('aside.at-drawer', { 'aria-label': 'Le sujet' }, h('header', h('strong', 'Le sujet'), h('button.at-btn.small', { onclick: () => paper() }, 'Fermer')), h('div.at-drawer-b.at-prose', { html: x.intro }));
    document.body.append(side);
  }
  leave.push(() => side?.remove());
  // With the Java server on, the program of the copy is compiled and run before the grading.
  async function runCopy(c) {
    if (!x.java || !(await javaOn())) return null;
    say('Ta copie est compilée et exécutée…');
    const copie = Object.fromEntries(x.parties.map((p, i) => [p.etape?.id, c.r[`${i}`] || {}]).filter(([k]) => k));
    return javaStream('/api/examen', { id, copie }).done.catch((e) => { console.error(e); return null; });
  }
  const verdict = (r) => {
    const e = r.execution;
    const ko = !e.essaye ? 'Ton programme n’a pas pu être lancé : il manque des étapes.' : !e.compile ? 'Ton programme ne compile pas.' : e.tourne ? '' : e.manque?.length ? `Ton programme compile, mais le client n’a pas affiché « ${e.manque[0]} ».` : 'Ton programme compile, mais il ne va pas au bout.';
    return h('section.at-part', h('div.at-win' + (ko ? '.ko' : ''), h('strong', ko || 'Ton programme compile et marche : le client a reçu la bonne réponse.')), e.fiches.slice(0, 5).map((f) => trouble(f, m)), e.sorties && Object.keys(e.sorties).length ? consoles(e.sorties) : null, e.film?.messages?.length ? filmView(e.film) : null);
  };
  async function give(readOnly = false) {
    time?.stop();
    side?.remove();
    side = null;
    const c = R.copies[id];
    const notes = {};
    const total = h('strong.at-total');
    const max = x.parties.reduce((a, p) => a + p.pts, 0);
    const sum = () => Object.values(notes).reduce((a, v) => a + v, 0);
    const show = () => { total.textContent = `${num(Math.round(sum() * 4) / 4)} / ${num(max)}`; };
    // Points picked by the student for one answer.
    const marks = (k, pts) => {
      notes[k] = 0;
      const out = h('output', `0 / ${num(pts)}`);
      const r = h('input', { type: 'range', min: 0, max: pts, step: pts % 0.5 ? 0.25 : pts > 2 ? 0.5 : 0.25, 'aria-label': 'Points', oninput: () => set(+r.value) });
      r.value = 0;
      const set = (v) => { notes[k] = v; r.value = v; out.textContent = `${num(v)} / ${num(pts)}`; show(); };
      return h('div.at-marks', h('button.at-btn.small', { onclick: () => set(0) }, 'Faux'), h('button.at-btn.small', { onclick: () => set(pts / 2) }, 'À moitié'), h('button.at-btn.small', { onclick: () => set(pts) }, 'Tout bon'), r, out);
    };
    const mine = (k) => (c.r[k]?.trim() ? h('div.at-mine', h('p.at-src', 'Ta réponse'), h('div', c.r[k])) : readOnly ? null : h('p.at-src', 'Pas de réponse.'));
    const java = readOnly ? null : await runCopy(c);
    const body = java ? [verdict(java)] : [];
    for (const [i, p] of x.parties.entries()) {
      const L = [h('div.at-h', h('h2', { html: p.titre }), h('span.at-soft', `${num(p.pts)} points`))];
      if (p.html) L.push(h('details.at-more', { open: readOnly || p.items ? null : null }, h('summary', 'Revoir l’énoncé'), h('div.at-prose', { html: p.html })));
      if (p.qcm) {
        let n = 0;
        L.push(h('ol.at-copy', p.qcm.map((q, j) => { const w = live[`${i}.${j}`]?.w ?? question(m.byId.get(q)); const ok = w.right(); const had = w.ready(); if (ok) n += 1; w.correct(); if (!readOnly) { w.el.prepend(h('p.at-verdict' + (ok ? '.ok' : '.ko'), ok ? 'Juste' : had ? 'Faux' : 'Sans réponse')); answered(m, q, ok); } return h('li', w.el); })));
        notes[i] = (p.pts * n) / p.qcm.length;
        L.push(h('p', h('b', `${n} bonnes réponses sur ${p.qcm.length}, soit ${num(notes[i])} points.`)));
        if (p.corr) L.push(h('div.at-prose', { html: p.corr }));
      } else if (p.code && live[`${i}`]) {
        const r = await live[`${i}`].grade();
        notes[i] = Math.round(p.pts * r.part * 4) / 4;
        L.push(h('p', h('b', `${num(notes[i])} points sur ${num(p.pts)}.`), ` ${r.text}`), live[`${i}`].el, r.solution);
      } else if (p.code) L.push(codePart(m, p, null, () => {}, true).el);
      else if ((p.etape || p.ask) && live[`${i}`]) {
        const r = live[`${i}`].grade(java);
        notes[i] = r.points;
        L.push(h('p', h('b', `${num(r.points)} sur ${num(p.pts)}.`), ` ${r.text}`), r.hide ? null : live[`${i}`].el, r.solution);
      } else if (p.etape || p.ask) L.push((p.etape ? stepPart(p, null, () => {}, true) : askPart(m, p, null, () => {}, true)).el);
      else if (p.items) L.push(p.reste ? h('div.at-corr.at-prose', { html: p.reste }) : null, h('ol.at-items', p.items.map((q, j) => h('li', { data: { n: q.no } }, h('div.at-prose', { html: q.html }), mine(`${i}.${j}`), q.corr ? h('div.at-corr.at-prose', { html: q.corr }) : null, readOnly ? null : marks(`${i}.${j}`, q.pts)))));
      else L.push(mine(`${i}`), h('div.at-corr.at-prose', { html: p.corr || '<p>Pas de correction rédigée pour cette partie.</p>' }), readOnly ? null : marks(`${i}`, p.pts));
      body.push(h('section.at-part', L));
    }
    const done = h('button.at-btn.pri', { onclick: () => {
      const n = Math.round(sum() * 4) / 4;
      R.examens.push({ id, date: day(), note: n, sur: max });
      delete R.copies[id];
      active(m.id);
      save(m.id, true);
      say(`Note enregistrée : ${num(n)} sur ${num(max)}.`);
      location.hash = `#/atelier/${m.id}/examens`;
    } }, 'Enregistrer ma note');
    fill(el, h('div.at-exam-bar', readOnly ? null : { data: { busy: '' } }, h('strong', x.titre), readOnly ? h('span.at-soft', 'correction') : total, readOnly ? h('button.at-btn', { onclick: cover }, 'Fermer') : done),
      h('header.at-title', h('h1', readOnly ? `${x.sous}, la correction` : 'Ta copie corrigée'), h('p', readOnly ? 'Pour l’avoir en tête, refais le sujet demain sans la regarder.' : x.java ? (java ? 'Ton code a vraiment tourné, puis chaque ligne a été notée. Une bonne réponse dite très autrement peut être sous-notée : compare avec la correction.' : 'Chaque ligne est notée d’après sa forme, sans exécuter ton code. Une bonne réponse écrite très autrement peut être sous-notée : compare avec la correction.') : 'Compare, puis donne-toi les points honnêtement : une idée absente ne compte pas, une autre formulation compte.')),
      body, x.plus ? h('section.at-part.at-prose', { html: x.plus }) : null, readOnly ? null : h('div.at-row.at-bottom', h('button.at-btn.pri', { onclick: () => done.click() }, 'Enregistrer ma note')));
    if (readOnly) delete R.copies[id];
    show();
    top();
    sketches(el, m.id);
  }
  cover();
  return { title: `${x.titre} : ${x.sous}`, el, destroy: () => { time?.stop(); leave.forEach((f) => f()); } };
}
