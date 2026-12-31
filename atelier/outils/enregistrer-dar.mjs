// Runs every program of the DAR atelier for real, once, and keeps what happened: the consoles and the
// network exchanges. The published site can't run Java, so it shows these recordings.
//   node atelier/outils/enregistrer-dar.mjs [port]      (needs ~/Projects/dar_atelier running)
import fs from 'node:fs';
import path from 'node:path';
import katas1 from '../applications-reparties/dar/katas/sockets.mjs';
import katas2 from '../applications-reparties/dar/katas/rmi.mjs';
import katas3 from '../applications-reparties/dar/katas/corba.mjs';
import katas4 from '../applications-reparties/dar/katas/annuaires.mjs';
import bugs from '../applications-reparties/dar/bugs/bugs.mjs';
import sorties from '../applications-reparties/dar/sorties/sorties.mjs';
import { solution } from '../applications-reparties/dar/format.mjs';

const PORT = process.argv[2] || 4600;
const post = async (chemin, o) => {
  const r = await fetch(`http://localhost:${PORT}${chemin}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-dar': '1' }, body: JSON.stringify(o) });
  const l = (await r.text()).trim().split('\n').map((x) => JSON.parse(x));
  return l.find((x) => x.e === 'bilan') ?? l.at(-1);
};
const film = (f) => (f?.messages?.length ? { acteurs: f.acteurs, coupe: f.coupe || undefined, messages: f.messages.map(({ hexa, ...m }) => ({ ...m, ...(hexa && !m.leger ? { hexa: hexa.split('\n').slice(0, 6).join('\n') } : {}) })) } : undefined);
const consoles = (s) => Object.fromEntries(Object.entries(s || {}).filter(([p]) => !['annuaire', 'courtier'].includes(p)).map(([p, t]) => [p, t.slice(0, 1500)]));
const out = { katas: {}, bugs: {}, sorties: {} };
const rate = [];
const travaux = [
  ...[...katas1, ...katas2, ...katas3, ...katas4].map((k) => async () => {
    const r = await post('/api/evaluer', { type: 'kata', id: k.id, fichiers: k.fichiers.map((f) => ({ nom: f.nom, code: solution(f.src) })) });
    if (!r.reussi) rate.push(`${k.id} : la solution ne passe pas`);
    const t = r.tests.at(-1); // both programs of the student together
    out.katas[k.id] = { tests: r.tests.map((x) => x.nom), sorties: consoles(t.sorties), film: film(t.film) };
  }),
  ...bugs.map((b) => async () => {
    const [a, z] = await Promise.all([b.fichiers.map((f) => ({ nom: f.nom, code: f.src })), b.fichiers.map((f) => ({ nom: f.nom, code: b.corrige[f.nom] ?? f.src }))].map((fichiers) => post('/api/evaluer', { type: 'bug', id: b.id, fichiers })));
    if (a.reussi) rate.push(`${b.id} : le programme en panne passe`);
    if (!z.reussi) rate.push(`${b.id} : la correction ne passe pas`);
    out.bugs[b.id] = { avant: { compile: a.compile, fiches: a.fiches.slice(0, 2).map(({ titre, pourquoi, piste, fichier, ligne, moment }) => ({ titre, pourquoi, piste, fichier, ligne, moment })), sorties: consoles(a.tests.at(-1)?.sorties), film: film(a.tests.at(-1)?.film) }, apres: { sorties: consoles(z.tests.at(-1)?.sorties), film: film(z.tests.at(-1)?.film) } };
  }),
  ...sorties.map((q) => async () => {
    const r = await post('/api/sortie', { id: q.id });
    if (!r.ok) rate.push(`${q.id} : ne tourne pas`);
    out.sorties[q.id] = { sortie: r.sortie, sorties: consoles(r.sorties), film: film(r.film), raison: r.raison };
  }),
];
let fait = 0;
await Promise.all(Array.from({ length: 4 }, async () => { while (travaux.length) { await travaux.shift()(); fait += 1; if (fait % 12 === 0) console.log(`${fait} faits`); } }));
const trier = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
const f = path.join(import.meta.dirname, '../applications-reparties/enregistre.json');
fs.writeFileSync(f, JSON.stringify({ katas: trier(out.katas), bugs: trier(out.bugs), sorties: trier(out.sorties) }));
console.log(`${fait} programmes, ${(fs.statSync(f).size / 1024).toFixed(0)} Ko`);
for (const r of rate) console.log('!', r);
