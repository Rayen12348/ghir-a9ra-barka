import { srv, cli } from '../format.mjs';

const JNDI_RMI = `
#§ quelle implémentation d'annuaire ? où se trouve-t-il ?
java.naming.factory.initial = com.sun.jndi.⟦rmi.registry.RegistryContextFactory⟧
java.naming.provider.url = ⟦rmi://localhost:1099⟧
`;

export default [
{
  id: 'rmi-reverse', chap: 'rmi', titre: 'Inverser une chaîne', source: 'Exemple du cours, séance 7', section: '2.9',
  resume: 'Les quatre fichiers d’une application RMI.',
  enonce: `L'exemple du cours, en quatre fichiers :

- \`ReverseInterface\` : une méthode distante \`String reverseString(String chaine)\` ;
- \`ReverseImpl\` : l'implémentation ;
- \`ReverseServer\` : crée le registre sur le port **1099** et publie l'objet sous le nom \`ReverseObject\` ;
- \`ReverseClient\` : cherche l'objet, inverse \`GLSI\` et affiche \`ISLG\`.`,
  fichiers: [
    { nom: 'ReverseInterface.java', src: `
//§ L'interface distante : le contrat entre le client et le serveur
public interface ReverseInterface extends ⟦Remote⟧ {
    String reverseString(String chaine) ⟦throws RemoteException⟧;
}` },
    { nom: 'ReverseImpl.java', src: `
public class ReverseImpl extends ⟦UnicastRemoteObject⟧ implements ⟦ReverseInterface⟧ {
    //§ 1 : le constructeur, qui expose l'objet
    public ReverseImpl() throws ⟦RemoteException⟧ {
        super();
    }
    //§ 2 : la méthode distante
    public String reverseString(String s) throws RemoteException {
        return new StringBuffer(s).reverse().toString();
    }
    //§
}` },
    { nom: 'ReverseServer.java', src: `
public class ReverseServer {
    public static void main(String[] args) throws Exception {
        //§ 1 : démarrer le registre RMI sur le port 1099
        ⟦LocateRegistry⟧.⟦createRegistry⟧(1099);
        //§ 2 : créer l'objet distant
        ReverseImpl od = new ⟦ReverseImpl()⟧;
        //§ 3 : le publier sous le nom ReverseObject
        Naming.⟦rebind⟧("rmi://localhost:1099/ReverseObject", ⟦od⟧);
        //§
        System.out.println("Serveur prêt");
    }
}` },
    { nom: 'ReverseClient.java', src: `
public class ReverseClient {
    public static void main(String[] args) throws Exception {
        //§ 1 : demander le stub au registre, et le convertir vers l'interface
        ReverseInterface stub = (⟦ReverseInterface⟧) Naming.⟦lookup⟧("rmi://localhost:1099/ReverseObject");
        //§ 2 : appeler la méthode distante et afficher le résultat
        System.out.println(⟦stub⟧.reverseString("GLSI"));
        //§
    }
}` }],
  caches: { 'BancClient.java': 'public class BancClient { public static void main(String[] a) throws Exception { ReverseInterface r = (ReverseInterface) Naming.lookup("rmi://localhost:1099/ReverseObject"); System.out.println("[" + r.reverseString("Mahdia") + "]"); } }' },
  tests: [
    { nom: 'Ton serveur répond à un client de référence', vise: ['ReverseInterface.java', 'ReverseImpl.java', 'ReverseServer.java'], etapes: [srv('ReverseServer', { rmi: 1099 }), cli('BancClient')], attendu: { client: ['[aidhaM]'] } },
    { nom: 'Client et serveur ensemble', etapes: [srv('ReverseServer', { rmi: 1099 }), cli('ReverseClient')], attendu: { client: ['ISLG'] } }],
  indices: ['L’interface **étend** `Remote`. L’implémentation **hérite** de `UnicastRemoteObject` et **implémente** l’interface.', '`lookup` renvoie un `Remote` : on le caste vers l’interface, jamais vers l’implémentation.'],
},
{
  id: 'rmi-calcul', chap: 'rmi', titre: 'La calculatrice distante', source: 'TP 5, exercice 1', section: '2.9',
  resume: 'Quatre méthodes distantes et un nom dans le registre.',
  enonce: `Le premier exercice du TP 5.

- \`CalculInterface\` : \`add\`, \`sous\`, \`mul\`, \`div\`, avec deux \`double\` et un résultat \`double\` ;
- \`CalculImpl\`, \`CalculServer\` (registre **1099**, nom \`calcul\`) ;
- \`CalculClient\` affiche, pour 15 et 5, les quatre résultats, un par ligne : \`20.0\`, \`10.0\`, \`75.0\`, \`3.0\`.`,
  fichiers: [
    { nom: 'CalculInterface.java', src: `
public ⟦interface⟧ CalculInterface ⟦extends⟧ Remote {
    //§ les quatre services distants
    double add(double a, double b) throws ⟦RemoteException⟧;
    double sous(double a, double b) throws RemoteException;
    double mul(double a, double b) throws RemoteException;
    double div(double a, double b) throws RemoteException;
    //§
}` },
    { nom: 'CalculImpl.java', src: `
//§ L'implémentation : classe, constructeur et les quatre méthodes
public class CalculImpl ⟦extends⟧ UnicastRemoteObject ⟦implements⟧ CalculInterface {
    public CalculImpl() throws RemoteException {
        ⟦super()⟧;
    }
    public double add(double a, double b) throws RemoteException { return a + b; }
    public double sous(double a, double b) throws RemoteException { return a - b; }
    public double mul(double a, double b) throws RemoteException { return a * b; }
    public double div(double a, double b) throws RemoteException { return a / b; }
}` },
    { nom: 'CalculServer.java', src: `
public class CalculServer {
    public static void main(String[] args) throws Exception {
        //§ 1 : créer le registre
        LocateRegistry.createRegistry(⟦1099⟧);
        //§ 2 : créer l'objet et le publier sous le nom calcul
        CalculImpl calcul = new CalculImpl();
        ⟦Naming⟧.rebind("⟦rmi⟧://localhost:1099/⟦calcul⟧", calcul);
        //§
        System.out.println("Serveur Calcul prêt");
    }
}` },
    { nom: 'CalculClient.java', src: `
public class CalculClient {
    public static void main(String[] args) throws Exception {
        //§ 1 : récupérer le stub
        CalculInterface stub = (CalculInterface) Naming.lookup("rmi://localhost:⟦1099⟧/calcul");
        //§ 2 : afficher les quatre résultats pour 15 et 5
        System.out.println(stub.⟦add⟧(15, 5));
        System.out.println(stub.sous(15, 5));
        System.out.println(stub.mul(15, 5));
        System.out.println(stub.div(15, 5));
        //§
    }
}` }],
  caches: { 'BancClient.java': 'public class BancClient { public static void main(String[] a) throws Exception { CalculInterface c = (CalculInterface) Naming.lookup("calcul"); System.out.println(c.add(1, 2) + " " + c.sous(1, 2) + " " + c.mul(3, 4) + " " + c.div(1, 4)); } }' },
  tests: [
    { nom: 'Ton serveur calcule juste', vise: ['CalculInterface.java', 'CalculImpl.java', 'CalculServer.java'], etapes: [srv('CalculServer', { rmi: 1099 }), cli('BancClient')], attendu: { client: ['3.0 -1.0 12.0 0.25'] } },
    { nom: 'Ton client affiche les quatre résultats', etapes: [srv('CalculServer', { rmi: 1099 }), cli('CalculClient')], attendu: { client: ['20.0', '10.0', '75.0', '3.0'] } }],
  indices: ['Chaque méthode de l’interface déclare `throws RemoteException`, pas seulement la première.'],
},
{
  id: 'rmi-banque', chap: 'rmi', titre: 'La banque et exportObject', source: 'TP 5, exercice 2', section: '2.10',
  resume: 'Un objet Serializable qui voyage, et une exposition explicite.',
  enonce: `Ici, \`BanqueImpl\` **n'hérite pas** de \`UnicastRemoteObject\` : le serveur l'expose lui-même avec \`exportObject\`.

- \`Compte(int code, double solde)\`, avec \`getCode()\` et \`getSolde()\` : il voyage par copie.
- \`BanqueInterface\` : \`String creerCompte(Compte c)\`, \`Compte consulterCompte(int code)\` (\`null\` si absent), \`double convertir(double euros)\` (taux 3.4).
- \`creerCompte\` renvoie \`compte 1 créé\`, ou \`compte 1 existe déjà\`.
- \`BanqueServer\` : registre sur le port **1100**, nom \`banque\`.
- Le client est fourni.`,
  fichiers: [
    { nom: 'Compte.java', src: `
public class Compte implements ⟦Serializable⟧ {
    private int code;
    private double solde;
    //§ constructeur et accesseurs
    public Compte(int code, double solde) {
        this.code = code;
        this.solde = solde;
    }
    public int getCode() { return code; }
    public double getSolde() { return solde; }
    //§
}` },
    { nom: 'BanqueInterface.java', src: `
//§ L'interface distante de la banque
public interface BanqueInterface extends ⟦Remote⟧ {
    String creerCompte(Compte c) throws RemoteException;
    ⟦Compte⟧ consulterCompte(int code) throws RemoteException;
    double convertir(double euros) throws RemoteException;
}` },
    { nom: 'BanqueImpl.java', src: `
public class BanqueImpl implements ⟦BanqueInterface⟧ {
    private Map<Integer, Compte> comptes = new HashMap<>();
    //§ les trois services
    public synchronized String creerCompte(Compte c) throws RemoteException {
        if (comptes.containsKey(c.getCode())) return "compte " + c.getCode() + " existe déjà";
        comptes.⟦put⟧(c.getCode(), c);
        return "compte " + c.getCode() + " créé";
    }
    public synchronized Compte consulterCompte(int code) throws RemoteException {
        return comptes.⟦get⟧(code);
    }
    public double convertir(double euros) throws RemoteException {
        return euros * 3.4;
    }
    //§
}` },
    { nom: 'BanqueServer.java', src: `
public class BanqueServer {
    public static void main(String[] args) throws Exception {
        //§ 1 : créer le registre sur le port 1100
        Registry registre = LocateRegistry.⟦createRegistry⟧(⟦1100⟧);
        //§ 2 : créer l'objet, puis l'exposer explicitement sur un port libre
        BanqueImpl banque = new BanqueImpl();
        BanqueInterface stub = (BanqueInterface) UnicastRemoteObject.⟦exportObject⟧(banque, ⟦0⟧);
        //§ 3 : publier sous le nom banque
        registre.⟦rebind⟧("banque", stub);
        //§
        System.out.println("Serveur Banque prêt");
    }
}` },
    { nom: 'BanqueClient.java', donne: true, src: `
public class BanqueClient {
    public static void main(String[] args) throws Exception {
        Registry registre = LocateRegistry.getRegistry("localhost", 1100);
        BanqueInterface stub = (BanqueInterface) registre.lookup("banque");
        System.out.println(stub.creerCompte(new Compte(1, 1500)));
        System.out.println(stub.creerCompte(new Compte(1, 3000)));
        System.out.println("solde : " + stub.consulterCompte(1).getSolde());
        System.out.println("inconnu : " + stub.consulterCompte(5));
        System.out.println("100 euros = " + stub.convertir(100) + " dinars");
    }
}` }],
  tests: [{ nom: 'Le client fourni fait ses opérations', etapes: [srv('BanqueServer', { rmi: 1100 }), cli('BanqueClient')], attendu: { client: ['compte 1 créé', 'compte 1 existe déjà', 'solde : 1500.0', 'inconnu : null', '100 euros = 340.0 dinars'] } }],
  indices: ['`exportObject(objet, 0)` : le 0 demande un port choisi par le système.', '`Compte` est passé en paramètre et renvoyé : il voyage par copie, donc `Serializable`.'],
},
{
  id: 'rmi-biblio', chap: 'rmi', titre: 'La bibliothèque, avec JNDI', source: 'Sujet d’entraînement 2 (11 points)', section: '4.6', examen: true,
  resume: 'RMI publié à travers l’API JNDI et jndi.properties.',
  enonce: `Une bibliothèque permet à ses postes, **tous programmés en Java**, de réserver un livre en appelant une méthode d'un objet distant. L'objet est retrouvé par son nom à travers **JNDI**.

- \`IBiblioRemote\` : \`String reserver(String titre, int jours)\`.
- Pour « Germinal » et 7 jours : \`Germinal est réservé pour 7 jours\`. Au-delà de 15 jours : \`durée refusée : 15 jours au maximum\`.
- \`BiblioImpl\`, \`BiblioServer\` (registre **1099**, nom \`BIB\`), \`BiblioClient\` (réserve Germinal pour 7, puis pour 30 jours).
- Les deux paramètres de l'annuaire sont dans \`jndi.properties\`.`,
  fichiers: [
    { nom: 'IBiblioRemote.java', src: `
//§ Étape 1 : l'interface distante, le contrat
public interface IBiblioRemote ⟦extends Remote⟧ {
    String reserver(String titre, int jours) ⟦throws RemoteException⟧;
}` },
    { nom: 'BiblioImpl.java', src: `
//§ Étape 2 : l'implémentation de l'objet distant
public class BiblioImpl extends ⟦UnicastRemoteObject⟧ implements IBiblioRemote {
    public BiblioImpl() ⟦throws RemoteException⟧ {
        super();
    }
    public String reserver(String titre, int jours) throws RemoteException {
        if (jours > 15) return "durée refusée : 15 jours au maximum";
        return titre + " est réservé pour " + jours + " jours";
    }
}` },
    { nom: 'jndi.properties', src: JNDI_RMI },
    { nom: 'BiblioServer.java', src: `
public class BiblioServer {
    public static void main(String[] args) throws Exception {
        //§ 1 : démarrer l'annuaire (registre RMI) sur le port 1099
        LocateRegistry.⟦createRegistry(1099)⟧;
        //§ 2 : créer l'objet distant
        BiblioImpl od = ⟦new BiblioImpl()⟧;
        //§ 3 : se connecter à l'annuaire, avec jndi.properties
        Context ctx = new ⟦InitialContext()⟧;
        //§ 4 : enregistrer l'objet sous le nom BIB
        ctx.⟦rebind⟧("BIB", ⟦od⟧);
        //§
    }
}` },
    { nom: 'BiblioClient.java', src: `
public class BiblioClient {
    public static void main(String[] args) throws Exception {
        //§ 1 : se connecter à l'annuaire
        ⟦Context⟧ ctx = new InitialContext();
        //§ 2 : chercher l'objet par son nom et le convertir vers l'interface
        IBiblioRemote stub = ⟦(IBiblioRemote)⟧ ctx.⟦lookup⟧("BIB");
        //§ 3 : réserver Germinal pour 7 jours, puis pour 30
        System.out.println(stub.reserver("Germinal", 7));
        System.out.println(stub.reserver("Germinal", 30));
        //§
    }
}` }],
  caches: { 'BancClient.java': 'public class BancClient { public static void main(String[] a) throws Exception { IBiblioRemote b = (IBiblioRemote) Naming.lookup("rmi://localhost:1099/BIB"); System.out.println(b.reserver("Nana", 15)); System.out.println(b.reserver("Nana", 16)); } }' },
  tests: [
    { nom: 'Ton serveur publie BIB et applique la règle des 15 jours', vise: ['IBiblioRemote.java', 'BiblioImpl.java', 'BiblioServer.java', 'jndi.properties'], etapes: [srv('BiblioServer', { rmi: 1099 }), cli('BancClient')], attendu: { client: ['Nana est réservé pour 15 jours', 'durée refusée : 15 jours au maximum'] } },
    { nom: 'Client et serveur ensemble', etapes: [srv('BiblioServer', { rmi: 1099 }), cli('BiblioClient')], attendu: { client: ['Germinal est réservé pour 7 jours', 'durée refusée : 15 jours au maximum'] } }],
  indices: ['« Tous programmés en Java » : c’est RMI. Pas d’IDL, pas d’ORB, pas de `narrow`.', 'La fabrique RMI contient `rmi.registry` ; l’URL commence par `rmi://`.'],
},
];
