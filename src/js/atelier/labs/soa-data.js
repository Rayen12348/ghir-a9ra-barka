// The four entities used by the Spring and JPA laboratories: the course's own classes, with a few rows.
export const ENTITIES = {
  Compte: { name: 'Compte', id: 'numCompte', un: 'un compte', les: 'les comptes', genre: 'm', fields: { numCompte: 'String', titulaire: 'String', solde: 'double', description: 'String', dateCreation: 'Date', dateDernierMouvement: 'Date' }, noms: { numCompte: 'le numéro', titulaire: 'le titulaire', solde: 'le solde', description: 'la description', dateCreation: 'la date de création', dateDernierMouvement: 'le dernier mouvement' },
    rows: [['C1', 'Salah', 1500, 'Compte courant', '2024-03-10', '2026-01-04'], ['C2', 'Salah', 320.5, 'Livret épargne', '2025-02-01', '2025-12-20'], ['C3', 'Leila', 9800, 'Compte professionnel', '2023-11-05', '2024-06-30'], ['C4', 'Mounir', 40, 'Compte étudiant', '2025-09-15', '2025-10-02'], ['C5', 'Leila', 500, 'Compte courant', '2025-06-21', null], ['C6', 'Ines', 2750, null, '2022-01-17', '2026-01-10']] },
  Livre: { name: 'Livre', id: 'isbn', un: 'un livre', les: 'les livres', fields: { isbn: 'String', titre: 'String', auteur: 'String', prix: 'double', annee: 'int', disponible: 'boolean' }, noms: { isbn: 'l’ISBN', titre: 'le titre', auteur: 'l’auteur', prix: 'le prix', annee: 'l’année', disponible: 'disponible' },
    rows: [['978-1', 'XML par la pratique', 'Leila', 45.9, 2021, true], ['978-2', 'Spring en action', 'Walls', 62, 2023, true], ['978-3', 'REST simplement', 'Leila', 30, 2019, false], ['978-4', 'Java avancé', 'Bloch', 55.5, 2018, true], ['978-5', 'Les schémas XML', 'Walls', 28, 2021, false], ['978-6', 'Bases de données', 'Codd', 39, 2015, true]] },
  Vol: { name: 'Vol', id: 'numero', un: 'un vol', les: 'les vols', fields: { numero: 'String', compagnie: 'String', depart: 'String', arrivee: 'String', prix: 'double', porte: 'String', dateVol: 'Date' }, noms: { numero: 'le numéro', compagnie: 'la compagnie', depart: 'la ville de départ', arrivee: 'la ville d’arrivée', prix: 'le prix', porte: 'la porte', dateVol: 'la date' },
    rows: [['TU512', 'Tunisair', 'Tunis', 'Paris', 420, 'A3', '2026-02-01'], ['TU700', 'Tunisair', 'Tunis', 'Rome', 310, null, '2026-02-03'], ['AF123', 'Air France', 'Paris', 'Tunis', 455, 'B1', '2026-01-28'], ['BJ9', 'Nouvelair', 'Monastir', 'Paris', 260, 'C2', '2026-03-12'], ['BJ44', 'Nouvelair', 'Tunis', 'Paris', 275, null, '2026-01-30']] },
  Reservation: { name: 'Reservation', id: 'id', un: 'une réservation', les: 'les réservations', fields: { id: 'Integer', client: 'String', chambre: 'int', montant: 'double', payee: 'boolean', arrivee: 'Date' }, noms: { id: 'le numéro', client: 'le client', chambre: 'la chambre', montant: 'le montant', payee: 'payée', arrivee: 'la date d’arrivée' },
    rows: [[1, 'Salah', 12, 90, false, '2026-01-20'], [2, 'Leila', 7, 240, true, '2026-01-12'], [3, 'Ines', 12, 60, true, '2026-02-02'], [4, 'Salah', 3, 150, false, '2026-01-18'], [5, 'Mounir', 7, 80, false, '2026-03-01']] },
};
for (const E of Object.values(ENTITIES)) E.data = E.rows.map((r) => Object.fromEntries(Object.keys(E.fields).map((k, i) => [k, r[i]])));
export const javaClass = (E) => `@Entity\npublic class ${E.name} {\n    @Id\n${Object.entries(E.fields).map(([k, t]) => `    private ${t} ${k};`).join('\n')}\n    // constructeur vide, getters et setters\n}`;
const cap = (x) => x[0].toUpperCase() + x.slice(1);
// A request in words, and the method name that answers it.
export function phrase(E, r) {
  const F = Object.entries(E.fields).filter(([k]) => k !== E.id); const txt = F.filter(([, t]) => t === 'String').map(([k]) => k); const nb = F.filter(([, t]) => /double|int/.test(t)).map(([k]) => k); const da = F.filter(([, t]) => t === 'Date').map(([k]) => k); const bo = F.filter(([, t]) => t === 'boolean').map(([k]) => k);
  const n = (k) => E.noms[k]; const cond = [];
  const pools = [() => { const k = r.pick(txt); return r.pick([[k, '', `${n(k)} est une valeur donnée`], [k, 'Containing', `${n(k)} contient un mot`], [k, 'StartingWith', `${n(k)} commence par un texte`], [k, 'Not', `${n(k)} **n’est pas** la valeur donnée`]]); }, () => { const k = r.pick(nb); return r.pick([[k, 'GreaterThanEqual', `${n(k)} vaut **au moins** une valeur`], [k, 'LessThanEqual', `${n(k)} vaut **au plus** une valeur`], [k, 'GreaterThan', `${n(k)} dépasse **strictement** une valeur`], [k, 'Between', `${n(k)} se situe **entre** deux valeurs`]]); }];
  if (da.length) pools.push(() => { const k = r.pick(da); return r.pick([[k, 'Before', `${n(k)} est **avant** une date`], [k, 'After', `${n(k)} est **après** une date`], [k, 'Between', `${n(k)} est **entre** deux dates`]]); });
  if (bo.length) pools.push(() => { const k = bo[0]; const v = (r() < .5); return [k, v ? 'True' : 'False', E.name === 'Livre' ? (v ? 'le livre est disponible' : 'le livre n’est pas disponible') : v ? 'la réservation est payée' : 'la réservation n’est pas payée']; });
  const nul = E.name === 'Vol' ? 'porte' : E.name === 'Compte' ? 'description' : null; if (nul) pools.push(() => ((r() < .6) ? [nul, 'IsNull', `${n(nul)} n’est pas renseignée`] : [nul, 'IsNotNull', `${n(nul)} est renseignée`]));
  const count = r.pick([0, 1, 1, 1, 2, 2]); const P = r.shuffle(pools);
  for (const f of P) { if (cond.length >= count) break; const c = f(); if (!cond.some((x) => x[0] === c[0])) cond.push(c); }
  const or = cond.length === 2 && (r() < .3); const act = cond.length && (r() < .34) ? r.pick(['count', 'delete']) : 'find';
  const sortKey = act === 'find' && (!cond.length || (r() < .45)) ? r.pick([...nb, ...da, ...txt.slice(0, 1)]) : null; const desc = (r() < .5);
  const name = `${act}By${cond.map(([k, w]) => cap(k) + w).join(or ? 'Or' : 'And')}${sortKey ? `OrderBy${cap(sortKey)}${desc ? 'Desc' : 'Asc'}` : ''}`;
  const fem = E.name === 'Reservation'; const t = { find: cap(E.les), count: `**Combien** de ${E.les.slice(4)}`, delete: `**Supprimer** ${E.les}` }[act];
  const plural = (x) => x.replace(/^(?:la réservation|le livre) (est|n’est pas) (\S+)$/, (y, a, w) => `${a === 'est' ? 'qui sont' : 'qui ne sont pas'} ${w}s`); // « dont … » does not go with « qui »
  const who = cond.map((c, i) => { const w = plural(c[2]); return (i ? (or ? ' **ou** ' : ' **et** ') : ' ') + (w.startsWith('qui') ? w : `dont ${w}`); }).join('');
  return { name: cond.length ? name : name.replace('findBy', 'findAllBy'), text: `${cond.length ? t + who : `**${fem ? 'Toutes' : 'Tous'}** ${E.les}`}${sortKey ? `, ${fem ? 'triées' : 'triés'} sur ${n(sortKey)}, par ordre ${desc ? 'décroissant' : 'croissant'}` : ''}.` };
}
// Same query, whatever the wording: findByXIs = findByX, Before = LessThan…
export const canon = (q) => JSON.stringify([q.action, q.conds.map((g) => g.map((c) => `${c.f}|${c.sql.replace('is not null', 'nn').replace('is null', 'n')}|${c.ic}`).sort()).sort(), q.order, q.limit]);
