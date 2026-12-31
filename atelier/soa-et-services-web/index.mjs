const N = (x) => `soa-et-services-web/resumes/${x}`;
const F = N('video-soa-et-services-web-tout-le-cours-explique');
export default {
  court: 'SOA',
  chapitres: [
    { k: 's', id: 'soa', nom: 'SOA et services web', cours: ['01'], resume: N('resume-chapitre-1-introduction-aux-architectures-orientees-services'), video: F },
    { k: 'x', id: 'xml', nom: 'XML', cours: ['02'], resume: N('resume-chapitre-2-le-langage-xml'), video: F },
    { k: 'd', id: 'xsd', nom: 'XML Schema', cours: ['03'], resume: N('resume-chapitre-3-schema-xml'), video: F },
    { k: 'b', id: 'boot', nom: 'Spring Boot', cours: ['04'], resume: N('resume-chapitre-4-developpement-de-services-web-avec-spring-boot'), video: F },
    { k: 'r', id: 'rest', nom: 'Services REST', cours: ['05'], resume: N('resume-chapitre-5-les-services-web-rest'), video: F },
    { k: 'j', id: 'jpa', nom: 'Spring Data JPA', cours: ['06'], resume: N('resume-chapitre-6-spring-data-jpa'), video: F },
  ],
  annexes: [{ id: 'methode', nom: 'Méthode pour l’examen', cours: '07-methode' }, { id: 'serie', nom: 'La série de révision', cours: '08-serie' }, { id: 'td', nom: 'Le TD 1', cours: '09-td' }, { id: 'synthese', nom: 'La synthèse', cours: '13-synthese' }],
  examens: [
    { id: 'janvier-2026', titre: 'Janvier 2026', sous: 'le vrai sujet', reel: 1, duree: 90, consigne: 'Examen du 13 janvier 2026, GLSI 3. 1 h 30, documents non autorisés. La correction est la nôtre, ce n’est pas le corrigé officiel : ici, le schéma et le document sont vérifiés, et le contrôleur est exécuté.',
      parties: [
        { titre: 'Exercice 1, question 1 : compléter le schéma', pts: 5, code: 'xsd-orders', niveau: 1 },
        { titre: 'Exercice 1, question 2 : corriger le document', pts: 3, code: 'bug-orders' },
        { titre: 'Exercice 2 : le contrôleur REST', pts: 12, code: 'comptes', niveau: 1 },
      ] },
    { id: 'blanc-1', titre: 'Examen blanc 1', sous: 'la bibliothèque', duree: 90, consigne: 'Même modèle que janvier 2026. Sans documents.',
      parties: [{ titre: 'Exercice 1, question 1 : compléter le schéma', pts: 5, code: 'xsd-biblio', niveau: 1 }, { titre: 'Exercice 1, question 2 : corriger le document', pts: 3, code: 'bug-biblio' }, { titre: 'Exercice 2 : le contrôleur REST', pts: 12, code: 'livres', niveau: 1 }] },
    { id: 'blanc-2', titre: 'Examen blanc 2', sous: 'l’aéroport', duree: 90, consigne: 'Un cran plus difficile : énumération, texte avec attribut, porte absente.',
      parties: [{ titre: 'Exercice 1, question 1 : compléter le schéma', pts: 5, code: 'xsd-vols', niveau: 1 }, { titre: 'Exercice 1, question 2 : corriger le document', pts: 3, code: 'bug-vols' }, { titre: 'Exercice 2 : le contrôleur REST', pts: 12, code: 'vols', niveau: 1 }] },
    { id: 'blanc-3', titre: 'Examen blanc 3', sous: 'tout écrire soi-même', duree: 90, consigne: 'Presque plus de trous : si celui-ci passe, l’examen passera.',
      parties: [{ titre: 'Exercice 1, question 1 : un document valide', pts: 3, code: 'xml-tournoi', niveau: 3 }, { titre: 'Exercice 1, question 2 : écrire un schéma', pts: 3, code: 'xsd-stages', niveau: 3 }, { titre: 'Exercice 1, question 3 : corriger le JSON', pts: 2, code: 'bug-film' },
        { titre: 'Exercice 2, question 1 : les URI', pts: 4, items: [{ no: 1, pts: 4, q: 'Un hôtel gère ses réservations. La base des URL est `http://localhost:9090/reservations`. Pour chaque action, donne la **méthode HTTP**, l’**URI complète** dans le style REST et l’**annotation Spring** : ajouter une réservation, lire toutes les réservations, en lire une, en modifier une, en annuler une.', r: '| Action | Méthode | URI complète | Annotation |\n|---|---|---|---|\n| Ajouter | POST | `http://localhost:9090/reservations` | `@PostMapping` |\n| Lire toutes | GET | `http://localhost:9090/reservations` | `@GetMapping` |\n| Lire une | GET | `http://localhost:9090/reservations/{id}` | `@GetMapping("/{id}")` |\n| Modifier | PUT | `http://localhost:9090/reservations/{id}` | `@PutMapping("/{id}")` |\n| Annuler | DELETE | `http://localhost:9090/reservations/{id}` | `@DeleteMapping("/{id}")` |\n\n**Barème proposé** : 0,8 point par ligne entièrement juste.' }] },
        { titre: 'Exercice 2, question 2 : le contrôleur', pts: 5, code: 'reservations', niveau: 3 }, { titre: 'Exercice 2, question 3 : le repository', pts: 3, code: 'depot', niveau: 2 }] },
  ],
  codeNom: 'XML, schémas et Spring', codeCourt: 'Code',
  langage: 'Des schémas vérifiés par le même outil que `xmllint`, et des contrôleurs Spring qui démarrent et reçoivent de vraies requêtes. C’est tout l’examen de janvier 2026.',
  bugsNom: 'Documents et programmes à réparer',
  examen: 'Le sujet de **janvier 2026** : **compléter un schéma XSD** (5 points), **corriger un document XML** (3 points), **compléter un contrôleur Spring** de neuf méthodes (12 points). Le tableau des mots-clés JPA était fourni. Aucune question de cours cette année-là.\n\nC’est une indication, pas une promesse.',
  labos: [
    { id: 'spring', nom: 'Serveur Spring', desc: 'Écris un contrôleur, il démarre pour de vrai : envoie-lui des requêtes HTTP et lis les réponses, 404, 405 et 500 compris.' },
    { id: 'jpa', nom: 'Traducteur JPA', desc: 'Tape un nom de méthode : il est découpé, traduit en SQL et exécuté sur une vraie table. Puis entraîne-toi dans l’autre sens.' },
    { id: 'xml', nom: 'Atelier XML', desc: 'Un document, son schéma, l’arbre dessiné et les fautes expliquées pendant que tu tapes.' },
  ],
};
