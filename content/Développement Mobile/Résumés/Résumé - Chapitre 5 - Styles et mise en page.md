---
date: 2026-12-25
ordre: 5
tags: [react-native, resume, styles, stylesheet, flexbox, flexdirection, justifycontent, alignitems, flexwrap, position]
---
# Résumé — Chapitre 5 : styles et mise en page (Flexbox, StyleSheet)

Support : [[Chapitre 5 - Styles et mise en page (Flexbox, StyleSheet).pdf]] (41 diapositives) · Mme Waderni Sajida · ISIMa · fiche : [[Cheat sheet - React Native]] · avant : [[Résumé - Chapitre 2 - Composants de base]]

Le chapitre 2 donnait les briques (`View`, `Text`, `Image`). Celui-ci explique comment les **habiller** (la prop `style`), leur donner une **taille**, puis les **ranger** sur l'écran avec **Flexbox**.

> [!abstract] L'idée du chapitre en une phrase
> Le **conteneur** choisit une direction (`flexDirection`), puis répartit ses enfants le long de cet axe (`justifyContent`) et en travers (`alignItems`).

## Le chapitre en un coup d'œil

```mermaid
flowchart LR
  S["Habiller<br/>style, StyleSheet"] --> D["Dimensionner<br/>fixe, flex, pourcentage"] --> F["Ranger<br/>Flexbox"] --> P["Décaler<br/>position"]
```

| Diapositives | Thème |
|---|---|
| 2 à 4 | la prop `style`, `StyleSheet.create`, tableaux de styles |
| 5 à 10 | hauteur et largeur : fixes, `flex`, pourcentages |
| 11 à 18 | Flexbox : `flex`, `flexDirection`, sens de lecture |
| 19 à 28 | `justifyContent`, `alignItems`, `alignContent` |
| 29 à 35 | `flexWrap`, `flexBasis`, `flexGrow`, `flexShrink`, `gap` |
| 36 à 41 | `width` et `height`, `position`, bloc conteneur |

## 1. Le style

*Diapositives 2 à 4*

- Tous les composants de base acceptent une prop **`style`**.
- Les noms et les valeurs suivent en général le CSS, mais les noms sont en **camelCase** : `backgroundColor` au lieu de `background-color`.
- La valeur est un **objet JavaScript**, ou un **tableau** d'objets.
- Quand un composant grossit, on regroupe les styles avec **`StyleSheet.create`**.

```jsx
const LotsOfStyles = () => (
  <View style={styles.container}>
    <Text style={styles.red}>just red</Text>
    <Text style={styles.bigBlue}>just bigBlue</Text>
    <Text style={[styles.bigBlue, styles.red]}>bigBlue, then red</Text>
    <Text style={[styles.red, styles.bigBlue]}>red, then bigBlue</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { marginTop: 50 },
  bigBlue: { color: 'blue', fontWeight: 'bold', fontSize: 30 },
  red: { color: 'red' },
});
```

> [!important] Dans un tableau, le dernier style a la priorité
> Les styles s'additionnent ; seules les propriétés en **conflit** sont remplacées. `[bigBlue, red]` donne un texte gros, gras et **rouge** ; `[red, bigBlue]` un texte gros, gras et **bleu**.

![[mob-ch5-tableau-de-styles.png]]

Un composant peut aussi accepter une prop `style` et la transmettre à ses sous-composants : les styles « cascadent » alors comme en CSS.

> [!note] Différences avec le web
> La **zone tactile** ne dépasse jamais les limites de la vue parente et, sur **Android**, la **marge négative** n'est pas prise en charge.

## 2. Hauteur et largeur

*Diapositives 5 à 10, 36 et 37*

![[mob-ch5-dimensions.png]]

| Façon | Écriture | À savoir |
|---|---|---|
| **fixe** | `width: 50, height: 50` | sans unité : pixels indépendants de la densité |
| **flex** | `flex: 1` | remplit l'espace disponible, partagé entre frères |
| **pourcentage** | `width: '66%'` | une chaîne ; part du parent |
| `auto` (défaut) | rien à écrire | calculé d'après le contenu |

> [!example] Le calcul de `flex`
> Trois frères avec `flex: 1`, `flex: 2`, `flex: 3` : 1 + 2 + 3 = 6. Ils prennent **1/6**, **2/6** et **3/6** de l'espace.

> [!warning] Le parent doit avoir une taille
> `flex` et les pourcentages se calculent à partir du parent. Si le parent n'a ni taille fixe ni `flex`, sa hauteur vaut 0 et les enfants en `flex` sont **invisibles**.

## 3. La direction et les axes

*Diapositives 13 à 18*

> [!definition] flexDirection
> La direction dans laquelle les enfants sont disposés : c'est l'**axe principal**. L'**axe transversal** lui est perpendiculaire.

![[mob-ch5-axes.png]]

| Valeur | Les enfants vont |
|---|---|
| `column` (**défaut**) | de haut en bas |
| `row` | de gauche à droite |
| `column-reverse` | de bas en haut |
| `row-reverse` | de droite à gauche |

**Sens de lecture** (`direction`) : `ltr` par défaut, `start` est à gauche et `end` à droite ; en `rtl`, c'est l'inverse.

## 4. justifyContent : l'axe principal

*Diapositives 19 à 23*

![[mob-ch5-justify-content.png]]

| Valeur | Effet |
|---|---|
| `flex-start` (**défaut**) | groupés au début |
| `flex-end` | groupés à la fin |
| `center` | groupés au centre |
| `space-between` | espace **entre** les enfants, rien aux extrémités |
| `space-around` | espace **autour** de chacun : demi-espace aux extrémités |
| `space-evenly` | espaces **tous égaux**, extrémités comprises |

## 5. alignItems : l'axe transversal

*Diapositives 24 et 25*

![[mob-ch5-align-items.png]]

| Valeur | Effet |
|---|---|
| `stretch` (**défaut**) | étire les enfants **sans taille fixée** sur cet axe |
| `flex-start`, `flex-end`, `center` | au début, à la fin, au centre |
| `baseline` | alignés sur la ligne de base de leur texte |

> [!warning] L'erreur la plus fréquente
> `justifyContent` n'est pas « l'horizontal » et `alignItems` « le vertical » : tout dépend de la direction. En `column`, `justifyContent` agit **verticalement** ; en `row`, il agit **horizontalement**.

## 6. Plusieurs lignes : flexWrap et alignContent

*Diapositives 26 à 30*

- `flexWrap: 'nowrap'` (**défaut**) : une seule ligne ; `'wrap'` : les éléments en trop passent à la ligne.
- `alignContent` répartit les **lignes** sur l'axe transversal. Il n'agit que si `flexWrap` a créé plusieurs lignes.

![[mob-ch5-align-content.png]]

Le défaut est `flex-start`. Les autres valeurs : `flex-end`, `stretch`, `center`, `space-between`, `space-around`, `space-evenly`.

## 7. flexBasis, flexGrow, flexShrink

*Diapositives 31 à 33*

| Propriété | Rôle | Défaut |
|---|---|---|
| `flexBasis` | taille de départ sur l'axe principal (la largeur en `row`, la hauteur en `column`) | `auto` |
| `flexGrow` | part de l'espace **restant** à prendre | 0 |
| `flexShrink` | part à céder quand les enfants **débordent** | 0 (1 sur le web) |

![[mob-ch5-grow-shrink.png]]

> [!example] Premier cas du dessin
> Conteneur de 400, tailles de départ 100, 50 et 50 : il reste **200**. Avec `flexGrow` 0, 1 et 3, il y a 4 parts de 50 : les enfants mesurent **100**, **100** et **200**.

## 8. gap

*Diapositives 34 et 35*

`rowGap` règle l'espace entre les **lignes**, `columnGap` entre les **colonnes**, et `gap` les deux à la fois. Rien n'est ajouté sur les bords extérieurs.

## 9. La position

*Diapositives 38 à 41*

![[mob-ch5-position.png]]

| Valeur | Effet |
|---|---|
| `relative` (**défaut**) | placé normalement, puis **décalé** par `top`, `right`, `bottom`, `left` ; les frères ne bougent pas |
| `absolute` | **sort du flux** ; placé par rapport à son bloc conteneur |
| `static` | placé normalement, **ignore** `top`, `left`… ; nouvelle architecture seulement |

> [!definition] Bloc conteneur (*containing block*)
> L'ancêtre qui sert de référence à la position et aux pourcentages. Pour `relative` et `static` : le **parent**. Pour `absolute` : l'ancêtre le **plus proche** dont la position n'est pas `static`, ou qui a un `transform`.

Exemple du cours : dans un bloc conteneur de 100 de large, `width: '50%'` donne 50.

## Questions de révision

1. Quelle est la couleur d'un texte stylé par `[{ color: 'blue' }, { color: 'red' }]` ?
2. Quelle est la valeur par défaut de `flexDirection` ? de `alignItems` ? de `flexWrap` ?
3. Comment centrer un élément au milieu de l'écran ?
4. Dans une rangée de 200, trois boîtes de 40 : quel espace y a-t-il au bord avec `space-between`, `space-around` et `space-evenly` ?
5. Quand `alignContent` n'a-t-il aucun effet ?
6. Quelle est la différence entre `relative` et `absolute` pour les frères de l'élément ?
7. Comment placer un bouton rond en bas à droite, par-dessus une liste ?

> [!question]- Réponses
> 1. **Rouge** : le dernier du tableau gagne.
> 2. `column`, `stretch`, `nowrap`.
> 3. Sur le conteneur : `flex: 1, justifyContent: 'center', alignItems: 'center'`.
> 4. Il reste 80. **0** ; 80 / 6 = **13,3** ; 80 / 4 = **20**.
> 5. Quand tout tient sur **une seule ligne**, ou que `flexWrap` vaut `nowrap`.
> 6. `relative` : sa place est gardée. `absolute` : ils se placent comme s'il n'existait pas.
> 7. `position: 'absolute', right: 20, bottom: 20`, avec une largeur, une hauteur et un `borderRadius` égal à la moitié.

## À retenir

> [!abstract] Résumé
> - `style` accepte un objet ou un tableau ; **le dernier gagne** ; noms en camelCase ; tailles sans unité.
> - Trois façons de dimensionner : **fixe**, **flex** (on additionne les parts), **pourcentage**.
> - `flexDirection` fixe l'axe principal, `column` par défaut.
> - `justifyContent` : axe **principal**. `alignItems` : axe **transversal**. `alignContent` : les **lignes**.
> - `flexGrow` partage le vide, `flexShrink` partage le débordement ; les deux valent 0 par défaut.
> - `relative` garde sa place, `absolute` sort du flux.

Pour s'entraîner : [[Développement mobile - Guide complet.pdf]] (méthode p. 23, QCM p. 25, examens blancs p. 29).
