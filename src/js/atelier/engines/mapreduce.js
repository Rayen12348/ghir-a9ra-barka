// Checks a MapReduce exercise: the job runs on the given lines and its result is compared.
import { job, show, same, Erreur } from './mini.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const kv = ([k, v]) => `(${show(k)}, ${show(v)})`;
const list = (L, n = 14) => (L.length ? L.slice(0, n).map(kv).join('  ') + (L.length > n ? `  … ${L.length - n} de plus` : '') : '(rien)');
export const splitsOf = (x) => (Array.isArray(x.entree[0]) ? x.entree : [x.entree.slice(0, Math.ceil(x.entree.length / 2)), x.entree.slice(Math.ceil(x.entree.length / 2))]);
const find = (L, k) => L.find((r) => same(r[0], k));

export function trace(r) {
  const row = (t, s) => `<span class="no">${t}</span>\n${esc(s)}`;
  return [
    ...r.mapped.map((m, i) => row(`Map ${i + 1}`, list(m))),
    ...(r.combined ? r.combined.map((m, i) => row(`Combiner ${i + 1}`, list(m))) : []),
    row(`Shuffle + Sort, ${r.pairs.sent} couple(s) sur le réseau`, r.grouped.flat().map(([k, v]) => `${show(k)} → ${show(v)}`).slice(0, 16).join('\n') || '(rien)'),
    row('Reduce', list(r.result)),
  ].join('\n\n');
}
export function verifierJob(x, files) {
  const name = Object.keys(files)[0];
  const src = files[name];
  const S = splitsOf(x);
  const want = job(x.fichiers.find((f) => f.nom === name).sol, S);
  let r;
  try { r = job(src, S); } catch (e) { return { ok: false, titre: 'Le job s’arrête sur une erreur.', message: `<p>${e.line ? `Ligne ${e.line} : ` : ''}${esc(e.message)}</p>`, tests: [], marques: e instanceof Erreur ? [{ line: e.line, text: e.message }] : [] }; }
  const tests = [];
  tests.push({ n: 'Le Mapper émet des couples', ok: r.pairs.mapped > 0, d: 'Il n’émet rien : vérifie la condition et l’appel à emit.' });
  const keys = want.result.map((y) => y[0]);
  const extra = r.result.filter((y) => !keys.some((k) => same(k, y[0])));
  const miss = keys.filter((k) => !find(r.result, k));
  tests.push({ n: `Les bonnes clés : ${keys.slice(0, 6).map((k) => `<code>${esc(show(k))}</code>`).join(' ')}${keys.length > 6 ? ' …' : ''}`, ok: !extra.length && !miss.length, d: extra.length ? `En trop : <code>${esc(show(extra[0][0]))}</code>. La clé traduit la question : ce qui suit « par ».` : miss.length ? `Il manque <code>${esc(show(miss[0]))}</code>.` : '' });
  const wrong = want.result.filter((y) => { const m = find(r.result, y[0]); return m && !same(m[1], y[1]); });
  tests.push({ n: 'Les bonnes valeurs', ok: !wrong.length && !miss.length, d: wrong.length ? `Pour <code>${esc(show(wrong[0][0]))}</code>, on attend <code>${esc(show(wrong[0][1]))}</code>, tu obtiens <code>${esc(show(find(r.result, wrong[0][0])[1]))}</code>.` : '' });
  // The answer must not depend on where the lines are cut, nor on the Combiner.
  if (tests.every((t) => t.ok)) {
    const all = S.flat();
    const other = [job(src, all.map((l) => [l])), job(src, [all]), job(src, S, { combiner: false })];
    const ok = other.every((o) => want.result.every((y) => { const m = find(o.result, y[0]); return m && same(m[1], y[1]); }));
    tests.push({ n: 'Le résultat ne change pas quand les lignes sont découpées autrement', ok, d: 'Ton résultat dépend du nombre de Mappers. C’est le piège de la moyenne des moyennes : on transporte (somme, nombre).' });
    if (want.combined) { const c = r.combined && r.pairs.sent < r.pairs.mapped; tests.push({ n: 'Le Combiner réduit ce qui passe sur le réseau', ok: Boolean(c), d: r.combined ? `${r.pairs.sent} couples après le Combiner, pour ${r.pairs.mapped} avant.` : 'Je ne trouve pas de fonction combiner.' }); }
  }
  return { ok: tests.every((t) => t.ok), tests, r };
}
export default {
  note: 'En Python simplifié, ou en pseudo-code français : fonction, si, pour chaque, émettre',
  async verifier(x, files, { zone } = {}) {
    const v = verifierJob(x, files);
    if (zone) zone.innerHTML = v.r ? `<div class="at-console" tabindex="0">${trace(v.r)}</div>` : '';
    return v;
  },
};
