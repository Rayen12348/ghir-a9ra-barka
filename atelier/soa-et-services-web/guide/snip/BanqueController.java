@RestController
public class BanqueController {

    @Autowired
    private ClientRepository clients;
    @Autowired
    private CompteBancaireRepository comptes;

    @GetMapping("/rechercher")                                  // /rechercher?nom=Salah
    public List<Client> rechercher(@RequestParam String nom) {
        return clients.findByNom(nom);
    }
    @GetMapping("/client")
    public List<Client> tous() {
        return clients.findAll();
    }
    @GetMapping("/client/{idClient}")
    public Client un(@PathVariable Integer idClient) {
        return clients.findById(idClient).orElse(null);
    }
    @PutMapping("/client/{idClient}")
    public Client modifier(@PathVariable Integer idClient, @RequestBody Client nouveau) {
        Client c = clients.findById(idClient).orElse(null);
        if (c != null) {
            c.setNom(nouveau.getNom());
            c.setPrenom(nouveau.getPrenom());
            c.setAdr(nouveau.getAdr());
            c.setTel(nouveau.getTel());
            clients.save(c);
        }
        return c;
    }
    @PutMapping("/credit/{idCompte}/{somme}")
    public CompteBancaire crediter(@PathVariable Integer idCompte, @PathVariable Double somme) {
        CompteBancaire c = comptes.findById(idCompte).orElse(null);
        if (c != null) {
            c.setMontant(c.getMontant() + somme);
            comptes.save(c);
        }
        return c;
    }
    @PutMapping("/debit/{idCompte}/{somme}")
    public CompteBancaire debiter(@PathVariable Integer idCompte, @PathVariable Double somme) {
        CompteBancaire c = comptes.findById(idCompte).orElse(null);
        if (c != null && c.getMontant() >= somme) {             // pas de découvert
            c.setMontant(c.getMontant() - somme);
            comptes.save(c);
        }
        return c;
    }
    @PutMapping("/virement/{idCompte1}/{idCompte2}/{somme}")
    @Transactional                                              // tout, ou rien
    public String virement(@PathVariable Integer idCompte1, @PathVariable Integer idCompte2,
                           @PathVariable Double somme) {
        CompteBancaire source = comptes.findById(idCompte1).orElse(null);
        CompteBancaire dest = comptes.findById(idCompte2).orElse(null);
        if (source == null || dest == null || source.getMontant() < somme)
            return "Virement refusé";
        debiter(idCompte1, somme);
        crediter(idCompte2, somme);
        return "Virement effectué";
    }
}
