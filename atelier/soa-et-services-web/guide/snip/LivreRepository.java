public interface LivreRepository extends JpaRepository<Livre, String> {
    List<Livre> findByAuteur(String auteur);
    List<Livre> findAllByOrderByTitreAsc();
    List<Livre> findByAuteurAndPrixLessThanEqual(String auteur, double prix);
    @Transactional
    void deleteByDatePublicationAfter(Date date);
    long countByDatePublicationBetween(Date debut, Date fin);
    List<Livre> findByTitreStartingWith(String prefixe);
    List<Livre> findByDisponibleTrue();
    Livre findByIsbn(String isbn);
}
