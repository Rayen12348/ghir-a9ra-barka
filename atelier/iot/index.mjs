const N = (x) => `iot/resumes/${x}`;
const F = N('video-iot-tout-le-cours-explique');
const R = N('resume-iot');
export default {
  court: 'IOT',
  chapitres: [
    { k: 'f', id: 'fondamentaux', nom: 'Fondamentaux', cours: ['10'], resume: R, video: F },
    { k: 'r', id: 'reseaux', nom: 'Réseaux IoT', cours: ['20'], resume: R, video: F },
    { k: 'm', id: 'mqtt', nom: 'MQTT', cours: ['30'], resume: R, video: F },
    { k: 's', id: 'securite', nom: 'Sécurité MQTT', cours: ['32'], resume: R, video: F },
    { k: 'e', id: 'edge', nom: 'Cloud et edge', cours: ['40'], resume: R, video: F },
    { k: 'v', id: 'virtuel', nom: 'Dispositif virtuel', cours: ['50'], resume: R, video: F },
    { k: 'a', id: 'aws', nom: 'AWS pour l’IoT', cours: ['60'], resume: R, video: F },
  ],
  annexes: [{ id: 'methode', nom: 'Méthode pour l’examen', cours: '65' }, { id: 'synthese', nom: 'La synthèse', cours: '90' }],
  qcmGuide: ['ffffffffffrrrrrrrrrr', 'mmmmmmmmmmmmssseeeee', 'vvvvvvvvaaaaaaaaaaaa'],
  qcmSujets: { b1: { lettres: 'ffffrrmmmm', src: 'Examen blanc 1' }, b2: { lettres: 'ssseeeevvv', src: 'Examen blanc 2' }, b3: { lettres: 'aaaaaaaaaa', src: 'Examen blanc 3' } },
  examens: [
    { id: 'blanc-1', sujet: '72', corrige: '82', duree: 90 },
    { id: 'blanc-2', sujet: '74', corrige: '84', duree: 90 },
    { id: 'blanc-3', sujet: '76', corrige: '86', duree: 120 },
  ],
  labos: [
    { id: 'mqtt', nom: 'Le broker', desc: 'Un vrai broker MQTT dans la page : abonne des clients, publie, coupe le réseau, compare QoS 0, 1 et 2, active retain et les ACL.' },
    { id: 'capteur', nom: 'MCH-007', desc: 'La machine du cours tourne : règle les seuils, l’agrégation à l’edge et les pannes, puis compte les messages envoyés au cloud.' },
    { id: 'reseaux', nom: 'Loin, rapide ou économe', desc: 'Place des objets sur une carte, choisis leur réseau, et vois la portée, le débit et la durée de la batterie.' },
  ],
  codeNom: 'Programmes et règles',
  codeCourt: 'Programmes',
  langage: 'Le Python du cours, des listes de droits (ACL) et des règles IoT Core. Tout s’exécute ici, avec un broker MQTT simulé dans la page.',
  examen: 'Aucun sujet d’une année passée n’a été fourni. Les trois examens blancs suivent les **modules 1 à 6**, AWS compris : un **QCM**, des **questions de cours**, un **choix à justifier**, des **topics et QoS**, un **programme à lire** et une **architecture à dessiner**.',
  formules: '| Question | Calcul |\n|---|---|\n| Liaisons en direct | $C \\times A$ |\n| Avec un broker | $C + A$ |\n| Messages par jour | $86\\,400 / \\text{intervalle}$ |\n| Messages par seconde | objets / intervalle |\n| Volume par jour | messages × taille |\n| Shards Kinesis | messages par seconde / 1 000, **arrondi au-dessus** |\n| Niveaux d’un convertisseur | $2^{\\text{bits}}$ |',
};
