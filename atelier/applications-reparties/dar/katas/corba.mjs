import { srv, cli, annuaire } from '../format.mjs';

const JNDI = `
#§ quelle implémentation d'annuaire ? où se trouve-t-il ?
java.naming.factory.initial = com.sun.jndi.⟦cosnaming.CNCtxFactory⟧
java.naming.provider.url = ⟦iiop://localhost:900⟧
`;
const serveur = (X, nom) => `
public class ${X}Server {
    public static void main(String[] args) throws Exception {
        //§ 1 : initialiser l'ORB
        ORB orb = ORB.⟦init⟧(args, ⟦null⟧);
        //§ 2 : récupérer l'adaptateur d'objets racine (RootPOA)
        POA rootPOA = ⟦POAHelper⟧.narrow(orb.⟦resolve_initial_references⟧("RootPOA"));
        //§ 3 : activer le POAManager, pour que les requêtes soient acceptées
        rootPOA.⟦the_POAManager()⟧.⟦activate()⟧;
        //§ 4 : créer l'objet distant (le servant)
        ${X}Impl od = new ⟦${X}Impl()⟧;
        //§ 5 : se connecter à l'annuaire, avec jndi.properties
        Context ctx = new ⟦InitialContext()⟧;
        //§ 6 : enregistrer la référence du servant sous le nom ${nom}
        ctx.rebind("${nom}", rootPOA.⟦servant_to_reference⟧(⟦od⟧));
        //§ 7 : mettre l'ORB en attente des requêtes
        orb.⟦run()⟧;
        //§
    }
}`;
const client = (X, I, nom, appels) => `
public class ${X}Client {
    public static void main(String[] args) throws Exception {
        //§ 1 : se connecter à l'annuaire
        Context ctx = ⟦new InitialContext()⟧;
        //§ 2 : récupérer la référence de l'objet par son nom
        java.lang.Object ref = ctx.⟦lookup⟧("${nom}");
        //§ 3 : convertir la référence vers son type : on obtient le stub
        ${I} stub = ${I}⟦Helper⟧.⟦narrow⟧((⟦org.omg.CORBA.Object⟧) ref);
        //§ 4 : ${appels[0]}
${appels[1]}
        //§
    }
}`;
const plan = (X, c, x = {}) => [annuaire, srv(X + 'Server', { corba: 900 }, { delai: 8000 }), cli(c, { delai: 6000, ...x })];

export default [
{
  id: 'corba-idl', chap: 'corba', titre: 'Écrire un contrat IDL', source: 'Séances 8 à 10', section: '3.5',
  resume: 'Module, struct, sequence, interface : le contrat seul.',
  enonce: `Écris le fichier \`Notes.idl\` qui correspond à ces besoins :

- un module \`notesModule\` ;
- une structure \`Note\` avec une **matière** (texte), une **valeur** (réel simple précision) et un **coefficient** (entier 32 bits), nommés \`matiere\`, \`valeur\`, \`coef\` ;
- un type \`tabNotes\` : un tableau de \`Note\` de taille variable ;
- une interface \`INotesRemote\` avec :
  - \`ajouter\`, qui reçoit une \`Note n\` et ne renvoie rien ;
  - \`moyenne\`, sans paramètre, qui renvoie un réel double précision ;
  - \`lister\`, qui renvoie un \`tabNotes\` ;
  - \`existe\`, qui reçoit une \`matiere\` et renvoie vrai ou faux.

Le test compile ton IDL avec \`idlj\`, puis vérifie les classes Java obtenues.`,
  fichiers: [{ nom: 'Notes.idl', src: `
//§ le module, avec tout son contenu
⟦module⟧ notesModule {
    ⟦struct⟧ Note {
        ⟦string⟧ matiere;
        float valeur;
        ⟦long⟧ coef;
    };
    typedef ⟦sequence⟧<Note> tabNotes;
    ⟦interface⟧ INotesRemote {
        ⟦void⟧ ajouter(⟦in⟧ Note n);
        double moyenne();
        ⟦tabNotes⟧ lister();
        ⟦boolean⟧ existe(in string matiere);
    };
}⟦;⟧` }],
  caches: { 'BancClient.java': `public class BancClient extends INotesRemotePOA { List<Note> l = new ArrayList<Note>();
  public void ajouter(Note n) { l.add(n); } public double moyenne() { double s = 0; int c = 0; for (Note n : l) { s += n.valeur * n.coef; c += n.coef; } return s / c; } public Note[] lister() { return l.toArray(new Note[0]); } public boolean existe(String matiere) { for (Note n : l) if (n.matiere.equals(matiere)) return true; return false; }
  public static void main(String[] a) { BancClient b = new BancClient(); b.ajouter(new Note("DAR", 15f, 3)); b.ajouter(new Note("SOA", 12f, 1)); System.out.println("contrat respecté, moyenne " + b.moyenne() + ", " + b.lister().length + " notes, DAR " + b.existe("DAR")); } }` },
  tests: [{ nom: 'idlj compile, et les classes Java ont les bons types', etapes: [cli('BancClient')], attendu: { client: ['contrat respecté, moyenne 14.25, 2 notes, DAR true'] } }],
  indices: ['Un entier 32 bits s’écrit `long` en IDL, et devient `int` en Java.', 'Un point-virgule suit **chaque** accolade fermante, et chaque paramètre commence par `in`, `out` ou `inout`.'],
},
{
  id: 'corba-robot', chap: 'corba', titre: 'Remote Robot Move', source: 'Examen de janvier 2025 (11 points)', section: '3.9', examen: true,
  resume: 'Le vrai sujet : un robot déplacé à distance.',
  enonce: `Le sujet de janvier 2025. Une application **multi-langages et multi-plateformes** où le client déplace un robot à distance. À chaque déplacement, le service renvoie un message.

Pour x = -5 et y = 10, le client reçoit : \`le robot est bien déplacé à x=-5 et y=10\`.

- \`Robot.idl\` : module \`robotModule\`, interface \`IRobotRemote\`, service \`deplacer\` (deux entiers, renvoie un texte) ;
- \`RobotImpl\`, \`jndi.properties\`, \`RobotServer\` (nom \`RB\`), \`RobotClient\`.

L'annuaire \`tnameserv\` est lancé pour toi sur le port **900**, et \`idlj -fall\` est exécuté automatiquement.`,
  fichiers: [
    { nom: 'Robot.idl', src: `
//§ Étape 1 : le contrat entre le client et le serveur
⟦module⟧ robotModule {
    ⟦interface⟧ IRobotRemote {
        ⟦string⟧ deplacer(⟦in⟧ long x, in ⟦long⟧ y);
    };
};` },
    { nom: 'RobotImpl.java', src: `
//§ Étape 3 : l'objet distant, qui hérite du squelette généré
public class RobotImpl extends ⟦IRobotRemotePOA⟧ {
    public String deplacer(⟦int⟧ x, int y) {
        return "le robot est bien déplacé à x=" + x + " et y=" + y;
    }
}` },
    { nom: 'jndi.properties', src: JNDI },
    { nom: 'RobotServer.java', src: serveur('Robot', 'RB') },
    { nom: 'RobotClient.java', src: client('Robot', 'IRobotRemote', 'RB', ['appeler le service avec -5 et 10, et afficher le message', '        System.out.println(stub.⟦deplacer⟧(-5, 10));']) }],
  caches: { 'BancClient.java': `public class BancClient { public static void main(String[] a) throws Exception { Hashtable<String,String> e = new Hashtable<String,String>(); e.put(Context.INITIAL_CONTEXT_FACTORY, "com.sun.jndi.cosnaming.CNCtxFactory"); e.put(Context.PROVIDER_URL, "iiop://localhost:900"); IRobotRemote r = IRobotRemoteHelper.narrow((org.omg.CORBA.Object) new InitialContext(e).lookup("RB")); System.out.println("[" + r.deplacer(3, 4) + "]"); } }` },
  tests: [
    { nom: 'Ton serveur publie RB et répond', vise: ['Robot.idl', 'RobotImpl.java', 'jndi.properties', 'RobotServer.java'], etapes: plan('Robot', 'BancClient'), attendu: { client: ['[le robot est bien déplacé à x=3 et y=4]'] } },
    { nom: 'Client et serveur ensemble', etapes: plan('Robot', 'RobotClient'), attendu: { client: ['le robot est bien déplacé à x=-5 et y=10'] } }],
  indices: ['Les sept instructions du serveur : ORB, RootPOA, activation, servant, annuaire, publication, attente.', 'Les quatre du client : annuaire, référence, conversion, appel.', 'Dans l’annexe, les deux lignes `rmi` étaient des intrus.'],
},
{
  id: 'corba-lampe', chap: 'corba', titre: 'La lampe à distance', source: 'Sujet d’entraînement 1 (11 points)', section: '3.9', examen: true,
  resume: 'Le même squelette, avec deux services.',
  enonce: `On commande l'éclairage d'une maison depuis des clients écrits dans des **langages différents**. Deux services :

- \`regler(piece, intensite)\` : pour « salon » et 70, renvoie \`la lampe salon est à 70 %\` ;
- \`estAllumee(piece)\` : vrai si l'intensité est supérieure à 0.

Noms : \`Lampe.idl\` (module \`lampeModule\`, interface \`ILampeRemote\`), \`LampeImpl\`, \`LampeServer\` (nom \`LAMPE\`), \`LampeClient\` (règle le salon à 70, puis affiche s'il est allumé).`,
  fichiers: [
    { nom: 'Lampe.idl', src: `
//§ Étape 1 : le contrat
module ⟦lampeModule⟧ {
    interface ILampeRemote {
        string regler(in ⟦string⟧ piece, ⟦in long⟧ intensite);
        ⟦boolean⟧ estAllumee(in string piece);
    };
⟦};⟧` },
    { nom: 'LampeImpl.java', src: `
public class LampeImpl ⟦extends⟧ ILampeRemotePOA {
    private Map<String, Integer> lampes = new HashMap<>();
    //§ les deux services du contrat
    public ⟦String⟧ regler(String piece, ⟦int⟧ intensite) {
        lampes.put(piece, intensite);
        return "la lampe " + piece + " est à " + intensite + " %";
    }
    public boolean estAllumee(String piece) {
        return lampes.containsKey(piece) && lampes.get(piece) > 0;
    }
    //§
}` },
    { nom: 'jndi.properties', src: JNDI },
    { nom: 'LampeServer.java', src: serveur('Lampe', 'LAMPE') },
    { nom: 'LampeClient.java', src: client('Lampe', 'ILampeRemote', 'LAMPE', ['régler le salon à 70, puis demander s\'il est allumé', '        System.out.println(stub.regler("salon", 70));\n        System.out.println(stub.⟦estAllumee⟧("salon"));']) }],
  caches: { 'BancClient.java': `public class BancClient { public static void main(String[] a) throws Exception { Hashtable<String,String> e = new Hashtable<String,String>(); e.put(Context.INITIAL_CONTEXT_FACTORY, "com.sun.jndi.cosnaming.CNCtxFactory"); e.put(Context.PROVIDER_URL, "iiop://localhost:900"); ILampeRemote r = ILampeRemoteHelper.narrow((org.omg.CORBA.Object) new InitialContext(e).lookup("LAMPE")); System.out.println(r.regler("cuisine", 5) + " | " + r.estAllumee("cuisine")); r.regler("cuisine", 0); System.out.println("éteinte : " + r.estAllumee("cuisine") + ", inconnue : " + r.estAllumee("cave")); } }` },
  tests: [
    { nom: 'Ton serveur gère allumé, éteint et pièce inconnue', vise: ['Lampe.idl', 'LampeImpl.java', 'jndi.properties', 'LampeServer.java'], etapes: plan('Lampe', 'BancClient'), attendu: { client: ['la lampe cuisine est à 5 % | true', 'éteinte : false, inconnue : false'] } },
    { nom: 'Client et serveur ensemble', etapes: plan('Lampe', 'LampeClient'), attendu: { client: ['la lampe salon est à 70 %', 'true'] } }],
  indices: ['Mots du sujet : « langages différents, plateformes différentes ». Donc CORBA, et une fabrique `cosnaming`.'],
},
{
  id: 'corba-banque', chap: 'corba', titre: 'La banque', source: 'TP 6', section: '3.8',
  resume: 'Une struct, une séquence, et des comptes côté serveur.',
  enonce: `Le TP 6. L'IDL et le client sont à écrire avec le reste.

- \`Banque.idl\` : module \`corbaBanque\`, struct \`Compte\` (\`long code\`, \`float solde\`), \`tabComptes\` (séquence), interface \`IBanqueRemote\` : \`void creerCompte(in Compte c)\`, \`void verser(in long code, in float mt)\`, \`void retirer(in long code, in float mt)\`, \`Compte getCompte(in long code)\`, \`tabComptes getComptes()\`, \`double conversion(in float mt)\` (taux 3.4).
- \`BanqueImpl\`, \`BanqueServer\` (nom \`BK\`).
- Le client est fourni : il crée deux comptes, verse, retire et affiche.`,
  fichiers: [
    { nom: 'Banque.idl', src: `
module corbaBanque {
    //§ la structure Compte et le tableau de comptes
    ⟦struct⟧ Compte {
        long code;
        float solde;
    };
    ⟦typedef⟧ sequence<Compte> tabComptes;
    //§ l'interface distante et ses six opérations
    interface IBanqueRemote {
        void creerCompte(in ⟦Compte⟧ c);
        void verser(in long code, in float mt);
        void retirer(in long code, in float mt);
        Compte getCompte(in long code);
        ⟦tabComptes⟧ getComptes();
        double conversion(in ⟦float⟧ mt);
    };
    //§
};` },
    { nom: 'BanqueImpl.java', src: `
public class BanqueImpl extends ⟦IBanqueRemotePOA⟧ {
    private Map<Integer, Compte> comptes = new LinkedHashMap<>();
    //§ les six opérations du contrat
    public void creerCompte(Compte c) { comptes.put(c.⟦code⟧, c); }
    public void verser(⟦int⟧ code, float mt) { comptes.get(code).solde += mt; }
    public void retirer(int code, float mt) { comptes.get(code).solde -= mt; }
    public Compte getCompte(int code) { return comptes.get(code); }
    public ⟦Compte[]⟧ getComptes() { return comptes.values().toArray(new Compte[0]); }
    public ⟦double⟧ conversion(float mt) { return mt * 3.4; }
    //§
}` },
    { nom: 'jndi.properties', src: JNDI },
    { nom: 'BanqueServer.java', src: serveur('Banque', 'BK') },
    { nom: 'BanqueClient.java', donne: true, src: `
public class BanqueClient {
    public static void main(String[] args) throws Exception {
        Context ctx = new InitialContext();
        java.lang.Object ref = ctx.lookup("BK");
        IBanqueRemote stub = IBanqueRemoteHelper.narrow((org.omg.CORBA.Object) ref);
        System.out.println("100 euros = " + stub.conversion(100) + " dinars");
        stub.creerCompte(new Compte(1, 500));
        stub.creerCompte(new Compte(2, 1200));
        stub.verser(1, 300);
        stub.retirer(2, 200);
        System.out.println("Compte 1 : solde = " + stub.getCompte(1).solde);
        for (Compte c : stub.getComptes()) System.out.println("Code = " + c.code + ", solde = " + c.solde);
    }
}` }],
  tests: [{ nom: 'Le client du TP 6 obtient les bons soldes', etapes: plan('Banque', 'BanqueClient'), attendu: { client: ['100 euros = 340.0 dinars', 'Compte 1 : solde = 800.0', 'Code = 1, solde = 800.0', 'Code = 2, solde = 1000.0'] } }],
  indices: ['Une struct devient une classe `final` à champs publics : `c.code`, pas `c.getCode()`.', 'Une `sequence<Compte>` devient `Compte[]` : `toArray(new Compte[0])`.'],
},
{
  id: 'corba-colis', chap: 'corba', titre: 'Le suivi de colis', source: 'Sujet d’entraînement 4 (11 points)', section: '3.11', examen: true,
  resume: 'Struct, séquence, et le cas « introuvable » sans null.',
  enonce: `Une société de livraison suit ses colis depuis des applications en **Java et en C++**. Un colis a un **numéro** (entier), une **ville** et un **poids** (réel double).

- \`deposer\` un colis : renvoie \`colis 12 enregistré à Mahdia\` ;
- \`chercher\` par numéro. S'il n'existe pas : un colis de numéro 0 et de ville \`inconnu\` ;
- \`lister\` tous les colis.

Noms : \`Colis.idl\` (module \`colisModule\`, struct \`Colis\` avec \`numero\`, \`ville\`, \`poids\`, type \`tabColis\`, interface \`IColisRemote\`), \`ColisImpl\`, \`ColisServer\` (nom \`COLIS\`), \`ColisClient\` (dépose le colis 12 pour Mahdia, 2.5 kg, puis affiche la ville de tous les colis).`,
  fichiers: [
    { nom: 'Colis.idl', src: `
//§ Étape 1 : le contrat
module colisModule {
    struct Colis {
        ⟦long⟧ numero;
        string ville;
        ⟦double⟧ poids;
    ⟦};⟧
    typedef ⟦sequence<Colis>⟧ tabColis;
    interface IColisRemote {
        string deposer(⟦in Colis⟧ c);
        Colis chercher(in long numero);
        tabColis lister();
    };
};` },
    { nom: 'ColisImpl.java', src: `
public class ColisImpl extends IColisRemotePOA {
    private Map<Integer, Colis> colis = new LinkedHashMap<>();
    //§ deposer
    public String deposer(Colis c) {
        colis.put(⟦c.numero⟧, c);
        return "colis " + c.numero + " enregistré à " + c.ville;
    }
    //§ chercher, sans jamais renvoyer null
    public Colis chercher(int numero) {
        Colis c = colis.get(numero);
        return c != null ? c : new Colis(⟦0⟧, ⟦"inconnu"⟧, 0);
    }
    //§ lister
    public ⟦Colis[]⟧ lister() {
        return colis.values().⟦toArray⟧(new Colis[0]);
    }
    //§
}` },
    { nom: 'jndi.properties', src: JNDI },
    { nom: 'ColisServer.java', src: serveur('Colis', 'COLIS') },
    { nom: 'ColisClient.java', src: client('Colis', 'IColisRemote', 'COLIS', ['déposer le colis 12, puis afficher la ville de tous les colis', '        System.out.println(stub.deposer(new ⟦Colis⟧(12, "Mahdia", 2.5)));\n        for (Colis c : stub.⟦lister()⟧) System.out.println(⟦c.ville⟧);']) }],
  caches: { 'BancClient.java': `public class BancClient { public static void main(String[] a) throws Exception { Hashtable<String,String> e = new Hashtable<String,String>(); e.put(Context.INITIAL_CONTEXT_FACTORY, "com.sun.jndi.cosnaming.CNCtxFactory"); e.put(Context.PROVIDER_URL, "iiop://localhost:900"); IColisRemote r = IColisRemoteHelper.narrow((org.omg.CORBA.Object) new InitialContext(e).lookup("COLIS")); System.out.println(r.deposer(new Colis(7, "Tunis", 1.0))); r.deposer(new Colis(8, "Sfax", 2.0)); System.out.println(r.chercher(8).ville + ", " + r.lister().length + " colis"); Colis x = r.chercher(99); System.out.println("absent : " + x.numero + " " + x.ville); } }` },
  tests: [
    { nom: 'Ton serveur dépose, cherche, et gère l’absent', vise: ['Colis.idl', 'ColisImpl.java', 'jndi.properties', 'ColisServer.java'], etapes: plan('Colis', 'BancClient'), attendu: { client: ['colis 7 enregistré à Tunis', 'Sfax, 2 colis', 'absent : 0 inconnu'] } },
    { nom: 'Client et serveur ensemble', etapes: plan('Colis', 'ColisClient'), attendu: { client: ['colis 12 enregistré à Mahdia', 'Mahdia'] } }],
  indices: ['En CORBA, renvoyer `null` pour une struct provoque une exception chez le client.'],
},
];
