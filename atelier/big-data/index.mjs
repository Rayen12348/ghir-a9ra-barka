const N = (x) => `big-data/resumes/${x}`;
const F = N('video-big-data-tout-le-cours-explique');
export default {
  court: 'BIG',
  chapitres: [
    { k: 'i', id: 'intro', nom: 'Introduction et dimensionnement', cours: ['10'], resume: N('resume-chapitre-1-introduction-au-big-data'), video: F },
    { k: 'h', id: 'hdfs', nom: 'Hadoop et HDFS', cours: ['20'], resume: N('resume-chapitre-2-hadoop-et-hdfs'), video: F },
    { k: 'm', id: 'mapreduce', nom: 'MapReduce et YARN', cours: ['30'], resume: N('resume-chapitre-2-mapreduce-et-yarn'), video: F },
    { k: 'n', id: 'nosql', nom: 'NoSQL et CAP', cours: ['40'], resume: N('resume-chapitre-4-nosql-et-mongodb'), video: F },
    { k: 'g', id: 'mongodb', nom: 'MongoDB', cours: ['45'], resume: N('resume-chapitre-4-nosql-et-mongodb'), video: F },
  ],
  annexes: [{ id: 'methode', nom: 'Méthode pour l’examen', cours: '50' }, { id: 'synthese', nom: 'La synthèse', cours: '90' }],
  qcmGuide: ['iiiiiiiiiiiihhhhhhhh', 'mmmmmmmmmmmmmmmmmmmm', 'nnnnnnnnnnnngggggggg'],
  qcmSujets: { j25: { lettres: 'hmghghmgmgmgmhgmmggh', src: 'Examen de janvier 2025' }, b4: { lettres: 'hhghmghgmgmghmgmmggm', src: 'Examen blanc 4' } },
  examens: [
    {
      id: 'janvier-2025', titre: 'Janvier 2025', sous: 'le vrai sujet', reel: 1, duree: 90,
      consigne: 'Examen du 7 janvier 2025, retranscrit des photos. 1 h 30, documents non autorisés. La correction est la nôtre, ce n’est pas le corrigé officiel.',
      parties: [
        { titre: 'Exercice 1 : QCM', pts: 10, qcmDe: 'j25', corrige: '**Trois questions à discuter.** Question 5 : (a) est vraie aussi, MongoDB fait de l’ACID, mais on attend (b). Question 8 : `insert()` est déprécié, dans une requête à écrire utilise `insertOne()`. Question 15 : `mongosh` est un interpréteur JavaScript, donc (d) se défend ; demande à l’enseignante la réponse qu’elle attend.' },
        {
          titre: 'Exercice 2 : le total par client', pts: 5,
          md: '```text\nDate, Client_Id, Type_Transaction, Montant\n2023-01-10,12345,Withdrawal,500\n2023-01-10,67890,Deposit,1000\n2023-01-11,12345,Deposit,200\n2023-01-12,67890,Withdrawal,300\n2023-01-13,12345,Withdrawal,100\n2023-01-13,67890,Deposit,500\n```',
          items: [
            { no: 1, pts: 3, q: 'Proposer les fonctions (algorithmique) **Mapper** et **Reducer** pour calculer le montant total des transactions effectuées par chaque client à partir de la base de données ci-dessus.', r: '**La clé** est le client, car on veut un total **par client**. **La valeur** est le montant, car c’est ce qu’on additionne.\n\n```text\nfonction Mapper(numéro_ligne, ligne)\n    si ligne n\'est pas l\'en-tête alors\n        champs  ← découper(ligne, ",")\n        client  ← champs[1]\n        montant ← nombre(champs[3])\n        émettre(client, montant)\n    fin si\nfin\n\nfonction Reducer(client, liste_montants)\n    total ← 0\n    pour chaque montant dans liste_montants faire\n        total ← total + montant\n    fin pour\n    émettre(client, total)\nfin\n```\n\n**Barème proposé** : 1 pt la clé et la valeur justes, 1 pt le Mapper complet, 1 pt le Reducer.' },
            { no: 2, pts: 2, q: 'Donner la trace d’exécution et les résultats du Job MapReduce.', r: '@@fig trace25\n\n- **Map** : (12345, 500) (67890, 1000) (12345, 200) (67890, 300) (12345, 100) (67890, 500)\n- **Shuffle + Sort** : 12345 → [500, 200, 100] ; 67890 → [1000, 300, 500]\n- **Reduce** : 12345 → **800** ; 67890 → **1800**\n\nVérification : 800 + 1800 = 2600, la somme des six montants. On demande un **total de transactions** : un retrait s’ajoute comme un dépôt.' },
          ],
        },
        {
          titre: 'Exercice 3 : les collections MongoDB', pts: 5,
          items: [{ no: 1, pts: 5, q: 'Proposer les collections MongoDB avec **un exemple concret pour chaque collection**, représentant les informations suivantes en justifiant le type de relations entre les collections (imbrication, référence ou références multiples (liste de plusieurs IDs)) :\n\n- Un employé est décrit par un nom, un prénom, un poste et un salaire. Chaque employé appartient à un et un seul département. Un département regroupe plusieurs employés.\n- Un département est décrit par un nom et un responsable (employé unique).\n- Un employé peut être affecté à plusieurs projets, mais un projet est dirigé par un seul employé (chef de projet).\n- Un projet est décrit par un nom, une date de début, une date de fin et un budget.', r: 'Trois noms ont leur propre description : **trois collections**.\n\n@@fig liens25\n\n| Lien | Type | Justification |\n|---|---|---|\n| employé → département | **référence** `departement_id` | il n’en a **qu’un**, et le département est partagé |\n| département → responsable | **référence** `responsable_id` | un seul, qui a déjà sa fiche |\n| employé → projets | **références multiples** `projets_ids` | il peut en avoir **plusieurs**, la liste reste courte |\n| projet → chef | **référence** `chef_id` | un seul chef, déjà dans `employes` |\n\n```javascript\ndb.employes.insertOne({\n  _id: 1, nom: "Ben Ali", prenom: "Sarra",\n  poste: "Ingénieure données", salaire: 3200,\n  departement_id: 10,\n  projets_ids: [100, 101]\n})\ndb.departements.insertOne({ _id: 10, nom: "Informatique", responsable_id: 1 })\ndb.projets.insertOne({\n  _id: 100, nom: "Plateforme Big Data",\n  date_debut: ISODate("2025-01-15"), date_fin: ISODate("2025-09-30"),\n  budget: 80000, chef_id: 1\n})\n```\n\n**Barème proposé** : 1,5 pt les trois collections, 1,5 pt les exemples, 2 pts les quatre liens justifiés.' }],
        },
      ],
    },
    { id: 'blanc-1', sujet: '70', corrige: '80', duree: 90 },
    { id: 'blanc-2', sujet: '72', corrige: '82', duree: 90 },
    { id: 'blanc-3', sujet: '74', corrige: '84', duree: 90 },
    { id: 'blanc-4', sujet: '76', corrige: '86', duree: 90 },
  ],
  labos: [
    { id: 'mongo', nom: 'Console MongoDB', desc: 'Une vraie console : tape tes requêtes sur trois bases, regarde le plan d’exécution et l’effet d’un index.' },
    { id: 'mapreduce', nom: 'Film d’un MapReduce', desc: 'Écris Map, Combiner et Reduce, puis regarde les couples traverser le Shuffle, étape par étape.' },
    { id: 'hdfs', nom: 'Cluster HDFS', desc: 'Écris des fichiers, éteins des DataNodes, et vois ce qui est recopié, sauvé ou perdu.' },
  ],
  codeNom: 'Requêtes et MapReduce',
  langage: 'Des requêtes MongoDB et des fonctions Map et Reduce, exécutées ici même sur de vraies données. C’est la moitié de l’examen de janvier 2025.',
  examen: 'Le sujet de **janvier 2025** (même enseignante, autre parcours) : un **QCM de 20 questions sur 10 points**, un **Mapper et un Reducer à écrire** sur 5 points, des **collections MongoDB à proposer** sur 5 points. MongoDB y vaut 9 points et MapReduce 8. Ni dimensionnement, ni Redis, ni Cassandra, ni CAP cette année-là, mais tout cela est dans ton cours.\n\nC’est une indication, pas une promesse.',
};
