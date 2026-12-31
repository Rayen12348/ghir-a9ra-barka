@@chap Méthode | Répondre aux trois questions de l'examen | Des recettes à appliquer sans réfléchir le jour J.

## 1. Compléter un schéma XSD

> [!retenir] La recette
> 1. Repérer un trou avec **`name="…"` et un type `xs:`** (ou un type terminé par `Type`) : c'est **`element`**.
> 2. Le trou juste **à l'intérieur** d'un élément sans type : **`complexType`**. Le trou à l'intérieur d'un `complexType` : **`sequence`**.
> 3. Un trou au **niveau de la racine** avec un `name="…Type"` : **`complexType`**.
> 4. Un trou suivi de `="0"`, `="1"` ou `="unbounded"` : **`minOccurs`** ou **`maxOccurs`**. Suivi de `="required"` : **`use`**.
> 5. Chaque balise fermante **recopie** l'ouvrante : `</xs:sequence>`. Ces trous comptent aussi.

L'**indentation** du sujet aide : une balise fermante est alignée avec son ouvrante. Si un nom de type manque (`name="____"`), on le trouve là où il est utilisé : `type="recetteType"`.

## 2. Corriger un document XML

Lire le document **deux fois**, avec une question différente à chaque passage.

| Passage | Question | Ce qu'on cherche |
|---|---|---|
| **1. Bien formé** | une machine peut-elle le lire ? | prologue, guillemets, balises fermées, majuscules entre l'ouvrante et la fermante, `&` et `<`, racine unique |
| **2. Valide** | respecte-t-il le schéma ? | noms exacts, ordre, éléments manquants, dates `AAAA-MM-JJ`, point décimal, nom du fichier `.xsd` |

> [!retenir] Comment rédiger
> Une ligne par faute : **l'extrait faux**, puis **l'extrait corrigé**, puis la raison en trois mots. Si la question dit seulement « bien formé », on donne d'abord ces fautes-là, puis on ajoute les autres dans une liste à part.

## 3. Compléter un contrôleur

> [!retenir] La recette, pour chaque URL
> 1. **La classe** : `@RestController`, puis `@RequestMapping` avec le **début commun** de toutes les URL (`/comptes`).
> 2. **La méthode HTTP** du sujet donne l'annotation : GET, `@GetMapping` ; POST, `@PostMapping`…
> 3. **Le chemin** : on recopie la suite de l'URL, **sans** le début commun, **avec** les accolades.
> 4. **Les paramètres** : nom entre accolades, `@PathVariable` ; objet entier, `@RequestBody`.
> 5. **Le repository** : traduire la phrase du commentaire avec le tableau JPA donné.

Exemple avec `GET /comptes/solde-between/{min}/{max}`, « solde compris entre deux montants » :

| Morceau | Réponse |
|---|---|
| GET | `@GetMapping` |
| la suite de l'URL | `"/solde-between/{min}/{max}"` |
| deux valeurs entre accolades | `@PathVariable double min, @PathVariable double max` |
| attribut `solde`, « compris entre » | `findBySoldeBetween(min, max)` |

> [!piege] La barre oblique
> Regarder si le `/` est **déjà imprimé** dans le trou. Dans `@____("/____")`, on écrit `add`. Dans `@____("____")`, on écrit `/add`. L'examen de janvier utilise les deux formes.

## Gérer 1 h 30

| Temps | À faire |
|---|---|
| 5 min | lire tout le sujet, noter les attributs de l'entité que les phrases laissent deviner |
| 25 min | le XSD, en écrivant les réponses **numérotées, dans l'ordre** |
| 15 min | les fautes du XML |
| 35 min | le contrôleur, URL par URL |
| 10 min | relire : guillemets, accolades, majuscules, nombre de paramètres |
