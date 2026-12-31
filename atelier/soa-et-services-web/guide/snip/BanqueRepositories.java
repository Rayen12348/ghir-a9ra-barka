public interface ClientRepository extends JpaRepository<Client, Integer> {
    List<Client> findByNom(String nom);
}
public interface CompteBancaireRepository extends JpaRepository<CompteBancaire, Integer> { }
