@⟦RestController⟧
@⟦RequestMapping("/comptes")⟧
public class CompteController {

    @Autowired
    private CompteRepository compteRepository;

    // a. Ajouter un compte
    @⟦PostMapping⟧("/⟦add⟧")
    public Compte addCompte(@⟦RequestBody⟧ Compte compte) {
        return compteRepository.⟦save⟧(compte);
    }
    // b. Récupérer la liste des comptes d'un client donné (titulaire)
    @⟦GetMapping⟧("/⟦titulaire/{nom}⟧")
    public List<Compte> getComptesByTitulaire(@⟦PathVariable⟧ String nom) {
        return compteRepository.⟦findByTitulaire⟧(nom);
    }
    // c. Récupérer tous les comptes ordonnés par solde décroissant
    @⟦GetMapping⟧("/⟦all/solde-desc⟧")
    public List<Compte> getAllComptesSortedBySolde() {
        return compteRepository.⟦findAllByOrderBySoldeDesc⟧();
    }
    // d. Comptes d'un client dont le solde >= valeur donnée
    @⟦GetMapping⟧("/⟦titulaire/{nom}/solde-min/{solde}⟧")
    public List<Compte> getComptesByTitulaireAndSoldeMin(@PathVariable String nom,
                                                         @PathVariable double solde) {
        return compteRepository.⟦findByTitulaireAndSoldeGreaterThanEqual⟧(nom, solde);
    }
    // e. Supprimer les comptes dont la date du dernier mouvement < date donnée
    @⟦DeleteMapping⟧("/⟦delete-before/{date}⟧")
    public void deleteComptesBefore(@PathVariable Date date) {
        compteRepository.⟦deleteByDateDernierMouvementBefore⟧(date);
    }
    // f. Comptes créés entre deux dates + compter le nombre
    @⟦GetMapping⟧("/⟦created-between/{start}/{end}⟧")
    public long comptesCreatedBetween(@⟦PathVariable⟧ Date start, @⟦PathVariable⟧ Date end) {
        List<Compte> comptes = compteRepository.⟦findByDateCreationBetween⟧(start, end);
        return comptes.size();
    }
    // g. Comptes dont le solde est compris entre deux montants
    @⟦GetMapping⟧("/⟦solde-between/{min}/{max}⟧")
    public List<Compte> getComptesBySoldeRange(@⟦PathVariable⟧ double min,
                                               @⟦PathVariable⟧ double max) {
        return compteRepository.⟦findBySoldeBetween⟧(min, max);
    }
    // h. Comptes dont la description contient un mot
    @⟦GetMapping⟧("/⟦description-search/{keyword}⟧")
    public List<Compte> getComptesByDescription(@⟦PathVariable⟧ String keyword) {
        return compteRepository.⟦findByDescriptionContaining⟧(keyword);
    }
    // i. Mettre à jour un compte par numéro avec nouveau solde
    @⟦PutMapping⟧("⟦/update-solde/{numCompte}/{solde}⟧")
    public Compte updateSolde(@⟦PathVariable⟧ String numCompte, @⟦PathVariable⟧ double solde) {
        Compte compte = compteRepository.⟦findByNumCompte⟧(numCompte);
        if (compte != null) {
            compte.setSolde(solde);
            compteRepository.⟦save⟧(compte);
        }
        return compte;
    }
}
