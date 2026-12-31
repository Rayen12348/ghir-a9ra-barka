public interface VolRepository extends JpaRepository<Vol, String> {
    List<Vol> findByDepartAndArrivee(String depart, String arrivee);
    List<Vol> findByDepartOrderByPrixAsc(String depart);
    long countByCompagnie(String compagnie);
    List<Vol> findByPrixLessThan(double prix);
    List<Vol> findByPorteIsNull();
    @Transactional
    void deleteByAnnuleTrue();
}
