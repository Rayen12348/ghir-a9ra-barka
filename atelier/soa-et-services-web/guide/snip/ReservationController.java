@RestController
@RequestMapping("/reservations")
public class ReservationController {

    @Autowired
    private ReservationRepository repo;

    @PostMapping
    public Reservation ajouter(@RequestBody Reservation r) {
        return repo.save(r);
    }
    @GetMapping
    public List<Reservation> toutes() {
        return repo.findAll();
    }
    @GetMapping("/{id}")
    public Reservation une(@PathVariable Integer id) {
        return repo.findById(id).orElse(null);
    }
    @PutMapping("/{id}")
    public Reservation modifier(@PathVariable Integer id, @RequestBody Reservation r) {
        r.setId(id);
        return repo.save(r);
    }
    @DeleteMapping("/{id}")
    public void annuler(@PathVariable Integer id) {
        repo.deleteById(id);
    }
}
