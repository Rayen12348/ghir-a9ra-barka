---
date: 2026-12-01
ordre: 3
tags: [dar, qcm, examen, client-serveur, n-tiers, middleware, rpc, rmi]
---
# QCM — Chapitre 2 : architectures client/serveur et RMI

Cours : [[Résumé - Séance 5 - Architectures client-serveur]], [[Résumé - Séance 7 - Java RMI]] · précédent : [[QCM - Chapitre 1 - Sockets]] · suite : [[QCM - Chapitre 3 - CORBA]]

> [!info] Mode d'emploi
> Une seule bonne réponse, **sauf** mention « plusieurs réponses ». La séance 6 (début de RMI) n'a pas de support sur le site : les questions RMI viennent de la séance 7 et du TP 5.

## A. Architectures client/serveur (séance 5)

**1.** Plusieurs réponses. Limites de l'API Socket citées dans le cours :
- a) le développeur doit avoir une grande connaissance des réseaux
- b) un travail fastidieux, répétitif et sujet aux erreurs
- c) des liens forts avec l'API standard pour le cycle de vie de la connexion
- d) elle ne fonctionne pas avec TCP

> [!question]- Réponse
> **a, b, c.** Les sockets marchent sur TCP **et** UDP.

**2.** La solution proposée aux limites des sockets est :
- a) programmer directement en assembleur
- b) factoriser les opérations sur les sockets dans des bibliothèques de plus haut niveau, intégrées au langage (RPC)
- c) n'utiliser que UDP
- d) supprimer le serveur

> [!question]- Réponse
> **b.**

**3.** Dans une architecture client/serveur, le client :
- a) attend les requêtes
- b) est toujours l'initiateur du dialogue
- c) stocke toujours les données
- d) ne peut pas recevoir de réponse

> [!question]- Réponse
> **b.**

**4.** Les trois couches d'une application sont :
- a) client, réseau, serveur
- b) présentation, traitements (logique métier), données
- c) physique, liaison, réseau
- d) stub, skeleton, ORB

> [!question]- Réponse
> **b.**

**5.** Un « tier » est :
- a) une couche logique du code
- b) un niveau de déploiement, qui peut regrouper une ou plusieurs couches
- c) un protocole réseau
- d) un type de thread

> [!question]- Réponse
> **b.** La couche est **logique** ; le tier est **physique** (déploiement).

**6.** Dans une architecture 2-tiers où **toute** la logique métier est côté serveur, le client :
- a) gère les données
- b) ne gère que l'interface utilisateur (mode terminal / mainframe)
- c) exécute les traitements
- d) n'existe pas

> [!question]- Réponse
> **b.**

**7.** Un traitement de texte qui enregistre ses fichiers sur un serveur de fichiers distant est un exemple de 2-tiers où la logique métier est :
- a) côté serveur
- b) côté client, intégrée à la présentation
- c) découpée entre les deux
- d) dans un serveur d'applications

> [!question]- Réponse
> **b.** Le serveur ne gère que les données.

**8.** En architecture 3-tiers, la couche métier s'exécute :
- a) sur la machine cliente
- b) sur le serveur d'applications
- c) sur le serveur de base de données
- d) dans le navigateur

> [!question]- Réponse
> **b.** Présentation : machine cliente ; persistance : serveur de BD.

**9.** L'architecture n-tiers désigne :
- a) la multiplication des couches de l'application
- b) la distribution de la couche applicative entre de multiples services
- c) un réseau de n machines identiques
- d) un serveur avec n threads

> [!question]- Réponse
> **b.** Ce n'est **pas** la multiplication des couches. Exemples : J2EE, .NET.

**10.** Avantages et inconvénient du client/serveur selon le cours :
- a) avantages : rapidité, sécurité ; inconvénient : coût
- b) avantages : modularité, évolutivité ; inconvénient : complexité de l'intégration
- c) avantages : simplicité ; inconvénient : lenteur
- d) aucun inconvénient

> [!question]- Réponse
> **b.**

**11.** Un client x86 (Little Endian) envoie un entier à une machine SPARC (Big Endian). L'entier est mal lu. Il faut :
- a) une interopérabilité logicielle
- b) une interopérabilité matérielle
- c) changer de port
- d) utiliser UDP

> [!question]- Réponse
> **b.** Le problème vient du **codage des entiers** par le processeur.

**12.** Un client Java échange des entiers avec un serveur en C. La solution du cours :
- a) réécrire le serveur en Java
- b) définir un codage « pivot » et, de chaque côté, des fonctions de conversion local ↔ pivot
- c) envoyer les entiers octet par octet sans conversion
- d) utiliser un thread par client

> [!question]- Réponse
> **b.** C'est l'**interopérabilité logicielle**.

**13.** Un middleware (intergiciel) est :
- a) un système d'exploitation réseau
- b) un programme qui s'insère entre deux applications pour les faire communiquer indépendamment du processeur, de l'OS et du langage
- c) un câble entre deux machines
- d) un serveur de base de données

> [!question]- Réponse
> **b.**

**14.** Le middleware se place :
- a) au-dessous de la couche physique
- b) entre le système d'exploitation / réseau et les éléments de l'application distribuée
- c) dans le navigateur uniquement
- d) à la place de TCP

> [!question]- Réponse
> **b.** Il est construit **au-dessus** d'un protocole de transport.

**15.** Plusieurs réponses. Le middleware est destiné à :
- a) masquer l'hétérogénéité des machines et des systèmes
- b) fournir une API de haut niveau, plus abstraite que les sockets
- c) rendre la répartition aussi transparente que possible
- d) assurer le nommage (souvent avec un annuaire)

> [!question]- Réponse
> **a, b, c, d.**

**16.** Les deux grandes familles de middlewares sont :
- a) TCP et UDP
- b) l'appel de procédure à distance (RPC) et l'échange de messages (MOM)
- c) 2-tiers et 3-tiers
- d) Java et C++

> [!question]- Réponse
> **b.**

**17.** JMS appartient à la famille :
- a) RPC
- b) MOM (Message Oriented Middleware)
- c) des sockets UDP
- d) des ORB

> [!question]- Réponse
> **b.** CORBA, RMI et SOAP sont du côté **RPC**.

**18.** Dans un appel de procédure à distance, le client :
- a) continue sans attendre
- b) subit un déroutement du contexte d'appel et attend les résultats de façon bloquante
- c) envoie un message dans une file
- d) devient serveur

> [!question]- Réponse
> **b.**

**19.** L'outil `rpcgen` génère :
- a) le client complet
- b) la souche d'invocation et le squelette du serveur
- c) la base de données
- d) le fichier IDL

> [!question]- Réponse
> **b.** La souche et le squelette ouvrent une socket et encodent / décodent les paramètres.

**20.** Plusieurs réponses. Limites de RPC :
- a) paramètres et valeur de retour de types primitifs
- b) pas d'objet
- c) pas de référence distante
- d) dépendance à la localisation du serveur

> [!question]- Réponse
> **a, b, c, d.** Et la programmation procédurale.

**21.** Quel middleware est mono-langage ?
- a) CORBA
- b) SOAP
- c) Java RMI
- d) .NET Remoting

> [!question]- Réponse
> **c.** RMI : Java seulement, de JVM à JVM.

**22.** SOAP transporte :
- a) des objets Java sérialisés sur TCP
- b) des requêtes et réponses en XML sur HTTP
- c) des datagrammes UDP
- d) des IOR

> [!question]- Réponse
> **b.**

**23.** .NET Remoting fonctionne principalement sur :
- a) Linux
- b) Win32
- c) la JVM
- d) Solaris

> [!question]- Réponse
> **b.** Il est multi-langages (CLR).

## B. Java RMI (séance 7)

**24.** RMI signifie :
- a) Remote Message Interface
- b) Remote Method Invocation
- c) Reliable Multicast Invocation
- d) Remote Memory Index

> [!question]- Réponse
> **b.**

**25.** Le client localise l'objet distant grâce :
- a) au DNS
- b) au registre RMI (rmiregistry), un service de nommage
- c) à `accept()`
- d) à un datagramme

> [!question]- Réponse
> **b.**

**26.** Le stub (souche) :
- a) s'exécute sur le serveur
- b) est une image de l'objet distant côté client, avec exactement la même interface
- c) est la base de données
- d) est l'annuaire

> [!question]- Réponse
> **b.**

**27.** Qui sérialise les arguments de l'appel ?
- a) le skeleton
- b) le stub
- c) le rmiregistry
- d) l'objet distant

> [!question]- Réponse
> **b.** Le **skeleton** les désérialise côté serveur et appelle la méthode **en local**.

**28.** Le skeleton renvoie au stub (plusieurs réponses) :
- a) un résultat de type de base
- b) un objet
- c) une exception
- d) le code source de la méthode

> [!question]- Réponse
> **a, b, c.** Sérialisés.

**29.** L'interface d'un objet distant RMI doit :
- a) hériter de `Serializable` et ses méthodes lever `IOException`
- b) étendre `Remote` et chaque méthode déclarer `RemoteException`
- c) étendre `Thread`
- d) étendre `UnicastRemoteObject`

> [!question]- Réponse
> **b.** `UnicastRemoteObject` est une **classe** dont hérite l'implémentation, pas l'interface.

**30.** Plusieurs réponses. `RemoteException` est levée si :
- a) la connexion à l'hôte distant est refusée
- b) l'objet n'existe plus
- c) il y a un problème d'assemblage ou de désassemblage
- d) la méthode renvoie `void`

> [!question]- Réponse
> **a, b, c.**

**31.** Les paramètres d'une méthode distante RMI peuvent être (plusieurs réponses) :
- a) de type simple
- b) des objets sérialisables
- c) des objets distants (`Remote`)
- d) n'importe quel objet, même non sérialisable

> [!question]- Réponse
> **a, b, c.**

**32.** La classe d'implémentation de l'exemple du cours s'écrit :
- a) `class ReverseImpl implements Remote`
- b) `class ReverseImpl extends UnicastRemoteObject implements ReverseInterface`
- c) `class ReverseImpl extends ReverseInterface`
- d) `interface ReverseImpl extends Remote`

> [!question]- Réponse
> **b.** Son constructeur déclare `throws RemoteException`.

**33.** `UnicastRemoteObject` utilise pour la communication :
- a) UDP
- b) TCP
- c) HTTP
- d) IIOP

> [!question]- Réponse
> **b.**

**34.** Si la classe de l'objet n'hérite **pas** de `UnicastRemoteObject`, on l'expose avec :
- a) `Naming.lookup(od)`
- b) `UnicastRemoteObject.exportObject(od, 0)`
- c) `new Thread(od).start()`
- d) `od.serialize()`

> [!question]- Réponse
> **b.** Avec `extends UnicastRemoteObject`, l'exposition est **automatique**.

**35.** Pour enregistrer l'objet dans l'annuaire sous un nom :
- a) `Naming.lookup("nom", od)`
- b) `Naming.rebind("nom", od)`
- c) `LocateRegistry.getRegistry("nom")`
- d) `od.bind()`

> [!question]- Réponse
> **b.**

**36.** `LocateRegistry.createRegistry(1099)` :
- a) cherche un objet distant
- b) lance un registre RMI localement sur le port 1099
- c) ferme le registre
- d) crée un stub

> [!question]- Réponse
> **b.** `LocateRegistry` est dans le package **`java.rmi.registry`**.

**37.** Le port par défaut du registre RMI est :
- a) 80
- b) 900
- c) 1099
- d) 2026

> [!question]- Réponse
> **c.** 900 est le port de l'annuaire CORBA du cours.

**38.** `Naming.lookup("rmi://localhost:1099/ReverseObject")` renvoie :
- a) un objet `ReverseImpl`
- b) un objet de type `Remote` qu'il faut caster vers l'interface
- c) une `String`
- d) un `DatagramPacket`

> [!question]- Réponse
> **b.** `ReverseInterface stub = (ReverseInterface) Naming.lookup(...)`.

**39.** Quels fichiers sont nécessaires **côté client** dans l'exemple Reverse ?
- a) `ReverseInterface` et `ReverseClient`
- b) `ReverseImpl` et `ReverseClient`
- c) `ReverseServer` et `ReverseImpl`
- d) les quatre fichiers

> [!question]- Réponse
> **a.** L'implémentation reste sur le serveur.

**40.** Dans une URL RMI, quels éléments sont optionnels ?
- a) `rmi://`
- b) le nom de machine (machine locale par défaut) et le port (1099 par défaut)
- c) le nom de l'objet
- d) aucun

> [!question]- Réponse
> **b.**

**41.** Le code `import java.rmi.*;` suivi de `LocateRegistry.createRegistry(1099);` :
- a) compile
- b) ne compile pas : `LocateRegistry` est dans `java.rmi.registry`, que `java.rmi.*` n'importe pas
- c) compile mais lève `RemoteException`
- d) lance deux registres

> [!question]- Réponse
> **b.** Testé (« cannot find symbol LocateRegistry ») : c'est une des deux erreurs de la diapositive 47.

**42.** Le client Reverse est lancé **sans** argument. Il affiche :
- a) une `RemoteException`
- b) `Erreur d'accès à l'objet distant.` puis `ArrayIndexOutOfBoundsException`
- c) `L'inverse de null est null`
- d) rien

> [!question]- Réponse
> **b.** Le client lit `args[0]` (testé).
