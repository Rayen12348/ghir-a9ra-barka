---
date: 2026-12-01
ordre: 6
tags: [dar, qcm, examen, examen-blanc, sockets, rmi, corba]
---
# Examen blanc QCM — tout le cours

Avant : [[QCM - Chapitre 1 - Sockets]], [[QCM - Chapitre 2 - Client-serveur et RMI]], [[QCM - Chapitre 3 - CORBA]], [[QCM - TP 1 à TP 6]] · méthode : [[Comment réviser DAR pour le QCM]]

> [!info] Les conditions
> **30 questions, 30 minutes**, sans notes. Une seule bonne réponse, sauf mention « plusieurs réponses ». Écrivez vos réponses sur une feuille, puis ouvrez le **corrigé** en bas et comptez 1 point par réponse exactement juste. Ces questions sont **nouvelles** : elles ne reprennent pas mot pour mot les QCM par chapitre.
>
> Repère : **24/30 ou plus**, vous êtes prêt ; **moins de 18**, refaites les QCM du chapitre où vous perdez le plus de points.

**1.** Dans un système réparti, les entités communiquent :
- a) par mémoire partagée
- b) par un réseau de communication, au moyen d'envoi de messages
- c) par un bus système unique
- d) par fichiers sur un disque commun

**2.** Un client TCP veut joindre un serveur. Il doit connaître :
- a) le numéro de processus du serveur
- b) l'adresse IP du serveur et le numéro de port du service
- c) l'adresse MAC du serveur
- d) le nom de la classe Java du serveur

**3.** Côté client TCP, le port local de la connexion est :
- a) toujours 1234
- b) choisi par le programmeur obligatoirement
- c) attribué automatiquement par le système d'exploitation
- d) le même que celui du serveur

**4.** Quelle méthode de `Socket` renvoie le port **distant** auquel la socket est connectée ?
- a) `getLocalPort()`
- b) `getPort()`
- c) `getInetAddress()`
- d) `accept()`

**5.** Plusieurs réponses. Sont des flux de **traitement** :
- a) `BufferedReader`
- b) `ObjectOutputStream`
- c) `PrintWriter`
- d) l'`InputStream` renvoyé par `getInputStream()`

**6.** Un serveur TCP **simple** (sans thread) :
- a) sert plusieurs clients en même temps
- b) ne sert qu'un client à la fois
- c) ne peut pas utiliser `accept()`
- d) utilise UDP

**7.** En UDP, un paquet P2 envoyé après P1 :
- a) arrive toujours après P1
- b) peut arriver avant P1
- c) n'arrive jamais
- d) est fusionné avec P1

**8.** `InetSocketAddress` représente :
- a) une adresse IP seule
- b) un couple adresse IP / port (ou nom d'hôte / port)
- c) une socket TCP
- d) un paquet UDP

**9.** Dans une architecture 3-tiers, la persistance s'exécute sur :
- a) la machine cliente
- b) le serveur d'applications
- c) le serveur de base de données
- d) le navigateur

**10.** Le middleware assure le « nommage ». Cela veut dire :
- a) donner un nom au programmeur
- b) identifier la machine serveur où se trouve le service demandé, souvent grâce à un annuaire
- c) renommer les fichiers
- d) choisir le nom des variables

**11.** CORBA, RMI et SOAP appartiennent à la famille :
- a) des MOM
- b) de l'appel de procédure (ou de méthode) à distance
- c) des sockets UDP
- d) des bases de données

**12.** Une limite de RPC qui explique l'arrivée de RMI et CORBA :
- a) RPC est trop rapide
- b) RPC ne gère pas les objets ni les références distantes
- c) RPC n'utilise pas de réseau
- d) RPC ne marche qu'en Java

**13.** Dans RMI, le skeleton :
- a) est créé sur le client
- b) désérialise les arguments et appelle la méthode en local sur le serveur
- c) est l'annuaire
- d) est l'interface

**14.** Une classe RMI qui n'hérite pas de `UnicastRemoteObject` peut être rendue accessible avec :
- a) `Naming.lookup`
- b) `UnicastRemoteObject.exportObject(obj, 0)`
- c) `LocateRegistry.getRegistry()`
- d) rien, c'est impossible

**15.** Un paramètre RMI de type objet `Serializable` est transmis :
- a) par référence distante
- b) par copie (sérialisé)
- c) il ne peut pas être transmis
- d) comme une chaîne

**16.** Quelle classe sert à **chercher** l'objet distant côté client dans le cours RMI ?
- a) `ServerSocket`
- b) `Naming` (méthode `lookup`)
- c) `UnicastRemoteObject`
- d) `ORB`

**17.** CORBA est indépendant (plusieurs réponses) :
- a) du langage de programmation
- b) du système d'exploitation
- c) du constructeur
- d) de l'IDL

**18.** Le mot-clé IDL `inout` correspond à :
- a) un passage par valeur
- b) un passage par adresse
- c) un paramètre ignoré
- d) un retour de méthode

**19.** Le type IDL `long long` correspond en Java à :
- a) `int`
- b) `long`
- c) `double`
- d) `BigInteger`

**20.** Le type IDL `long double` correspond en Java à :
- a) `double`
- b) `long`
- c) aucune correspondance dans le tableau du cours
- d) `float`

**21.** Le fichier généré qui représente la souche côté client est :
- a) `IBanqueRemotePOA.java`
- b) `_IBanqueRemoteStub.java`
- c) `IBanqueRemoteHelper.java`
- d) `IBanqueRemoteOperations.java`

**22.** Le marshalling consiste à :
- a) traduire une invocation (ou une valeur) en message à envoyer
- b) compiler l'IDL
- c) chercher un objet dans l'annuaire
- d) créer un thread

**23.** IIOP est indépendant (plusieurs réponses) :
- a) du langage
- b) du système d'exploitation
- c) de la machine utilisée
- d) du réseau TCP/IP

**24.** L'adaptateur d'objets fait l'interface entre :
- a) le client et le stub
- b) les servants et l'ORB
- c) l'annuaire et le DNS
- d) deux ORB

**25.** Dans `Context ctx = new InitialContext();`, les paramètres de l'annuaire sont lus :
- a) dans les arguments de `main`
- b) dans le fichier `jndi.properties`
- c) dans le fichier IDL
- d) dans `module-info.java`

**26.** L'interface JNDI `Context` représente :
- a) un thread
- b) un ensemble de correspondances nom / objet d'un service de nommage
- c) une connexion TCP
- d) un fichier IDL

**27.** Dans le serveur CORBA, quelle instruction publie le servant sous le nom « BK » ?
- a) `orb.run("BK")`
- b) `ctx.rebind("BK", rootPOA.servant_to_reference(od))`
- c) `Naming.rebind("BK", od)`
- d) `ctx.lookup("BK")`

**28.** Côté client CORBA, `ctx.lookup("BK")` renvoie une référence qu'on transforme en stub avec :
- a) `(IBanqueRemote) ref`
- b) `IBanqueRemoteHelper.narrow((org.omg.CORBA.Object) ref)`
- c) `IBanqueRemoteHolder.value`
- d) `new IBanqueRemote(ref)`

**29.** `tnameserv` est à CORBA ce que … est à RMI :
- a) `idlj`
- b) `rmiregistry`
- c) `javac`
- d) `UnicastRemoteObject`

**30.** Un client CORBA est en C++ et le serveur en Java. Ce qui est possible grâce à :
- a) la sérialisation Java
- b) l'IDL, compilé vers chaque langage, et le protocole IIOP entre les ORB
- c) les sockets UDP
- d) RMI

> [!question]- Corrigé
> | N° | Réponse | Pourquoi |
> |---|---|---|
> | 1 | b | entités autonomes, réseau, messages (séance 1) |
> | 2 | b | la référence du serveur = [IP, port] |
> | 3 | c | le système attribue le port local du client |
> | 4 | b | `getLocalPort()` = port local |
> | 5 | a, b, c | l'`InputStream` de la socket est un flux de **communication** |
> | 6 | b | il n'appelle plus `accept()` pendant qu'il sert un client |
> | 7 | b | UDP ne garantit pas l'ordre |
> | 8 | b | adresse de socket = IP + port |
> | 9 | c | présentation / serveur d'applications / serveur de BD |
> | 10 | b | nommage = localiser le service, souvent par annuaire |
> | 11 | b | la famille RPC ; JMS est un MOM |
> | 12 | b | RPC : pas d'objet, pas de référence distante, types primitifs |
> | 13 | b | le stub est sur le client |
> | 14 | b | exposition explicite |
> | 15 | b | `Serializable` = copie ; `Remote` = référence |
> | 16 | b | `Naming.lookup(url)` + cast |
> | 17 | a, b, c | l'IDL est justement le contrat commun |
> | 18 | b | `inout` = passage par adresse |
> | 19 | b | IDL `long` = Java `int` ; `long long` = Java `long` |
> | 20 | c | case vide dans le tableau de la diapositive 17 |
> | 21 | b | `...POA` = skeleton |
> | 22 | a | unmarshalling = l'inverse |
> | 23 | a, b, c | IIOP fonctionne **sur** TCP/IP (*Internet* Inter-ORB Protocol) |
> | 24 | b | adaptateur = servants ↔ ORB |
> | 25 | b | `java.naming.factory.initial` et `java.naming.provider.url` |
> | 26 | b | `bind`, `rebind`, `lookup` |
> | 27 | b | on publie la **référence** du servant |
> | 28 | b | `narrow` de la classe Helper |
> | 29 | b | les deux sont des annuaires |
> | 30 | b | IDL neutre + ORB + IIOP |
