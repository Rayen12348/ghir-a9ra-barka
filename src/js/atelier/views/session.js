// A matière's front page: today's session, and the mastery of each chapter.
import { h, record, mastery, due, daysLeft, plural, pct, num, day, save, shuffle, common } from '../core.js';
import { again } from '../main.js';
import { nextLevel, LEVELS } from './code.js';

const link = (m, x) => `#/atelier/${m.id}/${x}`;
// Five steps a day, taken from the weakest chapters. The choice holds for the whole day.
function plan(m) {
  const R = record(m.id);
  if (R.seance?.d === day() && R.seance.v === 2) return R.seance.pas;
  const order = m.chapitres.map((c) => ({ c: c.id, t: mastery(m, c.id).total })).sort((a, b) => a.t - b.t).map((x) => x.c);
  const rank = (x) => order.indexOf(x.c);
  const pas = [];
  const unread = m.cours.filter((c) => !c.annexe).flatMap((c) => c.sections.map((s) => ({ ...s, c: c.id }))).filter((s) => !R.lu[s.id]);
  const first = m.chapitres.map((c) => c.id).find((c) => unread.some((s) => s.c === c));
  if (first) { const s = unread.find((x) => x.c === first); pas.push({ k: 'cours', c: first, s: s.id, t: s.titre || m.chap[first].nom }); }
  pas.push({ k: 'qcm' });
  const exos = m.exos.filter((x) => (R.exos[x.id]?.b || 0) < 3).sort((a, b) => rank(a) - rank(b) || (a.niveau || 1) - (b.niveau || 1));
  if (exos[0]) pas.push({ k: 'exo', id: exos[0].id });
  const prog = m.code.filter((x) => (x.bug ? !R.code[x.id]?.ok : nextLevel(m, x))).sort((a, b) => rank(a) - rank(b) || (a.bug ? 1 : 0) - (b.bug ? 1 : 0));
  if (prog[0]) pas.push({ k: 'code', id: prog[0].id, n: prog[0].bug ? null : nextLevel(m, prog[0]) });
  const sc = m.schemas.filter((x) => (R.schemas[x.id]?.d || 0) < 0.8);
  const te = shuffle([...m.textes, ...m.tableaux].filter((x) => ((x.cellules ? R.tableaux : R.textes)[x.id]?.m || 0) < 0.8)).sort((a, b) => Boolean(b.ex) - Boolean(a.ex) || rank(a) - rank(b));
  if (sc.length && (new Date().getDate() % 2 || !te.length)) pas.push({ k: 'schema', id: sc[0].id });
  else if (te.length) pas.push({ k: 'ecrit', id: te[0].id });
  const left = daysLeft(m.id);
  const ex = [...m.examens, ...m.blancs].filter((x) => !R.examens.some((y) => y.id === x.id));
  if (ex.length && left != null && left <= 5) pas.push({ k: 'examen', id: ex[0].id });
  R.seance = { d: day(), v: 2, pas };
  save(m.id);
  return pas;
}
function describe(m, p) {
  const R = record(m.id);
  const f = (l) => l.find((x) => x.id === p.id);
  if (p.k === 'qcm') { const n = due(m).length; const qs = Object.values(R.qcm).filter((x) => x.d === day()).length; return { h: link(m, 'qcm/serie/jour'), t: 'Dix questions de QCM', d: n ? `dont ${plural(Math.min(10, n), 'question à revoir', 'questions à revoir')}` : 'des nouvelles, dans tous les chapitres', ok: qs >= 10 }; }
  if (p.k === 'cours') return { h: link(m, `cours/${p.c}/${p.s}`), t: h('span', { html: p.t }), d: `cours, ${m.chap[p.c]?.nom ?? ''}`, ok: Boolean(R.lu[p.s]) };
  if (p.k === 'exo') { const x = f(m.exos); return x && { h: link(m, `exos/${x.id}`), t: x.titre, d: 'exercice, avec d’autres nombres à chaque fois', ok: R.exos[x.id]?.d === day() && R.exos[x.id]?.b > 0 }; }
  if (p.k === 'code') { const x = f(m.code); return x && { h: link(m, `code/${x.id}${p.n ? `/${p.n}` : ''}`), t: x.titre, d: x.bug ? (m.bugsNom || 'chasse aux bugs').toLowerCase() : `code, niveau « ${LEVELS[p.n]} »`, ok: Boolean(x.bug ? R.code[x.id]?.ok : R.code[x.id]?.[`n${p.n}`]?.ok) }; }
  if (p.k === 'schema') { const x = f(m.schemas); return x && { h: link(m, `schemas/${x.id}`), t: x.titre, d: 'schéma', ok: Math.max(R.schemas[x.id]?.e || 0, R.schemas[x.id]?.d || 0) >= 0.6 }; }
  if (p.k === 'examen') { const x = f([...m.examens, ...m.blancs]); return x && { h: link(m, `${x.ids ? 'qcm/blanc' : 'examens'}/${x.id}`), t: `${x.titre} : ${x.sous}`, d: 'en conditions réelles', ok: R.examens.some((y) => y.id === x.id) }; }
  const x = f(m.textes) || f(m.tableaux);
  return x && { h: link(m, `ecrit/${x.id}`), t: h('span', { html: x.titre || x.q }), d: x.cellules ? 'tableau à remplir' : 'question rédigée', ok: ((x.cellules ? R.tableaux : R.textes)[x.id]?.m ?? -1) >= 0.5 };
}

export function session(m) {
  const R = record(m.id);
  const pas = plan(m).map((p) => describe(m, p)).filter(Boolean);
  const n = pas.filter((p) => p.ok).length;
  const left = daysLeft(m.id);
  const M = m.chapitres.map((c) => ({ c, v: mastery(m, c.id) }));
  const all = mastery(m);
  const bar = (x) => h('span.at-bar', { role: 'img', 'aria-label': pct(x) }, h('i', { style: { width: `${x ? Math.max(2, x * 100) : 0}%` } }));
  const cols = [['qcm', 'QCM'], ['pratique', 'Pratique'], ['ecrit', 'Écrit'], ['lecture', 'Lu']].filter(([k]) => M.some((x) => x.v[k] != null));
  const last = R.examens.slice(-4).reverse();
  const named = (id) => { const x = [...m.examens, ...m.blancs].find((y) => y.id === id); return x ? `${x.titre} : ${x.sous}` : id; };
  const date = h('input.at-date', { type: 'date', value: R.date || '', 'aria-label': 'Date de l’examen', onchange: (e) => { R.date = e.target.value; save(m.id, true); again(); } });
  const el = h('div.at-page',
    h('header.at-title', h('h1', left == null ? m.nom : left > 1 ? `${left} jours avant l’examen` : left === 1 ? 'L’examen est demain' : left === 0 ? 'C’est aujourd’hui' : m.nom), h('p.at-when', left == null ? 'Date de l’examen, pour voir le temps qui reste : ' : 'Date de l’examen : ', date)),
    h('section', h('div.at-h', h('h2', 'Séance du jour'), h('span.at-soft', n === pas.length ? 'terminée' : `${n} sur ${pas.length}`)),
      h('ol.at-steps', pas.map((p, i) => h('li' + (p.ok ? '.done' : ''), h('a', { href: p.h }, h('span.n', i + 1), h('span', h('strong', p.t), h('span.at-soft', p.d)), h('span.at-state' + (p.ok ? '.ok' : ''), p.ok ? 'fait' : 'commencer')))))),
    R.dernier && !pas.some((p) => p.h === R.dernier.h) ? h('p.at-resume', 'Tu étais sur ', h('a', { href: R.dernier.h }, R.dernier.t), '.') : null,
    m.examen ? h('section.at-exam-note', h('h2', 'Ce qu’on sait de l’examen'), h('div.at-prose', { html: m.examen })) : null,
    h('section', h('div.at-h', h('h2', 'Maîtrise par chapitre'), h('span.at-soft', `${pct(all.total)} au total`)),
      h('div.tab', h('table.at-master', h('thead', h('tr', h('th', 'Chapitre'), h('th', 'Maîtrise'), cols.map(([, t]) => h('th.nb', t)))),
        h('tbody', M.map(({ c, v }) => h('tr', h('th', { scope: 'row' }, h('a', { href: link(m, `cours/${c.id}`) }, c.nom)), h('td.big', bar(v.total), h('span', pct(v.total))), cols.map(([k]) => h('td.nb' + (v[k] ? '' : '.zero'), v[k] == null ? '' : pct(v[k]))))))))),
    last.length ? h('section', h('h2', 'Derniers examens'), h('ul.at-lines', last.map((x) => h('li', h('span', named(x.id)), h('span.at-state' + (x.note / x.sur >= 0.5 ? '.ok' : ''), `${num(x.note)}/${x.sur}`))))) : null);
  return { el, title: null };
}
export { common };
