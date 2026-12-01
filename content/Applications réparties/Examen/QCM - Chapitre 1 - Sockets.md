---
date: 2026-12-01
ordre: 2
tags: [dar, qcm, examen, sockets, tcp, udp, serialisation, threads]
---
# QCM — Introduction et chapitre 1 : les sockets

Cours : [[Résumé - Séance 1 - Introduction]], [[Résumé - Séance 2 - Sockets (1)]], [[Résumé - Séance 3 - Sockets (2)]], [[Résumé - Séance 4 - Sockets (3)]] · méthode : [[Comment réviser DAR pour le QCM]] · suite : [[QCM - Chapitre 2 - Client-serveur et RMI]]

> [!info] Mode d'emploi
> Une seule bonne réponse, **sauf** quand la question dit « plusieurs réponses ». Répondez sur une feuille **avant** d'ouvrir la réponse. Notez les numéros ratés et relisez la section du résumé indiquée.

## A. Introduction (séance 1)

**1.** Un système réparti est :
- a) un ordinateur unique avec plusieurs processeurs
- b) un ensemble d'ordinateurs indépendants qui apparaît à l'utilisateur comme un système unique et cohérent
- c) un ensemble d'ordinateurs reliés qui partagent la même mémoire
- d) un réseau local sans serveur

> [!question]- Réponse
> **b.** Les machines sont **autonomes** (pas de mémoire commune, donc pas c) et l'utilisateur voit **un seul système**.

**2.** Le fait que l'utilisateur ait l'impression d'utiliser un seul système s'appelle :
- a) la tolérance aux pannes
- b) l'interopérabilité
- c) la transparence
- d) la scalabilité

> [!question]- Réponse
> **c.** La **transparence**.

**3.** Compléter : « Application répartie = … »
- a) un programme qui tourne sur un seul serveur puissant
- b) des traitements coopérants sur des données réparties
- c) un client et une base de données locale
- d) des threads qui partagent la même mémoire

> [!question]- Réponse
> **b.** C'est la formule du cours.

**4.** Plusieurs réponses. En programmation **répartie**, par rapport à la programmation classique :
- a) les mémoires sont individuelles
- b) il faut retrouver où se trouve le service
- c) un seul langage est possible
- d) des problèmes de transport apparaissent (réseau, pare-feu)

> [!question]- Réponse
> **a, b, d.** Les langages peuvent être **différents** : c est faux.

**5.** Un service est :
- a) un programme qui tourne en arrière-plan
- b) un comportement défini par un contrat, fourni par un composant et utilisé par un autre sur la seule base de ce contrat
- c) un port réseau ouvert
- d) une base de données partagée

> [!question]- Réponse
> **b.** L'interface du service a deux points de vue : **opérationnel** et **contractuel**.

## B. Client/serveur et sockets (séance 2)

**6.** Dans le modèle client/serveur de base, la communication est synchrone. Cela signifie que :
- a) le client et le serveur ont la même horloge
- b) le client reste bloqué en attendant la réponse
- c) le serveur répond avant de recevoir la requête
- d) plusieurs clients sont servis en même temps

> [!question]- Réponse
> **b.**

**7.** Un protocole est :
- a) un ensemble de règles qui régissent les échanges de données entre le client et le serveur
- b) une socket spéciale
- c) un numéro de port
- d) une classe Java

> [!question]- Réponse
> **a.**

**8.** Une socket est :
- a) un protocole de transport
- b) un mécanisme de communication qui permet d'utiliser l'interface de transport (TCP ou UDP)
- c) une adresse IP
- d) un câble réseau

> [!question]- Réponse
> **b.** « Socket » = douille, prise femelle. Elle est liée localement à un **port**.

**9.** L'image associée au mode connecté (TCP) est :
- a) le service postal
- b) le service téléphonique
- c) la radio
- d) le télégramme

> [!question]- Réponse
> **b.** UDP = service **postal**.

**10.** Plusieurs réponses. TCP garantit :
- a) l'ordre des données
- b) le contrôle de flux
- c) la fiabilité
- d) des transmissions plus rapides qu'UDP

> [!question]- Réponse
> **a, b, c.** TCP est **plus lent** qu'UDP.

**11.** Quel usage convient le mieux au mode UDP ?
- a) le transfert de fichiers
- b) l'email
- c) le streaming audio / vidéo et les jeux en ligne
- d) une transaction bancaire

> [!question]- Réponse
> **c.** a et b sont les exemples TCP du cours.

**12.** En mode non connecté, le serveur :
- a) préserve son état entre deux requêtes
- b) ne préserve pas son état ; l'adresse du client est indiquée à chaque requête
- c) garde une liaison permanente avec chaque client
- d) refuse les requêtes de plusieurs clients

> [!question]- Réponse
> **b.**

**13.** La référence d'un serveur, que le client doit connaître, est :
- a) son nom de classe Java
- b) le couple [adresse IP, numéro de port]
- c) son adresse MAC
- d) son système d'exploitation

> [!question]- Réponse
> **b.** Le client la trouve dans un **annuaire** ou la connaît **par convention**.

**14.** Qui a l'initiative de la communication ?
- a) le serveur
- b) le client
- c) le système d'exploitation
- d) le routeur

> [!question]- Réponse
> **b.** Le serveur doit être **à l'écoute**.

**15.** Côté serveur TCP, la classe qui crée la socket d'écoute est :
- a) `Socket`
- b) `ServerSocket`
- c) `DatagramSocket`
- d) `InetAddress`

> [!question]- Réponse
> **b.**

**16.** La méthode `accept()` :
- a) envoie une demande de connexion au serveur
- b) attend la connexion d'un client et renvoie une socket de service
- c) ferme la connexion
- d) lit un octet

> [!question]- Réponse
> **b.** Elle est **bloquante**.

**17.** `new Socket("localhost", 2026)` :
- a) crée une socket d'écoute sur le port 2026
- b) crée une socket et la connecte au port 2026 de la machine locale
- c) envoie un datagramme
- d) réserve le port 2026 pour un serveur

> [!question]- Réponse
> **b.** Le système attribue au client un **port local** automatiquement.

**18.** Comment obtient-on un objet `InetAddress` ?
- a) `new InetAddress("localhost")`
- b) avec une méthode statique comme `InetAddress.getByName("localhost")`
- c) avec `socket.accept()`
- d) avec `new InetSocketAddress()` uniquement

> [!question]- Réponse
> **b.** `InetAddress` n'a **pas de constructeur** public. `getByName` lève `UnknownHostException` si le nom est introuvable.

**19.** Pour **envoyer** des données sur une socket TCP, on utilise :
- a) `getInputStream()`
- b) `getOutputStream()`
- c) `accept()`
- d) `getLocalPort()`

> [!question]- Réponse
> **b.** `getInputStream()` sert à **recevoir**.

**20.** Le serveur reçoit 200 avec `read()`, calcule 200 × 2 = 400 et le renvoie avec `write(400)`. Le client lit avec `read()` et affiche :
- a) 400
- b) 200
- c) 144
- d) une exception

> [!question]- Réponse
> **c.** `read()` / `write(int)` ne transportent **qu'un octet** : 400 modulo 256 = **144**.

## C. Flux, sérialisation et threads (séance 3)

**21.** Pour envoyer une ligne de texte, on enveloppe le flux de sortie dans :
- a) un `BufferedReader`
- b) un `PrintWriter`
- c) un `ObjectInputStream`
- d) un `DatagramPacket`

> [!question]- Réponse
> **b.** `new PrintWriter(os, true)` puis `println(...)`.

**22.** Pour lire une ligne de texte sur une socket, on écrit :
- a) `new BufferedReader(new InputStreamReader(s.getInputStream())).readLine()`
- b) `new PrintWriter(s.getInputStream()).readLine()`
- c) `s.getOutputStream().read()`
- d) `new ObjectOutputStream(s.getInputStream()).readLine()`

> [!question]- Réponse
> **a.** `InputStreamReader` transforme les octets en caractères, `BufferedReader` lit ligne par ligne.

**23.** Que signifie le `true` de `new PrintWriter(os, true)` ?
- a) le flux est en lecture seule
- b) les données sont envoyées à chaque `println` (autoflush)
- c) le texte est chiffré
- d) le flux est fermé après l'envoi

> [!question]- Réponse
> **b.** Sans lui, il faut appeler `flush()`, sinon les données restent dans le tampon.

**24.** Le client envoie avec `pw.print("bonjour")` (sans `ln`) et le serveur lit avec `readLine()`. Que se passe-t-il ?
- a) le serveur lit « bonjour »
- b) le serveur reste bloqué, car `readLine()` attend une fin de ligne
- c) une `IOException` est levée immédiatement
- d) le serveur lit une chaîne vide

> [!question]- Réponse
> **b.**

**25.** La sérialisation consiste à :
- a) compresser un fichier
- b) transformer un objet en flux d'octets
- c) chiffrer les données
- d) numéroter les clients

> [!question]- Réponse
> **b.** La désérialisation est l'inverse.

**26.** Pour qu'un objet puisse être envoyé avec `writeObject`, sa classe doit implémenter :
- a) `Remote`
- b) `Runnable`
- c) `Serializable`
- d) `Cloneable`

> [!question]- Réponse
> **c.** `java.io.Serializable`. Sinon : `NotSerializableException`.

**27.** `ois.readObject()` renvoie :
- a) directement un objet du bon type
- b) un `Object`, qu'il faut caster
- c) une `String`
- d) un tableau d'octets

> [!question]- Réponse
> **b.** Par exemple `Etudiant e = (Etudiant) ois.readObject();`.

**28.** Le serveur reçoit un objet dont il ne possède pas la classe. Quelle exception ?
- a) `NotSerializableException`
- b) `ClassNotFoundException`
- c) `UnknownHostException`
- d) `NullPointerException`

> [!question]- Réponse
> **b.** La classe doit exister des deux côtés, avec le même nom et le même package.

**29.** Plusieurs réponses. Les deux façons de créer un thread en Java :
- a) hériter de `java.lang.Thread`
- b) implémenter `java.lang.Runnable`
- c) implémenter `Serializable`
- d) hériter de `ServerSocket`

> [!question]- Réponse
> **a, b.**

**30.** On appelle `conv.run()` au lieu de `conv.start()` sur un objet `Conversation extends Thread`. Résultat :
- a) même effet, un nouveau thread est créé
- b) le code de `run()` s'exécute dans le thread courant, sans parallélisme
- c) erreur de compilation
- d) le thread démarre deux fois

> [!question]- Réponse
> **b.** Seul `start()` crée un nouveau thread.

**31.** Selon le cours, les threads d'un processus :
- a) s'exécutent toujours en vrai parallélisme sur un même CPU
- b) sont placés dans une file d'attente et ordonnancés par l'OS, car ils ont besoin du même CPU
- c) ne peuvent pas partager de données
- d) sont lancés par le réseau

> [!question]- Réponse
> **b.**

**32.** Un serveur multithread doit (plusieurs réponses) :
- a) pouvoir attendre une connexion à tout moment
- b) créer un thread par connexion, puis attendre la connexion suivante
- c) laisser chaque thread gérer les échanges avec son client
- d) fermer la `ServerSocket` après le premier client

> [!question]- Réponse
> **a, b, c.**

## D. Multithread et UDP (séance 4)

**33.** Pourquoi passe-t-on `numCli` au constructeur de `Conversation` ?
- a) pour que chaque thread garde son propre numéro, même si le compteur du serveur augmente
- b) parce que `run()` ne peut pas lire les variables
- c) pour fermer la socket
- d) pour choisir le port

> [!question]- Réponse
> **a.**

**34.** Les classes Java du mode UDP sont :
- a) `ServerSocket` et `Socket`
- b) `DatagramSocket` et `DatagramPacket`
- c) `ObjectInputStream` et `ObjectOutputStream`
- d) `InetAddress` et `PrintWriter`

> [!question]- Réponse
> **b.**

**35.** Le constructeur `DatagramPacket(byte[] buf, int length)` sert à :
- a) envoyer un paquet
- b) recevoir un paquet
- c) créer une socket
- d) se connecter

> [!question]- Réponse
> **b.** Pour **envoyer**, il faut aussi l'adresse et le port du destinataire : `DatagramPacket(buf, length, address, port)`.

**36.** Comment un serveur UDP sait-il à qui répondre ?
- a) grâce à `accept()`
- b) grâce à l'adresse et au port de l'expéditeur contenus dans le paquet reçu (`getAddress()`, `getPort()`)
- c) il répond en broadcast
- d) le client se connecte avant d'envoyer

> [!question]- Réponse
> **b.**

**37.** Sur un paquet **reçu**, `getAddress()` renvoie :
- a) l'adresse du destinataire
- b) l'adresse de l'expéditeur
- c) l'adresse du routeur
- d) `null`

> [!question]- Réponse
> **b.** Sur un paquet **à envoyer**, c'est l'adresse du destinataire.

**38.** `new DatagramSocket()` sans paramètre, côté client :
- a) lève une exception
- b) crée une socket liée à un port libre quelconque
- c) crée une socket sur le port 80
- d) se connecte au serveur

> [!question]- Réponse
> **b.** Le serveur, lui, utilise `new DatagramSocket(port)`.

**39.** En UDP, si le tableau de réception est plus petit que les données envoyées :
- a) Java agrandit le tableau
- b) une partie des données est perdue
- c) le paquet est renvoyé
- d) la connexion est coupée

> [!question]- Réponse
> **b.** Il faut faire attention à la **taille réservée**.

**40.** Un thermomètre envoie la température toutes les 5 secondes à un afficheur ; perdre une mesure n'est pas grave. On choisit :
- a) TCP, car il est fiable
- b) UDP, car la fiabilité n'est pas essentielle et aucune connexion n'est utile
- c) RMI
- d) CORBA

> [!question]- Réponse
> **b.** C'est l'exemple du cours.

**41.** Combien de sockets utilise un serveur UDP pour servir trois clients ?
- a) une
- b) trois
- c) quatre (une d'écoute + trois de service)
- d) aucune

> [!question]- Réponse
> **a.** Pas d'`accept()`, pas de socket de service : **une seule** socket pour tous. En TCP multithread, ce serait 1 + 3.

**42.** Pour lire le texte d'un paquet reçu `p`, la bonne écriture est :
- a) `new String(p.getData())`
- b) `new String(p.getData(), 0, p.getLength())`
- c) `p.toString()`
- d) `new String(p.getAddress())`

> [!question]- Réponse
> **b.** `getLength()` donne la longueur **reçue** ; le tableau, lui, est plus grand.
