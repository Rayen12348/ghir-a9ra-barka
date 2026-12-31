@⟦RestController⟧
@⟦RequestMapping⟧("/InstitutREST/Inscription/Etudiant")
public class EtudiantController {
⟪|    @Autowired
⟫    private EtudiantRepository repo;

    // 1) Inscrire un nouvel étudiant
    @⟦PostMapping⟧
    public Etudiant ajouterEtudiant(@⟦RequestBody⟧ Etudiant etu) {
        return repo.⟦save⟧(etu);
    }
    // 2) Récupérer tous les étudiants inscrits
    @⟦GetMapping⟧
    public List<Etudiant> getAllEtudiants() {
        return repo.⟦findAll⟧();
    }
    // 3) Récupérer un étudiant par son identifiant
    @⟦GetMapping⟧("/⟦{id}⟧")
    public Etudiant getEtudiantById(@⟦PathVariable⟧ String id) {
        return repo.⟦findEtudiantById⟧(id);
    }
    // 4) Supprimer un étudiant par son identifiant
    @⟦DeleteMapping⟧("/⟦{id}⟧")
    public void supprimerEtudiant(@⟦PathVariable⟧ String id) {
        repo.⟦deleteById⟧(id);
    }
    // 5) Chercher les étudiants par NOM et par EMAIL
    @⟦GetMapping⟧("/⟦{nom}⟧/⟦{email}⟧")
    public List<Etudiant> rechercherEtudiants(
            @⟦PathVariable⟧ String nom,
            @⟦PathVariable⟧ String email) {
        return repo.⟦findByNomAndEmail⟧(nom, email);
    }
}
