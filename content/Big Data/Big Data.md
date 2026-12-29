---
icone: BD
couleur: yellow
prof: Dr. Ing. Takwa Ben Aïcha Gader
description: "Framework et techniques Big Data — dimensionner une architecture, Hadoop, HDFS, MapReduce et YARN, NoSQL et MongoDB."
ordre: 7
---
**Framework et techniques Big Data** · code `573103511` · Semestre 5 · ISIMa · année 2026-2027

| UE | Coef | Crédits | Régime | Cours | TD | TP | Total |
|---|---|---|---|---|---|---|---|
| Cloud & Big Data (`573103510`) | 1 | 2 | Mixte | 10,5 h | — | 21 h | 31,5 h |

Le cours complet s'intitule **Big Data avec Python** : données à grande échelle avec Hadoop, MapReduce et Spark, NoSQL et Python, avec évaluation des compétences et TP.

Pour commencer : [[Vidéo - Big Data, tout le cours expliqué]] (19 min).

## Le guide complet

[[Big Data - Guide complet.pdf]] (59 pages) reprend les quatre supports en mots simples, avec des croquis, des calculs refaits pas à pas et des astuces pour retenir : chapitre 1 (p. 5), HDFS (p. 10), MapReduce et YARN (p. 14), NoSQL et MongoDB (p. 19). Puis une méthode pour chaque type de question (p. 26), **l'examen de janvier 2025** (p. 29, correction p. 31), trois QCM de 20 questions (p. 35, corrigés p. 38), quatre examens blancs (p. 41, corrigés p. 49) et une synthèse à relire la veille (p. 58).

L'examen de janvier 2025, donné par la même enseignante à un autre parcours (SE&IoT), durait 1 h 30 sans documents : un QCM de 20 questions (10 points), un MapReduce à écrire et à dérouler (5 points), des collections MongoDB à proposer (5 points). L'**examen blanc 4** (p. 47, corrigé p. 55) a la même forme ; rien ne garantit qu'elle sera reprise cette année. Les examens blancs sont des sujets d'entraînement, et la correction de 2025 est la nôtre, pas le corrigé officiel. Le support du **chapitre 3** n'a pas été reçu, il n'est donc pas dans le guide.

## Plan du cours

1. **Chapitre 1 — Introduction au Big Data** : de la donnée à la décision, le cas M42, dimensionner avec des unités (débit, stockage, latence p95), les 5 V, qualité de la donnée, scale-up et scale-out, partitionner et répliquer, batch et streaming, la carte de décision
2. **Chapitre 2, partie 1 — Hadoop et HDFS** : pourquoi Hadoop, *write once, read many*, blocs de 128 MiB, distribution et réplication, NameNode et DataNodes, heartbeats et pannes, lecture et écriture en pipeline, commandes `hdfs dfs`
3. **Chapitre 2, partie 2 — MapReduce et YARN** : data locality, paires (clé, valeur), HDFS Block et InputSplit, Map, Shuffle + Sort, Reduce, Combiner, moyenne distribuée, data skew et salting, YARN, WordCount, le cas des taxis de New York
4. **Chapitre 4 — NoSQL, modèles, distribution et MongoDB** : partir des requêtes (latence, débit, volume), ACID, les quatre familles (clé–valeur, document, colonnes larges, graphe), scale-up et scale-out, partitionnement et réplication, théorème CAP, Redis, Cassandra, Neo4j, puis MongoDB : schéma `$jsonSchema`, embedding ou referencing, CRUD, pagination, index et `explain`

Chaque partie a son support (PDF) dans **Cours** et sa fiche détaillée dans **Résumés**, avec les calculs, les commandes et le code vérifiés (WordCount et commandes HDFS exécutés avec Hadoop 3.4.3). Le support de la partie 1 commence par un rappel du chapitre 1 (diapositives 1 à 5). Le chapitre 4 a aussi un **examen d'entraînement** corrigé dans **Examen**, et ses commandes MongoDB ont été exécutées avec MongoDB 8.3.

Quiz en ligne de l'enseignante : [introduction](https://takwabenaichagader.github.io/bigdata-session1-quiz/) · [HDFS](https://takwabenaichagader.github.io/bigdata-ch2-HDFS-quiz/) · [MapReduce](https://takwabenaichagader.github.io/mapreduce-part2-training/) · [NoSQL](https://bigdata-nosql1.onrender.com/) (évaluation du chapitre 4 : 12 questions, 30 min).

Même UE que Virtualisation et Cloud.
