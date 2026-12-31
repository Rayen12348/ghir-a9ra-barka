import { srv, cli, annuaire, courtier } from '../format.mjs';

const bug = ({ patch, ...b }) => ({ ...b, corrige: Object.fromEntries(Object.entries(patch).map(([nom, paires]) => { let c = b.fichiers.find((f) => f.nom === nom).src; for (const [de, vers] of paires) { if (!c.includes(de)) throw new Error(`${b.id} : « ${de} » introuvable`); c = c.replace(de, vers); } return [nom, c]; })) });
const f = (nom, src) => ({ nom, src: src.replace(/^\n/, '') });
const JC = `java.naming.factory.initial = com.sun.jndi.cosnaming.CNCtxFactory
java.naming.provider.url = iiop://localhost:900
`;
const srvTexte = (corps, port = 5000) => `
public class Serveur {
    public static void main(String[] args) throws Exception {
        ServerSocket ss = new ServerSocket(${port});
        Socket s = ss.accept();
        BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));
${corps}
        s.close();
        ss.close();
    }
}`;
const cliTexte = (corps, port = 5000) => `
public class Client {
    public static void main(String[] args) throws Exception {
        Socket s = new Socket("localhost", ${port});
${corps}
        s.close();
    }
}`;
const tcp = (attendu, x = {}) => [{ nom: 'Client et serveur ensemble', etapes: [srv('Serveur', { tcp: 5000 }), cli('Client', { delai: 2500, ...x }), { pause: 80 }], attendu }];
const corba = (attendu) => [{ nom: 'Client et serveur ensemble', etapes: [annuaire, srv('PileServer', { corba: 900 }, { delai: 5000 }), cli('PileClient', { delai: 4000 })], attendu }];
const PILE_IDL = `
module pileModule {
    interface IPileRemote {
        string charger(in long pourcent);
    };
};`;
const PILE_IMPL = `
public class PileImpl extends IPileRemotePOA {
    public String charger(int pourcent) {
        return "pile chargée à " + pourcent + " %";
    }
}`;
const pileServer = (l) => `
public class PileServer {
    public static void main(String[] args) throws Exception {
${l.map((x) => '        ' + x).join('\n')}
    }
}`;
const LIGNES = ['ORB orb = ORB.init(args, null);', 'POA rootPOA = POAHelper.narrow(orb.resolve_initial_references("RootPOA"));', 'rootPOA.the_POAManager().activate();', 'PileImpl od = new PileImpl();', 'Context ctx = new InitialContext();', 'ctx.rebind("PILE", rootPOA.servant_to_reference(od));', 'orb.run();'];
const PILE_CLIENT = `
public class PileClient {
    public static void main(String[] args) throws Exception {
        Context ctx = new InitialContext();
        java.lang.Object ref = ctx.lookup("PILE");
        IPileRemote stub = IPileRemoteHelper.narrow((org.omg.CORBA.Object) ref);
        System.out.println(stub.charger(80));
    }
}`;
const PILE_OK = { client: ['pile chargée à 80 %'] };

const HEURE_I = `
public interface MeteoInterface extends Remote {
    String temps(String ville) throws RemoteException;
}`;
const HEURE_IMPL = `
public class MeteoImpl extends UnicastRemoteObject implements MeteoInterface {
    public MeteoImpl() throws RemoteException { super(); }
    public String temps(String ville) throws RemoteException { return ville + " : soleil"; }
}`;
const METEO_S = `
public class MeteoServer {
    public static void main(String[] args) throws Exception {
        LocateRegistry.createRegistry(1099);
        MeteoImpl od = new MeteoImpl();
        Naming.rebind("rmi://localhost:1099/meteo", od);
    }
}`;
const METEO_C = `
public class MeteoClient {
    public static void main(String[] args) throws Exception {
        MeteoInterface stub = (MeteoInterface) Naming.lookup("rmi://localhost:1099/meteo");
        System.out.println(stub.temps("Mahdia"));
    }
}`;
const rmi = (attendu = { client: ['Mahdia : soleil'] }) => [{ nom: 'Client et serveur ensemble', etapes: [srv('MeteoServer', { rmi: 1099 }, { delai: 3000 }), cli('MeteoClient', { delai: 4000 })], attendu }];

export default [
bug({ id: 'bug-println', chap: 'sockets', titre: 'Le client attend toujours', niveau: 1, section: '1.7',
  symptome: 'Le serveur a bien reçu le nom et préparé sa réponse, mais le client reste bloqué.',
  fichiers: [f('Serveur.java', srvTexte('        String nom = br.readLine();\n        PrintWriter pw = new PrintWriter(s.getOutputStream(), true);\n        pw.print("Bonjour " + nom);\n        pw.flush();\n        Thread.sleep(60000);')), f('Client.java', cliTexte('        new PrintWriter(s.getOutputStream(), true).println("Sonia");\n        BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));\n        System.out.println(br.readLine());'))],
  patch: { 'Serveur.java': [['pw.print(', 'pw.println('], ['        Thread.sleep(60000);\n', '']] }, tests: tcp({ client: ['Bonjour Sonia'] }),
  lecon: '`readLine()` attend un retour à la ligne. `print` n’en met pas : la réponse arrive, mais la ligne n’est jamais finie. (La pause de 60 s dans le serveur garde la connexion ouverte : sans elle, la fermeture terminerait la ligne et cacherait la faute.)' }),
bug({ id: 'bug-autoflush', chap: 'sockets', titre: 'Rien ne part', niveau: 1, section: '1.7',
  symptome: 'Les deux programmes attendent. Regarde le film réseau : pas un octet ne circule.',
  fichiers: [f('Serveur.java', srvTexte('        System.out.println("reçu : " + br.readLine());\n        new PrintWriter(s.getOutputStream(), true).println("bien reçu");')), f('Client.java', cliTexte('        PrintWriter pw = new PrintWriter(s.getOutputStream());\n        pw.println("salut");\n        BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));\n        System.out.println(br.readLine());'))],
  patch: { 'Client.java': [['new PrintWriter(s.getOutputStream())', 'new PrintWriter(s.getOutputStream(), true)']] }, tests: tcp({ serveur: ['reçu : salut'], client: ['bien reçu'] }),
  lecon: 'Sans `true` (autoflush) ni `flush()`, le texte reste dans le tampon du `PrintWriter`.' }),
bug({ id: 'bug-flux', chap: 'sockets', titre: 'Les flux à l’envers', niveau: 1, section: '1.5',
  symptome: 'Le client ne compile pas.',
  fichiers: [f('Serveur.java', srvTexte('        int x = s.getInputStream().read();\n        s.getOutputStream().write(x * 2);')), f('Client.java', cliTexte('        OutputStream os = s.getInputStream();\n        os.write(27);\n        InputStream is = s.getOutputStream();\n        System.out.println("double : " + is.read());'))],
  patch: { 'Client.java': [['OutputStream os = s.getInputStream()', 'OutputStream os = s.getOutputStream()'], ['InputStream is = s.getOutputStream()', 'InputStream is = s.getInputStream()']] }, tests: tcp({ client: ['double : 54'] }),
  lecon: 'Vu du programme : `Output` sort de moi (j’envoie), `Input` entre chez moi (je reçois).' }),
bug({ id: 'bug-run', chap: 'sockets', titre: 'Un serveur « multithread » qui fait la queue', niveau: 2, section: '1.9',
  symptome: 'Un client connecté mais silencieux bloque tous les suivants, alors que la classe hérite bien de Thread.',
  fichiers: [f('Serveur.java', `
public class Serveur {
    public static void main(String[] args) throws Exception {
        ServerSocket ss = new ServerSocket(5000);
        while (true) {
            Socket s = ss.accept();
            new Conversation(s).run();
        }
    }
}`), f('Conversation.java', `
public class Conversation extends Thread {
    private Socket s;
    public Conversation(Socket s) { this.s = s; }
    public void run() {
        try {
            BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));
            new PrintWriter(s.getOutputStream(), true).println("servi : " + br.readLine());
            s.close();
        } catch (Exception e) { e.printStackTrace(); }
    }
}`)],
  caches: { 'Client.java': 'public class Client { public static void main(String[] a) throws Exception { Socket muet = new Socket("localhost", 5000); Thread.sleep(150); Socket s = new Socket("localhost", 5000); s.setSoTimeout(1500); new PrintWriter(s.getOutputStream(), true).println("Karim"); try { System.out.println(new BufferedReader(new InputStreamReader(s.getInputStream())).readLine()); } catch (SocketTimeoutException e) { System.out.println("Karim n\'a pas été servi : le serveur est resté sur le client muet"); } System.exit(0); } }' },
  patch: { 'Serveur.java': [['.run()', '.start()']] }, tests: tcp({ client: ['servi : Karim'] }, { delai: 4000 }),
  lecon: '`run()` s’exécute dans le thread courant. Seul `start()` crée un nouveau thread.' }),
bug({ id: 'bug-serializable', chap: 'sockets', titre: 'L’objet qui ne voyage pas', niveau: 1, section: '1.8',
  symptome: 'Tout compile, mais le client s’arrête sur une exception au moment de l’envoi.',
  fichiers: [f('Produit.java', `
public class Produit {
    String nom;
    int prix;
    public Produit(String nom, int prix) { this.nom = nom; this.prix = prix; }
}`), f('Serveur.java', srvTexte('        Produit p = (Produit) new ObjectInputStream(s.getInputStream()).readObject();\n        System.out.println(p.nom + " coûte " + p.prix);')), f('Client.java', cliTexte('        ObjectOutputStream oos = new ObjectOutputStream(s.getOutputStream());\n        oos.writeObject(new Produit("clavier", 90));'))],
  patch: { 'Produit.java': [['class Produit {', 'class Produit implements Serializable {']] }, tests: tcp({ serveur: ['clavier coûte 90'] }),
  lecon: '`NotSerializableException` arrive à l’**exécution**, du côté de celui qui envoie. Le compilateur ne dit rien.' }),
bug({ id: 'bug-boucle', chap: 'sockets', titre: 'Le deuxième client n’entre jamais', niveau: 2, section: '1.9',
  symptome: 'Le premier client est servi. Au deuxième tour, le serveur s’effondre.',
  fichiers: [f('Serveur.java', `
public class Serveur {
    public static void main(String[] args) throws Exception {
        while (true) {
            ServerSocket ss = new ServerSocket(5000);
            Socket s = ss.accept();
            new PrintWriter(s.getOutputStream(), true).println("bienvenue");
            s.close();
        }
    }
}`)],
  caches: { 'Client.java': 'public class Client { public static void main(String[] a) throws Exception { for (int i = 1; i <= 2; i++) { Socket s = new Socket("localhost", 5000); s.setSoTimeout(1500); System.out.println("client " + i + " : " + new BufferedReader(new InputStreamReader(s.getInputStream())).readLine()); s.close(); Thread.sleep(150); } } }' },
  patch: { 'Serveur.java': [['        while (true) {\n            ServerSocket ss = new ServerSocket(5000);\n', '        ServerSocket ss = new ServerSocket(5000);\n        while (true) {\n']] }, tests: tcp({ client: ['client 1 : bienvenue', 'client 2 : bienvenue'] }, { delai: 4000 }),
  lecon: 'La `ServerSocket` se crée une fois, avant la boucle. Dedans, seulement `accept()` et le travail pour ce client.' }),
bug({ id: 'bug-catch', chap: 'sockets', titre: 'L’ordre des catch', niveau: 1, section: '1.5',
  symptome: 'Le client ne compile pas, alors que chaque catch semble correct.',
  fichiers: [f('Client.java', `
public class Client {
    public static void main(String[] args) {
        try {
            Socket s = new Socket("localhst.invalid", 5000);
            s.close();
        } catch (IOException e) {
            System.out.println("erreur réseau");
        } catch (UnknownHostException e) {
            System.out.println("vérifie l'adresse du serveur");
        }
    }
}`)],
  patch: { 'Client.java': [['catch (IOException e) {\n            System.out.println("erreur réseau");\n        } catch (UnknownHostException e) {\n            System.out.println("vérifie l\'adresse du serveur");', 'catch (UnknownHostException e) {\n            System.out.println("vérifie l\'adresse du serveur");\n        } catch (IOException e) {\n            System.out.println("erreur réseau");']] },
  tests: [{ nom: 'Le bon message s’affiche', etapes: [cli('Client', { delai: 8000 })], attendu: { client: ['vérifie l\'adresse du serveur'] } }],
  lecon: '`UnknownHostException` est une sous-classe d’`IOException` : la plus précise d’abord.' }),
bug({ id: 'bug-objets-croises', chap: 'sockets', titre: 'Chacun attend l’autre', niveau: 3, section: '1.8',
  symptome: 'Client et serveur sont bloqués dès l’ouverture des flux, avant le premier envoi.',
  fichiers: [f('Serveur.java', `
public class Serveur {
    public static void main(String[] args) throws Exception {
        ServerSocket ss = new ServerSocket(5000);
        Socket s = ss.accept();
        ObjectInputStream ois = new ObjectInputStream(s.getInputStream());
        ObjectOutputStream oos = new ObjectOutputStream(s.getOutputStream());
        oos.writeObject("reçu " + ois.readObject());
        s.close();
    }
}`), f('Client.java', cliTexte('        ObjectInputStream ois = new ObjectInputStream(s.getInputStream());\n        ObjectOutputStream oos = new ObjectOutputStream(s.getOutputStream());\n        oos.writeObject("bonjour");\n        System.out.println(ois.readObject());'))],
  patch: { 'Client.java': [['        ObjectInputStream ois = new ObjectInputStream(s.getInputStream());\n        ObjectOutputStream oos = new ObjectOutputStream(s.getOutputStream());', '        ObjectOutputStream oos = new ObjectOutputStream(s.getOutputStream());\n        ObjectInputStream ois = new ObjectInputStream(s.getInputStream());']] }, tests: tcp({ client: ['reçu bonjour'] }),
  lecon: 'Complément, hors diapositives : `new ObjectInputStream(...)` attend l’en-tête que l’autre côté envoie en créant son `ObjectOutputStream`. Crée toujours la sortie en premier.' }),
bug({ id: 'bug-udp-longueur', chap: 'sockets', titre: 'Des restes du message précédent', niveau: 2, section: '1.10',
  symptome: 'Le premier message est bon. Le deuxième, plus court, revient avec un morceau du premier.',
  fichiers: [f('Serveur.java', `
public class Serveur {
    public static void main(String[] args) throws Exception {
        DatagramSocket socket = new DatagramSocket(5000);
        byte[] buffer = new byte[11];
        while (true) {
            DatagramPacket p = new DatagramPacket(buffer, buffer.length);
            socket.receive(p);
            String nom = new String(p.getData());
            byte[] r = ("Bonjour " + nom).getBytes();
            socket.send(new DatagramPacket(r, r.length, p.getAddress(), p.getPort()));
        }
    }
}`)],
  caches: { 'Client.java': 'public class Client { public static void main(String[] a) throws Exception { DatagramSocket d = new DatagramSocket(); d.setSoTimeout(1500); for (String n : new String[] {"Abderrahmen", "Ali"}) { byte[] b = n.getBytes(); d.send(new DatagramPacket(b, b.length, InetAddress.getByName("localhost"), 5000)); DatagramPacket p = new DatagramPacket(new byte[99], 99); d.receive(p); System.out.println("[" + new String(p.getData(), 0, p.getLength()) + "]"); } } }' },
  patch: { 'Serveur.java': [['new String(p.getData())', 'new String(p.getData(), 0, p.getLength())']] },
  tests: [{ nom: 'Un nom long, puis un nom court', etapes: [srv('Serveur', { udp: 5000 }), cli('Client')], attendu: { client: ['[Bonjour Abderrahmen]', '[Bonjour Ali]'] } }],
  lecon: '`getData()` rend tout le tableau, `getLength()` dit combien d’octets viennent d’arriver.' }),
bug({ id: 'bug-udp-port', chap: 'sockets', titre: 'La réponse part au mauvais endroit', niveau: 2, section: '1.10',
  symptome: 'Le serveur reçoit et répond, mais le client ne voit jamais la réponse.',
  fichiers: [f('Serveur.java', `
public class Serveur {
    public static void main(String[] args) throws Exception {
        DatagramSocket socket = new DatagramSocket(5000);
        DatagramPacket p = new DatagramPacket(new byte[256], 256);
        socket.receive(p);
        System.out.println("reçu : " + new String(p.getData(), 0, p.getLength()));
        byte[] r = "bien reçu".getBytes();
        socket.send(new DatagramPacket(r, r.length, p.getAddress(), 5000));
    }
}`), f('Client.java', `
public class Client {
    public static void main(String[] args) throws Exception {
        DatagramSocket socket = new DatagramSocket();
        byte[] m = "allo".getBytes();
        socket.send(new DatagramPacket(m, m.length, InetAddress.getByName("localhost"), 5000));
        DatagramPacket p = new DatagramPacket(new byte[256], 256);
        socket.receive(p);
        System.out.println(new String(p.getData(), 0, p.getLength()));
    }
}`)],
  patch: { 'Serveur.java': [['p.getAddress(), 5000)', 'p.getAddress(), p.getPort())']] },
  tests: [{ nom: 'Le client reçoit la réponse', etapes: [srv('Serveur', { udp: 5000 }), cli('Client', { delai: 2500 })], attendu: { client: ['bien reçu'] } }],
  lecon: 'Le client a un port libre choisi au hasard. Il est écrit dans le paquet reçu : `p.getPort()`.' }),
bug({ id: 'bug-udp-tampon', chap: 'sockets', titre: 'Le message coupé', niveau: 1, section: '1.10',
  symptome: 'Le serveur affiche « LCS3- » au lieu de « LCS3-GLSI », sans aucune erreur.',
  fichiers: [f('Serveur.java', `
public class Serveur {
    public static void main(String[] args) throws Exception {
        DatagramSocket socket = new DatagramSocket(5000);
        DatagramPacket p = new DatagramPacket(new byte[5], 5);
        socket.receive(p);
        System.out.println("classe : " + new String(p.getData(), 0, p.getLength()));
    }
}`), f('Client.java', `
public class Client {
    public static void main(String[] args) throws Exception {
        DatagramSocket socket = new DatagramSocket();
        byte[] m = "LCS3-GLSI".getBytes();
        socket.send(new DatagramPacket(m, m.length, InetAddress.getByName("localhost"), 5000));
    }
}`)],
  patch: { 'Serveur.java': [['new byte[5], 5', 'new byte[1024], 1024']] },
  tests: [{ nom: 'Le message arrive entier', etapes: [srv('Serveur', { udp: 5000 }), cli('Client'), { pause: 200 }], attendu: { serveur: ['classe : LCS3-GLSI'] } }],
  lecon: 'En UDP, ce qui dépasse du tableau de réception est perdu, sans exception.' }),

bug({ id: 'bug-rmi-throws', chap: 'rmi', titre: 'L’interface incomplète', niveau: 1, section: '2.9',
  symptome: 'Tout compile. Le serveur s’arrête avec une ExportException.',
  fichiers: [f('MeteoInterface.java', HEURE_I.replace(' throws RemoteException', '')), f('MeteoImpl.java', HEURE_IMPL.replace('temps(String ville) throws RemoteException', 'temps(String ville)')), f('MeteoServer.java', METEO_S), f('MeteoClient.java', METEO_C)],
  patch: { 'MeteoInterface.java': [['temps(String ville)', 'temps(String ville) throws RemoteException']] }, tests: rmi(),
  lecon: 'Chaque méthode d’une interface `Remote` déclare `throws RemoteException`. L’erreur ne sort qu’à l’exécution.' }),
bug({ id: 'bug-rmi-cast', chap: 'rmi', titre: 'Le stub n’est pas l’objet', niveau: 1, section: '2.11',
  symptome: 'Le client trouve l’objet dans le registre, puis lève une ClassCastException.',
  fichiers: [f('MeteoInterface.java', HEURE_I), f('MeteoImpl.java', HEURE_IMPL), f('MeteoServer.java', METEO_S), f('MeteoClient.java', METEO_C.replace('MeteoInterface stub = (MeteoInterface)', 'MeteoImpl stub = (MeteoImpl)'))],
  patch: { 'MeteoClient.java': [['MeteoImpl stub = (MeteoImpl)', 'MeteoInterface stub = (MeteoInterface)']] }, tests: rmi(),
  lecon: 'Le client reçoit un stub qui implémente l’interface. L’implémentation ne quitte jamais le serveur.' }),
bug({ id: 'bug-rmi-nom', chap: 'rmi', titre: 'NotBoundException', niveau: 1, section: '2.11',
  symptome: 'Le serveur tourne, le registre répond, mais le client ne trouve rien.',
  fichiers: [f('MeteoInterface.java', HEURE_I), f('MeteoImpl.java', HEURE_IMPL), f('MeteoServer.java', METEO_S), f('MeteoClient.java', METEO_C.replace('/meteo"', '/Meteo"'))],
  patch: { 'MeteoClient.java': [['/Meteo"', '/meteo"']] }, tests: rmi(),
  lecon: 'Les noms d’un annuaire sont sensibles à la casse.' }),
bug({ id: 'bug-rmi-export', chap: 'rmi', titre: 'Un objet jamais exposé', niveau: 2, section: '2.9',
  symptome: 'Le serveur échoue au rebind : l’objet « ne peut pas être sérialisé ».',
  fichiers: [f('MeteoInterface.java', HEURE_I), f('MeteoImpl.java', HEURE_IMPL.replace('extends UnicastRemoteObject implements', 'implements').replace('{ super(); }', '{ }')), f('MeteoServer.java', METEO_S), f('MeteoClient.java', METEO_C)],
  patch: { 'MeteoImpl.java': [['class MeteoImpl implements', 'class MeteoImpl extends UnicastRemoteObject implements']] }, tests: rmi(),
  lecon: 'Deux façons d’exposer : hériter de `UnicastRemoteObject` (automatique), ou appeler `UnicastRemoteObject.exportObject(od, 0)`.' }),
bug({ id: 'bug-rmi-registre', chap: 'rmi', titre: 'Le registre fantôme', niveau: 1, section: '2.11',
  symptome: 'Le serveur s’arrête aussitôt : Connection refused.',
  fichiers: [f('MeteoInterface.java', HEURE_I), f('MeteoImpl.java', HEURE_IMPL), f('MeteoServer.java', METEO_S.replace('        LocateRegistry.createRegistry(1099);\n        MeteoImpl od = new MeteoImpl();\n        Naming.rebind("rmi://localhost:1099/meteo", od);', '        MeteoImpl od = new MeteoImpl();\n        Naming.rebind("rmi://localhost:1099/meteo", od);\n        LocateRegistry.createRegistry(1099);')), f('MeteoClient.java', METEO_C)],
  patch: { 'MeteoServer.java': [['        LocateRegistry.createRegistry(1099);\n', ''], ['        MeteoImpl od', '        LocateRegistry.createRegistry(1099);\n        MeteoImpl od']] }, tests: rmi(),
  lecon: 'L’ordre compte : d’abord l’annuaire, ensuite l’objet, enfin la publication.' }),

bug({ id: 'bug-idl', chap: 'corba', titre: 'Un contrat mal écrit', niveau: 1, section: '3.5',
  symptome: 'idlj refuse le fichier. Il y a quatre fautes.',
  fichiers: [f('Pile.idl', `
module pileModule {
    Interface IPileRemote {
        String charger(long pourcent);
    }
};`), f('PileImpl.java', PILE_IMPL), { nom: 'jndi.properties', src: JC }, f('PileServer.java', pileServer(LIGNES)), f('PileClient.java', PILE_CLIENT)],
  patch: { 'Pile.idl': [['Interface', 'interface'], ['String', 'string'], ['(long', '(in long'], ['    }\n};', '    };\n};']] }, tests: corba(PILE_OK),
  lecon: '`interface` et `string` en minuscules, `in` devant chaque paramètre, `;` après chaque accolade fermante.' }),
bug({ id: 'bug-corba-long', chap: 'corba', titre: 'Le piège numéro 1 du mapping', niveau: 1, section: '3.6',
  symptome: 'Le servant ne compile pas : « does not override abstract method ».',
  fichiers: [f('Pile.idl', PILE_IDL), f('PileImpl.java', PILE_IMPL.replace('int pourcent', 'long pourcent')), { nom: 'jndi.properties', src: JC }, f('PileServer.java', pileServer(LIGNES)), f('PileClient.java', PILE_CLIENT)],
  patch: { 'PileImpl.java': [['long pourcent', 'int pourcent']] }, tests: corba(PILE_OK),
  lecon: 'Le `long` d’IDL (32 bits) est un `int` en Java. Le `long` de Java s’écrit `long long` en IDL.' }),
bug({ id: 'bug-corba-activate', chap: 'corba', titre: 'Le serveur qui fait la sourde oreille', niveau: 2, section: '3.9',
  symptome: 'Le client trouve l’objet, appelle le service, et attend sans fin.',
  fichiers: [f('Pile.idl', PILE_IDL), f('PileImpl.java', PILE_IMPL), { nom: 'jndi.properties', src: JC }, f('PileServer.java', pileServer(LIGNES.filter((l) => !l.includes('activate')))), f('PileClient.java', PILE_CLIENT)],
  patch: { 'PileServer.java': [['        PileImpl od', '        rootPOA.the_POAManager().activate();\n        PileImpl od']] }, tests: corba(PILE_OK),
  lecon: 'Tant que le POAManager n’est pas activé, les requêtes restent en attente.' }),
bug({ id: 'bug-corba-servant', chap: 'corba', titre: 'L’annuaire refuse l’objet', niveau: 2, section: '3.9',
  symptome: 'Le serveur s’arrête sur ctx.rebind : « Only instances of org.omg.CORBA.Object can be bound ».',
  fichiers: [f('Pile.idl', PILE_IDL), f('PileImpl.java', PILE_IMPL), { nom: 'jndi.properties', src: JC }, f('PileServer.java', pileServer(LIGNES).replace('rootPOA.servant_to_reference(od)', 'od')), f('PileClient.java', PILE_CLIENT)],
  patch: { 'PileServer.java': [['rebind("PILE", od)', 'rebind("PILE", rootPOA.servant_to_reference(od))']] }, tests: corba(PILE_OK),
  lecon: 'L’annuaire stocke des références (IOR), pas des objets Java.' }),
bug({ id: 'bug-corba-run', chap: 'corba', titre: 'Le serveur pressé', niveau: 2, section: '3.9',
  symptome: 'Le serveur publie son objet, puis se termine. Le client échoue au premier appel.',
  fichiers: [f('Pile.idl', PILE_IDL), f('PileImpl.java', PILE_IMPL), { nom: 'jndi.properties', src: JC }, f('PileServer.java', pileServer(LIGNES.slice(0, -1))), f('PileClient.java', PILE_CLIENT)],
  patch: { 'PileServer.java': [['servant_to_reference(od));', 'servant_to_reference(od));\n        orb.run();']] }, tests: corba(PILE_OK),
  lecon: '`orb.run()` est la dernière instruction : elle bloque et attend les requêtes.' }),
bug({ id: 'bug-corba-jndi', chap: 'corba', titre: 'Le mauvais annuaire', niveau: 1, section: '4.4',
  symptome: 'Le serveur ne trouve pas son annuaire, qui tourne pourtant sur le port 900.',
  fichiers: [f('Pile.idl', PILE_IDL), f('PileImpl.java', PILE_IMPL), { nom: 'jndi.properties', src: `java.naming.factory.initial = com.sun.jndi.rmi.registry.RegistryContextFactory
java.naming.provider.url = rmi://localhost:1099
` }, f('PileServer.java', pileServer(LIGNES)), f('PileClient.java', PILE_CLIENT)],
  patch: { 'jndi.properties': [['com.sun.jndi.rmi.registry.RegistryContextFactory', 'com.sun.jndi.cosnaming.CNCtxFactory'], ['rmi://localhost:1099', 'iiop://localhost:900']] }, tests: corba(PILE_OK),
  lecon: 'Ce sont les intrus de l’annexe de janvier 2025 : `rmi` pour RMI, `cosnaming` et `iiop` pour CORBA.' }),
bug({ id: 'bug-corba-null', chap: 'corba', titre: 'Introuvable, et tout casse', niveau: 3, section: '3.11',
  symptome: 'Chercher un contact absent fait planter le client avec une exception CORBA.',
  fichiers: [f('Contacts.idl', `
module contactsModule {
    struct Contact {
        string nom;
        string tel;
    };
    interface IContactsRemote {
        Contact chercher(in string nom);
    };
};`), f('PileImpl.java', `
public class PileImpl extends IContactsRemotePOA {
    public Contact chercher(String nom) {
        if (nom.equals("Rim")) return new Contact("Rim", "22 333 444");
        return null;
    }
}`), { nom: 'jndi.properties', src: JC }, f('PileServer.java', pileServer(LIGNES)), f('PileClient.java', `
public class PileClient {
    public static void main(String[] args) throws Exception {
        Context ctx = new InitialContext();
        IContactsRemote stub = IContactsRemoteHelper.narrow((org.omg.CORBA.Object) ctx.lookup("PILE"));
        System.out.println(stub.chercher("Rim").tel);
        System.out.println("absent : " + stub.chercher("Sami").nom);
    }
}`)],
  patch: { 'PileImpl.java': [['return null;', 'return new Contact("inconnu", "");']] }, tests: corba({ client: ['22 333 444', 'absent :'] }),
  lecon: 'Une struct ou une string IDL ne vaut jamais `null`. On renvoie un objet « inconnu », avec tous ses champs remplis.' }),

bug({ id: 'bug-jms-start', chap: 'jms', titre: 'La boîte aux lettres fermée', niveau: 1, section: '5.4',
  symptome: 'Le message est bien dans la file, mais le récepteur attend sans fin.',
  fichiers: [f('Emetteur.java', `
public class Emetteur {
    public static void main(String[] args) throws Exception {
        Context ctx = new InitialContext();
        Connection cx = ((ConnectionFactory) ctx.lookup("ConnectionFactory")).createConnection();
        Session session = cx.createSession(false, Session.AUTO_ACKNOWLEDGE);
        session.createProducer((Destination) ctx.lookup("fileRobot")).send(session.createTextMessage("tourne à gauche"));
        cx.close();
    }
}`), f('Recepteur.java', `
public class Recepteur {
    public static void main(String[] args) throws Exception {
        Context ctx = new InitialContext();
        Connection cx = ((ConnectionFactory) ctx.lookup("ConnectionFactory")).createConnection();
        Session session = cx.createSession(false, Session.AUTO_ACKNOWLEDGE);
        MessageConsumer c = session.createConsumer((Destination) ctx.lookup("fileRobot"));
        System.out.println(((TextMessage) c.receive()).getText());
        cx.close();
    }
}`)],
  patch: { 'Recepteur.java': [['        System.out.println(((', '        cx.start();\n        System.out.println(((']] },
  tests: [{ nom: 'Le récepteur lit l’ordre', etapes: [courtier, { id: 'emetteur', main: 'Emetteur', fin: true, delai: 6000 }, { id: 'recepteur', main: 'Recepteur', fin: true, delai: 3000 }], attendu: { recepteur: ['tourne à gauche'] } }],
  lecon: 'Pour recevoir, la connexion doit être démarrée : `connexion.start()`.' }),
];
