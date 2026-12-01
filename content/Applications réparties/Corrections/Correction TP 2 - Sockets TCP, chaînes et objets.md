---
date: 2026-12-01
ordre: 2
tags: [dar, tp, correction, sockets, tcp, bufferedreader, printwriter, serialisation, objectoutputstream, java]
---
# Correction TP 2 — Sockets TCP : chaînes de caractères et objets

Énoncé : [[TP 2 - Sockets TCP, chaînes et objets.pdf]] · cours : [[Résumé - Séance 3 - Sockets (2)]] · précédent : [[Correction TP 1 - Sockets TCP]] · suite : [[Correction TP 3 - Serveur multithread]]

> [!abstract] Ce qu'on fait
> La calculatrice du TP 1 n'échange qu'**un octet**. On l'améliore :
> - **A.** échanger **plus d'un octet** : un nombre de n'importe quelle taille, en **texte** (`PrintWriter` / `BufferedReader`) ;
> - **B.** envoyer **l'opération entière** (ex. `34 * 55`), de deux façons : **1re démarche** en texte sur une ligne, **2e démarche** en **objet sérialisé** (`ObjectOutputStream` / `ObjectInputStream`).

> [!note] Ce qui a été vérifié
> Code compilé et exécuté avec **javac 1.8**, consoles réelles. Il reprend le projet `TP2` de la classe, nettoyé (ordre de saisie, division par zéro). La page 2 de l'énoncé photographiée porte l'en-tête 2024-2025 : le travail demandé est le même.

## 0. Comment travailler ce TP

Même environnement que le TP 1 : Eclipse + JDK 8 ou plus récent (voir [[Correction TP 1 - Sockets TCP#0. Comment travailler ce TP|TP 1, section 0]]). L'énoncé dit d'**étendre** les programmes de l'exercice 2 du TP 1 : créez un projet **`TP2`** avec les packages **`severpackage`** (serveurs + classe `Operation`) et **`clientpackage`** (clients).

Chaque partie a son couple serveur / client et **son port**, pour pouvoir les garder toutes :

| Partie | Serveur | Client | Port |
|---|---|---|---|
| A | `ServerA` | `ClientA` | 8092 |
| B, 1re démarche | `ServerB` | `ClientB` | 8093 |
| B, 2e démarche | `ServerC` | `ClientC` | 8091 |

Lancer le **serveur**, puis le **client**, et taper les valeurs dans la **console du client**.

## 1. Le principe : envelopper les flux de la socket

```mermaid
flowchart LR
  subgraph Client
    PW["PrintWriter / ObjectOutputStream<br/>flux de traitement"] --> OS["OutputStream<br/>flux de communication"]
  end
  subgraph Serveur
    IS["InputStream"] --> BR["BufferedReader / ObjectInputStream"]
  end
  OS -- octets --> IS
```

| Pour envoyer… | Côté émetteur | Côté récepteur |
|---|---|---|
| une ligne de texte | `PrintWriter pw = new PrintWriter(os, true);` puis `pw.println(...)` | `BufferedReader br = new BufferedReader(new InputStreamReader(is));` puis `br.readLine()` |
| un objet | `ObjectOutputStream oos = new ObjectOutputStream(os);` puis `oos.writeObject(o)` | `ObjectInputStream ois = new ObjectInputStream(is);` puis `(Type) ois.readObject()` |

## 2. Partie A : échanger plus d'un octet

```java
package severpackage;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.ServerSocket;
import java.net.Socket;

// Partie A : recevoir un nombre de n'importe quelle taille (en texte) et renvoyer x * 5
public class ServerA {
    public static void main(String[] args) {
        try (ServerSocket ss = new ServerSocket(8092)) {
            System.out.println("Je suis un serveur en attente la connexion d'un client");
            Socket s = ss.accept();
            System.out.println("un client est connecté");

            // flux de traitement autour des flux d'octets de la socket
            BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));
            PrintWriter pw = new PrintWriter(s.getOutputStream(), true); // true = envoi à chaque println

            int x = Integer.parseInt(br.readLine()); // "1000" -> 1000
            System.out.println("nombre reçu : " + x);
            int res = x * 5;
            pw.println(res);                         // "5000" + fin de ligne
            System.out.println("résultat envoyé : " + res);
            s.close();
        } catch (IOException e) {
            System.out.println("erreur:" + e.getMessage());
        }
    }
}
```

```java
package clientpackage;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.Socket;
import java.net.UnknownHostException;
import java.util.Scanner;

public class ClientA {
    public static void main(String[] args) {
        try (Scanner clavier = new Scanner(System.in);
             Socket s = new Socket("localhost", 8092)) {
            System.out.println("Je suis un client connecté");
            BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));
            PrintWriter pw = new PrintWriter(s.getOutputStream(), true);

            System.out.print("Donner un entier x : ");
            int x = clavier.nextInt();
            pw.println(x);                            // envoie le nombre en texte
            int res = Integer.parseInt(br.readLine()); // lit la ligne réponse
            System.out.println(x + " * 5 = " + res);
        } catch (UnknownHostException e) {
            System.out.println("Veuillez vérifier l'adresse du serveur");
        } catch (IOException e) {
            System.out.println("erreur:" + e.getMessage());
        }
    }
}
```

Exécution avec x = 1000 (le TP 1 aurait affiché un résultat faux) :

```text
Je suis un serveur en attente la connexion d'un client
un client est connecté
nombre reçu : 1000
résultat envoyé : 5000
```

```text
Je suis un client connecté
Donner un entier x : 1000
1000 * 5 = 5000
```

Le nombre voyage comme **texte** (`"1000\n"`, 5 octets) : sa taille n'est plus limitée à un octet.

## 3. Partie B, 1re démarche : l'opération entière sur une ligne

Le client envoie `34 * 55` ; le serveur **découpe** la ligne avec `split(" ")`, calcule selon l'opérateur et renvoie le résultat.

```java
package severpackage;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.ServerSocket;
import java.net.Socket;

// Partie B, 1re démarche : l'opération entière arrive sur une ligne, ex. "34 * 55"
public class ServerB {
    public static void main(String[] args) {
        try (ServerSocket ss = new ServerSocket(8093)) {
            System.out.println("Je suis un serveur en attente la connexion d'un client");
            Socket s = ss.accept();
            System.out.println("un client est connecté");
            BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));
            PrintWriter pw = new PrintWriter(s.getOutputStream(), true);

            String ligne = br.readLine();             // c. le serveur reçoit la ligne
            System.out.println("opération reçue : " + ligne);
            String[] t = ligne.split(" ");            // ["34", "*", "55"]
            int op1 = Integer.parseInt(t[0]);
            String op = t[1];
            int op2 = Integer.parseInt(t[2]);

            String reponse;                           // b. calcul selon l'opérateur
            switch (op) {
                case "+": reponse = "" + (op1 + op2); break;
                case "-": reponse = "" + (op1 - op2); break;
                case "*": reponse = "" + (op1 * op2); break;
                case "/": reponse = (op2 == 0) ? "erreur : division par zéro" : "" + (op1 / op2); break;
                default:  reponse = "erreur : opérateur inconnu " + op;
            }
            pw.println(reponse);                      // c. envoi du résultat
            System.out.println("résultat envoyé : " + reponse);
            s.close();
        } catch (IOException e) {
            System.out.println("erreur:" + e.getMessage());
        }
    }
}
```

```java
package clientpackage;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.net.Socket;
import java.net.UnknownHostException;
import java.util.Scanner;

public class ClientB {
    public static void main(String[] args) {
        try (Scanner clavier = new Scanner(System.in);
             Socket s = new Socket("localhost", 8093)) {
            System.out.println("Je suis un client connecté");
            BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));
            PrintWriter pw = new PrintWriter(s.getOutputStream(), true);

            System.out.print("Premier opérande : ");
            int op1 = clavier.nextInt();
            System.out.print("Opérateur (+ - * /) : ");
            String op = clavier.next();
            System.out.print("Deuxième opérande : ");
            int op2 = clavier.nextInt();

            pw.println(op1 + " " + op + " " + op2);   // a. l'opération entière sur une ligne
            System.out.println(op1 + " " + op + " " + op2 + " = " + br.readLine()); // d. résultat
        } catch (UnknownHostException e) {
            System.out.println("Veuillez vérifier l'adresse du serveur");
        } catch (IOException e) {
            System.out.println("erreur:" + e.getMessage());
        }
    }
}
```

Exécutions réelles :

```text
opération reçue : 34 * 55
résultat envoyé : 1870
```

```text
Je suis un client connecté
Premier opérande : 34
Opérateur (+ - * /) : *
Deuxième opérande : 55
34 * 55 = 1870
```

Avec `10 / 0`, le client affiche `10 / 0 = erreur : division par zéro` au lieu de faire planter le serveur (`ArithmeticException`).

> [!warning] Le protocole doit être respecté
> Client et serveur doivent être d'accord sur le **format** : trois morceaux séparés par **un espace**. Si un autre programme envoie `34*55` sans espaces, le `split` ne trouve qu'un seul morceau et le serveur s'arrête sur `java.lang.NumberFormatException: For input string: "34*55"` (testé). C'est le défaut de cette démarche : le serveur doit **analyser du texte**.

## 4. Partie B, 2e démarche : envoyer un objet `Operation`

Étape **a** de l'énoncé : une classe qui implémente **`Serializable`** et contient les arguments de l'opération.

```java
package severpackage;

import java.io.Serializable;

// a. la classe qui transporte l'opération : elle doit implémenter Serializable
public class Operation implements Serializable {
    private static final long serialVersionUID = 1L;

    private int op1;
    private String operateur;
    private int op2;

    public Operation(int op1, String operateur, int op2) {
        this.op1 = op1;
        this.operateur = operateur;
        this.op2 = op2;
    }

    public int getOp1() { return op1; }
    public String getOperateur() { return operateur; }
    public int getOp2() { return op2; }

    @Override
    public String toString() {
        return op1 + " " + operateur + " " + op2;
    }
}
```

```java
package severpackage;

import java.io.IOException;
import java.io.ObjectInputStream;
import java.io.PrintWriter;
import java.net.ServerSocket;
import java.net.Socket;

// Partie B, 2e démarche : le client envoie un objet Operation
public class ServerC {
    public static void main(String[] args) {
        try (ServerSocket ss = new ServerSocket(8091)) {
            System.out.println("Je suis un serveur en attente la connexion d'un client");
            Socket s = ss.accept();
            System.out.println("un client est connecté");
            ObjectInputStream ois = new ObjectInputStream(s.getInputStream());
            PrintWriter pw = new PrintWriter(s.getOutputStream(), true);

            Operation o = (Operation) ois.readObject();   // c. reçoit l'objet (cast obligatoire)
            System.out.println("objet reçu : " + o);
            int a = o.getOp1(), b = o.getOp2();           // d. récupère les champs
            String reponse;                               // e. calcul
            switch (o.getOperateur()) {
                case "+": reponse = "" + (a + b); break;
                case "-": reponse = "" + (a - b); break;
                case "*": reponse = "" + (a * b); break;
                case "/": reponse = (b == 0) ? "erreur : division par zéro" : "" + (a / b); break;
                default:  reponse = "erreur : opérateur inconnu " + o.getOperateur();
            }
            pw.println(reponse);                          // f. envoie le résultat
            System.out.println("résultat envoyé : " + reponse);
            s.close();
        } catch (IOException | ClassNotFoundException e) {
            System.out.println("erreur:" + e.getMessage());
        }
    }
}
```

```java
package clientpackage;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.ObjectOutputStream;
import java.net.Socket;
import java.net.UnknownHostException;
import java.util.Scanner;

import severpackage.Operation;

public class ClientC {
    public static void main(String[] args) {
        try (Scanner clavier = new Scanner(System.in);
             Socket s = new Socket("localhost", 8091)) {
            System.out.println("Je suis un client connecté");
            System.out.print("Premier opérande : ");
            int op1 = clavier.nextInt();
            System.out.print("Opérateur (+ - * /) : ");
            String op = clavier.next();
            System.out.print("Deuxième opérande : ");
            int op2 = clavier.nextInt();

            ObjectOutputStream oos = new ObjectOutputStream(s.getOutputStream());
            oos.writeObject(new Operation(op1, op, op2)); // b. envoie l'objet
            oos.flush();

            BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));
            System.out.println(op1 + " " + op + " " + op2 + " = " + br.readLine()); // g. lit le résultat
        } catch (UnknownHostException e) {
            System.out.println("Veuillez vérifier l'adresse du serveur");
        } catch (IOException e) {
            System.out.println("erreur:" + e.getMessage());
        }
    }
}
```

Exécutions réelles (`34 * 55`, puis `100 / 7`) :

```text
objet reçu : 34 * 55
résultat envoyé : 1870
```

```text
Je suis un client connecté
Premier opérande : 100
Opérateur (+ - * /) : /
Deuxième opérande : 7
100 / 7 = 14
```

`100 / 7` donne **14** : les opérandes sont des `int`, c'est une **division entière**.

> [!warning] Les pièges de la sérialisation
> - Sans `implements Serializable`, `writeObject` lève **`NotSerializableException`** : testé, le client affiche `erreur:severpackage.Operation` et le serveur `erreur:writing aborted; java.io.NotSerializableException: severpackage.Operation`.
> - Le serveur doit avoir la **même classe** (même nom, **même package** `severpackage`) : sinon `readObject` lève **`ClassNotFoundException`**. Si le client et le serveur sont dans deux projets, copiez la classe dans le **même package** des deux côtés.
> - `readObject()` renvoie un `Object` : le **cast** `(Operation)` est obligatoire.
> - Si les deux côtés ouvrent un `ObjectInputStream` **et** un `ObjectOutputStream`, créez d'abord l'`ObjectOutputStream` (et faites `flush()`) : le constructeur d'`ObjectInputStream` attend l'en-tête envoyé par l'autre côté, sinon les deux programmes se bloquent (complément, hors énoncé).

## 5. Comparer les deux démarches

| | 1re démarche : texte | 2e démarche : objet |
|---|---|---|
| Flux d'envoi | `PrintWriter.println` | `ObjectOutputStream.writeObject` |
| Flux de réception | `BufferedReader.readLine` | `ObjectInputStream.readObject` + cast |
| Travail du serveur | **découper** et **convertir** le texte (`split`, `parseInt`) | lire directement les **champs** de l'objet |
| Condition | un **format** commun | une **classe `Serializable`** commune |
| Lisible par un programme C ? | oui (c'est du texte) | **non** (format propre à Java) |

QCM sur ce TP : [[QCM - TP 1 à TP 6]].
