---
date: 2026-11-06
tags: [dar, rmi, stub, skeleton, rmiregistry, unicastremoteobject, java]
---
# Résumé — Séance 7 : Java RMI

Support : [[Séance 7 - Chapitre 2 - Architectures client-serveur (3) - RMI.pdf]] · séance du 06/11/2026 · chapitre 2, diapositives 37 à 49 · précédente : [[Résumé - Séance 5 - Architectures client-serveur]] · suite : [[Résumé - Séance 8 - CORBA (1)]] · TP : [[Correction TP 5 - Java RMI]]

> [!remarque] La séance 6 manque
> Le support de la séance 6 (30/10, diapositives 24 à 36, le début de RMI) n'a pas été reçu : cette fiche couvre seulement la séance 7. Le TP 5 renvoie aux deux séances.

> [!abstract] L'idée de la séance
> Avec **RMI** (*Remote Method Invocation*), un programme Java appelle une méthode d'un **objet qui vit dans une autre JVM** comme s'il était local. Le client ne voit qu'une **interface** ; un **stub** (souche) côté client et un **skeleton** (squelette) côté serveur font le travail réseau, et un **annuaire** (le registre RMI) permet de retrouver l'objet par son **nom**.

## 1. Fonctionnement de RMI (diapo 38)

Un objet est instancié sur une machine distante. Pour appeler ses méthodes, le client :

1. **localise** l'objet distant grâce à un **service de nommage** : le **registre RMI** (*rmiregistry*) ;
2. obtient dynamiquement une **image virtuelle** de l'objet distant, appelée **stub** (souche). Le stub a **exactement la même interface** que l'objet distant ;
3. le stub **se connecte au skeleton** ;
4. le stub **sérialise** les arguments de l'appel (il les convertit en une suite d'octets) et les transmet au serveur ;
5. le **skeleton**, instancié sur le serveur, **désérialise** les données puis **appelle la méthode en local** ;
6. le skeleton récupère ce que renvoie la méthode (type de base, objet ou **exception**) et le **sérialise** ;
7. le stub **désérialise** la réponse et la transmet à l'objet qui a fait l'appel.

```mermaid
sequenceDiagram
  participant C as Client
  participant R as rmiregistry
  participant St as Stub (client)
  participant Sk as Skeleton (serveur)
  participant O as Objet distant
  C->>R: lookup("nom")
  R-->>C: stub
  C->>St: stub.methode(args)
  St->>Sk: arguments sérialisés
  Sk->>O: appel local
  O-->>Sk: résultat
  Sk-->>St: résultat sérialisé
  St-->>C: résultat désérialisé
```

## 2. Les quatre étapes de développement (diapo 39)

| Étape | Ce qu'il faut faire |
|---|---|
| **1. L'interface** de l'objet distant | chaque méthode déclare **`throws RemoteException`** ; les paramètres sont de **type simple**, des objets **sérialisables** (`implements Serializable`) ou **distants** (`implements Remote`) |
| **2. L'implémentation** | une classe qui **hérite de `java.rmi.server.UnicastRemoteObject`** et **implémente l'interface** |
| **3. Le serveur** | **instancier** l'objet et **l'exposer**, puis **l'enregistrer** auprès du `Naming` sous un **nom** |
| **4. Le client** | créer le **stub** en demandant à l'annuaire RMI la référence de l'objet **à partir de son nom**, puis appeler les méthodes |

## 3. L'exemple du cours : inverser une chaîne (diapos 40-49)

Le client appelle `reverseString()` sur un objet distant qui renvoie la chaîne à l'envers.

| Fichier | Rôle | Côté client | Côté serveur |
|---|---|:-:|:-:|
| `ReverseInterface.java` | l'interface de l'objet distribué | oui | oui |
| `ReverseImpl.java` | l'implémentation de l'objet distribué | | oui |
| `ReverseServer.java` | le serveur RMI | | oui |
| `ReverseClient.java` | le client qui utilise l'objet | oui | |

> [!important] Seule l'interface est partagée
> Le client n'a **jamais** la classe d'implémentation : il n'a que l'**interface**. C'est exactement ce que fait le TP 5 en exportant l'interface seule dans un JAR (`calculClient.jar`).

### 3.1 L'interface (diapos 42-43)

- **partagée** par le client et le serveur ;
- doit **étendre l'interface `Remote`** de `java.rmi` ;
- **toutes** ses méthodes déclarent **`RemoteException`**, levée si : la **connexion est refusée** par l'hôte distant, l'**objet n'existe plus**, ou il y a un **problème d'assemblage ou de désassemblage**.

```java
import java.rmi.Remote;
import java.rmi.RemoteException;

public interface ReverseInterface extends Remote {
    // pourra être appelée depuis une autre JVM que la JVM locale
    String reverseString(String chaine) throws RemoteException;
}
```

### 3.2 L'implémentation (diapos 44-45)

Une classe qui implémente l'interface et qui permet l'**exposition** de l'objet (le rendre accessible à distance). La solution la plus simple : étendre une sous-classe de `java.rmi.server.RemoteServer`, comme **`UnicastRemoteObject`**, qui :
- est la sous-classe **couramment utilisée** pour implémenter un objet distant ;
- **facilite l'exposition** de l'objet distant et son accès via RMI ;
- utilise **TCP** pour la communication réseau (couche transport).

```java
import java.rmi.*;
import java.rmi.server.*;

public class ReverseImpl extends UnicastRemoteObject implements ReverseInterface {
    public ReverseImpl() throws RemoteException {   // le constructeur aussi peut lever RemoteException
        super();
    }

    public String reverseString(String chaineOrigine) throws RemoteException {
        int longueur = chaineOrigine.length();
        StringBuffer temp = new StringBuffer(longueur);
        for (int i = longueur; i > 0; i--) {
            temp.append(chaineOrigine.substring(i - 1, i));
        }
        return temp.toString();
    }
}
```

### 3.3 Le serveur d'objets (diapos 46-47)

Le serveur est un programme **à l'écoute des clients**. Trois étapes :

1. **Créer** les objets distants : `MonObjetDistant od = new MonObjetDistant();`
2. **Exposer** les objets distants (les rendre accessibles à distance) :
   - (a) si la classe **hérite de `UnicastRemoteObject`**, l'exposition est **automatique** ;
   - (b) sinon, il faut l'exposer **explicitement** : `Remote stub = UnicastRemoteObject.exportObject(od, 0);`
3. **Enregistrer** l'objet dans le serveur de noms (*rmiregistry*) sous un nom :
   - (a) `Naming.rebind("nomObjetDistant", od);`
   - (b) `Naming.rebind("nomObjetDistant", stub);`

> [!tip] Les deux techniques d'exposition
> Le TP 5 les utilise toutes les deux : la calculatrice **hérite de `UnicastRemoteObject`** (technique a) et la banque utilise **`exportObject`** (technique b, « une technique autre que celle du premier exercice »). Le `0` de `exportObject(od, 0)` demande un **port anonyme** choisi par le système.

Code corrigé et testé (JDK 8) :

```java
import java.rmi.*;
import java.rmi.registry.LocateRegistry;   // manque sur la diapositive

public class ReverseServer {
    public static void main(String[] args) {
        try {
            LocateRegistry.createRegistry(1099);            // lance un registre local sur le port 1099
            ReverseImpl rev = new ReverseImpl();            // crée (et expose) l'objet distant
            System.out.println("Objet ReverseImpl lié dans le RMIregistry");
            Naming.rebind("rmi://localhost:1099/ReverseObject", rev); // l'enregistre sous un nom
            System.out.println(" Serveur prêt…Attente des invocations des clients ...");
        } catch (Exception e) {
            System.out.println("Erreur de liaison de l'objet Reverse");
            System.out.println(e.toString());               // le ; manque sur la diapositive
        }
    }
}
```

> [!remarque] Deux erreurs sur la diapositive 47
> Le code tel qu'il est imprimé **ne compile pas** (testé avec javac 1.8) :
> 1. `System.out.println(e.toString()) }` : il manque le **point-virgule** (`error: ';' expected`) ;
> 2. une fois ce `;` ajouté : `error: cannot find symbol LocateRegistry`. `LocateRegistry` est dans **`java.rmi.registry`**, et `import java.rmi.*;` n'importe pas les sous-packages. Il faut `import java.rmi.registry.LocateRegistry;`.
>
> Pour l'examen, retenir la démarche de la diapositive ; pour le TP, ajouter l'import.

> [!info] Pourquoi le serveur ne s'arrête pas
> `main` se termine après le `rebind`, mais le programme continue de tourner : le registre et l'objet exporté gardent des threads RMI actifs qui attendent les appels.

### 3.4 Le client (diapos 48-49)

- Le client crée le **stub** en demandant à l'**annuaire RMI** la référence de l'objet **à partir de son nom** : méthode **`lookup`** de la classe **`Naming`**.
- Il nomme l'objet par une **URL** : `rmi://` + nom de machine (la machine locale par défaut) + **port optionnel (1099 par défaut)** + nom de l'objet.
- `lookup` renvoie un objet de type **`Remote`** : il faut le **caster** vers l'interface distante.

```java
MonInterface stub = (MonInterface) Naming.lookup(url_de_l_objet);
resultat = stub.methode(parametres);   // comme sur un objet local
```

```java
import java.rmi.*;

public class ReverseClient {
    public static void main(String[] args) {
        try {
            ReverseInterface stub = (ReverseInterface) Naming.lookup("rmi://localhost:1099/ReverseObject");
            String result = stub.reverseString(args[0]);   // appel de méthode à distance
            System.out.println("L'inverse de " + args[0] + " est " + result);
        } catch (Exception e) {
            System.out.println("Erreur d'accès à l'objet distant.");
            System.out.println(e.toString());
        }
    }
}
```

Exécution réelle : serveur lancé, puis client avec l'argument `GLSI` (dans Eclipse : *Run Configurations → Arguments*).

```text
Objet ReverseImpl lié dans le RMIregistry
 Serveur prêt…Attente des invocations des clients ...
```

```text
L'inverse de GLSI est ISLG
```

> [!warning] Sans argument
> Le client lit `args[0]`. Lancé sans argument, il affiche `Erreur d'accès à l'objet distant.` puis `java.lang.ArrayIndexOutOfBoundsException: 0` : l'erreur ne vient pas du réseau mais du tableau `args` vide.

## 4. RMI et JNDI (complément de la séance 10)

La séance 10 montre que le même annuaire JNDI qui sert à CORBA peut servir à RMI avec un fichier `jndi.properties` :

```properties
java.naming.factory.initial = com.sun.jndi.rmi.registry.RegistryContextFactory
java.naming.provider.url = rmi://localhost:1099
```

Voir [[Résumé - Séance 10 - CORBA (3)#4. Créer le serveur|la séance 10]].

## 5. À retenir pour le QCM

| Élément | Valeur |
|---|---|
| Interface distante | `extends Remote`, chaque méthode `throws RemoteException` |
| Implémentation | `extends UnicastRemoteObject implements MonInterface` (constructeur `throws RemoteException`) |
| Exposition sans héritage | `UnicastRemoteObject.exportObject(od, 0)` |
| Créer l'annuaire dans le serveur | `LocateRegistry.createRegistry(1099)` (package `java.rmi.registry`) |
| Publier | `Naming.rebind(url, objet)` (ou `bind`, qui échoue si le nom existe déjà) |
| Chercher | `Naming.lookup(url)` puis **cast** vers l'interface |
| URL | `rmi://hôte:1099/nom`, port **1099 par défaut** |
| Paramètres | types simples, objets `Serializable` (copiés) ou `Remote` (référence) |
| Transport | TCP |
| Langages | **Java seulement** (de JVM à JVM) |

## Questions de révision

1. Décrire les sept étapes d'un appel RMI.
2. Quelles conditions doit remplir l'interface d'un objet distant ?
3. Quelles sont les deux façons d'exposer un objet distant ?
4. À quoi sert `Naming.lookup` ? Que renvoie-t-il ?
5. Quel est le port par défaut du registre RMI ?
6. Quels fichiers sont nécessaires côté client ? Côté serveur ?
7. Pourquoi le code de la diapositive 47 ne compile-t-il pas ?

> [!question]- Réponses
> 1. Localiser l'objet dans le registre ; obtenir le stub ; le stub se connecte au skeleton ; le stub sérialise les arguments ; le skeleton désérialise et appelle la méthode en local ; le skeleton sérialise le résultat ; le stub le désérialise et le rend à l'appelant.
> 2. Étendre `Remote` ; chaque méthode déclare `RemoteException` ; paramètres simples, sérialisables ou distants.
> 3. Hériter de `UnicastRemoteObject` (automatique) ou appeler `UnicastRemoteObject.exportObject(od, 0)`.
> 4. À récupérer le stub de l'objet enregistré sous un nom (URL `rmi://...`). Il renvoie un `Remote`, qu'il faut caster vers l'interface.
> 5. 1099.
> 6. Client : l'interface et le client. Serveur : l'interface, l'implémentation et le serveur.
> 7. Il manque un `;` après `System.out.println(e.toString())` et l'import `java.rmi.registry.LocateRegistry`.
