@@chap Examen 2026 | Le sujet du 13 janvier 2026 | GLSI 3 · 1 h 30 · documents non autorisés. À faire sur papier avant de lire le corrigé.

## Exercice 1 : XML (8 points)

**1. Compléter le schéma** « orders.xsd » avec les informations manquantes. Noter les réponses par ordre sur la feuille. **(5 pts)**

```trou ex_orders.xsd orders.xsd
```

@@break

**2. Corriger ce document** pour qu'il soit bien formé. **(3 pts)**

```trou ex_orders.xml
```

## Exercice 2 : REST (12 points)

Une API REST gère les comptes d'une banque avec les URI suivantes :

| | Méthode | URI |
|---|---|---|
| a | POST | `http://localhost:9090/comptes/add` |
| b | GET | `http://localhost:9090/comptes/titulaire/{nom}` |
| c | GET | `http://localhost:9090/comptes/all/solde-desc` |
| d | GET | `http://localhost:9090/comptes/titulaire/{nom}/solde-min/{solde}` |
| e | DELETE | `http://localhost:9090/comptes/delete-before/{date}` |
| f | GET | `http://localhost:9090/comptes/created-between/{start}/{end}` |
| g | GET | `http://localhost:9090/comptes/solde-between/{min}/{max}` |
| h | GET | `http://localhost:9090/comptes/description-search/{keyword}` |
| i | PUT | `http://localhost:9090/comptes/update-solde/{numCompte}/{solde}` |

@@break

L'entité `Compte` et le repository `CompteRepository` existent déjà. Compléter le contrôleur (réponses par ordre). *Le tableau des mots-clés JPA est fourni avec le sujet : voir la synthèse de ce guide.*


```trou CompteController.java CompteController.java
```

@@chap Corrigé 2026 | Le corrigé de l'examen | Proposé par ce guide, code exécuté et documents validés. Ce n'est pas le corrigé officiel.

## Exercice 1.1 : le schéma

```plein ex_orders.xsd orders.xsd complété
```

> [!piege] Une faute dans le sujet
> La deuxième ligne du sujet contient `xmlns:xs:"http…"`. Il faut un **signe égal** : `xmlns:xs="http…"`. Avec les deux points, `xmllint` ne peut même pas lire le fichier.

Trois sortes de trous seulement : `element` quand il y a un nom et un type, `complexType` et `sequence` pour emboîter, `minOccurs` et `maxOccurs` pour compter. Ici `minOccurs="0"` permet une liste de commandes **vide**, alors qu'une commande a **au moins un** article.

@@break

## Exercice 1.2 : le document corrigé

**Les fautes de forme**, demandées par la question :

| N° | Faute | Correction | Raison |
|---|---|---|---|
| 1 | `"version"=1.0 "encoding"=utf-8` | `version="1.0" encoding="utf-8"` | les guillemets entourent la valeur, pas le nom |
| 2 | `<order "OrderID"=ORD001>` | `<Order OrderID="ORD001">` | même faute |
| 3 | `<Status>…</status>` | `</Status>` | majuscules différentes |
| 4 | `<Customer "CustomerID"=CUST01>` | `CustomerID="CUST01"` | même faute que 1 |
| 5 | `<Order "OrderID"=ORD002>` | `OrderID="ORD002"` | même faute que 1 |

**Les fautes par rapport au schéma**, à ajouter pour que le document soit aussi **valide** :

| N° | Faute | Correction |
|---|---|---|
| 6 | `<order>…</order>` | `<Order>…</Order>` |
| 7 | `<item>…</item>` | `<Item>…</Item>` |
| 8 | `<Unitprice>` | `<UnitPrice>` |
| 9 | pas de `<Phone>` pour John Doe | l'ajouter après `Email` |
| 10 | `2025/04/10` | `2025-04-10` |
| 11 | pas de `<Quantity>` pour Keyboard | l'ajouter entre `ProductName` et `UnitPrice` |
| 12 | `document.xsd` | `orders.xsd`, le nom donné à la question 1 |

> [!plus] Une incohérence que le schéma ne voit pas
> La commande ORD002 annonce un total de 300.00, mais ses articles font 300 + 50 = 350. Un schéma vérifie la **structure**, pas les calculs.

@@break

```plein ex_orders.xml Le document bien formé et valide (téléphone et quantité inventés)
```

@@break

## Exercice 2 : le contrôleur

```plein CompteController.java CompteController.java complété
```

> [!plus] Quelle classe Date ?
> Avec `java.sql.Date`, l'URL `/delete-before/2025-01-01` fonctionne. Avec `java.util.Date`, la réponse est **400**, sauf si on ajoute `@DateTimeFormat(iso = DateTimeFormat.ISO.DATE)` au paramètre. Le sujet ne précise pas l'import : l'indiquer sur la copie est un plus.

@@break

## Comprendre chaque réponse

| | Mots de l'énoncé | Méthode du repository | Variantes et pièges |
|---|---|---|---|
| a | ajouter | `save` | `@RequestBody` : on reçoit un compte entier |
| b | d'un client donné (titulaire) | `findByTitulaire` | l'URL dit `{nom}`, mais l'attribut est `titulaire` |
| c | tous, solde décroissant | `findAllByOrderBySoldeDesc` | `findByOrderBySoldeDesc` marche aussi ; sans `By`, l'application ne démarre pas |
| d | d'un client, solde >= valeur | `findByTitulaireAndSoldeGreaterThanEqual` | l'ordre des attributs suit l'ordre `(nom, solde)` |
| e | dernier mouvement < date | `deleteByDateDernierMouvementBefore` | `LessThan` marche aussi ; demande `@Transactional` |
| f | créés entre deux dates | `findByDateCreationBetween` | le nombre est calculé par `comptes.size()` |
| g | solde compris entre | `findBySoldeBetween` | bornes **incluses** |
| h | la description contient | `findByDescriptionContaining` | pas `Like`, qui demanderait d'ajouter les `%` soi-même |
| i | par numéro, nouveau solde | `findByNumCompte`, puis `save` | pas `findById` : il renvoie un `Optional`, or la suite teste `null` |

> [!note] Les noms des attributs sont supposés
> Le sujet ne montre pas l'entité `Compte`. Les noms `titulaire`, `solde`, `description`, `dateCreation`, `dateDernierMouvement` et `numCompte` sont déduits des commentaires. Écrire en haut de sa copie les attributs supposés évite toute discussion.

```snip CompteRepository.java Le repository supposé par le sujet
```

> [!essai] Ce que l'application répond
> Avec trois comptes (Salah 500 et 2500, Amira 1200) : `/titulaire/Salah/solde-min/500` renvoie les **deux** comptes de Salah, `/created-between/2025-01-01/2025-12-31` renvoie **2**, `/solde-between/1000/3000` renvoie **2 comptes**, et `PUT /update-solde/C1/999.5` renvoie le compte avec son nouveau solde.
