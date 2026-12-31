@Entity
public class Livre {
    @Id
    private String isbn;
    private String titre;
    private String auteur;
    private double prix;
    private Date datePublication;
    private boolean disponible;
}
