import { srv, cli, annuaire, courtier } from '../format.mjs';
// « Que s'affiche-t-il ? » : la réponse est comparée à une vraie exécution. b(...) : réponse à choix ; sinon réponse libre.
const f = (nom, src) => ({ nom, src: src.replace(/^\n/, '') });
const seul = (corps, plus = '') => [f('Test.java', `
public class Test {
    public static void main(String[] args) throws Exception {
${corps.replace(/^\n/, '').replace(/\n$/, '')}
    }
}${plus}`)];
const solo = [cli('Test')];
const BANQUE = [
  f('Compte.java', `
public class Compte implements Serializable {
    private double solde;
    public Compte(double solde) { this.solde = solde; }
    public double getSolde() { return solde; }
    public void crediter(double m) { solde = solde + m; }
}`),
  f('Banque.java', `
public interface Banque extends Remote {
    Compte chercher() throws RemoteException;
    void crediter(double m) throws RemoteException;
}`),
  f('BanqueImpl.java', `
public class BanqueImpl extends UnicastRemoteObject implements Banque {
    private Compte c = new Compte(500);
    public BanqueImpl() throws RemoteException { super(); }
    public Compte chercher() throws RemoteException { return c; }
    public void crediter(double m) throws RemoteException { c.crediter(m); }
}`)];
const SALUT = [f('Salut.java', `
public interface Salut extends Remote {
    String dire() throws RemoteException;
}`), f('SalutImpl.java', `
public class SalutImpl extends UnicastRemoteObject implements Salut {
    private String texte;
    public SalutImpl(String texte) throws RemoteException { super(); this.texte = texte; }
    public String dire() throws RemoteException { return texte; }
}`)];

export default [
{ id: 'out-octet', chap: 'sockets', section: '1.5', titre: 'Un octet, pas plus', question: 'Qu’affiche le client ?',
  fichiers: [f('Serveur.java', `
public class Serveur {
    public static void main(String[] args) throws Exception {
        Socket s = new ServerSocket(2026).accept();
        s.getOutputStream().write(300);
        s.close();
    }
}`), f('Client.java', `
public class Client {
    public static void main(String[] args) throws Exception {
        Socket s = new Socket("localhost", 2026);
        System.out.println(s.getInputStream().read());
    }
}`)], etapes: [srv('Serveur', { tcp: 2026 }), cli('Client')], proc: 'client', reponse: '44',
  explication: '`write(int)` n’envoie que l’octet de poids faible : 300 − 256 = 44. Un octet va de 0 à 255.' },
{ id: 'out-moins1', chap: 'sockets', section: '1.5', titre: 'La fin du flux', question: 'Qu’affiche le client ?',
  fichiers: [f('Serveur.java', `
public class Serveur {
    public static void main(String[] args) throws Exception {
        Socket s = new ServerSocket(2026).accept();
        s.getOutputStream().write(7);
        s.close();
    }
}`), f('Client.java', `
public class Client {
    public static void main(String[] args) throws Exception {
        InputStream is = new Socket("localhost", 2026).getInputStream();
        System.out.println(is.read());
        System.out.println(is.read());
    }
}`)], etapes: [srv('Serveur', { tcp: 2026 }), cli('Client')], proc: 'client', reponse: '7\n-1',
  explication: 'Quand l’autre côté a fermé, `read()` renvoie −1. C’est un signal de fin, pas une donnée.' },
{ id: 'out-readline', chap: 'sockets', section: '1.7', titre: 'Deux print et un println', question: 'Qu’affiche le client ?',
  fichiers: [f('Serveur.java', `
public class Serveur {
    public static void main(String[] args) throws Exception {
        Socket s = new ServerSocket(5000).accept();
        PrintWriter pw = new PrintWriter(s.getOutputStream(), true);
        pw.print("ISM");
        pw.print("-");
        pw.println("AI");
        pw.println("fin");
        s.close();
    }
}`), f('Client.java', `
public class Client {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(
            new Socket("localhost", 5000).getInputStream()));
        System.out.println("[" + br.readLine() + "]");
        System.out.println("[" + br.readLine() + "]");
        System.out.println("[" + br.readLine() + "]");
    }
}`)], etapes: [srv('Serveur', { tcp: 5000 }), cli('Client')], proc: 'client', reponse: '[ISM-AI]\n[fin]\n[null]',
  explication: 'TCP transporte un flux continu : ce sont les retours à la ligne qui découpent, pas les appels. À la fin du flux, `readLine()` renvoie `null`.' },
{ id: 'out-split', chap: 'sockets', section: '1.7', titre: 'La calculatrice et split', question: 'Qu’affiche ce programme ?',
  fichiers: seul(`
        String[] t = "12 + 30".split(" ");
        System.out.println(t.length);
        System.out.println(t[0] + t[2]);
        System.out.println(Integer.parseInt(t[0]) + Integer.parseInt(t[2]));`), etapes: solo, proc: 'client', reponse: '3\n1230\n42',
  explication: '`split(" ")` donne trois textes. `+` entre deux textes les colle : il faut `parseInt` pour additionner.' },
{ id: 'out-division', chap: 'sockets', section: '1.8', titre: '100 / 7', question: 'Qu’affiche ce programme ?',
  fichiers: seul(`
        int a = 100, b = 7;
        System.out.println(a / b);
        System.out.println(a % b);`), etapes: solo, proc: 'client', reponse: '14\n2',
  explication: 'Entre deux entiers, `/` donne un entier. Pour une vraie division, il faut un `double`.' },
{ id: 'out-start', chap: 'sockets', section: '1.9', titre: 'run ou start ?', question: 'Quels noms de threads s’affichent, dans l’ordre ?',
  fichiers: seul(`
        Thread t = new Thread(() -> System.out.println(Thread.currentThread().getName()), "ouvrier");
        t.run();
        t.start();
        t.join();
        System.out.println(Thread.currentThread().getName());`), etapes: solo, proc: 'client', reponse: 'main\nouvrier\nmain',
  explication: '`run()` s’exécute dans le thread qui l’appelle, donc `main`. `start()` crée vraiment le thread « ouvrier ». `join()` attend sa fin.' },
{ id: 'out-doublestart', chap: 'sockets', section: '1.9', titre: 'Démarrer deux fois', question: 'Que se passe-t-il au second start() ?',
  fichiers: seul(`
        Thread t = new Thread(() -> System.out.println("travail"));
        t.start();
        t.join();
        t.start();`), etapes: solo, proc: 'client', reponse: 'IllegalThreadStateException', options: ['« travail » s’affiche une deuxième fois', 'IllegalThreadStateException', 'Rien, l’appel est ignoré', 'Le code ne compile pas'],
  explication: 'Un objet `Thread` ne démarre qu’une fois. Pour refaire le travail, on crée un nouveau `Thread`.' },
{ id: 'out-bind', chap: 'sockets', section: '1.5', titre: 'Deux portes, un numéro', question: 'Quel est le résultat ?',
  fichiers: seul(`
        ServerSocket a = new ServerSocket(2026);
        System.out.println("a ouvert");
        ServerSocket b = new ServerSocket(2026);
        System.out.println("b ouvert");`), etapes: solo, proc: 'client', reponse: 'BindException', options: ['a ouvert, puis b ouvert', 'a ouvert, puis BindException', 'ConnectException tout de suite', 'a ouvert, puis le programme attend'], bonne: 1,
  explication: 'Un port n’a qu’un seul propriétaire à la fois : « Address already in use ».' },
{ id: 'out-refus', chap: 'sockets', section: '1.5', titre: 'Le client trop pressé', question: 'Aucun serveur ne tourne. Que se passe-t-il ?',
  fichiers: seul(`
        System.out.println("avant");
        Socket s = new Socket("localhost", 2026);
        System.out.println("après");`), etapes: solo, proc: 'client', reponse: 'ConnectException', options: ['avant, puis le client attend un serveur', 'avant, puis UnknownHostException', 'avant, puis ConnectException', 'avant, après'], bonne: 2,
  explication: 'La machine existe, mais personne n’écoute sur ce port : la connexion est refusée tout de suite. `UnknownHostException`, c’est quand le **nom** de la machine est introuvable.' },
{ id: 'out-udp', chap: 'sockets', section: '1.10', titre: 'Un tampon trop court', question: 'Qu’affiche ce programme ?',
  fichiers: seul(`
        DatagramSocket r = new DatagramSocket(5000);
        DatagramSocket e = new DatagramSocket();
        byte[] m = "BONJOUR".getBytes();
        e.send(new DatagramPacket(m, m.length, InetAddress.getByName("localhost"), 5000));
        e.send(new DatagramPacket(m, 2, InetAddress.getByName("localhost"), 5000));
        for (int i = 0; i < 2; i++) {
            DatagramPacket p = new DatagramPacket(new byte[4], 4);
            r.receive(p);
            System.out.println(new String(p.getData(), 0, p.getLength()));
        }`), etapes: solo, proc: 'client', reponse: 'BONJ\nBO',
  explication: 'Un `receive` = un datagramme. Ce qui dépasse du tampon est perdu : « OUR » n’arrive pas au `receive` suivant.' },
{ id: 'out-udpseul', chap: 'sockets', section: '1.10', titre: 'Envoyer dans le vide', question: 'Personne n’écoute sur le port 5000. Que se passe-t-il ?',
  fichiers: seul(`
        DatagramSocket s = new DatagramSocket();
        byte[] m = "allo".getBytes();
        s.send(new DatagramPacket(m, m.length, InetAddress.getByName("localhost"), 5000));
        System.out.println("envoyé");`), etapes: solo, proc: 'client', reponse: 'envoyé', options: ['« envoyé » s’affiche', 'ConnectException', 'Le programme attend un accusé de réception', 'BindException'], bonne: 0,
  explication: 'UDP n’établit aucune connexion et ne vérifie rien : l’émetteur ne sait pas que son message est perdu.' },
{ id: 'out-transient', chap: 'sockets', section: '1.8', titre: 'Le champ oublié', question: 'Qu’affiche ce programme ?',
  fichiers: seul(`
        ByteArrayOutputStream memoire = new ByteArrayOutputStream();
        new ObjectOutputStream(memoire).writeObject(new Agent("Rim", "1234"));
        Agent a = (Agent) new ObjectInputStream(
            new ByteArrayInputStream(memoire.toByteArray())).readObject();
        System.out.println(a.nom + " " + a.motDePasse);`, `
class Agent implements Serializable {
    String nom;
    transient String motDePasse;
    Agent(String n, String m) { nom = n; motDePasse = m; }
}`), etapes: solo, proc: 'client', reponse: 'Rim null',
  explication: 'Complément, hors diapositives : `transient` exclut un champ de la sérialisation. À l’arrivée, il vaut `null`.' },

{ id: 'out-copie', chap: 'rmi', section: '2.10', titre: 'Le compte photocopié', question: 'Le serveur garde un compte de 500. Qu’affiche le client ?',
  fichiers: [...BANQUE, f('Serveur.java', `
public class Serveur {
    public static void main(String[] args) throws Exception {
        LocateRegistry.createRegistry(1099);
        Naming.rebind("rmi://localhost:1099/banque", new BanqueImpl());
    }
}`), f('Client.java', `
public class Client {
    public static void main(String[] args) throws Exception {
        Banque b = (Banque) Naming.lookup("rmi://localhost:1099/banque");
        Compte c = b.chercher();
        c.crediter(200);
        System.out.println(c.getSolde());
        System.out.println(b.chercher().getSolde());
        b.crediter(50);
        System.out.println(c.getSolde());
        System.out.println(b.chercher().getSolde());
    }
}`)], etapes: [srv('Serveur', { rmi: 1099 }), cli('Client')], proc: 'client', reponse: '700.0\n500.0\n700.0\n550.0',
  explication: '`Compte` est `Serializable` : le client reçoit une **copie**. `Banque` est `Remote` : `b.crediter` agit sur l’original, côté serveur.' },
{ id: 'out-rebind', chap: 'rmi', section: '2.11', titre: 'Deux objets, un nom', question: 'Qu’affiche ce programme ?',
  fichiers: [...SALUT, ...seul(`
        LocateRegistry.createRegistry(1099);
        Naming.rebind("salut", new SalutImpl("bonjour"));
        Naming.rebind("salut", new SalutImpl("bonsoir"));
        System.out.println(((Salut) Naming.lookup("salut")).dire());
        System.out.println(Naming.list("//localhost").length);
        System.exit(0);`)], etapes: solo, proc: 'client', reponse: 'bonsoir\n1',
  explication: '`rebind` remplace l’objet déjà associé au nom : il n’en reste qu’un.' },
{ id: 'out-bindrmi', chap: 'rmi', section: '2.11', titre: 'bind n’est pas rebind', question: 'Que se passe-t-il au second bind ?',
  fichiers: [...SALUT, ...seul(`
        LocateRegistry.createRegistry(1099);
        Naming.bind("salut", new SalutImpl("bonjour"));
        try {
            Naming.bind("salut", new SalutImpl("bonsoir"));
        } catch (Exception e) {
            System.out.println(e.getClass().getSimpleName());
        }
        System.exit(0);`)], etapes: solo, proc: 'client', reponse: 'AlreadyBoundException', options: ['AlreadyBoundException', 'NotBoundException', 'RemoteException', 'Rien : l’objet est remplacé'], bonne: 0,
  explication: '`bind` refuse un nom déjà pris. `NotBoundException` est l’inverse : le nom n’existe pas (`lookup`, `unbind`).' },
{ id: 'out-stub', chap: 'rmi', section: '2.11', titre: 'Qui est vraiment là ?', question: 'Qu’affiche ce programme ?',
  fichiers: [...SALUT, ...seul(`
        LocateRegistry.createRegistry(1099);
        Naming.rebind("salut", new SalutImpl("bonjour"));
        Object o = Naming.lookup("salut");
        System.out.println(o instanceof Salut);
        System.out.println(o instanceof SalutImpl);
        System.exit(0);`)], etapes: solo, proc: 'client', reponse: 'true\nfalse',
  explication: '`lookup` rend un stub. Il implémente l’interface `Salut`, mais ce n’est pas un `SalutImpl`. D’où le cast vers l’interface.' },

{ id: 'out-casse', chap: 'jndi', section: '4.6', titre: 'PILE et pile', question: 'Qu’affiche ce programme ?',
  fichiers: [...SALUT, ...seul(`
        LocateRegistry.createRegistry(1099);
        Hashtable<String, String> env = new Hashtable<>();
        env.put(Context.INITIAL_CONTEXT_FACTORY, "com.sun.jndi.rmi.registry.RegistryContextFactory");
        env.put(Context.PROVIDER_URL, "rmi://localhost:1099");
        Context ctx = new InitialContext(env);
        ctx.bind("PILE", new SalutImpl("branchée"));
        System.out.println(((Salut) ctx.lookup("PILE")).dire());
        try {
            ctx.lookup("pile");
        } catch (NamingException e) {
            System.out.println(e.getClass().getSimpleName());
        }
        System.exit(0);`)], etapes: solo, proc: 'client', reponse: 'branchée\nNameNotFoundException',
  explication: 'Les noms sont sensibles à la casse. Par JNDI, l’absence donne `NameNotFoundException` ; par `Naming`, c’était `NotBoundException`.' },
{ id: 'out-rename', chap: 'jndi', section: '4.6', titre: 'Renommer puis chercher', question: 'Qu’affiche ce programme ?',
  fichiers: [...SALUT, ...seul(`
        LocateRegistry.createRegistry(1099);
        Hashtable<String, String> env = new Hashtable<>();
        env.put(Context.INITIAL_CONTEXT_FACTORY, "com.sun.jndi.rmi.registry.RegistryContextFactory");
        env.put(Context.PROVIDER_URL, "rmi://localhost:1099");
        Context ctx = new InitialContext(env);
        ctx.bind("a", new SalutImpl("un"));
        ctx.bind("b", new SalutImpl("deux"));
        ctx.rename("a", "c");
        ctx.unbind("b");
        NamingEnumeration<NameClassPair> liste = ctx.list("");
        while (liste.hasMore()) System.out.println(liste.next().getName());
        System.exit(0);`)], etapes: solo, proc: 'client', reponse: 'c',
  explication: '`rename` déplace l’objet de « a » vers « c », `unbind` enlève « b ».' },
{ id: 'out-sansconf', chap: 'jndi', section: '4.4', titre: 'Un annuaire sans adresse', question: 'Il n’y a pas de fichier jndi.properties. Quelle exception ?',
  fichiers: seul(`
        Context ctx = new InitialContext();
        ctx.lookup("PILE");`), etapes: solo, proc: 'client', reponse: 'NoInitialContextException', options: ['NameNotFoundException', 'NoInitialContextException', 'CommunicationException', 'NotBoundException'], bonne: 1,
  explication: 'Sans fabrique, JNDI ne sait pas quel annuaire ouvrir. Il faut `jndi.properties` ou une `Hashtable`. Remarque : l’erreur sort au premier `lookup`, pas à la création du contexte.' },

{ id: 'out-corbaexc', chap: 'corba', section: '3.6', titre: 'La valeur null', question: 'Le servant renvoie null pour une string IDL. Que voit le client ?',
  fichiers: [f('Test.idl', `
module testModule {
    interface IMot {
        string donner();
    };
};`), f('MotImpl.java', `
public class MotImpl extends IMotPOA {
    public String donner() {
        return null;
    }
}`), f('jndi.properties', `
java.naming.factory.initial = com.sun.jndi.cosnaming.CNCtxFactory
java.naming.provider.url = iiop://localhost:900
`), f('Serveur.java', `
public class Serveur {
    public static void main(String[] args) throws Exception {
        ORB orb = ORB.init(args, null);
        POA rootPOA = POAHelper.narrow(orb.resolve_initial_references("RootPOA"));
        rootPOA.the_POAManager().activate();
        new InitialContext().rebind("MOT", rootPOA.servant_to_reference(new MotImpl()));
        orb.run();
    }
}`), f('Client.java', `
public class Client {
    public static void main(String[] args) throws Exception {
        IMot stub = IMotHelper.narrow((org.omg.CORBA.Object) new InitialContext().lookup("MOT"));
        try {
            System.out.println(stub.donner());
        } catch (org.omg.CORBA.SystemException e) {
            System.out.println(e.getClass().getSimpleName());
        }
    }
}`)], etapes: [annuaire, srv('Serveur', { corba: 900 }), cli('Client')], proc: 'client', reponse: 'BAD_PARAM', options: ['null', 'NullPointerException', 'Une chaîne vide', 'BAD_PARAM, une exception système CORBA'], bonne: 3,
  explication: 'Une `string` IDL ne peut pas valoir `null` : l’ORB refuse de l’écrire dans le message GIOP. On renvoie `""`.' },

{ id: 'out-jmsnull', chap: 'jms', section: '5.4', titre: 'La connexion endormie', question: 'Qu’affiche ce programme ?',
  fichiers: seul(`
        Context ctx = new InitialContext();
        Connection cx = ((ConnectionFactory) ctx.lookup("ConnectionFactory")).createConnection();
        Session s = cx.createSession(false, Session.AUTO_ACKNOWLEDGE);
        Destination file = (Destination) ctx.lookup("fileRobot");
        s.createProducer(file).send(s.createTextMessage("avance"));
        MessageConsumer c = s.createConsumer(file);
        System.out.println(c.receive(500));
        cx.start();
        System.out.println(((TextMessage) c.receive(2000)).getText());
        cx.close();`), etapes: [courtier, ...solo], proc: 'client', reponse: 'null\navance',
  explication: 'Avant `start()`, on peut **envoyer** mais rien n’est livré. `receive(500)` rend `null` après une demi-seconde. Le message attendait dans la file.' },
{ id: 'out-jmssujet', chap: 'jms', section: '5.3', titre: 'Arrivé trop tard', question: 'L’abonné s’inscrit après le premier message. Qu’affiche-t-il ?',
  fichiers: seul(`
        Context ctx = new InitialContext();
        Connection cx = ((ConnectionFactory) ctx.lookup("ConnectionFactory")).createConnection();
        cx.start();
        Session s = cx.createSession(false, Session.AUTO_ACKNOWLEDGE);
        Destination sujet = (Destination) ctx.lookup("sujetMeteo");
        MessageProducer p = s.createProducer(sujet);
        p.send(s.createTextMessage("pluie"));
        MessageConsumer abonne = s.createConsumer(sujet);
        p.send(s.createTextMessage("soleil"));
        System.out.println(((TextMessage) abonne.receive(2000)).getText());
        System.out.println(abonne.receive(500));
        cx.close();`), etapes: [courtier, ...solo], proc: 'client', reponse: 'soleil\nnull',
  explication: 'Dans un **sujet**, un abonné ordinaire ne reçoit que ce qui est publié après son inscription. Dans une **file**, « pluie » l’aurait attendu.' },
{ id: 'out-jmsfile', chap: 'jms', section: '5.3', titre: 'Une file, deux lecteurs', question: 'Combien de messages sont lus au total ?',
  fichiers: seul(`
        Context ctx = new InitialContext();
        Connection cx = ((ConnectionFactory) ctx.lookup("ConnectionFactory")).createConnection();
        cx.start();
        Session s = cx.createSession(false, Session.AUTO_ACKNOWLEDGE);
        Destination file = (Destination) ctx.lookup("fileRobot");
        MessageConsumer a = s.createConsumer(file);
        MessageConsumer b = s.createConsumer(file);
        MessageProducer p = s.createProducer(file);
        for (int i = 1; i <= 4; i++) p.send(s.createTextMessage("ordre " + i));
        int lus = 0;
        while (a.receive(400) != null) lus++;
        while (b.receive(400) != null) lus++;
        System.out.println(lus);
        cx.close();`), etapes: [courtier, ...solo], proc: 'client', reponse: '4',
  explication: 'Dans une file, chaque message est lu par **un seul** consommateur : 4 envoyés, 4 lus. Dans un sujet, on aurait compté 8.' },
];
