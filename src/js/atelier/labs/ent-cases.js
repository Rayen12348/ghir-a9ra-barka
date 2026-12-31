// One year in the life of a young company: a decision a month, then the accounts.
import { page, panel, two, button, challenges, table, plot, h, s, fill, inline } from './kit.js';
import { CARDS, MONTHS, fresh, month } from './ent-game.js';
import { num } from '../core.js';

export default async ({ m, lab, tabs }) => {
  let z = fresh(); let picks = new Set(); let said = null; const story = [];
  const defis = challenges(m, lab, [
    { id: 'an', t: 'Termine l’année **sans faire faillite**.', ok: () => z.won.year }, { id: 'gain', t: 'Un mois **bénéficiaire**.', ok: () => z.won.profit }, { id: 'pret', t: 'Obtiens le **prêt** de la banque. Que faut-il avoir fait avant ?', ok: () => z.won.loan },
    { id: 'marque', t: 'Gagne contre le **concurrent** qui prend ton nom.', ok: () => z.won.mark }, { id: 'filet', t: 'Échoue, mais avec un **filet** : retrouve ton emploi.', ok: () => z.won.net }, { id: 'cinq', t: 'Atteins **500 clients**.', ok: () => z.won.many },
  ]);
  const card = h('div'); const chart = h('div'); const acc = h('div'); const log = h('div');
  function choose(list) { const c = CARDS[z.m]; const now = z.m; const txt = list.length ? list.map((o) => o[1](z)) : ['Tu ne protèges rien pour l’instant.']; const r = month(z); said = { c, list: list.map((o) => o[0]), txt, r }; story.unshift([MONTHS[now], c.t, list.map((o) => o[0]).join(' ; ') || 'Rien', txt.join(' ')]); picks = new Set(); draw(); }
  function draw() {
    const c = CARDS[z.m]; const pack = (o, i) => h('button.at-opt', { type: 'button', 'aria-pressed': CARDS[z.m]?.multi ? String(picks.has(i)) : null, onclick: () => { if (c.multi) { if (picks.has(i)) picks.delete(i); else picks.add(i); draw(); } else choose([o]); } }, h('span', o[0]));
    if (said) {
      const r = said.r; const end = z.over; const good = r.net >= 0;
      fill(card, h('p.at-soft', `${MONTHS[r.m]}, fin du mois`), h('h2', said.list.join(' ; ') || 'Aucune protection'), said.txt.map((t) => h('p', { html: inline(t) })), h('p', { html: r.m < 2 ? `L’application n’est pas encore en vente. Tu dépenses <b>${num(-r.net)} DT</b>. Caisse : <b>${num(r.cash)} DT</b>.` : `<b>${num(r.n)}</b> clients paient ${num(z.price)} DT : ${num(r.inn)} DT de revenus. Le mois est <b style="color:var(--${good ? 'ok' : 'ko'})">${good ? 'bénéficiaire' : 'en perte'}</b> de ${num(Math.abs(r.net))} DT. Caisse : <b>${num(r.cash)} DT</b>.` }),
        end ? [h('h2', z.failed ? 'La caisse est vide' : 'Un an, et l’entreprise est debout'), h('p', { html: inline(z.failed ? `**Échec entrepreneurial**, au bout de ${z.m} mois. ${z.net ? 'Grâce au **congé pour création**, tu retrouves ton poste chez ton employeur : c’est l’intérêt de l’essaimage.' : 'Sans essaimage, aucun retour prévu vers ton ancien emploi.'} Relis le journal : quelle dépense fixe est arrivée trop tôt ?` : `Tu termines avec **${num(z.cash)} DT** et **${num(z.hist.at(-1).n)} clients**.${z.loan ? ' Il reste le prêt à rembourser.' : ''} Recommence en changeant **une seule** décision : c’est ainsi que l’on voit ce qu’elle vaut.`) }), h('div.at-row', button('Recommencer', () => { z = fresh(); said = null; story.length = 0; draw(); }, true))] : h('div.at-row', button(MONTHS[z.m] ? `Passer à ${MONTHS[z.m].toLowerCase()}` : 'Suite', () => { said = null; draw(); }, true)));
    } else fill(card, h('p.at-soft', `${MONTHS[z.m]}, mois ${z.m + 1} sur 12`), h('h2', c.t), h('p', { html: inline(c.d) }), h('div.at-opts', c.o.map(pack)), c.multi ? h('div.at-row', button('Valider', () => choose(c.o.filter((_, i) => picks.has(i))), true)) : null);
    const H = z.hist; const lo = Math.min(-1000, ...H.map((r) => r.cash)); const hi = Math.max(12000, ...H.map((r) => r.cash)); const Q = plot({ w: 640, h: 250, x: [0, 12], y: [lo, hi], pad: 52, ticks: 6, labels: ['mois', 'Caisse, en DT'] });
    const pts = [[0, H.length ? H[0].cash - H[0].net : z.cash], ...H.map((r, i) => [i + 1, r.cash])]; fill(Q.front, s('polyline', { points: pts.map(([x, y]) => `${Q.X(x)},${Q.Y(y)}`).join(' '), fill: 'none', stroke: 'var(--c)', 'stroke-width': 3, 'stroke-linejoin': 'round' }), pts.map(([x, y]) => s('circle', { cx: Q.X(x), cy: Q.Y(y), r: 4, fill: y < 0 ? 'var(--ko)' : 'var(--c)' }))); fill(chart, Q.svg);
    const r = H.at(-1); fill(acc, r ? table([MONTHS[r.m], 'DT'], [['Revenus', `+\u00a0${num(r.inn)}`], ['Coûts fixes : hébergement, local, salaires', `−\u00a0${num(r.out.fixe)}`], ['Coûts variables', `−\u00a0${num(r.out.variable)}`], ...(r.out.redevance ? [['Redevance au franchiseur', `−\u00a0${num(r.out.redevance)}`]] : []), ...(r.out.pret ? [['Remboursement du prêt', `−\u00a0${num(r.out.pret)}`]] : []), ['De quoi vivre', `−\u00a0${num(r.out.vivre)}`], ['**Résultat**', `**${r.net < 0 ? '−' : '+'} ${num(Math.abs(r.net))}**`]]) : h('p.at-soft', 'Les comptes arrivent à la fin du premier mois.'));
    fill(log, story.length ? story.map(([a, t, p, w]) => h('details', { style: { padding: '9px 0', borderTop: '1px solid var(--line)' } }, h('summary', h('b', `${a}. `), p), h('p.at-soft', { html: inline(`${t} ${w}`) }))) : h('p.at-soft', 'Tes décisions s’écriront ici.')); defis.check();
  }
  draw();
  return { el: page({ lab, tabs }, two([h('div.at-panel', card), panel('Journal', log)], [panel('La caisse', chart), panel('Les comptes', acc), defis.el]), h('p.at-soft', 'Les notions (formes, protection, BMC, Business Plan) sont celles du cours. Les montants, les clients et la réaction de la banque sont inventés pour le jeu.')) };
};
