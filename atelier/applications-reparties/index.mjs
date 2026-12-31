import { readFileSync } from 'node:fs';
import { examens as E } from './dar/examens.mjs';
const N = (x) => `applications-reparties/resumes/${x}`;
const F = N('video-applications-reparties-tout-le-cours-explique');
const { examens: Q } = JSON.parse(readFileSync(new URL('dar/qcm.json', import.meta.url), 'utf8'));
const NOM = { schema: 'un schéma', texte: 'une question de cours', tableau: 'une comparaison' };
export default {
  court: 'DAR',
  sousNumeros: true,
  chapitres: [
    { k: 'i', id: 'intro', nom: 'Systèmes répartis', cours: ['10'], resume: N('resume-seance-1-introduction'), video: F },
    { k: 's', id: 'sockets', nom: 'Les sockets', cours: ['20'], resume: N('resume-seance-2-sockets-1'), video: F },
    { k: 'a', id: 'archi', nom: 'Architectures et middleware', cours: ['30#0'], resume: N('resume-seance-5-architectures-client-serveur'), video: F },
    { k: 'r', id: 'rmi', nom: 'Java RMI', cours: ['30#1'], resume: N('resume-seance-7-java-rmi'), video: F },
    { k: 'c', id: 'corba', nom: 'CORBA', cours: ['40'], resume: N('resume-seance-8-corba-1'), video: F },
    { k: 'j', id: 'jndi', nom: 'JNDI', cours: ['50'], resume: N('fiche-simple-dar-tout-le-cours'), video: F },
    { k: 'm', id: 'jms', nom: 'JMS (complément)', cours: ['55'], resume: N('fiche-simple-dar-tout-le-cours'), video: F },
  ],
  annexes: [{ id: 'synthese', nom: 'La synthèse', cours: '60' }],
  examens: E.map((e) => ({
    id: e.id, titre: e.titre, sous: e.sous, reel: e.officiel ? 1 : 0, duree: 90, java: 1,
    consigne: e.officiel ? 'Le vrai sujet du 10 janvier 2025, LCS3 GLSI. 1 h 30, documents non autorisés. Fais-le en dernier, dans les conditions réelles. La correction et le détail du barème sont les nôtres.' : `${e.techno}. Même format que janvier 2025 : 11 points de code, 9 points de cours. Sujet écrit pour l’atelier.`,
    intro: `${e.enonce}\n\n**Annexe**\n\n\`\`\`text\n${e.annexe}\n\`\`\``,
    plus: `### Lire le sujet\n\n${e.lecture}`,
    parties: [
      ...e.etapes.map((s) => ({ titre: s.titreLibre ? `Partie 1, étape ${s.titreLibre.n}` : `Partie 1, ${s.titre[0].toLowerCase()}${s.titre.slice(1)}`, pts: Math.round((s.points + (s.titreLibre?.p || 0)) * 100) / 100, etape: s })),
      ...e.partie2.map((q, i) => ({ titre: `Partie 2, question ${i + 1} : ${NOM[q.type]}`, pts: q.points, ask: { type: q.type, id: q.id } }))],
  })),
  blancs: Q.map((e) => ({ id: e.id, titre: e.titre, sous: e.theme, desc: e.desc, duree: 30, ids: e.ids })),
  labos: [{ id: 'java', nom: 'Le réseau en direct', desc: 'Regarde chaque message passer entre client, serveur et annuaire. Sur ton PC, écris tes propres programmes Java et lance-les un par un.' }],
  codeNom: 'Programmes Java', codeCourt: 'Java', bugsNom: 'Chasse aux bugs',
  langage: 'Sockets, RMI, CORBA, JNDI et JMS, du premier `accept()` au sujet d’examen. Trois passages sur chaque programme : à trous, à compléter, puis de zéro.',
  examen: 'Le vrai sujet de **janvier 2025** est ici : **11 points de code** (une application CORBA à écrire étape par étape, une instruction et un commentaire par ligne) et **9 points de cours** (un schéma, deux définitions, un tableau). Cette année, un **QCM** a été annoncé : les cinq QCM blancs s’y préparent.\n\nLe support de la **séance 6** et celui sur **JMS** n’ont pas été reçus. JMS valait 3,75 points en 2025 : il est là en **complément**, écrit d’après la documentation de Java.',
  formules: '| À savoir par cœur | |\n|---|---|\n| RMI | port **1099**, `rmi://`, `RegistryContextFactory` |\n| CORBA | port **900**, `iiop://`, `CNCtxFactory`, `idlj -fall` |\n| Interface distante | `extends Remote`, `throws RemoteException` |\n| Servant CORBA | `extends …POA` |\n| Serveur CORBA | init, RootPOA, activate, servant, contexte, rebind, run |\n| Un octet | de 0 à 255 : la valeur modulo 256 |',
};
