// Programs, bugs and "what does it print?" of the DAR atelier. The recordings are real runs (enregistre.json).
import { readFileSync } from 'node:fs';
import sockets from './dar/katas/sockets.mjs';
import rmi from './dar/katas/rmi.mjs';
import corba from './dar/katas/corba.mjs';
import annuaires from './dar/katas/annuaires.mjs';
import bugs from './dar/bugs/bugs.mjs';
import S from './dar/sorties/sorties.mjs';
import { sec } from './sections.mjs';
const REC = JSON.parse(readFileSync(new URL('enregistre.json', import.meta.url), 'utf8'));
const ORDRE = ['sockets', 'rmi', 'corba', 'jndi', 'jms'];
const range = (l) => [...l].sort((a, b) => ORDRE.indexOf(a.chap) - ORDRE.indexOf(b.chap));
const katas = range([...sockets, ...rmi, ...corba, ...annuaires]).map(({ caches, tests, source, examen, ...k }) => ({
  ...k, section: sec(k.section), moteur: 'java', lang: 'java', verifs: tests.map((t) => t.nom),
  enonce: `${k.enonce}\n\n*${source}${examen ? ', du même type que l’examen' : ''}.*`,
}));
const pannes = range(bugs).map((b) => {
  const f = REC.bugs[b.id].avant.fiches;
  return {
    id: b.id, chap: b.chap, titre: b.titre, section: sec(b.section), bug: true, moteur: 'java', lang: 'java', verifs: b.tests.map((t) => t.nom),
    enonce: `${b.symptome}\n\nTrouve la faute et corrige-la.`, resume: b.symptome, lecon: b.lecon,
    indices: [...(f[0]?.fichier ? [`Regarde dans \`${f[0].fichier}\`${f[0].ligne ? `, vers la ligne ${f[0].ligne}` : ''}.`] : []), ...(f[0]?.pourquoi ? [f[0].pourquoi] : []), ...(f[0]?.piste ? [f[0].piste] : [])],
    fichiers: b.fichiers.map((x) => ({ nom: x.nom, src: x.src, corrige: b.corrige[x.nom] })),
  };
});
export default [...katas, ...pannes];
export const sorties = range(S).map((q) => ({ ...q, section: sec(q.section) }));
