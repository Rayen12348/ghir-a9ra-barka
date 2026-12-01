---
date: 2026-12-01
ordre: 5
tags: [dar, tp, correction, rmi, rmiregistry, unicastremoteobject, exportobject, jar, eclipse, java]
---
# Correction TP 5 — Invocation de méthodes sur des objets distants avec Java RMI

Énoncé : [[TP 5 - Java RMI.pdf]] · cours : [[Résumé - Séance 7 - Java RMI]] · précédent : [[Correction TP 4 - Sockets UDP]] · suite : [[Correction TP 6 - CORBA]]

> [!abstract] Ce qu'on fait
> Plus de sockets à la main : le client appelle **des méthodes Java d'un objet qui vit dans le serveur**.
> - **Exercice 1, calculatrice** : `add`, `sous`, `mul`, `div`. L'objet distant **hérite de `UnicastRemoteObject`**, et le serveur le publie avec `Naming.rebind`.
> - **Exercice 2, banque** : créer, consulter un compte (`Compte` sérialisable avec une date) et convertir des euros en dinars. L'objet est exposé avec **une autre technique** : `UnicastRemoteObject.exportObject`.
>
> Le client et le serveur sont **deux projets Eclipse** : le client ne reçoit que l'**interface** (et `Compte`), dans un **JAR**.

> [!note] Ce qui a été vérifié
> Les quatre projets de la classe (`ProjCalcul_Server`, `ProjCalcul_Client`, `ProjBanque_Server`, `ProjBanque_Client`) ont été compilés avec **javac 1.8** ; les JAR ont été construits avec seulement l'interface (et `Compte`), et les clients compilés **uniquement contre ces JAR**. Consoles réelles.

## 0. Comment travailler ce TP

Environnement : Eclipse + JDK 8 (énoncé) ; RMI marche aussi avec un JDK récent. Les projets se créent dans **le workspace déjà créé** aux TP précédents.

> [!warning] `module-info.java`
> Si Eclipse a créé un `module-info.java` dans le projet, les imports `java.rmi` ne sont pas trouvés : ajoutez `requires java.rmi;` dans ce fichier, ou supprimez-le. Le plus simple : répondre **Don't Create** à la création du projet.

Les deux manipulations Eclipse de l'énoncé :

**Exporter le JAR** (énoncé 3.b) : clic droit sur le package `rmiService` du serveur → **Export → Java → JAR file** → dans la liste, **cocher l'interface** et **décocher l'implémentation** (`CalculImpl`) → choisir le fichier `calculClient.jar` dans le workspace → **Finish**.

**L'ajouter au client** (énoncé 3.a, deuxième a) : clic droit sur `ProjCalcul_Client` → **Properties → Java Build Path → Libraries → Classpath → Add External JARs** → choisir `calculClient.jar` → **Apply and Close**.

```mermaid
flowchart LR
  subgraph S["ProjCalcul_Server"]
    I1["rmiService.CalculInterface"]
    IM["rmiService.CalculImpl"]
    SV["rmiServer.CalculServer"]
  end
  I1 -- "Export JAR (interface seule)" --> J["calculClient.jar"]
  J -- "Build Path, Add External JARs" --> C["ProjCalcul_Client<br/>rmiClient.CalculClient"]
```

> [!important] Pourquoi l'interface seule ?
> Le client n'appelle que des méthodes de **l'interface** : le stub RMI est créé dynamiquement à partir d'elle. L'implémentation **ne quitte jamais le serveur**. Le package doit garder **le même nom** (`rmiService`) des deux côtés.

Lancer : **le serveur**, puis **le client**. Le serveur reste actif (bouton rouge) ; l'arrêter avec **Terminate** avant de le relancer, sinon `Port already in use: 1099`.

## 1. Exercice 1 : service calculatrice

### 1.1 L'interface distante (énoncé 2.b)

```java
package rmiService;

import java.rmi.Remote;
import java.rmi.RemoteException;

public interface CalculInterface extends Remote {
	double add(double a, double b) throws RemoteException;
	double sous(double a, double b) throws RemoteException;
	double mul(double a, double b) throws RemoteException;
	double div(double a, double b) throws RemoteException;
}
```

### 1.2 L'implémentation (énoncé 2.c)

```java
package rmiService;

import java.rmi.RemoteException;
import java.rmi.server.UnicastRemoteObject;

public class CalculImpl extends UnicastRemoteObject implements CalculInterface {
	private static final long serialVersionUID = 1L;

	public CalculImpl() throws RemoteException {   // obligatoire : le constructeur parent lève RemoteException
		super();
	}

	@Override
	public double add(double a, double b) throws RemoteException {
		return a + b;
	}

	@Override
	public double sous(double a, double b) throws RemoteException {
		return a - b;
	}

	@Override
	public double mul(double a, double b) throws RemoteException {
		return a * b;
	}

	@Override
	public double div(double a, double b) throws RemoteException {
		return a / b;
	}
}
```

### 1.3 Le serveur (énoncé 2.d : activer l'annuaire, créer l'instance, la publier)

```java
package rmiServer;

import java.net.MalformedURLException;
import java.rmi.Naming;
import java.rmi.RemoteException;
import java.rmi.registry.LocateRegistry;

import rmiService.CalculImpl;

public class CalculServer {
	public static void main(String[] args) {
		try {
			LocateRegistry.createRegistry(1099);                  // i. activer l'annuaire RMI
			CalculImpl calcul = new CalculImpl();                 // ii. créer l'instance
			Naming.rebind("rmi://localhost:1099/calcul", calcul); // iii. publier sa référence
			System.out.println("Serveur Calcul prêt sur le port 1099");
		} catch (RemoteException | MalformedURLException e) {
			e.printStackTrace();
		}
	}
}
```

### 1.4 Le client (énoncé 3.c : chercher la référence, appeler une méthode)

```java
package rmiClient;

import java.net.MalformedURLException;
import java.rmi.Naming;
import java.rmi.NotBoundException;
import java.rmi.RemoteException;

import rmiService.CalculInterface;

public class CalculClient {
	public static void main(String[] args) {
		try {
			// i. chercher la référence dans l'annuaire : on obtient le stub
			CalculInterface stub = (CalculInterface) Naming.lookup("rmi://localhost:1099/calcul");
			double a = 15;
			double b = 5;
			// ii. appeler les méthodes à distance via le stub
			System.out.println(a + " + " + b + " = " + stub.add(a, b));
			System.out.println(a + " - " + b + " = " + stub.sous(a, b));
			System.out.println(a + " * " + b + " = " + stub.mul(a, b));
			System.out.println(a + " / " + b + " = " + stub.div(a, b));
		} catch (MalformedURLException | RemoteException | NotBoundException e) {
			e.printStackTrace();
		}
	}
}
```

Exécution réelle :

```text
Serveur Calcul prêt sur le port 1099
```

```text
15.0 + 5.0 = 20.0
15.0 - 5.0 = 10.0
15.0 * 5.0 = 75.0
15.0 / 5.0 = 3.0
```

Contenu réel de `calculClient.jar` : `META-INF/MANIFEST.MF` et `rmiService/CalculInterface.class`, rien d'autre.

## 2. Exercice 2 : service banque

### 2.1 La classe `Compte` (énoncé 2.b)

Elle circule **par copie** entre le client et le serveur : elle doit être **sérialisable**.

```java
package metier;

import java.io.Serializable;
import java.text.SimpleDateFormat;
import java.util.Date;

public class Compte implements Serializable {
	private static final long serialVersionUID = 1L;

	private int code;
	private double solde;
	private Date date;

	public Compte() {
	}

	public Compte(int code, double solde) {
		this(code, solde, new Date());         // date de création = maintenant
	}

	public Compte(int code, double solde, Date date) {
		this.code = code;
		this.solde = solde;
		this.date = date;
	}

	public int getCode() { return code; }
	public void setCode(int code) { this.code = code; }
	public double getSolde() { return solde; }
	public void setSolde(double solde) { this.solde = solde; }
	public Date getDate() { return date; }
	public void setDate(Date date) { this.date = date; }

	@Override
	public String toString() {
		SimpleDateFormat format = new SimpleDateFormat("dd/MM/yyyy HH:mm:ss");
		return "Compte [code=" + code + ", solde=" + solde + ", date=" + format.format(date) + "]";
	}
}
```

### 2.2 L'interface (énoncé 2.c)

```java
package rmiService;

import java.rmi.Remote;
import java.rmi.RemoteException;

import metier.Compte;

public interface BanqueInterface extends Remote {
	String creerCompte(Compte c) throws RemoteException;
	Compte consulterCompte(int code) throws RemoteException;
	String getInfoCompte(int code) throws RemoteException;
	double convertirMontant(double mt) throws RemoteException;
}
```

### 2.3 L'implémentation, **sans** `UnicastRemoteObject` (énoncé 2.d)

```java
package rmiService;

import java.rmi.RemoteException;
import java.util.HashMap;
import java.util.Map;

import metier.Compte;

public class BanqueImpl implements BanqueInterface {
	private static final double TAUX_EURO_DINAR = 3.4;
	private Map<Integer, Compte> comptes = new HashMap<>();   // tous les comptes, par code

	@Override
	public synchronized String creerCompte(Compte c) throws RemoteException {
		if (comptes.containsKey(c.getCode())) {               // "s'il n'est pas déjà existant"
			return "Le compte " + c.getCode() + " existe déjà";
		}
		comptes.put(c.getCode(), c);
		return "Le compte " + c.getCode() + " a été créé avec un solde de " + c.getSolde();
	}

	@Override
	public synchronized Compte consulterCompte(int code) throws RemoteException {
		return comptes.get(code);                              // null si le compte n'existe pas
	}

	@Override
	public synchronized String getInfoCompte(int code) throws RemoteException {
		Compte c = comptes.get(code);
		if (c == null) {
			return "Le compte " + code + " n'existe pas";
		}
		return c.toString();
	}

	@Override
	public double convertirMontant(double mt) throws RemoteException {
		return mt * TAUX_EURO_DINAR;
	}
}
```

`synchronized` : RMI peut traiter plusieurs clients **en parallèle** (un thread par appel), et une `HashMap` ne supporte pas les modifications simultanées.

### 2.4 Le serveur : « une technique autre que celle du premier exercice »

```java
package rmiServer;

import java.rmi.RemoteException;
import java.rmi.registry.LocateRegistry;
import java.rmi.registry.Registry;
import java.rmi.server.UnicastRemoteObject;

import rmiService.BanqueImpl;
import rmiService.BanqueInterface;

public class BanqueServer {
	public static void main(String[] args) {
		try {
			Registry registry = LocateRegistry.createRegistry(1100);   // un 2e annuaire, port 1100
			BanqueImpl banque = new BanqueImpl();
			// exposition explicite : BanqueImpl n'hérite pas de UnicastRemoteObject
			BanqueInterface stub = (BanqueInterface) UnicastRemoteObject.exportObject(banque, 0);
			registry.rebind("banque", stub);                           // on publie le stub
			System.out.println("Serveur Banque prêt sur le port 1100");
		} catch (RemoteException e) {
			e.printStackTrace();
		}
	}
}
```

| | Exercice 1 | Exercice 2 |
|---|---|---|
| Exposition | **automatique** : `CalculImpl extends UnicastRemoteObject` | **explicite** : `UnicastRemoteObject.exportObject(banque, 0)` |
| Publication | `Naming.rebind("rmi://localhost:1099/calcul", calcul)` (URL) | `registry.rebind("banque", stub)` (nom simple, sur l'objet `Registry`) |
| Recherche côté client | `Naming.lookup(url)` | `LocateRegistry.getRegistry("localhost", 1100).lookup("banque")` |

Le port 1100 permet de lancer les deux serveurs en même temps (chacun crée son propre registre).

### 2.5 Le client (énoncé 3.b à 3.e)

`banqueClient.jar` contient `rmiService/BanqueInterface.class` **et** `metier/Compte.class` (le client crée des `Compte` et en reçoit), mais **pas** `BanqueImpl`.

```java
package rmiClient;

import java.rmi.NotBoundException;
import java.rmi.RemoteException;
import java.rmi.registry.LocateRegistry;
import java.rmi.registry.Registry;

import metier.Compte;
import rmiService.BanqueInterface;

public class BanqueClient {
	public static void main(String[] args) {
		try {
			Registry registry = LocateRegistry.getRegistry("localhost", 1100);
			BanqueInterface stub = (BanqueInterface) registry.lookup("banque");

			System.out.println(stub.creerCompte(new Compte(1, 1500)));
			System.out.println(stub.creerCompte(new Compte(2, 800)));
			System.out.println(stub.creerCompte(new Compte(1, 3000)));   // déjà existant

			Compte c = stub.consulterCompte(1);
			if (c != null) {
				System.out.println("Consultation : code = " + c.getCode() + ", solde = " + c.getSolde() + ", date = " + c.getDate());
			}
			System.out.println(stub.getInfoCompte(2));
			System.out.println(stub.getInfoCompte(5));                    // n'existe pas

			double euros = 100;
			System.out.println(euros + " euros = " + stub.convertirMontant(euros) + " dinars");
		} catch (RemoteException | NotBoundException e) {
			e.printStackTrace();
		}
	}
}
```

Exécution réelle :

```text
Serveur Banque prêt sur le port 1100
```

```text
Le compte 1 a été créé avec un solde de 1500.0
Le compte 2 a été créé avec un solde de 800.0
Le compte 1 existe déjà
Consultation : code = 1, solde = 1500.0, date = Tue Dec 01 21:59:44 CET 2026
Compte [code=2, solde=800.0, date=01/12/2026 21:59:44]
Le compte 5 n'existe pas
100.0 euros = 340.0 dinars
```

La date du compte a été créée **chez le client** (`new Date()` dans le constructeur), puis copiée vers le serveur par sérialisation, et revient au client lors de la consultation.

## 3. Les erreurs à reconnaître

| Message | Cause |
|---|---|
| `java.rmi.ConnectException: Connection refused to host: localhost` | le **serveur n'est pas lancé** (ou mauvais port). Testé : c'est ce qu'affiche `CalculClient` sans serveur |
| `java.rmi.NotBoundException: calcule` | le **nom** du `lookup` ne correspond à aucun `rebind` (testé avec la faute de frappe `calcule` au lieu de `calcul`) |
| `java.rmi.server.ExportException: Port already in use: 1099` | le serveur tourne déjà, ou un autre registre utilise le port (testé en lançant le serveur deux fois) |
| `ClassCastException` sur le `lookup` | cast vers la mauvaise interface, ou interface dans un package différent côté client |
| `NotSerializableException: metier.Compte` | `Compte` n'implémente pas `Serializable` |
| `cannot find symbol CalculInterface` dans le client | le JAR n'est pas dans le **Build Path** |

QCM sur ce TP : [[QCM - TP 1 à TP 6]].
