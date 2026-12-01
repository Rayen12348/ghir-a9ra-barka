---
date: 2026-12-01
ordre: 1
tags: [dar, fiche, simplification, revision, sockets, rmi, corba]
---
# Fiche simple — DAR, tout le cours

Le cours entier en mots simples. Pour les détails : les résumés des séances. Pour s'entraîner : [[Comment réviser DAR pour le QCM]].

> [!abstract] Le fil rouge du cours
> Deux programmes sur deux machines doivent se parler. On apprend **trois façons** de le faire, de la plus manuelle à la plus automatique :
> 1. **Sockets** : on envoie soi-même des octets (chapitre 1).
> 2. **RMI** : on appelle une méthode Java d'un objet distant (chapitre 2).
> 3. **CORBA** : pareil, mais entre langages différents (chapitre 3).
>
> À chaque fois il y a **un serveur qui attend** et **un client qui demande**. On lance **toujours le serveur d'abord**.

## 0. Les mots de base (séance 1)

| Mot | En simple |
|---|---|
| Système réparti | plusieurs ordinateurs indépendants qui ressemblent, pour l'utilisateur, à **un seul** système |
| Transparence | l'utilisateur ne voit pas que c'est réparti |
| Application répartie | des **traitements qui coopèrent** sur des **données réparties** |
| Service | ce qu'un composant offre, défini par un **contrat** |
| Interface | la description du contrat (les opérations offertes) |

## 1. Chapitre 1 — Les sockets

### L'image

Une **socket**, c'est une **prise** : chaque programme a la sienne, et on fait passer les données entre les deux. Il y a deux sortes de communication :

| | TCP (mode connecté) | UDP (mode non connecté) |
|---|---|---|
| Image | un **appel téléphonique** : on décroche, on parle, on raccroche | une **lettre** : on poste et on espère qu'elle arrive |
| Fiable ? | oui, et dans l'ordre | non, ni l'un ni l'autre |
| Rapide ? | plus lent | plus rapide |
| Exemples | email, fichiers | vidéo, jeux, mesures d'un capteur |

### TCP en Java, en 4 lignes

```java
// serveur
ServerSocket ss = new ServerSocket(2026);   // j'ouvre ma porte sur le port 2026
Socket s = ss.accept();                     // j'attends qu'un client frappe (bloquant)
// client
Socket s = new Socket("localhost", 2026);   // je frappe à la porte du serveur
// les deux : s.getInputStream() pour recevoir, s.getOutputStream() pour envoyer
```

Le serveur a **deux** sortes de sockets : la `ServerSocket` (la **porte d'entrée**) et une `Socket` par client (la **pièce** où on discute avec lui).

### Envoyer autre chose qu'un octet

`read()` et `write()` ne passent qu'**un octet** (0 à 255) : 400 arrive comme 144. Alors on **emballe** le flux :

| Je veux envoyer | J'envoie avec | Je reçois avec |
|---|---|---|
| du texte | `PrintWriter` + `println` | `BufferedReader` + `readLine` |
| un objet | `ObjectOutputStream` + `writeObject` | `ObjectInputStream` + `readObject` + **cast** |

Pour envoyer un objet, sa classe doit être **`Serializable`** (transformable en octets) et **exister des deux côtés**.

### Plusieurs clients en même temps

Un serveur simple sert **un client à la fois**. Pour en servir plusieurs : un **thread par client**. Le serveur est un **réceptionniste** : il accueille (`accept`), confie le client à un employé (`new Conversation(s).start()`) et retourne à l'accueil. On lance un thread avec **`start()`**, jamais `run()`.

### UDP en Java

```java
DatagramSocket socket = new DatagramSocket(2026);        // serveur : port fixe
DatagramPacket p = new DatagramPacket(new byte[1024], 1024);
socket.receive(p);                                       // attend un paquet
// p.getAddress() et p.getPort() = qui me l'a envoyé -> je réponds à cette adresse
```

Pas d'`accept()`, **une seule socket** pour tous les clients, et l'adresse du client est **dans chaque paquet**.

## 2. Chapitre 2 — Client/serveur, middleware et RMI

### Les couches et les tiers

Une application = **3 couches** : **présentation** (l'écran), **métier** (les calculs, les règles), **données** (le stockage).
Un **tier** = **une machine** (un niveau de déploiement) qui porte une ou plusieurs couches.

| Architecture | En simple |
|---|---|
| 2-tiers | client + serveur de données ; le métier est d'un côté, de l'autre, ou partagé |
| 3-tiers | 3 machines : client / serveur d'applications / serveur de BD |
| n-tiers | le **métier** est éclaté en **plusieurs services** (J2EE, .NET) |

### Le problème et la solution

Deux machines différentes ne codent pas les données pareil (x86 contre SPARC : l'ordre des octets ; Java contre C). Les sockets n'y peuvent rien : c'est **bas niveau** et pénible.

La solution, c'est un **middleware** (intergiciel) : un **traducteur-intermédiaire** entre les applications. Il **cache les différences** (machine, OS, langage), donne une **API simple** (on ne voit plus le réseau) et **retrouve** les services (annuaire).

| Famille de middleware | Idée | Exemples |
|---|---|---|
| appel à distance (RPC) | « j'appelle une fonction / méthode qui est ailleurs, et j'attends le résultat » | **RPC**, **RMI**, **CORBA**, **SOAP** |
| messages (MOM) | « je dépose un message, on le lira » | **JMS** |

RPC appelle des **procédures** avec des **types simples**, sans objets. RMI et CORBA ajoutent les **objets**.

### RMI : appeler la méthode d'un objet Java distant

L'image : le client parle à un **sosie** de l'objet (le **stub**). Le sosie emballe la demande, l'envoie au **skeleton** sur le serveur, qui la déballe et appelle le vrai objet. Le résultat fait le chemin inverse.

```mermaid
flowchart LR
  C["Client"] --> ST["Stub<br/>emballe"] --> SK["Skeleton<br/>déballe"] --> O["Objet réel<br/>sur le serveur"]
```

La recette en 4 étapes :

| Étape | Code |
|---|---|
| 1. l'interface (le contrat) | `interface Calcul extends Remote { double add(double a, double b) throws RemoteException; }` |
| 2. l'implémentation | `class CalculImpl extends UnicastRemoteObject implements Calcul` |
| 3. le serveur | `LocateRegistry.createRegistry(1099);` puis `Naming.rebind("rmi://localhost:1099/calcul", new CalculImpl());` |
| 4. le client | `Calcul stub = (Calcul) Naming.lookup("rmi://localhost:1099/calcul");` puis `stub.add(2, 3)` |

Le **registre RMI** (port **1099**) est l'**annuaire** : le serveur y inscrit l'objet sous un nom, le client le retrouve par ce nom. Le client n'a que l'**interface**, jamais l'implémentation. RMI ne marche qu'entre programmes **Java**.

## 3. Chapitre 3 — CORBA

### L'idée

RMI, c'est Java ↔ Java. **CORBA** permet **C++ ↔ Java ↔ autre chose**. Pour ça, on écrit le contrat dans un langage **neutre**, l'**IDL**, puis un outil (`idlj` pour Java) génère le code de chaque côté.

### Le vocabulaire en une ligne chacun

| Mot | En simple |
|---|---|
| **IDL** | le contrat neutre (pas de code, seulement des déclarations) |
| **ORB** | le **bus** qui transporte les appels entre les objets |
| **IIOP** | la langue que parlent les ORB sur le réseau |
| **Stub** (`_XStub`) | le sosie côté client |
| **Skeleton** (`XPOA`) | le relais côté serveur |
| **POA** | l'**adaptateur** qui branche les servants sur l'ORB (le minimum : le **RootPOA**) |
| **Servant** | le vrai objet, qui contient le code, dans le serveur |
| **IOR** | l'« adresse » unique d'un objet CORBA |
| **Helper** | sert à **caster** une référence (`narrow`) |
| **Holder** | sert aux paramètres **`out` / `inout`** |
| **Annuaire** (`tnameserv`, port **900**) | l'équivalent de `rmiregistry` |
| **JNDI** | l'API Java pour parler à un annuaire (`jndi.properties`) |

### IDL → Java

| IDL | Java |
|---|---|
| `module` | `package` |
| `interface` | `interface` |
| `struct` | classe `final` à champs publics |
| `long` | **`int`** (piège !) |
| `long long` | `long` |
| `string` | `String` |
| `sequence<T>` | `T[]` |
| `in` / `out` / `inout` | client → serveur / serveur → client / les deux |

### La recette CORBA

1. Écrire `Banque.idl`.
2. `idlj -fall -v Banque.idl` → génère stub, skeleton, Helper, Holder, Operations…
3. Écrire le **servant** : `class BanqueImpl extends IBanqueRemotePOA`.
4. Écrire le **serveur** en 5 étapes :

```java
ORB orb = ORB.init(args, null);                                              // 1. démarrer l'ORB
POA poa = POAHelper.narrow(orb.resolve_initial_references("RootPOA"));       // 2. prendre le RootPOA
poa.the_POAManager().activate();                                             //    et l'activer
Context ctx = new InitialContext();                                          // 3. l'annuaire (jndi.properties)
ctx.rebind("BK", poa.servant_to_reference(new BanqueImpl()));                // 4. publier la référence
orb.run();                                                                   // 5. attendre les clients
```

5. Écrire le **client** en 4 étapes : `new InitialContext()` → `ctx.lookup("BK")` → `IBanqueRemoteHelper.narrow(...)` → appeler les méthodes.
6. Lancer : **annuaire**, puis **serveur**, puis **client**.

`jndi.properties` pour CORBA :

```properties
java.naming.factory.initial = com.sun.jndi.cosnaming.CNCtxFactory
java.naming.provider.url = iiop://localhost:900
```

CORBA en Java demande le **JDK 8** (retiré à partir de Java 11).

## 4. Les trois techniques côte à côte

| | Sockets | RMI | CORBA |
|---|---|---|---|
| On manipule | des **octets** / flux | des **objets Java** | des **objets** de n'importe quel langage |
| Contrat | un protocole qu'on invente | interface Java `Remote` | fichier **IDL** |
| Côté client | `Socket` / `DatagramSocket` | **stub** | **stub** |
| Côté serveur | `ServerSocket` + threads | **skeleton** + `UnicastRemoteObject` | **skeleton (POA)** + servant |
| Trouver le serveur | IP + port connus | **rmiregistry** (1099) | **tnameserv** (900) via JNDI |
| Langages | tous | **Java seulement** | **tous** |

## 5. Les TP en une ligne chacun

| TP | Ce qu'on fait | La chose à retenir |
|---|---|---|
| [[Correction TP 1 - Sockets TCP\|TP 1]] | premier client/serveur TCP, puis x × 5 | un seul octet : 60 × 5 arrive comme 44 |
| [[Correction TP 2 - Sockets TCP, chaînes et objets\|TP 2]] | calculatrice en texte, puis avec un objet `Operation` | `PrintWriter` / `BufferedReader` ; `Serializable` + cast |
| [[Correction TP 3 - Serveur multithread\|TP 3]] | serveur multithread qui numérote les clients | un thread par client, `start()` |
| [[Correction TP 4 - Sockets UDP\|TP 4]] | bonjour, majuscules, heure en UDP | pas de connexion ; sans serveur, le client attend pour toujours |
| [[Correction TP 5 - Java RMI\|TP 5]] | calculatrice et banque en RMI | interface seule dans un JAR ; `extends UnicastRemoteObject` ou `exportObject` |
| [[Correction TP 6 - CORBA\|TP 6]] | banque en CORBA | IDL → `idlj` → servant → serveur → client ; annuaire d'abord |
