// The atelier's front page: every matière, and how far you are.
import { h, record, common, daysLeft, pct, day, save, exporter, importer, say } from '../core.js';
import { matieres, matiereEmoji, cssColor } from '../../data.js';
import { again } from '../main.js';

const COUNT = [['qcm', 'questions'], ['exos', 'exercices'], ['code', 'programmes'], ['bugs', 'bugs'], ['ecrit', 'questions de cours'], ['schemas', 'schémas'], ['examens', 'examens']];

export function home(index) {
  const list = index.map((m) => ({ m, R: record(m.id), left: daysLeft(m.id) }));
  const total = list.reduce((a, x) => a + (x.R.maitrise || 0), 0) / list.length;
  const next = list.filter((x) => x.left != null && x.left >= 0).sort((a, b) => a.left - b.left)[0];
  const q = index.reduce((a, m) => a + m.n.qcm, 0);
  const when = (n) => (n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : `dans ${n} jours`);
  const ring = (x) => h('span.at-ring', { style: { '--p': x || 0 }, role: 'img', 'aria-label': pct(x || 0) }, h('b', `${Math.round((x || 0) * 100)}`));
  const done = common.jours[day()] || 0;

  const dateInput = (m) => h('input.at-date', { type: 'date', value: record(m.id).date || '', 'aria-label': `Date de l’examen de ${m.nom}`, onchange: (e) => { record(m.id).date = e.target.value; save(m.id, true); again(); } });
  const cards = list.map(({ m, R, left }) => h('article.at-card', { style: { '--c': cssColor(m.couleur) } },
    h('a.at-card-link', { href: `#/atelier/${m.id}` }, h('span.at-code', matiereEmoji(matieres.get(m.id))), h('span.at-card-t', h('strong', m.nom), h('span', m.labos.map((l) => l.nom).slice(0, 2).join(', ') || m.chapitres.map((c) => c.nom).slice(0, 2).join(', '))), ring(R.maitrise)),
    h('p.at-card-n', COUNT.filter(([k]) => m.n[k]).slice(0, 4).map(([k, t]) => `${m.n[k]} ${t}`).join(', ')),
    h('label.at-card-d', h('span', left == null ? 'Examen le' : left < 0 ? 'Examen passé' : `Examen ${when(left)}`), dateInput(m))));

  const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async (e) => { try { importer(await e.target.files[0].text()); say('Progression importée.'); again(); } catch (err) { say(`Import impossible : ${err.message}`); } } });
  const el = h('div.at-page.wide.at-home',
    h('header.at-hero',
      h('div', h('h1', next ? (next.left === 0 ? `${next.m.nom}, c’est aujourd’hui` : `${next.m.nom} ${when(next.left)}`) : 'L’atelier'),
        h('p', `${index.length} matières, ${q.toLocaleString('fr-FR')} questions, et de quoi s’entraîner pour de vrai.${next ? '' : ' Donne la date de tes examens pour voir combien de jours il te reste.'}`),
        common.dernier ? h('p.at-resume', 'Tu étais sur ', h('a', { href: common.dernier.h }, common.dernier.t), `, en ${matieres.get(common.dernier.m)?.name ?? ''}.`) : null),
      h('dl.at-figs', h('div', h('dt', 'Maîtrise générale'), h('dd', pct(total))), h('div', h('dt', 'Exercices aujourd’hui'), h('dd', String(done))), h('div', h('dt', 'Jours travaillés'), h('dd', String(Object.keys(common.jours).length))))),
    h('section', h('h2', 'Toutes les matières'), h('div.at-grid', cards)),
    h('footer.at-foot', h('p', 'Ta progression reste dans ce navigateur. Pour la retrouver sur un autre appareil, exporte-la puis importe-la là-bas.'),
      h('div.at-row', h('button.at-btn', { onclick: () => { const a = h('a', { href: URL.createObjectURL(new Blob([exporter()], { type: 'application/json' })), download: `atelier-${day()}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } }, 'Exporter ma progression'), h('button.at-btn', { onclick: () => file.click() }, 'Importer'), file)));
  return { el, title: null };
}
