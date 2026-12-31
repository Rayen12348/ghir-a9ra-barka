import { pour } from '../outils/ecrire.mjs';
const I = pour('intro'), H = pour('hdfs'), M = pour('mapreduce'), N = pour('nosql'), G = pour('mongodb');
export default [
// ── introduction ──
I.ordre('Remets dans l’ordre les étapes du dimensionnement.', ['Compter les événements par seconde', 'Multiplier par la taille : le débit', 'Multiplier par 86 400 : un jour', 'Multiplier par la rétention', 'Multiplier par la réplication', 'Ajouter la marge'], 'Des Jeunes Rêvent de Réussir Maintenant : **D**ébit, **J**our, **R**étention, **R**éplication, **M**arge.', '3'),
I.ordre('La chaîne d’une donnée, dans l’ordre du cours.', ['Collecter', 'Transporter', 'Stocker', 'Traiter', 'Fiabiliser', 'Servir'], '« Certains Taxis Se Trompent Facilement de Sens ».', '1'),
I.nb('10 000 capteurs envoient 10 messages par seconde de 500 octets. Quel est le débit ?', 50, 'Mo/s', '$10\\,000 \\times 10 \\times 500 = 50\\,000\\,000$ octets par seconde, soit **50 Mo/s**.', '3'),
I.nb('Un débit de 20 Mo/s pendant un jour entier représente combien de To ?', 1.728, 'To', '$20 \\times 86\\,400 = 1\\,728\\,000$ Mo, soit **1,728 To**.', '3'),
I.nb('20 latences sont triées. Le p95 est la valeur de quel rang ?', 19, '', '$0{,}95 \\times 20 = 19$ : la **19e** valeur.', '4'),
I.paires('Associe chaque mot à son sens exact.', [['Anomalie', 'un écart au comportement attendu'], ['Alerte', 'une demande de vérification'], ['Panne', 'la fonction n’est plus assurée']], 'Une anomalie n’est pas une panne certaine, une alerte n’est pas un ordre d’arrêt.', '2'),
I.paires('Que faire de chaque valeur ?', [['Valeur absente', 'diagnostiquer le capteur'], ['0 °C', 'valider la valeur'], ['Mesure datée d’il y a une heure', 'l’écarter du temps réel']], 'Absence ≠ zéro ≠ donnée ancienne.', '7'),
I.paires('À quel V répond chaque question ?', [['Combien stocker ?', 'Volume'], ['À quelle vitesse ?', 'Vélocité'], ['Combien de formats ?', 'Variété'], ['Peut-on s’y fier ?', 'Véracité'], ['À quoi ça sert ?', 'Valeur']], 'Les V nomment des difficultés, ils ne remplacent pas le calcul.', '6'),
I.vf('Un système qui a un très bon débit a forcément une bonne latence.', false, 'Une longue file d’attente bien remplie a un excellent débit et une très mauvaise latence.', '4'),
I.vf('On teste d’abord la solution la plus simple qui satisfait les contraintes.', true, 'On ne distribue pas par réflexe : le besoin mesuré décide.', '8'),
I.un('Après une alerte, quelles sont les trois décisions possibles de l’opératrice ?', ['arrêter, surveiller ou poursuivre', 'arrêter, réparer ou remplacer', 'ignorer, stocker ou supprimer', 'répliquer, partitionner ou sauvegarder'], '**Arrêter** si le risque est confirmé, **surveiller** dans l’incertitude, **poursuivre** si le signal est expliqué.', '2'),
I.un('« Partitionner » veut dire :', ['mettre des données différentes sur des nœuds différents', 'mettre la même donnée sur plusieurs nœuds', 'ajouter de la mémoire à une machine', 'faire une sauvegarde sur un autre site'], 'Partitionner partage le **volume** ; répliquer résiste aux **pannes**.', '8'),
I.plusieurs('Pour survivre à la perte d’un nœud, avec un p95 de 5 s et 486 To à stocker, un serveur unique de 20 To à 70 Mo/s est rejeté à cause :', ['du stockage', 'de la disponibilité'], ['du débit', 'du nombre de formats'], 'Le débit passe (65 Mo/s demandés). La latence est **à tester**. Une seule contrainte critique non tenue suffit à dire non.', '5'),
I.un('Le bilan quotidien de la machine M42 relève :', ['du batch', 'du streaming', 'des deux, obligatoirement', 'd’une base clé–valeur'], 'Délai acceptable de 24 h, sur un lot complet : **batch**. L’alerte en 5 s demande du streaming.', '9'),
// ── HDFS ──
H.nb('Un fichier de 1 000 MiB, blocs de 128 MiB. Quelle est la taille du dernier bloc ?', 104, 'MiB', '$1\\,000 - 7 \\times 128 = 104$. Le dernier bloc n’occupe que l’espace utilisé.', '3'),
H.nb('Deux fichiers de 1 036 MiB et 500 MiB, blocs de 512 MiB, réplication 4. Combien de réplicas de blocs ?', 16, '', '3 blocs + 1 bloc = 4 blocs, donc $4 \\times 4 = 16$. On compte **fichier par fichier**.', '3'),
H.nb('Un fichier de 700 MiB, blocs de 128 MiB, réplication 3. Quel espace occupe-t-il sur les disques ?', 2100, 'MiB', '$700 \\times 3 = 2\\,100$. On n’utilise pas « blocs × 128 ».', '3'),
H.ordre('Remets dans l’ordre l’écriture d’un bloc dans HDFS.', ['Le client appelle `create()` auprès du NameNode', 'Le NameNode donne les DataNodes cibles', 'Le client envoie les paquets au premier DataNode', 'Les paquets passent de DataNode en DataNode', 'Les ACK remontent jusqu’au client'], 'C’est le **pipeline** : client → A → B → C, puis ACK C → B → A → client.', '6'),
H.ordre('Un DataNode meurt. Que se passe-t-il, dans l’ordre ?', ['Ses heartbeats s’arrêtent', 'Le NameNode le déclare mort', 'Il repère les blocs sous-répliqués', 'D’autres DataNodes recopient ces blocs', 'La réplication cible est retrouvée'], 'Le NameNode **coordonne**, les DataNodes **recopient**.', '7'),
H.paires('Qui fait quoi ?', [['NameNode', 'connaît fichier → blocs → DataNodes'], ['DataNode', 'stocke réellement les blocs'], ['Secondary NameNode', 'fait des checkpoints'], ['Standby NameNode', 'prend le relais']], 'Le Secondary **n’est pas** un remplaçant.', '5'),
H.paires('Associe la commande à son effet.', [['`hdfs dfs -put`', 'du PC vers HDFS'], ['`hdfs dfs -get`', 'de HDFS vers le PC'], ['`hdfs dfs -cat`', 'afficher le contenu'], ['`hdfs dfs -mkdir -p`', 'créer un dossier et ses parents'], ['`hdfs dfs -ls`', 'lister']], '*put*, je pose ; *get*, je récupère.', '9'),
H.paires('Le trio de Hadoop.', [['HDFS', 'stocke'], ['YARN', 'partage les ressources'], ['MapReduce', 'calcule']], 'Garde-manger, chef de salle, recette.', '1'),
H.vf('Le NameNode transmet les données au client pendant une lecture.', false, 'Il ne donne que les **adresses** ; le client lit directement auprès des DataNodes.', '5'),
H.vf('Dans HDFS, on peut ajouter des données à la fin d’un fichier.', true, 'Mais pas modifier au milieu : *write once, read many*.', '2'),
H.plusieurs('HDFS convient bien à :', ['de très gros fichiers', 'des lectures séquentielles', 'du matériel qui tombe en panne'], ['des petites modifications au milieu d’un fichier', 'une faible latence interactive'], 'HDFS vise le **débit global** et la tolérance aux pannes.', '2'),
H.un('Que contient un block report ?', ['la liste des blocs hébergés par un DataNode', 'la liste des fichiers d’un dossier', 'le nombre de clients connectés', 'les métadonnées fusionnées'], 'Le **heartbeat** dit « je suis vivant », le **block report** dit « voici mes blocs ».', '7'),
H.un('Le bloc pèse 4 Go et le programme 200 Ko. HDFS et MapReduce choisissent :', ['d’envoyer le programme vers le bloc', 'd’envoyer le bloc vers le programme', 'de découper le bloc en paquets de 200 Ko', 'de compresser le bloc puis de l’envoyer'], 'C’est la **data locality** : 20 000 fois moins d’octets sur le réseau.', '8'),
H.trous('Complète les commandes.', 'hdfs dfs -{{mkdir|touch|cat}} -p /data/logs\nhdfs dfs -{{put|get|rm}} logs.txt /data/logs/\nhdfs dfs -{{ls|cat|put}} /data/logs\nhdfs dfs -{{get|put|ls}} /data/logs/logs.txt ./', 'On crée, on envoie, on liste, on récupère.', '9'),
H.un('Pourquoi des blocs aussi gros que 128 MiB ?', ['moins de métadonnées et des lectures séquentielles', 'pour économiser de la réplication', 'parce que le réseau l’impose', 'pour que chaque fichier tienne dans un bloc'], 'Moins de blocs à suivre pour le NameNode, et des lectures longues sans déplacement.', '3'),
// ── MapReduce ──
M.ordre('Les étapes d’un job, dans l’ordre.', ['Input split', 'Map', 'Combiner', 'Shuffle + Sort', 'Reduce', 'Écriture du résultat dans HDFS'], 'Le Combiner est facultatif et local, avant le réseau.', '1'),
M.ordre('Dans le Shuffle, dans l’ordre :', ['Partition : choisir le Reducer de chaque clé', 'Transfert des couples sur le réseau', 'Tri et regroupement par clé'], 'Partition, Shuffle, Sort / Group.', '4'),
M.nb('Zone A : 10 trajets de 4 km en moyenne. Zone B : 100 trajets de 10 km en moyenne. Moyenne globale, en km ?', 9.45, 'km', '$(10 \\times 4 + 100 \\times 10) / 110 = 1\\,040 / 110 \\approx 9{,}45$. La moyenne des moyennes (7) est fausse.', '6'),
M.nb('100 millions d’événements produisent chacun un couple de 20 octets. Combien de Go passent dans le Shuffle ?', 2, 'Go', '$10^8 \\times 20 = 2 \\times 10^9$ octets.', '4'),
M.nb('Un fichier de 5 000 MiB, splits de 512 MiB, réplication 3. Combien de Maps ?', 10, '', '$5\\,000 / 512 = 9{,}8$, arrondi à 10. La réplication ne compte pas.', '8'),
M.paires('Quelle clé et quelle valeur le Map émet-il ?', [['Nombre de trajets par zone', '(zone, 1)'], ['Revenu par zone', '(zone, montant)'], ['Distance moyenne par zone', '(zone, (distance, 1))'], ['Activité par heure', '(heure, 1)']], 'Ce qui suit « **par** » est la clé.', '2'),
M.paires('Les trois composants de YARN.', [['ResourceManager', 'arbitre global du cluster'], ['NodeManager', 'agent de chaque machine'], ['ApplicationMaster', 'un par application']], 'Le JobTracker de MRv1 faisait tout à lui seul.', '9'),
M.paires('Block ou InputSplit ?', [['HDFS Block', 'unité de stockage, répliquée'], ['InputSplit', 'unité de travail d’un Mapper']], 'En général, un split = une tâche Map.', '8'),
M.vf('Le programmeur écrit lui-même le tri et le transfert des couples.', false, 'Il écrit **Map** et **Reduce**. Hadoop fait le placement, le réseau, le tri et la relance des tâches.', '1'),
M.vf('Un Combiner peut changer le résultat final si le job est bien écrit.', false, 'Hadoop peut l’appeler zéro, une ou plusieurs fois : le résultat ne doit **jamais** dépendre de lui.', '5'),
M.vf('Un container YARN et un container Docker sont la même chose.', false, 'YARN **alloue** mémoire et CPU ; Docker **isole** une application et ses dépendances.', '9'),
M.un('Dans WordCount, que reçoit le Reducer pour « notre », lu quatre fois ?', ['(notre, [1, 1, 1, 1])', '(notre, 4)', '(notre, 1) quatre fois de suite', '([notre, notre, notre, notre], 1)'], 'Le Shuffle rassemble les valeurs : la clé et **sa liste**. Avec un Combiner, la liste serait plus courte.', '3'),
M.trous('Complète la moyenne distribuée.', 'def mapper(trajet):\n    emit(trajet.zone, {{(trajet.distance, 1)|trajet.distance|(1, trajet.zone)}})\n\ndef combiner(zone, couples):\n    emit(zone, {{(somme, nombre)|somme / nombre|somme}})\n\ndef reducer(zone, couples):\n    emit(zone, {{total_sommes / total_nombres|total_sommes|moyenne des moyennes}})', 'On transporte (somme, nombre) et on ne divise **qu’à la fin**.', '6'),
M.bug('Ce job doit donner le nombre de trajets par mode de paiement. Où est l’erreur ?', 'python', `
def mapper(ligne):
    champs = ligne.split(",")
!!    emit(1, champs[PAIEMENT])

def reducer(paiement, valeurs):
    emit(paiement, sum(valeurs))
`, 'La clé et la valeur sont inversées : il faut `emit(champs[PAIEMENT], 1)`. Avec 1 comme clé, tout part dans un seul groupe.', '2'),
M.bug('Le Combiner de ce job rend le résultat faux. Quelle ligne ?', 'python', `
def mapper(trajet):
    emit(trajet.zone, trajet.distance)

def combiner(zone, distances):
!!    emit(zone, sum(distances) / len(distances))

def reducer(zone, valeurs):
    emit(zone, sum(valeurs) / len(valeurs))
`, 'On ferait une **moyenne de moyennes**. Le Combiner doit envoyer (somme, nombre).', '6'),
M.un('Le salting d’une clé chaude `Airport` consiste à :', ['la découper en sous-clés `Airport_1`, `Airport_2`…, puis agréger une seconde fois', 'supprimer cette clé du résultat', 'l’envoyer à un Reducer plus puissant', 'chiffrer la clé avant le Shuffle'], 'Le prix à payer est la **seconde agrégation**.', '7'),
M.plusieurs('MapReduce convient mal à :', ['l’apprentissage automatique, itératif', 'une requête interactive'], ['un comptage sur des To de logs', 'un ETL de nuit'], 'Chaque étape écrit sur disque : les longues chaînes et les boucles coûtent cher.', '11'),
M.un('Quel opérateur n’accepte pas un Combiner direct ?', ['la moyenne', 'la somme', 'le maximum', 'le comptage'], 'Somme, comptage, min et max se combinent. La moyenne, seulement avec (somme, nombre).', '5'),
// ── NoSQL ──
N.paires('Quelle famille pour quelle recherche ?', [['par identifiant connu', 'clé–valeur, Redis'], ['par champs d’un objet complet', 'document, MongoDB'], ['par partition et intervalle de temps', 'colonnes larges, Cassandra'], ['par relations et chemins', 'graphe, Neo4j']], 'On part de la **requête principale**, pas du nom du produit.', '3'),
N.paires('ACID, lettre par lettre.', [['Atomicité', 'tout ou rien'], ['Cohérence', 'les contraintes restent respectées'], ['Isolation', 'les transactions simultanées ne se gênent pas'], ['Durabilité', 'ce qui est validé reste']], 'Le C d’ACID n’est pas le C de CAP.', '2'),
N.paires('CAP : quel choix pendant une coupure réseau ?', [['Modifier un panier', 'rester disponible, on réconciliera'], ['Réserver le dernier article', 'rester cohérent, quitte à refuser']], 'Le choix se fait **opération par opération**.', '6'),
N.nb('4 serveurs de 2 000 req/s, 60 % du trafic sur une seule partition. Débit maximal ?', 3333, 'req/s', '$2\\,000 / 0{,}6 \\approx 3\\,333$ : le serveur le plus chargé fixe la limite.', '4'),
N.nb('5 partitions avec 3 copies chacune. Combien de copies en tout ?', 15, '', '$5 \\times 3 = 15$ copies, mais toujours 5 partitions.', '5'),
N.vf('Une base NoSQL n’a jamais de transactions.', false, 'MongoDB fait de l’ACID. NoSQL ne veut pas dire « sans transactions ».', '2'),
N.vf('Le P de CAP désigne le partitionnement des données.', false, 'C’est une **perte de communication** entre des nœuds.', '6'),
N.vf('Hors coupure réseau, un système peut être à la fois cohérent et disponible.', true, 'Le compromis n’apparaît **que pendant** la coupure.', '6'),
N.trous('Redis : une session de 30 minutes.', '{{SET|PUT|INSERT}} session:8F42 "panier=101,104" {{EX|TTL|PX}} {{1800|30|3600}}\n{{TTL|EX|GET}} session:8F42      # secondes restantes\n{{DEL|RM|DROP}} session:8F42      # supprimer', '`EX` est en **secondes** : 30 min = 1800 s.', '7'),
N.un('Dans Cassandra, avec `PRIMARY KEY ((machine_id, jour), ts)`, à quoi sert `ts` ?', ['à ranger les lignes dans la partition', 'à choisir les nœuds', 'à chiffrer la partition', 'à rien, c’est une colonne ordinaire'], '`ts` est la **clé de clustering** : quel **ordre** dans le groupe. `(machine_id, jour)` dit **quel groupe**.', '8'),
N.un('Pourquoi ajouter `jour` à la clé de partition ?', ['pour éviter une partition avec des années de mesures', 'pour trier les machines', 'parce que Cassandra exige deux colonnes', 'pour avoir plus de copies'], 'Sans le jour, la partition de M42 grandirait sans fin.', '8'),
N.un('Persistance polyglotte :', ['plusieurs moteurs dans la même plateforme, chacun pour son usage', 'une base qui accepte plusieurs langues', 'une donnée copiée dans tous les moteurs', 'un moteur qui parle SQL et Cypher'], 'Le prix à payer : intégration et synchronisation.', '3'),
N.trous('Cypher : les films aimés par les amis de la personne 7.', '{{MATCH|SELECT|FIND}} (u:Person {id:7})-[:AMI_DE]-(a:Person)\n      -{{[:AIME]|(:AIME)|{AIME}}}->(f:Film)\nRETURN {{DISTINCT|UNIQUE|ONLY}} f.titre', 'Parenthèses pour les nœuds, crochets pour les relations.', '9'),
// ── MongoDB ──
G.paires('Les niveaux de MongoDB, comparés au relationnel.', [['collection', 'une table'], ['document', 'une ligne'], ['champ', 'une colonne'], ['`_id`', 'la clé primaire']], 'Avec une différence : un document peut contenir des objets et des listes.', '10'),
G.paires('Chaque opérateur et son sens.', [['`$gt`', 'strictement plus grand'], ['`$gte`', 'plus grand ou égal'], ['`$lt`', 'strictement plus petit'], ['`$lte`', 'plus petit ou égal'], ['`$in`', 'l’une des valeurs d’une liste']], 'Le **e** de *equal* ajoute l’égalité.', '12'),
G.trous('Les produits Lenovo à 2 000 ou plus, nom et prix seulement, du plus cher au moins cher.', 'db.products.{{find|select|get}}(\n  { brand: "Lenovo", price: { {{$gte|$gt|$lte}}: 2000 } },\n  { _id: {{0|1|false_}}, name: 1, price: 1 }\n).sort({ price: {{-1|1|0}} })', 'Filtre, projection, tri. −1 pour décroissant.', '12'),
G.trous('Ajoute 5 au stock du produit 101, et mets son prix à 2 999.', 'db.products.{{updateOne|insertOne|findOne}}(\n  { _id: 101 },\n  { {{$inc|$set|$add}}: { stock: 5 }, {{$set|$inc|$put}}: { price: 2999 } }\n)', '**inc** ajoute *de*, **set** met *à*.', '12'),
G.bug('Cette requête doit retirer 3 au stock du produit 102. Quelle ligne est fausse ?', 'javascript', `
db.products.updateOne(
  { _id: 102 },
!!  { $set: { stock: -3 } }
)
`, '`$set` mettrait le stock **à** −3. Il faut `$inc: { stock: -3 }`.', '12'),
G.bug('`findOne` renvoie `null`, alors que le produit 101 existe. Quelle ligne ?', 'javascript', `
db.products.insertOne({ _id: 101, name: "ThinkPad" })
!!db.products.findOne({ _id: "101" })
`, 'Le nombre `101` et le texte `"101"` sont deux valeurs différentes.', '10'),
G.nb('Page 5, avec 20 produits par page. Quelle valeur donner à `skip` ?', 80, '', '$(5 - 1) \\times 20 = 80$.', '13'),
G.vf('MongoDB vérifie que l’identifiant cité dans une référence existe.', false, 'Il n’y a **pas de clé étrangère automatique** : c’est le travail de l’application.', '11'),
G.vf('Avec `validationAction: "error"`, un document avec un champ en plus est refusé.', false, 'Un champ **en plus** est accepté, le schéma reste flexible. Sont refusés : un type faux, un champ requis absent, une valeur hors limites.', '10'),
G.vf('L’index `{ brand: 1, price: -1 }` sert à `find({ price: { $gte: 3000 } })`.', false, 'Règle du **préfixe** : sans `brand`, l’index ne sert pas. C’est l’annuaire où l’on chercherait tous les Sami.', '14'),
G.un('Un produit et ses caractéristiques (RAM, écran) : quel choix ?', ['embedding, on les intègre dans le produit', 'referencing, dans une autre collection', 'deux bases différentes', 'une collection par caractéristique'], 'Petit, **borné**, lu **avec** le parent : on intègre.', '11'),
G.un('Un produit et les avis de ses clients : quel choix ?', ['referencing, les avis ont leur collection', 'embedding, dans une liste du produit', 'un champ texte avec tous les avis', 'on ne peut pas le représenter'], 'La liste **grandit sans fin** : chaque avis porte l’`_id` du produit.', '11'),
G.un('Que renvoie `find()` ?', ['un curseur', 'un document ou `null`', 'un tableau trié', 'le nombre de documents'], '`findOne()` renvoie un document ou `null`.', '12'),
G.un('Dans `explain("executionStats")`, un bon index donne :', ['`totalDocsExamined` proche de `nReturned`', '`COLLSCAN` et peu de documents', '`totalDocsExamined` égal à la taille de la collection', 'aucun `FETCH`, jamais'], 'On veut lire presque seulement ce qu’on renvoie. L’étape s’appelle **IXSCAN**.', '14'),
G.un('Pour une page très lointaine, on préfère :', ['repartir du dernier `_id` reçu avec `$gt`', 'augmenter `limit`', '`skip` avec un grand nombre', 'trier sur un champ sans index'], '`skip` parcourt tout ce qui précède. La pagination **par clé** ne lit que la page.', '13'),
G.paires('Quel lien écrire ?', [['un détail petit, qui n’existe pas seul', 'imbrication'], ['« appartient à un seul »', 'référence, un ID'], ['« affecté à plusieurs »', 'références multiples, une liste d’IDs']], 'Un, plusieurs, dedans : la question du 5 points de janvier 2025.', '11'),
];
