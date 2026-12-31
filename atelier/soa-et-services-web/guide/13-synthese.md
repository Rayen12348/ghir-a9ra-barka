@@chap Synthèse | À relire la veille | Tout ce qu'il faut avoir en tête en entrant dans la salle.

@@cols

### XML bien formé

- une seule racine
- balises fermées, sans chevauchement
- même casse à l'ouverture et à la fermeture
- `attribut="valeur"`, guillemets autour de la valeur
- `&amp;` et `&lt;` dans le texte
- `<?xml version="1.0" encoding="UTF-8"?>`

### XSD

- `element` > `complexType` > `sequence` > `element`
- `attribute` après `</xs:sequence>`
- `minOccurs`, `maxOccurs` : 1 par défaut
- `use="required"` pour un attribut
- valeurs imposées : `simpleType`, `restriction`, `enumeration`
- texte + attribut : `simpleContent`, `extension`
- date `2026-01-13`, décimal `4.5`, booléen `true`

@@col

### REST

- POST créer, GET lire, PUT modifier, DELETE supprimer
- 200 OK, 201 créé, 400 demande mauvaise, 404 introuvable, 500 le programme a planté
- sans état ; une ressource, une URI

### Contrôleur

- `@RestController`, `@RequestMapping("/base")`
- `{x}` dans l'URL : `@PathVariable`
- objet dans le corps : `@RequestBody`
- `?x=…` : `@RequestParam`
- `@Autowired` devant le repository

### Repository

- `extends JpaRepository<Entite, TypeId>`
- `save`, `findAll`, `findById` (Optional), `deleteById`
- tri de tout : `findAllByOrderBy…Desc`
- `deleteBy…` : `@Transactional`

@@endcols

## Les mots-clés JPA fournis à l'examen

| Mot-clé | Exemple | Condition | Paramètres |
|---|---|---|---|
| `And`, `Or` | `findByLastnameAndFirstname` | `x = ?1 and y = ?2` | 2 |
| `Is`, `Equals` | `findByFirstnameIs` | `x = ?1` | 1 |
| `Between` | `findByStartDateBetween` | `x between ?1 and ?2` | 2 |
| `LessThan`, `LessThanEqual` | `findByAgeLessThan` | `x < ?1`, `x <= ?1` | 1 |
| `GreaterThan`, `GreaterThanEqual` | `findByAgeGreaterThan` | `x > ?1`, `x >= ?1` | 1 |
| `After`, `Before` | `findByStartDateAfter` | `x > ?1`, `x < ?1` | 1 |
| `IsNull`, `IsNotNull` | `findByAgeIsNull` | `x is null` | 0 |
| `Like`, `NotLike` | `findByFirstnameLike` | `x like ?1`, les `%` sont à fournir | 1 |
| `StartingWith` | `findByFirstnameStartingWith` | `x like 'mot%'` | 1 |
| `EndingWith` | `findByFirstnameEndingWith` | `x like '%mot'` | 1 |
| `Containing` | `findByFirstnameContaining` | `x like '%mot%'` | 1 |
| `OrderBy` | `findByAgeOrderByLastnameDesc` | `order by y desc` | |
| `Not` | `findByLastnameNot` | `x <> ?1` | 1 |
| `In`, `NotIn` | `findByAgeIn(Collection<Age> ages)` | `x in ?1` | 1 |
| `True`, `False` | `findByActiveTrue()` | `x = true` | 0 |
| `IgnoreCase` | `findByFirstnameIgnoreCase` | sans tenir compte des majuscules | 1 |
| `Distinct` | `findDistinctByLastname` | sans doublons | |

> [!retenir] Si une question de cours est posée
> Définir la **SOA** et citer ses principes · couplage **fort** et **faible** · les **trois acteurs** · document **bien formé** et **valide** · **REST** et « **sans état** ».
