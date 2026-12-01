---
date: 2026-12-01
ordre: 4
tags: [dar, tp, correction, sockets, udp, datagramsocket, datagrampacket, java]
---
# Correction TP 4 — Sockets en mode non connecté UDP

Énoncé : [[TP 4 - Sockets UDP.pdf]] · cours : [[Résumé - Séance 4 - Sockets (3)#4. Application client/serveur UDP|application UDP du cours]] · précédent : [[Correction TP 3 - Serveur multithread]] · suite : [[Correction TP 5 - Java RMI]]

> [!abstract] Ce qu'on fait
> Trois petits couples client / serveur **sans connexion** : on échange des **datagrammes** (`DatagramPacket`, des tableaux d'octets) à travers des **`DatagramSocket`**.
> 1. le client envoie « Prénom Nom LCS-GLSI3_X.Y », le serveur répond « Bonjour Prénom Nom LCS-GLSI3_X.Y ! » ;
> 2. le serveur renvoie le texte reçu **en majuscules** ;
> 3. le client demande « Quelle heure est-il ? », le serveur renvoie la **date et l'heure**.

> [!note] Ce qui a été vérifié
> Code compilé et exécuté avec **javac 1.8**, consoles réelles. Il reprend le projet `tp4` de la classe, nettoyé.

## 0. Comment travailler ce TP

Environnement du TP 1 (voir [[Correction TP 1 - Sockets TCP#0. Comment travailler ce TP|TP 1, section 0]]). Projet **`TP4`**, un package par exercice : **`ex1`**, **`ex2`**, **`ex3`**, chacun avec une classe `Serveur` et une classe `Client`. Les trois serveurs utilisent le **port UDP 2026** : arrêtez (Terminate) le serveur d'un exercice avant de lancer le suivant.

L'énoncé demande de **déposer un PDF** dans l'ENT : copies du code et captures des consoles.

## 1. Le schéma UDP

```mermaid
sequenceDiagram
  participant C as Client (port libre quelconque)
  participant S as Serveur (port 2026)
  Note over S: new DatagramSocket(2026) puis receive() bloque
  C->>S: send(paquet : données + adresse et port du serveur)
  Note over S: getAddress() et getPort() du paquet = l'expéditeur
  S->>C: send(paquet réponse vers cette adresse et ce port)
  Note over C: receive() bloque jusqu'à la réponse
```

| | Client | Serveur |
|---|---|---|
| Socket | `new DatagramSocket()` : port **libre quelconque** | `new DatagramSocket(2026)` : port **fixe** |
| Paquet d'envoi | `new DatagramPacket(octets, longueur, adresseServeur)` | `new DatagramPacket(octets, longueur, paquet.getAddress(), paquet.getPort())` |
| Paquet de réception | `new DatagramPacket(new byte[1024], 1024)` | idem |
| Lire le texte reçu | `new String(p.getData(), 0, p.getLength())` | idem |

> [!warning] `getLength()`, pas la taille du tableau
> Le tableau de réception fait 1024 octets, mais le message reçu est plus court. `new String(p.getData())` afficherait le message suivi de caractères vides. Il faut `new String(p.getData(), 0, p.getLength())`.

## 2. Exercice 1 : « Bonjour Prénom Nom LCS-GLSI3_X.Y ! »

```java
package ex1;

import java.io.IOException;
import java.net.DatagramPacket;
import java.net.DatagramSocket;

// Exercice 1 : reçoit "Prénom Nom LCS-GLSI3_X.Y" et répond "Bonjour Prénom Nom LCS-GLSI3_X.Y !"
public class Serveur {
    public static void main(String[] args) throws IOException {
        DatagramSocket socket = new DatagramSocket(2026);   // port UDP fixe du serveur
        byte[] buffer = new byte[1024];
        System.out.println("Lancement du serveur");
        while (true) {
            DatagramPacket paquet = new DatagramPacket(buffer, buffer.length); // paquet de réception
            socket.receive(paquet);                                            // attend un datagramme
            String recu = new String(paquet.getData(), 0, paquet.getLength());
            System.out.println("Reçu de " + paquet.getAddress() + ":" + paquet.getPort() + " = " + recu);

            byte[] reponse = ("Bonjour " + recu + " !").getBytes();
            DatagramPacket envoi = new DatagramPacket(reponse, reponse.length,
                    paquet.getAddress(), paquet.getPort());                    // réponse à l'expéditeur
            socket.send(envoi);
        }
    }
}
```

```java
package ex1;

import java.io.IOException;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetSocketAddress;

public class Client {
    public static void main(String[] args) throws IOException {
        String message = "Ahmed Ben Salah LCS-GLSI3_D.1";      // mettez votre prénom, nom et groupe
        byte[] donnees = message.getBytes();
        DatagramSocket socket = new DatagramSocket();            // port libre quelconque
        InetSocketAddress serveur = new InetSocketAddress("localhost", 2026);
        socket.send(new DatagramPacket(donnees, donnees.length, serveur));

        DatagramPacket recu = new DatagramPacket(new byte[1024], 1024);
        socket.receive(recu);
        System.out.println("Message : " + new String(recu.getData(), 0, recu.getLength()));
        socket.close();
    }
}
```

Exécution réelle (serveur, puis le client **deux fois**) :

```text
Lancement du serveur
Reçu de /127.0.0.1:37093 = Ahmed Ben Salah LCS-GLSI3_D.1
Reçu de /127.0.0.1:55891 = Ahmed Ben Salah LCS-GLSI3_D.1
```

```text
Message : Bonjour Ahmed Ben Salah LCS-GLSI3_D.1 !
```

**Interprétation.** Chaque lancement du client obtient un **port différent** (37093, puis 55891) : `new DatagramSocket()` prend un port libre au hasard. Le serveur le découvre **dans le paquet reçu** (`getPort()`) et y répond. Il n'y a **pas d'`accept()`** : une seule socket serveur reçoit les paquets de tous les clients.

## 3. Exercice 2 : minuscules en majuscules

```java
package ex2;

import java.io.IOException;
import java.net.DatagramPacket;
import java.net.DatagramSocket;

// Exercice 2 : renvoie le texte reçu en majuscules
public class Serveur {
    public static void main(String[] args) throws IOException {
        DatagramSocket socket = new DatagramSocket(2026);
        byte[] buffer = new byte[1024];
        System.out.println("Lancement du serveur");
        while (true) {
            DatagramPacket paquet = new DatagramPacket(buffer, buffer.length);
            socket.receive(paquet);
            String texte = new String(paquet.getData(), 0, paquet.getLength());
            String majuscules = texte.toUpperCase();
            System.out.println("Reçu = " + texte + " | envoyé = " + majuscules);
            byte[] reponse = majuscules.getBytes();
            socket.send(new DatagramPacket(reponse, reponse.length, paquet.getAddress(), paquet.getPort()));
        }
    }
}
```

```java
package ex2;

import java.io.IOException;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetSocketAddress;
import java.util.Scanner;

public class Client {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        System.out.print("Écrivez un texte : ");
        byte[] donnees = sc.nextLine().getBytes();
        DatagramSocket socket = new DatagramSocket();
        socket.send(new DatagramPacket(donnees, donnees.length, new InetSocketAddress("localhost", 2026)));

        DatagramPacket recu = new DatagramPacket(new byte[1024], 1024);
        socket.receive(recu);
        System.out.println("Réponse : " + new String(recu.getData(), 0, recu.getLength()));
        socket.close();
        sc.close();
    }
}
```

Exécution réelle :

```text
Écrivez un texte : bonjour la classe glsi
Réponse : BONJOUR LA CLASSE GLSI
```

```text
Lancement du serveur
Reçu = bonjour la classe glsi | envoyé = BONJOUR LA CLASSE GLSI
```

## 4. Exercice 3 : « Quelle heure est-il ? »

```java
package ex3;

import java.io.IOException;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.text.SimpleDateFormat;
import java.util.Date;

// Exercice 3 : répond à "Quelle heure est-il ?" par la date et l'heure du serveur
public class Serveur {
    public static void main(String[] args) throws IOException {
        DatagramSocket socket = new DatagramSocket(2026);
        byte[] buffer = new byte[1024];
        SimpleDateFormat format = new SimpleDateFormat("dd/MM/yyyy HH:mm:ss");
        System.out.println("Lancement du serveur");
        while (true) {
            DatagramPacket paquet = new DatagramPacket(buffer, buffer.length);
            socket.receive(paquet);
            String question = new String(paquet.getData(), 0, paquet.getLength());
            String reponse = format.format(new Date());          // date et heure courantes
            System.out.println("Question = " + question + " | réponse = " + reponse);
            byte[] r = reponse.getBytes();
            socket.send(new DatagramPacket(r, r.length, paquet.getAddress(), paquet.getPort()));
        }
    }
}
```

```java
package ex3;

import java.io.IOException;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetSocketAddress;

public class Client {
    public static void main(String[] args) throws IOException {
        byte[] question = "Quelle heure est-il ?".getBytes();
        DatagramSocket socket = new DatagramSocket();
        socket.send(new DatagramPacket(question, question.length, new InetSocketAddress("localhost", 2026)));

        DatagramPacket recu = new DatagramPacket(new byte[1024], 1024);
        socket.receive(recu);
        System.out.println("Date et heure du serveur : " + new String(recu.getData(), 0, recu.getLength()));
        socket.close();
    }
}
```

Exécution réelle :

```text
Lancement du serveur
Question = Quelle heure est-il ? | réponse = 01/12/2026 21:59:18
```

```text
Date et heure du serveur : 01/12/2026 21:59:18
```

`HH` donne l'heure sur 24 h ; `hh` la donnerait sur 12 h. `MM` est le mois, `mm` les minutes.

## 5. Ce qui change par rapport à TCP

| Situation | TCP (TP 1 à 3) | UDP (TP 4) |
|---|---|---|
| Client lancé **sans serveur** | erreur immédiate : `Connection refused` | **aucune erreur** : le paquet est perdu et le client reste **bloqué dans `receive()`** (testé : toujours bloqué après 4 secondes) |
| Classes | `ServerSocket`, `Socket` | `DatagramSocket`, `DatagramPacket` |
| Côté serveur | une socket d'écoute + une socket par client | **une seule** socket pour tous |
| Adresse du client | connue par la connexion | lue **dans chaque paquet** |
| Fiabilité | ordre et livraison garantis | ni l'un ni l'autre |

> [!tip] Éviter le blocage (complément, hors énoncé)
> `socket.setSoTimeout(3000);` avant `receive()` : au bout de 3 secondes sans réponse, `receive()` lève `SocketTimeoutException`, et le client peut afficher « serveur injoignable » ou renvoyer sa question.

QCM sur ce TP : [[QCM - TP 1 à TP 6]].
