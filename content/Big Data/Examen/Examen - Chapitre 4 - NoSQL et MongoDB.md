---
date: 2026-12-19
ordre: 1
tags: [big-data, examen, nosql, mongodb, cap, partitionnement, replication, index]
---
# Examen — Chapitre 4 : NoSQL, distribution et MongoDB

Cours : [[Chapitre 4 - NoSQL, modèles, distribution et MongoDB.pdf]] · résumé : [[Résumé - Chapitre 4 - NoSQL et MongoDB]]

> [!info] Les conditions
> **Durée : 1 h 30.** Calculatrice autorisée, documents interdits. Faire l'examen **sans ouvrir les réponses**, puis se corriger.
> - Partie A, QCM : 18 questions × 0,5 = **9 points**. Une seule bonne réponse.
> - Partie B, exercices : **11 points** (2 + 3 + 1 + 5).
>
> Toutes les sorties MongoDB des corrigés ont été obtenues en exécutant les commandes (MongoDB 8.3, mongosh).

## Partie A : QCM (9 points)

**1.** Un service doit répondre à **une** lecture de session en moins de 5 ms. Ce critère est :
- a) le débit
- b) la latence
- c) le volume
- d) la disponibilité

> [!question]- Réponse
> **b.** La latence est le temps de réponse d'**une** requête ; le débit compte les opérations par seconde ; le volume, les données conservées (diapositive 242b).

**2.** Dans ACID, l'**atomicité** garantit que :
- a) les transactions simultanées ne se voient pas
- b) les changements validés restent conservés après une panne
- c) toutes les modifications d'une transaction réussissent, ou elles sont toutes annulées
- d) les contraintes d'intégrité restent satisfaites

> [!question]- Réponse
> **c.** a = isolation, b = durabilité, d = cohérence (diapositive 243a). Exemple : créer la commande **et** diminuer le stock, ou ni l'un ni l'autre.

**3.** Quelle affirmation est **vraie** ?
- a) une base NoSQL n'a pas de schéma
- b) une base NoSQL est toujours distribuée sur plusieurs serveurs
- c) MongoDB prend en charge les transactions ACID
- d) une base NoSQL est toujours plus rapide qu'une base SQL

> [!question]- Réponse
> **c.** Diapositives 243a et 245a : les trois autres sont des idées fausses. La performance dépend de la charge, des requêtes, des index et du déploiement.

**4.** La **persistance polyglotte**, c'est :
- a) traduire automatiquement les requêtes SQL en requêtes NoSQL
- b) utiliser plusieurs moteurs de stockage dans une même plateforme, chacun pour le besoin qu'il sert le mieux
- c) stocker chaque donnée dans plusieurs langues
- d) répliquer une base sur plusieurs continents

> [!question]- Réponse
> **b.** Par exemple SQL pour les paiements, Redis pour les sessions, MongoDB pour le catalogue (diapositives 245 et 268). Contrepartie : intégration et synchronisation.

**5.** Passer d'un serveur de 16 Go de RAM à un serveur de 64 Go est :
- a) un scale-out
- b) un partitionnement
- c) un scale-up
- d) une réplication

> [!question]- Réponse
> **c.** Scale-up = renforcer **un** serveur (diapositive 246). Ajouter des serveurs serait un scale-out.

**6.** Six serveurs supportent chacun environ 1 000 requêtes/s. Leur capacité **théorique** est de 6 000 req/s :
- a) dans tous les cas
- b) seulement si la charge est parfaitement répartie et sans surcoût de coordination
- c) seulement si les données sont répliquées 6 fois
- d) jamais, car le maximum est toujours 1 000 req/s

> [!question]- Réponse
> **b.** Diapositive 246b : réseau, coordination, disque et surtout un **point chaud** réduisent ce maximum.

**7.** « Garder plusieurs copies d'une même partition sur des nœuds distincts » définit :
- a) le partitionnement
- b) la réplication
- c) le clustering
- d) l'indexation

> [!question]- Réponse
> **b.** Partitionner = répartir des données **différentes** (capacité) ; répliquer = copier les **mêmes** données (résilience).

**8.** Une base est découpée en 4 partitions, chacune stockée 3 fois. Combien de partitions logiques et de copies ?
- a) 4 partitions, 12 copies
- b) 12 partitions, 12 copies
- c) 4 partitions, 7 copies
- d) 12 partitions, 4 copies

> [!question]- Réponse
> **a.** $4 \times 3 = 12$ copies, mais les copies ne créent pas de nouvelles données : il reste **4** partitions (raisonnement de la diapositive 247a).

**9.** Dans CAP, le **P** désigne :
- a) la panne d'un disque dur
- b) le partitionnement des données en morceaux
- c) une perte de communication entre des nœuds qui fonctionnent encore
- d) la persistance des données

> [!question]- Réponse
> **c.** Diapositive 250 : P n'est **pas** une panne de disque, ni le partitionnement des données au sens du sharding.

**10.** Le compromis entre C et A du théorème CAP :
- a) est un choix définitif de deux lettres sur trois, fait à l'installation
- b) n'apparaît que pendant une partition réseau, et se raisonne opération par opération
- c) concerne uniquement les bases relationnelles
- d) disparaît si l'on réplique assez les données

> [!question]- Réponse
> **b.** Diapositives 249 et 250 : un panier peut rester disponible, la réservation du dernier article doit privilégier la cohérence.

**11.** La commande Redis `SET badge:A17 "zone=VIP" EX 600` :
- a) crée une clé qui expire au bout de 600 ms
- b) crée une clé qui expire au bout de 10 minutes
- c) crée 600 copies de la clé
- d) lit la valeur pendant 600 s

> [!question]- Réponse
> **b.** `EX` donne la durée de vie en **secondes** : 600 s = 10 min (diapositive 252 : `EX 1800` = 30 min).

**12.** Quelle requête est la **moins naturelle** pour un magasin clé–valeur ?
- a) lire la session `session:8F42`
- b) incrémenter le compteur `visites:accueil`
- c) retrouver tous les paniers des clients de Tunis
- d) supprimer la session `session:8F42`

> [!question]- Réponse
> **c.** C'est une recherche **par attribut** : sans index secondaire, il faudrait parcourir les valeurs (diapositive 255).

**13.** BSON est :
- a) une notation textuelle lisible pour échanger des données
- b) le format binaire utilisé par MongoDB, avec des types en plus comme Date et ObjectId
- c) le langage de requête de MongoDB
- d) un synonyme de JSON

> [!question]- Réponse
> **b.** Diapositive 258. JSON est textuel ; `ObjectId(...)` dans mongosh n'est pas du JSON strict.

**14.** Un document a `_id: 101`. Que renvoie `db.products.findOne({ _id: "101" })` ?
- a) le document
- b) `null`
- c) une erreur de type
- d) un curseur vide

> [!question]- Réponse
> **b.** La valeur **et le type** comptent : le nombre 101 et la chaîne `"101"` ne sont pas égaux (diapositive 271, vérifié). `findOne` renvoie un document ou `null`, jamais un curseur.

**15.** Dans la table Cassandra `PRIMARY KEY ((capteur_id, jour), ts)`, `ts` est :
- a) la clé de partition
- b) la clé de clustering, qui ordonne les mesures dans la partition
- c) une colonne de valeur
- d) l'identifiant du nœud qui stocke les données

> [!question]- Réponse
> **b.** `(capteur_id, jour)` décide du groupe et des nœuds ; `ts` décide de l'ordre, ce qui rend efficace une plage horaire (diapositive 261).

**16.** `db.products.updateOne({ _id: 7 }, { $set: { price: 4990 } })` :
- a) remplace tout le document par `{ price: 4990 }`
- b) modifie seulement le champ `price` du document 7
- c) modifie le prix de tous les produits
- d) insère un nouveau document si le 7 existe

> [!question]- Réponse
> **b.** `$set` modifie un champ **sans remplacer** le document ; `updateOne` touche au plus un document (diapositive 281).

**17.** Pour afficher la **page 5** avec 20 produits par page, triés par `_id`, on écrit :
- a) `skip(5).limit(20)`
- b) `skip(100).limit(20)`
- c) `skip(80).limit(20)`
- d) `skip(20).limit(5)`

> [!question]- Réponse
> **c.** $skip = (page - 1) \times taille = 4 \times 20 = 80$ (diapositive 282).

**18.** La collection a l'index composé `{ brand: 1, price: -1 }`. Quelle requête **ne peut pas** s'appuyer sur lui pour filtrer ?
- a) `find({ brand: "HP" })`
- b) `find({ brand: "HP" }).sort({ price: -1 })`
- c) `find({ price: { $lt: 1000 } })`
- d) `find({ brand: "HP", price: { $lt: 1000 } })`

> [!question]- Réponse
> **c.** `price` seul n'est pas un **préfixe** de l'index : MongoDB fait un COLLSCAN (vérifié). Un index sur (brand, price) n'équivaut pas à un index sur price (diapositive 284).

## Partie B : exercices (11 points)

### Exercice 1 : choisir le modèle (2 points)

Pour chaque besoin, choisir le modèle (clé–valeur, document, colonnes larges, graphe ou relationnel) et **justifier en une phrase**. Pour le cas (c), proposer la clé primaire.

- a) Limiter chaque utilisateur à 100 requêtes par minute (un compteur qui se remet à zéro).
- b) La fiche d'un véhicule d'occasion : marque, kilométrage, et des équipements très différents d'un véhicule à l'autre.
- c) La consommation de 50 000 compteurs électriques, une mesure toutes les 15 minutes ; on lit la consommation **d'un compteur sur un mois**.
- d) La détection de fraude : trouver les comptes qui partagent le même téléphone ou le même appareil, directement ou par intermédiaires.
- e) Les paiements : débiter un compte et créditer l'autre, avec des contraintes d'intégrité.

> [!question]- Corrigé (0,4 point par cas)
> - a) **Clé–valeur** (Redis) : accès par identifiant (`quota:u42`) + **expiration** (TTL d'une minute), comme le badge de l'application A (diapositive 265).
> - b) **Document** (MongoDB) : champs communs + attributs variables dans le même document, schéma flexible (diapositive 257).
> - c) **Colonnes larges** (Cassandra) : `PRIMARY KEY ((compteur_id, mois), ts)`. La partition regroupe un compteur sur un mois (environ $30 \times 96 = 2\,880$ mesures, une taille raisonnable), `ts` les ordonne pour lire une plage.
> - d) **Graphe** (Neo4j) : on suit des relations `UTILISE` entre comptes, téléphones et appareils, sur plusieurs sauts (diapositive 262).
> - e) **Relationnel** (SQL) : une **transaction ACID** garantit que le débit et le crédit réussissent ensemble ou sont annulés ensemble (diapositive 243a).

### Exercice 2 : distribuer (3 points)

Un service tourne sur **5 serveurs** qui supportent chacun environ **1 500 requêtes/s**.

1. Quelle est la capacité théorique ? À quelle condition ? (0,5 pt)
2. Les mesures montrent que **40 %** des requêtes visent la même partition. Quel débit total sature son serveur ? Que faut-il revoir ? (1 pt)
3. Une autre base a 4 partitions, chacune répliquée 2 fois sur 4 nœuds : P1 sur A et B, P2 sur B et C, P3 sur C et D, P4 sur D et A. Combien de copies ? Si **A** tombe, des données sont-elles perdues ? (0,5 pt)
4. Deux nœuds tombent en même temps. Quelles paires font perdre des données, et lesquelles non ? (1 pt)

> [!question]- Corrigé
> 1. $5 \times 1\,500 =$ **7 500 req/s**, si la charge est **parfaitement répartie** et sans surcoût de réseau, coordination ou disque.
> 2. Le serveur chaud reçoit $0{,}4\,T$ ; il sature quand $0{,}4\,T = 1\,500$, donc $T =$ **3 750 req/s**, la moitié du maximum théorique. Il faut revoir la **clé de partitionnement** pour ne pas concentrer les accès (diapositive 246b).
> 3. $4 \times 2 =$ **8 copies**, toujours 4 partitions. Si A tombe : P1 reste sur B, P4 sur D, P2 et P3 ne sont pas touchées : **rien n'est perdu**.
> 4. Une partition disparaît quand **ses deux** nœuds tombent :
>
> | Paire en panne | Partition perdue |
> |---|---|
> | A et B | P1 |
> | B et C | P2 |
> | C et D | P3 |
> | D et A | P4 |
> | A et C | aucune (P1 sur B, P2 sur B, P3 sur D, P4 sur D) |
> | B et D | aucune (P1 sur A, P2 sur C, P3 sur C, P4 sur A) |
>
> La réplication augmente les possibilités de reprise, elle ne protège pas contre toute combinaison de pannes (diapositive 247b).

### Exercice 3 : CAP au cinéma (1 point)

Une application de cinéma est répliquée sur deux centres de données. Le réseau entre eux est coupé. Pour chaque opération, faut-il **rester disponible** ou **privilégier la cohérence** ? Justifier.

- a) Ajouter un film à sa liste « à voir ».
- b) Réserver le siège F12 de la séance de 20 h 30.
- c) Afficher les films recommandés.
- d) Utiliser le dernier code promo valable une seule fois.

> [!question]- Corrigé (0,25 point par cas)
> - a) **Disponible** : une liste personnelle qui diverge un moment se réconcilie (comme le panier, diapositive 249).
> - b) **Cohérence** : confirmer le même siège à deux clients des deux côtés de la coupure est inacceptable : mieux vaut attendre ou refuser.
> - c) **Disponible** : des recommandations un peu anciennes sont tolérables.
> - d) **Cohérence** : comme le dernier article, une ressource **unique** ne doit pas être accordée deux fois.

### Exercice 4 : MongoDB (5 points)

La collection `products` de la base `boutique` est créée avec le validateur de la diapositive 272 : `required: ["name", "price", "category"]`, `name` chaîne d'au moins 2 caractères, `price` nombre ≥ 0, `category` parmi `ordinateur`, `smartphone`, `casque`, `stock` entier entre 0 et 1 000, `validationAction: "error"`.

**4.1** (1 pt) Quels documents sont **refusés** ? Pourquoi ?

```javascript
/* (i)   */ { name: "Pixel 9", price: 3100, category: "smartphone" }
/* (ii)  */ { name: "T", price: 100, category: "casque" }
/* (iii) */ { name: "Kindle", price: 600, category: "liseuse" }
/* (iv)  */ { name: "Pixel 9", price: "3100", category: "smartphone" }
/* (v)   */ { name: "Pixel 9", price: 3100 }
/* (vi)  */ { name: "Pixel 9a", price: 2100, category: "smartphone",
              stock: 1500 }
/* (vii) */ { name: "Pixel 9a", price: 2100, category: "smartphone",
              couleur: "vert" }
```

On insère ensuite ces 8 produits avec `insertMany` :

| `_id` | `name` | `brand` | `category` | `price` | `stock` |
|---|---|---|---|---|---|
| 1 | Galaxy A55 | Samsung | smartphone | 1300 | 12 |
| 2 | Galaxy S24 | Samsung | smartphone | 3400 | 0 |
| 3 | Redmi Note 13 | Xiaomi | smartphone | 850 | 25 |
| 4 | WH-1000XM5 | Sony | casque | 1150 | 7 |
| 5 | Galaxy Buds | Samsung | casque | 450 | 0 |
| 6 | IdeaPad 3 | Lenovo | ordinateur | 1900 | 4 |
| 7 | ThinkPad X1 | Lenovo | ordinateur | 5200 | 2 |
| 8 | Galaxy Book | Samsung | ordinateur | 2700 | 6 |

> [!tip]- Le code d'insertion, pour refaire l'exercice dans mongosh
> ```javascript
> db.products.insertMany([
>   { _id: 1, name: "Galaxy A55", brand: "Samsung",
>     category: "smartphone", price: 1300, stock: 12 },
>   { _id: 2, name: "Galaxy S24", brand: "Samsung",
>     category: "smartphone", price: 3400, stock: 0 },
>   { _id: 3, name: "Redmi Note 13", brand: "Xiaomi",
>     category: "smartphone", price: 850, stock: 25 },
>   { _id: 4, name: "WH-1000XM5", brand: "Sony",
>     category: "casque", price: 1150, stock: 7 },
>   { _id: 5, name: "Galaxy Buds", brand: "Samsung",
>     category: "casque", price: 450, stock: 0 },
>   { _id: 6, name: "IdeaPad 3", brand: "Lenovo",
>     category: "ordinateur", price: 1900, stock: 4 },
>   { _id: 7, name: "ThinkPad X1", brand: "Lenovo",
>     category: "ordinateur", price: 5200, stock: 2 },
>   { _id: 8, name: "Galaxy Book", brand: "Samsung",
>     category: "ordinateur", price: 2700, stock: 6 }
> ])
> ```

**4.2** (1 pt) Écrire la requête qui affiche **seulement le nom et le prix** des produits Samsung à **1 000 ou plus**, du plus cher au moins cher, et donner le résultat.

**4.3** (1 pt) Donner la réponse de chaque commande, exécutées dans l'ordre :

```javascript
db.products.updateOne({ _id: 3 }, { $inc: { stock: -5 } })
db.products.updateOne({ _id: 4 }, { $set: { price: 1150 } })
db.products.updateOne({ _id: 42 }, { $set: { price: 10 } })
db.products.deleteMany({ stock: 0 })
db.products.countDocuments()
```

**4.4** (1 pt) Avec 3 produits par page triés par `_id`, écrire la requête de la **page 2** et donner les `_id` obtenus. Écrire la version **par clé**, sachant que la page 1 s'est terminée sur `_id: 4`.

**4.5** (1 pt) Sans index, `find({ brand: "Samsung" }).explain("executionStats")` affiche `COLLSCAN`. Que valent `totalDocsExamined` et `nReturned` ? Après `createIndex({ brand: 1 })`, quel plan et quels compteurs ? Puis, avec l'index `{ category: 1, price: -1 }`, lesquelles de ces requêtes l'utilisent ?
- A : `find({ category: "ordinateur" }).sort({ price: -1 })`
- B : `find({ price: { $lt: 1000 } })`
- C : `find({ category: "casque", price: { $lt: 2000 } })`

> [!question]- Corrigé 4.1
> Refusés (**« Document failed validation »**, vérifié) :
> - (ii) `name` d'**un** caractère, `minLength: 2` ;
> - (iii) `"liseuse"` n'est pas dans l'`enum` ;
> - (iv) `price` est une **chaîne**, pas un nombre ;
> - (v) `category` manque alors qu'elle est **requise** ;
> - (vi) `stock: 1500` dépasse le maximum 1 000.
>
> Acceptés : (i), et **(vii)** : le validateur ne liste pas `couleur`, mais il n'interdit pas les champs supplémentaires (il faudrait `additionalProperties: false`). Le schéma reste flexible.

> [!question]- Corrigé 4.2
> ```javascript
> db.products.find(
>   { brand: "Samsung", price: { $gte: 1000 } },
>   { _id: 0, name: 1, price: 1 }
> ).sort({ price: -1 })
> ```
> ```text
> [ { name: 'Galaxy S24', price: 3400 },
>   { name: 'Galaxy Book', price: 2700 },
>   { name: 'Galaxy A55', price: 1300 } ]
> ```
> Galaxy Buds (450) est exclu par le filtre sur le prix. Sans `_id: 0`, l'`_id` serait affiché.

> [!question]- Corrigé 4.3
> | Commande | Réponse | Explication |
> |---|---|---|
> | `$inc` stock −5 sur 3 | `matchedCount: 1, modifiedCount: 1` | stock 25 → **20** |
> | `$set` price 1150 sur 4 | `matchedCount: 1, modifiedCount: 0` | le prix valait **déjà** 1150 : trouvé mais pas modifié |
> | `$set` sur 42 | `matchedCount: 0, modifiedCount: 0` | aucun document 42 ; pas d'insertion sans `upsert` |
> | `deleteMany({stock: 0})` | `deletedCount: 2` | les produits 2 et 5 |
> | `countDocuments()` | `6` | $8 - 2$ |

> [!question]- Corrigé 4.4
> Après la suppression, il reste les `_id` 1, 3, 4, 6, 7, 8.
> ```javascript
> db.products.find().sort({ _id: 1 }).skip(3).limit(3)                    // skip = (2 − 1) × 3
> db.products.find({ _id: { $gt: 4 } }).sort({ _id: 1 }).limit(3)         // par clé
> ```
> Les deux donnent **6, 7, 8**. Pour une page lointaine, `skip` parcourt toutes les entrées précédentes ; la version par clé démarre directement après le dernier `_id` reçu.

> [!question]- Corrigé 4.5
> - Sans index : `COLLSCAN`, **`totalDocsExamined: 6`** (toute la collection), **`nReturned: 2`** (Galaxy A55 et Galaxy Book ; S24 et Buds ont été supprimés).
> - Avec `{ brand: 1 }` : `FETCH <- IXSCAN`, `totalKeysExamined: 2`, `totalDocsExamined: 2`, `nReturned: 2`.
> - Index `{ category: 1, price: -1 }` :
>   - **A oui** : préfixe `category` + tri dans l'ordre de l'index, plan `FETCH <- IXSCAN` **sans étape SORT** (ThinkPad X1 5200, Galaxy Book 2700, IdeaPad 3 1900).
>   - **B non** : `price` seul n'est pas un préfixe → `COLLSCAN`.
>   - **C oui** : `category` puis une plage sur `price`, `IXSCAN` (1 clé, 1 document : le WH-1000XM5).
