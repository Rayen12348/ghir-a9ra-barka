---
date: 2026-12-01
ordre: 5
tags: [dar, qcm, examen, tp, sockets, rmi, corba, java]
---
# QCM — Les TP 1 à 6 : lire du code et prévoir l'affichage

Corrections : [[Correction TP 1 - Sockets TCP]], [[Correction TP 2 - Sockets TCP, chaînes et objets]], [[Correction TP 3 - Serveur multithread]], [[Correction TP 4 - Sockets UDP]], [[Correction TP 5 - Java RMI]], [[Correction TP 6 - CORBA]] · précédent : [[QCM - Chapitre 3 - CORBA]] · suite : [[Examen blanc QCM]]

> [!info] Mode d'emploi
> Ces questions portent sur le **code** et sur ce qui **s'affiche**. Toutes les sorties citées ont été obtenues en exécutant les programmes (JDK 8). Une seule bonne réponse, sauf mention « plusieurs réponses ».

## TP 1 : sockets TCP

**1.** On lance seulement le serveur du TP 1. La console affiche `Je suis un serveur en attente la connexion d'un client` et le programme ne se termine pas. Pourquoi ?
- a) il y a une boucle infinie dans le code
- b) il est bloqué dans `accept()`, qui attend un client
- c) le port 1234 est occupé
- d) il attend une saisie au clavier

> [!question]- Réponse
> **b.**

**2.** On lance le client **sans** le serveur. Il affiche :
- a) `Veuiller verifier l'adresse du serveur`
- b) `erreur:Connection refused`
- c) `un client est connecté`
- d) rien, il attend

> [!question]- Réponse
> **b.** `ConnectException` (sous-classe d'`IOException`). Avec Java 8 : `Connection refused (Connection refused)`.

**3.** Le client se connecte à `"localhst"` (faute de frappe). Quelle exception ?
- a) `ConnectException`
- b) `UnknownHostException`
- c) `BindException`
- d) `NullPointerException`

> [!question]- Réponse
> **b.** Le nom de machine est introuvable : message « Veuiller verifier l'adresse du serveur ».

**4.** On lance le serveur du TP 1 deux fois. La deuxième instance affiche :
- a) `un client est connecté`
- b) `erreur:Address already in use (Bind failed)`
- c) `Connection refused`
- d) rien

> [!question]- Réponse
> **b.** Le port 1234 est déjà pris par la première.

**5.** Dans un `try`, on écrit `catch (IOException e)` **avant** `catch (UnknownHostException e)`. Résultat :
- a) ça marche
- b) erreur de compilation : `UnknownHostException` est déjà attrapée (c'est une sous-classe d'`IOException`)
- c) le deuxième `catch` attrape tout
- d) erreur à l'exécution

> [!question]- Réponse
> **b.** Toujours la sous-classe en premier.

**6.** Exercice 2 du TP 1 (`write(x)` / `read()`, le serveur renvoie x × 5). L'utilisateur tape 60. Le client affiche :
- a) 300
- b) 44
- c) 60
- d) une exception

> [!question]- Réponse
> **b.** 300 modulo 256 = 44 (un seul octet).

**7.** Jusqu'à quelle valeur de x le calcul x × 5 du TP 1 est-il juste ?
- a) 255
- b) 51
- c) 127
- d) sans limite

> [!question]- Réponse
> **b.** 51 × 5 = 255, la plus grande valeur d'un octet.

**8.** `is.read()` renvoie -1 quand :
- a) le nombre envoyé est négatif
- b) la fin du flux est atteinte (l'autre côté a fermé sans rien envoyer)
- c) le port est fermé
- d) la valeur dépasse 255

> [!question]- Réponse
> **b.**

## TP 2 : chaînes et objets

**9.** Pourquoi la partie A du TP 2 peut-elle envoyer 1000 alors que le TP 1 ne le pouvait pas ?
- a) le port est différent
- b) le nombre voyage en texte (`println` / `readLine`), donc sur plusieurs octets
- c) le serveur est multithread
- d) on utilise UDP

> [!question]- Réponse
> **b.** Résultat réel : `1000 * 5 = 5000`.

**10.** 1re démarche : le serveur lit `"34 * 55"` et fait `split(" ")`. Le tableau obtenu est :
- a) `["34 * 55"]`
- b) `["34", "*", "55"]`
- c) `["34", "55"]`
- d) `["3", "4", "*", "5", "5"]`

> [!question]- Réponse
> **b.**

**11.** Un programme envoie `34*55` (sans espaces) au serveur de la 1re démarche. Le serveur :
- a) affiche 1870
- b) s'arrête sur `NumberFormatException: For input string: "34*55"`
- c) renvoie 0
- d) attend la suite

> [!question]- Réponse
> **b.** Testé : `split` ne trouve qu'un morceau, que `parseInt` ne sait pas lire.

**12.** Avec des `int`, le client de la calculatrice tape `100 / 7`. Il reçoit :
- a) 14.285714
- b) 14
- c) 15
- d) une exception

> [!question]- Réponse
> **b.** Division **entière**.

**13.** 2e démarche : la classe `Operation` n'implémente pas `Serializable`. Que se passe-t-il ?
- a) rien, ça marche
- b) `NotSerializableException` au `writeObject` du client
- c) `ClassNotFoundException` au `readObject`
- d) erreur de compilation

> [!question]- Réponse
> **b.** Testé : le client affiche `erreur:severpackage.Operation`, le serveur `writing aborted; java.io.NotSerializableException`. Le code **compile** quand même.

**14.** Le client et le serveur sont dans deux projets, et `Operation` est dans le package `client` d'un côté et `serveur` de l'autre. Au `readObject`, on obtient :
- a) l'objet, sans problème
- b) une `ClassNotFoundException` : la classe doit avoir le même nom complet (package compris) des deux côtés
- c) une `NotSerializableException`
- d) un `null`

> [!question]- Réponse
> **b.**

**15.** Pourquoi faut-il `(Operation) ois.readObject()` ?
- a) pour convertir en texte
- b) parce que `readObject()` renvoie un `Object`
- c) pour sérialiser
- d) ce n'est pas nécessaire

> [!question]- Réponse
> **b.**

## TP 3 : serveur multithread

**16.** Dans le serveur multithread, on remplace `new Conversation(s, numCli).start()` par `.run()`. Conséquence :
- a) aucune
- b) le serveur traite les clients l'un après l'autre : il ne revient à `accept()` qu'après avoir fini avec le client courant
- c) erreur de compilation
- d) le serveur s'arrête

> [!question]- Réponse
> **b.**

**17.** Trois clients sont lancés presque en même temps. Le numéro reçu par chacun dépend :
- a) de l'ordre de lancement dans Eclipse
- b) de l'ordre de connexion au serveur
- c) de leur port
- d) de l'ordre alphabétique

> [!question]- Réponse
> **b.** Testé : le client lancé en dernier s'est connecté en premier et a eu le numéro 1.

**18.** Pourquoi la méthode `run()` de `Conversation` contient-elle un `try / catch` au lieu de `throws IOException` ?
- a) par habitude
- b) parce que `run()` redéfinit la méthode de `Thread`, qui ne déclare aucune exception
- c) parce que `IOException` n'existe pas dans les threads
- d) pour fermer la socket

> [!question]- Réponse
> **b.**

**19.** Le serveur multithread tourne. On le relance sans l'arrêter. Résultat :
- a) deux serveurs se partagent les clients
- b) le deuxième échoue : `Address already in use`
- c) le premier s'arrête
- d) rien ne change

> [!question]- Réponse
> **b.** Il faut cliquer sur **Terminate** avant de relancer.

**20.** Plusieurs réponses. Dans le serveur multithread de la calculatrice :
- a) le thread principal boucle sur `accept()`
- b) chaque client a son propre thread et sa propre socket de service
- c) un client lent bloque les autres
- d) le serveur ne s'arrête jamais tout seul

> [!question]- Réponse
> **a, b, d.**

## TP 4 : sockets UDP

**21.** On lance le client UDP **sans** serveur. Que se passe-t-il ?
- a) `Connection refused` immédiatement
- b) aucune erreur : le paquet est perdu et le client reste bloqué dans `receive()`
- c) `UnknownHostException`
- d) le client reçoit un paquet vide

> [!question]- Réponse
> **b.** Testé : toujours bloqué après 4 secondes. Différence majeure avec TCP.

**22.** On lance le client UDP deux fois. Le serveur affiche deux ports d'expéditeur différents (37093 puis 55891). Pourquoi ?
- a) c'est une erreur
- b) `new DatagramSocket()` lie chaque client à un port libre choisi au hasard
- c) le serveur change de port
- d) UDP n'utilise pas de port

> [!question]- Réponse
> **b.**

**23.** Le serveur répond avec `new DatagramPacket(r, r.length, paquet.getAddress(), paquet.getPort())`. `paquet` est :
- a) le paquet que le serveur va envoyer
- b) le paquet reçu du client : on répond à son expéditeur
- c) un paquet vide
- d) le paquet d'un autre serveur

> [!question]- Réponse
> **b.**

**24.** Le client lit `new String(recu.getData())` au lieu de `new String(recu.getData(), 0, recu.getLength())`. Que voit-on ?
- a) exactement le message
- b) le message suivi des octets restants du tableau de 1024
- c) une exception
- d) rien

> [!question]- Réponse
> **b.**

**25.** Dans `new SimpleDateFormat("dd/MM/yyyy HH:mm:ss")` :
- a) `MM` = minutes, `mm` = mois
- b) `MM` = mois, `mm` = minutes, `HH` = heure sur 24 h
- c) `HH` = heure sur 12 h
- d) `yyyy` = jour de l'année

> [!question]- Réponse
> **b.** Réponse réelle du serveur : `01/12/2026 21:59:18`.

## TP 5 : RMI

**26.** Que contient `calculClient.jar` ?
- a) toutes les classes du serveur
- b) seulement l'interface `CalculInterface` (et le manifeste)
- c) `CalculImpl` et `CalculServer`
- d) le client

> [!question]- Réponse
> **b.** Vérifié avec `jar tf`. L'implémentation ne quitte jamais le serveur.

**27.** Que contient `banqueClient.jar` ?
- a) `BanqueInterface` seulement
- b) `BanqueInterface` et `Compte`
- c) `BanqueImpl` et `Compte`
- d) `BanqueServer`

> [!question]- Réponse
> **b.** Le client crée et reçoit des objets `Compte`.

**28.** Pourquoi le constructeur de `CalculImpl` déclare-t-il `throws RemoteException` ?
- a) par convention
- b) parce que le constructeur de `UnicastRemoteObject` (appelé par `super()`) lève `RemoteException`
- c) parce que l'addition peut échouer
- d) ce n'est pas obligatoire

> [!question]- Réponse
> **b.** L'exposition a lieu dès la construction.

**29.** Dans `UnicastRemoteObject.exportObject(banque, 0)`, le `0` signifie :
- a) aucun client autorisé
- b) un port anonyme choisi par le système
- c) le port 1099
- d) zéro thread

> [!question]- Réponse
> **b.**

**30.** On lance `CalculServer` alors qu'un autre `CalculServer` tourne déjà. Message :
- a) `Connection refused`
- b) `ExportException: Port already in use: 1099`
- c) `NotBoundException`
- d) rien

> [!question]- Réponse
> **b.** Testé.

**31.** Le client fait `Naming.lookup("rmi://localhost:1099/calcule")` alors que le serveur a publié `calcul`. Exception :
- a) `RemoteException`
- b) `NotBoundException: calcule`
- c) `ClassCastException`
- d) `UnknownHostException`

> [!question]- Réponse
> **b.** Testé.

**32.** Le client RMI est lancé sans serveur. Exception :
- a) `NotBoundException`
- b) `java.rmi.ConnectException: Connection refused to host: localhost`
- c) `NullPointerException`
- d) aucune

> [!question]- Réponse
> **b.** Testé.

**33.** Pourquoi le serveur de la banque utilise-t-il le port 1100 ?
- a) RMI l'exige
- b) pour pouvoir tourner en même temps que le serveur de la calculatrice, qui a déjà créé un registre sur 1099
- c) 1099 est réservé à CORBA
- d) pour UDP

> [!question]- Réponse
> **b.**

**34.** Pourquoi `Compte` doit-il implémenter `Serializable` dans le TP 5 ?
- a) parce qu'il est passé en paramètre et renvoyé par des méthodes distantes : il voyage par copie
- b) parce qu'il hérite de `UnicastRemoteObject`
- c) pour être stocké dans la `HashMap`
- d) ce n'est pas nécessaire

> [!question]- Réponse
> **a.**

## TP 6 : CORBA

**35.** Pourquoi le TP 6 exige-t-il un JDK ≤ 1.8 ?
- a) Eclipse ne marche pas avec Java 17
- b) `idlj`, `tnameserv` et les packages `org.omg.*` ont été retirés du JDK à partir de Java 11
- c) CORBA n'existe qu'en C++
- d) pour la vitesse

> [!question]- Réponse
> **b.** Testé avec Java 17 : `package org.omg.CORBA does not exist`.

**36.** Sous Linux, pourquoi lance-t-on `tnameserv -ORBInitialPort 1050` au lieu du port 900 ?
- a) 900 est réservé à RMI
- b) un port inférieur à 1024 demande les droits administrateur
- c) 1050 est plus rapide
- d) IIOP l'exige

> [!question]- Réponse
> **b.** Il faut alors `iiop://localhost:1050` dans `jndi.properties`.

**37.** Le client a créé le compte 1 avec 500, puis fait `verser(1, 300)`. `getCompte(1).solde` vaut :
- a) 500.0
- b) 800.0
- c) 300.0
- d) 200.0

> [!question]- Réponse
> **b.** Sortie réelle : `Compte 1 : solde = 800.0`.

**38.** Pourquoi écrit-on `c.solde` et pas `c.getSolde()` dans le TP 6 ?
- a) c'est une erreur
- b) `Compte` vient d'une struct IDL : `idlj` génère une classe à champs publics, sans getters
- c) parce que `solde` est statique
- d) parce que le TP 5 avait déjà `getSolde()`

> [!question]- Réponse
> **b.**

**39.** Le servant renvoie `null` dans `getCompte` pour un code inconnu. Le client reçoit :
- a) `null`
- b) `org.omg.CORBA.UNKNOWN` (causé par une `NullPointerException` côté serveur)
- c) un compte vide
- d) `NotBoundException`

> [!question]- Réponse
> **b.** Testé : une struct IDL ne peut pas valoir `null`.

**40.** On lance le client CORBA alors que `tnameserv` n'est pas lancé. Le client :
- a) fonctionne quand même
- b) échoue avec `COMM_FAILURE` dès `ctx.lookup`, car l'annuaire est injoignable
- c) attend indéfiniment
- d) affiche l'IOR

> [!question]- Réponse
> **b.** Testé.

**41.** L'annuaire tourne, mais le serveur a été arrêté. Le client :
- a) reçoit `NotBoundException`
- b) obtient l'ancienne référence, puis `COMM_FAILURE` au premier appel de méthode
- c) fonctionne
- d) relance le serveur

> [!question]- Réponse
> **b.** Testé : l'annuaire garde la référence, mais plus personne ne répond.

**42.** Dans Eclipse, après avoir lancé `idlj` par **External Tools**, le package `corbaBanque` n'apparaît pas. Il faut :
- a) relancer Eclipse
- b) faire **Refresh** (F5) sur le projet
- c) recompiler en Java 17
- d) supprimer `jndi.properties`

> [!question]- Réponse
> **b.** C'est l'étape « Run ensuite sur votre projet > refresh » de l'énoncé.
