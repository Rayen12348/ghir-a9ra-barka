// A MongoDB console on three small databases.
import { page, panel, two, button, choice, challenges, h, fill } from './kit.js';
import { base, shell, state, text } from '../engines/mongo-core.js';
import { DATA } from '../engines/mongo-data.js';
import { escape } from '../core.js';

const NAMES = [['boutique', 'Boutique'], ['entreprise', 'Entreprise 2025'], ['capteurs', 'Capteurs']];
const IDEAS = {
  boutique: ['db.products.find()', 'db.products.find({ price: { $lt: 1500 } }, { name: 1, price: 1 })', 'db.products.updateOne({ _id: 101 }, { $inc: { stock: -1 } })', 'db.products.createIndex({ brand: 1, price: -1 })', 'db.products.find({ brand: "Lenovo" }).explain("executionStats")', 'db.products.find({ price: 1590 }).explain("executionStats")'],
  entreprise: ['db.employes.find()', 'db.employes.find({ projets_ids: 100 }, { nom: 1 })', 'db.departements.find({ responsable_id: 1 })', 'db.projets.find().sort({ budget: -1 }).limit(1)'],
  capteurs: ['db.mesures.countDocuments()', 'db.mesures.find({ machine: "M42", temperature: { $gt: 80 } })', 'db.mesures.find({ machine: "M42" }).explain("executionStats")', 'db.mesures.createIndex({ machine: 1, minute: 1 })'],
};
export default async ({ m, lab, tabs }) => {
  let name = 'boutique';
  let db = base(DATA[name]);
  const hist = [];
  let at = 0;
  const out = h('div.at-console', { tabindex: 0, style: { height: '46vh' } });
  const side = h('div');
  const plan = h('div');
  const input = h('textarea', { rows: 3, spellcheck: 'false', autocapitalize: 'off', 'aria-label': 'Ta commande MongoDB', placeholder: 'db.products.find({ brand: "Lenovo" })', style: { width: '100%', font: '14px/1.6 var(--font-mono)', resize: 'vertical' }, onkeydown: (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); run(input.value); } else if (e.key === 'ArrowUp' && !input.value.slice(0, input.selectionStart).includes('\n') && at > 0) { e.preventDefault(); at -= 1; input.value = hist[at]; } else if (e.key === 'ArrowDown' && at < hist.length) { at += 1; input.value = hist[at] ?? ''; }
  } });
  const defis = challenges(m, lab, [
    { id: 'filtre', t: 'Affiche les produits de marque **Samsung** qui coûtent **moins de 2 000**.', ok: (x) => x.name === 'boutique' && x.r.cursor && x.r.value.length === 1 && x.r.value[0]._id === 103 },
    { id: 'max', t: 'En **une** commande, trouve le produit le plus cher.', ok: (x) => x.name === 'boutique' && x.r.cursor?.s && x.r.value.length === 1 && x.r.value[0]._id === 108 },
    { id: 'ixscan', t: 'Obtiens un plan **IXSCAN** sur les produits.', ok: (x) => x.name === 'boutique' && /IXSCAN/.test(x.r.text) },
    { id: 'prefixe', t: 'Avec un index composé qui contient `price` en deuxième, montre que chercher par `price` seul fait un **COLLSCAN**.', ok: (x) => /COLLSCAN/.test(x.r.text) && /price/.test(x.r.code) && x.db.colls.products?.indexes.some((i) => Object.keys(i.key)[1] === 'price') },
    { id: 'equipe', t: 'Base *Entreprise* : trouve l’équipe du projet **102**.', ok: (x) => x.name === 'entreprise' && x.r.cursor && x.r.value.map((d) => d.nom).sort().join() === 'Jaziri,Mansour' },
    { id: 'alerte', t: 'Base *Capteurs* : compte les mesures de **M42** à **plus de 80**.', ok: (x) => x.name === 'capteurs' && x.r.value === DATA.capteurs.mesures.filter((d) => d.machine === 'M42' && d.temperature > 80).length },
  ]);
  const paint = () => fill(side, Object.entries(db.colls).map(([n, c]) => h('details.at-more', h('summary', `${n}, ${c.docs.length} document(s)`), h('p.at-soft', `Index : ${c.indexes.map((i) => i.name).join(', ')}`), h('div.code', h('pre', h('code', c.docs.slice(0, 3).map((d) => text(d)).join('\n') + (c.docs.length > 3 ? `\n… ${c.docs.length - 3} de plus` : '')))))));
  function run(src) {
    if (!src.trim()) return;
    if (hist.at(-1) !== src) hist.push(src);
    at = hist.length;
    input.value = '';
    for (const r of shell(db, src)) {
      out.insertAdjacentHTML('beforeend', `<div style="margin-bottom:12px"><span class="in">atelier&gt; ${escape(r.code)}</span>\n${r.error ? `<span class="er">${escape(r.error)}</span>` : escape(r.text)}</div>`);
      if (!r.error) {
        const x = r.value?.executionStats;
        fill(plan, x ? panel('Ce que dit le plan', h('p', { html: `<b>${x.totalDocsExamined}</b> document(s) lus pour <b>${x.nReturned}</b> renvoyé(s). ${/IXSCAN/.test(r.text) ? 'Un index est utilisé.' : 'Toute la collection est parcourue : c’est un COLLSCAN.'}${/SORT/.test(r.text) ? ' MongoDB doit encore trier.' : ''}` })) : null);
        defis.check({ name, db, r });
      }
    }
    out.scrollTop = out.scrollHeight;
    paint();
  }
  const ideas = h('div.at-chips');
  const load = (k) => { name = k; db = base(DATA[k]); fill(ideas, IDEAS[k].map((t) => h('button.at-chip.at-mono', { type: 'button', onclick: () => { input.value = t; input.focus(); } }, t))); fill(out, h('div.no', `Base « ${k} » chargée. show collections pour voir ce qu’elle contient.`)); fill(plan); paint(); };
  load(name);
  const pick = choice(NAMES, name, load);
  return {
    el: page({ lab, tabs }, h('div.at-toolbar', pick.el, button('Remettre les données', () => load(name))), two(
      [out, h('div', { style: { marginTop: '10px' } }, input), h('div.at-toolbar', button('Exécuter', () => run(input.value), true), h('span.at-soft', 'Entrée pour exécuter, Maj + Entrée pour aller à la ligne, flèche haut pour l’historique.')), h('p.at-soft', 'Des idées pour commencer :'), ideas],
      [defis.el, panel('La base', side), plan])),
    mounted: () => input.focus(),
  };
};
export { state };
