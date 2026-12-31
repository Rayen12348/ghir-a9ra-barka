// React Native exercises. Everything really runs: React, React Navigation and Redux, in a small telephone.
import { readFileSync } from 'node:fs';
const snip = (f) => readFileSync(new URL(`./guide/snip/${f}`, import.meta.url), 'utf8').trimEnd();
const X = (id, chap, s, titre, resume, enonce, fichiers, essais, x = {}) => ({ id, chap, section: `${chap}-${s}`, titre, resume, enonce, moteur: 'rn', lang: 'jsx', essais, fichiers: fichiers.map(([nom, src, donne, corrige]) => ({ nom, src, donne: donne || undefined, corrige })), ...x });
const G = true;
const USERS = [{ id: 1, name: 'Ali' }, { id: 2, name: 'Sara' }, { id: 3, name: 'Omar' }];
const ETU = [{ id: 1, nom: 'Ines', moyenne: 14 }, { id: 2, nom: 'Omar', moyenne: 11 }];
const cadre = (imports, corps) => `
import { ${imports} } from 'react-native';
import { styles } from './styles';

export default function App() {
  return (
${corps}
  );
}
`;
const nav = (ecrans, options = '') => `
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator${options}>
${ecrans}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
`;

export default [
// ── Bases ──
X('compteur', 'bases', 5, 'Le compteur', 'useState et onPress, le premier programme à savoir.', 'Affiche `Valeur : 0`, un bouton `+1` qui ajoute 1 et un bouton `Remettre à zéro`.', [['App.js', `
import { useState } from ⟦'react'¦"react"⟧;
import { Button, Text, View } from 'react-native';

export default function App() {
  //§ créer l'état compteur, qui vaut 0 au départ
  const [compteur, ⟦setCompteur⟧] = ⟦useState(0)⟧;
  //§
  //§ afficher la valeur et les deux boutons
  return (
    <View>
      <Text>Valeur : ⟦{compteur}⟧</Text>
      <Button title="+1" onPress={⟦() => setCompteur(compteur + 1)¦() => setCompteur((n) => n + 1)⟧} />
      <Button title="Remettre à zéro" onPress={() => ⟦setCompteur(0)⟧} />
    </View>
  );
  //§
}
`]], [['Au départ, la valeur est 0', 'voir Valeur : 0'], ['Deux appuis donnent 2', 'tap +1', 'tap +1', 'voir Valeur : 2'], ['Le deuxième bouton remet à zéro', 'tap +1', 'tap +1', 'tap Remettre à zéro', 'voir Valeur : 0']], { indices: ['`useState` renvoie deux choses, entre **crochets** : la valeur et son setter.', '`onPress` attend une **fonction** : `() => …`.'], lecon: 'L’état change, le composant est rendu à nouveau, l’écran suit. Avec `onPress={setCompteur(compteur + 1)}`, le setter serait appelé pendant l’affichage : boucle sans fin.' }),
X('props', 'bases', 4, 'Un composant, trois messages', 'Les props vont du parent vers l’enfant.', 'Écris le composant `Message`, qui affiche `De <auteur> : <texte>`. Le parent `App` l’utilise **trois fois** :\n\n| auteur | texte |\n|---|---|\n| Ali | Bonjour |\n| Sara | Salut |\n| Omar | À demain |', [['App.js', `
import { Text, View } from 'react-native';

//§ le composant Message, avec ses deux props
function Message(⟦props⟧) {
  return <Text>De {⟦props.auteur⟧} : {⟦props.texte⟧}</Text>;
}
//§

export default function App() {
  //§ trois messages
  return (
    <View>
      <Message ⟦auteur⟧="Ali" texte="Bonjour" />
      <⟦Message⟧ auteur="Sara" texte="Salut" />
      <Message auteur="Omar" texte="À demain" />
    </View>
  );
  //§
}
`]], [['Le premier message', 'voir De Ali : Bonjour'], ['Le deuxième', 'voir De Sara : Salut'], ['Le troisième', 'voir De Omar : À demain'], ['Trois messages en tout', 'nb 3 De ']], { exige: [['<Message[\\s\\S]*<Message[\\s\\S]*<Message', 'Le composant Message est utilisé trois fois']], indices: ['Les attributs écrits par le parent arrivent dans l’objet `props`.', 'On peut aussi écrire `function Message({ auteur, texte })`.'], lecon: 'Un composant est un **tampon** : écrit une fois, appliqué autant de fois qu’on veut. L’enfant **lit** ses props, il ne les change jamais.' }),
X('chats', 'bases', 5, 'Le café des chats', 'Des props pour le nom, un état pour la faim.', 'Chaque `Chat` reçoit son `nom` en prop et garde **sa propre** mémoire. Il affiche `<nom> a faim`, avec un bouton `Nourrir <nom>`. Après l’appui : `<nom> est content`, et le bouton est **désactivé**.\n\nLe café contient `Mimi` et `Félix`.', [['App.js', `
import { useState } from 'react';
import { Button, Text, View } from 'react-native';

function Chat({ ⟦nom⟧ }) {
  //§ l'état : a-t-il faim ?
  const [faim, setFaim] = useState(⟦true⟧);
  //§
  //§ la phrase, puis le bouton
  return (
    <View>
      <Text>{nom} {faim ⟦?⟧ 'a faim' : 'est content'}</Text>
      <Button
        title={'Nourrir ' + nom}
        onPress={() => ⟦setFaim(false)¦setFaim(!faim)⟧}
        disabled={⟦!faim⟧}
      />
    </View>
  );
  //§
}

export default function App() {
  return (
    <>
      <Chat nom="Mimi" />
      <Chat nom="Félix" />
    </>
  );
}
`]], [['Les deux chats ont faim', 'voir Mimi a faim', 'voir Félix a faim'], ['Nourrir Mimi ne change que Mimi', 'tap Nourrir Mimi', 'voir Mimi est content', 'voir Félix a faim'], ['Nourrir Félix aussi', 'tap Nourrir Félix', 'voir Félix est content', 'voir Mimi a faim']], { exige: [['disabled=', 'Le bouton se désactive avec la prop disabled']], indices: ['Une condition dans du JSX : `{faim ? \'a faim\' : \'est content\'}`.', '`disabled` est vrai quand il n’a **plus** faim.'], lecon: 'Même composant, deux mémoires : chaque `<Chat />` a **son** état.' }),
X('saisie', 'bases', 6, 'Le champ de saisie', 'value et onChangeText vont toujours ensemble.', 'Un champ avec le placeholder `Ton nom`. Dessous, `Bonjour <nom>` se met à jour **à chaque lettre**. Quand le champ est vide, on affiche `Qui es-tu ?`.', [['App.js', `
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

export default function App() {
  const [nom, setNom] = useState(⟦''¦""⟧);
  //§ le champ, puis la phrase
  return (
    <View>
      <⟦TextInput⟧
        placeholder="Ton nom"
        ⟦value⟧={nom}
        ⟦onChangeText⟧={⟦setNom¦(t) => setNom(t)⟧}
      />
      <Text>{nom ? 'Bonjour ' + nom : 'Qui es-tu ?'}</Text>
    </View>
  );
  //§
}
`]], [['Au départ, on demande le nom', 'voir Qui es-tu ?'], ['On écrit Lina', 'saisir Ton nom = Lina', 'voir Bonjour Lina'], ['On efface', 'saisir Ton nom = Lina', 'saisir Ton nom = ', 'voir Qui es-tu ?', 'pas Bonjour']], { indices: ['`onChangeText` reçoit directement le **texte**, pas un événement.', 'Un texte vide est « faux » dans une condition.'], lecon: 'L’état **est** la valeur du champ : `value` le montre, `onChangeText` le change.' }),
X('liste', 'bases', 7, 'La liste avec FlatList', 'Données, rendu, clé.', 'Affiche les villes avec une `FlatList` : une ligne `<nom> : <temp> °C` par ville. La clé est l’`id`, qui est déjà un texte.', [['App.js', `
import { FlatList, Text } from 'react-native';

const villes = [
  { id: 'a', nom: 'Tunis', temp: 18 },
  { id: 'b', nom: 'Sfax', temp: 20 },
  { id: 'c', nom: 'Bizerte', temp: 16 },
];

export default function App() {
  //§ la liste : quoi, comment, qui
  return (
    <FlatList
      ⟦data⟧={villes}
      ⟦renderItem⟧={({ ⟦item⟧ }) => <Text>{item.nom} : {⟦item.temp⟧} °C</Text>}
      ⟦keyExtractor⟧={(item) => ⟦item.id⟧}
    />
  );
  //§
}
`]], [['Tunis et sa température', 'voir Tunis : 18 °C'], ['Sfax et Bizerte', 'voir Sfax : 20 °C', 'voir Bizerte : 16 °C'], ['Trois lignes', 'nb 3 °C']], { exige: [['<FlatList', 'Utilise FlatList'], ['keyExtractor', 'keyExtractor donne la clé de chaque élément']], indices: ['**D**onnées, **R**endu, **K**ey.', '`renderItem` reçoit un objet qui **contient** `item` : d’où les accolades `({ item })`.'], lecon: '`FlatList` ne dessine que les éléments **visibles**. `ScrollView` les dessine tous.' }),
X('users', 'bases', 8, 'Charger des données', 'useEffect, fetch et le tableau vide.', 'Au démarrage, charge **une seule fois** les utilisateurs de `https://api.example.com/users`, puis affiche leur `name` dans une `FlatList`. L’adresse renvoie `[{ "id": 1, "name": "Ali" }, …]` : l’`id` est un nombre, la clé doit être un **texte**.', [['App.js', `
import { ⟦useEffect⟧, useState } from 'react';
import { FlatList, Text } from 'react-native';

export default function App() {
  //§ la liste, vide au départ
  const [users, setUsers] = useState(⟦[]⟧);
  //§

  //§ charger une seule fois, après le premier affichage
  useEffect(() => {
    ⟦fetch⟧('https://api.example.com/users')
      .then((res) => ⟦res.json()⟧)
      .then((data) => ⟦setUsers(data)⟧);
  }, ⟦[]⟧);
  //§

  return (
    <FlatList
      data={users}
      keyExtractor={(item) => ⟦String(item.id)¦item.id.toString()⟧}
      renderItem={({ item }) => <Text>{item.name}</Text>}
    />
  );
}
`]], [['Les trois noms s’affichent', 'voir Ali', 'voir Sara', 'voir Omar'], ['Le serveur n’est appelé qu’une fois', 'attendre 300', 'appels 1']], { api: { 'https://api.example.com/users': USERS }, indices: ['Trois temps : `fetch`, puis `res.json()`, puis le setter.', 'Sans `[]`, chaque rendu relance l’appel.'], lecon: 'Liste vide, premier affichage, appel, `setUsers`, nouvel affichage : cet ordre est une question classique.' }),
X('taches', 'bases', 5, 'La liste de tâches', 'Ajouter et retirer sans modifier l’ancien tableau.', 'Un champ `Nouvelle tâche`, un bouton `Ajouter`, puis les tâches. Chacune a un bouton `Supprimer <titre>`. Après un ajout, le champ se vide. Un titre vide n’est pas ajouté. En haut : `Tâches : <nombre>`.', [['App.js', `
import { useState } from 'react';
import { Button, Text, TextInput, View } from 'react-native';

export default function App() {
  const [texte, setTexte] = useState('');
  const [taches, setTaches] = useState([]);

  const ajouter = () => {
    //§ refuser un titre vide, ajouter à la fin, vider le champ
    if (⟦!texte¦texte === ''⟧) return;
    setTaches([⟦...taches⟧, { id: Date.now() + Math.random(), titre: ⟦texte⟧ }]);
    ⟦setTexte('')¦setTexte("")⟧;
    //§
  };
  const supprimer = (id) => {
    //§ garder toutes les autres
    setTaches(taches.⟦filter⟧((t) => ⟦t.id !== id⟧));
    //§
  };

  return (
    <View>
      <Text>Tâches : {taches.length}</Text>
      <TextInput placeholder="Nouvelle tâche" value={texte} onChangeText={setTexte} />
      <Button title="Ajouter" onPress={ajouter} />
      {taches.⟦map⟧((t) => (
        <View ⟦key⟧={t.id}>
          <Text>{t.titre}</Text>
          <Button title={'Supprimer ' + t.titre} onPress={() => supprimer(t.id)} />
        </View>
      ))}
    </View>
  );
}
`]], [['Ajouter deux tâches', 'saisir Nouvelle tâche = Lire', 'tap Ajouter', 'saisir Nouvelle tâche = Courir', 'tap Ajouter', 'voir Tâches : 2', 'voir Lire', 'voir Courir'], ['Un titre vide n’est pas ajouté', 'tap Ajouter', 'voir Tâches : 0'], ['Le champ se vide après un ajout', 'saisir Nouvelle tâche = Lire', 'tap Ajouter', 'tap Ajouter', 'voir Tâches : 1'], ['Supprimer garde les autres', 'saisir Nouvelle tâche = Lire', 'tap Ajouter', 'saisir Nouvelle tâche = Courir', 'tap Ajouter', 'tap Supprimer Lire', 'voir Tâches : 1', 'voir Courir', 'pas Supprimer Lire']], { indices: ['`[...taches, nouvelle]` fabrique un **nouveau** tableau.', '`filter` **garde** ce qui répond vrai : les tâches dont l’`id` est différent.'], lecon: 'Avec `taches.push(…)`, le tableau resterait le même objet et React ne verrait aucun changement.' }),
X('recherche', 'bases', 7, 'Filtrer une liste', 'Un état, un calcul, un affichage.', 'Un champ `Rechercher` filtre la liste des plats **pendant la saisie**, sans tenir compte des majuscules. Dessous : `<n> résultat(s)`.', [['App.js', `
import { useState } from 'react';
import { FlatList, Text, TextInput, View } from 'react-native';

const plats = ['Couscous', 'Brik', 'Lablabi', 'Ojja', 'Kafteji', 'Fricassé'];

export default function App() {
  const [q, setQ] = useState('');
  //§ garder les plats qui contiennent la recherche, sans tenir compte des majuscules
  const trouves = plats.⟦filter⟧((p) => p.⟦toLowerCase()⟧.⟦includes⟧(q.toLowerCase()));
  //§
  return (
    <View>
      <TextInput placeholder="Rechercher" value={q} onChangeText={⟦setQ¦(t) => setQ(t)⟧} />
      <Text>{⟦trouves.length⟧} résultat(s)</Text>
      <FlatList data={⟦trouves⟧} keyExtractor={(p) => p} renderItem={({ item }) => <Text>{item}</Text>} />
    </View>
  );
}
`]], [['Tout s’affiche au départ', 'voir 6 résultat(s)', 'voir Ojja'], ['« k » : Brik et Kafteji', 'saisir Rechercher = k', 'voir 2 résultat(s)', 'voir Brik', 'voir Kafteji', 'pas Ojja'], ['Aucun résultat', 'saisir Rechercher = pizza', 'voir 0 résultat(s)']], { indices: ['On ne range **pas** la liste filtrée dans un état : elle se calcule à chaque rendu.'], lecon: 'Ce qui se **calcule** à partir d’un état n’a pas besoin d’être un état.' }),
// ── Styles ──
X('centrer', 'styles', 4, 'Au milieu de l’écran', 'Les trois lignes à connaître par cœur.', 'Place la boîte au **centre exact** de l’écran, quelle que soit sa taille. Écris les styles : la boîte fait 120 × 80, fond `tomato`.', [['styles.js', `
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  //§ ecran : tout l'espace, contenu centré dans les deux sens. boite : 120 × 80
  ecran: {
    flex: ⟦1⟧,
    ⟦justifyContent⟧: 'center',
    ⟦alignItems⟧: 'center',
  },
  boite: { width: ⟦120⟧, height: 80, ⟦backgroundColor⟧: 'tomato' },
  //§
});
`], ['App.js', cadre('View', `    <View style={styles.ecran} testID="ecran">
      <View style={styles.boite} testID="boite" />
    </View>`), G]], [['La boîte est au centre, sur deux écrans différents', 'comme', 'bg']], { entree: 'App.js', cible: true, indices: ['Sans `flex: 1`, l’écran n’est pas plus haut que son contenu : rien à centrer.', 'En `column`, justify agit verticalement et align horizontalement.'], lecon: 'Il faut **les trois** : `flex: 1`, `justifyContent` et `alignItems`.' }),
X('bandes', 'styles', 2, 'Trois bandes', 'Le calcul de flex.', 'Trois bandes **côte à côte** remplissent tout l’écran. La deuxième est **deux fois** plus large que les autres.\n\nCouleurs : `seagreen`, `white`, `crimson`.', [['styles.js', `
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  //§ le drapeau (l'écran entier, en rangée) et les trois bandes
  drapeau: { flex: 1, ⟦flexDirection⟧: ⟦'row'¦"row"⟧ },
  gauche: { flex: ⟦1⟧, backgroundColor: 'seagreen' },
  milieu: { ⟦flex⟧: ⟦2⟧, backgroundColor: 'white' },
  droite: { flex: 1, backgroundColor: 'crimson' },
  //§
});
`], ['App.js', cadre('View', `    <View style={styles.drapeau} testID="drapeau">
      <View style={styles.gauche} testID="gauche" />
      <View style={styles.milieu} testID="milieu" />
      <View style={styles.droite} testID="droite" />
    </View>`), G]], [['Les trois bandes remplissent deux écrans différents', 'comme', 'bg']], { entree: 'App.js', cible: true, exige: [['width', 'Aucune largeur fixe : utilise flex', true]], indices: ['1 + 2 + 1 = 4 parts.', 'Par défaut, `flexDirection` vaut `column`.'], lecon: 'Sur 360 de large : 90, 180 et 90. Sur 412 : 103, 206 et 103.' }),
X('profil', 'styles', 3, 'La ligne de contact', 'Une rangée : photo fixe, texte souple.', 'Une carte en rangée, marge intérieure **12**, espace de **16** entre les éléments, tout **centré en hauteur**. La photo fait 56 × 56, arrondie en cercle. Le texte prend **toute la place qui reste**. Le badge fait 24 × 24.', [['styles.js', `
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  //§ carte, photo, texte, badge
  carte: {
    ⟦flexDirection⟧: 'row',
    ⟦alignItems⟧: 'center',
    padding: ⟦12⟧,
    ⟦gap¦columnGap⟧: 16,
    backgroundColor: 'whitesmoke',
  },
  photo: { width: 56, height: 56, ⟦borderRadius⟧: 28, backgroundColor: 'steelblue' },
  texte: { ⟦flex⟧: 1 },
  badge: { width: 24, height: 24, backgroundColor: 'orange' },
  //§
});
`], ['App.js', cadre('Text, View', `    <View style={styles.carte} testID="carte">
      <View style={styles.photo} testID="photo" />
      <View style={styles.texte} testID="texte">
        <Text>Sara Ben Ali</Text>
        <Text>En ligne</Text>
      </View>
      <View style={styles.badge} testID="badge" />
    </View>`), G]], [['La carte s’adapte à deux largeurs', 'comme', 'radius']], { entree: 'App.js', cible: true, indices: ['Le badge est poussé à droite parce que le texte **remplit** l’espace.', 'Un cercle : `borderRadius` égal à la moitié de la taille.'], lecon: 'Fixe, souple, fixe : la mise en page la plus fréquente d’une liste.' }),
X('restaurant', 'styles', 4, 'L’écran du restaurant', 'L’exercice 4 du deuxième examen blanc.', 'Écris l’objet `styles` de cet écran. Il doit s’adapter aux autres téléphones : n’écris ni 360, ni 640, ni 510.\n\n- `entete` : 60 de haut, titre centré ;\n- `corps` : tout ce qui reste ; `menu` prend **25 %** de la largeur, `plats` le reste ;\n- `barre` : 70 de haut, trois boutons de 60 × 40 avec `space-around`, centrés en hauteur ;\n- `plus` : 56 × 56, **flottant**, à 20 du bord droit et 90 du bas.', [['styles.js', `
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  //§ ecran et entete
  ecran: { ⟦flex: 1⟧ },
  entete: { height: 60, justifyContent: ⟦'center'⟧, alignItems: 'center', backgroundColor: 'gold' },
  //§
  //§ corps, menu et plats
  corps: { flex: 1, flexDirection: ⟦'row'⟧ },
  menu: { width: ⟦'25%'⟧, backgroundColor: 'lightblue' },
  plats: { ⟦flex: 1⟧, backgroundColor: 'whitesmoke' },
  //§
  //§ barre et bouton
  barre: {
    height: 70,
    flexDirection: 'row',
    justifyContent: ⟦'space-around'⟧,
    alignItems: ⟦'center'⟧,
    backgroundColor: 'lightgray',
  },
  bouton: { width: 60, height: 40, backgroundColor: 'gray' },
  //§
  //§ le bouton flottant
  plus: { position: ⟦'absolute'⟧, right: 20, ⟦bottom⟧: 90, width: 56, height: 56, borderRadius: 28, backgroundColor: 'tomato' },
  //§
});
`], ['App.js', cadre('Text, View', `    <View style={styles.ecran} testID="ecran">
      <View style={styles.entete} testID="entete"><Text testID="titre">Titre</Text></View>
      <View style={styles.corps} testID="corps">
        <View style={styles.menu} testID="menu" />
        <View style={styles.plats} testID="plats" />
      </View>
      <View style={styles.barre} testID="barre">
        <View style={styles.bouton} testID="bouton1" />
        <View style={styles.bouton} testID="bouton2" />
        <View style={styles.bouton} testID="bouton3" />
      </View>
      <View style={styles.plus} testID="plus"><Text>+</Text></View>
    </View>`), G]], [['L’écran, sur 360 × 640 et 412 × 780', 'comme']], { entree: 'App.js', cible: true, exige: [['\\b(360|640|510)\\b', 'Aucune taille d’écran écrite en dur', true]], indices: ['Hauteur fixe en haut et en bas, `flex: 1` au milieu.', 'Un pourcentage est un **texte** : `\'25%\'`.', '90 du bas = 70 de barre + 20 de marge.'], lecon: 'Titre fixe, corps en `flex: 1`, barre fixe : le squelette de presque toutes les applications.' }),
X('galerie', 'styles', 5, 'La galerie', 'Trois photos par ligne, avec flexWrap.', 'Six photos, **trois par ligne**, collées, chacune haute de 100. Elles passent seules à la ligne.', [['styles.js', `
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  //§ la galerie et une photo
  galerie: { flexDirection: ⟦'row'⟧, ⟦flexWrap⟧: ⟦'wrap'⟧ },
  photo: { width: ⟦'33.33%'¦'33.333%'¦'33.3333%'⟧, height: 100, borderWidth: 2, borderColor: 'white', backgroundColor: 'mediumpurple' },
  //§
});
`], ['App.js', cadre('View', `    <View style={styles.galerie} testID="galerie">
      <View style={styles.photo} testID="p1" />
      <View style={styles.photo} testID="p2" />
      <View style={styles.photo} testID="p3" />
      <View style={styles.photo} testID="p4" />
      <View style={styles.photo} testID="p5" />
      <View style={styles.photo} testID="p6" />
    </View>`), G]], [['Deux lignes de trois, sur deux largeurs', 'comme']], { entree: 'App.js', cible: true, indices: ['`flexWrap` vaut `nowrap` par défaut.', 'Un tiers de la largeur : `\'33.33%\'`.'], lecon: 'La largeur en pourcentage s’adapte ; c’est `wrap` qui crée la deuxième ligne.' }),
X('priorite', 'styles', 1, 'Le dernier gagne', 'Un tableau de styles.', 'Quatre lignes, avec les styles de la diapositive 3 : `grandBleu` (bleu, gras, 30) et `rouge` (seulement la couleur).\n\n1. rouge ;\n2. grand et bleu ;\n3. grand et **rouge** ;\n4. grand et **bleu**, en utilisant aussi le style rouge.', [['App.js', `
import { StyleSheet, Text, View } from 'react-native';

const styles = StyleSheet.create({
  grandBleu: { color: 'blue', fontWeight: 'bold', fontSize: 30 },
  rouge: { color: 'red' },
});

export default function App() {
  //§ les quatre lignes, avec les testID l1 à l4
  return (
    <View>
      <Text testID="l1" style={⟦styles.rouge⟧}>rouge</Text>
      <Text testID="l2" style={styles.⟦grandBleu⟧}>grand et bleu</Text>
      <Text testID="l3" style={⟦[styles.grandBleu, styles.rouge]⟧}>grand et rouge</Text>
      <Text testID="l4" style={⟦[styles.rouge, styles.grandBleu]⟧}>encore bleu</Text>
    </View>
  );
  //§
}
`]], [['Tailles et couleurs des quatre lignes', 'comme', 'color', 'size', 'weight']], { cible: true, indices: ['Les styles s’additionnent ; en cas de conflit, le **dernier** l’emporte.', 'Donne un `testID` à chaque ligne : la vérification les retrouve par ce nom.'], lecon: 'Lignes 3 et 4 : même taille, seule la couleur change avec l’ordre.' }),
// ── Navigation ──
X('deux-ecrans', 'navigation', 1, 'Deux écrans et un paramètre', 'Aller, emporter une valeur, revenir.', 'L’écran `Home` affiche `Accueil` et un bouton `Voir`, qui ouvre `Details` avec `userId: 4`. `Details` affiche `Utilisateur 4` et un bouton `Retour`.', [['App.js', `
import { Button, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

const Stack = ⟦createStackNavigator()⟧;

//§ l'écran Home
function HomeScreen({ ⟦navigation⟧ }) {
  return (
    <View>
      <Text>Accueil</Text>
      <Button title="Voir" onPress={() => navigation.⟦navigate⟧('Details', ⟦{ userId: 4 }⟧)} />
    </View>
  );
}
//§

//§ l'écran Details
function DetailsScreen({ ⟦route⟧, navigation }) {
  const { userId } = ⟦route.params⟧;
  return (
    <View>
      <Text>Utilisateur {userId}</Text>
      <Button title="Retour" onPress={() => navigation.⟦goBack()⟧} />
    </View>
  );
}
//§

//§ la pile, avec ses deux écrans
export default function App() {
  return (
    <⟦NavigationContainer⟧>
      <Stack.Navigator>
        <Stack.Screen ⟦name⟧="Home" component={HomeScreen} />
        <⟦Stack.Screen⟧ name="Details" component={DetailsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
//§
`]], [['On démarre sur l’accueil', 'voir Accueil', 'pas Utilisateur'], ['« Voir » ouvre la fiche 4', 'tap Voir', 'voir Utilisateur 4'], ['« Retour » ramène à l’accueil', 'tap Voir', 'tap Retour', 'voir Accueil', 'pas Utilisateur']], { indices: ['`navigation` est la voiture, `route` est la valise.', 'Le premier `Stack.Screen` est l’écran de départ.'], lecon: 'Trois niveaux à ne pas mélanger : `NavigationContainer` (une fois), `Stack.Navigator` (la pile), `Stack.Screen` (un écran).' }),
X('livres', 'navigation', 2, 'La bibliothèque', 'L’exercice 3 du premier examen blanc.', 'L’application affiche une liste de livres. Un appui ouvre la fiche du livre, qui affiche `Auteur : …` ; un bouton `Retour` ramène à la liste.', [['App.js', snip('e1_nav.jsx')]], [['La liste s’affiche', 'voir Le Petit Prince', 'voir Les Misérables'], ['Un appui ouvre le bon livre', 'tap Les Misérables', 'voir Auteur : Victor Hugo'], ['Retour à la liste', 'tap Le Petit Prince', 'voir Auteur : Saint-Exupéry', 'tap Retour', 'pas Auteur']], { niveaux: [1, 3], indices: ['On peut passer un **objet entier** en paramètre : `{ livre: item }`.'], lecon: 'Confondre `route` et `navigation` est la faute la plus courante de cet exercice.' }),
X('retour', 'navigation', 3, 'Renvoyer une valeur', 'La fonction onReturn de la fiche 2.', '`Home` affiche `Taille : aucune` et un bouton `Choisir`, qui ouvre `Tailles`. Là, les boutons `S`, `M` et `L` **reviennent** à l’accueil, qui affiche la taille choisie.', [['App.js', `
import { useState } from 'react';
import { Button, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

const Stack = createStackNavigator();

function HomeScreen({ navigation }) {
  const [taille, setTaille] = useState('aucune');
  //§ ouvrir Tailles en lui passant une fonction onReturn
  const choisir = () =>
    navigation.navigate('Tailles', { ⟦onReturn⟧: (t) => ⟦setTaille(t)⟧ });
  //§
  return (
    <View>
      <Text>Taille : {taille}</Text>
      <Button title="Choisir" onPress={choisir} />
    </View>
  );
}

function TaillesScreen({ route, navigation }) {
  const valider = (t) => {
    //§ revenir, puis appeler la fonction reçue, si elle existe
    navigation.⟦goBack()⟧;
    route.params⟦?.⟧onReturn(⟦t⟧);
    //§
  };
  return (
    <View>
      {['S', 'M', 'L'].map((t) => <Button key={t} title={t} onPress={() => valider(t)} />)}
    </View>
  );
}
${nav('        <Stack.Screen name="Home" component={HomeScreen} />\n        <Stack.Screen name="Tailles" component={TaillesScreen} />')}`]], [['Aucune taille au départ', 'voir Taille : aucune'], ['Choisir M', 'tap Choisir', 'tap M', 'voir Taille : M'], ['Changer d’avis', 'tap Choisir', 'tap M', 'tap Choisir', 'tap L', 'voir Taille : L']], { niveaux: [1, 2], indices: ['`goBack()` ne transporte rien.', 'On passe une **fonction** en paramètre, que l’écran suivant appelle.'], lecon: 'React Navigation avertit : une fonction ne se sauvegarde pas dans l’état de la navigation. Dans un projet, la valeur partagée irait dans Redux.' }),
// ── Redux ──
X('reducer', 'redux', 2, 'Le compteur global', 'Store, Provider, useSelector, useDispatch.', 'Le même compteur, mais dans **Redux**. L’état de départ est `{ compteur: 0, theme: \'light\' }`. Actions : `INCREMENT`, `DECREMENT`. L’écran affiche `Valeur : <n>` et `Thème : <theme>`, avec les boutons `+1` et `-1`.', [['store.js', `
import { createStore } from 'redux';

const initialState = { compteur: 0, theme: 'light' };

//§ le reducer : deux actions, et le cas par défaut
function reducer(state = ⟦initialState⟧, action) {
  switch (⟦action.type⟧) {
    case 'INCREMENT':
      return { ⟦...state⟧, compteur: state.compteur + 1 };
    case ⟦'DECREMENT'⟧:
      return { ...state, compteur: ⟦state.compteur - 1⟧ };
    default:
      return ⟦state⟧;
  }
}
//§

export const store = ⟦createStore(reducer)⟧;
`], ['App.js', `
import { Button, Text, View } from 'react-native';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './store';

function CompteurScreen() {
  //§ lire l'état, préparer l'envoi des actions
  const compteur = ⟦useSelector⟧((state) => ⟦state.compteur⟧);
  const theme = useSelector((state) => state.theme);
  const dispatch = ⟦useDispatch()⟧;
  //§
  return (
    <View>
      <Text>Valeur : {compteur}</Text>
      <Text>Thème : {theme}</Text>
      <Button title="+1" onPress={() => dispatch({ ⟦type⟧: 'INCREMENT' })} />
      <Button title="-1" onPress={() => dispatch({ type: 'DECREMENT' })} />
    </View>
  );
}

//§ rendre le store accessible à toute l'application
export default function App() {
  return (
    <⟦Provider⟧ store={⟦store⟧}>
      <CompteurScreen />
    </Provider>
  );
}
//§
`]], [['Au départ : 0', 'voir Valeur : 0'], ['+1 deux fois, -1 une fois', 'tap +1', 'tap +1', 'tap -1', 'voir Valeur : 1'], ['Le thème ne disparaît pas', 'tap +1', 'voir Thème : light']], { entree: 'App.js', indices: ['`...state` garde tout le reste de l’état.', 'Sans `default`, une action inconnue rend l’état `undefined`.'], lecon: 'Le circuit : appui, `dispatch(action)`, **reducer**, store, `useSelector`, nouvel affichage.' }),
X('favoris', 'redux', 2, 'Les favoris', 'L’exercice 4 du premier examen blanc.', 'On peut **ajouter** un livre aux favoris (`ADD_FAVORI`), ou **tout vider** (`CLEAR_FAVORIS`). L’écran affiche `Favoris : <nombre>`.', [['App.js', snip('e1_favoris.jsx')]], [['Zéro favori au départ', 'voir Favoris : 0'], ['Deux ajouts', 'tap Ajouter', 'tap Ajouter', 'voir Favoris : 2'], ['Vider', 'tap Ajouter', 'tap Vider', 'voir Favoris : 0']], { niveaux: [1, 3], indices: ['Ajouter sans modifier : `[...state.favoris, action.payload]`.'], lecon: 'Dix trous, un demi-point chacun : `...state`, `...state.favoris`, `action.payload` et `return state` sont les plus rentables.' }),
X('panier', 'redux', 5, 'La commande du restaurant', 'L’exercice 3 du deuxième examen blanc.', 'Un plat est un objet `{ id, nom, prix }`. L’état de départ est `{ panier: [] }`.\n\n1. Le **reducer** traite `ADD_ITEM` (payload : le plat), `REMOVE_ITEM` (payload : l’`id`) et `CLEAR`.\n2. `PanierScreen` affiche chaque plat (`<nom> : <prix> DT`) avec un bouton `Retirer <nom>`, puis `Total : <total> DT`, puis un bouton `Vider`.\n\nLe fichier `App.js`, fourni, ajoute les plats du menu.', [['Panier.js', `
import { createStore } from 'redux';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Text, View } from 'react-native';

const initialState = { panier: [] };

function panierReducer(state = initialState, action) {
  switch (action.type) {
    //§ les trois actions
    case 'ADD_ITEM':
      return { ...state, panier: [⟦...state.panier⟧, ⟦action.payload⟧] };
    case 'REMOVE_ITEM':
      return { ...state, panier: state.panier.⟦filter⟧((p) => ⟦p.id !== action.payload⟧) };
    case 'CLEAR':
      return { ⟦...state⟧, panier: ⟦[]⟧ };
    //§
    default:
      return state;
  }
}

export const store = createStore(panierReducer);

export function PanierScreen() {
  //§ lire le panier, préparer dispatch, calculer le total
  const panier = useSelector((state) => ⟦state.panier⟧);
  const dispatch = useDispatch();
  const total = panier.⟦reduce⟧((somme, p) => somme + ⟦p.prix⟧, 0);
  //§

  return (
    <View>
      {panier.map((p) => (
        <View ⟦key⟧={p.id}>
          <Text>{p.nom} : {p.prix} DT</Text>
          <Button title={'Retirer ' + p.nom}
            onPress={() => dispatch({ type: 'REMOVE_ITEM', payload: ⟦p.id⟧ })} />
        </View>
      ))}
      <Text>Total : {total} DT</Text>
      <Button title="Vider" onPress={() => dispatch({ type: 'CLEAR' })} />
    </View>
  );
}
`], ['App.js', `
import { Button, View } from 'react-native';
import { Provider, useDispatch } from 'react-redux';
import { PanierScreen, store } from './Panier';

const menu = [
  { id: 1, nom: 'Couscous', prix: 18 },
  { id: 2, nom: 'Brik', prix: 4 },
];

function Menu() {
  const dispatch = useDispatch();
  return (
    <View>
      {menu.map((p) => (
        <Button key={p.id} title={'Commander ' + p.nom} onPress={() => dispatch({ type: 'ADD_ITEM', payload: p })} />
      ))}
    </View>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <Menu />
      <PanierScreen />
    </Provider>
  );
}
`, G]], [['Le panier est vide', 'voir Total : 0 DT'], ['Deux plats, un total', 'tap Commander Couscous', 'tap Commander Brik', 'voir Couscous : 18 DT', 'voir Brik : 4 DT', 'voir Total : 22 DT'], ['Retirer garde les autres', 'tap Commander Couscous', 'tap Commander Brik', 'tap Retirer Couscous', 'voir Total : 4 DT', 'pas Couscous : 18'], ['Vider', 'tap Commander Brik', 'tap Vider', 'voir Total : 0 DT']], { entree: 'App.js', indices: ['`filter` **garde** les plats dont l’`id` est différent.', 'Le total se **calcule** : il n’a pas sa place dans l’état.'], lecon: 'Une `FlatList` à la place de `map`, ou une boucle à la place de `reduce`, sont aussi acceptées.' }),
X('connexion', 'redux', 6, 'Écrans selon l’état', 'La navigation conditionnelle.', 'Tant que `user.logged` est faux, on ne voit que l’écran `Login` et son bouton `Se connecter`. Ensuite, `Home` affiche un bouton `Quitter Ali`, qui déconnecte.\n\n**Aucun** `navigate` : c’est l’état qui choisit les écrans.', [['store.js', `
import { createStore } from 'redux';

const initialState = { user: { name: '', logged: false } };

function reducer(state = initialState, action) {
  switch (action.type) {
    //§ remplacer l'utilisateur
    case 'SET_USER':
      return { ...state, ⟦user⟧: ⟦action.payload⟧ };
    //§
    default:
      return state;
  }
}

export const store = createStore(reducer);
`], ['App.js', `
import { Button } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './store';

const Stack = createStackNavigator();

function LoginScreen() {
  const dispatch = useDispatch();
  const connecter = () =>
    dispatch({ type: ⟦'SET_USER'⟧, payload: { name: 'Ali', logged: ⟦true⟧ } });
  return <Button title="Se connecter" onPress={connecter} />;
}

function HomeScreen() {
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const quitter = () => dispatch({ type: 'SET_USER', payload: { name: '', logged: false } });
  return <Button title={'Quitter ' + user.name} onPress={quitter} />;
}

function Racine() {
  //§ lire l'utilisateur, puis choisir l'écran
  const user = ⟦useSelector⟧((state) => state.user);
  return (
    <NavigationContainer>
      <Stack.Navigator>
        {⟦user.logged⟧ ? (
          <Stack.Screen name="Home" component={⟦HomeScreen⟧} />
        ) : (
          <Stack.Screen name="Login" component={⟦LoginScreen⟧} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
  //§
}

export default function App() {
  return (
    <Provider store={store}>
      <⟦Racine⟧ />
    </Provider>
  );
}
`]], [['Non connecté : seulement Login', 'voir Se connecter', 'pas Quitter'], ['Connecté : Home', 'tap Se connecter', 'voir Quitter Ali', 'pas Se connecter'], ['Déconnexion', 'tap Se connecter', 'tap Quitter Ali', 'voir Se connecter']], { entree: 'App.js', exige: [['navigate\\s*\\(', 'Aucun navigate ici', true]], indices: ['`condition ? a : b` fonctionne aussi pour choisir un `Stack.Screen`.'], lecon: '`useSelector` doit être appelé **à l’intérieur** du `Provider` : c’est la raison d’être de `Racine`.' }),
X('etudiants', 'redux', 7, 'Le suivi des étudiants', 'Une application entière : l’exercice 3 du troisième examen blanc.', 'On se connecte, puis on voit la liste des étudiants et la fiche de l’étudiant choisi. L’état global de départ est `{ logged: false, etudiant: null }`.\n\n1. **store.js** : `LOGIN` (passe `logged` à vrai), `LOGOUT` (revient au départ), `SET_ETUDIANT` (range l’étudiant).\n2. **Liste.js** : charge **une seule fois** `https://api.example.com/etudiants`, affiche les noms ; un appui range l’étudiant dans le store, puis ouvre `Fiche`.\n3. **Fiche.js** : lit l’étudiant dans le store, affiche `<nom> : <moyenne> / 20` et un bouton `Se déconnecter`.\n4. **App.js** : non connecté, seulement `Login` et son bouton `Entrer` ; connecté, `Liste` et `Fiche`. Barre de titre cachée.', [['App.js', `
import { Button } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './store';
import ListeScreen from './Liste';
import FicheScreen from './Fiche';

const Stack = createStackNavigator();

function LoginScreen() {
  const dispatch = useDispatch();
  return <Button title="Entrer" onPress={() => dispatch({ type: ⟦'LOGIN'⟧ })} />;
}

function Racine() {
  //§ choisir les écrans selon logged, sans barre de titre
  const logged = useSelector((state) => ⟦state.logged⟧);
  return (
    <Stack.Navigator screenOptions={{ ⟦headerShown⟧: false }}>
      {logged ? (
        <>
          <Stack.Screen name="Liste" component={ListeScreen} />
          <Stack.Screen name="Fiche" component={⟦FicheScreen⟧} />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
  //§
}

//§ l'assemblage : Provider, NavigationContainer, Racine
export default function App() {
  return (
    <⟦Provider⟧ store={store}>
      <⟦NavigationContainer⟧>
        <Racine />
      </NavigationContainer>
    </Provider>
  );
}
//§
`], ['store.js', `
import { createStore } from 'redux';

const initialState = { logged: false, etudiant: null };

//§ le reducer, avec ses trois actions
function reducer(state = initialState, action) {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, logged: ⟦true⟧ };
    case 'LOGOUT':
      return ⟦initialState⟧;
    case 'SET_ETUDIANT':
      return { ...state, etudiant: ⟦action.payload⟧ };
    default:
      return state;
  }
}
//§

export const store = createStore(reducer);
`], ['Liste.js', `
import { useEffect, useState } from 'react';
import { FlatList, Text, TouchableOpacity } from 'react-native';
import { useDispatch } from 'react-redux';

export default function ListeScreen({ navigation }) {
  const [etudiants, setEtudiants] = useState([]);
  const dispatch = useDispatch();

  //§ charger une seule fois
  useEffect(() => {
    fetch('https://api.example.com/etudiants')
      .then((res) => ⟦res.json()⟧)
      .then((data) => setEtudiants(data));
  }, ⟦[]⟧);
  //§

  const ouvrir = (etudiant) => {
    //§ ranger dans le store, puis ouvrir la fiche
    dispatch({ type: 'SET_ETUDIANT', payload: ⟦etudiant⟧ });
    navigation.navigate(⟦'Fiche'⟧);
    //§
  };

  return (
    <FlatList
      data={etudiants}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <TouchableOpacity onPress={() => ouvrir(⟦item⟧)}>
          <Text>{item.nom}</Text>
        </TouchableOpacity>
      )}
    />
  );
}
`], ['Fiche.js', `
import { Button, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

export default function FicheScreen() {
  //§ lire l'étudiant dans le store, l'afficher, proposer la déconnexion
  const etudiant = useSelector((state) => ⟦state.etudiant⟧);
  const dispatch = useDispatch();
  if (!etudiant) return null;
  return (
    <View>
      <Text>{etudiant.nom} : {etudiant.moyenne} / 20</Text>
      <Button title="Se déconnecter" onPress={() => dispatch({ type: ⟦'LOGOUT'⟧ })} />
    </View>
  );
  //§
}
`]], [['Au départ : seulement Login', 'voir Entrer', 'pas Ines'], ['La liste est chargée une fois', 'tap Entrer', 'attendre 200', 'voir Ines', 'voir Omar', 'appels 1'], ['La fiche d’Omar', 'tap Entrer', 'attendre 100', 'tap Omar', 'voir Omar : 11 / 20'], ['Se déconnecter ramène à Login', 'tap Entrer', 'attendre 100', 'tap Ines', 'voir Ines : 14 / 20', 'tap Se déconnecter', 'voir Entrer', 'pas Ines']], { entree: 'App.js', api: { 'https://api.example.com/etudiants': ETU }, indices: ['Commence par le store : tout le reste s’appuie dessus.', '`dispatch` **avant** `navigate`.', 'Après `LOGIN`, aucun `navigate` : la condition change les écrans.'], lecon: 'Quatre fichiers, quatre idées : un état global, un chargement unique, une lecture avec `useSelector`, un choix d’écrans.' }),
// ── Bugs ──
...[
  ['bug-plat', 'bases', 3, 'Huit erreurs', 'L’exercice 2 du deuxième examen blanc.', 'Ce composant doit afficher le nom d’un plat et une quantité que l’on augmente. Il contient **huit erreurs**. Le téléphone les signale une par une.', [['Plat.js', snip('e2_erreurs.jsx').replace(/⟪([\s\S]*?)\|([\s\S]*?)⟫/g, '$1'), false, snip('e2_erreurs.jsx').replace(/⟪([\s\S]*?)\|([\s\S]*?)⟫/g, '$2')], ['App.js', `
import { View } from 'react-native';
import Plat from './Plat';

export default function App() {
  return <View><Plat nom="Couscous" /></View>;
}
`, G]], [['Le nom et la quantité', 'voir Couscous', 'voir Quantité : 1'], ['Le bouton augmente la quantité', 'tap +1', 'tap +1', 'voir Quantité : 3']], { entree: 'App.js' }, 'Quatre erreurs empêchent la compilation, trois font planter l’écran, une est signalée à l’exécution : le texte hors de `<Text>`.'],
  ['bug-push', 'bases', 5, 'Rien ne s’ajoute', 'On appuie, et l’écran ne bouge pas.', 'Chaque appui doit ajouter un fruit à la liste.', [['App.js', `
import { useState } from 'react';
import { Button, Text, View } from 'react-native';

export default function App() {
  const [fruits, setFruits] = useState(['Datte']);

  const ajouter = () => {
    fruits.push('Figue');
    setFruits(fruits);
  };

  return (
    <View>
      <Text>Fruits : {fruits.length}</Text>
      <Button title="Ajouter" onPress={ajouter} />
    </View>
  );
}
`, false, `
import { useState } from 'react';
import { Button, Text, View } from 'react-native';

export default function App() {
  const [fruits, setFruits] = useState(['Datte']);

  const ajouter = () => {
    setFruits([...fruits, 'Figue']);
  };

  return (
    <View>
      <Text>Fruits : {fruits.length}</Text>
      <Button title="Ajouter" onPress={ajouter} />
    </View>
  );
}
`]], [['Un appui : deux fruits', 'tap Ajouter', 'voir Fruits : 2'], ['Deux appuis : trois fruits', 'tap Ajouter', 'tap Ajouter', 'voir Fruits : 3']], {}, '`push` modifie **le même** tableau : React compare, ne voit aucun changement, et ne redessine pas.'],
  ['bug-appel', 'bases', 3, 'L’écran qui ne s’affiche jamais', 'Trop de rendus.', 'Le bouton doit passer la lampe de « éteinte » à « allumée », et inversement.', [['App.js', `
import { useState } from 'react';
import { Button, Text, View } from 'react-native';

export default function App() {
  const [allumee, setAllumee] = useState(false);
  return (
    <View>
      <Text>Lampe {allumee ? 'allumée' : 'éteinte'}</Text>
      <Button title="Appuyer" onPress={setAllumee(!allumee)} />
    </View>
  );
}
`, false, `
import { useState } from 'react';
import { Button, Text, View } from 'react-native';

export default function App() {
  const [allumee, setAllumee] = useState(false);
  return (
    <View>
      <Text>Lampe {allumee ? 'allumée' : 'éteinte'}</Text>
      <Button title="Appuyer" onPress={() => setAllumee(!allumee)} />
    </View>
  );
}
`]], [['Éteinte au départ', 'voir Lampe éteinte'], ['Un appui l’allume', 'tap Appuyer', 'voir Lampe allumée'], ['Deux appuis l’éteignent', 'tap Appuyer', 'tap Appuyer', 'voir Lampe éteinte']], {}, 'On donne la **fonction**, on ne l’appelle pas : `() => setAllumee(…)`.'],
  ['bug-effet', 'bases', 8, 'Le serveur qui souffre', 'Des appels sans fin.', 'L’application doit charger les utilisateurs **une seule fois**.', [['App.js', `
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

export default function App() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch('https://api.example.com/users')
      .then((res) => res.json())
      .then((data) => setUsers(data));
  });

  return (
    <View>
      {users.map((u) => <Text key={u.id}>{u.name}</Text>)}
    </View>
  );
}
`, false, `
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

export default function App() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch('https://api.example.com/users')
      .then((res) => res.json())
      .then((data) => setUsers(data));
  }, []);

  return (
    <View>
      {users.map((u) => <Text key={u.id}>{u.name}</Text>)}
    </View>
  );
}
`]], [['Un seul appel', 'attendre 400', 'appels 1'], ['Les noms s’affichent', 'voir Ali', 'voir Sara']], { api: { 'https://api.example.com/users': USERS } }, 'Sans deuxième argument, l’effet suit **chaque** rendu : appel, setter, rendu, appel…'],
  ['bug-invisible', 'styles', 2, 'L’écran vide', 'Les deux zones existent, et on ne voit rien.', 'La zone bleue doit occuper le tiers du haut, la verte le reste.', [['App.js', `
import { View } from 'react-native';

export default function App() {
  return (
    <View testID="ecran">
      <View testID="haut" style={{ flex: 1, backgroundColor: 'steelblue' }} />
      <View testID="bas" style={{ flex: 2, backgroundColor: 'seagreen' }} />
    </View>
  );
}
`, false, `
import { View } from 'react-native';

export default function App() {
  return (
    <View testID="ecran" style={{ flex: 1 }}>
      <View testID="haut" style={{ flex: 1, backgroundColor: 'steelblue' }} />
      <View testID="bas" style={{ flex: 2, backgroundColor: 'seagreen' }} />
    </View>
  );
}
`]], [['Un tiers, deux tiers, sur deux écrans', 'comme']], { cible: true }, 'Le parent n’avait pas de taille : sa hauteur valait 0, et une part de 0 vaut 0.'],
  ['bug-params', 'navigation', 2, 'La fiche qui plante', 'Elle marche depuis la liste, pas depuis l’accueil.', '`Fiche` peut être ouverte **avec ou sans** produit. Sans produit, elle affiche `Aucun produit`.', [['App.js', `
import { Button, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

const Stack = createStackNavigator();

function HomeScreen({ navigation }) {
  return (
    <View>
      <Button title="Produit 7" onPress={() => navigation.navigate('Fiche', { id: 7 })} />
      <Button title="Fiche vide" onPress={() => navigation.navigate('Fiche')} />
    </View>
  );
}

function FicheScreen({ route }) {
  const id = route.params.id;
  return <Text>{id ? 'Produit numéro ' + id : 'Aucun produit'}</Text>;
}
${nav('        <Stack.Screen name="Home" component={HomeScreen} />\n        <Stack.Screen name="Fiche" component={FicheScreen} />')}`, false, `
import { Button, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

const Stack = createStackNavigator();

function HomeScreen({ navigation }) {
  return (
    <View>
      <Button title="Produit 7" onPress={() => navigation.navigate('Fiche', { id: 7 })} />
      <Button title="Fiche vide" onPress={() => navigation.navigate('Fiche')} />
    </View>
  );
}

function FicheScreen({ route }) {
  const id = route.params?.id;
  return <Text>{id ? 'Produit numéro ' + id : 'Aucun produit'}</Text>;
}
${nav('        <Stack.Screen name="Home" component={HomeScreen} />\n        <Stack.Screen name="Fiche" component={FicheScreen} />')}`]], [['Avec un produit', 'tap Produit 7', 'voir Produit numéro 7'], ['Sans produit', 'tap Fiche vide', 'voir Aucun produit']], {}, 'Sans paramètres, `route.params` vaut `undefined`. `?.` rend `undefined` au lieu de planter.'],
  ['bug-etat', 'redux', 2, 'Le panier qui s’évapore', 'On change de thème, et le panier disparaît.', 'Changer le thème ne doit **rien** changer d’autre.', [['App.js', `
import { Button, Text, View } from 'react-native';
import { createStore } from 'redux';
import { Provider, useDispatch, useSelector } from 'react-redux';

const initialState = { panier: ['Brik', 'Ojja'], theme: 'clair' };

function reducer(state = initialState, action) {
  switch (action.type) {
    case 'SET_THEME':
      return { theme: action.payload };
    default:
      return state;
  }
}
const store = createStore(reducer);

function Ecran() {
  const panier = useSelector((state) => state.panier);
  const theme = useSelector((state) => state.theme);
  const dispatch = useDispatch();
  return (
    <View>
      <Text>Thème {theme}, {panier ? panier.length : 'plus de'} plat(s)</Text>
      <Button title="Sombre" onPress={() => dispatch({ type: 'SET_THEME', payload: 'sombre' })} />
    </View>
  );
}

export default function App() {
  return <Provider store={store}><Ecran /></Provider>;
}
`, false, `
import { Button, Text, View } from 'react-native';
import { createStore } from 'redux';
import { Provider, useDispatch, useSelector } from 'react-redux';

const initialState = { panier: ['Brik', 'Ojja'], theme: 'clair' };

function reducer(state = initialState, action) {
  switch (action.type) {
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    default:
      return state;
  }
}
const store = createStore(reducer);

function Ecran() {
  const panier = useSelector((state) => state.panier);
  const theme = useSelector((state) => state.theme);
  const dispatch = useDispatch();
  return (
    <View>
      <Text>Thème {theme}, {panier ? panier.length : 'plus de'} plat(s)</Text>
      <Button title="Sombre" onPress={() => dispatch({ type: 'SET_THEME', payload: 'sombre' })} />
    </View>
  );
}

export default function App() {
  return <Provider store={store}><Ecran /></Provider>;
}
`]], [['Au départ', 'voir Thème clair, 2 plat(s)'], ['Après le changement, le panier est toujours là', 'tap Sombre', 'voir Thème sombre, 2 plat(s)']], {}, 'Le reducer renvoie le **nouvel état entier**. Sans `...state`, tout ce qu’on n’écrit pas disparaît.'],
].map(([id, chap, s, titre, resume, enonce, fichiers, essais, x, lecon]) => X(id, chap, s, titre, resume, enonce, fichiers, essais, { ...x, lecon, bug: true, indices: [] })),
];
