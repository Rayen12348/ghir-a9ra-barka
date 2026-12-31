@@chap Examen blanc 1 | La bibliothèque | 1 h 30 · sans documents · 20 points. Sujet d'entraînement, même modèle que janvier 2026.

## Exercice 1 : XML (8 points)

**1. Compléter le schéma** « library.xsd ». Un livre peut n'avoir aucun exemplaire enregistré. **(5 pts)**

```trou b1_biblio.xsd library.xsd
```

@@break

**2. Corriger ce document** pour qu'il soit bien formé et valide par rapport à « library.xsd ». **(3 pts)**

```trou b1_biblio.xml
```

## Exercice 2 : REST (12 points)

L'entité `Livre` a les attributs `isbn` (String, clé), `titre`, `auteur`, `prix` (double), `datePublication` (Date) et `disponible` (boolean). Compléter le contrôleur pour les URI suivantes :

| | Méthode | URI |
|---|---|---|
| a | POST | `http://localhost:9090/livres/add` |
| b | GET | `http://localhost:9090/livres/auteur/{nom}` |
| c | GET | `http://localhost:9090/livres/all/titre-asc` |
| d | GET | `http://localhost:9090/livres/auteur/{nom}/prix-max/{prix}` |
| e | DELETE | `http://localhost:9090/livres/delete-after/{date}` |
| f | GET | `http://localhost:9090/livres/published-between/{start}/{end}` |
| g | GET | `http://localhost:9090/livres/titre-start/{prefixe}` |
| h | GET | `http://localhost:9090/livres/disponibles` |
| i | PUT | `http://localhost:9090/livres/update-prix/{isbn}/{prix}` |

@@break

```trou LivreController.java LivreController.java
```

@@chap Examen blanc 2 | L'aéroport | 1 h 30 · sans documents · 20 points. Un cran plus difficile : énumération, texte avec attribut, porte absente.

## Exercice 1 : XML (8 points)

**1. Compléter le schéma** « vols.xsd ». L'état d'un vol ne peut prendre que trois valeurs, et la remarque est facultative. **(5 pts)**

```trou b2_vols.xsd vols.xsd
```

@@break

**2. Corriger ce document** pour qu'il soit bien formé et valide par rapport à « vols.xsd ». **(3 pts)**

```trou b2_vols.xml
```

## Exercice 2 : REST (12 points)

L'entité `Vol` a les attributs `numero` (String, clé), `compagnie`, `depart`, `arrivee`, `prix` (double), `porte` (String, peut être absente) et `annule` (boolean). Compléter le contrôleur :

| | Méthode | URI |
|---|---|---|
| a | POST | `http://localhost:9090/vols/add` |
| b | GET | `http://localhost:9090/vols/numero/{numero}` |
| c | GET | `http://localhost:9090/vols/trajet/{depart}/{arrivee}` |
| d | GET | `http://localhost:9090/vols/depart/{ville}/prix-asc` |
| e | GET | `http://localhost:9090/vols/count/{compagnie}` |
| f | GET | `http://localhost:9090/vols/moins-cher/{prix}` |
| g | GET | `http://localhost:9090/vols/sans-porte` |
| h | DELETE | `http://localhost:9090/vols/annules` |
| i | PUT | `http://localhost:9090/vols/update/{numero}` |

@@break

```trou VolController.java VolController.java
```

@@chap Examen blanc 3 | Tout écrire soi-même | 1 h 30 · sans documents · 20 points. Presque plus de trous : si celui-ci passe, l'examen passera.

## Exercice 1 : XML et JSON (8 points)

**1.** Écrire un document XML **valide** pour ce schéma, avec **deux matchs** : un joué, un reporté. **(3 pts)**

```snip b3_tournoi.xsd tournoi.xsd
```

**2.** Écrire le schéma XML de ce document. Contraintes : au moins un stage ; `ref` et `niveau` obligatoires ; `niveau` vaut `licence` ou `master` ; `debut` facultatif ; une ou plusieurs compétences ; la durée est un entier. **(3 pts)**

```snip b3_stage.xml stages.xml
```

@@break

**3.** Ce document JSON contient **sept** erreurs. Les corriger. **(2 pts)**

```trou b3_film.json
```

## Exercice 2 : REST (12 points)

Un hôtel gère ses réservations. L'entité `Reservation` a les attributs `id` (Integer, généré par la base), `client` (String), `chambre` (int), `montant` (double), `arrivee` (Date) et `payee` (boolean). La base des URL est `http://localhost:9090/reservations`.

**1.** Compléter le tableau, avec des URI dans le style REST. **(4 pts)**

```tableau
Action | Méthode HTTP | URI complète | Annotation Spring
Ajouter une réservation | | |
Lire toutes les réservations | | |
Lire une réservation | | |
Modifier une réservation | | |
Annuler une réservation | | |
```

**2.** Écrire la classe `ReservationController` complète pour ces cinq actions. **(5 pts)**

**3.** Écrire l'interface `ReservationRepository` avec trois méthodes : **(3 pts)**

- les réservations **non payées** d'une chambre donnée ;
- les réservations dont l'arrivée est **après** une date, triées de la plus proche à la plus lointaine ;
- avec **`@Query`** et des paramètres nommés : les réservations d'un client dont le montant est strictement supérieur à une valeur.
