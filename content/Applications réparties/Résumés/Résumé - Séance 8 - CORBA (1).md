---
date: 2026-11-13
tags: [dar, corba, idl, orb, ior, servant, middleware]
---
# Résumé — Séance 8 : CORBA (1)

Support : [[Séance 8 - Chapitre 3 - CORBA (1).pdf]] · séance du 13/11/2026 · chapitre 3, diapositives 1 à 10 · précédente : [[Résumé - Séance 7 - Java RMI]] · suite : [[Résumé - Séance 9 - CORBA (2)]]

> [!abstract] L'idée de la séance
> RMI ne marche qu'entre programmes **Java**. **CORBA** fait la même chose (appeler un objet distant) **entre langages et plateformes différents**. Pour cela, le service est décrit dans un langage **neutre**, l'**IDL**, d'où l'on génère le code Java, C++… de chaque côté. Les objets se parlent à travers l'**ORB**, un « bus » logiciel, avec le protocole **IIOP**.

## 1. Le problème : intégrer des applications (diapo 2)

Il n'y a **pas de consensus** sur :
- les **langages** de programmation ;
- les **plateformes** de développement ;
- les **systèmes d'exploitation** ;
- les **protocoles réseau** ;
- les **formats des données** manipulées par les applications.

D'où la recherche d'un **consensus pour l'interopérabilité** : c'est CORBA.

## 2. Qu'est-ce que CORBA ? (diapos 3-4)

> [!definition] CORBA
> **CORBA** (*Common Object Request Broker Architecture*) est un **middleware** qui permet de créer des **applications réparties multi-langages et multiplateformes**. C'est une **architecture et une infrastructure ouverte, indépendante du constructeur**, utilisable par des applications en réseau **quels que soient** l'ordinateur, le système d'exploitation, le langage de programmation et le type de réseau.

CORBA adopte une approche **essentiellement orientée objet**. Elle est spécifiée par l'**OMG** (*Object Management Group*, voir la séance 9).

Principe simplifié (diapo 4) : un **objet client** et un **objet serveur**, chacun sur sa machine, communiquent **à travers le middleware**, sans se soucier du réseau.

## 3. Le modèle objet de CORBA (diapo 5)

- Un système distribué est vu comme une **collection d'objets qui interagissent**.
- Un **serveur CORBA peut héberger plusieurs objets CORBA** :
  - chaque objet est accessible **indépendamment** des autres objets du serveur ;
  - chaque objet exprime son **offre de services** sous forme d'une **interface IDL** ;
  - l'IDL est un langage de description de services **neutre** ;
  - l'interface est la **vue cliente** de l'objet : la liste des services offerts (les méthodes).

## 4. Objet CORBA, servant et IOR (diapo 6)

| Terme | Définition |
|---|---|
| **Objet CORBA** | une « variable globale au réseau » qui peut être **localisée par un ORB** et **recevoir des requêtes** de clients. C'est la **vue logique**, l'abstraction accessible au client. En Java : **`org.omg.CORBA.Object`** |
| **Servant** | l'**objet concret**, écrit dans un langage de programmation, qui existe **dans la mémoire d'un serveur** et contient le **code** qui implémente l'objet CORBA |
| **Référence d'objet (IOR)** | *Interoperable Object Reference* : l'**identité** d'un objet CORBA, que les clients utilisent pour appeler des méthodes sur ses instances (les servants) |

> [!warning] Deux `Object` différents
> `org.omg.CORBA.Object` n'est **pas** `java.lang.Object`. Les méthodes CORBA renvoient souvent un `org.omg.CORBA.Object`, qu'on **caste** vers le bon type avec la méthode statique **`narrow`** de la classe **`MonTypeHelper`** (par exemple `IBanqueRemoteHelper.narrow(ref)`).

Une IOR ressemble à `IOR:010000002a00000049444c3a...` : une longue chaîne hexadécimale. En la décodant, on y lit notamment le **type de l'objet** (`IDL:corbaBanque/IBanqueRemote:1.0` dans le TP 6), l'**adresse** et le **port** du serveur.

## 5. L'architecture de CORBA (diapo 7)

```mermaid
flowchart LR
  subgraph Client
    OC["Objet C++"] --> STUB["Stub"]
    STUB --> ORB1["ORB"]
  end
  subgraph Serveur
    ORB2["ORB"] --> AO["Adaptateur d'objet"]
    AO --> SK["Skeleton"]
    SK --> OJ["Objet Java"]
  end
  ORB1 <-- "réseau IIOP" --> ORB2
  IDL["IDL"] -. génère .-> STUB
  IDL -. génère .-> SK
```

Le client peut être en **C++** et le serveur en **Java** : les deux partagent seulement l'**IDL**, d'où l'on génère le **stub** (côté client) et le **skeleton** (côté serveur). Les deux **ORB** communiquent par le protocole **IIOP**. Côté serveur, l'**adaptateur d'objet** fait le lien entre l'ORB et le servant. Ces composants sont détaillés à la séance 9.

## 6. Le langage IDL (diapos 8-9)

> [!definition] IDL
> **IDL** (*Interface Definition Language*) est un **langage neutre** de définition des services proposés par un objet serveur CORBA.

- L'interface IDL est le **contrat** entre le client et le serveur.
- C'est un **langage de spécification**, **pas un langage de programmation** : il ne contient **pas de code**, seulement des déclarations. Il est **indépendant** du langage d'implémentation, côté client comme côté serveur.
- **Seules les méthodes de l'interface** peuvent être invoquées à distance.
- Sa syntaxe **ressemble beaucoup au C / C++**.

Structure d'un fichier IDL : **trois éléments principaux**.

| Élément | Rôle |
|---|---|
| **module** | un **espace de définitions** (comme un package) |
| **interface** | un **regroupement de services** |
| **méthode** (opération) | **un** service |

```text
module nomModule {
    struct NomStruct {
        double x;
        double y;
    };
    interface nomInterface {
        void methode1();
        long methode2();
        void methode3(in long param, out long result);
    };
};
```

## 7. Du fichier IDL au Java (diapo 10)

On compile le fichier IDL avec **`idlj`** (fourni par le JDK, jusqu'au JDK 8) :

```text
idlj -fall nomFichier.idl
```

Règles de passage (*mapping*) de l'IDL vers Java :

| IDL | Java |
|---|---|
| un **module** | un **package** |
| une **interface** | une **interface** Java |
| une **structure** (`struct`) | une classe **`final`** avec un **constructeur** (et un constructeur vide) |
| une **méthode** | une méthode **publique** |

La `struct NomStruct` ci-dessus devient :

```java
package nomModule;

public final class NomStruct implements org.omg.CORBA.portable.IDLEntity {
    public double x = (double) 0;
    public double y = (double) 0;

    public NomStruct() {
    }

    public NomStruct(double _x, double _y) {
        x = _x;
        y = _y;
    }
}
```

> [!tip] Les champs sont publics
> Une struct IDL devient une classe à **attributs publics**, sans getters : on écrit `c.code`, `c.solde` (c'est ce qu'on fait dans le TP 6). `IDLEntity` hérite de `Serializable`.

## 8. RMI ou CORBA ?

| | RMI | CORBA |
|---|---|---|
| Langages | Java seulement | multi-langages (Java, C++…) |
| Description du service | une **interface Java** `extends Remote` | un fichier **IDL**, compilé par `idlj` |
| Côté client | stub | stub (`_XStub`) |
| Côté serveur | skeleton | skeleton (`XPOA`) + **adaptateur d'objet** (POA) |
| Bus / transport | JRMP sur TCP | **ORB** + **IIOP** |
| Annuaire | `rmiregistry` (port 1099) | service de nommage **COS Naming** (`tnameserv`, port 900) |

La ligne « JRMP » est un complément hors diapositives : c'est le nom du protocole natif de RMI.

## Questions de révision

1. Sur quoi n'y a-t-il pas de consensus, ce qui justifie CORBA ?
2. Définir CORBA en une phrase.
3. Quelle est la différence entre un objet CORBA et un servant ?
4. Que signifie IOR et à quoi sert-elle ?
5. Pourquoi ne faut-il pas confondre `org.omg.CORBA.Object` et `java.lang.Object` ? Comment caste-t-on un `org.omg.CORBA.Object` ?
6. L'IDL est-il un langage de programmation ? Quels sont ses trois éléments principaux ?
7. En quoi se traduisent un module, une interface et une struct IDL en Java ?

> [!question]- Réponses
> 1. Langages, plateformes de développement, systèmes d'exploitation, protocoles réseau, formats de données.
> 2. Un middleware orienté objet qui permet de créer des applications réparties multi-langages et multiplateformes, ouvert et indépendant du constructeur.
> 3. L'objet CORBA est la vue logique accessible au client ; le servant est l'objet concret, dans la mémoire du serveur, qui contient le code.
> 4. *Interoperable Object Reference* : l'identité d'un objet CORBA, que le client utilise pour appeler ses méthodes.
> 5. Ce sont deux classes différentes ; les méthodes CORBA renvoient un `org.omg.CORBA.Object`. On le caste avec `MonTypeHelper.narrow(...)`.
> 6. Non, c'est un langage de spécification, neutre. Module, interface, méthode.
> 7. Package, interface Java, classe `final` (attributs publics, constructeurs) qui implémente `IDLEntity`.
