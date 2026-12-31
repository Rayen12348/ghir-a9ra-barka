// A small HDFS cluster: write files, stop DataNodes, watch what is copied again or lost.
import { page, panel, two, button, knob, challenges, table, h, fill, COLORS } from './kit.js';
import { num } from '../core.js';

export default async ({ m, lab, tabs }) => {
  const st = { nodes: [], files: [], log: [], lost: 0, copied: 0, killed: 0 };
  const reset = () => { st.nodes = Array.from({ length: 5 }, (_, i) => ({ id: i + 1, up: true })); st.files = []; st.log = []; st.lost = 0; st.copied = 0; st.killed = 0; say('Le cluster démarre : un NameNode et 5 DataNodes.'); };
  const say = (t) => st.log.unshift(t);
  const size = knob('Taille du fichier', { min: 50, max: 1500, step: 50, value: 500, show: (v) => `${num(v)} MiB` }, () => calc());
  const block = knob('Taille d’un bloc', { min: 64, max: 512, step: 64, value: 128, show: (v) => `${v} MiB` }, () => calc());
  const rep = knob('Réplication', { min: 1, max: 4, value: 3 }, () => calc());
  const pre = h('p.at-soft');
  const grid = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' } });
  const meta = h('div');
  const log = h('div.at-console', { style: { maxHeight: '200px' } });
  const defis = challenges(m, lab, [
    { id: 'huit', t: 'Écris un fichier de **1 000 MiB** en 8 blocs, avec 24 réplicas.', ok: (s) => s.files.some((f) => f.size === 1000 && f.blocks.length === 8 && f.rep === 3) },
    { id: 'survivre', t: 'Éteins **un** DataNode qui porte des blocs, sans rien perdre.', ok: (s) => s.killed >= 1 && !s.lost && s.copied > 0 },
    { id: 'perdre', t: 'Perds un bloc : quelle réplication faut-il pour qu’**une seule** panne suffise ?', ok: (s) => s.lost > 0 && s.files.some((f) => f.rep === 1) },
    { id: 'deux', t: 'Avec une réplication de 3, éteins **deux** DataNodes et garde tous les blocs.', ok: (s) => s.nodes.filter((n) => !n.up).length >= 2 && s.files.some((f) => f.rep >= 3) && !s.lost },
    { id: 'sous', t: 'Laisse des blocs **sous-répliqués** : trop peu de DataNodes vivants pour la réplication demandée.', ok: (s) => s.files.some((f) => f.blocks.some((b) => alive(b).length && alive(b).length < f.rep)) },
  ]);
  const up = () => st.nodes.filter((n) => n.up);
  const alive = (b) => b.on.filter((id) => st.nodes[id - 1].up);
  const load = (id) => st.files.reduce((a, f) => a + f.blocks.filter((b) => b.on.includes(id)).reduce((x, b) => x + b.size, 0), 0);
  const least = (not) => up().filter((n) => !not.includes(n.id)).sort((a, b) => load(a.id) - load(b.id))[0];
  function calc() { const n = Math.ceil(size.value / block.value); const last = size.value - (n - 1) * block.value; pre.textContent = `${n} bloc(s), le dernier de ${last} MiB, ${n * rep.value} réplicas, ${num(size.value * rep.value)} MiB sur les disques.`; }
  function write() {
    if (!up().length) return;
    const f = { name: `fichier${st.files.length + 1}.csv`, size: size.value, rep: rep.value, c: COLORS[st.files.length % COLORS.length], blocks: [] };
    st.files.push(f);
    for (let left = size.value, i = 1; left > 0; left -= block.value, i += 1) { const b = { i, size: Math.min(left, block.value), on: [] }; f.blocks.push(b); for (let k = 0; k < f.rep; k += 1) { const n = least(b.on); if (n) b.on.push(n.id); } }
    const b = f.blocks[0];
    say(`create(${f.name}) au NameNode : ${f.blocks.length} bloc(s). Bloc 1 : client → ${b.on.map((x) => `DN${x}`).join(' → ')}, puis les ACK reviennent en sens inverse.`);
    if (b.on.length < f.rep) say(`Seulement ${b.on.length} DataNode(s) vivant(s) : ${f.name} reste sous-répliqué.`);
    paint();
  }
  function heal() {
    let n = 0;
    for (const f of st.files) for (const b of f.blocks) { if (!alive(b).length) continue; while (alive(b).length < f.rep) { const t = least(alive(b)); if (!t) break; b.on = [...alive(b), t.id]; n += 1; } }
    if (n) { st.copied += n; say(`${n} bloc(s) sous-répliqué(s) recopié(s) sur d’autres DataNodes. Le NameNode coordonne, les DataNodes recopient.`); }
  }
  function toggle(n) {
    n.up = !n.up;
    if (n.up) { say(`DN${n.id} revient. Son block report dit quels blocs il porte.`); for (const f of st.files) for (const b of f.blocks) if (alive(b).length > f.rep) { const extra = alive(b).slice(f.rep); b.on = b.on.filter((x) => !extra.includes(x)); } } else {
      st.killed += 1;
      say(`DN${n.id} n’envoie plus de heartbeat. Le NameNode le déclare mort.`);
      const gone = st.files.flatMap((f) => f.blocks.filter((b) => b.on.length && !alive(b).length).map((b) => `${f.name}, bloc ${b.i}`));
      if (gone.length) say(`Perdu : ${gone.slice(0, 4).join(' ; ')}${gone.length > 4 ? '…' : ''}. Toutes les copies étaient sur des nœuds éteints.`);
    }
    heal();
    paint();
  }
  function paint() {
    st.lost = st.files.reduce((a, f) => a + f.blocks.filter((b) => !alive(b).length).length, 0);
    fill(grid, st.nodes.map((n) => h('div.at-panel', { style: { margin: 0, padding: '12px', opacity: n.up ? 1 : 0.42, minHeight: '170px' } },
      h('div.at-h', { style: { marginBottom: '6px' } }, h('strong', `DN${n.id}`), h('button.at-link', { type: 'button', onclick: () => toggle(n) }, n.up ? 'éteindre' : 'rallumer')),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '4px' } }, st.files.flatMap((f, fi) => f.blocks.filter((b) => b.on.includes(n.id)).map((b) => h('span', { title: `${f.name}, bloc ${b.i}, ${b.size} MiB`, style: { padding: '2px 7px', borderRadius: '6px', fontSize: '12.5px', background: `color-mix(in srgb, ${f.c} ${b.size < block.value ? 18 : 32}%, transparent)` } }, `${fi + 1}.${b.i}`)))),
      h('p.at-soft', `${num(load(n.id))} MiB`))));
    fill(meta, st.files.length ? table(['Fichier', 'Blocs', 'Copies vivantes', 'État'], st.files.map((f, i) => { const a = f.blocks.map((b) => alive(b).length); const lo = Math.min(...a); return [h('th', h('i', { style: { display: 'inline-block', width: '10px', height: '10px', borderRadius: '3px', background: f.c, marginRight: '7px' } }), `${i + 1}. ${f.name}`), String(f.blocks.length), lo === Math.max(...a) ? `${lo} par bloc` : `de ${lo} à ${Math.max(...a)}`, lo === 0 ? '**perdu**' : lo < f.rep ? 'sous-répliqué' : 'sain']; })) : h('p.at-soft', 'Aucun fichier. Écris-en un.'));
    fill(log, st.log.slice(0, 30).map((t, i) => h('div', { class: i ? 'no' : '' }, t)));
    defis.check(st);
  }
  reset();
  calc();
  paint();
  return { el: page({ lab, tabs }, two([h('p.at-soft', 'Chaque case « 1.3 » est une copie du bloc 3 du fichier 1.'), grid, panel('Ce que sait le NameNode', meta), panel('Journal', log)], [panel('Écrire un fichier', size.el, block.el, rep.el, pre, h('div.at-row', button('hdfs dfs -put', write, true), button('Vider le cluster', () => { reset(); paint(); }))), defis.el])) };
};
