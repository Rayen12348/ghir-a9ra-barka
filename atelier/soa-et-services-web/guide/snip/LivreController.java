@⟦RestController⟧
@⟦RequestMapping("/livres")⟧
public class LivreController {

    @⟦Autowired⟧
    private LivreRepository livreRepository;

    // a. Ajouter un livre
    @⟦PostMapping⟧("/⟦add⟧")
    public Livre addLivre(@⟦RequestBody⟧ Livre livre) {
        return livreRepository.⟦save⟧(livre);
    }
    // b. Livres d'un auteur donné
    @⟦GetMapping⟧("/⟦auteur/{nom}⟧")
    public List<Livre> getByAuteur(@⟦PathVariable⟧ String nom) {
        return livreRepository.⟦findByAuteur⟧(nom);
    }
    // c. Tous les livres, triés par titre croissant
    @⟦GetMapping⟧("/⟦all/titre-asc⟧")
    public List<Livre> getAllSortedByTitre() {
        return livreRepository.⟦findAllByOrderByTitreAsc⟧();
    }
    // d. Livres d'un auteur dont le prix <= valeur donnée
    @⟦GetMapping⟧("/⟦auteur/{nom}/prix-max/{prix}⟧")
    public List<Livre> getByAuteurAndPrixMax(@⟦PathVariable⟧ String nom,
                                             @⟦PathVariable⟧ double prix) {
        return livreRepository.⟦findByAuteurAndPrixLessThanEqual⟧(nom, prix);
    }
    // e. Supprimer les livres publiés après une date donnée
    @⟦DeleteMapping⟧("/⟦delete-after/{date}⟧")
    public void deleteAfter(@⟦PathVariable⟧ Date date) {
        livreRepository.⟦deleteByDatePublicationAfter⟧(date);
    }
    // f. Nombre de livres publiés entre deux dates
    @⟦GetMapping⟧("/⟦published-between/{start}/{end}⟧")
    public long countPublishedBetween(@⟦PathVariable⟧ Date start, @⟦PathVariable⟧ Date end) {
        return livreRepository.⟦countByDatePublicationBetween⟧(start, end);
    }
    // g. Livres dont le titre commence par un mot
    @⟦GetMapping⟧("/⟦titre-start/{prefixe}⟧")
    public List<Livre> getByTitreStart(@⟦PathVariable⟧ String prefixe) {
        return livreRepository.⟦findByTitreStartingWith⟧(prefixe);
    }
    // h. Livres disponibles
    @⟦GetMapping⟧("/⟦disponibles⟧")
    public List<Livre> getDisponibles() {
        return livreRepository.⟦findByDisponibleTrue⟧();
    }
    // i. Modifier le prix d'un livre
    @⟦PutMapping⟧("⟦/update-prix/{isbn}/{prix}⟧")
    public Livre updatePrix(@⟦PathVariable⟧ String isbn, @⟦PathVariable⟧ double prix) {
        Livre livre = livreRepository.⟦findByIsbn⟧(isbn);
        if (livre != null) {
            livre.⟦setPrix⟧(prix);
            livreRepository.⟦save⟧(livre);
        }
        return livre;
    }
}
