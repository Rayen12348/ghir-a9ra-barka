// The mistakes notebook: what was missed and not yet redone right.
import { h, record, plural } from '../core.js';

export function mistakes(m) {
  const R = record(m.id);
  const good = (q) => (q.t === 'tf' ? (q.a ? 'Vrai' : 'Faux') : q.t === 'num' ? `${q.a.toLocaleString('fr-FR')} ${q.u}` : q.o ? [].concat(q.a).map((i) => q.o[i]).join(' ; ') : '');
  const bad = m.qcm.filter((q) => R.qcm[q.id] && !R.qcm[q.id].b).sort((a, b) => R.qcm[b.id].ko - R.qcm[a.id].ko);
  const exos = m.exos.filter((x) => R.exos[x.id] && !R.exos[x.id].s && R.exos[x.id].b < 3);
  const code = m.code.filter((x) => { const c = R.code[x.id]; return c && (x.bug ? c.essais && !c.ok : ['n1', 'n2', 'n3'].some((n) => c[n]?.essais && !c[n].ok)); });
  const texts = m.textes.filter((t) => R.textes[t.id]?.m < 0.6);
  const none = !bad.length && !exos.length && !code.length && !texts.length;
  const list = (l, f) => h('ul.at-lines', l.map((x) => h('li', h('div', f(x)))));
  return {
    title: 'Erreurs',
    el: h('div.at-page', h('header.at-title', h('h1', 'Carnet d’erreurs'), h('p', none ? 'Rien pour l’instant. Ce que tu rates viendra ici, et en sortira quand tu l’auras réussi.' : 'Ce que tu as raté et pas encore réussi depuis. C’est ici que se gagnent les points.')),
      bad.length ? h('section', h('div.at-h', h('h2', plural(bad.length, 'question de QCM', 'questions de QCM')), h('a.at-btn.pri', { href: `#/atelier/${m.id}/qcm/serie/revoir` }, 'Les refaire')), list(bad.slice(0, 40), (q) => [h('p', { html: q.q }), h('p.at-good', { html: good(q) }), h('p.at-soft', { html: q.e }), R.qcm[q.id].ko > 1 ? h('p.at-src', `ratée ${R.qcm[q.id].ko} fois`) : null])) : null,
      exos.length ? h('section', h('h2', 'Exercices'), list(exos, (x) => h('a.t', { href: `#/atelier/${m.id}/exos/${x.id}` }, x.titre))) : null,
      code.length ? h('section', h('h2', 'Programmes'), list(code, (x) => h('a.t', { href: `#/atelier/${m.id}/code/${x.id}` }, x.titre))) : null,
      texts.length ? h('section', h('h2', 'Questions rédigées'), list(texts, (t) => h('a.t', { href: `#/atelier/${m.id}/ecrit/${t.id}`, html: t.q }))) : null),
  };
}
