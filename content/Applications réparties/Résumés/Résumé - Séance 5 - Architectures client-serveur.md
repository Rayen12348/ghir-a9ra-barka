---
date: 2026-10-23
tags: [dar, client-serveur, n-tiers, middleware, rpc, interoperabilite]
---
# Résumé — Séance 5 : Architectures client/serveur (1)

Support : [[Séance 5 - Chapitre 2 - Architectures client-serveur (1).pdf]] · séance du 23/10/2026 · chapitre 2, diapositives 1 à 23 · précédente : [[Résumé - Séance 4 - Sockets (3)]] · suite : [[Résumé - Séance 7 - Java RMI]]

> [!abstract] L'idée de la séance
> Les sockets marchent, mais elles sont **bas niveau** : tout est à la main. On veut des outils de **plus haut niveau** qui cachent le réseau : les **middlewares** (intergiciels). Avant d'y arriver, la séance rappelle les architectures **2-tiers, 3-tiers et n-tiers**, puis les **problèmes d'intégration** (matériel et logiciel différents) que le middleware résout.

## 1. Les limites de l'API Socket (diapo 2)

Il faut un support pour transporter les informations entre le client et le serveur. Les sockets en sont un, **de bas niveau** :

| | |
|---|---|
| Point fort | un mécanisme de communication **puissant**, grâce à une bibliothèque riche |
| Point faible | des **liens forts** avec l'API standard pour gérer le **cycle de vie de la connexion** |
| Point faible | on utilise **directement le transport** (sockets sur TCP ou UDP) : le développeur doit avoir une **grande connaissance des réseaux** |
| Point faible | un travail **fastidieux, répétitif et sujet aux erreurs** : configuration, construction des requêtes, déploiement, exécution |

> [!important] La solution
> **Factoriser** les opérations sur les sockets dans des **bibliothèques de plus haut niveau**, intégrées au langage de programmation : c'est le **RPC** (*Remote Procedure Call*).

## 2. Client et serveur (diapo 3)

- Le **client** est un programme qui **demande un service** (il envoie la requête) au serveur et attend la réponse. Il est **toujours l'initiateur du dialogue**.
- Le **serveur** est un programme qui **offre un service** sur un réseau (par extension, la machine qui offre ce service). Il :
  1. **reçoit** une requête à travers le réseau ;
  2. **effectue** le traitement nécessaire ;
  3. **retourne** le résultat de la requête.

## 3. Le modèle en trois couches (diapos 4-5)

Une application informatique se représente en **trois couches** :

| Couche | Rôle | Exemple (traitement de texte) |
|---|---|---|
| **Présentation** | l'interface homme/machine, la gestion de l'affichage | les fenêtres, les menus |
| **Traitements** (logique métier) | la fonctionnalité propre de l'application : la **logique métier** et les **services** offerts aux utilisateurs | « un document est composé de sections, elles-mêmes composées de sous-sections » ; créer, modifier, enregistrer un document |
| **Données** | la gestion des données : **stockage et accès** | les fichiers ou la base de données |

> [!definition] Couche ou tier ?
> - Une **couche** est un découpage **logique** du code.
> - Un **tier** (« étage » en anglais) est un **niveau de déploiement** : il peut regrouper **une ou plusieurs couches**.
> - Une application est « **3-tiers** » quand les trois parties sont **clairement distinctes**.

Dans un contexte distribué :
- les couches peuvent être **réparties sur des machines différentes** ;
- une couche peut elle-même être **découpée en plusieurs services** : c'est le passage au **n-tiers** ;
- il existe de nombreuses variantes : **où placer chaque couche ?**

## 4. L'architecture 2-tiers (diapos 6-8)

Le client/serveur **de base**, avec deux éléments :
- le **client** : la présentation, l'interface utilisateur ;
- le **serveur** : la persistance, la gestion physique des données.

La question est **où mettre la logique métier**. Trois cas :

| Logique métier | Rôle du serveur | Exemples |
|---|---|---|
| **entièrement côté client**, intégrée à la présentation | le serveur **ne gère que les données** | traitement de texte avec un serveur de fichiers distant ; application qui accède à une base de données distante |
| **entièrement côté serveur** | le client **ne gère que l'interface** ; l'interface peut même s'exécuter sur le serveur | le mode **terminal / mainframe** : l'utilisateur n'a qu'un écran, un clavier et une souris pour piloter à distance une application qui tourne entièrement sur le serveur |
| **découpée** entre le client et le serveur | les deux font une partie des traitements | |

## 5. L'architecture 3-tiers (diapo 9)

Les trois couches s'exécutent **chacune sur une machine différente** :

```mermaid
flowchart LR
  P["Présentation<br/>machine cliente"] --> M["Applicatif / métier<br/>serveur d'applications"] --> D["Persistance<br/>serveur de base de données"]
```

## 6. L'architecture n-tiers (diapos 10-11)

> [!definition] n-tiers
> L'architecture n-tiers désigne la **distribution de la couche applicative entre de multiples services**, et **non la multiplication des couches**. Les tiers sont distribués **logiquement**, et éventuellement **physiquement**. Exemples : **J2EE**, **.NET**.

> [!warning] Piège classique
> « n-tiers » ne veut pas dire « n couches ». Il y a toujours trois couches (présentation, métier, données) ; c'est la couche **métier** qui est éclatée en plusieurs services.

La diapositive 11 montre l'architecture d'une **application d'entreprise** J2EE. À gauche, des clients variés : application Java (Swing), smartphone, application .NET, application PHP, serveur de messagerie, client SMS. Au centre, le **serveur d'application J2EE** avec la **couche DAO** (mapping objet-relationnel : JPA, Hibernate), la **couche métier**, la **couche service** et la **couche web** (Servlet, JSP, frameworks Struts, Spring MVC, JSF). Le SGBD est en haut et le client HTTP (HTML, CSS, JavaScript, AJAX) en bas.

La couche service parle à chaque client avec un **middleware** différent :

| Client | Middleware / protocole |
|---|---|
| Application Java | **RMI**, **JMS**, CORBA, SOAP |
| Smartphone, application PHP | **SOAP** (HTTP + XML) |
| Application .NET | SOAP (HTTP + XML) ou **CORBA** |
| Serveur de messagerie | SMTP, POP3, IMAP |
| Client SMS | SMS |
| Navigateur | **HTTP** vers la couche web |

## 7. Avantages et inconvénients du client/serveur (diapo 12)

| Avantages | Inconvénient |
|---|---|
| **modularité**, **évolutivité** | **complexité de l'intégration** |

## 8. Les problèmes d'intégration d'applications (diapos 12-15)

> [!definition] Intégration d'applications
> Le processus qui consiste à **faire communiquer des applications entre elles**, en **échangeant des données** et en **invoquant les services** qu'elles offrent.

Une entreprise utilise plusieurs applications, chacune pour un rôle précis. Dépendre de plusieurs applications permet d'accomplir beaucoup de tâches, mais **gérer plusieurs applications et leurs données est difficile**. Deux problèmes types :

| Problème | Exemple du cours | Solution |
|---|---|---|
| **Matériel** différent | le client tourne sur un processeur **x86** sous Linux (entiers codés en **Little Endian**) ; le serveur est une machine **Sun SPARC** sous Solaris (entiers en **Big Endian**). L'entier envoyé est **mal lu** côté serveur | une **interopérabilité matérielle** |
| **Logiciel** différent | le client est écrit en **Java**, le serveur en **C** (ou l'inverse). L'entier reçu est **mal lu** | une **interopérabilité logicielle** : définir un **codage « pivot »** commun, et écrire de chaque côté (C et Java) des fonctions qui convertissent le codage local vers le codage pivot et inversement |

> [!exemple] Little Endian / Big Endian (complément, hors diapositives)
> L'entier 1 sur 4 octets s'écrit `00 00 00 01` en Big Endian et `01 00 00 00` en Little Endian. Si une machine Little Endian envoie ses octets tels quels, une machine Big Endian lit `01 00 00 00`, soit 16 777 216 au lieu de 1.

**Comment avoir à la fois l'interopérabilité matérielle et logicielle ?** En ajoutant à l'architecture client/serveur une couche de plus : le **middleware d'intégration d'applications**, qui aide à gérer et à maintenir toutes les applications à jour.

## 9. Le middleware (intergiciel) (diapos 16-18)

> [!definition] Middleware
> Un **intergiciel** (*middleware*) est un programme qui **s'insère entre deux applications** et qui permet de faire communiquer des machines entre elles, **indépendamment** de la nature du **processeur**, du **système d'exploitation** et du **langage**.

Grossièrement : **la gestion du protocole applicatif + l'API d'accès à la couche transport + des services complémentaires**. C'est un ensemble de **services logiciels construits au-dessus d'un protocole de transport** pour échanger requêtes et réponses entre client et serveur **de manière transparente**. Il **s'intercale entre le système d'exploitation / réseau et les éléments de l'application distribuée**.

```mermaid
flowchart TB
  A1["Application cliente"] --- MW["Middleware (intergiciel)"]
  A2["Application serveur"] --- MW
  MW --- OS["Système d'exploitation / réseau (TCP, UDP)"]
```

Le middleware est destiné à :

1. **Masquer l'hétérogénéité** des machines et des systèmes : être indépendant des OS et des langages de programmation.
2. **Fournir une API de haut niveau** :
   - offrir des services de communication de **plus haut niveau que les sockets TCP/UDP** (augmentation du niveau d'**abstraction**) ;
   - rendre la répartition **aussi invisible (transparente) que possible** : accéder aux ressources distantes **comme si elles étaient locales**.
3. Assurer le **nommage** : identifier la machine serveur où se trouve le service demandé, pour en déduire le chemin d'accès. Il fait souvent appel aux services d'un **annuaire**.

## 10. Les deux familles de middlewares (diapo 19)

| Famille | Principe | Exemples |
|---|---|---|
| **Appel de procédure à distance** (RPC) | invoquer un service (une **procédure** ou une **méthode d'un objet**) situé sur une machine distante, **indépendamment de sa localisation et de son implémentation**. Comme un appel de sous-procédure, avec un **déroutement du contexte d'appel** et une **attente bloquante** des résultats | **CORBA**, **RMI**, **SOAP** |
| **Échange de messages** | les échanges passent par une infrastructure **MOM** (*Message Oriented Middleware*) | **JMS** |

## 11. Rappel de RPC (diapos 20-22)

**RPC** (*Remote Procedure Call*) suit le modèle client/serveur : (1) le client **appelle une procédure**, (2) le serveur **l'exécute et renvoie le résultat**.

L'outil **`rpcgen`** génère la **souche d'invocation** (côté client) et le **squelette** du serveur, en C, C++, Fortran… La souche et le squelette **ouvrent une socket** et **encodent / décodent les paramètres**.

La diapositive 21 détaille un appel en 14 étapes :

| Étapes | Où | Ce qui se passe |
|---|---|---|
| 1-3 | client | l'application **appelle la procédure** ; le **stub client** fait l'**assemblage** des paramètres (*marshalling*) et `SendRequest()` |
| 4 | noyau / réseau | la requête traverse le réseau |
| 5-7 | serveur | `ReceiveRequest()`, le **stub serveur** fait le **désassemblage**, puis **exécute la procédure** |
| 8-10 | serveur | le **retour** de la procédure est **assemblé** puis envoyé (`SendResponse()`) |
| 11 | réseau | la réponse revient |
| 12-14 | client | `ReceiveResponse()`, **désassemblage**, **retour de la procédure** à l'application |

> [!definition] Assemblage / désassemblage
> **Assemblage** (*marshalling*) : transformer les paramètres en une suite d'octets à envoyer. **Désassemblage** (*unmarshalling*) : l'opération inverse à la réception. On retrouve ces mots avec RMI (sérialisation) et CORBA (stub et skeleton).

**Limites de RPC** (middleware pour les langages **procéduraux**) :
- paramètres et valeur de retour de **types primitifs** seulement ;
- **programmation procédurale** ;
- **dépendance à la localisation** du serveur ;
- **pas d'objet** ;
- **pas de « référence distante »**.

## 12. L'évolution des middlewares (diapo 23)

| Middleware | Langages | Plateformes | À retenir |
|---|---|---|---|
| **Java RMI** (*Remote Method Invocation*) | **mono-langage** : Java | multiplateforme : de **JVM à JVM** | chapitre 2 |
| **CORBA** | **multi-langages** | **multi-plateformes** (architecture + OS), **multi-vendeurs** | chapitre 3 |
| **.NET Remoting** | multi-langages (CLR) | **Win32** principalement | |
| **SOAP** (*Simple Object Access Protocol*) | multi-langages | multi-plateformes | requête et réponse en **XML**, transport sur **HTTP** |

```mermaid
flowchart LR
  S["Sockets<br/>bas niveau"] --> R["RPC<br/>procédures, types primitifs"] --> O["RMI, CORBA, .NET, SOAP<br/>objets distants"]
```

## Questions de révision

1. Citer trois limites de l'API Socket.
2. Quelle est la différence entre une couche et un tier ?
3. Dans une architecture 2-tiers, où peut se trouver la logique métier ? Donner un exemple pour chaque cas.
4. Que signifie « n-tiers » ?
5. Quel problème pose l'échange d'un entier entre une machine x86 et une machine SPARC ? Quelle solution ?
6. Donner la définition d'un middleware et ses trois rôles.
7. Quelles sont les deux familles de middlewares ? Un exemple pour chacune.
8. Que génère `rpcgen` ? Citer trois limites de RPC.
9. Comparer RMI et CORBA (langages, plateformes).

> [!question]- Réponses
> 1. Bas niveau (il faut bien connaître les réseaux), liens forts avec le cycle de vie de la connexion, travail fastidieux, répétitif et sujet aux erreurs.
> 2. Une couche est un découpage **logique** ; un tier est un **niveau de déploiement** qui peut regrouper une ou plusieurs couches.
> 3. Côté client (traitement de texte + serveur de fichiers, application + BDD distante), côté serveur (terminal / mainframe), ou découpée entre les deux.
> 4. La couche applicative (métier) est distribuée entre plusieurs services ; ce n'est pas une multiplication des couches. Exemples : J2EE, .NET.
> 5. Les entiers ne sont pas codés pareil (Little Endian contre Big Endian) : l'entier est mal lu. Il faut une interopérabilité matérielle.
> 6. Un programme qui s'insère entre deux applications pour les faire communiquer indépendamment du processeur, de l'OS et du langage. Rôles : masquer l'hétérogénéité, fournir une API de haut niveau (transparence), assurer le nommage (annuaire).
> 7. Appel de procédure à distance (RPC : CORBA, RMI, SOAP) et échange de messages (MOM : JMS).
> 8. La souche d'invocation (client) et le squelette (serveur). Limites : types primitifs seulement, procédural, dépendance à la localisation, pas d'objet, pas de référence distante.
> 9. RMI : un seul langage (Java), de JVM à JVM. CORBA : multi-langages, multi-plateformes, multi-vendeurs.
