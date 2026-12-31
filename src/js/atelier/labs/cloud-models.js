// Who controls what, which service is which model, and what the month costs.
import { page, panel, two, button, knob, tick, choice, challenges, table, plot, h, s, fill, inline } from './kit.js';
import { num, shuffle } from '../core.js';

const ROWS = ['données', 'applications', 'machine virtuelle', 'serveur', 'stockage', 'réseau'];
const TRUE = { iaas: 'eepfff', paas: 'eppfff', saas: 'pfffff' }; const WHO = { e: ['Entreprise', 'var(--blue)'], p: ['Partagé', 'var(--yellow)'], f: ['Fournisseur', 'var(--green)'] };
const NAME = { iaas: 'IaaS', paas: 'PaaS', saas: 'SaaS' };
const CARDS = [
  ['Gmail', 'saas', 'une messagerie dans le navigateur'], ['Amazon EC2', 'iaas', 'des machines virtuelles'], ['Google App Engine', 'paas', 'on y déploie son code'], ['Heroku', 'paas', 'on y déploie son code'], ['Office 365', 'saas', 'une application prête'], ['Google Compute Engine', 'iaas', 'des machines virtuelles'], ['Salesforce', 'saas', 'un CRM prêt à l’emploi'], ['Azure Virtual Machines', 'iaas', 'des machines virtuelles'], ['AWS Elastic Beanstalk', 'paas', 'on dépose l’application, il gère le reste'], ['Dropbox', 'saas', 'du stockage de fichiers, tout prêt'], ['Azure App Service', 'paas', 'une plateforme pour applications web'], ['Slack', 'saas', 'une messagerie d’équipe'], ['Zoom', 'saas', 'des réunions dans le navigateur'],
  ['« J’installe moi-même mon OS »', 'iaas', 'le client reçoit une VM nue'], ['« Je dépose mon code, je ne vois pas l’OS »', 'paas', 'la plateforme est prête'], ['« J’ouvre mon navigateur et j’utilise »', 'saas', 'le verbe est consume'], ['« J’applique les correctifs de sécurité de l’OS »', 'iaas', 'l’OS est au client'], ['« Je veux le plus de contrôle possible »', 'iaas', 'plus on descend, plus on contrôle'], ['Le verbe « build »', 'paas', 'host, build, consume'], ['Le verbe « host »', 'iaas', 'host, build, consume'], ['Le verbe « consume »', 'saas', 'host, build, consume'],
];
export default async ({ m, lab, tabs }) => {
  const zone = h('div'); const seen = {}; let stop = null;
  const defis = challenges(m, lab, [
    { id: 'table', t: 'Remplis **de mémoire** le tableau de la page 25 pour les trois modèles.', ok: () => seen.iaas && seen.paas && seen.saas },
    { id: 'classe', t: 'Classe **12 cartes** de suite sans te tromper.', ok: () => seen.run >= 12 },
    { id: 'elastique', t: 'Facture : passe à l’**élasticité** et divise le coût des serveurs web par **deux** au moins.', ok: () => seen.half },
    { id: 'budget', t: 'Fais tenir le mois sous **320 €**, sans qu’un seul client attende.', ok: () => seen.cheap },
    { id: 'panne', t: 'Montre l’excès inverse : une facture basse, mais des **clients refusés**.', ok: () => seen.refused },
  ]);
  function control() {
    let k = 'iaas'; const mine = { iaas: {}, paas: {}, saas: {} }; const out = h('div');
    const pick = choice(Object.entries(NAME), k, (v) => { k = v; draw(); });
    function draw(checked) {
      const A = mine[k]; const full = ROWS.every((_, i) => A[i]); const good = ROWS.filter((_, i) => A[i] === TRUE[k][i]).length;
      fill(out, h('div', { style: { display: 'grid', gap: '7px', margin: '14px 0' } }, ROWS.map((r, i) => h('div', { style: { display: 'grid', gridTemplateColumns: 'minmax(110px, 170px) 1fr', gap: '12px', alignItems: 'center' } }, h('b', r), h('div.at-row', { style: { gap: '6px', flexWrap: 'wrap' } }, Object.entries(WHO).map(([w, [t, c]]) => h('button.at-chip', { type: 'button', 'aria-pressed': String(A[i] === w), style: A[i] === w ? { background: `color-mix(in srgb, ${c} 24%, transparent)`, borderColor: c } : {}, onclick: () => { A[i] = w; draw(); } }, t)), checked ? h('span', { style: { color: A[i] === TRUE[k][i] ? 'var(--ok)' : 'var(--ko)', fontWeight: 620 } }, A[i] === TRUE[k][i] ? 'oui' : WHO[TRUE[k][i]][0].toLowerCase()) : null)))),
        h('div.at-row', h('button.at-btn.small.pri', { type: 'button', disabled: !full, onclick: () => { if (good === 6) seen[k] = true; draw(true); defis.check(); } }, 'Vérifier'), button('Effacer', () => { mine[k] = {}; draw(); }), checked ? h('span', { role: 'status' }, good === 6 ? 'Les six lignes sont justes.' : `${good} sur 6.`) : h('span.at-soft', full ? '' : 'Choisis pour chaque ligne.')),
        checked ? h('p.at-soft', { html: inline({ iaas: 'Le piège : l’**OS** de la VM. C’est le client qui l’installe, le met à jour et le sécurise, d’où « partagé » pour la machine virtuelle.', paas: 'Le client n’apporte que ses données et son code : l’application est partagée, la plateforme est prête.', saas: 'Il ne reste au client que ses données, et encore, partagées : c’est lui qui gère ses mots de passe et ses accès.' }[k]) }) : null);
    }
    fill(zone, panel('Qui contrôle quoi ?', h('p.at-soft', 'Du plus proche du client (en haut) au matériel (en bas).'), pick.el, out)); draw();
  }
  function sort() {
    let L = shuffle(CARDS); let i = 0; let run = 0; let last = null; const out = h('div'); const key = (e) => { const k = { 1: 'iaas', 2: 'paas', 3: 'saas' }[e.key]; if (k && !e.target.closest('input,textarea,select')) go(k); }; addEventListener('keydown', key); stop = () => removeEventListener('keydown', key);
    const go = (k) => { const c = L[i]; const ok = c[1] === k; run = ok ? run + 1 : 0; last = [ok, c]; i += 1; if (i >= L.length) { L = shuffle(CARDS); i = 0; } seen.run = Math.max(seen.run || 0, run); draw(); defis.check(); };
    function draw() { fill(out, h('div.at-panel', { style: { margin: '6px 0 14px', padding: '34px 20px', textAlign: 'center', fontSize: '21px', fontWeight: 650 } }, L[i][0]), h('div.at-row', { style: { justifyContent: 'center' } }, Object.entries(NAME).map(([k, t]) => h('button.at-btn', { type: 'button', onclick: () => go(k), style: { minWidth: '96px' } }, t))), h('p', { role: 'status', style: { minHeight: '3em', marginTop: '14px' } }, last ? h('span', { html: last[0] ? `<b style="color:var(--ok)">Oui.</b> ${last[1][0]} : ${NAME[last[1][1]]}, ${last[1][2]}.` : `<b style="color:var(--ko)">Non.</b> ${last[1][0]}, c’est du <b>${NAME[last[1][1]]}</b> : ${last[1][2]}.` }) : 'IaaS, PaaS ou SaaS ? Touches 1, 2, 3.'), h('p.at-soft', `${run} de suite.`)); }
    fill(zone, panel('Le tri', out)); draw();
  }
  function bill() {
    // Visitors hour by hour: a normal day, and a day of sales. One web VM serves 100 visitors.
    const DAY = [20, 15, 10, 10, 15, 30, 60, 110, 160, 200, 220, 250, 280, 260, 230, 220, 240, 290, 350, 380, 340, 240, 130, 60]; const PRICE = .1; const RES = .07;
    const o = { fixe: 9, elast: false, marge: 0, base: 'demande', test: 24, disque: true, soldes: 3 }; const out = h('div'); const sum = h('div');
    const K = (n, k, p) => knob(n, { value: o[k], ...p }, (v) => { o[k] = v; draw(); });
    const fixe = K('VM web allumées en permanence', 'fixe', { min: 1, max: 12 }); const marge = K('Élasticité : VM d’avance', 'marge', { min: -1, max: 3, show: (v) => (v < 0 ? 'une de moins' : String(v)) });
    const el = tick('Élasticité : le nombre de VM suit les visiteurs', false, (v) => { o.elast = v; draw(); }); const base = choice([['demande', 'À la demande'], ['reserve', 'Réservée un an']], 'demande', (v) => { o.base = v; draw(); }); const test = K('VM de test allumées', 'test', { min: 0, max: 24, show: (v) => `${v} h par jour` }); const disk = tick('Garder les vieux disques inutilisés (40 €)', true, (v) => { o.disque = v; draw(); });
    function draw() {
      const need = (v) => Math.ceil(v / 100); const run = (v) => (o.elast ? Math.max(1, need(v) + o.marge) : o.fixe); let hours = 0; let refused = 0; const normal = 30 - o.soldes;
      for (const [f, d] of [[1, normal], [2.2, o.soldes]]) for (const v of DAY) { const x = v * f; hours += run(x) * d; refused += Math.max(0, x - run(x) * 100) * d; }
      const web = hours * PRICE; const db = 730 * 2 * (o.base === 'reserve' ? RES : PRICE); const tst = 2 * o.test * 22 * PRICE; const dsk = o.disque ? 40 : 0; const total = web + db + tst + dsk; const before = 9 * 720 * PRICE;
      const P = plot({ w: 640, h: 270, x: [0, 24], y: [0, 9], labels: ['heure', 'VM web, un jour de soldes'] }); const step = (f) => { let d = ''; DAY.forEach((v, i) => { const y = P.Y(Math.min(9, f(v * 2.2))); d += `${i ? 'L' : 'M'}${P.X(i)} ${y}L${P.X(i + 1)} ${y}`; }); return d; };
      fill(P.front, DAY.map((v, i) => s('rect', { x: P.X(i) + 1, width: P.X(1) - P.X(0) - 2, y: P.Y((v * 2.2) / 100), height: P.Y(0) - P.Y((v * 2.2) / 100), fill: 'var(--c)', opacity: .35 })), s('path', { d: step(run), fill: 'none', stroke: 'var(--peach)', 'stroke-width': 3 }));
      fill(out, P.svg, h('p.at-soft', 'En bleu, ce que les visiteurs demandent. En orange, les VM allumées : au-dessus on paie pour rien, en dessous on refuse du monde.'));
      fill(sum, table(['Le mois', 'Coût'], [['Serveurs web', `${num(web, 0)} €`], [`Base et sauvegarde, 2 VM, ${o.base === 'reserve' ? 'réservées' : 'à la demande'}`, `${num(db, 0)} €`], ['2 VM de test, 22 jours', `${num(tst, 0)} €`], ['Vieux disques', `${dsk} €`], ['**Total**', `**${num(total, 0)} €**`]]), h('p', { html: refused > 0 ? `<b style="color:var(--ko)">${num(refused, 0)} visites refusées</b> dans le mois.` : '<b style="color:var(--ok)">Aucun client n’attend.</b>' }));
      seen.half = o.elast && web * 2 <= before && !refused; seen.cheap = total < 320 && !refused; seen.refused = refused > 0 && total < 320; defis.check();
    }
    fill(zone, two(panel('Une journée de la boutique', out), [panel('La facture', sum), panel('Tes leviers', el.el, fixe.el, marge.el, h('p', { style: { margin: '14px 0 6px' } }, 'La base de données et la sauvegarde'), base.el, test.el, disk.el, h('p.at-soft', 'Prix inventés : 0,10 € l’heure à la demande, 0,07 € réservée. Une VM web sert 100 visiteurs ; 3 jours de soldes par mois.'))])); draw();
  }
  const pages = { control, sort, bill }; const what = choice([['control', 'Le contrôle'], ['sort', 'Le tri'], ['bill', 'La facture']], 'control', (k) => { stop?.(); stop = null; pages[k](); }); control();
  return { el: page({ lab, tabs }, h('div', { style: { marginBottom: '14px' } }, what.el), zone, defis.el), destroy: () => stop?.() };
};
