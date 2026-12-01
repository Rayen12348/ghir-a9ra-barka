---
date: 2026-12-01
ordre: 4
tags: [dar, qcm, examen, corba, idl, orb, poa, jndi, iiop]
---
# QCM — Chapitre 3 : CORBA

Cours : [[Résumé - Séance 8 - CORBA (1)]], [[Résumé - Séance 9 - CORBA (2)]], [[Résumé - Séance 10 - CORBA (3)]] · précédent : [[QCM - Chapitre 2 - Client-serveur et RMI]] · suite : [[QCM - TP 1 à TP 6]]

> [!info] Mode d'emploi
> Une seule bonne réponse, **sauf** mention « plusieurs réponses ». Le chapitre le plus récent : c'est souvent là que les QCM sont les plus nombreux.

## A. Présentation (séance 8)

**1.** CORBA signifie :
- a) Common Object Request Broker Architecture
- b) Central Object Remote Binding Architecture
- c) Common Oriented Remote Bus Application
- d) Client Object Request Base Architecture

> [!question]- Réponse
> **a.**

**2.** CORBA permet de créer des applications réparties :
- a) en Java seulement
- b) multi-langages et multiplateformes
- c) uniquement sous Windows
- d) uniquement en C++

> [!question]- Réponse
> **b.** Architecture **ouverte**, **indépendante du constructeur**.

**3.** L'approche de CORBA est essentiellement :
- a) procédurale
- b) orientée objet
- c) orientée messages
- d) fonctionnelle

> [!question]- Réponse
> **b.**

**4.** Un serveur CORBA peut héberger :
- a) un seul objet CORBA
- b) plusieurs objets CORBA, chacun accessible indépendamment des autres
- c) aucun objet, seulement des procédures
- d) un objet par client

> [!question]- Réponse
> **b.** Chaque objet exprime son offre de services par une **interface IDL**.

**5.** Le servant est :
- a) la vue logique de l'objet pour le client
- b) l'objet concret, dans la mémoire du serveur, qui contient le code implémentant l'objet CORBA
- c) l'annuaire
- d) le stub

> [!question]- Réponse
> **b.** L'**objet CORBA** est la vue logique ; le **servant** est l'implémentation.

**6.** IOR signifie :
- a) Internal Object Registry
- b) Interoperable Object Reference
- c) Internet Object Request
- d) Interface Object Repository

> [!question]- Réponse
> **b.** C'est l'**identité** de l'objet CORBA, utilisée par les clients.

**7.** Une méthode CORBA renvoie un `org.omg.CORBA.Object`. Pour le convertir vers le bon type :
- a) on fait un cast Java direct `(IBanqueRemote) obj`
- b) on utilise la méthode statique `narrow` de la classe `XHelper`
- c) on utilise `readObject()`
- d) on utilise `Naming.lookup`

> [!question]- Réponse
> **b.** Et `org.omg.CORBA.Object` n'est pas `java.lang.Object`.

**8.** Dans l'architecture CORBA, un client C++ et un serveur Java partagent :
- a) le même code source
- b) l'interface IDL
- c) la même JVM
- d) le même système d'exploitation

> [!question]- Réponse
> **b.** Le stub (client) et le skeleton (serveur) sont générés à partir de l'IDL.

**9.** IDL est :
- a) un langage de programmation orienté objet
- b) un langage neutre de spécification (de description de services), pas un langage de programmation
- c) un protocole réseau
- d) une bibliothèque Java

> [!question]- Réponse
> **b.** Sa syntaxe ressemble au C / C++.

**10.** L'interface IDL est :
- a) le contrat entre le client et le serveur
- b) l'implémentation du serveur
- c) la configuration de l'annuaire
- d) le code du client

> [!question]- Réponse
> **a.** Seules les méthodes de l'interface sont invocables à distance.

**11.** Les trois éléments principaux d'un fichier IDL sont :
- a) package, classe, attribut
- b) module, interface, méthode
- c) stub, skeleton, ORB
- d) struct, typedef, sequence

> [!question]- Réponse
> **b.** Module = espace de définitions ; interface = regroupement de services ; méthode = un service.

**12.** En Java, un module IDL devient :
- a) une classe
- b) un package
- c) une interface
- d) un JAR

> [!question]- Réponse
> **b.**

**13.** Une `struct` IDL devient en Java :
- a) une interface
- b) une classe `final` avec un constructeur (attributs publics)
- c) un tableau
- d) une énumération

> [!question]- Réponse
> **b.** Elle implémente `org.omg.CORBA.portable.IDLEntity`.

**14.** Une méthode IDL devient en Java :
- a) une méthode privée
- b) une méthode publique
- c) une méthode statique
- d) un attribut

> [!question]- Réponse
> **b.**

## B. IDL, compilation et architecture (séance 9)

**15.** Plusieurs réponses. Règles d'IDL vues en cours :
- a) le mot-clé `interface` s'écrit en minuscules
- b) une déclaration d'interface se termine par un point-virgule
- c) une interface supporte l'héritage multiple
- d) une interface contient le code des méthodes

> [!question]- Réponse
> **a, b, c.** Pas de code en IDL.

**16.** L'écriture `interface AutreExemple : Exemple1, Exemple2 { };` signifie :
- a) une erreur de syntaxe
- b) `AutreExemple` hérite de `Exemple1` et `Exemple2`
- c) `AutreExemple` implémente deux classes Java
- d) deux modules

> [!question]- Réponse
> **b.** Héritage **multiple**.

**17.** Le modificateur `out` signifie que le paramètre va :
- a) du client vers l'objet CORBA
- b) de l'objet CORBA vers le client
- c) dans les deux sens
- d) vers l'annuaire

> [!question]- Réponse
> **b.** `in` : client → objet ; `inout` : les deux sens.

**18.** Quel modificateur est l'équivalent d'un passage par adresse ?
- a) `in`
- b) `out`
- c) `inout`
- d) `ref`

> [!question]- Réponse
> **c.**

**19.** Dans `idlj -fall -v Premier.idl`, l'option `-fall` :
- a) génère seulement le client
- b) génère les fichiers du client et du serveur
- c) affiche les messages de compilation
- d) supprime les anciens fichiers

> [!question]- Réponse
> **b.** `-v` = verbeux (messages).

**20.** Après `idlj -fall Premier.idl`, le squelette (skeleton) est :
- a) `_PremierStub.java`
- b) `PremierPOA.java`
- c) `PremierHelper.java`
- d) `PremierHolder.java`

> [!question]- Réponse
> **b.** `_PremierStub.java` est la **souche**.

**21.** Le type IDL `long` correspond en Java à :
- a) `long`
- b) `int`
- c) `short`
- d) `double`

> [!question]- Réponse
> **b.** Le piège classique : le `long` Java correspond à **`long long`** en IDL.

**22.** Le type IDL `string` correspond en Java à :
- a) `char[]`
- b) `String`
- c) `StringBuffer`
- d) `byte[]`

> [!question]- Réponse
> **b.**

**23.** Le type IDL `octet` correspond en Java à :
- a) `byte`
- b) `char`
- c) `int`
- d) `boolean`

> [!question]- Réponse
> **a.**

**24.** Le « mapping » est :
- a) l'adresse d'un objet en mémoire
- b) l'ensemble des règles de traduction de l'IDL vers un langage, défini par la spécification CORBA
- c) une carte du réseau
- d) la liste des objets de l'annuaire

> [!question]- Réponse
> **b.** Grâce à lui, deux ORB de fournisseurs différents offrent le même modèle de programmation : **portabilité**.

**25.** Le stub, côté client :
- a) traduit le message en invocation de l'implémentation
- b) traduit l'invocation en message (marshalling) et le message de retour en valeur (unmarshalling)
- c) active le POA
- d) enregistre l'objet dans l'annuaire

> [!question]- Réponse
> **b.** a décrit le skeleton.

**26.** Le skeleton est l'interface entre :
- a) l'objet client et l'ORB
- b) l'implémentation (servant) et l'ORB
- c) l'ORB et l'annuaire
- d) deux clients

> [!question]- Réponse
> **b.** Il est **sur le serveur**.

**27.** L'ORB est :
- a) un compilateur IDL
- b) un ensemble de fonctions qui implémentent un bus virtuel par lequel les objets envoient et reçoivent des requêtes et des réponses
- c) une base de données d'objets
- d) un langage

> [!question]- Réponse
> **b.** *Object Request Broker*.

**28.** Plusieurs réponses. Rôles de l'ORB :
- a) isoler les clients des serveurs
- b) transporter les messages entre les objets
- c) relier les stubs aux skeletons
- d) localiser et désigner les objets

> [!question]- Réponse
> **a, b, c, d.** Le client n'a pas besoin de connaître l'adresse ni le fonctionnement du serveur.

**29.** Les ORB communiquent par le protocole :
- a) HTTP
- b) IIOP (Internet Inter-ORB Protocol)
- c) SMTP
- d) JRMP

> [!question]- Réponse
> **b.** Indépendant du langage, de l'OS et de la machine.

**30.** L'adaptateur d'objets est :
- a) l'interface entre les servants et l'ORB
- b) le compilateur IDL
- c) le client
- d) le protocole réseau

> [!question]- Réponse
> **a.**

**31.** Plusieurs réponses. L'adaptateur d'objets :
- a) génère les références (IOR) des objets
- b) active et désactive les objets
- c) aiguille les invocations vers la bonne méthode du bon objet
- d) compile le fichier IDL

> [!question]- Réponse
> **a, b, c.**

**32.** POA signifie :
- a) Public Object Access
- b) Portable Object Adapter
- c) Primary Object Architecture
- d) Protocol Of Applications

> [!question]- Réponse
> **b.**

**33.** L'annuaire CORBA (service de nommage) enregistre :
- a) des fichiers IDL
- b) des associations nom / référence d'objet
- c) les mots de passe des clients
- d) des classes Java

> [!question]- Réponse
> **b.** Le serveur y enregistre ses objets, le client y récupère l'accès.

**34.** Qui a spécifié les services CORBA ?
- a) Oracle
- b) l'OMG (Object Management Group)
- c) Microsoft
- d) l'IETF

> [!question]- Réponse
> **b.**

**35.** JNDI est :
- a) un ORB
- b) une API Java qui fournit une interface unique pour différents services de nommage ou d'annuaire
- c) un protocole réseau
- d) un compilateur

> [!question]- Réponse
> **b.** *Java Naming and Directory Interface*.

**36.** Le service de nommage utilisé par CORBA est :
- a) DNS
- b) COS Naming (Common Object Services)
- c) LDAP
- d) rmiregistry

> [!question]- Réponse
> **b.** DNS fait correspondre noms de domaine et adresses IP.

**37.** Différence entre `bind` et `rebind` de l'interface `Context` :
- a) aucune
- b) `bind` ajoute une nouvelle association ; `rebind` la redéfinit en écrasant l'ancienne si elle existe
- c) `bind` cherche un objet ; `rebind` le supprime
- d) `rebind` est réservé à RMI

> [!question]- Réponse
> **b.** `lookup(nom)` renvoie l'objet associé au nom.

**38.** Pour CORBA, `java.naming.factory.initial` vaut :
- a) `com.sun.jndi.rmi.registry.RegistryContextFactory`
- b) `com.sun.jndi.cosnaming.CNCtxFactory`
- c) `org.omg.CORBA.ORB`
- d) `iiop://localhost:900`

> [!question]- Réponse
> **b.** a est la fabrique pour **RMI** ; d est la valeur de `java.naming.provider.url`.

**39.** Pour CORBA, `java.naming.provider.url` vaut dans le cours :
- a) `rmi://localhost:1099`
- b) `iiop://localhost:900`
- c) `http://localhost:8080`
- d) `tcp://localhost:2026`

> [!question]- Réponse
> **b.**

**40.** L'ordre des étapes d'un projet CORBA est :
- a) client, serveur, IDL
- b) IDL, compilation IDL, servant, serveur, client, déploiement
- c) servant, IDL, client, serveur
- d) serveur, client, IDL

> [!question]- Réponse
> **b.**

**41.** Au déploiement, on lance dans l'ordre :
- a) le client, le serveur, l'annuaire
- b) le serveur, le client, l'annuaire
- c) le Naming Service, le serveur, le client
- d) l'ORB du client puis l'IDL

> [!question]- Réponse
> **c.**

## C. L'exemple de la banque (séance 10)

**42.** `typedef sequence<Compte> tabComptes;` définit en Java :
- a) une classe `tabComptes`
- b) un tableau `Compte[]`
- c) une `ArrayList<Compte>`
- d) une interface

> [!question]- Réponse
> **b.** Avec `tabComptesHelper` et `tabComptesHolder`.

**43.** Quel fichier généré déclare les méthodes distantes définies dans l'interface IDL ?
- a) `IBanqueRemoteOperations.java`
- b) `IBanqueRemoteHolder.java`
- c) `_IBanqueRemoteStub.java`
- d) `Compte.java`

> [!question]- Réponse
> **a.**

**44.** Plusieurs réponses. L'interface Java `IBanqueRemote` hérite de :
- a) `IBanqueRemoteOperations`
- b) `org.omg.CORBA.Object`
- c) `org.omg.CORBA.portable.IDLEntity`
- d) `java.rmi.Remote`

> [!question]- Réponse
> **a, b, c.** `Remote` est RMI.

**45.** `IBanqueRemoteHelper` sert à :
- a) gérer les paramètres `out` / `inout`
- b) transtyper les références CORBA avec `narrow`
- c) représenter le squelette
- d) lancer l'annuaire

> [!question]- Réponse
> **b.** a = **Holder**, c = **POA**.

**46.** Le servant `BanqueImpl` :
- a) implémente `java.rmi.Remote`
- b) hérite de `IBanqueRemotePOA` et implémente les méthodes de `IBanqueRemoteOperations`
- c) hérite de `UnicastRemoteObject`
- d) est généré par `idlj`

> [!question]- Réponse
> **b.** Il est écrit **par le programmeur** ; `IBanqueRemotePOA` hérite de `org.omg.PortableServer.Servant`.

**47.** La première étape du serveur CORBA est :
- a) `orb.run()`
- b) `ORB orb = ORB.init(args, null);`
- c) `ctx.rebind("BK", ref);`
- d) `new BanqueImpl()`

> [!question]- Réponse
> **b.** Puis POA, JNDI, servant, `orb.run()`.

**48.** Une application serveur CORBA contient au minimum :
- a) un ORB par client
- b) un POA, appelé RootPOA
- c) deux annuaires
- d) un thread par objet

> [!question]- Réponse
> **b.** Les POA sont gérés par le **POAManager**.

**49.** Comment récupère-t-on le RootPOA ?
- a) `new POA("RootPOA")`
- b) `POAHelper.narrow(orb.resolve_initial_references("RootPOA"))`
- c) `ctx.lookup("RootPOA")`
- d) `Naming.lookup("RootPOA")`

> [!question]- Réponse
> **b.**

**50.** Que se passe-t-il si on oublie `rootPOA.the_POAManager().activate();` ?
- a) rien, il est activé par défaut
- b) les requêtes des clients ne sont pas traitées : il faut activer le POAManager
- c) l'annuaire ne démarre pas
- d) l'IDL ne compile pas

> [!question]- Réponse
> **b.** C'est la 2e partie de l'étape « initialiser l'adaptateur d'objets ». Un POAManager non activé est en attente (*holding*) : les requêtes restent bloquées.

**51.** `poa.servant_to_reference(od)` :
- a) crée un nouveau servant
- b) associe une référence (IOR) au servant, pour pouvoir la publier
- c) cherche le servant dans l'annuaire
- d) arrête le servant

> [!question]- Réponse
> **b.** Dans l'annuaire, on publie la **référence**, pas l'objet.

**52.** `orb.run()` :
- a) compile l'IDL
- b) met l'ORB en attente des requêtes des clients
- c) lance le client
- d) ferme l'ORB

> [!question]- Réponse
> **b.** Il est bloquant.

**53.** Côté client, les 4 étapes sont :
- a) ORB, POA, JNDI, run
- b) récupérer les propriétés JNDI, récupérer la référence, la convertir (narrow, cela crée le stub), utiliser l'objet
- c) IDL, servant, serveur, client
- d) accept, read, write, close

> [!question]- Réponse
> **b.**

**54.** Que doit-on copier du projet serveur vers le projet client ?
- a) `BanqueImpl.java`
- b) le fichier IDL (puis le recompiler) et `jndi.properties`
- c) `BanqueServer.java`
- d) rien

> [!question]- Réponse
> **b.** L'IDL est le contrat commun.

**55.** `tnameserv` est :
- a) le compilateur IDL
- b) un annuaire CORBA fourni par le JDK, équivalent de `rmiregistry`
- c) le client CORBA
- d) une classe Java

> [!question]- Réponse
> **b.**

**56.** Pour générer du code C (et non Java) à partir d'un IDL, le cours cite :
- a) `idlj`
- b) `idlc`
- c) `rpcgen`
- d) `javac`

> [!question]- Réponse
> **b.**

**57.** L'IDL déclare `double conversion(in double mt);` et le servant écrit `public double conversion(float mt)`. Résultat :
- a) ça compile, Java convertit
- b) erreur de compilation : le servant n'implémente pas `conversion(double)`
- c) erreur à l'exécution seulement
- d) le client reçoit 0

> [!question]- Réponse
> **b.** Testé ; c'est l'incohérence entre les diapositives 30 et 33.

**58.** Dans un fichier `jndi.properties` pour **RMI**, on met :
- a) `CNCtxFactory` et `iiop://localhost:900`
- b) `com.sun.jndi.rmi.registry.RegistryContextFactory` et `rmi://localhost:1099`
- c) `ORB.init` et `RootPOA`
- d) rien, RMI ne peut pas utiliser JNDI

> [!question]- Réponse
> **b.** Le même principe JNDI s'applique à RMI (diapositive 38).
