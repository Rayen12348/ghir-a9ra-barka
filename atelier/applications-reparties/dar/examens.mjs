// Le sujet de janvier 2025 et quatre sujets d'entraînement, avec leur barème.
// Critères de code : motifs testés sur le code « serré » (sans commentaire ni espace inutile). Critères de commentaire : sur le texte sans accents.
const c = (p, nom, re) => ({ p, nom, re });
const ins = (p, but, re, com, code, comRe) => ({ p, but, re, com, code, comRe });
const jndi = (n, techno, p = 0.25) => ({ id: 'e' + n, type: 'jndi', titre: `Étape ${n} : Préparation du fichier JNDI : jndi.properties`, fichier: 'jndi.properties', lignes: 3, points: p * 2,
  criteres: techno === 'corba' ? [c(p, 'la fabrique de CORBA : CNCtxFactory', /java\.naming\.factory\.initial ?[=:] ?com\.sun\.jndi\.cosnaming\.CNCtxFactory/), c(p, 'l’URL iiop://localhost:900', /java\.naming\.provider\.url ?[=:] ?iiop:\/\/localhost:900/)] : [c(p, 'la fabrique de RMI : RegistryContextFactory', /java\.naming\.factory\.initial ?[=:] ?com\.sun\.jndi\.rmi\.registry\.RegistryContextFactory/), c(p, 'l’URL rmi://localhost:1099', /java\.naming\.provider\.url ?[=:] ?rmi:\/\/localhost(:1099)?/)],
  modele: techno === 'corba' ? 'java.naming.factory.initial = com.sun.jndi.cosnaming.CNCtxFactory\njava.naming.provider.url = iiop://localhost:900' : 'java.naming.factory.initial = com.sun.jndi.rmi.registry.RegistryContextFactory\njava.naming.provider.url = rmi://localhost:1099' });
const titreEtape = (n, but, re, p = 0.25) => ({ but, re, p, n });
const ETAPE_IDL = (n) => titreEtape(n, 'écrire le fichier IDL, le contrat entre client et serveur', /\bidl\b|contrat|interface/);
const ETAPE_COMP = (n) => titreEtape(n, 'compiler l’IDL pour générer le stub, le skeleton et les classes utilitaires', /compil|gener|idlj|stub/);
const ETAPE_SERV = (n) => titreEtape(n, 'implémenter l’objet distant (le servant)', /implement|servant|objet distant/);
const commande = (n, f) => ({ id: 'e' + n, type: 'commande', titreLibre: ETAPE_COMP(n), lignes: 1, points: 0.25, criteres: [c(0.25, 'idlj, avec -fall, sur le fichier .idl', /idlj .*(-f ?all).*\.idl/)], modele: `idlj -fall -v ${f}` });
const serveurCorba = (n, X, nom, p) => ({ id: 'e' + n, type: 'instructions', titre: `Étape ${n} : Implémentation du serveur`, fichier: `${X}Server.java`, points: p * 7,
  ossature: [`public class ${X}Server {`, '    public static void main(String[] args) throws Exception {', 1, 2, 3, 4, 5, 6, 7, '    }', '}'],
  instructions: [
    ins(p, 'initialiser l’ORB', /ORB \w+=(org\.omg\.CORBA\.)?ORB\.init\(\w+,null\)/, 'initialiser l’ORB', 'ORB orb = ORB.init(args, null);', /\borb\b|bus/),
    ins(p, 'récupérer le POA racine', /POA \w+=(POA)?POAHelper\.narrow\(\w+\.resolve_initial_references\("RootPOA"\)\)/, 'récupérer la référence de l’adaptateur d’objets racine (RootPOA)', 'POA rootPOA = POAHelper.narrow(orb.resolve_initial_references("RootPOA"));', /poa|adaptateur/),
    ins(p, 'activer le POAManager', /\w+\.the_POAManager\(\)\.activate\(\)/, 'activer le POAManager, pour accepter les requêtes', 'rootPOA.the_POAManager().activate();', /activ|demarr/),
    ins(p, 'créer l’objet distant', /\w+ \w+=new \w+\(.*\)/, 'créer l’objet distant (le servant)', `${X}Impl od = new ${X}Impl();`, /(cre|instanci).*(objet|servant|instance|impl|robot|lampe|colis)|servant|objet distant/),
    ins(p, 'se connecter à l’annuaire', /(Context|InitialContext) \w+=new InitialContext\(\)/, 'se connecter à l’annuaire, avec jndi.properties', 'Context ctx = new InitialContext();', /annuaire|jndi|contexte|nommage/),
    ins(p, 'publier la référence du servant', /\w+\.re?bind\("[^"]+",\w+\.servant_to_reference\(\w+\)\)/, `enregistrer la référence du servant dans l’annuaire, sous le nom "${nom}"`, `ctx.rebind("${nom}", rootPOA.servant_to_reference(od));`, /enregistr|publi|inscri|associ|annuaire|reference|stock/),
    ins(p, 'attendre les requêtes', /\w+\.run\(\)/, 'mettre l’ORB en attente des requêtes', 'orb.run();', /attent|attend|ecout|requete|lanc|demarr/)] });
const clientCorba = (n, X, I, nom, p, appel, titre = '') => ({ id: 'e' + n, type: 'instructions', titre: `Étape ${n} : Implémentation du client${titre}`, fichier: `${X}Client.java`, points: p * 4,
  ossature: [`public class ${X}Client {`, '    public static void main(String[] args) throws Exception {', 1, 2, 3, 4, '    }', '}'],
  instructions: [
    ins(p, 'se connecter à l’annuaire', /(Context|InitialContext) \w+=new InitialContext\(\)/, 'se connecter à l’annuaire (jndi.properties)', 'Context ctx = new InitialContext();', /annuaire|jndi|contexte|nommage/),
    ins(p, 'chercher la référence par son nom', /\w+\.lookup\("[^"]+"\)/, 'récupérer la référence de l’objet distant par son nom', `java.lang.Object ref = ctx.lookup("${nom}");`, /reference|cherch|recuper|nom|local/),
    ins(p, 'convertir la référence : le stub', /\w+ \w+=\w+Helper\.narrow\(\(org\.omg\.CORBA\.Object\)\w+(\.lookup\("[^"]+"\))?\)/, 'convertir la référence vers son type : on obtient le stub', `${I} stub = ${I}Helper.narrow((org.omg.CORBA.Object) ref);`, /conver|cast|stub|souche|type/),
    ins(p, appel.but, appel.re, appel.com, appel.code, /appel|invo|affich|service|distant|execut/)] });
const corba = { annuaire: true, serveur: { corba: 900 } };
const P2 = (schema, t1, t2, tab) => [{ type: 'schema', id: schema, points: 3.75 }, { type: 'texte', id: t1, points: 0.5 }, { type: 'texte', id: t2, points: 1.5 }, { type: 'tableau', id: tab, points: 3.25 }];
const CONSIGNE = 'Complète le code de chaque étape par des **instructions**, et donne leur utilité par des **commentaires**. Les importations ne sont pas demandées. Utilise des noms conventionnels (XImpl, IXRemote). L’annexe peut contenir des lignes **inutiles** pour ce sujet.';

export const examens = [
{ id: 'janvier-2025', titre: 'Janvier 2025', sous: 'Remote Robot Move', officiel: true, techno: 'CORBA',
  cartouche: { 'Épreuve': 'Développement d’applications réparties', Date: '10/01/2025, semestre 1', Classe: 'LCS3, parcours GLSI', 'Durée': '1 h 30', Documents: 'non autorisés' },
  enonce: `Nous souhaitons développer une application client/serveur multi-langages et multi-plateformes dans laquelle le client veut déplacer un robot à distance. À chaque déplacement, le serveur offre un service distant qui renvoie un message décrivant ce déplacement.

Par exemple, le client appelle le service de déplacement avec x = -5 et y = 10. Le serveur lui retourne le message : "le robot est bien déplacé à x=-5 et y=10".

Voici une annexe de quelques parties des instructions qui peuvent éventuellement vous aider à implémenter cette application. Pour chaque étape, complétez le code par des **instructions** ainsi que leurs utilités via des **commentaires**. Vous n'êtes pas demandés d'ajouter les importations des packages. Veuillez utiliser des noms des classes/interfaces conventionnels (XImpl, IXRemote).`,
  annexe: `..........POAHelper.narrow(orb.resolve_initial_references("RootPOA"));
..........servant_to_reference(od);
..........the_POAManager().activate();
..........ORB.init(args,null) ;
..........narrow((org.omg.CORBA.Object) ref);
java.naming.factory.initial = com.sun.jndi.rmi.registry.RegistryContextFactory
java.naming.provider.url = rmi://localhost:1099
java.naming.factory.initial = com.sun.jndi.cosnaming.CNCtxFactory
java.naming.provider.url = iiop://localhost:900
module nomModule {
      interface nomInterface {
            float monService(in float param);};
 };`,
  etapes: [
    { id: 'e1', type: 'code', langue: 'idl', titreLibre: ETAPE_IDL(1), lignes: 6, points: 0.5, criteres: [c(0.1, 'un module', /module \w+\{/), c(0.1, 'une interface', /interface \w+\{/), c(0.2, 'un service qui renvoie une string, avec deux « in long »', /string \w+\(in long \w+,in long \w+\);/), c(0.1, 'les « }; » de fermeture', /\};\};?$/)], modele: 'module robotModule {\n    interface IRobotRemote {\n        string deplacer(in long x, in long y);   // renvoie un message\n    };\n};' },
    commande(2, 'Robot.idl'),
    { id: 'e3', type: 'code', langue: 'java', titreLibre: ETAPE_SERV(3), lignes: 7, points: 0.75, criteres: [c(0.25, 'hérite du squelette généré (…POA)', /class \w+ extends \w+POA\{/), c(0.25, 'la méthode publique, avec des int', /public String \w+\(int \w+,int \w+\)/), c(0.25, 'renvoie le message demandé', /return"?.*le robot est bien d.plac. . x="?\+\w+\+" et y="\+\w+;/)], modele: 'public class RobotImpl extends IRobotRemotePOA {   // hérite du squelette\n    public String deplacer(int x, int y) {          // long en IDL = int en Java\n        return "le robot est bien déplacé à x=" + x + " et y=" + y;\n    }\n}' },
    jndi(4, 'corba'),
    serveurCorba(5, 'Robot', 'RB', 0.75),
    clientCorba(6, 'Robot', 'IRobotRemote', 'RB', 0.75, { but: 'appeler le service et afficher', re: /\w+\.\w+\(-5,10\)/, com: 'appeler le service distant et afficher le message', code: 'System.out.println(stub.deplacer(-5, 10));' })],
  execution: { ...corba, serveurMain: 'RobotServer', clientMain: 'RobotClient', attendu: ['le robot est bien déplacé à x=-5 et y=10'] },
  partie2: P2('jms', 'orb', 'socket-modes', 'rmi-corba'),
  lecture: '« Multi-langages et multi-plateformes » : c’est **CORBA**. Les deux lignes `rmi://` de l’annexe sont des **intrus**.' },

{ id: 'sujet-1', titre: 'Sujet 1', sous: 'La lampe à distance', techno: 'CORBA',
  enonce: `On veut commander l'éclairage d'une maison depuis des clients écrits dans des **langages différents** et installés sur des **plateformes différentes**. Le serveur offre deux services :

- **régler** la lampe d'une pièce à une intensité entière, de 0 à 100. Pour la pièce « salon » et l'intensité 70, le client reçoit le message : "la lampe salon est à 70 %" ;
- dire si la lampe d'une pièce **est allumée** (intensité supérieure à 0), par vrai ou faux.

${CONSIGNE}`,
  annexe: `..........resolve_initial_references("RootPOA")
..........servant_to_reference(od);
..........run();
..........LocateRegistry.createRegistry(1099);
..........narrow((org.omg.CORBA.Object) ref);
java.naming.factory.initial = com.sun.jndi.cosnaming.CNCtxFactory
java.naming.provider.url = iiop://localhost:900
java.naming.factory.initial = com.sun.jndi.rmi.registry.RegistryContextFactory
java.naming.provider.url = rmi://localhost:1099`,
  etapes: [
    { id: 'e1', type: 'code', langue: 'idl', titreLibre: ETAPE_IDL(1), lignes: 7, points: 0.5, criteres: [c(0.1, 'module et interface', /module \w+\{interface \w+\{/), c(0.2, 'régler : string, avec (in string, in long)', /string \w+\(in string \w+,in long \w+\);/), c(0.2, 'est allumée : boolean, avec (in string)', /boolean \w+\(in string \w+\);/)], modele: 'module lampeModule {\n    interface ILampeRemote {\n        string regler(in string piece, in long intensite);   // renvoie un message\n        boolean estAllumee(in string piece);                 // vrai ou faux\n    };\n};' },
    commande(2, 'Lampe.idl'),
    { id: 'e3', type: 'code', langue: 'java', titreLibre: ETAPE_SERV(3), lignes: 11, points: 0.75, criteres: [c(0.25, 'hérite du squelette (…POA)', /class \w+ extends \w+POA\{/), c(0.25, 'régler : (String, int), renvoie le message', /public String \w+\(String \w+,int \w+\)\{.*return/), c(0.25, 'est allumée : boolean, compare à 0', /public boolean \w+\(String \w+\)\{.*(>0|!=0)/)], modele: 'public class LampeImpl extends ILampeRemotePOA {              // hérite du squelette\n    private Map<String, Integer> lampes = new HashMap<>();    // pièce -> intensité\n    public String regler(String piece, int intensite) {       // long IDL = int Java\n        lampes.put(piece, intensite);\n        return "la lampe " + piece + " est à " + intensite + " %";\n    }\n    public boolean estAllumee(String piece) {\n        return lampes.containsKey(piece) && lampes.get(piece) > 0;\n    }\n}' },
    jndi(4, 'corba'),
    serveurCorba(5, 'Lampe', 'LAMPE', 0.75),
    clientCorba(6, 'Lampe', 'ILampeRemote', 'LAMPE', 0.75, { but: 'appeler les deux services', re: /\w+\.\w+\("salon",70\)/, com: 'appeler les services distants et afficher les résultats', code: 'System.out.println(stub.regler("salon", 70));\nSystem.out.println(stub.estAllumee("salon"));' }, ' (salon à 70, puis « est-elle allumée ? »)')],
  execution: { ...corba, serveurMain: 'LampeServer', clientMain: 'LampeClient', attendu: ['la lampe salon est à 70 %', 'true'] },
  partie2: P2('corba', 'idl', 'objet-servant-ior', 'tcp-udp'),
  lecture: '« Langages différents, plateformes différentes » : **CORBA**. Les intrus sont `LocateRegistry` et les deux lignes `rmi`.' },

{ id: 'sujet-2', titre: 'Sujet 2', sous: 'La bibliothèque', techno: 'RMI avec JNDI',
  enonce: `Une bibliothèque veut permettre à ses postes, **tous programmés en Java**, de réserver un livre en appelant une méthode d'un objet distant. L'objet est retrouvé par son nom dans un annuaire, à travers l'**API JNDI**.

Par exemple, le client réserve le livre « Germinal » pour 7 jours. Le serveur lui retourne : "Germinal est réservé pour 7 jours". Si la durée dépasse 15 jours, il retourne : "durée refusée : 15 jours au maximum".

${CONSIGNE}`,
  annexe: `..........createRegistry(1099);
..........extends UnicastRemoteObject..........
..........rebind("BIB", od);
..........the_POAManager().activate();
..........throws RemoteException..........
java.naming.factory.initial = com.sun.jndi.cosnaming.CNCtxFactory
java.naming.provider.url = iiop://localhost:900
java.naming.factory.initial = com.sun.jndi.rmi.registry.RegistryContextFactory
java.naming.provider.url = rmi://localhost:1099`,
  etapes: [
    { id: 'e1', type: 'code', langue: 'java', titreLibre: titreEtape(1, 'écrire l’interface distante, le contrat', /interface|contrat/), lignes: 4, points: 1, criteres: [c(0.4, 'l’interface étend Remote', /interface \w+ extends (java\.rmi\.)?Remote\{/), c(0.3, 'String …(String, int)', /String \w+\(String \w+,int \w+\)/), c(0.3, 'throws RemoteException', /throws (java\.rmi\.)?RemoteException/)], modele: 'public interface IBiblioRemote extends Remote {                        // objet distant\n    String reserver(String titre, int jours) throws RemoteException;   // panne possible\n}' },
    { id: 'e2', type: 'code', langue: 'java', titreLibre: titreEtape(2, 'implémenter l’objet distant', /implement|objet distant|classe/), lignes: 11, points: 1.5, criteres: [c(0.4, 'extends UnicastRemoteObject', /extends UnicastRemoteObject/), c(0.3, 'implements l’interface', /implements \w+/), c(0.4, 'constructeur avec throws RemoteException', /public \w+\(\)throws RemoteException/), c(0.4, 'la règle des 15 jours et les deux messages', />15|>=16|<=15|<16/)], modele: 'public class BiblioImpl extends UnicastRemoteObject implements IBiblioRemote {\n    public BiblioImpl() throws RemoteException {          // constructeur obligatoire\n        super();                                          // exporte l\'objet\n    }\n    public String reserver(String titre, int jours) throws RemoteException {\n        if (jours > 15) return "durée refusée : 15 jours au maximum";\n        return titre + " est réservé pour " + jours + " jours";\n    }\n}' },
    jndi(3, 'rmi'),
    { id: 'e4', type: 'instructions', titre: 'Étape 4 : Implémentation du serveur', fichier: 'BiblioServer.java', points: 4, ossature: ['public class BiblioServer {', '    public static void main(String[] args) throws Exception {', 1, 2, 3, 4, '    }', '}'], instructions: [
      ins(1, 'démarrer le registre', /LocateRegistry\.createRegistry\(1099\)/, 'démarrer l’annuaire (registre RMI) sur le port 1099', 'LocateRegistry.createRegistry(1099);', /regist|annuaire|1099/),
      ins(1, 'créer l’objet distant', /\w+ \w+=new \w+\(\)/, 'créer l’objet distant', 'BiblioImpl od = new BiblioImpl();', /(cre|instanci|expos).*(objet|instance|impl|biblio)|objet distant/),
      ins(1, 'se connecter à l’annuaire', /(Context|InitialContext) \w+=new InitialContext\(\)/, 'se connecter à l’annuaire, avec jndi.properties', 'Context ctx = new InitialContext();', /annuaire|jndi|contexte|nommage/),
      ins(1, 'enregistrer l’objet', /\w+\.re?bind\("BIB",\w+\)/, 'enregistrer l’objet sous le nom "BIB"', 'ctx.rebind("BIB", od);', /enregistr|publi|inscri|associ|nom|annuaire/)] },
    { id: 'e5', type: 'instructions', titre: 'Étape 5 : Implémentation du client', fichier: 'BiblioClient.java', points: 3, ossature: ['public class BiblioClient {', '    public static void main(String[] args) throws Exception {', 1, 2, 3, '    }', '}'], instructions: [
      ins(1, 'se connecter à l’annuaire', /(Context|InitialContext) \w+=new InitialContext\(\)/, 'se connecter à l’annuaire', 'Context ctx = new InitialContext();', /annuaire|jndi|contexte|nommage/),
      ins(1, 'chercher l’objet et le caster', /I?\w+ \w+=\(\w+\)\w+\.lookup\("BIB"\)/, 'chercher l’objet par son nom ; on obtient le stub, casté vers l’interface', 'IBiblioRemote stub = (IBiblioRemote) ctx.lookup("BIB");', /cherch|recuper|stub|reference|nom|cast|local/),
      ins(1, 'appeler la méthode distante', /\w+\.\w+\("Germinal",7\)/, 'appeler la méthode distante', 'System.out.println(stub.reserver("Germinal", 7));', /appel|invo|affich|distant|reserv/)] },
    { id: 'e6', type: 'reponse', titre: 'Étape 6 : Quels fichiers faut-il copier dans le projet du client ?', lignes: 2, points: 0.5, cles: [{ nom: 'l’interface', re: /interface|ibiblioremote/, p: 1 }, { nom: 'jndi.properties', re: /jndi/, p: 1 }], modele: 'L’**interface** `IBiblioRemote` et le fichier `jndi.properties`. **Jamais** `BiblioImpl`.' }],
  execution: { serveur: { rmi: 1099 }, serveurMain: 'BiblioServer', clientMain: 'BiblioClient', attendu: ['Germinal est réservé pour 7 jours'] },
  partie2: P2('rmi', 'middleware', 'familles-middleware', 'nommage-annuaire'),
  lecture: '« Tous programmés en Java » et « méthode d’un objet distant » : **RMI**. L’annuaire est le registre RMI, atteint par JNDI. Les intrus sont le POAManager et les deux lignes CORBA.' },

{ id: 'sujet-3', titre: 'Sujet 3', sous: 'La mention', techno: 'Sockets TCP',
  enonce: `Un client envoie au serveur un **objet** \`Etudiant\` (un nom et une moyenne). Le serveur lui répond par une **ligne de texte** qui donne la mention, puis la conversation se termine. Le serveur écoute sur le port **2027** et doit pouvoir servir **plusieurs clients en même temps**.

Par exemple, pour l'étudiante Amira et la moyenne 14,5, le client affiche : "Amira : Bien". Barème des mentions : 16 Très bien, 14 Bien, 12 Assez bien, 10 Passable, en dessous Ajourné. La méthode \`static String mention(double m)\` est **déjà écrite** dans \`Conversation\`.

${CONSIGNE}`,
  annexe: `..........accept();
..........(Etudiant) ..........readObject();
..........writeObject(..........);
..........new DatagramPacket(..........);
..........new PrintWriter(.........., true);
..........new BufferedReader(new InputStreamReader(..........));
..........receive(..........);
..........start();`,
  etapes: [
    { id: 'e1', type: 'code', langue: 'java', titre: 'Étape 1 : La classe Etudiant', lignes: 8, points: 1, criteres: [c(0.4, 'implements Serializable', /class Etudiant implements (java\.io\.)?Serializable/), c(0.3, 'un nom (String) et une moyenne (double)', /String \w+;.*(double|float) \w+;|(double|float) \w+;.*String \w+;/), c(0.3, 'un constructeur', /Etudiant\(\w+ \w+,\w+ \w+\)\{/)], modele: 'public class Etudiant implements Serializable {     // peut voyager sur le réseau\n    String nom;\n    double moyenne;\n    public Etudiant(String nom, double moyenne) {\n        this.nom = nom;\n        this.moyenne = moyenne;\n    }\n}' },
    { id: 'e2', type: 'instructions', titre: 'Étape 2 : Implémentation du serveur', fichier: 'MentionServer.java', points: 3, ossature: ['public class MentionServer {', '    public static void main(String[] args) throws Exception {', 1, '        while (true) {', 2, 3, '        }', '    }', '}'], instructions: [
      ins(1, 'ouvrir la socket d’écoute', /ServerSocket \w+=new ServerSocket\(2027\)/, 'ouvrir la socket d’écoute sur le port 2027', 'ServerSocket ss = new ServerSocket(2027);', /ecout|port|2027|socket/),
      ins(1, 'attendre un client', /Socket \w+=\w+\.accept\(\)/, 'attendre un client : accept() renvoie la socket de service', 'Socket s = ss.accept();', /attend|attent|accept|client|connexion/),
      ins(1, 'confier le client à un thread', /new Conversation\(\w+\)\.start\(\)|Conversation \w+=new Conversation\(\w+\);\w+\.start\(\)/, 'confier ce client à un nouveau thread, pour accueillir le suivant', 'new Conversation(s).start();', /thread|parallele|suivant|plusieurs|meme temps/)] },
    { id: 'e3', type: 'instructions', titre: 'Étape 3 : Implémentation du thread', fichier: 'Conversation.java', points: 3, ossature: ['public class Conversation extends Thread {', '    private Socket s;', '    public Conversation(Socket s) { this.s = s; }', '    public void run() {', '        try {', 1, 2, 3, 4, '            s.close();', '        } catch (Exception e) { e.printStackTrace(); }', '    }', '    static String mention(double m) {   // donnée par le sujet', '        return m >= 16 ? "Très bien" : m >= 14 ? "Bien" : m >= 12 ? "Assez bien" : m >= 10 ? "Passable" : "Ajourné";', '    }', '}'], instructions: [
      ins(0.75, 'préparer la lecture d’objets', /ObjectInputStream \w+=new ObjectInputStream\(\w+\.getInputStream\(\)\)/, 'préparer la lecture d’objets', 'ObjectInputStream ois = new ObjectInputStream(s.getInputStream());', /lect|lire|recev|flux|entree|objet/),
      ins(0.75, 'lire l’étudiant', /Etudiant \w+=\(Etudiant\)\w+\.readObject\(\)/, 'lire l’objet et le caster (désérialisation)', 'Etudiant e = (Etudiant) ois.readObject();', /lire|recev|recup|deseriali|cast|lect/),
      ins(0.75, 'préparer l’envoi de texte', /PrintWriter \w+=new PrintWriter\(\w+\.getOutputStream\(\),true\)/, 'préparer l’envoi de texte ; true = envoi immédiat', 'PrintWriter pw = new PrintWriter(s.getOutputStream(), true);', /envo|ecri|sortie|flux|texte/),
      ins(0.75, 'envoyer la mention', /\w+\.println\(.*mention\(.*\)\)/, 'envoyer la réponse', 'pw.println(e.nom + " : " + mention(e.moyenne));', /envo|repon|mention/)] },
    { id: 'e4', type: 'instructions', titre: 'Étape 4 : Implémentation du client', fichier: 'MentionClient.java', points: 3, ossature: ['public class MentionClient {', '    public static void main(String[] args) throws Exception {', 1, 2, 3, 4, '    }', '}'], instructions: [
      ins(0.75, 'se connecter', /Socket \w+=new Socket\(.+,2027\)/, 'se connecter au serveur (adresse, port)', 'Socket s = new Socket("localhost", 2027);', /connect|connexion|socket|serveur/),
      ins(0.75, 'envoyer l’étudiant', /writeObject\(.*\)/, 'sérialiser et envoyer l’étudiant', 'new ObjectOutputStream(s.getOutputStream()).writeObject(new Etudiant("Amira", 14.5));', /envo|seriali|ecri/),
      ins(0.75, 'préparer la lecture', /BufferedReader \w+=new BufferedReader\(new InputStreamReader\(\w+\.getInputStream\(\)\)\)/, 'préparer la lecture de texte', 'BufferedReader br = new BufferedReader(new InputStreamReader(s.getInputStream()));', /lect|lire|recev|flux|entree|texte/),
      ins(0.75, 'lire et afficher', /\w+\.readLine\(\)/, 'attendre la réponse et l’afficher', 'System.out.println(br.readLine());', /repon|affich|lire|recev|attend/)] },
    { id: 'e5', type: 'reponse', titre: 'Étape 5 : Dans quel ordre lance-t-on les programmes, et pourquoi ?', lignes: 2, points: 0.5, cles: [{ nom: 'le serveur d’abord', re: /serveur.{0,40}(abord|premier|avant|puis|ensuite)/, p: 1 }, { nom: 'sinon ConnectException (connexion refusée)', re: /connect|refus|personne|ecout|port/, p: 1 }], modele: 'Le **serveur d’abord**. Sinon le client lève une `ConnectException: Connection refused`, car personne n’écoute sur le port.' },
    { id: 'e6', type: 'reponse', titre: 'Étape 6 : Quelle erreur obtient-on si Etudiant n’implémente pas Serializable ? De quel côté ?', lignes: 2, points: 0.5, cles: [{ nom: 'NotSerializableException', re: /notserializable/, p: 1 }, { nom: 'à l’exécution, côté client', re: /client/, p: 1 }], modele: 'Une **`NotSerializableException`**, à l’**exécution**, du côté du **client**, sur `writeObject`. Le programme compile sans erreur.' }],
  execution: { serveur: { tcp: 2027 }, serveurMain: 'MentionServer', clientMain: 'MentionClient', attendu: ['Amira : Bien'] },
  partie2: P2('tiers', 'serialisation', 'threads', 'rpc-rmi'),
  lecture: 'Le client envoie un **objet** (`ObjectOutputStream`), le serveur répond par du **texte** (`PrintWriter`). Chaque flux d’un côté a son jumeau de l’autre. Les intrus sont `DatagramPacket` et `receive`, qui sont en UDP.' },

{ id: 'sujet-4', titre: 'Sujet 4', sous: 'Le suivi de colis', techno: 'CORBA, struct et tableau',
  enonce: `Une société de livraison veut suivre ses colis depuis des applications écrites en **Java et en C++**. Un colis a un **numéro** (entier), une **ville** et un **poids** (réel). Le serveur offre trois services :

- **déposer** un colis : le client reçoit "colis 12 enregistré à Mahdia" ;
- **chercher** un colis par son numéro. S'il n'existe pas, le serveur renvoie un colis de numéro 0 et de ville "inconnu" ;
- **lister** tous les colis.

${CONSIGNE}`,
  annexe: `..........typedef sequence<..........> ..........;
..........toArray(new Colis[0]);
..........servant_to_reference(od);
..........extends UnicastRemoteObject..........
..........narrow((org.omg.CORBA.Object) ref);
java.naming.factory.initial = com.sun.jndi.cosnaming.CNCtxFactory
java.naming.provider.url = iiop://localhost:900
java.naming.provider.url = rmi://localhost:1099`,
  etapes: [
    { id: 'e1', type: 'code', langue: 'idl', titreLibre: ETAPE_IDL(1), lignes: 14, points: 1.5, criteres: [c(0.5, 'la struct Colis : long, string, double', /struct \w+\{long \w+;string \w+;(double|float) \w+;\};/), c(0.3, 'typedef sequence<Colis>', /typedef sequence<\w+>\w+;|typedef sequence<\w+> \w+;/), c(0.2, 'déposer : string, (in Colis)', /string \w+\(in \w+ \w+\);/), c(0.25, 'chercher : Colis, (in long)', /\w+ \w+\(in long \w+\);/), c(0.25, 'lister : sans paramètre', /\w+ \w+\(\);/)], modele: 'module colisModule {\n    struct Colis {                          // une structure : seulement des données\n        long numero;\n        string ville;\n        double poids;\n    };\n    typedef sequence<Colis> tabColis;       // un tableau de taille variable\n    interface IColisRemote {\n        string deposer(in Colis c);\n        Colis chercher(in long numero);\n        tabColis lister();\n    };\n};' },
    commande(2, 'Colis.idl'),
    { id: 'e2b', type: 'reponse', titre: 'Cite quatre fichiers générés pour l’interface, avec leur rôle :', lignes: 4, points: 1, cles: [{ nom: 'la souche : _…Stub', re: /stub/, p: 1 }, { nom: 'le squelette : …POA', re: /poa/, p: 1 }, { nom: 'Helper : narrow, conversion', re: /helper/, p: 1 }, { nom: 'Operations, Holder ou l’interface Java', re: /operations|holder|interface/, p: 1 }], modele: '`_IColisRemoteStub` : la **souche**, côté client. `IColisRemotePOA` : le **squelette**, dont hérite le servant. `IColisRemoteHelper` : la conversion, `narrow`. `IColisRemoteOperations` : les **méthodes** de l’interface.\n\nAutres réponses justes : `IColisRemote` et `IColisRemoteHolder` (paramètres `out` et `inout`).' },
    { id: 'e3', type: 'code', langue: 'java', titreLibre: ETAPE_SERV(3), lignes: 16, points: 1.5, criteres: [c(0.3, 'hérite du squelette (…POA)', /class \w+ extends \w+POA\{/), c(0.4, 'déposer : String, (Colis)', /public String \w+\(\w+ \w+\)/), c(0.4, 'chercher : (int), jamais null', /public \w+ \w+\(int \w+\)\{(?!.*return null).*inconnu/), c(0.4, 'lister : renvoie un tableau Colis[]', /public \w+\[\] ?\w+\(\)/)], modele: 'public class ColisImpl extends IColisRemotePOA {\n    private Map<Integer, Colis> colis = new LinkedHashMap<>();\n    public String deposer(Colis c) {\n        colis.put(c.numero, c);                        // champs publics, sans getter\n        return "colis " + c.numero + " enregistré à " + c.ville;\n    }\n    public Colis chercher(int numero) {\n        Colis c = colis.get(numero);\n        return c != null ? c : new Colis(0, "inconnu", 0);     // jamais null en CORBA\n    }\n    public Colis[] lister() {                          // sequence IDL = tableau Java\n        return colis.values().toArray(new Colis[0]);\n    }\n}' },
    jndi(4, 'corba'),
    serveurCorba(5, 'Colis', 'COLIS', 0.5),
    clientCorba(6, 'Colis', 'IColisRemote', 'COLIS', 0.5, { but: 'déposer, puis parcourir la liste', re: /\w+\.\w+\(new \w+\(12,"Mahdia",.*\)\).*for\(/, com: 'appeler les services distants et afficher', code: 'System.out.println(stub.deposer(new Colis(12, "Mahdia", 2.5)));\nfor (Colis c : stub.lister()) System.out.println(c.ville);' }, ' (déposer le colis 12, puis afficher la ville de tous les colis)')],
  execution: { ...corba, serveurMain: 'ColisServer', clientMain: 'ColisClient', attendu: ['colis 12 enregistré à Mahdia', 'Mahdia'] },
  partie2: P2('jmsmodes', 'jndi', 'operations-jndi', 'rmi-jms'),
  lecture: '« Java et C++ » : **CORBA**. Une seule fabrique est donnée, mais deux URL : il faut celle qui va avec, `iiop`. L’intrus de code est `UnicastRemoteObject`.' },
];
