const N = (x) => `virtualisation-et-cloud/resumes/${x}`;
const F = N('video-virtualisation-et-cloud-tout-le-cours-explique');
export default {
  court: 'CLOUD',
  chapitres: [
    { k: 'v', id: 'virtualisation', nom: 'La virtualisation', cours: ['10'], resume: N('resume-chapitre-1-principes-de-la-virtualisation'), video: F },
    { k: 'm', id: 'machines', nom: 'Migrer, copier, stocker', cours: ['20'], resume: N('resume-chapitre-2-principes-de-la-virtualisation-suite'), video: F },
    { k: 'c', id: 'cloud', nom: 'Le cloud computing', cours: ['30'], resume: N('resume-chapitre-3-introduction-au-cloud-computing'), video: F },
    { k: 'e', id: 'exploiter', nom: 'Sécurité, DevOps, services', cours: ['40'], resume: N('resume-chapitre-4-cloud-computing-securite-devops-et-services'), video: F },
  ],
  annexes: [{ id: 'methode', nom: 'Méthode pour l’examen', cours: '50' }, { id: 'synthese', nom: 'La synthèse', cours: '90' }],
  qcmGuide: ['vvvvvvvvvvvvmmmmmmmm', 'cccccccccccccceeeeee', 'vvvvmmmmmmccccceeeee'],
  examens: [
    { id: 'blanc-1', sujet: '70', corrige: '80', duree: 90 },
    { id: 'blanc-2', sujet: '72', corrige: '82', duree: 90 },
    { id: 'blanc-3', sujet: '74', corrige: '84', duree: 90 },
  ],
  labos: [
    { id: 'migration', nom: 'Migrer à chaud', desc: 'Règle la mémoire, le réseau et la vitesse d’écriture de la VM, puis regarde pre-copy et post-copy se faire la course, page par page.' },
    { id: 'consolidation', nom: 'Placer les machines', desc: 'Dépose les VM sur les serveurs, éteins ce qui ne sert plus, puis fais tomber un serveur : tes VM redémarrent-elles ailleurs ?' },
    { id: 'services', nom: 'Qui gère quoi ?', desc: 'Passe de l’IaaS au SaaS couche par couche, classe des services réels et calcule la facture.' },
  ],
  examen: 'Aucun sujet d’une année passée n’a été fourni. Les trois examens blancs suivent la forme du TD : **définitions**, **vrai ou faux justifié**, **classer** des services, **comparer**, et une **étude de cas** où l’on choisit le type de cloud. Les calculs de facture et de migration sont un complément pour comprendre.',
  formules: '| Question | Calcul |\n|---|---|\n| Serveurs après consolidation | charge totale / charge maximale, **arrondi au-dessus** |\n| Charge après une panne | charge totale / serveurs restants |\n| Durée d’un tour de pre-copy | données / débit |\n| À recopier au tour suivant | durée du tour × vitesse d’écriture |\n| Facture à la demande | machines × heures × prix |\n| Seuil de réservation | prix réservé annuel / prix horaire |\n| Heures dans une année | 8 760 |',
};
