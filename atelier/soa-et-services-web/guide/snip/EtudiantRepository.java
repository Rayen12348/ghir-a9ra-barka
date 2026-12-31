@Repository
public interface EtudiantRepository extends JpaRepository<Etudiant, String> {
    Etudiant findEtudiantById(String id);
    List<Etudiant> findByNomAndEmail(String nom, String email);
}
