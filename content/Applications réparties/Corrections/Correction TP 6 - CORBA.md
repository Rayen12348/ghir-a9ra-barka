---
date: 2026-12-01
ordre: 6
tags: [dar, tp, correction, corba, idl, idlj, tnameserv, poa, jndi, java]
---
# Correction TP 6 — CORBA : service banque

Énoncé : [[TP 6 - CORBA.pdf]] · cours : [[Résumé - Séance 8 - CORBA (1)]], [[Résumé - Séance 9 - CORBA (2)]], [[Résumé - Séance 10 - CORBA (3)]] · précédent : [[Correction TP 5 - Java RMI]]

> [!abstract] Ce qu'on fait
> La banque du TP 5, mais avec **CORBA** : le service est décrit dans un fichier **IDL** (`Banque.idl`), compilé par **`idlj`** qui génère le stub, le skeleton et les classes utilitaires. Le serveur publie un **servant** dans l'annuaire **`tnameserv`** via **JNDI** ; le client le retrouve sous le nom `"BK"`. Six opérations : **convertir** euros → dinars, **créer** un compte, **verser**, **retirer**, **consulter** un compte, **lister** les comptes.

> [!note] Ce qui a été vérifié
> Tout a été fait avec le **JDK 8** (`idlj`, `tnameserv`, `javac 1.8`) : génération des fichiers, compilation des deux projets, lancement de l'annuaire, du serveur puis du client (deux fois), et les cas d'erreur de la section 6. Consoles réelles. Seule différence avec le labo : l'annuaire écoutait sur le port **1050** au lieu de 900 (voir 0.B).

## 0. Comment travailler ce TP

> [!warning] JDK 8 obligatoire
> CORBA (`idlj`, `tnameserv`, les packages `org.omg.*` et `com.sun.jndi.cosnaming`) a été **supprimé du JDK à partir de Java 11**. L'énoncé demande un JDK « > 1.5, de préférence ≤ 1.8 » : prenez un **JDK 8**. Avec Java 11 ou 17, `idlj` n'existe pas et `import org.omg.CORBA.ORB` ne compile pas.

| | A. PC du labo (énoncé, Windows) | B. Votre PC |
|---|---|---|
| JDK | `C:\Program Files\Java\jdk1.8.0_311` | Windows : Temurin **8** (`adoptium.net`) ; Ubuntu : `sudo apt install openjdk-8-jdk` ; Arch : `jdk8-openjdk` |
| `idlj`, `tnameserv` | dans `...\jdk1.8.0_311\bin\` (`idlj.exe`, `tnameserv.exe`) | dans le `bin` du JDK 8 |
| Port de l'annuaire | **900** (`iiop://localhost:900`) | Windows : 900. **Linux / macOS : 1050**, car un port < 1024 exige les droits root |
| Dossier | `votre_nom_LCSGLSI3_DepAppReparties_CORBA` dans l'espace de travail des TP | idem |

**Dans Eclipse, utiliser le JDK 8 pour ces projets** (les Eclipse récents tournent eux-mêmes sous Java 17+, mais compilent un projet avec un autre JDK) :
1. **Window → Preferences → Java → Installed JREs → Add → Standard VM**, choisir le dossier du JDK 8, **Finish**.
2. À la création du projet : **Use an execution environment JRE : JavaSE-1.8**. Pour un projet existant : **Properties → Java Build Path → Libraries → JRE System Library → Edit → JavaSE-1.8**, et **Java Compiler → Compiler compliance level : 1.8**.
3. Pas de `module-info.java` (Java 8 n'a pas de modules).

**Vérifier le PATH** (énoncé) : dans un terminal, `java -version` et `idlj -version` doivent répondre avec la version 1.8. Sinon, mettre `...\jdk1.8.0_xxx\bin` en tête de la variable PATH.

### Lancer `idlj` et `tnameserv` depuis Eclipse (énoncé, options « En utilisant Eclipse »)

**Run → External Tools → External Tools Configurations… → Program → New Configuration** :

| Champ | Compilation IDL | Annuaire |
|---|---|---|
| Name | `CompilationIDL` | `tnserv` |
| Location | `C:\Program Files\Java\jdk1.8.0_311\bin\idlj.exe` | `C:\Program Files\Java\jdk1.8.0_311\bin\tnameserv.exe` |
| Working Directory (Browse Workspace) | le dossier **`src`** du projet | le dossier `src` ou `bin` du projet serveur |
| Arguments | `-fall -v Banque.idl` | rien sous Windows ; `-ORBInitialPort 1050` sous Linux |

Puis **Apply → Run**, et **clic droit sur le projet → Refresh** (F5) pour voir le package `corbaBanque` généré.

En ligne de commande (première option de l'énoncé) :

```text
cd [chemin_du_répertoire_src_du_projet]
idlj -fall -v Banque.idl
```

```text
cd [dossier du projet serveur]
start tnameserv                        (Windows, port 900)
tnameserv -ORBInitialPort 1050         (Linux / macOS)
```

## 1. La partie serveur : le fichier IDL (énoncé 2.a-2.b)

Projet **`TP6_CorbaBanque_Server`**, fichier **`Banque.idl`** dans `src` (clic droit sur `src → New → File`) :

```text
module corbaBanque {
    struct Compte {
        long code;
        float solde;
    };
    typedef sequence<Compte> tabComptes;
    interface IBanqueRemote {
        void creerCompte(in Compte cpte);
        void verser(in long code, in float mt);
        void retirer(in long code, in float mt);
        Compte getCompte(in long code);
        tabComptes getComptes();
        double conversion(in float mt);
    };
};
```

| Énoncé | IDL |
|---|---|
| i. un module `corbaBanque` (un package en Java) | `module corbaBanque { ... };` |
| ii. une struct `Compte` : code de type `long` (`int` en Java) et solde `float` | `struct Compte { long code; float solde; };` |
| iii. un alias `tabComptes` : tableau de comptes | `typedef sequence<Compte> tabComptes;` |
| iv. l'interface `IBanqueRemote` et ses 6 méthodes | `interface IBanqueRemote { ... };` |

## 2. Compiler l'IDL (énoncé 2.c)

Sortie réelle de `idlj -fall -v Banque.idl` :

```text
Parsing Banque.idl
done  - Banque.idl

Generating corbaBanque
done   -   corbaBanque
```

Le package `corbaBanque` contient alors :

| Fichier | Rôle |
|---|---|
| `_IBanqueRemoteStub.java` | la **souche** (stub), utilisée par le client |
| `IBanqueRemote.java` | l'interface Java de l'objet distant ; elle hérite de `IBanqueRemoteOperations`, `org.omg.CORBA.Object` et `org.omg.CORBA.portable.IDLEntity` |
| `IBanqueRemoteOperations.java` | déclare les **méthodes distantes** ; partagée par le stub et le skeleton |
| `IBanqueRemoteHelper.java` | le **cast** des références : `narrow` |
| `IBanqueRemoteHolder.java` | gestion des paramètres `out` / `inout` |
| `IBanqueRemotePOA.java` | le **skeleton** du serveur |
| `Compte.java`, `CompteHelper.java`, `CompteHolder.java` | la struct (classe qui implémente `IDLEntity`, donc `Serializable`) et ses utilitaires |
| `tabComptesHelper.java`, `tabComptesHolder.java` | les utilitaires du tableau (en Java, `tabComptes` est simplement `Compte[]`) |

Les méthodes Java déclarées dans `IBanqueRemoteOperations` (celles de la page 3 de l'énoncé) :

```java
double conversion(float mt);
void creerCompte(corbaBanque.Compte cpte);
void verser(int code, float mt);
void retirer(int code, float mt);
corbaBanque.Compte getCompte(int code);
corbaBanque.Compte[] getComptes();
```

## 3. Le servant (énoncé 2.d)

Package **`service`**, classe **`BanqueImpl`** qui **hérite de `IBanqueRemotePOA`** et implémente les méthodes de `IBanqueRemoteOperations`. Astuce : après avoir écrit `extends IBanqueRemotePOA`, **Ctrl + 1 → Add unimplemented methods** crée les six méthodes vides.

```java
package service;

import java.util.HashMap;
import java.util.Map;

import corbaBanque.Compte;
import corbaBanque.IBanqueRemotePOA;

// Le servant : hérite du squelette généré (IBanqueRemotePOA)
public class BanqueImpl extends IBanqueRemotePOA {

    private Map<Integer, Compte> comptes = new HashMap<Integer, Compte>(); // code -> compte

    @Override
    public double conversion(float mt) {
        return mt * 3.4;                      // 1 euro = 3,4 dinars (taux fixé pour le TP)
    }

    @Override
    public synchronized void creerCompte(Compte cpte) {
        comptes.put(cpte.code, cpte);
        System.out.println("Compte " + cpte.code + " créé, solde = " + cpte.solde);
    }

    @Override
    public synchronized void verser(int code, float mt) {
        Compte c = comptes.get(code);
        if (c == null) { System.out.println("verser : compte " + code + " inexistant"); return; }
        c.solde = c.solde + mt;
    }

    @Override
    public synchronized void retirer(int code, float mt) {
        Compte c = comptes.get(code);
        if (c == null) { System.out.println("retirer : compte " + code + " inexistant"); return; }
        c.solde = c.solde - mt;
    }

    @Override
    public synchronized Compte getCompte(int code) {
        Compte c = comptes.get(code);
        return (c != null) ? c : new Compte(-1, 0);   // CORBA refuse null pour une struct
    }

    @Override
    public synchronized Compte[] getComptes() {
        return comptes.values().toArray(new Compte[0]);
    }
}
```

`HashMap<Integer, Compte>` est écrit en entier (pas `<>`) pour rester compatible avec un compilateur réglé en Java 6.

> [!warning] Pourquoi le `new Compte(-1, 0)`
> Une struct IDL ne peut pas valoir `null`. Testé : si `getCompte` renvoie `null` pour un code inconnu, le serveur plante à l'envoi (`NullPointerException`) et le client reçoit **`org.omg.CORBA.UNKNOWN`**. On renvoie donc un compte « vide » de code -1.

> [!tip] N.B.2 : méthode par méthode
> L'énoncé demande de développer **une méthode à la fois** : écrire `conversion`, la tester de bout en bout (serveur + client), puis passer à `creerCompte`, etc. Les autres méthodes peuvent rester vides (`return null;`, `return 0;`) en attendant : le projet compile quand même.

## 4. Le serveur (énoncé 2.e)

`jndi.properties` dans `src` (Eclipse le copie dans `bin`, il est lu depuis le classpath) :

```properties
java.naming.factory.initial=com.sun.jndi.cosnaming.CNCtxFactory
java.naming.provider.url=iiop://localhost:900
```

Sous Linux / macOS, mettre `iiop://localhost:1050` (c'est la valeur utilisée pour le test).

Package **`corbaServer`**, classe **`BanqueServer`**, les 5 étapes de l'énoncé (a à e) :

```java
package corbaServer;

import javax.naming.Context;
import javax.naming.InitialContext;

import org.omg.CORBA.ORB;
import org.omg.PortableServer.POA;
import org.omg.PortableServer.POAHelper;

import service.BanqueImpl;

public class BanqueServer {
    public static void main(String[] args) {
        try {
            ORB orb = ORB.init(args, null);                                            // a) initialiser l'ORB
            POA rootPOA = POAHelper.narrow(orb.resolve_initial_references("RootPOA")); // b) récupérer le RootPOA
            rootPOA.the_POAManager().activate();                                       //    et activer le POAManager
            Context ctx = new InitialContext();                                        // c) l'annuaire via JNDI
            BanqueImpl od = new BanqueImpl();                                          // d) créer le servant
            ctx.rebind("BK", rootPOA.servant_to_reference(od));                        //    et publier sa référence
            System.out.println("Serveur CORBA prêt, en attente des clients...");
            orb.run();                                                                 // e) attendre les requêtes
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
```

## 5. La partie client (énoncé 3)

1. Créer le projet **`TP6_CorbaBanque_Client`** (JRE 1.8).
2. **Copier** `Banque.idl` et `jndi.properties` dans son `src` : l'IDL est le **contrat commun**, et le fichier JNDI dit où est l'annuaire.
3. **Compiler l'IDL** de la même façon que pour le serveur (2.c), puis Refresh.
4. Package **`corbaClient`**, classe **`BanqueClient`** : récupérer les propriétés JNDI, récupérer la référence, la convertir vers `IBanqueRemote` (ce qui crée le stub), appeler les méthodes.

```java
package corbaClient;

import javax.naming.Context;
import javax.naming.InitialContext;

import corbaBanque.Compte;
import corbaBanque.IBanqueRemote;
import corbaBanque.IBanqueRemoteHelper;

public class BanqueClient {
    public static void main(String[] args) {
        try {
            Context ctx = new InitialContext();
            Object ref = ctx.lookup("BK");          // la référence publiée sous le nom "BK"
            System.out.println(ref);                 // affiche l'IOR de l'objet distant
            IBanqueRemote stub = IBanqueRemoteHelper.narrow((org.omg.CORBA.Object) ref); // cast -> stub

            System.out.println("100 euros = " + stub.conversion(100) + " dinars");

            stub.creerCompte(new Compte(1, 500));
            stub.creerCompte(new Compte(2, 1200));
            stub.verser(1, 300);
            stub.retirer(2, 200);

            Compte c = stub.getCompte(1);
            System.out.println("Compte " + c.code + " : solde = " + c.solde);

            Compte[] liste = stub.getComptes();
            for (Compte cp : liste) {
                System.out.println("Code = " + cp.code + ", solde = " + cp.solde);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
```

Ici `Object` est `java.lang.Object` (pas d'import de `org.omg.CORBA.Object`) : `lookup` renvoie un `java.lang.Object`, qu'on caste en `org.omg.CORBA.Object` pour `narrow`.

## 6. Exécution (énoncé 4) : annuaire, serveur, client

**a) L'annuaire** (sortie réelle, IOR raccourcie) :

```text
Initial Naming Context:
IOR:000000000000002b49444c3a6f6d672e6f72672f436f734e616d696e672f4e616d696e67436f6e746578744578743a312e30...
TransientNameServer: setting port for initial object references to: 1050
Ready.
```

Sous Windows en français, `tnameserv` affiche « Contexte de dénomination initial », puis le port **900** et « Prêt » (capture de la diapositive 45).

**b) Le serveur** :

```text
Serveur CORBA prêt, en attente des clients...
Compte 1 créé, solde = 500.0
Compte 2 créé, solde = 1200.0
```

**c) Le client** :

```text
IOR:000000000000002249444c3a636f72626142616e7175652f4942616e71756552656d6f74653a312e30...
100 euros = 340.0 dinars
Compte 1 : solde = 800.0
Code = 1, solde = 800.0
Code = 2, solde = 1000.0
```

Vérification : compte 1 = 500 + 300 = 800 ; compte 2 = 1200 − 200 = 1000. Les octets `49444c3a636f72626142616e7175652f...` de l'IOR sont le texte `IDL:corbaBanque/IBanqueRemote:1.0`.

**Relancer le client sans relancer le serveur** donne la même sortie : `creerCompte` remplace les comptes 1 et 2 par des comptes neufs (`put` écrase), puis versement et retrait recommencent. Les comptes vivent dans la **mémoire du serveur** tant qu'il tourne.

### Les erreurs testées

| Situation | Ce que montre le client |
|---|---|
| **Pas d'annuaire** lancé | `WARNING: "IOP00410201: (COMM_FAILURE) Connection failure: ... hostname: localhost; port: 1050"` dès `ctx.lookup` |
| Annuaire lancé, **serveur arrêté** | `org.omg.CORBA.COMM_FAILURE` au premier appel de méthode : l'annuaire donne encore l'ancienne IOR, mais personne ne répond derrière |
| `getCompte` qui renvoie `null` | `org.omg.CORBA.UNKNOWN`, causé par une `NullPointerException` côté serveur |
| Projet compilé en Java 11 ou plus | `package org.omg.CORBA does not exist` |
| L'IDL déclare `in double mt` mais le servant écrit `float mt` | `BanqueImpl is not abstract and does not override abstract method conversion(double)` |

## 7. RMI (TP 5) et CORBA (TP 6) côte à côte

| | TP 5 : RMI | TP 6 : CORBA |
|---|---|---|
| Contrat | interface Java `extends Remote` | fichier **IDL** compilé par `idlj` |
| Partage avec le client | JAR de l'interface | **copie de l'IDL**, recompilé côté client |
| Objet distant | `extends UnicastRemoteObject` ou `exportObject` | servant `extends IBanqueRemotePOA` |
| Compte | classe `Serializable` (avec getters) | **struct** IDL → classe `final` à champs publics |
| Annuaire | `rmiregistry` / `LocateRegistry.createRegistry(1099)` | `tnameserv` (port 900) |
| Publier | `Naming.rebind(url, obj)` | `ctx.rebind("BK", poa.servant_to_reference(od))` |
| Retrouver | `Naming.lookup(url)` + cast | `ctx.lookup("BK")` + `IBanqueRemoteHelper.narrow` |
| Serveur en attente | automatique (threads RMI) | `orb.run()` |
| Langages | Java seulement | multi-langages |

QCM sur ce TP : [[QCM - TP 1 à TP 6]].
