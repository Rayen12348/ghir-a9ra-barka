@Entity
public class Client {
    @Id
    private Integer idClient;
    private String nom;
    private String prenom;
    private String adr;
    private String tel;
    // un client a 0..* comptes
    @OneToMany(mappedBy = "client")
    private List<CompteBancaire> comptes
        = new ArrayList<>();
    // constructeur vide, get et set
}
