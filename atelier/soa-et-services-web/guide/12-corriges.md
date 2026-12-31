@@chap Corrigés | Les trois examens blancs | Documents validés et code exécuté. Se noter honnêtement, puis relire le chapitre des points perdus.

## Corrigé de l'examen blanc 1

```plein b1_biblio.xsd library.xsd
```

`minOccurs="0"` sur `Copies` traduit « peut n'avoir aucun exemplaire enregistré ». Les types `BookType`, `AuthorType`, `CopiesType` et `CopyType` se lisent là où ils sont utilisés.

@@break

```plein b1_biblio.xml Le document corrigé
```

| Faute | Sorte | Raison |
|---|---|---|
| `encoding` avant `version` | forme | l'ordre du prologue est imposé |
| `ISBN=978-1` | forme | valeur sans guillemets |
| `Java & XML` | forme | `&` s'écrit `&amp;` |
| `<Author><Name>…</Author>…</Name>` | forme | balises qui se chevauchent |
| `12-05-2021` | schéma | `xs:date` : année-mois-jour |
| `45,90` | schéma | `xs:decimal` : un point |
| `number="un"` | schéma | `xs:integer` |
| `oui` | schéma | `xs:boolean` : `true` ou `false` |
| `<book>` | schéma | la casse : `Book` |
| `Price` avant `PublishedDate` | schéma | `sequence` impose l'ordre |

@@break

```plein LivreController.java LivreController.java
```

> [!piege] Les différences avec janvier 2026
> **c** : l'ordre croissant est `Asc`. **d** : « maximum » donne `LessThanEqual`. **f** : la méthode renvoie directement un nombre, donc `countBy`, sans passer par une liste. **h** : `findByDisponibleTrue` n'a **aucun** paramètre. **i** : le trou contient déjà les guillemets mais **pas** la barre oblique.

@@break

```snip LivreRepository.java Le repository correspondant
```

## Corrigé de l'examen blanc 2

```plein b2_vols.xsd vols.xsd
```

> [!retenir] Deux motifs à reconnaître
> **Valeurs imposées** : `simpleType`, `restriction`, `enumeration`. **Texte + attribut** : `complexType`, `simpleContent`, `extension`, `attribute`.

@@break

```plein b2_vols.xml Le document corrigé
```

| Faute | Sorte | Raison |
|---|---|---|
| `</Arrivee>` | forme | casse différente |
| `< 1 h` dans le texte | forme | `<` s'écrit `&lt;` |
| `heure=09:15:00` | forme | valeur sans guillemets |
| `<vols/>` à la fin | forme | deux racines |
| `numero="512"` | schéma | un `xs:ID` ne commence pas par un chiffre |
| `8h30` | schéma | `xs:time` : `08:30:00` |
| `en retard` | schéma | pas dans l'énumération |
| `TU512` répété | schéma | un `xs:ID` est unique |
| `etat` avant `arrivee` | schéma | `sequence` impose l'ordre |

@@break

```plein VolController.java VolController.java
```

- **b** : `findById` renvoie un `Optional`, d'où `.orElse(null)`.
- **d** : le paramètre Java s'appelle `v` et l'URL dit `{ville}`. Les noms sont différents, donc il faut `@PathVariable("ville")`.
- **i** : un PUT avec un objet entier. L'identifiant vient de l'URL, l'objet vient du corps.

@@break

```snip VolRepository.java Le repository correspondant
```

## Corrigé de l'examen blanc 3

**Exercice 1.1** : `choice` impose **soit** `score`, **soit** `reporte`, et il faut exactement deux équipes par match.

```snip b3_tournoi.xml
```

@@break

**Exercice 1.2** : le schéma des stages.

```snip b3_stage.xsd stages.xsd
```

**Exercice 1.3** : le JSON corrigé.

```plein b3_film.json
```

Les sept erreurs : chaîne entre apostrophes, clé sans guillemets, virgule décimale, `True` en majuscule, virgule oubliée entre deux acteurs, virgule finale avant `}`, tableau fermé par `}`.

@@break

**Exercice 2.1** : cinq actions, deux URI.

| Action | Méthode | URI complète | Annotation |
|---|---|---|---|
| Ajouter | POST | `http://localhost:9090/reservations` | `@PostMapping` |
| Lire toutes | GET | `http://localhost:9090/reservations` | `@GetMapping` |
| Lire une | GET | `http://localhost:9090/reservations/{id}` | `@GetMapping("/{id}")` |
| Modifier | PUT | `http://localhost:9090/reservations/{id}` | `@PutMapping("/{id}")` |
| Annuler | DELETE | `http://localhost:9090/reservations/{id}` | `@DeleteMapping("/{id}")` |

**Exercice 2.2**

```snip ReservationController.java ReservationController.java
```

**Exercice 2.3**

```snip ReservationRepository.java ReservationRepository.java
```
