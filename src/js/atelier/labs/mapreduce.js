// The film of a MapReduce job: every pair, from the Mapper to the result.
import { page, panel, two, button, choice, knob, tick, challenges, legend, h, fill, COLORS } from './kit.js';
import { job, show, hashOf } from '../engines/mini.js';
import { editor } from '../editor.js';

const JOBS = {
  mots: { n: 'WordCount', lines: ['notre jour se leve', 'notre tour grisaille', 'notre jour', 'notre soleil se leve', 'jour gris', 'notre tour'], src: 'def mapper(ligne):\n  for mot in ligne.split():\n    emit(mot, 1)\n\ndef combiner(mot, valeurs):\n  emit(mot, sum(valeurs))\n\ndef reducer(mot, valeurs):\n  emit(mot, sum(valeurs))\n' },
  banque: { n: 'Examen 2025', lines: ['2023-01-10,12345,Withdrawal,500', '2023-01-10,67890,Deposit,1000', '2023-01-11,12345,Deposit,200', '2023-01-12,67890,Withdrawal,300', '2023-01-13,12345,Withdrawal,100', '2023-01-13,67890,Deposit,500'], src: 'fonction Mapper(num, ligne)\n  champs ← découper(ligne, ",")\n  émettre(champs[1], nombre(champs[3]))\nfin\n\nfonction Reducer(client, montants)\n  total ← 0\n  pour chaque montant dans montants faire\n    total ← total + montant\n  fin pour\n  émettre(client, total)\nfin\n' },
  moyenne: { n: 'La moyenne', lines: ['Airport,18', 'Centre,2', 'Airport,16', 'Centre,4', 'Centre,3', 'Airport,20', 'Port,7', 'Centre,3'], src: '# Le Combiner fait une moyenne : regarde ce qui se passe\n# quand tu changes le nombre de Mappers.\ndef mapper(ligne):\n  (zone, km) = ligne.split(",")\n  emit(zone, float(km))\n\ndef combiner(zone, kms):\n  emit(zone, sum(kms) / len(kms))\n\ndef reducer(zone, kms):\n  emit(zone, sum(kms) / len(kms))\n' },
  chaud: { n: 'Clé trop chaude', lines: ['Airport,52', 'Airport,49', 'Airport,55', 'Centre,11', 'Airport,51', 'Airport,48', 'Port,16', 'Airport,50', 'Airport,53', 'Centre,13', 'Airport,47', 'Airport,54'], src: 'def mapper(ligne):\n  (zone, prix) = ligne.split(",")\n  emit(zone, float(prix))\n\ndef reducer(zone, prix):\n  emit(zone, sum(prix))\n' },
};
const STAGES = ['Splits', 'Map', 'Combiner', 'Shuffle + Sort', 'Reduce', 'Résultat'];
export default async ({ m, lab, tabs }) => {
  let name = 'mots';
  let at = 0;
  let r = null;
  let timer = 0;
  const film = h('div');
  const err = h('div');
  const stats = h('p.at-read-out');
  const ed = await editor({ text: JOBS[name].src, lang: 'python', change: () => { clearTimeout(timer); timer = setTimeout(() => run(true), 500); }, run: () => run(), label: 'Map, Combiner et Reduce' });
  const maps = knob('Mappers', { min: 1, max: 4, value: 2 }, () => run(true));
  const reds = knob('Reducers', { min: 1, max: 3, value: 2 }, () => run(true));
  const comb = tick('Utiliser le Combiner, s’il existe', true, () => run(true));
  const nav = choice(STAGES.map((t, i) => [String(i), t]), '0', (k) => { at = +k; draw(); });
  const defis = challenges(m, lab, [
    { id: 'moitie', t: 'WordCount : fais passer **moins de couples** sur le réseau grâce au Combiner.', ok: (x) => x.name === 'mots' && x.r.combined && x.r.pairs.sent < x.r.pairs.mapped },
    { id: 'examen', t: 'Examen 2025 : ajoute un **Combiner** sans changer le résultat.', ok: (x) => x.name === 'banque' && x.r.combined && ['800', '1800'].every((v) => x.r.result.some((y) => show(y[1]) === v)) },
    { id: 'moyenne', t: 'La moyenne : corrige le code pour que **Centre** vaille 3 quel que soit le nombre de Mappers, avec un Combiner.', ok: (x) => x.name === 'moyenne' && x.r.combined && [1, 2, 3, 4].every((k) => { const y = x.with(k); return [['Airport', 18], ['Centre', 3], ['Port', 7]].every(([z, v]) => y.result.some((e) => e[0] === z && Math.abs(e[1] - v) < 1e-6)); }) && /len|, 1\)/.test(x.src) && x.r.mapped.flat().some((e) => Array.isArray(e[1])) },
    { id: 'salting', t: 'Clé trop chaude : découpe `Airport` en **au moins deux sous-clés** dans le Mapper.', ok: (x) => x.name === 'chaud' && new Set(x.r.mapped.flat().map((e) => show(e[0])).filter((k) => /^Airport./.test(k))).size > 1 },
  ]);
  const cut = (k) => { const L = JOBS[name].lines; const n = Math.ceil(L.length / k); return Array.from({ length: k }, (_, i) => L.slice(i * n, (i + 1) * n)).filter((x) => x.length); };
  // One colour per key, in the order they appear.
  const colour = (k) => { const K = [...new Set((r?.mapped.flat() ?? []).map((e) => show(e[0])))]; const i = K.indexOf(show(k)); return COLORS[(i < 0 ? hashOf(k) : i) % COLORS.length]; };
  const chip = ([k, v]) => h('span', { style: { display: 'inline-block', margin: '3px 5px 3px 0', padding: '3px 9px', borderRadius: '8px', font: '13px/1.5 var(--font-mono)', background: `color-mix(in srgb, ${colour(k)} 17%, transparent)`, 'border-left': `3px solid ${colour(k)}` } }, `${show(k)}, ${show(v)}`);
  const col = (title, body) => h('div.at-panel', { style: { margin: 0, flex: '1 1 210px' } }, h('h3', { style: { margin: '0 0 8px' } }, title), body);
  const row = (...c) => h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'stretch' } }, c);
  function draw() {
    nav.set(String(at));
    if (!r) return;
    const S = cut(maps.value);
    const none = h('p.at-soft', 'Pas de Combiner : les couples du Map partent tels quels.');
    const views = [
      () => row(S.map((l, i) => col(`Split ${i + 1}`, h('div.at-mono', l.map((x) => h('div', x)))))),
      () => row(r.maps.map((l, i) => col(`Map ${i + 1}`, l.map((x) => h('div', { style: { marginBottom: '8px' } }, h('div.at-soft.at-mono', x.in), x.out.length ? x.out.map(chip) : h('span.at-soft', 'rien')))))),
      () => (r.combined ? row(r.combined.map((l, i) => col(`Combiner ${i + 1}`, [h('p.at-soft', `${r.mapped[i].length} couples lus, ${l.length} envoyés`), l.map(chip)]))) : none),
      () => row(r.grouped.map((g, i) => col(`Vers le Reducer ${i + 1}`, [h('p.at-soft', `${r.parts[i].length} couples reçus${r.parts[i].length && r.parts[i].length >= 0.7 * r.pairs.sent && reds.value > 1 && r.pairs.sent > 4 ? ' : tout le job va l’attendre' : ''}`), g.length ? g.map(([k, v]) => h('div', chip([k, v]))) : h('span.at-soft', 'aucune clé : il ne fait rien')]))),
      () => row(r.grouped.map((g, i) => col(`Reduce ${i + 1}`, g.map(([k, v], j) => h('div', { style: { marginBottom: '6px' } }, h('span.at-soft.at-mono', `${show(k)}, ${show(v)}  →  `), r.reduced[i][j] ? chip(r.reduced[i][j]) : ''))))),
      () => row(col('Le fichier écrit dans HDFS', r.result.map((x) => h('div', chip(x))))),
    ];
    fill(film, views[at]());
    fill(stats, h('b', r.pairs.mapped), ' couples sortent des Mappers, ', h('b', r.pairs.sent), ' traversent le réseau.');
  }
  function run(quiet) {
    try {
      const src = ed.get();
      r = job(src, cut(maps.value), { reducers: reds.value, combiner: comb.value });
      ed.mark([]);
      fill(err);
      draw();
      defis.check({ name, r, src, with: (k) => job(src, cut(k), { combiner: true }) });
    } catch (e) { r = null; ed.mark([{ line: e.line, text: e.message }]); fill(err, h('div.at-note', `${e.line ? `Ligne ${e.line} : ` : ''}${e.message}`)); fill(stats); if (!quiet) fill(film); }
  }
  const pick = choice(Object.entries(JOBS).map(([k, x]) => [k, x.n]), name, (k) => { name = k; ed.set(JOBS[k].src); at = 0; run(); });
  run();
  const step = (d) => { at = Math.max(0, Math.min(5, at + d)); draw(); };
  return {
    el: page({ lab, tabs }, h('div.at-toolbar', pick.el), two(
      [h('div.at-toolbar', nav.el), film, h('div.at-toolbar', button('Étape précédente', () => step(-1)), button('Étape suivante', () => step(1), true), stats), legend([['var(--c)', 'Une couleur par clé : suis-la d’un bout à l’autre.']])],
      [panel('Ton programme', h('div.at-desk', { style: { height: '330px' } }, ed.el), err, maps.el, reds.el, comb.el), defis.el])),
    destroy: () => { clearTimeout(timer); ed.destroy(); },
  };
};
