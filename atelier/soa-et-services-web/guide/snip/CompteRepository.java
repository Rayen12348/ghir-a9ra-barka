@Repository
public interface CompteRepository extends JpaRepository<Compte, String> {
    List<Compte> findByTitulaire(String titulaire);
    List<Compte> findAllByOrderBySoldeDesc();
    List<Compte> findByTitulaireAndSoldeGreaterThanEqual(String titulaire, double solde);
    @Transactional
    void deleteByDateDernierMouvementBefore(Date date);
    List<Compte> findByDateCreationBetween(Date debut, Date fin);
    List<Compte> findBySoldeBetween(double min, double max);
    List<Compte> findByDescriptionContaining(String mot);
    Compte findByNumCompte(String numCompte);
}
