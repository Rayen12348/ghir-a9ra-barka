---
date: 2026-12-01
ordre: 1
tags: [dar, tp, correction, sockets, tcp, serversocket, eclipse, java]
---
# Correction TP 1 — Les sockets en mode connecté TCP

Énoncé : [[TP 1 - Sockets TCP.pdf]] (partie I, exercice 1) et [[TP 1 - Sockets TCP (énoncé avec l'exercice 2).pdf]] (exercice 2) · cours : [[Résumé - Séance 2 - Sockets (1)]] · suite : [[Correction TP 2 - Sockets TCP, chaînes et objets]]

> [!abstract] Ce qu'on fait
> Deux programmes Java : un **serveur** qui attend sur le port **1234** et un **client** qui s'y connecte (exercice 1). Puis le client envoie un entier **x** et le serveur renvoie **x × 5** (exercice 2), avec les flux d'**octets** `read()` / `write()` du cours.

> [!note] Ce qui a été vérifié
> Tout le code ci-dessous a été compilé et exécuté avec **javac 1.8** (le JDK de l'énoncé). Les consoles sont les sorties réelles. Les sources viennent du projet Eclipse `TP1` de la classe.

## 0. Comment travailler ce TP

Il faut un **JDK** et **Eclipse IDE for Java Developers**. Deux possibilités :

| | A. PC du labo (énoncé) | B. Votre PC |
|---|---|---|
| JDK | 1.8, déjà installé | JDK 8 ou plus récent (Temurin 8 ou 17 sur `adoptium.net`) : **les TP 1 à 5 marchent avec n'importe quel JDK à partir de 8** ; seul le TP 6 exige le JDK 8 |
| Eclipse | déjà installé | *Eclipse IDE for Java Developers* sur `eclipse.org/downloads` |
| Dossier | `votre_nom_LCS3_DepAppReparties` choisi comme **workspace** au démarrage d'Eclipse | idem |

Créer le projet (énoncé, étapes 1 et 2) :
1. **File → New → Java Project**, nom **`TP1`**, réglages par défaut, **Finish**.
2. Si Eclipse propose de créer **`module-info.java`**, répondre **Don't Create**. Sinon, au TP 5, il faudra y ajouter `requires java.rmi;`.
3. Clic droit sur **src → New → Package** : **`severpackage`** (orthographe de l'énoncé), puis **New → Class** : **`Server`**, cocher **public static void main(String[] args)**.
4. Même chose pour le package **`clientpackage`** et la classe **`Client`**.

Lancer : clic droit sur la classe → **Run As → Java Application**. **Toujours le serveur d'abord.** Pour voir les deux consoles côte à côte, cliquer sur l'icône **Open Console → New Console View**, déplacer la nouvelle vue, puis choisir la console du client avec l'icône **Display Selected Console** (c'est l'encadré « Pour afficher les deux consoles » de l'énoncé, page 2).

> [!tip] Sans Eclipse (complément)
> Depuis le dossier du projet : `javac -d bin src/severpackage/*.java src/clientpackage/*.java`, puis dans un terminal `java -cp bin severpackage.Server` et dans un autre `java -cp bin clientpackage.Client`.

> [!info] `S.o.p`
> Dans l'énoncé, `S.o.p("...")` est l'abréviation de `System.out.println("...")`. Dans Eclipse, tapez `sysout` puis **Ctrl + Espace**.

## 1. Exercice 1 : la première connexion

### 1.1 Le serveur (énoncé, 3.a à 3.e)

Les trois « à compléter (TODO) » : **créer la `ServerSocket`**, **`accept()`**, **fermer**.

```java
package severpackage;

import java.io.IOException;
import java.net.ServerSocket;
import java.net.Socket;

public class Server {

	public static void main(String[] args) {
		try {
			// La première étape : création de la socket d'écoute sur le port 1234
			ServerSocket serverSocket = new ServerSocket(1234);
			System.out.println("Je suis un serveur en attente la connexion d'un client ");

			// La deuxième étape : accept() bloque jusqu'à la connexion d'un client
			// et renvoie la socket de service qui représente cette connexion
			Socket socket = serverSocket.accept();
			System.out.println("un client est connecté");

			// La dernière étape : fermer la socket de service puis la socket d'écoute
			socket.close();
			serverSocket.close();
		} catch (IOException e) {
			// ex : le port 1234 est déjà utilisé par un autre programme
			System.out.println("erreur:" + e.getMessage());
		}
	}
}
```

**Interprétation (3.e)** : la console affiche seulement `Je suis un serveur en attente la connexion d'un client` et le bouton rouge **Terminate** reste allumé. Le programme est **bloqué dans `accept()`** : il attend un client.

### 1.2 Le client (énoncé, 4.a à 4.f)

```java
package clientpackage;

import java.io.IOException;
import java.net.Socket;
import java.net.UnknownHostException;

public class Client {

	public static void main(String[] args) {
		try {
			System.out.println("Je suis un client pas encore connecté…");

			// La première étape : demande de connexion au serveur (adresse IP, port)
			Socket socket = new Socket("127.0.0.1", 1234);
			System.out.println("Je suis un client connecté…");

			// La dernière étape : fermer la socket
			socket.close();
		} catch (UnknownHostException e) {
			// le nom de la machine du serveur n'a pas pu être résolu
			System.out.println("Veuiller verifier l'adresse du serveur");
		} catch (IOException e) {
			// ex : aucun serveur n'écoute sur le port 1234 (Connection refused)
			System.out.println("erreur:" + e.getMessage());
		}
	}
}
```

Exécution (serveur, puis client) :

```text
Je suis un serveur en attente la connexion d'un client 
un client est connecté
```

```text
Je suis un client pas encore connecté…
Je suis un client connecté…
```

**Interprétation (4.e)** : `new Socket(...)` envoie la demande de connexion ; le serveur sort de `accept()` et affiche « un client est connecté ». Les deux programmes se terminent après `close()`.

**4.f, remplacer `localhost` par une adresse IP** : `"localhost"` et `"127.0.0.1"` désignent la même machine (l'adresse de bouclage). Pour joindre le serveur d'un camarade sur le même réseau, mettre **son** adresse IP (`ipconfig` sous Windows, `ip a` sous Linux), par exemple `new Socket("192.168.1.20", 1234)`. Le pare-feu de sa machine doit autoriser le port 1234.

### 1.3 Reproduire les deux messages d'erreur (4.g)

| Message de l'énoncé | Comment le provoquer | Exception |
|---|---|---|
| `Veuiller verifier l'adresse du serveur` | écrire un nom de machine qui n'existe pas, par exemple `new Socket("localhst", 1234)` | `UnknownHostException` |
| `erreur:Connection refused` | lancer le **client sans le serveur** | `IOException` (`ConnectException`) |

Sorties réelles :

```text
Je suis un client pas encore connecté…
Veuiller verifier l'adresse du serveur
```

```text
Je suis un client pas encore connecté…
erreur:Connection refused (Connection refused)
```

Avec Java 8, le message est `Connection refused (Connection refused)` ; avec un JDK récent, comme sur la capture de l'énoncé, il est `Connection refused`.

Un troisième cas utile : lancer le serveur **deux fois**. La deuxième instance affiche `erreur:Address already in use (Bind failed)` : le port 1234 est déjà pris par la première.

> [!warning] L'ordre des `catch`
> `UnknownHostException` hérite de `IOException`. Son `catch` doit donc venir **avant** celui de `IOException`, sinon `javac` refuse le code (« exception has already been caught »).

## 2. Exercice 2 : une simple calculatrice (x × 5)

On étend les deux programmes (énoncé, exercice 2, étapes a à f). Pour garder l'exercice 1, on crée deux nouvelles classes : `ServerMultiplication` et `ClientMultiplication`.

```java
package severpackage;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.ServerSocket;
import java.net.Socket;

public class ServerMultiplication {

	public static void main(String[] args) {
		try {
			ServerSocket serverSocket = new ServerSocket(1234);
			System.out.println("Je suis un serveur en attente la connexion d'un client ");
			Socket socket = serverSocket.accept();
			System.out.println("un client est connecté");

			// c) le serveur reçoit le nombre x envoyé par le client
			InputStream is = socket.getInputStream();
			int x = is.read();

			if (x == -1) {
				// read() renvoie -1 quand le client ferme la connexion sans rien envoyer
				System.out.println("le client s'est déconnecté sans envoyer de nombre");
			} else {
				System.out.println("nombre reçu : " + x);
				int res = x * 5;                      // d) le calcul
				OutputStream os = socket.getOutputStream();
				os.write(res);                        // e) envoi du résultat
				System.out.println("résultat envoyé : " + res);
			}
			socket.close();
			serverSocket.close();
		} catch (IOException e) {
			System.out.println("erreur:" + e.getMessage());
		}
	}
}
```

```java
package clientpackage;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Socket;
import java.net.UnknownHostException;
import java.util.InputMismatchException;
import java.util.Scanner;

public class ClientMultiplication {

	public static void main(String[] args) {
		Scanner clavier = new Scanner(System.in);
		try {
			System.out.println("Je suis un client pas encore connecté…");
			Socket socket = new Socket("127.0.0.1", 1234);
			System.out.println("Je suis un client connecté…");

			System.out.print("Donner un entier x : ");    // a) saisie au clavier
			int x = clavier.nextInt();

			OutputStream os = socket.getOutputStream();
			os.write(x);                                   // b) envoi au serveur

			InputStream is = socket.getInputStream();
			int res = is.read();                           // f) réception du résultat
			System.out.println("le résultat reçu est " + res);
			socket.close();
		} catch (InputMismatchException e) {
			System.out.println("Veuillez taper un nombre entier");
		} catch (UnknownHostException e) {
			System.out.println("Veuillez vérifier l'adresse du serveur");
		} catch (IOException e) {
			System.out.println("erreur:" + e.getMessage());
		} finally {
			clavier.close();
		}
	}
}
```

### 2.1 Étape 3 : essayer des nombres différents

| x tapé | Le serveur reçoit | Il calcule et envoie | Le client affiche |
|---|---|---|---|
| 7 | 7 | 35 | **35** (juste) |
| 60 | 60 | 300 | **44** (faux) |
| 300 | **44** | 220 | **220** (faux) |

Consoles réelles pour x = 60 :

```text
Je suis un serveur en attente la connexion d'un client 
un client est connecté
nombre reçu : 60
résultat envoyé : 300
```

```text
Je suis un client pas encore connecté…
Je suis un client connecté…
Donner un entier x : 60
le résultat reçu est 44
```

> [!important] Interprétation : un seul octet
> `write(int)` n'envoie que l'**octet de poids faible** de l'entier, et `read()` lit **un octet** (0 à 255). Tout ce qui dépasse 255 est réduit **modulo 256** : 300 devient 300 − 256 = **44**. Le calcul est juste pour x ≤ 51 (51 × 5 = 255) et faux au-delà. C'est exactement le problème que le **TP 2** corrige avec des flux de caractères et d'objets.

## 3. Récapitulatif

| Notion | Ce qu'il faut savoir |
|---|---|
| `new ServerSocket(1234)` | crée la socket d'**écoute** ; erreur si le port est pris |
| `accept()` | **bloque** jusqu'à un client, renvoie la socket de **service** |
| `new Socket("127.0.0.1", 1234)` | **connexion** au serveur (adresse + port) |
| `UnknownHostException` | nom de machine introuvable |
| `ConnectException: Connection refused` | aucun serveur n'écoute sur ce port |
| `read()` / `write(int)` | **un octet** à la fois ; `read()` renvoie **-1** en fin de flux |
| Ordre de lancement | **serveur, puis client** |

QCM sur ce TP : [[QCM - TP 1 à TP 6]].
