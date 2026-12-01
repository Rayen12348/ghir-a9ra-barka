---
date: 2026-12-01
ordre: 3
tags: [dar, tp, correction, sockets, tcp, threads, multithread, serveur, java]
---
# Correction TP 3 — Serveur multithread en mode connecté TCP

Énoncé : pas de PDF sur le site (la feuille n'a pas été transmise) ; le travail ci-dessous est celui du compte rendu de la classe · cours : [[Résumé - Séance 3 - Sockets (2)#6. Le serveur multithread|serveur multithread]], [[Résumé - Séance 4 - Sockets (3)#1. Serveur multithread : numéroter les clients|numéroter les clients]] · précédent : [[Correction TP 2 - Sockets TCP, chaînes et objets]] · suite : [[Correction TP 4 - Sockets UDP]]

> [!abstract] Ce qu'on fait
> Les serveurs des TP 1 et 2 servent **un seul client** puis s'arrêtent. Ici le serveur tourne **en boucle** et confie **chaque client à un thread** :
> - **exercice 1** : le serveur **numérote** les clients (port 2026) ;
> - **exercice 2** : la **calculatrice** du TP 2 devient multithread, avec les **deux démarches** (texte sur le port 8002, objet sur le port 8001).

> [!note] Ce qui a été vérifié
> Code compilé et exécuté avec **javac 1.8**, avec **trois clients lancés en même temps** ; consoles réelles. Il reprend le projet `Tp3AppRepartie` de la classe (le compte rendu utilise le port 8002 parce que 8000 était déjà pris sur son PC).

## 0. Comment travailler ce TP

Environnement du TP 1 (voir [[Correction TP 1 - Sockets TCP#0. Comment travailler ce TP|TP 1, section 0]]). Projet **`Tp3AppRepartie`** avec deux packages : **`ex1tp3`** et **`ex2tp3`**.

Pour tester **plusieurs clients** dans Eclipse : lancer le serveur une fois, puis lancer le client **plusieurs fois** (Run). Chaque lancement ouvre sa propre console ; on passe de l'une à l'autre avec **Display Selected Console**.

> [!warning] Arrêter le serveur
> Ces serveurs ne s'arrêtent **jamais** (`while (true)`). Avant de les relancer, cliquer sur le carré rouge **Terminate** de leur console ; sinon : `Address already in use`.

## 1. Le principe

```mermaid
flowchart LR
  C1["Client 1"] -- connexion --> SS["Server (thread principal)<br/>boucle sur accept()"]
  C2["Client 2"] -- connexion --> SS
  C3["Client 3"] -- connexion --> SS
  SS -- "new Conversation(s1, 1).start()" --> T1["Thread 1"]
  SS -- "new Conversation(s2, 2).start()" --> T2["Thread 2"]
  SS -- "new Conversation(s3, 3).start()" --> T3["Thread 3"]
```

Le serveur ne fait **que** accepter : dès qu'un client arrive, il crée un thread `Conversation` avec la socket de service et **retourne aussitôt** à `accept()`.

## 2. Exercice 1 : numéroter les clients

```java
package ex1tp3;

import java.io.IOException;
import java.net.ServerSocket;
import java.net.Socket;

// Exercice 1 : un serveur qui accepte plusieurs clients et les numérote
public class Server extends Thread {
    @Override
    public void run() {
        try (ServerSocket ss = new ServerSocket(2026)) {
            System.out.println("je suis le serveur en attente d'un client");
            int numCli = 0;
            while (true) {                       // le serveur ne s'arrête jamais
                Socket s = ss.accept();          // attend le client suivant
                numCli++;                        // un client de plus
                new Conversation(s, numCli).start(); // un thread pour ce client
            }
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    public static void main(String[] args) {
        new Server().start();
    }
}
```

```java
package ex1tp3;

import java.io.IOException;
import java.net.Socket;

// Le thread qui s'occupe d'UN client
public class Conversation extends Thread {
    private final Socket s;
    private final int numCli;

    public Conversation(Socket socket, int n) {
        this.s = socket;
        this.numCli = n;
    }

    @Override
    public void run() {
        System.out.println("Ceci est un client numéro " + numCli);
        try {
            s.close();
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}
```

```java
package ex1tp3;

import java.net.Socket;

public class Client {
    public static void main(String[] args) throws Exception {
        Socket s = new Socket("localhost", 2026);
        System.out.println("Je suis un client connecté");
        s.close();
    }
}
```

Exécution réelle (serveur, puis trois clients) :

```text
je suis le serveur en attente d'un client
Ceci est un client numéro 1
Ceci est un client numéro 2
Ceci est un client numéro 3
```

Chaque client affiche `Je suis un client connecté`.

**Interprétation.** `accept()` est **bloquant** : le serveur attend dans la boucle. À chaque connexion, `numCli` augmente et un nouveau thread est lancé avec **sa copie** du numéro (passée au constructeur), puis le serveur revient tout de suite à `accept()`. Les clients sont numérotés **dans l'ordre d'arrivée**, et le serveur continue de tourner après leur départ.

> [!warning] `start()` et pas `run()`
> `new Conversation(s, numCli).run()` exécuterait le dialogue **dans le thread du serveur** : il ne reviendrait à `accept()` qu'une fois ce client terminé. Il n'y aurait plus de parallélisme.

> [!tip] Pourquoi `run()` n'a pas `throws IOException`
> `run()` redéfinit la méthode de `Thread`, qui ne déclare aucune exception : on ne peut pas y ajouter `throws IOException`. D'où le `try / catch` dans `run()`.

## 3. Exercice 2 : la calculatrice multithread

La classe `Operation` sert aux **deux démarches** : un constructeur lit une ligne `"34 * 55"`, l'autre prend les trois valeurs, et `calculer()` fait le calcul.

```java
package ex2tp3;

import java.io.Serializable;

// Partagée par les deux démarches : construite depuis une ligne "34 * 55" ou depuis 3 valeurs
public class Operation implements Serializable {
    private static final long serialVersionUID = 1L;

    int x1;
    String operateur;
    int x2;

    public Operation(String ligne) {             // 1re démarche : "34 * 55"
        String[] t = ligne.trim().split(" +");
        x1 = Integer.parseInt(t[0]);
        operateur = t[1];
        x2 = Integer.parseInt(t[2]);
    }

    public Operation(int x1, String operateur, int x2) { // 2e démarche
        this.x1 = x1;
        this.operateur = operateur;
        this.x2 = x2;
    }

    public String calculer() {
        switch (operateur) {
            case "+": return "" + (x1 + x2);
            case "-": return "" + (x1 - x2);
            case "*": return "" + (x1 * x2);
            case "/": return (x2 == 0) ? "erreur : division par zéro" : "" + (x1 / x2);
            default:  return "erreur : opérateur inconnu " + operateur;
        }
    }

    @Override
    public String toString() {
        return x1 + " " + operateur + " " + x2;
    }
}
```

`split(" +")` accepte un ou plusieurs espaces entre les morceaux.

### 3.1 1re démarche : flux de caractères (port 8002)

```java
package ex2tp3;

import java.io.IOException;
import java.net.ServerSocket;
import java.net.Socket;

// Exercice 2, 1re démarche : calculatrice multithread, opération envoyée en texte
public class Server extends Thread {
    @Override
    public void run() {
        try (ServerSocket ss = new ServerSocket(8002)) {
            System.out.println("Serveur en attente de clients...");
            int numCli = 0;
            while (true) {
                Socket s = ss.accept();
                numCli++;
                System.out.println("Client n°" + numCli + " connecté");
                new Conversation(s, numCli).start();
            }
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    public static void main(String[] args) {
        new Server().start();
    }
}
```

```java
package ex2tp3;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.Socket;

public class Conversation extends Thread {
    private final Socket s;
    private final int numCli;

    public Conversation(Socket socket, int n) {
        this.s = socket;
        this.numCli = n;
    }

    @Override
    public void run() {
        try {
            BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));
            PrintWriter pw = new PrintWriter(s.getOutputStream(), true);
            String ligne = br.readLine();                 // ex. "34 * 55"
            System.out.println("Client n°" + numCli + " : " + ligne);
            pw.println(new Operation(ligne).calculer());  // réponse au client
            s.close();
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}
```

```java
package ex2tp3;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.Socket;
import java.util.Scanner;

public class Client {
    public static void main(String[] args) {
        try (Scanner sc = new Scanner(System.in);
             Socket s = new Socket("localhost", 8002)) {
            System.out.println("Je suis un client connecté");
            PrintWriter pw = new PrintWriter(s.getOutputStream(), true);
            BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));
            System.out.print("Donner une opération (ex. 34 * 55) : ");
            String operation = sc.nextLine();
            pw.println(operation);
            System.out.println(operation + " = " + br.readLine());
        } catch (IOException e) {
            System.out.println("erreur:" + e.getMessage());
        }
    }
}
```

Exécution réelle : trois clients lancés **en même temps**, qui tapent `34 * 55`, `100 / 7` et `8 / 0`.

```text
Serveur en attente de clients...
Client n°1 connecté
Client n°1 : 8 / 0
Client n°2 connecté
Client n°2 : 100 / 7
Client n°3 connecté
Client n°3 : 34 * 55
```

```text
34 * 55 = 1870
100 / 7 = 14
8 / 0 = erreur : division par zéro
```

> [!important] L'ordre n'est pas garanti
> Le client qui a tapé `8 / 0` a été lancé en **dernier** mais s'est **connecté en premier** : il reçoit le numéro 1. Le numéro dépend de l'**ordre de connexion**, et l'ordre des affichages dépend de l'**ordonnancement des threads** par le système. Deux exécutions peuvent donner deux ordres différents.

### 3.2 2e démarche : flux d'objets (port 8001)

```java
package ex2tp3;

import java.io.IOException;
import java.net.ServerSocket;
import java.net.Socket;

// Exercice 2, 2e démarche : calculatrice multithread, opération envoyée en objet
public class ServerObjet extends Thread {
    @Override
    public void run() {
        try (ServerSocket ss = new ServerSocket(8001)) {
            System.out.println("Serveur (objets) en attente de clients...");
            int numCli = 0;
            while (true) {
                Socket s = ss.accept();
                numCli++;
                System.out.println("Client n°" + numCli + " connecté");
                new ConversationObjet(s, numCli).start();
            }
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    public static void main(String[] args) {
        new ServerObjet().start();
    }
}
```

```java
package ex2tp3;

import java.io.IOException;
import java.io.ObjectInputStream;
import java.io.PrintWriter;
import java.net.Socket;

public class ConversationObjet extends Thread {
    private final Socket s;
    private final int numCli;

    public ConversationObjet(Socket socket, int n) {
        this.s = socket;
        this.numCli = n;
    }

    @Override
    public void run() {
        try {
            ObjectInputStream ois = new ObjectInputStream(s.getInputStream());
            PrintWriter pw = new PrintWriter(s.getOutputStream(), true);
            Operation op = (Operation) ois.readObject();
            System.out.println("Client n°" + numCli + " : " + op);
            pw.println(op.calculer());
            s.close();
        } catch (IOException | ClassNotFoundException e) {
            e.printStackTrace();
        }
    }
}
```

```java
package ex2tp3;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.ObjectOutputStream;
import java.net.Socket;
import java.util.Scanner;

public class ClientObjet {
    public static void main(String[] args) {
        try (Scanner sc = new Scanner(System.in);
             Socket s = new Socket("localhost", 8001)) {
            System.out.println("Je suis un client connecté");
            System.out.print("Premier opérande : ");
            int x1 = sc.nextInt();
            System.out.print("Opérateur : ");
            String op = sc.next();
            System.out.print("Deuxième opérande : ");
            int x2 = sc.nextInt();

            ObjectOutputStream oos = new ObjectOutputStream(s.getOutputStream());
            oos.writeObject(new Operation(x1, op, x2));
            oos.flush();
            BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));
            System.out.println(x1 + " " + op + " " + x2 + " = " + br.readLine());
        } catch (IOException e) {
            System.out.println("erreur:" + e.getMessage());
        }
    }
}
```

Exécution réelle, trois clients simultanés (`34 * 55`, `100 / 7`, `9 - 12`) :

```text
Serveur (objets) en attente de clients...
Client n°1 connecté
Client n°2 connecté
Client n°3 connecté
Client n°2 : 34 * 55
Client n°1 : 100 / 7
Client n°3 : 9 - 12
```

```text
34 * 55 = 1870
100 / 7 = 14
9 - 12 = -3
```

Ici les trois clients se sont connectés avant que le premier n'ait envoyé son objet : les trois threads travaillent **en même temps**, et le client n°2 a fini avant le n°1. C'est la preuve que le serveur sert les clients **en parallèle**.

Pour ce test, le serveur objet tournait sur un autre port, car le 8001 était occupé sur la machine de test. Si vous avez `Address already in use`, changez le port **dans le serveur et dans le client**.

## 4. À retenir

| Question | Réponse |
|---|---|
| Que fait le thread principal du serveur ? | il **boucle** sur `accept()` et crée un thread par client |
| Que reçoit le thread `Conversation` ? | la **socket de service** du client (et son numéro) |
| Comment lancer un thread ? | `start()` (qui appelle `run()` dans un nouveau thread) |
| Deux façons de créer un thread | `extends Thread` ou `implements Runnable` |
| Les clients sont numérotés selon… | l'ordre de **connexion** |
| Un serveur simple (TP 1, TP 2) | sert **un** client à la fois |

QCM sur ce TP : [[QCM - TP 1 à TP 6]].
