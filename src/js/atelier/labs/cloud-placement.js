// Virtual machines on a few servers: consolidate, balance, then survive a failure.
import { page, panel, two, button, challenges, table, h, fill } from './kit.js';
import { num } from '../core.js';

const VMS = [['site 1', 20, 8, 'site'], ['site 2', 20, 8, 'site'], ['base', 30, 16], ['mail', 10, 8], ['fichiers', 10, 8], ['paie', 10, 4], ['intranet', 10, 4], ['sauvegarde', 5, 8], ['test', 5, 4], ['dns', 5, 2]];
const RAM = 64; const HOT = 80;
export default async ({ m, lab, tabs }) => {
  let vms; let srv; let sel = null; let log; let falls; let peak; const seen = {};
  const say = (t, k = '') => log.unshift([t, k]);
  const reset = () => { vms = VMS.map(([n, c, r, app], i) => ({ n, cpu: c, base: c, ram: r, app, on: i % 4, ok: true })); srv = Array.from({ length: 5 }, (_, i) => ({ on: i < 4, dead: false })); log = []; falls = 0; peak = null; seen.shot = null; say('Quatre serveurs allumés, un cinquième éteint. Dix VM.'); };
  const of = (i) => vms.filter((v) => v.ok && v.on === i); const cpu = (i) => of(i).reduce((a, v) => a + v.cpu, 0); const ram = (i) => of(i).reduce((a, v) => a + v.ram, 0); const live = () => srv.map((x, i) => i).filter((i) => srv[i].on && !srv[i].dead);
  const fits = (v, i) => ram(i) + v.ram <= RAM && cpu(i) + v.cpu <= 100;
  const defis = challenges(m, lab, [
    { id: 'conso', t: `**Consolide** : toutes les VM sur **deux** serveurs, aucun au-dessus de ${HOT} %, les autres éteints.`, ok: () => live().length === 2 && !srv.some((x) => x.dead) && vms.every((v) => v.ok) && live().every((i) => cpu(i) <= HOT) },
    { id: 'panne', t: 'Garde assez de marge pour qu’après une panne **toutes** les VM redémarrent ailleurs.', ok: () => seen.saved },
    { id: 'trop', t: 'Montre le danger d’une consolidation trop forte : une panne après laquelle des VM **ne redémarrent pas**.', ok: () => seen.lost },
    { id: 'hot', t: `Un pic de charge : règle le **hotspot** en migrant, sans dépasser ${HOT} % nulle part.`, ok: () => seen.peak && live().every((i) => cpu(i) <= HOT) && vms.every((v) => v.ok) },
    { id: 'equi', t: 'Équilibre **trois** serveurs : au plus **10 points** d’écart.', ok: () => live().length === 3 && vms.every((v) => v.ok) && Math.max(...live().map(cpu)) - Math.min(...live().map(cpu)) <= 10 },
    { id: 'jumeaux', t: 'Une panne pendant laquelle le site **reste en ligne** : l’un de ses deux exemplaires n’est pas touché.', ok: () => seen.site },
  ]);
  const room = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' } }); const jr = h('div.at-console', { style: { maxHeight: '220px' } }); const sums = h('div');
  function move(v, i) { if (v.ok && v.on === i) return; if (srv[i].dead || !srv[i].on) { say(`Le serveur ${i + 1} est éteint.`, 'er'); draw(); return; } if (!fits(v, i)) { say(`${v.n} ne rentre pas sur le serveur ${i + 1} : ${ram(i) + v.ram > RAM ? 'mémoire' : 'processeur'} insuffisant.`, 'er'); draw(); return; } const back = !v.ok; v.on = i; v.ok = true; sel = null; say(back ? `${v.n} redémarre sur le serveur ${i + 1}.` : `${v.n} migre à chaud vers le serveur ${i + 1}, sans s’arrêter.`, 'in'); draw(); }
  function power(i) { const x = srv[i]; if (x.dead) { x.dead = false; x.on = true; say(`Le serveur ${i + 1} est réparé.`, 'in'); } else if (!x.on) { x.on = true; say(`Le serveur ${i + 1} s’allume.`); } else if (of(i).length) say(`Il reste ${of(i).length} VM sur le serveur ${i + 1} : migre-les d’abord.`, 'er'); else { x.on = false; say(`Le serveur ${i + 1} s’éteint : de l’électricité économisée.`, 'in'); } draw(); }
  function crash(i) {
    const gone = of(i); if (!gone.length) { say('Aucune VM sur ce serveur : la panne ne change rien.'); srv[i].dead = true; draw(); return; }
    srv[i].dead = true; falls += 1; const site = gone.filter((v) => v.app === 'site').length; if (site === 1 && vms.some((v) => v.app === 'site' && v.ok && v.on !== i)) seen.site = true; say(`Panne du serveur ${i + 1} : ${gone.map((v) => v.n).join(', ')} s’arrêtent.${site === 2 ? ' Les deux exemplaires du site étaient là : il est hors ligne.' : site === 1 ? ' L’autre exemplaire du site répond toujours.' : ''}`, 'er');
    gone.sort((a, b) => b.cpu - a.cpu); let lost = 0; for (const v of gone) v.ok = false;
    for (const v of gone) { const t = live().filter((k) => fits(v, k)).sort((a, b) => cpu(a) - cpu(b))[0]; if (t === undefined) { lost += 1; say(`${v.n} : plus de place nulle part, elle reste arrêtée.`, 'er'); } else { v.on = t; v.ok = true; } }
    if (lost) seen.lost = true; else { seen.saved = true; say(`Reprise automatique : ${gone.length} VM relancée(s) sur les autres serveurs.`, 'in'); } draw();
  }
  function draw() {
    fill(room, srv.map((x, i) => {
      const L = of(i); const c = cpu(i); const r = ram(i); const up = x.on && !x.dead; const bar = (v, max, t, hot) => h('div', { style: { margin: '6px 0' } }, h('div.at-soft', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '13px' } }, h('span', t), h('b', max === 100 ? `${v} %` : `${v} / ${max} Go`)), h('div', { style: { height: '7px', borderRadius: '4px', background: 'var(--fill-2)', overflow: 'hidden' } }, h('div', { style: { height: '100%', width: `${Math.min(100, (v / max) * 100)}%`, background: hot ? 'var(--ko)' : 'var(--c)' } })));
      const box = h('div.at-panel', { data: { srv: i }, style: { margin: 0, padding: '13px', opacity: up ? 1 : .5, minHeight: '250px', cursor: sel ? 'copy' : '', outline: x.dead ? '2px solid var(--ko)' : c > HOT ? '2px solid var(--yellow)' : '' }, onclick: (e) => { if (sel && !e.target.closest('button')) move(sel, i); }, ondragover: (e) => e.preventDefault(), ondrop: (e) => { e.preventDefault(); const v = vms[+e.dataTransfer.getData('text')]; if (v) move(v, i); } },
        h('div.at-h', { style: { marginBottom: '4px' } }, h('strong', `Serveur ${i + 1}`), h('button.at-link', { type: 'button', onclick: () => power(i) }, x.dead ? 'réparer' : x.on ? 'éteindre' : 'allumer')), bar(c, 100, x.dead ? 'En panne' : c > HOT ? 'Processeur, surchargé' : 'Processeur', c > HOT), bar(r, RAM, 'Mémoire', false),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '10px 0' } }, L.map(chip)), up ? h('button.at-link', { type: 'button', onclick: () => crash(i) }, 'le faire tomber') : null);
      return box;
    }), vms.some((v) => !v.ok) ? h('div.at-panel', { style: { margin: 0, padding: '13px' } }, h('strong', 'VM arrêtées'), h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '10px 0' } }, vms.filter((v) => !v.ok).map(chip)), h('p.at-soft', 'Trouve-leur une place.')) : null);
    const up = live(); const tot = vms.reduce((a, v) => a + v.cpu, 0); fill(sums, table(null, [['Charge totale', `${tot} %`], ['Serveurs allumés', String(up.length)], ['Minimum en théorie', `${Math.ceil(tot / HOT)} (${tot} / ${HOT}, arrondi au-dessus)`], ['Charge si un serveur tombe', up.length > 1 ? `${num(tot / (up.length - 1), 1)} % par serveur restant` : 'plus rien'], ['VM arrêtées', String(vms.filter((v) => !v.ok).length)]]));
    fill(jr, log.slice(0, 30).map(([t, k]) => h('div', { class: k }, t))); defis.check();
  }
  function chip(v) { const i = vms.indexOf(v); return h('button.at-chip', { type: 'button', draggable: 'true', 'aria-pressed': String(sel === v), title: `${v.cpu} % de processeur, ${v.ram} Go`, style: { fontSize: '13px', borderColor: v.cpu > v.base ? 'var(--ko)' : '' }, onclick: () => { sel = sel === v ? null : v; draw(); }, ondragstart: (e) => { e.dataTransfer.setData('text', String(i)); } }, `${v.n} `, h('span.at-soft', { style: { fontSize: '12px' } }, `${v.cpu} %, ${v.ram} Go`)); }
  const spike = () => { if (peak) peak.cpu = peak.base; const L = vms.filter((v) => v.ok && v !== peak && live().length); peak = L.sort((a, b) => (cpu(b.on) + b.base * 2) - (cpu(a.on) + a.base * 2))[0]; if (!peak) return; peak.cpu = Math.min(80, peak.base * 3); seen.peak = cpu(peak.on) > HOT; say(`Pic de charge sur ${peak.n} : elle demande ${peak.cpu} % au lieu de ${peak.base} %.${seen.peak ? ` Le serveur ${peak.on + 1} est un hotspot.` : ' Son serveur tient.'}`, 'er'); draw(); };
  const calm = () => { if (peak) { peak.cpu = peak.base; say(`${peak.n} redevient calme.`); peak = null; seen.peak = false; draw(); } };
  reset(); draw();
  return { el: page({ lab, tabs }, two([h('p.at-soft', 'Clique sur une VM, puis sur le serveur qui doit la recevoir. À la souris, tu peux aussi la glisser.'), room, panel('Journal', jr)], [panel('Le parc', sums, h('div.at-row', { style: { flexWrap: 'wrap' } }, button('Un pic de charge', spike, true), button('Fin du pic', calm), button('Recommencer', () => { reset(); draw(); }))), defis.el, h('p.at-soft', `Le seuil de ${HOT} % est notre choix, pour garder de la marge.`)])) };
};
