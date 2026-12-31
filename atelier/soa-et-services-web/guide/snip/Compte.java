@Entity
public class Compte {
    @Id
    private String numCompte;
    private String titulaire;
    private double solde;
    private String description;
    private Date dateCreation;           // java.sql.Date
    private Date dateDernierMouvement;
    // constructeur vide, getters et setters
}
