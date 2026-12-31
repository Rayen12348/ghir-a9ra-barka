@RestController
@RequestMapping("/users")
public class GrUser {

    @Autowired
    private UserRepository repo;

    @PostMapping                                    // ajouter
    public User ajouter(@RequestBody User user) {
        return repo.save(user);
    }
    @PutMapping("/{login}")                         // modifier
    public User modifier(@PathVariable String login, @RequestBody User user) {
        user.setLogin(login);                       // l'URL dit quel utilisateur modifier
        return repo.save(user);
    }
    @GetMapping("/{login}")                         // consulter
    public User consulter(@PathVariable String login) {
        return repo.findById(login).orElse(null);
    }
    @DeleteMapping("/{login}")                      // supprimer
    public void supprimer(@PathVariable String login) {
        repo.deleteById(login);
    }
}
