@@chap Série de révision | Énoncé et corrigé | Trois exercices : écrire un XML, compléter un XSD, compléter un contrôleur.

## Exercice 1 : écrire un document XML

On veut représenter des destinations de voyage. Une destination est caractérisée par le **pays** et la **ville**. Elle a un ensemble de **points d'intérêt** (au moins 2) ; un point d'intérêt a un attribut **type**. Elle possède une section **info_voyage** avec la liste des **moyens de transport** possibles (au moins 2) ; cette section a les attributs **meilleur_saison** et **coût_moyen**. La destination a les attributs **id** et **continent**. Proposer une structuration XML avec des exemples.

```snip destination.xml Corrigé proposé
```

| Phrase de l'énoncé | Traduction |
|---|---|
| « est caractérisée par » | des éléments enfants : `pays`, `ville` |
| « un ensemble de… (au moins 2) » | un élément qui regroupe, avec **deux** enfants ou plus |
| « a un attribut », « possède les attributs » | des attributs, dans la balise ouvrante |

> [!note] Plusieurs réponses sont justes
> Les noms et le regroupement sont libres. Ce qui compte : une seule racine, les attributs au bon endroit, au moins deux points d'intérêt et deux transports. Pour plusieurs destinations, on enveloppe le tout dans `<destinations>`.

@@break

## Exercice 2 : compléter le schéma des recettes

```trou recettes.xsd recettes.xsd, à compléter
```

@@break

```plein recettes.xsd Corrigé
```

> [!piege] Deux fautes dans le sujet
> `use="reqired"` doit être `required`, et `xs:Integer` doit être `xs:integer` : les types prédéfinis commencent par une minuscule. Avec la première, `xmllint` refuse le schéma : *The value 'reqired' is not valid*.

**`simpleContent`** sert pour un élément qui contient du **texte et un attribut** : `<ingrédient quantité="500 g">semoule</ingrédient>`. `extension base="xs:string"` signifie « du texte, auquel j'ajoute… ».

@@break

## Exercice 3 : compléter le contrôleur des inscriptions

| Action | Requête |
|---|---|
| Inscrire un étudiant | `POST http://localhost:8080/InstitutREST/Inscription/Etudiant` |
| Lister les inscrits | `GET http://localhost:8080/InstitutREST/Inscription/Etudiant` |
| Récupérer par identifiant | `GET http://localhost:8080/InstitutREST/Inscription/Etudiant/{id}` |
| Supprimer | `DELETE http://localhost:8080/InstitutREST/Inscription/Etudiant/{id}` |
| Chercher par nom et e-mail | `GET http://localhost:8080/InstitutREST/Inscription/Etudiant/{nom}/{email}` |

```trou EtudiantController.java L'entité Etudiant existe déjà
```

@@break

```plein EtudiantController.java Corrigé
```

```snip EtudiantRepository.java Le repository qui va avec
```

> [!piege] Question 3 : `findById` ou `findEtudiantById` ?
> La réponse attendue est sans doute **`findById`**. En vrai, `findById` renvoie un `Optional<Etudiant>` et la méthode doit renvoyer un `Etudiant` : cela ne compile pas. Deux solutions : `repo.findById(id).orElse(null)`, ou une méthode `findEtudiantById` ajoutée au repository, comme ici. À l'examen, écrire `findById` et noter « + `.orElse(null)` » à côté.

- Questions 1 et 2 : l'URL est exactement celle de la classe, donc l'annotation n'a **pas de parenthèses**.
- L'attribut `repo` du sujet n'a pas d'`@Autowired` : sans lui, `repo` vaut `null` et chaque appel échoue.
- `/{id}` et `/{nom}/{email}` ne se confondent pas : l'un a un morceau, l'autre en a deux.
