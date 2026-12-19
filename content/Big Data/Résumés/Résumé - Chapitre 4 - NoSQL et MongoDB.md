---
date: 2026-12-19
ordre: 4
tags: [big-data, resume, nosql, mongodb, redis, cassandra, neo4j, cap, partitionnement, replication, index]
---
# Résumé — Chapitre 4 : NoSQL, modèles, distribution et MongoDB

Support : [[Chapitre 4 - NoSQL, modèles, distribution et MongoDB.pdf]] (diapositives 241 à 284) · Dr. Ing. Takwa Ben Aïcha Gader · ISIMa, 2026-2027 · précédent : [[Résumé - Chapitre 2 - MapReduce et YARN]] · s'entraîner : [[Examen - Chapitre 4 - NoSQL et MongoDB]]

Le fil du chapitre tient en une phrase (diapositive 241b) : **quel modèle permet de répondre efficacement à la question métier ?** On part des **données et des requêtes**, on choisit une famille NoSQL (ou SQL), puis on décide comment **distribuer** (partitionner, répliquer) et ce qu'on accepte en cas de **coupure réseau** (CAP). La deuxième moitié met tout cela en pratique avec **MongoDB**.

```mermaid
flowchart LR
    Q["Question métier<br/>+ latence, débit, volume"] --> M{"Opération dominante ?"}
    M -->|"identifiant connu"| KV["Clé–valeur<br/>Redis"]
    M -->|"objet complet,<br/>champs variables"| DOC["Document<br/>MongoDB"]
    M -->|"série temporelle,<br/>partition + intervalle"| WC["Colonnes larges<br/>Cassandra"]
    M -->|"relations, chemins"| G["Graphe<br/>Neo4j"]
    M -->|"jointures, transactions,<br/>contraintes"| SQL["Relationnel<br/>SQL"]
    KV & DOC & WC & G & SQL --> D["Distribuer ?<br/>partitionner, répliquer, CAP"]
```

## 1. Pourquoi plusieurs modèles de données ?

*Diapositives 242 à 242b*

Le défi n'est pas seulement la quantité : **les applications n'utilisent pas toutes les données de la même façon**.

- **Structures** différentes : un compte est stable, un catalogue a des attributs très variables.
- **Accès** différents : retrouver un identifiant n'est pas explorer des relations.
- **Rythmes** différents : un dossier évolue ponctuellement, des capteurs envoient en continu.

> [!important] Première règle
> **Partir des données ET des requêtes**, avant de choisir la technologie.

| Situation (242a) | Requête | Besoin → modèle |
|---|---|---|
| Commerce en ligne | « retrouver le panier de la session 8F42 » | recherche **par identifiant** → clé–valeur |
| Catalogue | « afficher un ordinateur et ses caractéristiques » | objet à **champs variables** → document |
| Industrie | « températures de l'éolienne E12 entre 9 h et 10 h » | **série temporelle** → colonnes larges |
| Cinéma | « quels amis de Léa aiment ce film ? » | **exploration de relations** → graphe |

### Trois critères à quantifier (242b)

| Critère | Définition | Exemple du cours |
|---|---|---|
| **Latence** | temps pour répondre à **une** requête | objectif de 5 ms pour lire une session |
| **Débit** | nombre d'**opérations par seconde** | 20 000 mesures de capteurs par seconde |
| **Volume** | quantité de données **à conserver** | 3 To d'historique |

S'y ajoutent la **disponibilité**, la **cohérence**, les **coûts d'exploitation** et la **facilité d'évolution**. **Beaucoup de données ne veut pas dire requêtes lentes** : les trois critères sont distincts.

## 2. SQL reste essentiel : ACID

*Diapositives 243 et 243a*

Le relationnel apporte un **schéma avec contraintes** (entités, clés, intégrité), des **jointures** et des **transactions ACID**. Exemple : l'inscription d'un étudiant relie étudiants, modules et inscriptions. **Une base SQL peut aussi être distribuée** : « NoSQL » ne veut pas dire « SQL est mauvais ».

| Lettre | Propriété | Sens |
|---|---|---|
| **A** | Atomicité | toutes les modifications de la transaction réussissent, **ou elles sont toutes annulées** |
| **C** | Cohérence | les **contraintes d'intégrité** restent satisfaites après validation |
| **I** | Isolation | les transactions simultanées respectent le niveau d'isolation configuré |
| **D** | Durabilité | les changements validés **restent conservés** selon les garanties du moteur |

> [!exemple] Exemple du cours
> Créer une commande **et** diminuer le stock dans **une même transaction**. MongoDB prend aussi en charge les transactions ACID.

## 3. NoSQL : une famille, pas un produit

*Diapositives 244 à 245a et 251*

| Famille | Organisation | Exemple d'usage | Moteur cité |
|---|---|---|---|
| **Clé–valeur** | une **clé** donne directement accès à une **valeur** | état d'une session Web | **Redis** |
| **Document** | un **objet** avec champs, sous-objets et tableaux | fiche produit, dossier clinique | **MongoDB** |
| **Colonnes larges** (*wide-column*) | lignes regroupées par **partitions** et **ordonnées** par des clés | mesures IoT, télémétrie | **Cassandra** |
| **Graphe** | **nœuds** et **relations** explicites | réseau de transport, recommandations | **Neo4j** |

> [!warning] Ce que « NoSQL » ne veut pas dire (245a, 267)
> - **Pas « sans schéma »** : clés, champs ou relations structurent les données.
> - **Pas « sans transactions »** : cela dépend du moteur (MongoDB fait de l'ACID).
> - **Pas « toujours distribué »** ni « toujours plus rapide » : une base NoSQL peut tourner sur un seul serveur, une base SQL peut être distribuée. La performance dépend de la **charge**, des **requêtes**, des **index** et du **déploiement**.

**Persistance polyglotte** (245, 268) : une même plateforme peut combiner plusieurs moteurs. Exemple de commerce en ligne : **SQL** pour les commandes, paiements et stock ; **Redis** pour les sessions ; **MongoDB** pour le catalogue ; **Cassandra** pour les flux d'événements ; **Neo4j** pour les recommandations ; **Spark** et un lac de données pour l'analyse. Utile, mais cela ajoute des **coûts d'intégration et de synchronisation**.

## 4. Monter en charge : scale-up ou scale-out

*Diapositives 246 à 246b*

| | Scale-up (vertical) | Scale-out (horizontal) |
|---|---|---|
| Principe | **renforcer un serveur** : CPU, mémoire, stockage | **ajouter des serveurs** qui se partagent données ou traitements |
| Exemple | une base passe de 16 à 64 Go de RAM | 4 serveurs au lieu d'un |
| Avantage | déploiement simple | capacité qui peut grandir beaucoup |
| Contrepartie | limite physique, croissance limitée | **réseau**, **coordination**, **pannes partielles** à gérer |

**Démarche** (246a, un service qui passe de 1 000 à 10 000 requêtes/s) : **diagnostiquer** (temps de réponse, débit, saturation CPU, mémoire ou disque) → **renforcer** si la croissance est limitée → **distribuer** si requêtes et données se répartissent → **vérifier** en mesurant à nouveau. On choisit après avoir trouvé le **goulet d'étranglement**.

> [!important] Le scale-out n'accélère pas tout
> Une opération qui reste exécutée **sur un seul nœud** ne va pas plus vite parce qu'on a ajouté des serveurs.

### Quatre serveurs ne quadruplent pas toujours le débit (246b)

Chaque serveur supporte environ 2 000 requêtes/s : capacité **théorique** $4 \times 2\,000 = 8\,000$ req/s, si la charge est **parfaitement répartie** et sans surcoût. En réalité, réseau, coordination et disque réduisent ce maximum, et un **point chaud** peut tout limiter : si **60 %** des accès visent la même partition, son serveur sature avant les autres.

![[bd-ch4-point-chaud.png]]

*Complément, hors diapositives : le serveur de la partition chaude reçoit 60 % du trafic total $T$. Il sature quand $0{,}6\,T = 2\,000$, donc $T = 2\,000 / 0{,}6 \approx 3\,333$ req/s : moins de la moitié des 8 000 théoriques. D'où la règle du cours : la **clé de partitionnement doit éviter de concentrer les accès**.*

## 5. Partitionnement et réplication

*Diapositives 247 à 247b*

| | Partitionnement | Réplication |
|---|---|---|
| Principe | **diviser** les données en ensembles distincts répartis sur les nœuds | garder **plusieurs copies** d'une même partition sur des nœuds **distincts** |
| Exemple | dossiers 1–4 sur A, 5–8 sur B, 9–12 sur C | P1 stockée sur A **et** sur C |
| Bénéfice | augmente la **capacité utile** | améliore la **résilience aux pannes** |

> [!important] À ne pas confondre
> **Partitionner = répartir des données différentes. Répliquer = conserver des copies des mêmes données.**

**L'exemple du cours** : 12 documents, 3 partitions, chacune stockée 2 fois.

```mermaid
flowchart LR
    subgraph A["Nœud A"]
        direction TB
        A1["P1 : docs 1–4"] ~~~ A2["P2 : docs 5–8"]
    end
    subgraph B["Nœud B (en panne)"]
        direction TB
        B2["P2 : docs 5–8"] ~~~ B3["P3 : docs 9–12"]
    end
    subgraph C["Nœud C"]
        direction TB
        C1["P1 : docs 1–4"] ~~~ C3["P3 : docs 9–12"]
    end
    A ~~~ B ~~~ C
    style B stroke-dasharray: 6 4
```

- Bilan : **3 partitions logiques × 2 copies = 6 copies** réparties sur 3 nœuds. Les copies **ne créent pas de nouvelles données** : il y a toujours 3 partitions.
- **Panne de B** : P1 reste sur A et C ; P2 garde une copie sur A ; P3 garde une copie sur C. **Toutes les données existent encore**, contrairement à un partitionnement sans copies.
- **Limite** : les lectures et écritures possibles dépendent du **seuil** et des **garanties** du moteur. La réplication augmente les possibilités de reprise, **elle ne garantit pas toute opération en toute panne**.

## 6. Le théorème CAP

*Diapositives 248 à 250*

> [!definition] Les trois lettres
> - **C (Consistency)** : les opérations se comportent comme sur **une copie unique et à jour** (linéarisabilité).
> - **A (Availability)** : chaque requête adressée à un nœud **non défaillant** finit par obtenir une **réponse valide**.
> - **P (Partition tolerance)** : le système doit fonctionner quand des nœuds **ne communiquent plus** entre eux.
>
> **Sous partition réseau**, garantir à la fois C et A pour toutes les opérations concernées **peut être impossible**.

**Le scénario du cours (248b)** : deux réplicas A et B ont `stock = 6`, puis le réseau est coupé.

```mermaid
sequenceDiagram
    participant C1 as Client 1
    participant A as Réplica A
    participant B as Réplica B
    participant C2 as Client 2
    Note over A,B: stock = 6 sur A et B
    Note over A,B: coupure réseau entre A et B
    C1->>A: mettre stock = 5
    A--xB: la mise à jour ne passe pas
    C2->>B: quelle est la valeur du stock ?
    alt Choix disponibilité (A)
        B-->>C2: 6 (pas à jour : lecture non cohérente)
    else Choix cohérence (C)
        B-->>C2: attente ou refus
    end
```

**Le compromis se raisonne opération par opération** (249) :

| Opération pendant la coupure | Choix raisonnable | Pourquoi |
|---|---|---|
| Modifier un **panier** | rester **disponible** | une divergence temporaire est acceptable et **réconciliable** |
| Afficher des **recommandations** | rester **disponible** | des résultats un peu anciens sont tolérables |
| **Réserver le dernier article** | privilégier la **cohérence** | confirmer deux réservations vendrait deux fois le même stock |

> [!warning] Idées fausses sur CAP (250)
> - CAP **n'impose pas un choix permanent** de « deux lettres sur trois » : le compromis n'apparaît **que pendant une partition réseau**.
> - Le **C de CAP ≠ le C d'ACID** : CAP parle de cohérence forte des opérations distribuées, ACID de contraintes d'intégrité.
> - **P ≠ panne de disque** : P est une **perte de communication** entre nœuds qui fonctionnent encore.
> - « Toujours répondre » n'est pas obligatoire : l'opération et ses garanties décident.

## 7. Clé–valeur : Redis

*Diapositives 252 à 255*

La clé `session:8F42` identifie directement sa valeur, par exemple `"panier=101,104"`.

```bash
SET session:8F42 "panier=101,104" EX 1800  # expire dans 30 min
GET session:8F42                           # lire la valeur
TTL session:8F42                           # secondes restantes
DEL session:8F42                           # supprimer avant
```

> [!tip]- Complément : ce que répondent ces commandes
> `SET` répond `OK` ; `GET` renvoie `"panier=101,104"` ; `TTL` renvoie un nombre de secondes ≤ 1800. Après `DEL` (ou après expiration), `GET` renvoie `(nil)` et `TTL` renvoie **−2** (clé inexistante) ; une clé **sans** expiration donne `TTL` = **−1**. *(Pas de serveur Redis sur la machine de rédaction : réponses tirées de la documentation de Redis, non exécutées ici.)*

**La session Web** (253) : le serveur crée un **identifiant difficile à deviner** et stocke l'état associé ; le navigateur renvoie cet identifiant à chaque requête, en général dans un **cookie sécurisé** ; le serveur relit le panier dans Redis **par la clé** ; un **TTL** limite la validité, et la prolonger exige une action explicite.

| Très adapté (255) | Moins naturel |
|---|---|
| sessions, caches, compteurs, toute information accessible **par un identifiant connu** : la lecture par clé évite de parcourir les valeurs | « **tous les paniers de Tunis** » : une recherche **par attribut**, pas par clé |

> [!important] À retenir
> Ne jamais confondre la rapidité d'**un accès par clé** avec la rapidité de **toutes les requêtes possibles**.

## 8. Document : MongoDB

*Diapositives 256 à 258*

- Un **document** regroupe les propriétés d'un même objet : **champs** (`_id`, `name`, `price`), **sous-documents** (`caracteristiques` avec `ram`, `processeur`, stockage), **tableaux** (`tags`).
- **Schéma flexible** (257) : dans une même collection, un ordinateur a `ram` et `processeur`, un smartphone `autonomie` et `écran` ; les champs communs (`name`, `price`, `category`) restent présents. « Flexible » signifie que les objets peuvent **différer**, **pas** que la qualité est facultative.

| Terme (258) | Ce que c'est |
|---|---|
| **JSON** | notation **textuelle** lisible pour décrire et échanger des données |
| **BSON** | format **binaire** utilisé par MongoDB, avec des types en plus (**Date**, **ObjectId**…) |
| **Document** | l'**unité logique** stockée et interrogeable : champs, valeurs, sous-documents, tableaux |
| **`_id`** | clé **unique dans chaque collection** ; MongoDB peut générer automatiquement un **ObjectId** |

`ObjectId(...)` dans mongosh est une expression JavaScript / BSON, **pas du JSON strict**.

## 9. Colonnes larges : Cassandra

*Diapositives 259 à 261*

Le cas : une usine de **10 000 machines** envoie température et pression en continu. Besoin : **« les températures de M42 entre 10 h et 11 h »**, sans examiner les mesures de toutes les machines.

| Élément de `PRIMARY KEY ((machine_id, jour), ts)` | Rôle |
|---|---|
| **Clé de partition** `(machine_id, jour)` | **quel groupe ?** Elle regroupe les mesures d'une machine pour un jour et détermine **les nœuds responsables** |
| **Clé de clustering** `ts` | **quel ordre ?** Elle trie les mesures dans la partition : une plage horaire sélectionne des lignes contiguës |
| Colonnes `temperature`, `pression` | **quelles valeurs ?** Les données mesurées |

- La fenêtre « **un jour** » évite une partition unique contenant **des années** de mesures (partition trop grosse).
- « Wide-column » ne veut dire **ni** une colonne par serveur, **ni** un stockage analytique colonne par colonne.

> [!tip]- Complément : la table et la requête complètes en CQL
> ```sql
> CREATE TABLE mesures (
>     machine_id  text,
>     jour        date,
>     ts          timestamp,
>     temperature double,
>     pression    double,
>     PRIMARY KEY ((machine_id, jour), ts)       -- partition, puis clustering
> ) WITH CLUSTERING ORDER BY (ts ASC);
>
> SELECT ts, temperature FROM mesures
> WHERE machine_id = 'M42' AND jour = '2026-12-19'   -- une partition
>   AND ts >= '2026-12-19 10:00:00'
>   AND ts <  '2026-12-19 11:00:00';                 -- une plage
> ```
> La requête donne **toute** la clé de partition, puis une **plage** sur la clé de clustering : c'est l'accès prévu par le modèle. Une requête « toutes les machines au-dessus de 80 °C » ne l'est pas. *(Syntaxe CQL standard, non exécutée ici faute de serveur Cassandra.)*

## 10. Graphe : Neo4j et Cypher

*Diapositives 262 et 263*

- **Nœuds** : les entités (personne, film, gare, entreprise) avec leurs propriétés.
- **Relations** : relient deux nœuds (`AIME`, `CONNAÎT`, `RELIE_À`…), peuvent **porter des propriétés**, et ont un **sens**.
- **Parcours** : suivre une ou plusieurs relations pour trouver **voisins** et **chemins** (itinéraire de gare à gare).

```cypher
MATCH (u:Person {id:7})-[:AMI_DE]-(a:Person)
      -[:AIME]->(f:Film)
RETURN DISTINCT f.titre AS film
LIMIT 5
```

Lecture : partir de la personne `id = 7` → ses **amis** → les **films qu'ils aiment** → les titres **distincts**, au plus 5.

> [!tip]- Complément : le sens des flèches
> `-[:AMI_DE]-` n'a **pas** de flèche : la relation est suivie dans les deux sens (amitié symétrique). `-[:AIME]->` est orientée : de la personne vers le film. C'est ce que veut dire la diapositive : « le sens de chaque relation doit être défini par le modèle ».

### L'exercice d'application (265 et 266)

| Situation | Modèle | Justification |
|---|---|---|
| A. Festival : retrouver un badge **par son identifiant** et l'**expirer après 15 min** | **Clé–valeur** (Redis) | accès par identifiant + durée de vie (**TTL**) |
| B. Matériel médical : fiche complète, **attributs variables** selon la catégorie | **Document** (MongoDB) | champs communs + attributs spécifiques |
| C. Agriculture : mesures de capteurs, lire **une parcelle sur une journée** | **Colonnes larges** (Cassandra) | partition (parcelle, jour) + intervalle temporel |
| D. Transport : itinéraire de gare à gare **en suivant les correspondances** | **Graphe** (Neo4j) | un réseau où l'on explore des chemins |

La **justification compte plus que le nom du produit**, et ces choix restent à valider avec le volume, la cohérence et les requêtes réelles.

## 11. MongoDB en pratique : organisation et schéma

*Diapositives 269 à 272*

**Hiérarchie** : base de données (`commerce`) → collection (`products`, `reviews`) → document (un produit) → champs. Analogie : collection ≈ table, document ≈ ligne, **mais** un document peut contenir des objets et tableaux imbriqués.

**Lire un document** (271) : `_id` identifie le document dans sa collection (numérique ou ObjectId) ; `name` est une chaîne, `price` un nombre, `available` un booléen, `tags` un tableau ; `specs` est imbriqué et se lit `specs.ram`. **La valeur ET le type comptent** : `_id: 101` et `_id: '101'` ne sont pas équivalents (vérifié : `findOne({_id: "101"})` renvoie `null` quand le document a `_id: 101`).

**Valider le schéma** (272) avec `$jsonSchema` :

```javascript
db.createCollection("products", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "price", "category"],
      properties: {
        name:     { bsonType: "string", minLength: 2 },
        price:    { bsonType: "number", minimum: 0 },
        category: { enum: ["ordinateur", "smartphone", "casque"] },
        stock:    { bsonType: "int", minimum: 0, maximum: 1000 }
      }
    }
  },
  validationLevel: "strict",   // valider insertions et mises à jour
  validationAction: "error"    // refuser (et non simple avertissement)
})
```

*Vérifié avec MongoDB 8.3 et mongosh :* un casque `{price: 150, category: "casque", stock: 30}` est accepté ; `price: -5`, `category: "montre"` ou `stock: 2.5` sont refusés avec **« Document failed validation »**. Dans mongosh, l'entier `30` est stocké en `int`, ce qui satisfait `bsonType: "int"`.

> [!remarque] « required » : deux versions dans la diapositive 272
> Le texte montre `required: ['name', 'price']`, le code complet exige aussi `category`. Les deux sont possibles ; c'est le code qui s'applique si on l'exécute. La validation **complète** les règles de l'application, elle ne les remplace pas.

## 12. Embedding ou Referencing ?

*Diapositives 274 à 276*

| | **Embedding** (intégrer) | **Referencing** (référencer) |
|---|---|---|
| Principe | l'objet ou le tableau est **dans** le document parent | les données sont dans une **autre collection**, reliées par un identifiant |
| Exemple | `{ _id: 101, name: 'Laptop Pro', specs: { ram: 32, ssd: 1000 } }` | collection `reviews` avec `productId: 101` dans chaque avis |
| Avantage | **une lecture** suffit ; modification **atomique** du document | les avis s'ajoutent, se filtrent et se trient **sans faire grossir** le produit |
| Limite | éviter les listes **qui grandissent sans borne** ou rarement lues avec le parent | **pas de clé étrangère automatique** : l'application maintient le lien ; plusieurs lectures |

**Comment décider** (276) :

```mermaid
flowchart LR
    Q["Données liées au parent"] --> S{"Petites, bornées,<br/>toujours lues avec le parent ?"}
    S -->|oui| E["Embedding"]
    S -->|non| G{"Liste qui grandit beaucoup,<br/>paginée, ou entité partagée<br/>par plusieurs parents ?"}
    G -->|oui| R["Referencing<br/>+ index sur la référence"]
    G -->|"ça dépend"| M["Mesurer : cardinalité,<br/>lectures, écritures, taille"]
```

> [!tip]- Complément : exploiter des références (vérifié avec mongosh)
> ```javascript
> db.reviews.createIndex({ productId: 1 })     // index sur la référence
> db.reviews.find({ productId: 101 }, { _id: 0, rating: 1, text: 1 })
>           .sort({ rating: -1 })
> db.reviews.aggregate([
>   { $match: { productId: 101 } },
>   { $group: { _id: "$productId",
>               moyenne: { $avg: "$rating" }, nb: { $sum: 1 } } }
> ])
> // [ { _id: 101, moyenne: 4, nb: 3 } ]
> db.products.aggregate([
>   { $match: { _id: 101 } },
>   { $lookup: { from: "reviews", localField: "_id",
>                foreignField: "productId", as: "avis" } },
>   { $project: { name: 1, nbAvis: { $size: "$avis" } } }
> ])
> // [ { _id: 101, name: 'Laptop Pro', nbAvis: 3 } ]
> db.reviews.insertOne({ _id: 504, productId: 999, rating: 1 })
> // accepté : le produit 999 n'existe pas !
> ```
> La dernière ligne montre la **précaution** de la diapositive 275 : MongoDB accepte un avis vers un produit inexistant. C'est à l'application de garder le lien cohérent.

## 13. CRUD

*Diapositives 279 à 281*

| Opération | Méthodes | À savoir |
|---|---|---|
| **Create** | `insertOne()`, `insertMany()` | chaque document a un `_id` **unique** dans sa collection |
| **Read** | `findOne()`, `find(filtre, projection)` | `findOne()` renvoie **un document ou `null`** ; `find()` renvoie un **curseur** |
| **Update** | `updateOne(filtre, opérateur)` | `$set` modifie un champ **sans remplacer** le document ; `$inc` ajoute ou retranche |
| **Delete** | `deleteOne()`, `deleteMany()` | `deleteOne()` retire **au plus un** document |

**Filtrer, projeter, trier** (280) :

```javascript
db.products.find(
  { brand: "Lenovo", price: { $gte: 2000 } },  // 2 conditions = ET
  { _id: 0, name: 1, price: 1 }                // projection
).sort({ price: -1 })                          // -1 décroissant
```

```text
[ { name: 'Laptop Pro', price: 3200 }, { name: 'Laptop Air', price: 2300 } ]
```

**Mettre à jour et supprimer** (281), sur le jeu de la diapositive :

```javascript
db.products.insertMany([
  { _id: 101, name: "Ordinateur", price: 2500, stock: 10 },
  { _id: 102, name: "Smartphone", price: 1200, stock: 20 },
  { _id: 103, name: "Casque",     price: 150,  stock: 30 },
  { _id: 104, name: "Tablette",   price: 800,  stock: 5 }
])
db.products.updateOne({ _id: 101 }, { $set: { price: 2999 } })
// { matchedCount: 1, modifiedCount: 1 }
db.products.updateOne({ _id: 102 }, { $inc: { stock: 5 } })
// stock 20 -> 25
db.products.updateOne({ _id: 102 }, { $inc: { stock: -3 } })
// stock 25 -> 22
db.products.deleteMany({ stock: 0 })
// { deletedCount: 0 } : aucun produit n'a un stock à 0
db.products.deleteOne({ _id: 104 })
// { deletedCount: 1 }
```

> [!remarque] `modifiedCount: 0` sur la diapositive 281
> La diapositive affiche `{ matchedCount: 1, modifiedCount: 0 }` après `updateOne({_id:101}, {$set:{price:2999}})`. Sur ses propres données (prix 2500), MongoDB répond **`modifiedCount: 1`** (vérifié). On obtient `modifiedCount: 0` seulement si le prix **valait déjà 2999**, par exemple en **relançant** la même commande. C'est justement l'intérêt de lire ces compteurs : `matchedCount` = documents trouvés, `modifiedCount` = documents réellement changés.

> [!tip] Les jeux d'exemple changent d'une diapositive à l'autre
> Le produit 101 est un « Ordinateur » à 2 500 (281), « Laptop Pro » Lenovo à 3 200 (274, 280, 284) ou une marque Dell (283) : ce sont des **illustrations indépendantes**. Les sorties de ce résumé utilisent à chaque fois un jeu cohérent avec la diapositive citée.

## 14. Trier et paginer

*Diapositive 282*

- **Ordre stable** : `sort({_id: 1})` fixe un ordre reproductible.
- **Page $n$ de taille $t$** : `skip((n − 1) × t).limit(t)`. Exemple du cours : page 2, 10 produits par page → `skip(10).limit(10)` → produits 11 à 20.
- **Problème** : `skip(100000)` peut obliger le moteur à parcourir beaucoup d'entrées avant de répondre.
- **Pagination par clé** : la page suivante commence **après le dernier `_id` reçu** : `find({_id: {$gt: dernierId}}).sort({_id: 1}).limit(t)`.

![[bd-ch4-pagination.png]]

*Complément, mesuré avec MongoDB 8.3 (`explain("executionStats")`, 300 000 produits, 20 par page) : `skip` examine $(n - 1) \times 20 + 20$ entrées d'index, soit 200 000 pour la page 10 000 ; la pagination par clé en examine toujours 20.*

## 15. Index

*Diapositives 283 et 284*

- Un **index** organise des clés d'accès pour trouver les documents candidats **sans parcourir toute la collection**.
- `createIndex({brand: 1})` crée un index **ascendant** sur `brand` ; les **accolades sont obligatoires** (`createIndex("brand")` échoue : « Error in specification »).
- `explain("executionStats")` montre le plan : **COLLSCAN** = parcours de toute la collection ; **IXSCAN** = utilisation d'un index (suivi de **FETCH** pour lire les documents).
- **Compromis** : un index **occupe de l'espace** et doit être **mis à jour à chaque écriture** ; le moteur peut choisir un autre plan.

Le même `find({brand: "Lenovo"})` sur 6 produits dont 2 Lenovo (vérifié) :

| | Plan | `totalKeysExamined` | `totalDocsExamined` | `nReturned` |
|---|---|---|---|---|
| Sans index | `COLLSCAN` | 0 | **6** | 2 |
| Avec `{brand: 1}` | `FETCH <- IXSCAN` | 2 | **2** | 2 |

![[bd-ch4-index.png]]

*Complément, mesuré : avec 1 % de Lenovo, le COLLSCAN examine **toute** la collection (300 000 documents, 45 ms sur un portable) ; l'IXSCAN n'examine que les 3 000 résultats (3 ms). Les temps varient d'une machine à l'autre ; les nombres de documents examinés, non.*

### Index composé : l'ordre des champs compte (284)

`{brand: 1, price: -1}` trie d'abord par marque, puis par prix **décroissant** dans chaque marque. La page « produits Lenovo du plus cher au moins cher » lit les entrées **déjà dans le bon ordre**.

| Requête (avec l'index `{brand: 1, price: -1}`) | Plan obtenu (vérifié) | Pourquoi |
|---|---|---|
| `find({brand: "Lenovo"}).sort({price: -1})` | `FETCH <- IXSCAN`, **pas d'étape SORT** | le filtre utilise le **préfixe** `brand`, le tri suit l'ordre de l'index |
| `find({}).sort({price: -1})` | `SORT <- COLLSCAN` | `price` seul **n'est pas un préfixe** de l'index |
| `find({price: {$gte: 3000}})` | `COLLSCAN` | même raison |

> [!important] Règle du préfixe
> Un index composé sur (brand, price) **n'équivaut pas** à un index sur price seul. Choisir les champs et leur ordre à partir des **filtres et tris les plus fréquents** ; chaque index en plus a un **coût de maintenance**.

## Synthèse

| Besoin | Modèle | Clé de conception | Commande type |
|---|---|---|---|
| état par identifiant, expiration | **clé–valeur** (Redis) | la clé (`session:8F42`) + TTL | `SET … EX 1800`, `GET`, `TTL`, `DEL` |
| objet complet, champs variables | **document** (MongoDB) | embedding ou referencing, `$jsonSchema` | `find`, `updateOne` + `$set`, `createIndex` |
| séries temporelles massives | **colonnes larges** (Cassandra) | `PRIMARY KEY ((partition), clustering)` | `SELECT … WHERE partition AND plage` |
| relations, chemins | **graphe** (Neo4j) | nœuds, relations orientées | `MATCH (…)-[:REL]->(…) RETURN` |
| jointures, transactions, contraintes | **relationnel** (SQL) | schéma, clés, ACID | `SELECT … JOIN …` |

## À retenir

- **Partir des requêtes** : latence, débit et volume sont trois critères distincts. NoSQL n'est ni « sans schéma », ni « sans transactions », ni automatiquement plus rapide ; SQL reste essentiel (ACID, jointures).
- **Quatre familles** : clé–valeur (Redis), document (MongoDB), colonnes larges (Cassandra), graphe (Neo4j). Plusieurs moteurs peuvent coexister : **persistance polyglotte**.
- **Scale-up** = un serveur plus puissant ; **scale-out** = plus de serveurs, avec réseau, coordination et pannes partielles. 4 × 2 000 = 8 000 req/s **en théorie** ; un **point chaud** fait tomber ce maximum.
- **Partitionner** = répartir des données différentes (capacité) ; **répliquer** = copier les mêmes données (résilience). 3 partitions × 2 copies = 6 copies, toujours 3 partitions.
- **CAP** : pendant une **coupure réseau**, choisir entre répondre (A) et rester cohérent (C), **opération par opération**. C de CAP ≠ C d'ACID ; P ≠ panne de disque.
- **Cassandra** : `PRIMARY KEY ((machine_id, jour), ts)` = partition (quel groupe) + clustering (quel ordre).
- **MongoDB** : base → collection → document → champs ; BSON, `_id` unique (valeur **et** type) ; `$jsonSchema` ; **embedding** si petit et lu ensemble, **referencing** si ça grandit ou c'est partagé.
- **CRUD** : `insertOne/Many`, `find/findOne` (+ projection, `sort`), `updateOne` + `$set` / `$inc`, `deleteOne/Many` ; vérifier `matchedCount`, `modifiedCount`, `deletedCount`.
- **Pagination** : `skip((page − 1) × taille).limit(taille)`, ou mieux par clé (`$gt` sur le dernier `_id`). **Index** : IXSCAN contre COLLSCAN, `explain("executionStats")`, règle du **préfixe** pour les index composés.

## Questions de révision

1. Donner la famille NoSQL adaptée à : un compteur de visites par page, un dossier patient avec des examens variables, les mesures de 5 000 capteurs, « amis d'amis » dans un réseau social.
2. Différence entre latence, débit et volume, avec un exemple chiffré de chaque.
3. Citer les quatre propriétés ACID. Le C d'ACID est-il le C de CAP ?
4. Pourquoi 4 serveurs de 2 000 req/s ne donnent-ils pas toujours 8 000 req/s ? Calculer le maximum si 60 % des requêtes visent une seule partition.
5. Différence entre partitionnement et réplication. Avec P1 sur A et C, P2 sur A et B, P3 sur B et C, que se passe-t-il si A tombe ?
6. Dans le scénario CAP du stock, que répond B en mode « disponibilité » ? Et en mode « cohérence » ?
7. Pourquoi un panier peut rester disponible pendant une coupure, mais pas la réservation du dernier article ?
8. Écrire les commandes Redis pour créer une session de 15 minutes, lire sa durée restante et la supprimer.
9. Dans `PRIMARY KEY ((machine_id, jour), ts)`, quel est le rôle de chaque partie ? Pourquoi « jour » ?
10. Embedding ou referencing pour : les caractéristiques techniques d'un produit ? Les avis clients ? L'adresse d'un client partagée par plusieurs commandes ?
11. Écrire la requête MongoDB qui renvoie nom et prix des produits HP à moins de 1 000, du moins cher au plus cher.
12. Une commande `updateOne` répond `{ matchedCount: 1, modifiedCount: 0 }`. Qu'est-ce que cela signifie ?
13. Écrire la requête de la page 3 avec 20 produits par page, triés par `_id`. Pourquoi la pagination par clé est-elle préférable pour les pages lointaines ?
14. Avec l'index `{brand: 1, price: -1}`, quelles requêtes en profitent : filtre sur brand + tri sur price ? Tri sur price seul ?

> [!question]- Réponses
> 1. Compteur par page : **clé–valeur** (clé = page, `INCR` côté Redis). Dossier patient : **document**. Capteurs : **colonnes larges** (partition capteur + jour, clustering horodatage). Amis d'amis : **graphe**.
> 2. **Latence** : temps d'une requête (5 ms pour lire une session). **Débit** : opérations par seconde (20 000 mesures/s). **Volume** : données conservées (3 To d'historique).
> 3. Atomicité, Cohérence, Isolation, Durabilité. **Non** : le C d'ACID = contraintes d'intégrité respectées ; le C de CAP = toutes les opérations se comportent comme sur une copie unique et à jour (linéarisabilité).
> 4. Réseau, coordination, disque, et surtout répartition inégale. Avec 60 % sur une partition : son serveur sature à 2 000 req/s quand $0{,}6\,T = 2\,000$, donc $T \approx$ **3 333 req/s**.
> 5. Partitionner répartit des données **différentes** ; répliquer **copie** les mêmes. Si A tombe : P1 reste sur C, P2 sur B, P3 sur B et C : toutes les données restent présentes (les opérations permises dépendent des garanties du moteur).
> 6. Disponibilité : B répond **6** alors que A a confirmé 5 → lecture **non cohérente**. Cohérence : B **retarde ou refuse** la lecture pour éviter la contradiction.
> 7. Une divergence de panier est **temporaire et réconciliable** ; vendre deux fois le **dernier** article ne l'est pas : mieux vaut attendre ou échouer que confirmer à tort.
> 8. `SET session:XYZ "..." EX 900`, `TTL session:XYZ`, `DEL session:XYZ`.
> 9. `(machine_id, jour)` = **clé de partition** : regroupe les mesures et décide des nœuds responsables. `ts` = **clé de clustering** : ordonne les mesures, ce qui permet de lire une plage horaire. « Jour » limite la taille d'une partition (pas des années de mesures dans un seul groupe).
> 10. Caractéristiques : **embedding** (petites, bornées, lues avec le produit). Avis : **referencing** (nombreux, croissent, paginés). Adresse partagée : **referencing** (évite de dupliquer les mises à jour) — ou embedding d'une copie si on veut figer l'adresse de livraison au moment de la commande.
> 11. `db.products.find({ brand: "HP", price: { $lt: 1000 } }, { _id: 0, name: 1, price: 1 }).sort({ price: 1 })`
> 12. Un document correspond au filtre, mais **aucun n'a changé** : la valeur demandée était déjà en place (par exemple une commande relancée).
> 13. `db.products.find().sort({ _id: 1 }).skip(40).limit(20)` ($skip = (3 - 1) \times 20$). Pour une page lointaine, `skip` parcourt toutes les entrées précédentes ; `find({ _id: { $gt: dernierId } }).sort({ _id: 1 }).limit(20)` n'en lit que 20.
> 14. Filtre sur `brand` + tri sur `price` : **oui** (IXSCAN sans étape SORT). Tri sur `price` seul : **non** (price n'est pas un préfixe : SORT + COLLSCAN).
