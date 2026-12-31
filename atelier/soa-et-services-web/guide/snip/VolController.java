@⟦RestController⟧
@⟦RequestMapping("/vols")⟧
public class VolController {

    @Autowired
    private VolRepository volRepository;

    // a. Ajouter un vol
    @⟦PostMapping⟧("/⟦add⟧")
    public Vol addVol(@⟦RequestBody⟧ Vol vol) {
        return volRepository.⟦save⟧(vol);
    }
    // b. Un vol par son numéro (null s'il n'existe pas)
    @⟦GetMapping⟧("/⟦numero/{numero}⟧")
    public Vol getVol(@⟦PathVariable⟧ String numero) {
        return volRepository.findById(numero).⟦orElse(null)⟧;
    }
    // c. Vols entre deux villes
    @⟦GetMapping⟧("/⟦trajet/{depart}/{arrivee}⟧")
    public List<Vol> getTrajet(@⟦PathVariable⟧ String depart, @⟦PathVariable⟧ String arrivee) {
        return volRepository.⟦findByDepartAndArrivee⟧(depart, arrivee);
    }
    // d. Vols d'une ville de départ, du moins cher au plus cher
    @⟦GetMapping⟧("/⟦depart/{ville}/prix-asc⟧")
    public List<Vol> getDepartsParPrix(@⟦PathVariable("ville")⟧ String v) {
        return volRepository.⟦findByDepartOrderByPrixAsc⟧(v);
    }
    // e. Nombre de vols d'une compagnie
    @⟦GetMapping⟧("/⟦count/{compagnie}⟧")
    public long compter(@⟦PathVariable⟧ String compagnie) {
        return volRepository.⟦countByCompagnie⟧(compagnie);
    }
    // f. Vols dont le prix est strictement inférieur à une valeur
    @⟦GetMapping⟧("/⟦moins-cher/{prix}⟧")
    public List<Vol> moinsCher(@⟦PathVariable⟧ double prix) {
        return volRepository.⟦findByPrixLessThan⟧(prix);
    }
    // g. Vols sans porte d'embarquement (porte absente)
    @⟦GetMapping⟧("/⟦sans-porte⟧")
    public List<Vol> sansPorte() {
        return volRepository.⟦findByPorteIsNull⟧();
    }
    // h. Supprimer les vols annulés
    @⟦DeleteMapping⟧("/⟦annules⟧")
    public void supprimerAnnules() {
        volRepository.⟦deleteByAnnuleTrue⟧();
    }
    // i. Remplacer toutes les informations d'un vol
    @⟦PutMapping⟧("⟦/update/{numero}⟧")
    public Vol update(@⟦PathVariable⟧ String numero, @⟦RequestBody⟧ Vol vol) {
        vol.⟦setNumero⟧(numero);
        return volRepository.⟦save⟧(vol);
    }
}
