@Entity
@Table(name = "utilisateur")             // « user » est un mot réservé dans H2
public class User {
    @Id
    private String login;
    private String motDePasse;
    private String nom;
    private String prenom;
    // constructeur vide, getters et setters
}
