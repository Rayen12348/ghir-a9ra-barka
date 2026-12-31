@Entity
public class CompteBancaire {
    // la classe Compte du diagramme
    @Id
    private Integer idCompte;
    private Double montant;
    // un compte a un seul client
    @ManyToOne
    @JsonIgnore     // évite une boucle
    private Client client;
    // constructeur vide, get et set
}
