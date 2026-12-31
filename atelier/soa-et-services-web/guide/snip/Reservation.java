@Entity
public class Reservation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String client;
    private int chambre;
    private double montant;
    private Date arrivee;
    private boolean payee;
}
