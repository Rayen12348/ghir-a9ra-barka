const N = (x) => `developpement-mobile/resumes/${x}`;
const F = N('video-developpement-mobile-tout-le-cours-explique');
export default {
  court: 'MOBILE',
  chapitres: [
    { k: 'b', id: 'bases', nom: 'Les bases', cours: ['10'], resume: N('resume-chapitre-2-composants-de-base'), video: F },
    { k: 's', id: 'styles', nom: 'Styles et Flexbox', cours: ['20'], resume: N('resume-chapitre-5-styles-et-mise-en-page'), video: F },
    { k: 'n', id: 'navigation', nom: 'La navigation', cours: ['30'], resume: N('fiche-de-revision-2-navigation-et-redux-pdf'), video: F },
    { k: 'r', id: 'redux', nom: 'Redux', cours: ['40'], resume: N('fiche-de-revision-2-navigation-et-redux-pdf'), video: F },
  ],
  annexes: [{ id: 'methode', nom: 'Méthode pour l’examen', cours: '50' }, { id: 'synthese', nom: 'La synthèse', cours: '90' }],
  qcmGuide: ['bbbbbbbbbbssssssssss', 'nnnnnnnnrrrrrrrrrrrr'],
  examens: [
    { id: 'blanc-1', titre: 'Examen blanc 1', sous: 'La bibliothèque', duree: 90, parties: [
      { titre: 'Exercice 1 : questions de cours', pts: 5, items: [
        { no: '1', pts: 1, q: 'Définir **composant** et **JSX**.', r: 'Un **composant** est une unité réutilisable d’interface ; il retourne du JSX. **JSX** est une syntaxe qui permet d’écrire des éléments proches du HTML directement dans JavaScript.' },
        { no: '2', pts: 1, q: 'Donner **deux différences** entre les props et le state.', r: 'Les **props** viennent du **parent** et sont en **lecture seule** ; le **state** appartient au composant, qui le **modifie** avec le setter, ce qui provoque un nouveau rendu.' },
        { no: '3', pts: 1, q: 'Pourquoi préférer `FlatList` à `ScrollView` pour une longue liste ?', r: '`ScrollView` rend **tous** ses enfants d’un coup ; `FlatList` ne rend que les éléments **visibles** : moins de mémoire, affichage plus rapide.' },
        { no: '4', pts: 1, q: 'Citer les **trois principes** de Redux.', r: '**Store unique**, **état en lecture seule**, **modifications via les reducers**.' },
        { no: '5', pts: 1, q: 'À quoi sert le tableau vide `[]` dans `useEffect` ? Que se passe-t-il si on l’oublie alors que l’effet charge des données ?', r: 'L’effet s’exécute **une seule fois**, au montage. Sans le tableau, il s’exécute après chaque rendu : l’appel change l’état, qui relance le rendu, qui relance l’appel. C’est une **boucle sans fin**.' }] },
      { titre: 'Exercice 2 : lire une mise en page', pts: 5, md: '```jsx\n<View style={{ width: 300, height: 400, justifyContent: \'space-between\' }}>\n  <View style={{ height: 60 }} />                                    {/* A */}\n  <View style={{ height: 200, flexDirection: \'row\',\n                 justifyContent: \'space-evenly\', alignItems: \'center\' }}>\n    <View style={{ width: 60, height: 60 }} />                       {/* B */}\n    <View style={{ width: 60, height: 100 }} />                      {/* C */}\n    <View style={{ width: 60, height: 60 }} />                       {/* D */}\n  </View>\n  <View style={{ width: \'50%\', height: 60 }} />                      {/* E */}\n</View>\n```', items: [
        { no: '1', pts: 1, q: 'Quelle est la largeur de A ? Pourquoi, alors qu’elle n’est pas écrite ?', r: 'A mesure **300** : le conteneur est en `column`, et `alignItems` vaut **`stretch`** par défaut. Un enfant sans largeur prend toute celle du parent.' },
        { no: '2', pts: 3, q: 'Dessiner l’écran en indiquant la **position** (x, y) et la **taille** de A, B, C, D et E.', r: '**Verticalement** : 400 − (60 + 200 + 60) = 80 libres, partagés en deux : **40** entre les blocs. **Dans la rangée** : 300 − 180 = 120, partagés en quatre par `space-evenly` : **30** partout.\n\n| | x | y | taille |\n|---|---|---|---|\n| A | 0 | 0 | 300 × 60 |\n| B | 30 | 170 | 60 × 60 |\n| C | 120 | 150 | 60 × 100 |\n| D | 210 | 170 | 60 × 60 |\n| E | 0 | 340 | 150 × 60 |' },
        { no: '3', pts: 1, q: 'Que devient la rangée B, C, D si on supprime `flexDirection: \'row\'` ?', r: 'La direction redevient `column` : ils s’empilent **verticalement**, centrés horizontalement. 60 + 100 + 60 = 220 pour 200 disponibles : ils **débordent** de 20.' }] },
      { titre: 'Exercice 3 : naviguer', pts: 5, code: 'livres', niveau: 1 },
      { titre: 'Exercice 4 : les favoris avec Redux', pts: 5, code: 'favoris', niveau: 1 }] },
    { id: 'blanc-2', titre: 'Examen blanc 2', sous: 'Le restaurant', duree: 90, parties: [
      { titre: 'Exercice 1 : vrai ou faux, en justifiant', pts: 4, md: 'Une réponse sans justification ne rapporte rien.', items: [
        ['Un composant enfant peut modifier ses props.', '**Faux.** Elles sont en lecture seule ; seul le parent les change.'], ['`alignItems` agit toujours horizontalement.', '**Faux.** Il agit sur l’axe **transversal** : horizontal en `column`, vertical en `row`.'], ['En React Native, une taille s’écrit `width: 50`, sans unité.', '**Vrai.** Ce sont des pixels indépendants de la densité ; `50px` est une erreur.'], ['`goBack()` renvoie automatiquement une valeur à l’écran précédent.', '**Faux.** Il faut une fonction passée en paramètre (`onReturn`) ou Redux.'], ['Un élément `absolute` ne pousse pas ses frères.', '**Vrai.** Il est sorti du flux normal.'], ['Un reducer peut faire `state.panier.push(x)`.', '**Faux.** L’état est en lecture seule : `[...state.panier, x]`.'], ['`useDispatch` sert à lire l’état global.', '**Faux.** Il **envoie** des actions ; c’est `useSelector` qui lit.'], ['`renderItem` indique comment afficher un élément de la liste.', '**Vrai.** Il reçoit `{ item }` et renvoie du JSX.'],
      ].map(([q, r], i) => ({ no: String(i + 1), pts: 0.5, q, r })) },
      { titre: 'Exercice 2 : trouver les erreurs', pts: 4, code: 'bug-plat' },
      { titre: 'Exercice 3 : la commande avec Redux', pts: 6, code: 'panier', niveau: 3 },
      { titre: 'Exercice 4 : écrire les styles', pts: 6, code: 'restaurant', niveau: 3 }] },
    { id: 'blanc-3', titre: 'Examen blanc 3', sous: 'Le suivi des étudiants', duree: 90, parties: [
      { titre: 'Exercice 1 : questions de cours', pts: 4, items: [
        { no: '1', pts: 1.5, q: 'Quelle est la différence entre `relative` et `absolute` ? Quel est le **bloc conteneur** d’un élément `absolute` ?', r: '`relative` : placé normalement, puis **décalé** ; sa place reste gardée. `absolute` : il **sort du flux**. Son bloc conteneur est l’**ancêtre le plus proche** dont la position n’est pas `static`, ou qui a un `transform`.' },
        { no: '2', pts: 1, q: 'Comment recevoir un paramètre **facultatif** sans risquer une erreur ?', r: 'Avec l’**accès optionnel** : `const id = route.params?.id;`. Sans paramètre, on obtient `undefined` au lieu d’une erreur.' },
        { no: '3', pts: 1.5, q: 'Donner, dans l’ordre, les étapes entre l’appui sur un bouton et la mise à jour de l’écran, avec Redux.', r: 'Appui, puis **`dispatch(action)`**, puis le **reducer** calcule le nouvel état, le **store** l’enregistre, **`useSelector`** reçoit la nouvelle valeur, et le composant est **rendu à nouveau**.' }] },
      { titre: 'Exercice 2 : calculer', pts: 5, md: 'Pour chaque conteneur, donner la **largeur** de chaque enfant. Pour le cas 4, donner aussi sa position.', items: [
        { no: '1', pts: 1, q: 'Trois enfants A, B, C avec `flex: 1`, dans :\n\n```jsx\n<View style={{ width: 340, height: 60, flexDirection: \'row\', padding: 10, gap: 10 }}>\n```', r: '340 − 2 × 10 (padding) − 2 × 10 (gap) = 300, partagé en 3 : A = B = C = **100**.' },
        { no: '2', pts: 1.5, q: 'Conteneur en `row`, largeur 500.\n\n```jsx\nA : { width: 100 }\nB : { flexBasis: 100, flexGrow: 1 }\nC : { flexBasis: 100, flexGrow: 3 }\n```', r: 'Bases : 300. Libre : 200. 1 + 3 = 4 parts de 50. A = **100**, B = **150**, C = **250**.' },
        { no: '3', pts: 1.5, q: 'Conteneur en `row`, largeur 400.\n\n```jsx\nA et B : { flexBasis: 200, flexShrink: 1 }\nC : { flexBasis: 100 }\n```', r: 'Bases : 500. Il manque 100, partagé entre A et B : A = B = **150**, C = **100**. `flexShrink` vaut **0** par défaut.' },
        { no: '4', pts: 1, q: 'Parent de 200 × 100, un enfant :\n\n```jsx\n{ position: \'absolute\', width: \'50%\', height: 30, right: 10, bottom: 10 }\n```', r: 'Largeur **100**. x = 200 − 10 − 100 = **90**, y = 100 − 10 − 30 = **60**.' }] },
      { titre: 'Exercice 3 : l’application', pts: 11, code: 'etudiants', niveau: 3 }] },
  ],
  labos: [
    { id: 'atelier-rn', nom: 'Le bac à sable', desc: 'Écris du vrai React Native et vois le téléphone bouger : modèles prêts, plusieurs fichiers, navigation et Redux compris.' },
    { id: 'flexbox', nom: 'Flexbox à la main', desc: 'Tourne les boutons de direction, justify, align, wrap, grow et shrink, puis reproduis des écrans donnés.' },
  ],
  codeNom: 'Programmes',
  codeCourt: 'Programmes',
  langage: 'Du vrai React Native, avec React Navigation et Redux, affiché dans un téléphone à côté de ton code. Les vérifications appuient, écrivent et regardent l’écran comme un utilisateur.',
  examen: 'Aucun sujet d’une année passée n’a été fourni, et les chapitres 1, 3 et 4 non plus. Les trois examens blancs suivent les **fiches** et le **chapitre 5** : questions de cours, mise en page à **calculer**, code à **compléter**, à **corriger**, puis à **écrire**.',
  formules: '| Question | Calcul |\n|---|---|\n| Taille avec `flex` | espace × sa part / somme des parts |\n| Espace libre | conteneur − padding − gaps − bases |\n| `space-between` | libre / (n − 1) entre les éléments |\n| `space-around` | libre / n entre, **la moitié** aux bords |\n| `space-evenly` | libre / (n + 1) partout |\n| `flexGrow` | base + libre × grow / somme des grow |\n| `flexShrink` (même base) | base − manque × shrink / somme des shrink |\n| `right`, en absolu | x = largeur du parent − right − largeur |',
};
