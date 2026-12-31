public interface ReservationRepository extends JpaRepository<Reservation, Integer> {
    // 1. réservations d'une chambre qui ne sont pas payées
    List<Reservation> findByChambreAndPayeeFalse(int chambre);
    // 2. réservations dont l'arrivée est postérieure à une date, triées par arrivée
    List<Reservation> findByArriveeAfterOrderByArriveeAsc(Date date);
    // 3. la même idée en JPQL : client donné ET montant > min
    @Query("SELECT r FROM Reservation r WHERE r.client = :client AND r.montant > :min")
    List<Reservation> grosMontants(@Param("client") String client, @Param("min") double min);
}
