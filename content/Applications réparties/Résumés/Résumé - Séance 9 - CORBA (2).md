---
date: 2026-11-20
tags: [dar, corba, idl, idlj, orb, iiop, poa, jndi, naming]
---
# Résumé — Séance 9 : CORBA (2)

Support : [[Séance 9 - Chapitre 3 - CORBA (2).pdf]] · séance du 20/11/2026 · chapitre 3, diapositives 11 à 28 · précédente : [[Résumé - Séance 8 - CORBA (1)]] · suite : [[Résumé - Séance 10 - CORBA (3)]] · TP : [[Correction TP 6 - CORBA]]

> [!abstract] L'idée de la séance
> On termine l'**IDL** (règles, paramètres `in` / `out` / `inout`, compilation avec `idlj`, correspondance des types), puis on détaille l'**architecture** : **stub**, **skeleton**, **ORB**, **IIOP**, **adaptateur d'objets (POA)** et l'**annuaire** CORBA, auquel on accède en Java par **JNDI**. La séance se termine par la **démarche en 6 étapes** d'un projet CORBA et le début de l'exemple de la banque.

## 1. Règles d'IDL (diapos 12-13)

- Une interface est une **énumération d'opérations** et de **définitions de types de données**.
- Le mot-clé `interface` s'écrit **sans majuscule**, et la déclaration **se termine par un point-virgule** après l'accolade.
- Une interface supporte l'**héritage multiple**.

```text
interface Exemple {
    // contenu de l'interface
};

interface AutreExemple : Exemple1, Exemple2 {
    // contenu de l'interface
};
```

Une **opération** s'écrit :

```text
type_de_retour nom_de_l_operation ( liste_des_parametres ) ;
```

La liste des paramètres **peut être vide**. CORBA offre des **types de base** et des **types complexes** (struct, sequence…).

## 2. Les paramètres : `in`, `out`, `inout` (diapo 14)

Un paramètre a **trois parties** : le **modificateur**, le **type** (de base ou complexe) et le **nom**.

| Modificateur | Sens de l'échange |
|---|---|
| **`in`** | du **client** vers l'objet CORBA |
| **`out`** | en retour, de l'**objet CORBA** vers le **client** |
| **`inout`** | dans les deux sens : l'équivalent d'un **passage par adresse** |

> [!tip] `out` et `inout` en Java
> Java ne passe pas les paramètres par adresse. Pour `out` et `inout`, `idlj` utilise des classes **Holder** (`XHolder`) : le serveur écrit le résultat dans `holder.value` (voir la séance 10).

## 3. Compiler l'IDL (diapo 15)

La description IDL doit être **compilée** pour générer les **amorces** (souche et squelette) nécessaires à la communication entre processus :

```text
idlj -fall -v Premier.idl
```

| Option | Rôle |
|---|---|
| `-fall` | génère **tout** : les fichiers du **client** et du **serveur** |
| `-v` | mode **verbeux** : affiche des messages pendant la compilation |

Parmi les fichiers générés :
- **`PremierPOA.java`** : le **squelette** (skeleton) ;
- **`_PremierStub.java`** : la **souche** (stub).

> [!warning] Piège : qui est qui ?
> Le nom qui finit par **POA** est le **skeleton** (serveur). Le nom qui commence par **`_` et finit par Stub** est la **souche** (client).

## 4. Le mapping et les types (diapos 16-17)

Une description IDL est **traduite** vers un langage de programmation. Les règles de traduction s'appellent le **mapping** et **font partie de la spécification CORBA**. Grâce au mapping, deux fournisseurs d'ORB offrent le **même modèle de programmation** : c'est la **portabilité** des applications.

| IDL | Java |
|---|---|
| `boolean` | `boolean` |
| `octet` | `byte` |
| `short`, `unsigned short` | `short` |
| `long`, `unsigned long` | **`int`** |
| `long long`, `unsigned long long` | **`long`** |
| `float` | `float` |
| `double` | `double` |
| `long double` | (pas de correspondance) |
| `char` | `char` |
| `string` | `String` |

> [!warning] Le piège n° 1 du QCM
> En IDL, **`long` = 32 bits**, donc **`int` en Java**. Le `long` de Java correspond à **`long long`** en IDL. Ainsi `long code` dans l'IDL de la banque devient `int code` en Java.

## 5. Stub et skeleton (diapo 18)

Ils sont **générés à partir de l'IDL**, dans le(s) langage(s) cible(s).

| | **Stub** (souche) | **Skeleton** (squelette) |
|---|---|---|
| Où | code généré **sur le client** | code généré **sur le serveur** (placé sur la machine du serveur) |
| Interface entre | l'**objet** (client) et l'**ORB** | l'**implémentation** et l'**ORB** |
| Aller | traduit l'invocation en message (**marshalling**) | traduit le message en invocation de l'implémentation (**unmarshalling**) |
| Retour | traduit le message en valeur de retour (**unmarshalling**) | traduit la valeur de retour en message (**marshalling**) |

## 6. L'ORB (diapos 19-20)

> [!definition] ORB
> L'**ORB** (*Object Request Broker*) est un ensemble de fonctions (classes Java, bibliothèques C++) qui implémentent un **bus virtuel** par lequel les objets **envoient et reçoivent des requêtes et des réponses**, de manière **transparente et portable**.

Rôle : il joue le **médiateur** (*broker*) entre les objets à travers le réseau :
- il **isole les clients des serveurs** ;
- un client peut interagir avec un serveur **sans connaître ni son adresse ni son fonctionnement** ;
- il **transporte les messages** entre les objets ;
- il **relie les stubs aux skeletons** correspondants, et inversement ;
- il assure la **localisation et la désignation** des objets.

Principe de fonctionnement :
1. le client demande à l'agent (l'ORB) l'exécution d'un service (une méthode sur un objet) ;
2. l'agent **identifie un serveur** capable de fournir ce service ;
3. l'agent **transmet la requête** au serveur.

Caractéristiques : clients et serveurs sont **isolés** et **n'ont pas à se connaître** ; on peut **ajouter de nouveaux clients et serveurs sans modifier l'existant** ; les informations de l'ORB n'ont pas à figurer dans le code des clients et des serveurs.

> [!definition] IIOP
> Les objets CORBA communiquent par le protocole **IIOP** (*Internet Inter-ORB Protocol*), **indépendant** du langage, du système d'exploitation et de la machine.

## 7. L'adaptateur d'objets (diapo 21)

L'**adaptateur d'objets** est l'**interface entre les servants et l'ORB**. Il :
- **adapte** les concepts d'un objet CORBA aux réalités du **langage**, de l'**OS** et de la **plateforme matérielle** du serveur ;
- permet à l'implémentation d'un objet d'**accéder aux services de l'ORB** ;
- fournit une **API** qui fait la correspondance entre les **références** et les **implémentations** d'objets, dans les deux sens ;
- **génère les références (IOR)** des objets à partir des implémentations ;
- **active et désactive** les objets ;
- **aiguille** les invocations : il lit les requêtes du client, identifie l'objet distant et appelle la bonne méthode.

Il existe plusieurs types d'adaptateurs, entre autres le **POA** (*Portable Object Adapter*).

## 8. Les services CORBA et l'annuaire (diapo 22)

Pour accélérer le développement, l'**OMG** a spécifié un ensemble de **services**. L'**annuaire CORBA** (service de nommage, *Naming Service*) en est un :
- c'est un **serveur** qui enregistre des associations **nom / référence d'objet** ;
- un **serveur** y **enregistre** ses objets ;
- un **client** y **récupère** l'accès à un objet.

```mermaid
sequenceDiagram
  participant S as Serveur
  participant N as Naming Service
  participant C as Client
  S->>N: enregistre (nom, référence du servant)
  C->>N: nom de l'objet
  N-->>C: référence de l'objet (IOR)
  C->>S: appel de méthode (IIOP, via stub, ORB, skeleton)
  S-->>C: réponse de la méthode
```

## 9. L'API JNDI (diapos 23-25)

**JNDI** (*Java Naming and Directory Interface*) fournit une **interface unique** pour utiliser **différents services de nommage ou d'annuaire**, avec une **API standard**. Un service de nommage associe un **nom unique** à un objet pour le retrouver facilement. Exemples :

| Service | Rôle |
|---|---|
| **DNS** (*Domain Name System*) | sur Internet : nom de domaine ↔ adresse IP |
| **COS Naming** (*Common Object Services*) | le service de nommage de **CORBA** : stocker et obtenir des références d'objets CORBA |

**L'interface `Context`** représente un ensemble de correspondances nom / objet :

| Méthode | Rôle |
|---|---|
| `void bind(String name, Object obj)` | **ajouter** une nouvelle correspondance nom / objet |
| `void rebind(String name, Object obj)` | **redéfinir** l'association, en **écrasant** l'ancienne si elle existe |
| `lookup(String name)` | **renvoyer l'objet** à partir de son nom |

> [!remarque] Type de retour de `lookup`
> La diapositive 24 écrit `Remote lookup(String name)`. Dans l'API JNDI, `Context.lookup` renvoie un **`Object`** (c'est pour cela que le client du TP 6 écrit `Object ref = ctx.lookup("BK")`). `Naming.lookup` de RMI, lui, renvoie bien un `Remote`.

**La classe `InitialContext`** implémente `Context`. Ses deux paramètres de base :

| Paramètre | Rôle | Valeur pour CORBA |
|---|---|---|
| `java.naming.factory.initial` | la **classe du fournisseur** du contexte initial | `com.sun.jndi.cosnaming.CNCtxFactory` |
| `java.naming.provider.url` | l'**URL du service** | `iiop://localhost:900` |

## 10. La démarche d'un projet CORBA (diapo 26)

1. **Fichier IDL** (indépendant du langage).
2. **Compilation IDL** : génération des **stubs et skeletons**, des **interfaces** des objets distants et des **classes du modèle**.
3. **Implémentation de l'objet distant** (le **servant**).
4. **Création du serveur**.
5. **Création du client**.
6. **Déploiement et lancement** : (a) lancer le **Naming Service**, (b) lancer le **serveur**, (c) lancer le **client**.

> [!important] L'ordre de lancement
> **Annuaire, puis serveur, puis client.** Sans annuaire, le serveur ne peut pas publier sa référence ; sans serveur, le client ne trouve rien.

## 11. Début de l'exemple : la banque (diapos 27-28)

On veut gérer des **comptes bancaires** avec CORBA. Le cours se limite à la méthode **`conversion`** ; le **TP 6** complète l'exemple, comme le TP RMI.

Le fichier `Banque.idl` est créé dans `src` du projet serveur. Le **module** joue le rôle d'un package :

```text
module corbaBanque {
    interface IBanqueRemote {            // interface de l'objet distant
        double conversion(in float mt);  // le type retourné est primitif
    };
};
```

Suite : [[Résumé - Séance 10 - CORBA (3)]].

## Questions de révision

1. Citer trois règles d'écriture d'une interface IDL.
2. Que signifient `in`, `out`, `inout` ?
3. Que font les options `-fall` et `-v` d'`idlj` ? Quel fichier généré est le stub, lequel est le skeleton ?
4. En quoi se traduit `long` IDL en Java ? Et `long long` ? Et `string` ?
5. Qu'est-ce que le mapping, et pourquoi garantit-il la portabilité ?
6. Donner quatre rôles de l'ORB. Quel protocole utilise-t-il ?
7. Quel est le rôle de l'adaptateur d'objets ? Comment s'appelle celui qu'on utilise ?
8. Qu'est-ce que JNDI ? Donner les deux paramètres d'`InitialContext` pour CORBA.
9. Différence entre `bind` et `rebind` ?
10. Donner les 6 étapes d'un projet CORBA et l'ordre de lancement.

> [!question]- Réponses
> 1. `interface` en minuscules ; `;` après l'accolade fermante ; héritage multiple possible (et une opération = type de retour, nom, paramètres).
> 2. `in` : client → objet ; `out` : objet → client ; `inout` : les deux sens (passage par adresse).
> 3. `-fall` génère les fichiers client et serveur ; `-v` affiche les messages. `_PremierStub.java` = stub ; `PremierPOA.java` = skeleton.
> 4. `int` ; `long` ; `String`.
> 5. Les règles de traduction de l'IDL vers un langage, définies par la spécification CORBA : tous les ORB génèrent le même code, donc l'application est portable.
> 6. Médiateur entre objets, isole clients et serveurs, transporte les messages, relie stubs et skeletons, localise et désigne les objets. Protocole IIOP.
> 7. Faire le lien entre l'ORB et les servants : générer les IOR, activer / désactiver les objets, aiguiller les requêtes. Le POA (*Portable Object Adapter*).
> 8. Une API Java unique pour accéder à différents services de nommage. `java.naming.factory.initial = com.sun.jndi.cosnaming.CNCtxFactory` et `java.naming.provider.url = iiop://localhost:900`.
> 9. `bind` ajoute une nouvelle association ; `rebind` la remplace si elle existe déjà.
> 10. IDL, compilation IDL, servant, serveur, client, déploiement. Lancer l'annuaire, puis le serveur, puis le client.
