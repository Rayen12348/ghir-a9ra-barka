---
date: 2026-12-01
ordre: 1
tags: [dar, revision, methode, qcm, examen]
---
# Comment réviser DAR pour le QCM

À lire en premier : [[Fiche simple - DAR, tout le cours]] · QCM : [[QCM - Chapitre 1 - Sockets]], [[QCM - Chapitre 2 - Client-serveur et RMI]], [[QCM - Chapitre 3 - CORBA]], [[QCM - TP 1 à TP 6]] · test final : [[Examen blanc QCM]]

> [!abstract] En une phrase
> L'examen est **entièrement en QCM** : il ne demande pas d'écrire du code, mais de **reconnaître** la bonne définition, la bonne classe, la bonne méthode, le bon ordre d'étapes, et de **prévoir ce que fait un bout de code**. On révise donc par **définitions exactes**, **tableaux de correspondance** et **lecture de code**, puis on s'entraîne sur des QCM.

> [!remarque] Et si l'examen est écrit ?
> Celui de janvier 2025 l'était entièrement : code CORBA à compléter et à commenter (11 points), puis schéma JMS, définitions et tableau RMI / CORBA (9 points). Il est corrigé dans [[DAR - Guide complet de révision.pdf]], avec quatre sujets du même type.

## 1. Ce que le cours contient

| Partie | Séances | Ce qui tombe le plus en QCM |
|---|---|---|
| Introduction | 1 | définitions : système réparti, transparence, application répartie, service, interface |
| Chapitre 1 — Sockets | 2, 3, 4 | TCP / UDP, `ServerSocket` / `Socket` / `accept()`, flux de texte et d'objets, `Serializable`, threads, `DatagramSocket` / `DatagramPacket` |
| Chapitre 2 — Client/serveur | 5, 7 | couches et tiers, 2/3/n-tiers, interopérabilité, middleware, RPC, RMI (stub, skeleton, `Remote`, `RemoteException`, `UnicastRemoteObject`, `Naming`, 1099) |
| Chapitre 3 — CORBA | 8, 9, 10 | IDL et mapping, fichiers générés par `idlj`, ORB, IIOP, POA, servant, IOR, JNDI, étapes du serveur et du client, `tnameserv` |
| TP 1 à 6 | | que fait ce code ? quelle erreur ? quel affichage ? |

Le support de la **séance 6** (début de RMI) n'a pas été reçu : les QCM RMI s'appuient sur la séance 7 et le TP 5.

## 2. Le plan en 5 sessions

| Session | Durée | À faire |
|---|---|---|
| **1. Vue d'ensemble** | 1 h | lire la [[Fiche simple - DAR, tout le cours]] ; puis les résumés des séances 1 et 2 |
| **2. Chapitre 1** | 2 h | résumés des séances 3 et 4 ; corrections des TP 1 à 4 (lire le code et les sorties) ; [[QCM - Chapitre 1 - Sockets]] |
| **3. Chapitre 2** | 1 h 30 | résumés des séances 5 et 7 ; correction du TP 5 ; [[QCM - Chapitre 2 - Client-serveur et RMI]] |
| **4. Chapitre 3** | 2 h | résumés des séances 8, 9, 10 ; correction du TP 6 ; [[QCM - Chapitre 3 - CORBA]] |
| **5. Entraînement** | 1 h 30 | [[QCM - TP 1 à TP 6]] ; puis [[Examen blanc QCM]] en 30 minutes ; relire seulement ce qu'on a raté |

La veille : relire la section 4 (les pièges) et les tableaux « À retenir pour le QCM » des résumés des séances 7 et 10.

## 3. Comment travailler chaque QCM

1. **Répondre sur une feuille sans ouvrir les réponses.** Ouvrir une réponse avant d'avoir choisi, c'est réviser en lecture, pas en rappel : on retient beaucoup moins.
2. **Corriger** et noter les numéros ratés.
3. Pour chaque erreur, **retrouver la phrase exacte** dans le résumé (les questions donnent les mots du cours) et la recopier dans une liste « mes erreurs ».
4. **Refaire uniquement les questions ratées** deux jours plus tard.
5. Relire « mes erreurs » juste avant l'examen.

## 4. Les pièges qui reviennent

| N° | Piège | La bonne réponse |
|---|---|---|
| 1 | TCP = poste ? | **TCP = téléphone**, **UDP = poste** |
| 2 | UDP plus fiable ? | **TCP est fiable** (ordre, contrôle de flux) ; **UDP est rapide** |
| 3 | `read()` / `write(int)` | **un seul octet** : 400 arrive comme 144 (modulo 256) |
| 4 | `accept()` | **bloquant**, côté **serveur**, renvoie la **socket de service** |
| 5 | Nombre de sockets d'un serveur TCP multithread avec 3 clients | **1 d'écoute + 3 de service** ; en UDP : **une seule** |
| 6 | `run()` ou `start()` | **`start()`** crée le thread ; `run()` s'exécute dans le thread courant |
| 7 | Classe manquante côté serveur | **`ClassNotFoundException`** ; classe non sérialisable : **`NotSerializableException`** |
| 8 | UDP sans serveur | **pas d'erreur**, le client reste **bloqué** dans `receive()` ; TCP : `Connection refused` |
| 9 | n-tiers | distribution de la **couche métier** en services, **pas** la multiplication des couches |
| 10 | Couche ou tier | couche = **logique** ; tier = **niveau de déploiement** |
| 11 | x86 / SPARC | interopérabilité **matérielle** (Little / Big Endian) ; Java / C : **logicielle** (codage pivot) |
| 12 | JMS | **MOM** (messages), pas RPC |
| 13 | RMI | **mono-langage** (Java), multiplateforme ; CORBA **multi-langages** |
| 14 | Qui sérialise en RMI | le **stub** sérialise les arguments ; le **skeleton** désérialise et appelle en local |
| 15 | Interface RMI | **`extends Remote`** + **`throws RemoteException`** ; l'**implémentation** `extends UnicastRemoteObject` |
| 16 | Port RMI / port CORBA | **1099** (rmiregistry) / **900** (tnameserv) |
| 17 | IDL langage de programmation ? | **non** : langage de **spécification**, neutre |
| 18 | IDL `long` | Java **`int`** ; Java `long` = IDL **`long long`** |
| 19 | Stub ou skeleton | **`_XStub`** = souche (client) ; **`XPOA`** = squelette (serveur) |
| 20 | Helper ou Holder | **Helper = `narrow`** (cast) ; **Holder = `out` / `inout`** |
| 21 | Servant | **hérite de `XPOA`**, implémente **`XOperations`** |
| 22 | Objet CORBA ou servant | objet CORBA = **vue logique** ; servant = **objet concret** dans le serveur |
| 23 | `org.omg.CORBA.Object` | **≠ `java.lang.Object`** |
| 24 | Ordre de lancement CORBA | **annuaire → serveur → client** |
| 25 | `bind` / `rebind` | `rebind` **écrase** l'association existante |
| 26 | JNDI pour CORBA | `CNCtxFactory` + `iiop://localhost:900` ; pour RMI : `RegistryContextFactory` + `rmi://localhost:1099` |
| 27 | Ce que publie le serveur CORBA | la **référence** : `servant_to_reference(od)` |
| 28 | `orb.run()` | met l'ORB **en attente** des requêtes (dernière étape du serveur) |

## 5. La technique pendant l'examen

- **Lire chaque option jusqu'au bout.** Les distracteurs sont souvent justes à moitié : « TCP est fiable **et plus rapide** » est faux à cause de la fin.
- Les mots **toujours**, **jamais**, **uniquement**, **seulement** rendent souvent une option fausse, sauf quand c'est une phrase du cours (« le client est **toujours** l'initiateur du dialogue » est juste).
- **Repérer les questions à plusieurs réponses** : il faut alors toutes les bonnes et aucune fausse.
- Pour une question de code, **suivre l'exécution ligne par ligne** : où est-ce que ça bloque (`accept`, `readLine`, `receive`) ? Quelle exception sort, et quel `catch` l'attrape ?
- Ne pas confondre **RMI** et **CORBA** : `Naming`, `Remote`, `UnicastRemoteObject`, 1099 sont RMI ; `ORB`, `POA`, `Helper`, `IDL`, IIOP, 900 sont CORBA.
- Si on hésite entre deux options, chercher **le mot exact du cours** : les QCM reprennent presque toujours la formulation des diapositives.

## 6. Revoir les TP sans tout recoder

Le QCM ne demande pas de coder, mais il pose des questions sur le code des TP. Pour chaque TP :
1. ouvrir la correction et **lire le code en cachant la console** ;
2. **écrire l'affichage attendu**, puis le comparer à la sortie réelle de la correction ;
3. lire le tableau des **erreurs** (port déjà utilisé, serveur absent, mauvais nom, classe non sérialisable…) : ce sont des questions toutes faites ;
4. si possible, **lancer** le TP une fois dans Eclipse : voir `accept()` bloquer ou `Connection refused` aide à s'en souvenir.
