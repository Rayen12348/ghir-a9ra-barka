import { srv, cli } from '../format.mjs';

const lireLigne = (port, corps) => `public class BancServeur { public static void main(String[] a) throws Exception { ServerSocket ss = new ServerSocket(${port}); ss.setSoTimeout(6000); ${corps} } }`;

export default [
{
  id: 'tcp-connexion', chap: 'sockets', titre: 'Première connexion', source: 'TP 1, exercice 1', section: '1.4',
  resume: 'Ouvrir une socket d’écoute, accepter un client, fermer.',
  enonce: `Écris un serveur TCP qui attend **un** client sur le port **1234**, et le client qui s'y connecte.

- \`Serveur\` affiche \`Serveur en attente\`, puis \`un client est connecté\` quand le client arrive.
- \`Client\` affiche \`Je suis un client connecté\`.
- Chacun ferme ses sockets à la fin.`,
  fichiers: [
    { nom: 'Serveur.java', src: `
public class Serveur {
    public static void main(String[] args) throws Exception {
        //§ 1 : ouvrir la socket d'écoute sur le port 1234
        ServerSocket ss = new ⟦ServerSocket⟧(⟦1234⟧);
        //§
        System.out.println("Serveur en attente");
        //§ 2 : attendre un client et récupérer la socket de service
        ⟦Socket⟧ s = ss.⟦accept⟧();
        //§
        System.out.println("un client est connecté");
        //§ 3 : fermer la socket de service, puis la socket d'écoute
        s.⟦close⟧();
        ss.close();
        //§
    }
}` },
    { nom: 'Client.java', src: `
public class Client {
    public static void main(String[] args) throws Exception {
        //§ 1 : se connecter au serveur (machine locale, port 1234)
        Socket s = new ⟦Socket⟧(⟦"localhost"¦"127.0.0.1"⟧, ⟦1234⟧);
        //§
        System.out.println("Je suis un client connecté");
        //§ 2 : fermer la socket
        s.close();
        //§
    }
}` }],
  caches: { 'BancClient.java': 'public class BancClient { public static void main(String[] a) throws Exception { new Socket("localhost", 1234).close(); System.out.println("ok"); } }', 'BancServeur.java': lireLigne(1234, 'ss.accept(); System.out.println("quelqu\'un est venu");') },
  tests: [
    { nom: 'Ton serveur accepte un client de référence', vise: ['Serveur.java'], etapes: [srv('Serveur', { tcp: 1234 }), cli('BancClient'), { pause: 150 }], attendu: { serveur: ['Serveur en attente', 'un client est connecté'], client: ['ok'] } },
    { nom: 'Ton client se connecte à un serveur de référence', vise: ['Client.java'], etapes: [srv('BancServeur', { tcp: 1234 }), cli('Client'), { pause: 100 }], attendu: { client: ['Je suis un client connecté'], serveur: ['quelqu\'un est venu'] } },
    { nom: 'Les deux ensemble', etapes: [srv('Serveur', { tcp: 1234 }), cli('Client'), { pause: 150 }], attendu: { serveur: ['un client est connecté'], client: ['Je suis un client connecté'] } }],
  indices: ['Il y a deux classes différentes : une qui écoute, une qui dialogue. Seule la seconde existe côté client.', '`accept()` bloque jusqu’à l’arrivée d’un client, puis renvoie une `Socket`.'],
},
{
  id: 'tcp-fois5', chap: 'sockets', titre: 'Un nombre multiplié par 5', source: 'TP 1, exercice 2', section: '1.6',
  resume: 'Échanger un octet avec write() et read().',
  enonce: `Le client lit un entier \`x\` au clavier, l'envoie au serveur avec les flux d'octets, et affiche ce qu'il reçoit. Le serveur renvoie \`x * 5\`.

- Port : **1234**. Classes : \`Serveur\` et \`Client\`.
- Le client affiche exactement : \`le résultat reçu est 35\` (pour x = 7).

N'utilise que \`InputStream\` et \`OutputStream\`. Le dernier test envoie 60 : essaie de prévoir ce qui s'affichera.`,
  fichiers: [
    { nom: 'Serveur.java', src: `
public class Serveur {
    public static void main(String[] args) throws Exception {
        ServerSocket ss = new ServerSocket(1234);
        //§ 1 : attendre un client
        Socket s = ss.⟦accept()⟧;
        //§ 2 : préparer la réception, puis lire l'entier envoyé
        ⟦InputStream⟧ is = s.⟦getInputStream⟧();
        int x = is.⟦read⟧();
        //§ 3 : préparer l'envoi, puis envoyer x * 5
        ⟦OutputStream⟧ os = s.⟦getOutputStream⟧();
        os.⟦write⟧(x * 5);
        //§
        s.close();
        ss.close();
    }
}` },
    { nom: 'Client.java', src: `
public class Client {
    public static void main(String[] args) throws Exception {
        Scanner clavier = new Scanner(System.in);
        int x = clavier.nextInt();
        //§ 1 : se connecter au serveur
        Socket s = new Socket("localhost", ⟦1234⟧);
        //§ 2 : envoyer x
        OutputStream os = s.⟦getOutputStream⟧();
        os.⟦write⟧(x);
        //§ 3 : lire la réponse
        InputStream is = s.⟦getInputStream⟧();
        int res = is.⟦read⟧();
        //§
        System.out.println("le résultat reçu est " + res);
        s.close();
    }
}` }],
  caches: { 'BancClient.java': 'public class BancClient { public static void main(String[] a) throws Exception { Socket s = new Socket("localhost", 1234); s.setSoTimeout(4000); s.getOutputStream().write(7); System.out.println("reçu " + s.getInputStream().read()); } }', 'BancServeur.java': lireLigne(1234, 'Socket s = ss.accept(); s.setSoTimeout(4000); int x = s.getInputStream().read(); System.out.println("lu " + x); s.getOutputStream().write(x + 1); s.close();') },
  tests: [
    { nom: 'Ton serveur renvoie 7 × 5', vise: ['Serveur.java'], etapes: [srv('Serveur', { tcp: 1234 }), cli('BancClient')], attendu: { client: ['reçu 35'] } },
    { nom: 'Ton client envoie 12 et affiche la réponse du serveur', vise: ['Client.java'], etapes: [srv('BancServeur', { tcp: 1234 }), cli('Client', { stdin: '12\n' })], attendu: { serveur: ['lu 12'], client: ['le résultat reçu est 13'] } },
    { nom: 'Ensemble, avec 60 : le piège de l’octet', etapes: [srv('Serveur', { tcp: 1234 }), cli('Client', { stdin: '60\n' })], attendu: { client: ['le résultat reçu est 44'] }, note: '60 × 5 = 300, mais un octet s’arrête à 255 : 300 − 256 = 44.' }],
  indices: ['Ce que l’un écrit dans son flux de sortie, l’autre le lit dans son flux d’entrée.', '`write(int)` et `read()` ne transportent qu’un octet.'],
},
{
  id: 'tcp-texte', chap: 'sockets', titre: 'Le même calcul, en texte', source: 'TP 2, partie A', section: '1.7',
  resume: 'Emballer les flux : PrintWriter et BufferedReader.',
  enonce: `Même exercice, mais le nombre voyage en **texte**, ligne par ligne : on n'est plus limité à 255.

- Port : **8092**. Classes : \`Serveur\` et \`Client\`.
- Le client lit un entier au clavier, l'envoie avec \`println\`, et affiche \`resultat = 5000\` (pour 1000).
- Le serveur lit une ligne, la convertit en entier, renvoie le nombre multiplié par 5.`,
  fichiers: [
    { nom: 'Serveur.java', src: `
public class Serveur {
    public static void main(String[] args) throws Exception {
        ServerSocket ss = new ServerSocket(8092);
        Socket s = ss.accept();
        //§ 1 : préparer la lecture de texte sur la socket
        BufferedReader br = new ⟦BufferedReader⟧(new ⟦InputStreamReader⟧(s.⟦getInputStream()⟧));
        //§ 2 : lire une ligne et la convertir en entier
        int nb = Integer.⟦parseInt⟧(br.⟦readLine()⟧);
        //§ 3 : préparer l'envoi de texte (envoi immédiat), puis envoyer nb * 5
        PrintWriter pw = new PrintWriter(s.⟦getOutputStream()⟧, ⟦true⟧);
        pw.⟦println⟧(nb * 5);
        //§
        s.close();
        ss.close();
    }
}` },
    { nom: 'Client.java', src: `
public class Client {
    public static void main(String[] args) throws Exception {
        int nb = new Scanner(System.in).nextInt();
        Socket s = new Socket("localhost", 8092);
        //§ 1 : préparer l'envoi de texte, puis envoyer nb
        PrintWriter pw = new ⟦PrintWriter⟧(s.getOutputStream(), ⟦true⟧);
        pw.⟦println⟧(nb);
        //§ 2 : préparer la lecture de texte, puis lire la réponse
        BufferedReader br = new BufferedReader(new InputStreamReader(s.⟦getInputStream⟧()));
        String reponse = br.⟦readLine⟧();
        //§
        System.out.println("resultat = " + reponse);
        s.close();
    }
}` }],
  caches: { 'BancClient.java': 'public class BancClient { public static void main(String[] a) throws Exception { Socket s = new Socket("localhost", 8092); PrintWriter p = new PrintWriter(s.getOutputStream(), true); p.println(1000); System.out.println("reçu " + new BufferedReader(new InputStreamReader(s.getInputStream())).readLine()); } }', 'BancServeur.java': lireLigne(8092, 'Socket s = ss.accept(); String l = new BufferedReader(new InputStreamReader(s.getInputStream())).readLine(); System.out.println("lu " + l); new PrintWriter(s.getOutputStream(), true).println("777"); s.close();') },
  tests: [
    { nom: 'Ton serveur répond 5000 pour 1000', vise: ['Serveur.java'], etapes: [srv('Serveur', { tcp: 8092 }), cli('BancClient', { delai: 3000 })], attendu: { client: ['reçu 5000'] } },
    { nom: 'Ton client envoie une vraie ligne et affiche la réponse', vise: ['Client.java'], etapes: [srv('BancServeur', { tcp: 8092 }), cli('Client', { stdin: '321\n', delai: 3000 })], attendu: { serveur: ['lu 321'], client: ['resultat = 777'] } },
    { nom: 'Les deux ensemble', etapes: [srv('Serveur', { tcp: 8092 }), cli('Client', { stdin: '1000\n', delai: 3000 })], attendu: { client: ['resultat = 5000'] } }],
  indices: ['La lecture s’emballe en deux couches : octets, puis caractères, puis lignes.', '`readLine()` attend un retour à la ligne : l’envoi doit donc se faire avec `println`, et partir tout de suite.'],
},
{
  id: 'tcp-calculatrice', chap: 'sockets', titre: 'La calculatrice « 34 * 55 »', source: 'TP 2, partie B', section: '1.7',
  resume: 'Lire une ligne, la découper, calculer, répondre.',
  enonce: `Le client envoie une opération sous forme d'une ligne : deux entiers et un opérateur séparés par des espaces, par exemple \`34 * 55\`. Le serveur calcule et renvoie le résultat.

- Port : **8093**. Une seule classe à écrire : \`Serveur\`, pour **un** client.
- Opérateurs : \`+\`, \`-\`, \`*\`, \`/\` (division entière).`,
  fichiers: [
    { nom: 'Serveur.java', src: `
public class Serveur {
    public static void main(String[] args) throws Exception {
        //§ 1 : écouter sur le port 8093 et accepter un client
        ServerSocket ss = new ServerSocket(⟦8093⟧);
        Socket s = ⟦ss.accept()⟧;
        //§ 2 : préparer la lecture et l'envoi de texte
        BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));
        PrintWriter pw = new PrintWriter(⟦s.getOutputStream()⟧, true);
        //§ 3 : lire l'opération et la découper selon les espaces
        String[] morceaux = br.readLine().⟦split⟧(⟦" "⟧);
        int a = Integer.parseInt(morceaux[⟦0⟧]);
        String op = morceaux[1];
        int b = Integer.parseInt(morceaux[⟦2⟧]);
        //§ 4 : calculer selon l'opérateur
        int res;
        switch (⟦op⟧) {
            case "+": res = a + b; break;
            case "-": res = a - b; break;
            case "*": res = a * b; break;
            default:  res = a / b;
        }
        //§ 5 : renvoyer le résultat
        pw.⟦println⟧(res);
        //§
        s.close();
        ss.close();
    }
}` }],
  caches: { 'BancClient.java': 'public class BancClient { public static void main(String[] a) throws Exception { Socket s = new Socket("localhost", 8093); PrintWriter p = new PrintWriter(s.getOutputStream(), true); p.println(a[0]); System.out.println(a[0] + " = " + new BufferedReader(new InputStreamReader(s.getInputStream())).readLine()); } }' },
  tests: [['34 * 55', '1870'], ['100 / 7', '14'], ['8 - 20', '-12'], ['40 + 2', '42']].map(([o, r]) => ({ nom: `${o} donne ${r}`, vise: ['Serveur.java'], etapes: [srv('Serveur', { tcp: 8093 }), cli('BancClient', { args: [o], delai: 3000 })], attendu: { client: [`${o} = ${r}`] } })),
  indices: ['`"34 * 55".split(" ")` donne un tableau de trois morceaux.', 'Compare deux textes avec `equals`, ou utilise un `switch`. Jamais `==`.'],
},
{
  id: 'tcp-objet', chap: 'sockets', titre: 'Envoyer un objet Operation', source: 'TP 2, partie C', section: '1.8',
  resume: 'Sérialiser un objet et le désérialiser de l’autre côté.',
  enonce: `Le client n'envoie plus du texte mais un **objet** \`Operation\` (deux opérandes et un opérateur). Le serveur lit l'objet, appelle sa méthode \`res()\` et renvoie le résultat en **texte**.

- Port : **8091**. Classes : \`Operation\` (constructeur \`Operation(int a, String op, int b)\`), \`Serveur\`, \`Client\`.
- Le client envoie \`6 * 7\` et affiche \`resultat = 42\`.`,
  fichiers: [
    { nom: 'Operation.java', src: `
//§ La classe doit pouvoir voyager sur le réseau : écris sa déclaration, ses attributs et son constructeur
public class Operation implements ⟦Serializable⟧ {
    int a, b;
    String op;
    public Operation(int a, String op, int b) {
        this.a = a;
        this.op = op;
        this.b = b;
    }
    //§
    public int res() {
        switch (op) {
            case "+": return a + b;
            case "-": return a - b;
            case "*": return a * b;
            default:  return a / b;
        }
    }
}` },
    { nom: 'Serveur.java', src: `
public class Serveur {
    public static void main(String[] args) throws Exception {
        ServerSocket ss = new ServerSocket(8091);
        Socket s = ss.accept();
        //§ 1 : préparer la lecture d'objets
        ⟦ObjectInputStream⟧ ois = new ObjectInputStream(s.⟦getInputStream()⟧);
        //§ 2 : lire l'objet et le convertir vers son type
        Operation o = (⟦Operation⟧) ois.⟦readObject()⟧;
        //§ 3 : renvoyer le résultat en texte
        PrintWriter pw = new PrintWriter(s.getOutputStream(), true);
        pw.println(o.⟦res()⟧);
        //§
        s.close();
        ss.close();
    }
}` },
    { nom: 'Client.java', src: `
public class Client {
    public static void main(String[] args) throws Exception {
        Socket s = new Socket("localhost", 8091);
        //§ 1 : créer l'opération 6 * 7 et l'envoyer
        ObjectOutputStream oos = new ⟦ObjectOutputStream⟧(s.⟦getOutputStream()⟧);
        oos.⟦writeObject⟧(new Operation(6, "*", 7));
        //§ 2 : lire la ligne de réponse
        BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));
        String res = br.⟦readLine()⟧;
        //§
        System.out.println("resultat = " + res);
        s.close();
    }
}` }],
  caches: { 'BancClient.java': 'public class BancClient { public static void main(String[] a) throws Exception { Socket s = new Socket("localhost", 8091); new ObjectOutputStream(s.getOutputStream()).writeObject(new Operation(100, "/", 7)); System.out.println("reçu " + new BufferedReader(new InputStreamReader(s.getInputStream())).readLine()); } }', 'BancServeur.java': lireLigne(8091, 'Socket s = ss.accept(); Operation o = (Operation) new ObjectInputStream(s.getInputStream()).readObject(); System.out.println("objet reçu, résultat " + o.res()); new PrintWriter(s.getOutputStream(), true).println("99"); s.close();') },
  tests: [
    { nom: 'Ton serveur lit un objet et répond', vise: ['Serveur.java', 'Operation.java'], etapes: [srv('Serveur', { tcp: 8091 }), cli('BancClient', { delai: 3000 })], attendu: { client: ['reçu 14'] } },
    { nom: 'Ton client envoie bien un objet', vise: ['Client.java', 'Operation.java'], etapes: [srv('BancServeur', { tcp: 8091 }), cli('Client', { delai: 3000 })], attendu: { serveur: ['objet reçu, résultat 42'], client: ['resultat = 99'] } },
    { nom: 'Les deux ensemble', etapes: [srv('Serveur', { tcp: 8091 }), cli('Client', { delai: 3000 })], attendu: { client: ['resultat = 42'] } }],
  indices: ['Trois conditions : `implements Serializable`, la classe présente des deux côtés, un cast à la lecture.', 'La réponse est du texte : c’est un autre type de flux que pour l’aller.'],
},
{
  id: 'tcp-threads', chap: 'sockets', titre: 'Le serveur multithread', source: 'TP 3, exercice 1', section: '1.9',
  resume: 'Un thread par client : accepter, confier, retourner accepter.',
  enonce: `Écris un serveur qui sert **plusieurs clients en même temps** sur le port **2026**.

- \`Serveur\` numérote les clients dans l'ordre de connexion (1, 2, 3…) et confie chacun à un thread \`Conversation\`.
- \`Conversation(Socket s, int numCli)\` lit une ligne (le nom), répond \`Bonjour Ali, client numéro 1\`, puis ferme la socket.

Un des tests connecte un client **qui ne dit rien**, puis un second : le second doit être servi quand même.`,
  fichiers: [
    { nom: 'Serveur.java', src: `
public class Serveur {
    public static void main(String[] args) throws Exception {
        ServerSocket ss = new ServerSocket(2026);
        int numCli = 0;
        while (⟦true⟧) {
            //§ 1 : attendre un client
            Socket s = ss.⟦accept()⟧;
            numCli++;
            //§ 2 : confier ce client à un nouveau thread, et l'accueil reprend aussitôt
            new Conversation(⟦s⟧, ⟦numCli⟧).⟦start()⟧;
            //§
        }
    }
}` },
    { nom: 'Conversation.java', src: `
public class Conversation extends ⟦Thread⟧ {
    private Socket s;
    private int numCli;
    public Conversation(Socket s, int numCli) {
        this.s = s;
        this.numCli = numCli;
    }
    public void ⟦run⟧() {
        try {
            //§ 1 : lire le nom envoyé par le client
            BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));
            String nom = br.⟦readLine()⟧;
            //§ 2 : répondre "Bonjour <nom>, client numéro <n>"
            PrintWriter pw = new PrintWriter(s.getOutputStream(), ⟦true⟧);
            pw.println("Bonjour " + nom + ", client numéro " + numCli);
            //§ 3 : fermer la socket de ce client
            s.close();
            //§
        } ⟦catch⟧ (Exception e) {
            e.printStackTrace();
        }
    }
}` }],
  caches: { 'BancClient.java': `public class BancClient { static String parle(String nom) throws Exception { Socket s = new Socket("localhost", 2026); s.setSoTimeout(2500); new PrintWriter(s.getOutputStream(), true).println(nom); return new BufferedReader(new InputStreamReader(s.getInputStream())).readLine(); }
 public static void main(String[] a) throws Exception { if (a[0].equals("muet")) { Socket muet = new Socket("localhost", 2026); Thread.sleep(200); try { System.out.println(parle("Sonia")); } catch (SocketTimeoutException e) { System.out.println("Sonia n'a jamais été servie : le serveur est resté bloqué sur le client muet"); } muet.close(); System.exit(0); } else for (String n : a) System.out.println(parle(n)); } }` },
  tests: [
    { nom: 'Trois clients, l’un après l’autre', etapes: [srv('Serveur', { tcp: 2026 }), cli('BancClient', { args: ['Ali', 'Sonia', 'Karim'], delai: 6000 })], attendu: { client: ['Bonjour Ali, client numéro 1', 'Bonjour Sonia, client numéro 2', 'Bonjour Karim, client numéro 3'] } },
    { nom: 'Un client muet ne bloque pas les autres', etapes: [srv('Serveur', { tcp: 2026 }), cli('BancClient', { args: ['muet'], delai: 6000 })], attendu: { client: ['Bonjour Sonia, client numéro 2'] } }],
  indices: ['Seul `accept()` doit rester dans la boucle principale : tout échange avec un client se fait dans son thread.', '`start()` crée le thread, `run()` contient son travail. `run()` ne peut pas déclarer `throws`.'],
},
{
  id: 'thread-runnable', chap: 'sockets', titre: 'La même chose avec Runnable', source: 'Séance 3', section: '1.9',
  resume: 'La seconde façon de créer un thread.',
  enonce: `Même principe que le serveur multithread, mais \`Tache\` **implémente \`Runnable\`** au lieu d'hériter de \`Thread\`.

- \`Serveur\` écoute sur le port **2030**, en boucle.
- \`Tache(Socket s)\` lit une ligne et la renvoie en majuscules, puis ferme la socket.`,
  fichiers: [
    { nom: 'Serveur.java', src: `
public class Serveur {
    public static void main(String[] args) throws Exception {
        ServerSocket ss = new ServerSocket(2030);
        while (true) {
            Socket s = ss.accept();
            //§ lancer une Tache pour ce client, dans un nouveau thread
            new ⟦Thread⟧(new ⟦Tache⟧(s)).⟦start⟧();
            //§
        }
    }
}` },
    { nom: 'Tache.java', src: `
public class Tache ⟦implements⟧ ⟦Runnable⟧ {
    private Socket s;
    public Tache(Socket s) { this.s = s; }
    public void ⟦run⟧() {
        try {
            //§ lire une ligne, la renvoyer en majuscules, fermer
            BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));
            PrintWriter pw = new PrintWriter(s.getOutputStream(), true);
            pw.println(br.readLine().⟦toUpperCase⟧());
            s.close();
            //§
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}` }],
  caches: { 'BancClient.java': `public class BancClient { public static void main(String[] a) throws Exception { Socket muet = new Socket("localhost", 2030); Thread.sleep(150); Socket s = new Socket("localhost", 2030); s.setSoTimeout(2500); new PrintWriter(s.getOutputStream(), true).println("glsi"); try { System.out.println("reçu " + new BufferedReader(new InputStreamReader(s.getInputStream())).readLine()); } catch (SocketTimeoutException e) { System.out.println("pas servi : le serveur est resté sur le premier client"); } System.out.println(Runnable.class.isAssignableFrom(Tache.class) && !Thread.class.isAssignableFrom(Tache.class) ? "Tache est un Runnable" : "Tache n'est pas un simple Runnable"); System.exit(0); } }` },
  tests: [{ nom: 'Deux clients en même temps', etapes: [srv('Serveur', { tcp: 2030 }), cli('BancClient', { delai: 6000 })], attendu: { client: ['reçu GLSI', 'Tache est un Runnable'] } }],
  indices: ['`Runnable` n’a pas de méthode `start()` : on passe la tâche au constructeur de `Thread`.'],
},
{
  id: 'tcp-mention', chap: 'sockets', titre: 'La mention d’un étudiant', source: 'Sujet d’entraînement 3 (11 points)', section: '1.9', examen: true,
  resume: 'Objet à l’aller, texte au retour, un thread par client.',
  enonce: `Un client envoie au serveur un **objet** \`Etudiant\` (un nom et une moyenne). Le serveur répond par une **ligne de texte** qui donne la mention, puis la conversation se termine. Le serveur écoute sur le port **2027** et sert **plusieurs clients en même temps**.

- \`Etudiant(String nom, double moyenne)\`, attributs \`nom\` et \`moyenne\`.
- \`MentionServer\`, \`Conversation extends Thread\`, \`MentionClient\` (qui envoie Amira, 14.5).
- Réponse : \`Amira : Bien\`. Barème : 16 Très bien, 14 Bien, 12 Assez bien, 10 Passable, en dessous Ajourné.`,
  fichiers: [
    { nom: 'Etudiant.java', src: `
//§ La classe envoyée sur le réseau : déclaration, attributs, constructeur
public class Etudiant ⟦implements Serializable⟧ {
    String nom;
    double moyenne;
    public Etudiant(String nom, double moyenne) {
        this.nom = nom;
        this.moyenne = moyenne;
    }
}` },
    { nom: 'MentionServer.java', src: `
public class MentionServer {
    public static void main(String[] args) throws Exception {
        //§ 1 : ouvrir la socket d'écoute sur le port 2027
        ServerSocket ss = ⟦new ServerSocket(2027)⟧;
        //§
        while (true) {
            //§ 2 : attendre un client
            Socket s = ⟦ss.accept()⟧;
            //§ 3 : confier ce client à un nouveau thread
            new Conversation(s).⟦start()⟧;
            //§
        }
    }
}` },
    { nom: 'Conversation.java', src: `
public class Conversation extends Thread {
    private Socket s;
    public Conversation(Socket s) { this.s = s; }
    public void run() {
        try {
            //§ 1 : préparer la lecture d'objets
            ObjectInputStream ois = new ⟦ObjectInputStream⟧(s.⟦getInputStream()⟧);
            //§ 2 : lire l'étudiant (désérialisation et cast)
            Etudiant e = ⟦(Etudiant)⟧ ois.⟦readObject()⟧;
            //§ 3 : préparer l'envoi de texte, avec envoi immédiat
            PrintWriter pw = new PrintWriter(⟦s.getOutputStream()⟧, true);
            //§ 4 : envoyer "nom : mention"
            pw.⟦println⟧(e.nom + " : " + mention(e.moyenne));
            //§
            s.close();
        } catch (Exception e) { e.printStackTrace(); }
    }
    static String mention(double m) {
        return m >= 16 ? "Très bien" : m >= 14 ? "Bien" : m >= 12 ? "Assez bien" : m >= 10 ? "Passable" : "Ajourné";
    }
}` },
    { nom: 'MentionClient.java', src: `
public class MentionClient {
    public static void main(String[] args) throws Exception {
        //§ 1 : se connecter au serveur
        Socket s = new Socket("localhost", ⟦2027⟧);
        //§ 2 : sérialiser et envoyer l'étudiante Amira, moyenne 14.5
        new ⟦ObjectOutputStream⟧(s.getOutputStream()).⟦writeObject⟧(new Etudiant("Amira", 14.5));
        //§ 3 : préparer la lecture de texte
        BufferedReader br = new BufferedReader(new ⟦InputStreamReader⟧(s.getInputStream()));
        //§ 4 : attendre la réponse et l'afficher
        System.out.println(br.⟦readLine()⟧);
        //§
        s.close();
    }
}` }],
  caches: { 'BancClient.java': `public class BancClient { public static void main(String[] a) throws Exception { Socket muet = new Socket("localhost", 2027); Thread.sleep(150); Object[][] t = {{"Sami", 17.0}, {"Rim", 12.5}, {"Ali", 8.0}}; for (Object[] x : t) { Socket s = new Socket("localhost", 2027); s.setSoTimeout(2500); new ObjectOutputStream(s.getOutputStream()).writeObject(new Etudiant((String) x[0], (Double) x[1])); System.out.println(new BufferedReader(new InputStreamReader(s.getInputStream())).readLine()); } System.exit(0); } }` },
  tests: [
    { nom: 'Client et serveur ensemble', etapes: [srv('MentionServer', { tcp: 2027 }), cli('MentionClient', { delai: 4000 })], attendu: { client: ['Amira : Bien'] } },
    { nom: 'Trois étudiants, pendant qu’un client muet occupe un thread', vise: ['MentionServer.java', 'Conversation.java'], etapes: [srv('MentionServer', { tcp: 2027 }), cli('BancClient', { delai: 7000 })], attendu: { client: ['Sami : Très bien', 'Rim : Assez bien', 'Ali : Ajourné'] } }],
  indices: ['Le client envoie un objet, le serveur répond par du texte : chaque flux d’un côté a son jumeau de l’autre.', 'Les intrus de l’annexe étaient `DatagramPacket` et `receive` : ils sont en UDP.'],
},
{
  id: 'udp-bonjour', chap: 'sockets', titre: 'Bonjour en UDP', source: 'TP 4, exercice 1', section: '1.10',
  resume: 'Recevoir un paquet, répondre à son expéditeur.',
  enonce: `Écris un serveur et un client **UDP**, port **2026**.

- Le client envoie le texte \`LCS3-GLSI\`, attend la réponse et l'affiche.
- Le serveur, en boucle, reçoit un paquet et répond \`Bonjour LCS3-GLSI !\` à l'expéditeur.`,
  fichiers: [
    { nom: 'Serveur.java', src: `
public class Serveur {
    public static void main(String[] args) throws Exception {
        //§ 1 : créer la socket UDP liée au port 2026
        DatagramSocket socket = new ⟦DatagramSocket⟧(⟦2026⟧);
        //§
        byte[] buffer = new byte[1024];
        while (true) {
            //§ 2 : préparer un paquet vide et attendre un message
            DatagramPacket paquet = new DatagramPacket(⟦buffer⟧, buffer.length);
            socket.⟦receive⟧(paquet);
            //§ 3 : extraire le texte réellement reçu
            String nom = new String(paquet.⟦getData()⟧, 0, paquet.⟦getLength()⟧);
            //§ 4 : répondre à l'expéditeur du paquet
            byte[] rep = ("Bonjour " + nom + " !").⟦getBytes()⟧;
            socket.⟦send⟧(new DatagramPacket(rep, rep.length, paquet.⟦getAddress()⟧, paquet.⟦getPort()⟧));
            //§
        }
    }
}` },
    { nom: 'Client.java', src: `
public class Client {
    public static void main(String[] args) throws Exception {
        //§ 1 : créer une socket UDP sur un port libre quelconque
        DatagramSocket socket = new DatagramSocket(⟦⟧);
        //§ 2 : envoyer "LCS3-GLSI" au port 2026 de la machine locale
        byte[] msg = "LCS3-GLSI".getBytes();
        socket.send(new DatagramPacket(msg, ⟦msg.length⟧, InetAddress.⟦getByName⟧("localhost"), 2026));
        //§ 3 : préparer un paquet et attendre la réponse
        DatagramPacket recu = new DatagramPacket(new byte[1024], ⟦1024⟧);
        socket.⟦receive⟧(recu);
        //§
        System.out.println(new String(recu.getData(), 0, recu.getLength()));
        socket.close();
    }
}` }],
  caches: { 'BancClient.java': 'public class BancClient { public static void main(String[] a) throws Exception { DatagramSocket d = new DatagramSocket(); d.setSoTimeout(2500); for (String n : a) { byte[] b = n.getBytes("UTF-8"); d.send(new DatagramPacket(b, b.length, InetAddress.getByName("localhost"), 2026)); DatagramPacket p = new DatagramPacket(new byte[2000], 2000); try { d.receive(p); System.out.println("[" + new String(p.getData(), 0, p.getLength(), "UTF-8") + "]"); } catch (SocketTimeoutException e) { System.out.println("aucune réponse reçue pour " + n); } } } }', 'BancServeur.java': 'public class BancServeur { public static void main(String[] a) throws Exception { DatagramSocket d = new DatagramSocket(2026); DatagramPacket p = new DatagramPacket(new byte[2000], 2000); d.receive(p); System.out.println("lu [" + new String(p.getData(), 0, p.getLength(), "UTF-8") + "]"); byte[] r = "réponse du banc".getBytes("UTF-8"); d.send(new DatagramPacket(r, r.length, p.getSocketAddress())); } }' },
  tests: [
    { nom: 'Ton serveur répond, même à deux messages de tailles différentes', vise: ['Serveur.java'], etapes: [srv('Serveur', { udp: 2026 }), cli('BancClient', { args: ['Rayen Ben', 'Ali'], delai: 7000 })], attendu: { client: ['[Bonjour Rayen Ben !]', '[Bonjour Ali !]'] } },
    { nom: 'Ton client envoie et attend la réponse', vise: ['Client.java'], etapes: [srv('BancServeur', { udp: 2026 }), cli('Client', { delai: 3000 })], attendu: { serveur: ['lu [LCS3-GLSI]'], client: ['réponse du banc'] } },
    { nom: 'Les deux ensemble', etapes: [srv('Serveur', { udp: 2026 }), cli('Client', { delai: 3000 })], attendu: { client: ['Bonjour LCS3-GLSI !'] } }],
  indices: ['Un `DatagramPacket` à deux paramètres reçoit ; à quatre paramètres, il envoie.', 'L’adresse et le port de réponse se lisent dans le paquet reçu.'],
},
{
  id: 'udp-majuscules', chap: 'sockets', titre: 'Le serveur de majuscules', source: 'TP 4, exercice 2', section: '1.10',
  resume: 'Tout le cycle UDP côté serveur, de mémoire.',
  enonce: `Écris \`Serveur\` : un serveur **UDP** sur le port **2026** qui, en boucle, reçoit un texte et le renvoie **en majuscules** à celui qui l'a envoyé.`,
  fichiers: [{ nom: 'Serveur.java', src: `
public class Serveur {
    public static void main(String[] args) throws Exception {
        //§ 1 : la socket UDP du serveur
        DatagramSocket socket = ⟦new DatagramSocket(2026)⟧;
        //§
        while (true) {
            //§ 2 : recevoir un paquet
            DatagramPacket recu = new DatagramPacket(new byte[⟦1024⟧], 1024);
            ⟦socket.receive(recu)⟧;
            //§ 3 : lire le texte et le passer en majuscules
            String texte = new String(recu.getData(), ⟦0⟧, recu.getLength()).⟦toUpperCase()⟧;
            //§ 4 : renvoyer la réponse à l'expéditeur
            byte[] r = texte.getBytes();
            DatagramPacket envoi = new DatagramPacket(r, ⟦r.length⟧, recu.getAddress(), recu.getPort());
            ⟦socket.send(envoi)⟧;
            //§
        }
    }
}` }],
  caches: { 'BancClient.java': 'public class BancClient { public static void main(String[] a) throws Exception { DatagramSocket d = new DatagramSocket(); d.setSoTimeout(2500); for (String n : a) { byte[] b = n.getBytes(); d.send(new DatagramPacket(b, b.length, InetAddress.getByName("localhost"), 2026)); DatagramPacket p = new DatagramPacket(new byte[2000], 2000); try { d.receive(p); System.out.println("[" + new String(p.getData(), 0, p.getLength()) + "]"); } catch (SocketTimeoutException e) { System.out.println("aucune réponse reçue pour " + n); } } } }' },
  tests: [{ nom: 'Trois messages, du plus long au plus court', etapes: [srv('Serveur', { udp: 2026 }), cli('BancClient', { args: ['applications reparties', 'corba', 'rmi'], delai: 9000 })], attendu: { client: ['[APPLICATIONS REPARTIES]', '[CORBA]', '[RMI]'] } }],
  indices: ['Le troisième paramètre de `new String(...)` est la longueur reçue, pas la taille du tableau.'],
},
{
  id: 'udp-heure', chap: 'sockets', titre: 'Quelle heure est-il ?', source: 'TP 4, exercice 3', section: '1.10',
  resume: 'Client et serveur UDP complets, avec une date formatée.',
  enonce: `Le client envoie \`Quelle heure est-il ?\` au serveur **UDP** du port **2026**. Le serveur répond avec sa date, au format \`jj/MM/aaaa HH:mm:ss\`. Le client l'affiche.

Rappel : \`new SimpleDateFormat("dd/MM/yyyy HH:mm:ss").format(new Date())\` (package \`java.text\`, à importer toi-même).`,
  fichiers: [
    { nom: 'Serveur.java', src: `
import java.text.SimpleDateFormat;
public class Serveur {
    public static void main(String[] args) throws Exception {
        DatagramSocket socket = new DatagramSocket(2026);
        SimpleDateFormat format = new SimpleDateFormat("dd/⟦MM⟧/yyyy ⟦HH⟧:mm:ss");
        while (true) {
            //§ 1 : attendre une question
            DatagramPacket p = new DatagramPacket(new byte[1024], 1024);
            socket.⟦receive(p)⟧;
            //§ 2 : préparer la date en octets et répondre à l'expéditeur
            byte[] r = format.format(new Date()).⟦getBytes()⟧;
            socket.send(new DatagramPacket(r, r.length, ⟦p.getAddress()⟧, ⟦p.getPort()⟧));
            //§
        }
    }
}` },
    { nom: 'Client.java', src: `
public class Client {
    public static void main(String[] args) throws Exception {
        DatagramSocket socket = new DatagramSocket();
        //§ 1 : envoyer la question
        byte[] q = "Quelle heure est-il ?".getBytes();
        socket.send(new DatagramPacket(q, q.length, new ⟦InetSocketAddress⟧("localhost", 2026)));
        //§ 2 : attendre la réponse et l'afficher
        DatagramPacket p = new DatagramPacket(new byte[1024], 1024);
        socket.receive(⟦p⟧);
        System.out.println(new String(p.getData(), 0, ⟦p.getLength()⟧));
        //§
        socket.close();
    }
}` }],
  tests: [{ nom: 'Le client affiche la date du serveur', etapes: [srv('Serveur', { udp: 2026 }), cli('Client', { delai: 3000 })], attendu: { client: [/^\d\d\/\d\d\/20\d\d \d\d:\d\d:\d\d$/m] }, dit: { client: ['une date comme 31/12/2026 14:05:09'] } }],
  indices: ['`MM` : le mois. `mm` : les minutes. `HH` : l’heure sur 24 h.'],
},
{
  id: 'udp-thermometre', chap: 'sockets', titre: 'Le thermomètre', source: 'Exemple de la séance 4', section: '1.10',
  resume: 'Un envoi sans réponse : le cas typique d’UDP.',
  enonce: `L'exemple du cours : un **capteur** envoie des températures à un **afficheur**, sans attendre de réponse.

- \`Afficheur\` écoute en UDP sur le port **4000**. Pour chaque paquet, il affiche \`température : 21.5\`. Il s'arrête après **trois** mesures.
- \`Capteur\` envoie \`21.5\`, puis \`22.0\`, puis \`22.4\`, dans trois paquets.`,
  fichiers: [
    { nom: 'Afficheur.java', src: `
public class Afficheur {
    public static void main(String[] args) throws Exception {
        //§ 1 : ouvrir la socket UDP du port 4000
        DatagramSocket socket = new DatagramSocket(⟦4000⟧);
        //§ 2 : recevoir trois paquets et afficher chaque mesure
        for (int i = 0; i < 3; i++) {
            DatagramPacket p = new ⟦DatagramPacket⟧(new byte[64], 64);
            socket.⟦receive⟧(p);
            System.out.println("température : " + new String(p.getData(), 0, ⟦p.getLength()⟧));
        }
        //§
        socket.close();
    }
}` },
    { nom: 'Capteur.java', src: `
public class Capteur {
    public static void main(String[] args) throws Exception {
        String[] mesures = { "21.5", "22.0", "22.4" };
        //§ envoyer chaque mesure dans un paquet, vers localhost, port 4000
        DatagramSocket socket = new ⟦DatagramSocket()⟧;
        for (String m : mesures) {
            byte[] b = m.⟦getBytes()⟧;
            socket.⟦send⟧(new DatagramPacket(b, b.length, InetAddress.getByName("localhost"), ⟦4000⟧));
        }
        socket.close();
        //§
    }
}` }],
  tests: [{ nom: 'Trois mesures arrivent', etapes: [{ id: 'serveur', main: 'Afficheur', attend: { udp: 4000 } }, cli('Capteur', { delai: 3000 }), { pause: 250 }], attendu: { serveur: ['température : 21.5', 'température : 22.0', 'température : 22.4'] } }],
  indices: ['Perdre une mesure n’est pas grave et aucune connexion n’est utile : c’est pour cela qu’on choisit UDP.'],
},
];
