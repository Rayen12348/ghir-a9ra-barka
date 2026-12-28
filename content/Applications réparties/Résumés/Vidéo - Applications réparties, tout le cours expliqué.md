---
date: 2026-12-28
ordre: 0.5
tags: [dar, resume, video, sockets, rmi, corba, jndi, jms]
---
# Vidéo — Applications réparties, tout le cours expliqué

Tout le cours et les six TP expliqués en **2 h 11**, avec des schémas, le code lu ligne par ligne et l'examen de janvier 2025 corrigé. La vidéo est coupée en **cinq parties**, à suivre dans l'ordre ou séparément. Sous-titres en français disponibles dans le lecteur. La voix est une voix de synthèse.

Le support de **JMS** n'a pas été reçu : ce chapitre vient de la documentation de Java. La correction de l'examen est une proposition, pas un corrigé officiel.

## Partie 1 — Introduction, sockets TCP et TP1 (26 min)

![[cours-dar-1.mp4]]

| Moment | Partie | Ce qu'on y voit |
|---|---|---|
| **0:00** | **Introduction** | Le plan du film (0:23) · Système réparti : définition (1:29) · Pourquoi répartir ? (2:12) · Application répartie (2:53) · Service, contrat, interface (3:55) · Programmation classique ou répartie (5:02) |
| **6:02** | **Les bases : IP, port, flux, thread** | Adresse IP et port (6:10) · Processus et thread (6:58) · Les flux (streams) (7:39) · Méthodes bloquantes et exceptions (8:09) · Eclipse : créer, lancer, arrêter (8:55) |
| **9:34** | **Chapitre 1 : les sockets** | Le modèle client / serveur (9:42) · Définition d’une socket (10:40) · TCP ou UDP ? (11:40) · Une connexion TCP, étape par étape (13:06) · Les classes de java.net (14:20) · Premier exemple : doubler un nombre (15:12) |
| **16:05** | **TP1 · Connexion TCP et multiplication** | Structure du projet (16:14) · Server.java, ligne par ligne (17:10) · Client.java, ligne par ligne (19:09) · Exécution de l’exercice 1 (20:29) · ServerMultiplication.java (21:10) · ClientMultiplication.java (22:44) · Le dialogue complet (23:44) · Le piège : 60 × 5 = 44 (24:15) · À retenir (25:37) |

## Partie 2 — Sockets : TP2, TP3 et TP4 (UDP) (27 min)

![[cours-dar-2.mp4]]

| Moment | Partie | Ce qu'on y voit |
|---|---|---|
| **0:00** | **TP2 · Texte et objets** | L’énoncé (0:08) · Emballer les flux (0:38) · ServerA.java (1:12) · ClientA.java (2:36) · ServerB.java (3:44) · ClientB.java (4:54) · La sérialisation (5:32) · Operation.java (6:16) · ClientC.java (7:17) · ServerC.java (8:03) · Bilan (9:08) |
| **9:55** | **TP3 · Serveur multithread** | Pourquoi un thread par client (10:03) · Créer un thread en Java (10:28) · ex1 · Server.java (11:15) · ex1 · Coversation.java (12:24) · ex1 · Client.java (13:01) · Le parallélisme, dans le temps (13:37) · ex2 · Operation.java (14:11) · ex2 · Server.java (texte) (14:57) · ex2 · Conversation.java (15:20) · ex2 · Client.java (texte) (15:49) · ex2 · ServerObjet.java (16:29) · ex2 · ConversationObjet.java (16:43) · ex2 · ClientObjet.java (17:10) · Exécution (17:30) · Bonus · le serveur d’écho (17:57) |
| **19:57** | **TP4 · Les sockets UDP** | UDP : le principe (20:05) · ex1 · Server.java (21:17) · ex1 · Client.java (22:51) · ex2 · Majuscules (23:46) · ex3 · Date et heure (24:18) · UDP · Les pièges (25:33) · TCP et UDP côte à côte (26:08) |

## Partie 3 — Middleware, Java RMI et TP5 (30 min)

![[cours-dar-3.mp4]]

| Moment | Partie | Ce qu'on y voit |
|---|---|---|
| **0:00** | **Chapitre 2 : le middleware** | Les limites des sockets (0:13) · Les trois couches (1:00) · Couche ou tier ? (1:27) · L’architecture 2-tiers (1:50) · Du 2-tiers au n-tiers (2:26) · Définition du n-tiers (2:56) · Les problèmes d’intégration (4:05) · Big Endian et Little Endian (4:25) · Le codage pivot (5:05) · Définition du middleware (5:38) · Le middleware en image (6:18) · RPC et MOM, les deux familles (6:55) · RPC : souche et squelette (7:28) · Marshalling et unmarshalling (8:09) · Les 14 étapes d’un appel RPC (8:31) · Les limites de RPC (9:01) · RMI, CORBA, .NET, SOAP (9:17) |
| **10:09** | **Java RMI** | Définition de RMI (10:17) · RMI en image (10:49) · Les 7 étapes d’un appel RMI (11:24) · Les couches de RMI (12:12) · Les 4 étapes de développement (12:47) · ReverseInterface (13:15) · ReverseImpl (13:53) · ReverseServer (14:30) · ReverseClient (15:06) · L’URL RMI (15:30) · Deux façons d’exposer un objet (15:55) · Copie ou référence ? (16:30) · Les erreurs classiques de RMI (16:58) |
| **17:50** | **TP5 · Java RMI** | Les quatre projets (17:58) · ex1 · CalculInterface.java (18:49) · ex1 · CalculImpl.java (19:29) · ex1 · CalculServer.java (20:40) · Exporter le contrat dans un jar (21:37) · ex1 · CalculClient.java (22:11) · ex1 · Exécution (22:57) · Exercice 2 : la banque (23:16) · ex2 · Compte.java (23:41) · ex2 · BanqueInterface.java (24:40) · ex2 · BanqueImpl.java (25:10) · ex2 · BanqueServer.java (26:28) · Naming ou Registry ? (27:17) · ex2 · BanqueClient.java (27:41) · ex2 · Exécution (28:33) · Le compte reçu est une copie (28:56) · Les erreurs (29:16) |

## Partie 4 — CORBA et TP6 (28 min)

![[cours-dar-4.mp4]]

| Moment | Partie | Ce qu'on y voit |
|---|---|---|
| **0:00** | **Chapitre 3 : CORBA** | Pourquoi CORBA ? (0:09) · Définition de CORBA (0:39) · CORBA en image (1:14) · L’architecture complète (1:55) · Stub et skeleton (2:46) · Objet CORBA, servant, IOR (3:13) · Définition de l’ORB (4:03) · Le POA et le POAManager (4:43) · Le langage IDL (5:24) · Lire un fichier IDL (5:53) · Les règles de l’IDL (6:50) · in, out, inout et les Holder (7:11) · De l’IDL à Java : le mapping (7:47) · Compiler l’IDL avec idlj (8:29) · Les fichiers générés par idlj (8:59) · Deux classes Object (9:35) · Le servant (9:58) · Le serveur en 5 étapes (10:32) · Le client en 4 étapes (11:24) · Un appel CORBA complet (11:47) · L’ordre de lancement (12:09) · RMI et CORBA comparés (12:32) |
| **13:27** | **TP6 · CORBA** | L’énoncé (13:36) · Préparer Java 8 (14:07) · Les External Tools (14:40) · Banque.idl, ligne par ligne (15:06) · Compiler avec idlj (16:05) · IBanqueRemoteOperations (16:32) · Compte (16:57) · IBanqueRemote (17:22) · _IBanqueRemoteStub (la souche) (17:44) · IBanqueRemotePOA (le squelette) (19:01) · Souche et squelette face à face (20:16) · IBanqueRemoteHelper (narrow) (20:39) · CompteHelper (21:25) · tabComptesHelper et les Holder (21:55) · BanqueImpl.java, ligne par ligne (22:22) · jndi.properties (23:45) · BanqueServer.java, ligne par ligne (24:24) · Le projet client (25:26) · BanqueClient.java, ligne par ligne (25:47) · Exécution (26:37) · Méthode par méthode (26:58) · Les erreurs (27:26) |

## Partie 5 — JNDI, JMS, synthèse et examen de janvier 2025 (20 min)

![[cours-dar-5.mp4]]

| Moment | Partie | Ce qu'on y voit |
|---|---|---|
| **0:00** | **Chapitre 4 : JNDI** | L’idée de JNDI (0:07) · Nommage et annuaire (0:39) · Context et DirContext (1:23) · Les couches de JNDI (1:47) · Les deux paramètres (2:16) · Les fabriques (2:45) · bind, rebind, lookup… (3:17) · JNDI avec RMI : le serveur (3:45) · JNDI avec RMI : le client, et la pseudo-URL (4:07) · JNDI avec CORBA (4:36) · Lister un annuaire (5:06) · DirContext et le DNS (5:20) · Les exceptions de JNDI (5:56) |
| **6:32** | **Chapitre 5 : JMS** | Synchrone ou asynchrone ? (6:49) · Définitions : MOM et JMS (7:10) · RMI/CORBA ou JMS ? (7:51) · Queue et Topic (8:14) · Le modèle de programmation JMS (8:46) · Le code de l’émetteur (9:35) · Le code du récepteur (10:06) · Deux façons de recevoir (10:31) · Types de messages et fiabilité (10:50) |
| **11:36** | **Synthèse** | La même chose, trois fois (11:45) · Sockets, RMI, CORBA (12:07) · Les six TP en un tableau (12:43) · Quelle exception, à quel moment ? (13:06) · Les pièges à relire avant l’examen (13:26) |
| **14:31** | **L’examen de janvier 2025** | Le sujet (14:46) · Étape 1 : l’IDL (15:11) · Étapes 2 à 4 (15:31) · Étape 5 : le serveur (5,25 points) (15:57) · Étape 6 : le client (3 points) (16:34) · Question 1 : le modèle JMS (16:56) · Question 2 : l’ORB (17:12) · Question 3 : la socket (17:30) · Question 4 : RMI et CORBA (18:00) · Conseils pour le jour J (18:22) · Conclusion (19:35) |

## Pour aller plus loin

Pour approfondir : [[Fiche simple - DAR, tout le cours]] · [[Résumé - Séance 2 - Sockets (1)]] · [[Résumé - Séance 7 - Java RMI]] · [[Résumé - Séance 8 - CORBA (1)]] · [[DAR - Guide complet de révision.pdf|DAR - Guide complet de révision]]

Pour s'entraîner : [[Examen blanc QCM]] · [[QCM - Chapitre 1 - Sockets]] · [[QCM - Chapitre 2 - Client-serveur et RMI]] · [[QCM - Chapitre 3 - CORBA]] · [[QCM - TP 1 à TP 6]]

> [!tip] Bien l'utiliser
> Regarder une partie, puis faire le QCM du chapitre. La veille de l'examen, revoir seulement la partie 5 : **les pièges à relire** (13:26) et **l'examen de janvier 2025** (14:31).
