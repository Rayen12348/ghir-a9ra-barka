@Entity
public class Vol {
    @Id
    private String numero;
    private String compagnie;
    private String depart;
    private String arrivee;
    private double prix;
    private String porte;
    private boolean annule;
}
