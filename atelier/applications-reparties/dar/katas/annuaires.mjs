import { srv, cli, courtier } from '../format.mjs';

export default [
{
  id: 'jndi-hashtable', chap: 'jndi', titre: 'JNDI sans fichier : Hashtable et pseudo-URL', source: 'Support JNDI, diapositives 36 et 37', section: '4.6',
  resume: 'Les trois façons de donner les paramètres.',
  enonce: `L'exemple du support JNDI. \`ModeleInterface\` et \`Modele\` sont fournis.

- \`Serveur\` crée le registre RMI (**1099**), met les deux paramètres JNDI dans une \`Hashtable\`, crée le contexte avec elle, et publie un \`Modele\` sous le nom \`Modele\`.
- \`Client\` n'utilise **ni fichier ni Hashtable** : il passe une pseudo-URL à \`lookup\`, puis affiche \`stub.decrire()\`.`,
  fichiers: [
    { nom: 'ModeleInterface.java', donne: true, src: `
public interface ModeleInterface extends Remote {
    String decrire() throws RemoteException;
}` },
    { nom: 'Modele.java', donne: true, src: `
public class Modele extends UnicastRemoteObject implements ModeleInterface {
    public Modele() throws RemoteException { super(); }
    public String decrire() throws RemoteException { return "je suis le modèle distant"; }
}` },
    { nom: 'Serveur.java', src: `
public class Serveur {
    public static void main(String[] args) throws Exception {
        LocateRegistry.createRegistry(1099);
        Hashtable<String, String> env = new Hashtable<>();
        //§ 1 : quelle implémentation ? la fabrique du registre RMI
        env.put(Context.⟦INITIAL_CONTEXT_FACTORY⟧, "com.sun.jndi.⟦rmi.registry.RegistryContextFactory⟧");
        //§ 2 : où est l'annuaire ?
        env.put(Context.⟦PROVIDER_URL⟧, "rmi://localhost:1099");
        //§ 3 : créer le contexte avec ces paramètres
        Context ctx = new InitialContext(⟦env⟧);
        //§ 4 : publier un Modele sous le nom Modele
        ctx.⟦rebind¦bind⟧("Modele", new Modele());
        //§
    }
}` },
    { nom: 'Client.java', src: `
public class Client {
    public static void main(String[] args) throws Exception {
        //§ 1 : un contexte sans aucun paramètre
        Context ctx = new InitialContext(⟦⟧);
        //§ 2 : chercher Modele avec une pseudo-URL
        ModeleInterface stub = (⟦ModeleInterface⟧) ctx.lookup("⟦rmi://localhost:1099/Modele⟧");
        //§ 3 : afficher la description
        System.out.println(stub.decrire());
        //§
    }
}` }],
  exige: [{ fichier: 'Serveur.java', motif: 'new\\s+InitialContext\\s*\\(\\s*\\w+\\s*\\)', titre: 'Le contexte doit recevoir la Hashtable', pourquoi: 'L’exercice demande de passer les deux paramètres par une `Hashtable`.', piste: '`new InitialContext(env)`' }],
  tests: [{ nom: 'Le client trouve le modèle', etapes: [srv('Serveur', { rmi: 1099 }), cli('Client')], attendu: { client: ['je suis le modèle distant'] } }],
  indices: ['`INITIAL_CONTEXT_FACTORY` : quelle implémentation. `PROVIDER_URL` : où.', 'Dans une pseudo-URL, le protocole choisit la fabrique, le reste donne l’adresse et le nom.'],
},
{
  id: 'jndi-operations', chap: 'jndi', titre: 'bind, rebind, lookup, unbind, list', source: 'Support JNDI, diapositive 35', section: '4.5',
  resume: 'Les opérations de l’interface Context, une par une.',
  enonce: `Un seul programme, \`Annuaire\`, joue avec le registre RMI à travers JNDI (le contexte et les objets \`a\` et \`b\` sont prêts). Complète les opérations pour obtenir cette sortie :

\`\`\`text
objet A
objet B
nom déjà pris
Modele: java.lang.Object
nom introuvable
\`\`\``,
  fichiers: [
    { nom: 'Nomme.java', donne: true, src: `
public interface Nomme extends Remote {
    String nom() throws RemoteException;
}` },
    { nom: 'Objet.java', donne: true, src: `
public class Objet extends UnicastRemoteObject implements Nomme {
    private String nom;
    public Objet(String nom) throws RemoteException { this.nom = nom; }
    public String nom() throws RemoteException { return nom; }
}` },
    { nom: 'Annuaire.java', src: `
public class Annuaire {
    public static void main(String[] args) throws Exception {
        LocateRegistry.createRegistry(1099);
        Hashtable<String, String> env = new Hashtable<>();
        env.put(Context.INITIAL_CONTEXT_FACTORY, "com.sun.jndi.rmi.registry.RegistryContextFactory");
        env.put(Context.PROVIDER_URL, "rmi://localhost:1099");
        Context ctx = new InitialContext(env);
        Objet a = new Objet("objet A"), b = new Objet("objet B");
        //§ 1 : associer le nom Modele à l'objet a (le nom est libre)
        ctx.⟦bind¦rebind⟧("Modele", a);
        //§
        System.out.println(((Nomme) ctx.lookup("Modele")).nom());
        //§ 2 : remplacer a par b sous le même nom, sans erreur
        ctx.⟦rebind⟧("Modele", b);
        //§
        System.out.println(((Nomme) ctx.lookup("Modele")).nom());
        try {
            //§ 3 : une association qui doit échouer, car le nom est pris
            ctx.⟦bind⟧("Modele", a);
            //§
            System.out.println("aucune erreur ?");
        } catch (NameAlreadyBoundException e) {
            System.out.println("nom déjà pris");
        }
        //§ 4 : parcourir l'annuaire et afficher chaque élément
        NamingEnumeration<?> liste = ctx.⟦list⟧("");
        while (liste.⟦hasMore⟧()) System.out.println(liste.⟦next⟧());
        //§ 5 : défaire l'association Modele
        ctx.⟦unbind⟧("Modele");
        //§
        try {
            ctx.lookup("Modele");
            System.out.println("encore là ?");
        } catch (NameNotFoundException e) {
            System.out.println("nom introuvable");
        }
        System.exit(0);
    }
}` }],
  tests: [{ nom: 'La sortie est exactement celle demandée', etapes: [cli('Annuaire')], attendu: { client: ['objet A', 'objet B', 'nom déjà pris', 'Modele: java.lang.Object', 'nom introuvable'] } }],
  indices: ['`bind` refuse un nom déjà pris, `rebind` écrase.', 'Une `NamingEnumeration` se parcourt avec `hasMore()` et `next()`.'],
},
{
  id: 'jms-file', chap: 'jms', titre: 'La file du robot', source: 'Chapitre 5 (documentation officielle Java)', section: '5.4',
  resume: 'Fabrique, connexion, session, producteur, message.',
  enonce: `Un \`Emetteur\` dépose un ordre dans la file \`fileRobot\`, un \`Recepteur\` le lit **plus tard** : l'émetteur aura déjà fini.

- L'émetteur envoie le texte \`avance de 10\`.
- Le récepteur affiche \`ordre reçu : avance de 10\`.

Un vrai fournisseur JMS (ActiveMQ) est lancé pour toi. Le fichier \`jndi.properties\` est fourni : \`ConnectionFactory\` et \`fileRobot\` se trouvent par JNDI.`,
  fichiers: [
    { nom: 'Emetteur.java', src: `
public class Emetteur {
    public static void main(String[] args) throws Exception {
        Context ctx = new InitialContext();
        //§ 1 : récupérer les deux objets administrés
        ConnectionFactory fabrique = (ConnectionFactory) ctx.lookup("⟦ConnectionFactory⟧");
        ⟦Destination¦Queue⟧ file = (Destination) ctx.⟦lookup⟧("fileRobot");
        //§ 2 : créer la connexion, puis la session
        Connection connexion = fabrique.⟦createConnection⟧();
        Session session = connexion.⟦createSession⟧(⟦false⟧, Session.AUTO_ACKNOWLEDGE);
        //§ 3 : créer le producteur et le message
        MessageProducer producteur = session.⟦createProducer⟧(file);
        TextMessage message = ⟦session⟧.createTextMessage("avance de 10");
        //§ 4 : envoyer
        producteur.⟦send⟧(message);
        //§
        System.out.println("envoyé");
        connexion.close();
    }
}` },
    { nom: 'Recepteur.java', src: `
public class Recepteur {
    public static void main(String[] args) throws Exception {
        Context ctx = new InitialContext();
        ConnectionFactory fabrique = (ConnectionFactory) ctx.lookup("ConnectionFactory");
        Destination file = (Destination) ctx.lookup("fileRobot");
        Connection connexion = fabrique.createConnection();
        Session session = connexion.createSession(false, Session.⟦AUTO_ACKNOWLEDGE⟧);
        //§ 1 : créer le consommateur
        MessageConsumer consommateur = session.⟦createConsumer⟧(file);
        //§ 2 : démarrer la connexion, indispensable pour recevoir
        connexion.⟦start⟧();
        //§ 3 : attendre un message et le convertir
        TextMessage recu = (⟦TextMessage⟧) consommateur.⟦receive⟧();
        //§
        System.out.println("ordre reçu : " + recu.getText());
        connexion.close();
    }
}` }],
  tests: [{ nom: 'Le message attend le récepteur dans la file', etapes: [courtier, { id: 'emetteur', main: 'Emetteur', fin: true, delai: 6000 }, { id: 'recepteur', main: 'Recepteur', fin: true, delai: 5000 }], attendu: { emetteur: ['envoyé'], recepteur: ['ordre reçu : avance de 10'] } }],
  indices: ['La chaîne : fabrique, connexion, session. Puis la **session** crée le producteur, le consommateur et le message.', 'Pour recevoir, la connexion doit être démarrée. Pour envoyer, non.'],
},
{
  id: 'jms-sujet', chap: 'jms', titre: 'La météo pour tous les abonnés', source: 'Chapitre 5 (documentation officielle Java)', section: '5.2',
  resume: 'Un topic et un MessageListener.',
  enonce: `Publication / abonnement, avec réception **asynchrone**.

- \`Abonne\` implémente \`MessageListener\`, s'abonne au sujet \`sujetMeteo\`, affiche \`abonné prêt\`, puis affiche \`météo : ...\` à chaque message.
- \`Editeur\` publie \`soleil, 24 degrés\` sur le même sujet.

Le test lance **deux** abonnés : les deux doivent recevoir le message.`,
  fichiers: [
    { nom: 'Abonne.java', src: `
public class Abonne implements ⟦MessageListener⟧ {
    //§ 1 : la méthode appelée par le fournisseur à chaque message
    public void ⟦onMessage⟧(Message m) {
        try {
            System.out.println("météo : " + ((TextMessage) m).⟦getText()⟧);
        } catch (JMSException e) {
            e.printStackTrace();
        }
    }
    //§
    public static void main(String[] args) throws Exception {
        Context ctx = new InitialContext();
        ConnectionFactory fabrique = (ConnectionFactory) ctx.lookup("ConnectionFactory");
        Destination sujet = (Destination) ctx.lookup("⟦sujetMeteo⟧");
        Connection connexion = fabrique.createConnection();
        Session session = connexion.createSession(false, Session.AUTO_ACKNOWLEDGE);
        //§ 2 : créer le consommateur et lui donner un écouteur
        MessageConsumer c = session.createConsumer(sujet);
        c.⟦setMessageListener⟧(new Abonne());
        //§ 3 : démarrer la réception
        ⟦connexion⟧.start();
        //§
        System.out.println("abonné prêt");
    }
}` },
    { nom: 'Editeur.java', src: `
public class Editeur {
    public static void main(String[] args) throws Exception {
        Context ctx = new InitialContext();
        ConnectionFactory fabrique = (ConnectionFactory) ctx.lookup("ConnectionFactory");
        Destination sujet = (Destination) ctx.lookup("sujetMeteo");
        Connection connexion = fabrique.createConnection();
        Session session = connexion.createSession(false, Session.AUTO_ACKNOWLEDGE);
        //§ publier "soleil, 24 degrés" sur le sujet
        MessageProducer p = session.createProducer(⟦sujet⟧);
        p.send(session.⟦createTextMessage⟧("soleil, 24 degrés"));
        //§
        connexion.close();
    }
}` }],
  tests: [{ nom: 'Les deux abonnés reçoivent le même message', etapes: [courtier, { id: 'abonne1', main: 'Abonne', attend: { sortie: 'prêt' }, delai: 6000 }, { id: 'abonne2', main: 'Abonne', attend: { sortie: 'prêt' }, delai: 6000 }, { id: 'editeur', main: 'Editeur', fin: true, delai: 6000 }, { pause: 500 }], attendu: { abonne1: ['météo : soleil, 24 degrés'], abonne2: ['météo : soleil, 24 degrés'] } }],
  indices: ['Avec un `topic`, tous les abonnés présents reçoivent. Avec une `queue`, un seul récepteur.', 'Le fournisseur appelle `onMessage` tout seul : pas de boucle à écrire.'],
},
];
