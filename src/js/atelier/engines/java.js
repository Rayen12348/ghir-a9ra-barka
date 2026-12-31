// Java. On this PC, with the DAR server on, the program is compiled and really run. Elsewhere
// the page compares the key lines and shows the recording of a real run.
import { h, inline, record, save, say } from '../core.js';
import { films } from '../data.js';
import { openCourse } from '../drawer.js';
import { filmView, consoles } from '../film.js';
import { javaOn, javaKnown, javaStream } from './java-link.js';
import { keyLines, repaired } from './java-compare.js';

const WHEN = { execution: 'à l’exécution', blocage: 'blocage', consigne: 'consigne' };
/** What went wrong, where, why, and how to repair it. */
export function trouble(f, m) {
  const sec = f.section && m.cours.flatMap((c) => c.sections).find((x) => x.no === f.section)?.id;
  return h('article.at-trouble' + (f.grave === false ? '.light' : ''), h('p.at-src', [f.fichier ? `${f.fichier}${f.ligne ? `, ligne ${f.ligne}` : ''}` : f.proc ? `programme ${f.proc}` : 'ton programme', WHEN[f.moment]].filter(Boolean).join(', ')),
    h('strong', { html: inline(f.titre) }), f.pourquoi ? h('p', { html: inline(f.pourquoi) }) : null,
    f.piste ? h('details.at-more', h('summary', 'Comment corriger'), h('p', { html: inline(f.piste) })) : null,
    sec ? h('button.at-link', { type: 'button', onclick: () => openCourse(m, sec) }, `Revoir le ${f.section}`) : null,
    f.brut && f.moment !== 'blocage' ? h('pre.at-raw', f.brut.trim().slice(0, 240)) : null);
}
const recorded = (r, text) => (r ? h('section.at-rec', h('h3', 'Ce que ça donne en vrai'), h('p.at-soft', text), consoles(r.sorties), r.film ? filmView(r.film) : null) : null);
const missing = (t) => (t.saute ? 'pas lancé' : [...t.manque.map((k) => (k.interdit ? `<b>${k.proc}</b> a affiché « ${k.interdit} », et il ne fallait pas` : `<b>${k.proc}</b> devait afficher « ${k.attendu} »`)), ...(t.manque.length ? [] : [t.raison === 'bloque' ? 'un programme est resté bloqué' : 'un programme n’est pas allé au bout'])].join('<br>'));

async function forReal(x, files, m, zone) {
  const step = h('p.at-soft', 'Compilation…');
  zone.replaceChildren(step);
  let n = 0;
  const { done } = javaStream('/api/evaluer', { type: x.bug ? 'bug' : 'kata', id: x.id, fichiers: Object.entries(files).map(([nom, code]) => ({ nom, code })) }, (ev) => { if (ev.e === 'compile' && ev.ok) step.textContent = 'Exécution…'; if (ev.e === 'resultat') { n += 1; step.textContent = `Exécution, ${n} vérification(s) faite(s)…`; } });
  const r = await done.finally(() => zone.replaceChildren());
  const end = r.tests.at(-1);
  return {
    ok: r.reussi, titre: r.compile ? '' : 'Ça ne compile pas.',
    tests: r.compile ? r.tests.map((t) => ({ n: t.nom, ok: t.ok, d: missing(t) })) : [],
    marques: r.fiches.filter((f) => f.ligne).map((f) => ({ line: f.ligne, text: f.titre.replace(/[`*]/g, ''), file: f.fichier })),
    el: h('div', r.fiches.slice(0, 4).map((f) => trouble(f, m)), r.compile && end ? h('section.at-rec', h('h3', 'Ton programme, exécuté'), consoles(end.sorties), end.film?.messages?.length ? filmView(end.film) : null) : null),
  };
}

export default {
  pret: javaOn,
  get note() { return javaKnown() ? 'Compilé et exécuté pour de vrai. Ctrl + Entrée' : 'Comparé à la solution, sans exécution. Ctrl + Entrée'; },
  async verifier(x, files, { m, niveau, desk, zone }) {
    if (await javaOn()) return forReal(x, files, m, zone);
    const rec = (await films(m.id))?.[x.bug ? 'bugs' : 'katas'][x.id];
    const tell = 'Enregistrement d’une vraie exécution de la solution.';
    if (niveau === 1 && !x.bug) { const ok = desk.check() === 0; return { ok, aucun: true, tests: [], el: ok ? recorded(rec, tell) : null }; }
    const L = x.bug ? repaired(x, files) : keyLines(x, files);
    const ok = L.length > 0 && L.every((l) => l.ok);
    const code = (t) => `<code>${t.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code>`;
    const same = h('button.at-link', { type: 'button', onclick: () => { const R = (record(m.id).code[x.id] ??= {}); if (x.bug) R.ok = true; else (R[`n${niveau}`] ??= { n: 1 }).ok = true; save(m.id, true); same.replaceWith(h('span.at-soft', 'Noté comme réussi.')); say('Noté comme réussi.'); } }, 'J’ai comparé avec la solution, mon code est équivalent');
    const order = !x.bug && ok && x.fichiers.some((f) => { const P = L.filter((l) => l.file === f.nom).map((l) => l.at); return P.some((v, i) => i && v < P[i - 1]); });
    return {
      ok, part: L.length ? L.filter((l) => l.ok).length / L.length : 0,
      titre: ok ? '' : x.bug ? 'Pas encore réparé.' : `${L.filter((l) => l.ok).length} ligne(s) clé(s) sur ${L.length}.`,
      message: order ? 'Toutes les lignes y sont, mais pas dans l’ordre de la solution. Vérifie que chaque objet existe avant d’être utilisé.' : '',
      // A repair must not be given away: only the file is named.
      tests: x.bug ? (ok ? [{ n: 'La faute est corrigée', ok: true }] : [{ n: `Dans ${code(L.find((l) => !l.ok)?.file || x.fichiers[0].nom)}, la faute est encore là, ou ta correction est différente de la nôtre.`, ok: false }]) : L.map((l) => ({ n: `${code(l.file)} ${l.label ? l.label.replace(/^\d+ : /, '') : ''}`, ok: l.ok, d: 'Cette ligne manque, ou elle est écrite autrement que dans la solution.' })),
      el: h('div', ok ? recorded(x.bug ? rec?.apres : rec, tell) : h('p.at-soft', 'Le site publié ne peut pas exécuter Java : il cherche les lignes importantes dans ton code. ', same), !ok && x.bug && rec?.avant ? h('details.at-more', h('summary', 'Voir le programme en panne tourner'), consoles(rec.avant.sorties), rec.avant.film ? filmView(rec.avant.film, { play: false }) : null) : null),
    };
  },
};
