---
date: 2026-11-27
tags: [dar, corba, idl, idlj, poa, servant, jndi, tnameserv, java]
---
# Résumé — Séance 10 : CORBA (3)

Support : [[Séance 10 - Chapitre 3 - CORBA (3).pdf]] · séance du 27/11/2026 · chapitre 3, diapositives 29 à 45 · précédente : [[Résumé - Séance 9 - CORBA (2)]] · TP : [[Correction TP 6 - CORBA]]

> [!abstract] L'idée de la séance
> On construit l'exemple de la **banque** de bout en bout : l'IDL avec des **structures**, les fichiers générés par **`idlj`**, le **servant** (`BanqueImpl extends IBanqueRemotePOA`), le **serveur en 5 étapes** (ORB, POA, JNDI, servant, `orb.run()`), le **client en 4 étapes**, puis le lancement avec l'annuaire **`tnameserv`**.

## 1. Le fichier IDL avec des types structurés (diapo 30)

On peut définir des **structures** et des **alias** (`typedef`) :

```text
module corbaBanque {
    struct Compte {
        long code;
        float solde;
    };
    typedef Compte cpt;                  // un alias
    typedef sequence<Compte> tabComptes; // un tableau de structures
    interface IBanqueRemote {            // l'interface de l'objet distant
        double conversion(in double mt);
        cpt getCompte(in long code);     // type retourné structuré
        tabComptes getComptes();         // type retourné structuré
    };
};
```

| IDL | Java généré |
|---|---|
| `struct Compte { long code; float solde; }` | `public final class Compte` avec `public int code; public float solde;` |
| `typedef sequence<Compte> tabComptes` | un **tableau** `Compte[]` (plus `tabComptesHelper`, `tabComptesHolder`) |
| `typedef Compte cpt` | **pas de classe `cpt`** : `getCompte` renvoie un `Compte` ; seul `cptHelper` est généré |
| `cpt getCompte(in long code)` | `Compte getCompte(int code)` |

La dernière ligne et la précédente ont été vérifiées en compilant cet IDL avec `idlj` (JDK 8).

## 2. Compiler le fichier IDL (diapo 31)

```text
cd [chemin_du_répertoire_src_du_projet]
idlj -fall -v Banque.idl
```

`idlj` produit le code **Java** ; pour le langage C, on utiliserait **`idlc`**. L'option `-v` affiche des messages pendant la compilation. Un package `corbaBanque` apparaît dans `src` :

| Fichier généré | Rôle |
|---|---|
| **`_IBanqueRemoteStub.java`** | la **souche (stub)**, côté **client** |
| **`IBanqueRemoteOperations.java`** | l'interface Java qui **déclare les méthodes distantes** (celles de l'interface IDL) |
| **`IBanqueRemote.java`** | l'interface de l'**objet CORBA**, traduction de l'interface IDL. Elle **hérite de** `IBanqueRemoteOperations`, `org.omg.CORBA.Object` et `org.omg.CORBA.portable.IDLEntity` |
| **`IBanqueRemoteHelper.java`** | utile pour le **transtypage** des références CORBA vers leur type, par la méthode **`narrow`** |
| **`IBanqueRemoteHolder.java`** | classe utilitaire pour les paramètres **`out` / `inout`** |
| **`IBanqueRemotePOA.java`** | le **squelette (skeleton)** du **serveur** |
| **`Compte.java`** | la classe de la struct ; elle implémente `IDLEntity`, qui hérite de `Serializable` |

Avec l'IDL du TP 6, `idlj -fall -v` génère exactement : `_IBanqueRemoteStub`, `Compte`, `CompteHelper`, `CompteHolder`, `IBanqueRemote`, `IBanqueRemoteHelper`, `IBanqueRemoteHolder`, `IBanqueRemoteOperations`, `IBanqueRemotePOA`, `tabComptesHelper`, `tabComptesHolder`.

> [!tip] Helper ou Holder ?
> **Helper** = **cast** (`narrow`). **Holder** = **out / inout** (il « tient » la valeur de retour).

## 3. Créer le servant (diapos 32-33)

```mermaid
flowchart BT
  IMPL["BanqueImpl<br/>à développer par le programmeur"] --> POA["IBanqueRemotePOA<br/>généré à partir de l'IDL"]
  POA --> SERV["org.omg.PortableServer.Servant<br/>API de CORBA"]
  POA -. implémente .-> OPS["IBanqueRemoteOperations<br/>généré à partir de l'IDL"]
```

Le **servant** est la classe qui **implémente le contrat IDL**. Elle est **sur le serveur** et **dérive de `IMonObjetPOA`**, généré par le compilateur IDL. `BanqueImpl` :
- **hérite** du squelette `IBanqueRemotePOA` ;
- **implémente** les méthodes abstraites de `IBanqueRemoteOperations`.

```java
public class BanqueImpl extends IBanqueRemotePOA {
    public BanqueImpl() {
    }

    public double conversion(float mt) {
        return mt * 3.34;
    }
}
```

> [!remarque] Incohérence `double` / `float` entre les diapositives
> La diapositive 30 déclare `double conversion(in double mt)` mais le servant de la diapositive 33 (et l'IDL de la séance 9) utilise `float mt`. Avec l'IDL de la diapositive 30, `javac` refuse le servant : `BanqueImpl is not abstract and does not override abstract method conversion(double)`. Le type Java du paramètre doit être **exactement** celui que l'IDL impose. Le TP 6 utilise `in float mt`, donc `conversion(float mt)`.

## 4. Créer le serveur

Les **5 étapes** (diapo 34) :

| Étape | Code |
|---|---|
| i. **Initialiser l'ORB** | `ORB orb = ORB.init(args, null);` |
| ii. **Initialiser l'adaptateur d'objets** : récupérer le **RootPOA** puis **activer le POAManager** | `POA poa = POAHelper.narrow(orb.resolve_initial_references("RootPOA"));` puis `poa.the_POAManager().activate();` |
| iii. **Configurer l'annuaire** via **JNDI** | fichier `jndi.properties` + `Context ctx = new InitialContext();` |
| iv. **Instancier le servant** et **enregistrer sa référence** | `BanqueImpl od = new BanqueImpl();` puis `ctx.rebind("BK", poa.servant_to_reference(od));` |
| v. **Mettre l'ORB en attente** des requêtes | `orb.run();` |

### i. L'ORB (diapo 35)

`ORB.init(args, null)` initialise le middleware avec les paramètres passés dans `args` : le **port** et l'**adresse IP de l'annuaire**. Comme on passe par **JNDI**, on n'a pas besoin de les préciser ici.

### ii. Le POA (diapos 36-37)

- Une application serveur contient **au minimum un POA**, appelé le **RootPOA**.
- Les POA sont **gérés par le POAManager**.
- `orb.resolve_initial_references("RootPOA")` renvoie un `org.omg.CORBA.Object`, qu'on **caste** avec `POAHelper.narrow`.
- Tant que le POAManager n'est pas **activé**, le POA n'accepte pas les requêtes.

```mermaid
flowchart LR
  R["requêtes client"] --> ORB["ORB"] --> PM["POAManager"] --> P1["RootPOA"]
  PM --> P2["POA"]
  P1 --> S1["servant"]
  P1 --> S2["servant"]
  P2 --> S3["servant"]
```

### iii. L'annuaire via JNDI (diapo 38)

Créer un fichier **`jndi.properties`** avec deux lignes :

```properties
java.naming.factory.initial = com.sun.jndi.cosnaming.CNCtxFactory
java.naming.provider.url = iiop://localhost:900
```

- `com.sun.jndi.cosnaming.CNCtxFactory` : le **pilote (la fabrique) JNDI** de l'annuaire CORBA ;
- `iiop://localhost:900` : l'**adresse et le port** de l'annuaire CORBA.

Le même principe marche pour **RMI** :

```properties
java.naming.factory.initial = com.sun.jndi.rmi.registry.RegistryContextFactory
java.naming.provider.url = rmi://localhost:1099
```

Puis on crée le contexte : `Context ctx = new InitialContext();` (il lit `jndi.properties` dans le classpath).

### iv. Le servant et sa référence (diapo 39)

- Créer l'objet CORBA, c'est créer une instance de la classe d'implémentation : dans la terminologie POA, c'est un **servant**.
- **Enregistrer** un servant, c'est **lui associer une référence** :

```java
org.omg.CORBA.Object ref = poa.servant_to_reference(od);
ctx.rebind("BK", ref);
```

Dans l'annuaire, on publie la **référence (IOR)**, pas l'objet lui-même : d'où `servant_to_reference`.

### v. Lancer l'ORB (diapo 40)

```java
System.out.println("le serveur est pret...");
orb.run();   // bloque et attend les requêtes des clients
```

### Le serveur complet (diapo 41), corrigé

```java
import javax.naming.Context;
import javax.naming.InitialContext;
import org.omg.CORBA.ORB;
import org.omg.PortableServer.POA;
import org.omg.PortableServer.POAHelper;

public class BanqueServer {
    public static void main(String[] args) throws Exception {   // throws manque sur la diapositive
        ORB orb = ORB.init(args, null);                                            // i
        POA rootPOA = POAHelper.narrow(orb.resolve_initial_references("RootPOA")); // ii
        rootPOA.the_POAManager().activate();
        BanqueImpl od = new BanqueImpl();                                          // iv
        Context ctx = new InitialContext();                                        // iii
        ctx.rebind("BK", rootPOA.servant_to_reference(od));                        // iv
        orb.run();                                                                 // v
    }
}
```

> [!remarque] Exceptions oubliées sur la diapositive 41
> Recopié tel quel, `main` ne compile pas (testé avec javac 1.8) : `resolve_initial_references` lève `InvalidName`, `activate` lève `AdapterInactive`, `new InitialContext()` et `rebind` lèvent `NamingException`, `servant_to_reference` lève `ServantNotActive`. Il faut `throws Exception` sur `main` ou un `try / catch`. C'est le « ajoutez les exceptions appropriées » des TP.

## 5. Créer le client (diapos 42-44)

Préparation du projet client (`CORBA_Client`) :
1. **copier l'IDL** du projet serveur (c'est le **contrat commun**) ;
2. le compiler : `nomProjet/src> idlj -fall -v Banque.idl` ;
3. **copier `jndi.properties`** pour indiquer l'annuaire ;
4. écrire le client.

Les **4 étapes** du client :

| Étape | Code |
|---|---|
| i. Récupérer les **propriétés de l'annuaire** JNDI | `Context ctx = new InitialContext();` |
| ii. Récupérer la **référence** de l'objet | `java.lang.Object ref = ctx.lookup("BK");` |
| iii. **Convertir** la référence vers le type de l'objet (cela crée le stub) | `IBanqueRemote stub = IBanqueRemoteHelper.narrow((org.omg.CORBA.Object) ref);` |
| iv. **Utiliser** l'objet | `System.out.println(stub.conversion(3));` |

```java
import javax.naming.Context;
import javax.naming.InitialContext;
import corbaBanque.IBanqueRemote;
import corbaBanque.IBanqueRemoteHelper;

public class BanqueClient {
    public static void main(String[] args) throws Exception {
        Context ctx = new InitialContext();                 // propriétés de l'annuaire
        java.lang.Object ref = ctx.lookup("BK");            // la référence publiée sous "BK"
        System.out.println(ref);                            // affiche l'IOR
        IBanqueRemote stub = IBanqueRemoteHelper.narrow((org.omg.CORBA.Object) ref); // cast = stub
        System.out.println(stub.conversion(3));             // appel à distance
    }
}
```

> [!info] Ce qu'affiche `System.out.println(ref)`
> Une IOR : `IOR:000000000000002249444c3a636f72626142616e7175652f...`. Les octets `49444c3a...` sont le texte `IDL:corbaBanque/IBanqueRemote:1.0`, le type de l'objet (sortie réelle du TP 6).

## 6. Lancer l'annuaire (diapo 45)

```text
nomProjetServeur> cd bin
nomProjetServeur/bin> start tnameserv
```

**`tnameserv`** est un **annuaire CORBA fourni par le JDK** : c'est l'**équivalent de `rmiregistry`**. Il affiche l'IOR du contexte de nommage initial, puis « configuration du port pour les références d'objet initial sur **900** » et « Prêt ».

Ordre complet : **`tnameserv`**, puis **serveur**, puis **client**.

> [!warning] JDK 8 obligatoire, port 900 sous Linux
> `idlj`, `tnameserv` et les packages `org.omg.*` ont été **retirés du JDK à partir de Java 11** : il faut un **JDK 8** (l'énoncé du TP 6 demande « JDK ≤ 1.8 »). Sous Linux ou macOS, un port inférieur à 1024 (comme 900) demande les droits administrateur : on lance `tnameserv -ORBInitialPort 1050` et on met `iiop://localhost:1050` dans `jndi.properties` (détails dans [[Correction TP 6 - CORBA#0. Comment travailler ce TP|la correction du TP 6]]).

## À retenir pour le QCM

| Question | Réponse |
|---|---|
| Classe dont hérite le servant | `IBanqueRemotePOA` (le skeleton) |
| Interface qui déclare les méthodes | `IBanqueRemoteOperations` |
| Classe du cast | `IBanqueRemoteHelper` (méthode `narrow`) |
| Classe pour `out` / `inout` | `IBanqueRemoteHolder` |
| Stub | `_IBanqueRemoteStub` |
| POA minimum d'un serveur | le **RootPOA** |
| Qui gère les POA | le **POAManager** (à **activer**) |
| Méthode qui donne la référence d'un servant | `servant_to_reference` |
| Méthode qui bloque le serveur en attente | `orb.run()` |
| Fabrique JNDI pour CORBA | `com.sun.jndi.cosnaming.CNCtxFactory` |
| URL de l'annuaire | `iiop://localhost:900` |
| Annuaire du JDK | `tnameserv` (équivalent de `rmiregistry`) |

## Questions de révision

1. Que génère `typedef sequence<Compte> tabComptes` en Java ?
2. Donner le rôle de `IBanqueRemoteOperations`, `IBanqueRemoteHelper`, `IBanqueRemoteHolder` et `IBanqueRemotePOA`.
3. De quelle classe hérite le servant ? Quelles méthodes doit-il écrire ?
4. Donner les 5 étapes du serveur avec le code de chacune.
5. Pourquoi appelle-t-on `servant_to_reference` avant `rebind` ?
6. Que contient `jndi.properties` pour CORBA ? Et pour RMI ?
7. Donner les 4 étapes du client.
8. Qu'est-ce que `tnameserv` ? Dans quel ordre lance-t-on les programmes ?

> [!question]- Réponses
> 1. Un tableau `Compte[]`, avec `tabComptesHelper` et `tabComptesHolder`.
> 2. Operations : déclare les méthodes distantes. Helper : cast avec `narrow`. Holder : paramètres `out` / `inout`. POA : le skeleton du serveur.
> 3. De `IBanqueRemotePOA` ; il implémente les méthodes de `IBanqueRemoteOperations`.
> 4. `ORB.init(args, null)` ; RootPOA par `POAHelper.narrow(orb.resolve_initial_references("RootPOA"))` puis `the_POAManager().activate()` ; `new InitialContext()` avec `jndi.properties` ; `new BanqueImpl()` puis `ctx.rebind("BK", poa.servant_to_reference(od))` ; `orb.run()`.
> 5. L'annuaire stocke des références (IOR), pas des objets Java.
> 6. CORBA : `CNCtxFactory` et `iiop://localhost:900`. RMI : `RegistryContextFactory` et `rmi://localhost:1099`.
> 7. `new InitialContext()` ; `ctx.lookup("BK")` ; `IBanqueRemoteHelper.narrow(...)` ; appeler les méthodes.
> 8. L'annuaire CORBA du JDK (équivalent de `rmiregistry`). Annuaire, serveur, client.
