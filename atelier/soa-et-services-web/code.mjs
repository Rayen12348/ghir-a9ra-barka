import fs from 'node:fs';
import path from 'node:path';
// The files of the guide: ⟦blank⟧ and ⟪wrong|right⟫. brut = as in the exam, juste = corrected.
const lire = (f) => fs.readFileSync(path.join(import.meta.dirname, 'guide/snip', f), 'utf8').trimEnd();
const juste = (t) => t.replace(/⟪([^|⟫]*)\|([^⟫]*)⟫/g, '$2');
const faux = (t) => t.replace(/⟪([^|⟫]*)\|([^⟫]*)⟫/g, '$1');
const plein = (t) => juste(t).replace(/⟦([^⟧]*)⟧/g, '$1');
const sol = (f) => plein(lire(f));
const J = String.fromCharCode(166); // ¦ between two accepted answers
const ou = (t, m) => Object.entries(m).reduce((s, [a, b]) => s.replaceAll(`⟦${a}⟧`, `⟦${[a, ...b].join(J)}⟧`), t);
// Level 2: each commented method of a controller becomes a part to write.
const parties = (t) => t.replace(/^    \/\/ (.+)\n([\s\S]*?^    \}$)/gm, '    //§ $1\n$2\n    //§');
// The repository exists but isn't shown, as in the exam: any well-named method works.
const VIDE = (e, id) => `public interface ${e}Repository extends JpaRepository<${e}, ${id}> { }`;
const donne = (nom, src, x = {}) => ({ nom, src, donne: 1, ...x });

const C = { Compte: [
  { numCompte: 'C1', titulaire: 'Salah', solde: 500, description: 'compte courant', dateCreation: '2025-03-01', dateDernierMouvement: '2025-11-02' },
  { numCompte: 'C2', titulaire: 'Salah', solde: 2500, description: 'épargne logement', dateCreation: '2024-05-10', dateDernierMouvement: '2024-12-31' },
  { numCompte: 'C3', titulaire: 'Amira', solde: 1200, description: 'compte courant pro', dateCreation: '2025-09-15', dateDernierMouvement: '2026-01-05' },
  { numCompte: 'C4', titulaire: 'Youssef', solde: 90, description: 'livret', dateCreation: '2023-02-20', dateDernierMouvement: '2025-01-01' }] };
const L = { Livre: [
  { isbn: '978-1', titre: 'Java et XML', auteur: 'Leila', prix: 45.9, datePublication: '2021-05-12', disponible: true },
  { isbn: '978-2', titre: 'REST en pratique', auteur: 'Karim', prix: 30, datePublication: '2023-01-20', disponible: false },
  { isbn: '978-3', titre: 'Java avancé', auteur: 'Leila', prix: 60, datePublication: '2024-09-01', disponible: true },
  { isbn: '978-4', titre: 'Bases de données', auteur: 'Leila', prix: 25, datePublication: '2019-03-15', disponible: false }] };
const V = { Vol: [
  { numero: 'TU512', compagnie: 'Tunisair', depart: 'Tunis', arrivee: 'Paris', prix: 420, porte: 'A3', annule: false },
  { numero: 'TU720', compagnie: 'Tunisair', depart: 'Monastir', arrivee: 'Lyon', prix: 310, porte: null, annule: false },
  { numero: 'AF100', compagnie: 'Air France', depart: 'Tunis', arrivee: 'Paris', prix: 380, porte: 'B1', annule: true },
  { numero: 'BJ800', compagnie: 'Nouvelair', depart: 'Tunis', arrivee: 'Nice', prix: 250, porte: null, annule: false }] };
const E = { Etudiant: [{ id: 'E1', nom: 'Salah', prenom: 'Ali', email: 'ali@isima.tn' }, { id: 'E2', nom: 'Salah', prenom: 'Nour', email: 'nour@isima.tn' }, { id: 'E3', nom: 'Trabelsi', prenom: 'Ines', email: 'ines@isima.tn' }] };
const R = { Reservation: [{ id: 1, client: 'Salah', chambre: 12, montant: 240, arrivee: '2026-02-01', payee: false }, { id: 2, client: 'Amira', chambre: 12, montant: 90, arrivee: '2026-01-10', payee: true }, { id: 3, client: 'Salah', chambre: 7, montant: 60, arrivee: '2026-01-20', payee: false }] };
const B = { Client: [{ idClient: 1, nom: 'Salah', prenom: 'Ali', adr: 'Mahdia', tel: '22' }, { idClient: 2, nom: 'Amira', prenom: 'Nour', adr: 'Sousse', tel: '55' }], CompteBancaire: [{ idCompte: 1, montant: 150, client: 1 }, { idCompte: 2, montant: 200, client: 2 }, { idCompte: 3, montant: 40, client: 1 }] };

const xsd = (o) => ({ moteur: 'xml', mode: 'xsd', lang: 'xml', chap: 'xsd', section: 'xsd-s2', ...o });
const xml = (o) => ({ moteur: 'xml', mode: 'xml', lang: 'xml', chap: 'xml', section: 'xml-s3', ...o });
const java = (o) => ({ moteur: 'spring', lang: 'java', chap: 'rest', section: 'rest-s3', auto: true, ...o });
const orders = sol('ex_orders.xml');
const biblio = sol('b1_biblio.xml');
const vols = sol('b2_vols.xml');
const recettes = sol('recettes.xml');
const stages = lire('b3_stage.xml');
const classe = lire('c3_etudiants.xml');
const FAUTES = 'Lis le document **deux fois** : une fois pour la forme, une fois avec le schéma sous les yeux.';
// Level 3 of an XSD: the document is given, the schema is to write.
const urlTable = (l) => `\n\n| | Méthode | URI |\n|---|---|---|\n${l.map(([k, m, u]) => `| ${k} | ${m} | \`${u}\` |`).join('\n')}`;

export default [
// ── XSD ──
xsd({ id: 'xsd-premier', titre: 'Le premier schéma', resume: 'Un livre, deux éléments : le motif de base.', enonce: 'Écris le schéma d’un `livre` qui contient un `titre` (texte) puis un `prix` (nombre à virgule).\n\n```xml\n<livre>\n  <titre>Java</titre>\n  <prix>45.90</prix>\n</livre>\n```', indices: ['Les poupées russes : element, complexType, sequence, element.', 'Un nombre à virgule : `xs:decimal`.', 'Chaque balise ouverte se referme, dans l’ordre inverse.'], lecon: 'C’est **le** motif : `element` > `complexType` > `sequence` > `element`. Tout le reste de l’examen le répète.',
  valides: [['le livre de l’énoncé', '<livre><titre>Java</titre><prix>45.90</prix></livre>']], invalides: [['un livre sans prix', '<livre><titre>Java</titre></livre>'], ['le prix avant le titre', '<livre><prix>3</prix><titre>Java</titre></livre>'], ['un prix écrit 45,90', '<livre><titre>J</titre><prix>45,90</prix></livre>']],
  fichiers: [{ nom: 'livre.xsd', src: `<?xml version="1.0" encoding="UTF-8"?>
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
  <!--§ l’élément livre, avec titre puis prix -->
  <xs:⟦element⟧ name="livre">
    <xs:⟦complexType⟧>
      <xs:⟦sequence⟧>
        <xs:⟦element⟧ name="titre" type="⟦xs:string⟧"/>
        <xs:element name="prix" type="⟦xs:decimal⟧"/>
      </xs:⟦sequence⟧>
    </xs:⟦complexType⟧>
  </xs:⟦element⟧>
  <!--§ -->
</xs:schema>` }] }),
xsd({ id: 'xsd-attributs', section: 'xsd-s4', titre: 'Attributs et occurrences', resume: 'Obligatoire, facultatif, répété.', enonce: 'Écris le schéma d’un `menu` : au moins un `plat`, sans limite. Un plat a un `nom`, une `description` **facultative** et un attribut `prix` **obligatoire** (nombre à virgule).\n\n```xml\n<menu>\n  <plat prix="12.5">\n    <nom>Couscous</nom>\n    <description>Au poisson</description>\n  </plat>\n  <plat prix="6"><nom>Brik</nom></plat>\n</menu>\n```', indices: ['Facultatif : `minOccurs="0"`. Sans limite : `maxOccurs="unbounded"`.', 'L’attribut vient **après** `</xs:sequence>`.', 'Attribut obligatoire : `use="required"`.'], lecon: '`minOccurs` et `maxOccurs` vont sur un **élément**, `use` sur un **attribut**.',
  valides: [['le menu de l’énoncé', '<menu><plat prix="12.5"><nom>Couscous</nom><description>x</description></plat><plat prix="6"><nom>Brik</nom></plat></menu>']], invalides: [['un menu vide', '<menu></menu>'], ['un plat sans prix', '<menu><plat><nom>Brik</nom></plat></menu>'], ['un plat sans nom', '<menu><plat prix="6"></plat></menu>'], ['un prix en lettres', '<menu><plat prix="six"><nom>B</nom></plat></menu>'], ['deux descriptions', '<menu><plat prix="6"><nom>B</nom><description>a</description><description>b</description></plat></menu>']],
  fichiers: [{ nom: 'menu.xsd', src: `<?xml version="1.0" encoding="UTF-8"?>
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
  <xs:element name="menu">
    <xs:complexType>
      <xs:sequence>
        <!--§ des plats, au moins un -->
        <xs:element name="plat" type="platType" ⟦maxOccurs⟧="⟦unbounded⟧"/>
        <!--§ -->
      </xs:sequence>
    </xs:complexType>
  </xs:element>
  <!--§ le type d’un plat -->
  <xs:⟦complexType⟧ name="⟦platType⟧">
    <xs:sequence>
      <xs:element name="nom" type="xs:string"/>
      <xs:element name="description" type="xs:string" ⟦minOccurs⟧="0"/>
    </xs:sequence>
    <xs:⟦attribute⟧ name="prix" type="xs:decimal" ⟦use⟧="⟦required⟧"/>
  </xs:complexType>
  <!--§ -->
</xs:schema>` }] }),
xsd({ id: 'xsd-choix', section: 'xsd-s4', titre: 'Un paiement au choix', resume: '`choice` et `enumeration`.', enonce: 'Un `paiement` a un `montant`, puis **soit** une `carte` (texte), **soit** un `cheque` (texte). Son attribut `devise`, obligatoire, vaut `DT` ou `EUR`.\n\n```xml\n<paiement devise="DT">\n  <montant>120.5</montant>\n  <carte>4970</carte>\n</paiement>\n```', indices: ['Un seul des deux : `xs:choice`, placé dans la `sequence`.', 'La devise a son propre `simpleType`.', '`restriction base="xs:string"`, puis une `enumeration` par valeur.'], lecon: '`sequence` : tous, dans l’ordre. `choice` : **un seul**. `enumeration` : la liste des valeurs permises.',
  valides: [['par carte', '<paiement devise="DT"><montant>1</montant><carte>4</carte></paiement>'], ['par chèque', '<paiement devise="EUR"><montant>1</montant><cheque>4</cheque></paiement>']], invalides: [['carte et chèque ensemble', '<paiement devise="DT"><montant>1</montant><carte>4</carte><cheque>4</cheque></paiement>'], ['ni l’un ni l’autre', '<paiement devise="DT"><montant>1</montant></paiement>'], ['une devise inconnue', '<paiement devise="USD"><montant>1</montant><carte>4</carte></paiement>'], ['sans devise', '<paiement><montant>1</montant><carte>4</carte></paiement>']],
  fichiers: [{ nom: 'paiement.xsd', src: `<?xml version="1.0" encoding="UTF-8"?>
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
  <!--§ l’élément paiement -->
  <xs:element name="paiement">
    <xs:complexType>
      <xs:sequence>
        <xs:element name="montant" type="xs:decimal"/>
        <xs:⟦choice⟧>
          <xs:element name="carte" type="xs:string"/>
          <xs:element name="cheque" type="xs:string"/>
        </xs:⟦choice⟧>
      </xs:sequence>
      <xs:attribute name="devise" type="⟦deviseType⟧" use="required"/>
    </xs:complexType>
  </xs:element>
  <!--§ les deux devises permises -->
  <xs:⟦simpleType⟧ name="deviseType">
    <xs:⟦restriction⟧ base="xs:string">
      <xs:⟦enumeration⟧ value="DT"/>
      <xs:⟦enumeration⟧ value="EUR"/>
    </xs:⟦restriction⟧>
  </xs:⟦simpleType⟧>
  <!--§ -->
</xs:schema>` }] }),
xsd({ id: 'xsd-orders', titre: 'orders.xsd, janvier 2026', resume: 'Le vrai sujet, 5 points.', enonce: '**Janvier 2026, exercice 1, question 1.** Complète le schéma « orders.xsd » avec les informations manquantes.\n\nUne liste de commandes peut être vide ; une commande a au moins un article. L’énoncé d’origine contenait une faute (`xmlns:xs:"…"`), corrigée ici.', niveaux: [1, 3], indices: ['Un trou suivi de `name="…"` et `type="…"` : `element`.', 'Un trou au niveau de la racine avec `name="…Type"` : `complexType`.', 'Un trou suivi de `="0"` ou `="unbounded"` : `minOccurs`, `maxOccurs`.'], lecon: 'Trois sortes de trous seulement : `element` quand il y a un nom et un type, `complexType` et `sequence` pour emboîter, `minOccurs` et `maxOccurs` pour compter.',
  valides: [['le document corrigé de l’examen', orders], ['une liste de commandes vide', '<Orders></Orders>']], invalides: [['une commande sans article', orders.replace(/<Item>[\s\S]*?<\/Item>\s*/g, '')], ['une commande sans client', orders.replace(/<Customer[\s\S]*?<\/Customer>\s*/, '')], ['une date écrite 2025/03/15', orders.replace('2025-03-15', '2025/03/15')], ['une quantité en lettres', orders.replace('<Quantity>2<', '<Quantity>deux<')], ['un prix avant la quantité', orders.replace(/(<Quantity>2<\/Quantity>)(\s*)(<UnitPrice>750.25<\/UnitPrice>)/, '$3$2$1')]],
  fichiers: [{ nom: 'orders.xsd', src: juste(lire('ex_orders.xsd')), vide: `<?xml version="1.0" encoding="utf-8"?>\n<!-- Le document à décrire :\n     Orders > Order* (OrderID) > OrderDate, Status, TotalAmount, Customer, Items\n     Customer (CustomerID) > Name, Email, Phone\n     Items > Item+ > ProductName, Quantity, UnitPrice -->\n` }] }),
xsd({ id: 'xsd-biblio', titre: 'library.xsd', resume: 'Examen blanc 1 : des noms de types manquent aussi.', enonce: 'Complète « library.xsd ». Un livre peut n’avoir **aucun exemplaire enregistré**.', niveaux: [1], indices: ['Le nom d’un type se lit là où il est utilisé : `type="BookType"`.', '« peut n’avoir aucun » : `minOccurs="0"`.'], lecon: '`BookType`, `AuthorType`, `CopiesType` et `CopyType` se lisent là où ils sont utilisés.',
  valides: [['le document corrigé', biblio]], invalides: [['un livre sans titre', biblio.replace(/<Title>.*?<\/Title>\s*/, '')], ['un livre sans ISBN', biblio.replace(/ ISBN="978-1"/, '')], ['un disponible écrit « oui »', biblio.replace('<Available>true', '<Available>oui')]],
  fichiers: [{ nom: 'library.xsd', src: ou(juste(lire('b1_biblio.xsd')), {}) }] }),
xsd({ id: 'xsd-vols', section: 'xsd-s3', titre: 'vols.xsd', resume: 'Examen blanc 2 : énumération et texte avec attribut.', enonce: 'Complète « vols.xsd ». L’état d’un vol ne peut prendre que **trois valeurs**, et la remarque est **facultative**.', niveaux: [1], indices: ['Valeurs imposées : `simpleType`, `restriction`, `enumeration`.', 'Texte et attribut : `simpleContent`, `extension`.'], lecon: 'Deux motifs à reconnaître : **valeurs imposées** et **texte + attribut**.',
  valides: [['le document corrigé', vols]], invalides: [['un état inconnu', vols.replace('<etat>prévu', '<etat>parti')], ['un départ sans heure', vols.replace(/<depart heure="[^"]*"/, '<depart')], ['deux vols de même numéro', vols.replace('TU720', 'TU512')]],
  fichiers: [{ nom: 'vols.xsd', src: juste(lire('b2_vols.xsd')) }] }),
xsd({ id: 'xsd-recettes', section: 'xsd-s3', titre: 'recettes.xsd', resume: 'L’exercice 2 de la série de révision.', enonce: '**Série de révision, exercice 2.** Complète le schéma des recettes. Les deux fautes du sujet (`reqired` et `xs:Integer`) sont corrigées ici.', niveaux: [1], indices: ['Six types à nommer : regarde où ils sont utilisés.', '`use="required"` pour chaque attribut.'], lecon: '`simpleContent` : un **texte et un attribut**, comme `<ingrédient quantité="500 g">semoule</ingrédient>`.',
  valides: [['la recette du couscous', recettes]], invalides: [['une recette sans identifiant', recettes.replace(' id="R1"', '')], ['un identifiant qui commence par un chiffre', recettes.replace('id="R1"', 'id="1"')], ['une étape sans numéro', recettes.replace(' numéro="1"', '')]],
  fichiers: [{ nom: 'recettes.xsd', src: juste(lire('recettes.xsd')) }] }),
xsd({ id: 'xsd-classe', section: 'xsd-s3', titre: 'classe.xsd, tout en un', resume: 'L’exemple du cours : tous les motifs réunis.', enonce: 'Écris le schéma de ce document. Le téléphone (`tel`) est facultatif, la matière vaut `SOA` ou `DAR`, la note est un nombre à virgule, il y a au moins un étudiant, et l’attribut `nom` de la classe est obligatoire.\n\n```xml\n<classe nom="GLSI 3">\n  <etudiant>\n    <nom>Salah</nom>\n    <naissance>2005-04-18</naissance>\n    <tel>22 000 000</tel>\n    <note matiere="SOA">15.5</note>\n  </etudiant>\n</classe>\n```', indices: ['Commence par la racine et `etudiantType`.', '`note` a un texte **et** un attribut.', '`matiere` a une liste de valeurs : un `simpleType`.'], lecon: 'Si tu écris celui-ci de mémoire, tu sais compléter tous les schémas de l’examen.',
  valides: [['le document du cours', classe], ['avec un téléphone', classe.replace('<note', '<tel>22</tel><note')]], invalides: [['une matière inconnue', classe.replace('matiere="SOA"', 'matiere="IOT"')], ['une note sans matière', classe.replace(' matiere="SOA"', '')], ['une note en lettres', classe.replace('15.5', 'bien')], ['une classe sans étudiant', '<classe nom="GLSI 3"></classe>'], ['une classe sans nom', classe.replace('nom="GLSI 3"', '')]],
  fichiers: [{ nom: 'classe.xsd', src: `<?xml version="1.0" encoding="UTF-8"?>
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
  <!--§ la racine classe -->
  <xs:element name="classe">
    <xs:⟦complexType⟧>
      <xs:⟦sequence⟧>
        <xs:element name="etudiant" type="etudiantType" ⟦maxOccurs⟧="unbounded"/>
      </xs:⟦sequence⟧>
      <xs:⟦attribute⟧ name="nom" type="xs:string" ⟦use⟧="required"/>
    </xs:⟦complexType⟧>
  </xs:element>
  <!--§ le type d’un étudiant -->
  <xs:complexType name="etudiantType">
    <xs:sequence>
      <xs:element name="nom" type="xs:string"/>
      <xs:element name="naissance" type="⟦xs:date⟧"/>
      <xs:element name="tel" type="xs:string" ⟦minOccurs⟧="0"/>
      <xs:element name="note" type="⟦noteType⟧"/>
    </xs:sequence>
  </xs:complexType>
  <!--§ la note : un nombre et un attribut -->
  <xs:complexType name="noteType">
    <xs:⟦simpleContent⟧>
      <xs:⟦extension⟧ base="xs:decimal">
        <xs:attribute name="matiere" type="matiereType" use="required"/>
      </xs:⟦extension⟧>
    </xs:⟦simpleContent⟧>
  </xs:complexType>
  <!--§ les matières permises -->
  <xs:⟦simpleType⟧ name="matiereType">
    <xs:⟦restriction⟧ base="xs:string">
      <xs:⟦enumeration⟧ value="SOA"/>
      <xs:⟦enumeration⟧ value="DAR"/>
    </xs:⟦restriction⟧>
  </xs:⟦simpleType⟧>
  <!--§ -->
</xs:schema>` }] }),
xsd({ id: 'xsd-stages', titre: 'stages.xsd, tout écrire', resume: 'Examen blanc 3, sans aucun trou.', enonce: 'Écris le schéma de ce document. Contraintes : au moins un stage ; `ref` et `niveau` obligatoires ; `niveau` vaut `licence` ou `master` ; `debut` facultatif ; une ou plusieurs compétences ; la durée est un entier.\n\n```xml\n<stages>\n  <stage ref="S1" niveau="licence">\n    <titre>Application web</titre>\n    <duree>4</duree>\n    <debut>2027-02-01</debut>\n    <competence>Java</competence>\n    <competence>SQL</competence>\n  </stage>\n</stages>\n```', niveaux: [3], indices: ['Trois parties : la racine, `stageType`, `niveauType`.', '`competence` : `maxOccurs="unbounded"`.'], lecon: 'Écris d’abord le squelette vide de chaque type, puis remplis.',
  valides: [['le document de l’énoncé', stages]], invalides: [['un stage sans référence', stages.replace(' ref="S1"', '')], ['un niveau « doctorat »', stages.replace('niveau="licence"', 'niveau="doctorat"')], ['une durée « quatre »', stages.replace('<duree>4', '<duree>quatre')], ['un stage sans compétence', stages.replace(/<competence>.*?<\/competence>\s*/g, '')], ['aucun stage', '<stages></stages>']],
  fichiers: [{ nom: 'stages.xsd', src: lire('b3_stage.xsd') }] }),
// ── XML à écrire ──
xml({ id: 'xml-destination', section: 'xml-s2', titre: 'La destination de voyage', resume: 'L’exercice 1 de la série de révision.', enonce: '**Série de révision, exercice 1.** Une destination est caractérisée par le **pays** et la **ville**. Elle a un ensemble de **points d’intérêt** (au moins 2), avec un attribut **type**. Elle a une section **info_voyage** avec la liste des **moyens de transport** (au moins 2) ; cette section a les attributs **meilleur_saison** et **coût_moyen**. La destination a les attributs **id** et **continent**.\n\nPour que la page puisse vérifier, utilise ces noms : `destination`, `pays`, `ville`, `points_interet` > `point_interet`, `info_voyage` > `transports` > `transport`.', niveaux: [1, 3], indices: ['« est caractérisée par » : des éléments. « possède les attributs » : des attributs.', 'Au moins deux points d’intérêt et deux transports.'], lecon: 'À l’examen, les noms et le regroupement sont **libres**. Ce qui compte : une seule racine, les attributs au bon endroit, et les « au moins 2 » respectés.',
  schema: `<?xml version="1.0" encoding="UTF-8"?><xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema"><xs:element name="destination"><xs:complexType><xs:sequence><xs:element name="pays" type="xs:string"/><xs:element name="ville" type="xs:string"/><xs:element name="points_interet"><xs:complexType><xs:sequence><xs:element name="point_interet" minOccurs="2" maxOccurs="unbounded"><xs:complexType><xs:simpleContent><xs:extension base="xs:string"><xs:attribute name="type" type="xs:string" use="required"/></xs:extension></xs:simpleContent></xs:complexType></xs:element></xs:sequence></xs:complexType></xs:element><xs:element name="info_voyage"><xs:complexType><xs:sequence><xs:element name="transports"><xs:complexType><xs:sequence><xs:element name="transport" type="xs:string" minOccurs="2" maxOccurs="unbounded"/></xs:sequence></xs:complexType></xs:element></xs:sequence><xs:attribute name="meilleur_saison" type="xs:string" use="required"/><xs:attribute name="coût_moyen" type="xs:string" use="required"/></xs:complexType></xs:element></xs:sequence><xs:attribute name="id" type="xs:string" use="required"/><xs:attribute name="continent" type="xs:string" use="required"/></xs:complexType></xs:element></xs:schema>`,
  fichiers: [{ nom: 'destination.xml', src: lire('destination.xml').replace('<destination id=', '<⟦destination⟧ ⟦id⟧=').replace('</destination>', '</⟦destination⟧>').replace('<point_interet type="monument">', '<point_interet ⟦type⟧="monument">').replace('<info_voyage meilleur_saison=', '<⟦info_voyage⟧ ⟦meilleur_saison⟧=').replace('</info_voyage>', '</⟦info_voyage⟧>') }] }),
xml({ id: 'xml-tournoi', chap: 'xsd', section: 'xsd-s4', titre: 'Le tournoi', resume: 'Examen blanc 3 : écrire un document valide pour un schéma.', enonce: 'Écris un document **valide** pour ce schéma, avec **deux matchs** : un joué, un reporté.', niveaux: [3], indices: ['`choice` : soit `score`, soit `reporte`.', 'Exactement deux équipes par match.', '`annee` est un attribut obligatoire, de type année : `2026`.'], lecon: '`choice` impose **un seul** des deux éléments, et `minOccurs="2" maxOccurs="2"` en impose exactement deux.', exige: [['<score>', 'Un match joué'], ['<reporte>', 'Un match reporté']],
  fichiers: [{ nom: 'tournoi.xml', src: lire('b3_tournoi.xml') }, donne('tournoi.xsd', lire('b3_tournoi.xsd'))] }),
// ── Spring ──
java({ id: 'bonjour', titre: 'La première méthode', resume: 'Une classe, une adresse, une réponse.', enonce: 'Écris un contrôleur qui répond à deux adresses :\n\n- `GET /bonjour` renvoie le texte `Bonjour`\n- `GET /bonjour/{prenom}` renvoie `Bonjour ` suivi du prénom', indices: ['`@RestController` sur la classe.', 'Le prénom est entre accolades dans l’URL : `@PathVariable`.'], lecon: 'L’URL choisit la méthode, `{prenom}` devient le paramètre, et le `return` devient la réponse.', essais: [['GET /bonjour', 'GET /bonjour'], ['GET /bonjour/Ines', 'GET /bonjour/Ines'], ['Avec un autre prénom', 'GET /bonjour/Salah']],
  fichiers: [{ nom: 'BonjourController.java', src: `@⟦RestController⟧
public class BonjourController {

    //§ GET /bonjour
    @⟦GetMapping⟧("/bonjour")
    public String bonjour() {
        return "Bonjour";
    }
    //§ GET /bonjour/{prenom}
    @GetMapping("/bonjour/⟦{prenom}⟧")
    public String bonjourA(@⟦PathVariable⟧ String prenom) {
        return "Bonjour " + prenom;
    }
    //§
}` }] }),
java({ id: 'etudiants', titre: 'Les inscriptions', resume: 'L’exercice 3 de la série de révision.', enonce: `**Série de révision, exercice 3.** Complète le contrôleur des inscriptions.${urlTable([['1', 'POST', '/InstitutREST/Inscription/Etudiant'], ['2', 'GET', '/InstitutREST/Inscription/Etudiant'], ['3', 'GET', '/InstitutREST/Inscription/Etudiant/{id}'], ['4', 'DELETE', '/InstitutREST/Inscription/Etudiant/{id}'], ['5', 'GET', '/InstitutREST/Inscription/Etudiant/{nom}/{email}']])}`, indices: ['Tout le début commun va dans `@RequestMapping`.', 'Questions 1 et 2 : l’URL est déjà complète, l’annotation n’a pas de parenthèses.', '`findById` renvoie un Optional : `.orElse(null)`, ou `findEtudiantById`.'], lecon: 'La réponse attendue à la question 3 est sans doute **`findById`**. En vrai, il faut lui ajouter `.orElse(null)`, ou déclarer `findEtudiantById` dans le repository.', donnees: E,
  essais: [['1. Inscrire', 'POST /InstitutREST/Inscription/Etudiant {"id":"E9","nom":"Ben Ali","prenom":"Sami","email":"s@isima.tn"}'], ['2. Lister', 'GET /InstitutREST/Inscription/Etudiant'], ['3. Par identifiant', 'GET /InstitutREST/Inscription/Etudiant/E2'], ['3. Un identifiant inconnu', 'GET /InstitutREST/Inscription/Etudiant/ZZ'], ['4. Supprimer', 'DELETE /InstitutREST/Inscription/Etudiant/E1', 'GET /InstitutREST/Inscription/Etudiant'], ['5. Par nom et e-mail', 'GET /InstitutREST/Inscription/Etudiant/Salah/nour@isima.tn']],
  fichiers: [{ nom: 'EtudiantController.java', src: parties(ou(juste(lire('EtudiantController.java')), { findEtudiantById: ['findById(id).orElse'] }).replace('⟦findEtudiantById¦findById(id).orElse⟧(id)', '⟦findEtudiantById(id)¦findById(id).orElse(null)⟧')) }, donne('Etudiant.java', lire('Etudiant.java')), donne('EtudiantRepository.java', VIDE('Etudiant', 'String'), { cache: 1 })] }),
java({ id: 'gruser', titre: 'La classe GrUser', resume: 'L’exercice 2 du TD 1 : le CRUD le plus simple.', enonce: '**TD 1, exercice 2.** Écris la classe `GrUser` : ajouter, modifier, consulter et supprimer un utilisateur, avec la base `/users` et le login dans l’URL.', section: 'rest-s1', indices: ['Une seule base, `/users`, et `/{login}` quand on vise un utilisateur.', 'Pour modifier : `@PathVariable` pour le login **et** `@RequestBody` pour l’utilisateur.', '`user.setLogin(login)` avant `save`.'], lecon: 'C’est la **méthode HTTP** qui distingue consulter, modifier et supprimer. `setLogin(login)` garantit que l’on modifie bien l’utilisateur de l’URL.', donnees: { User: [{ login: 'ali', motDePasse: 'x', nom: 'Salah', prenom: 'Ali' }] },
  essais: [['Ajouter', 'POST /users {"login":"nour","nom":"Ben Ali"}'], ['Modifier, sans login dans le JSON', 'PUT /users/ali {"motDePasse":"secret","nom":"Salah","prenom":"Ali"}'], ['Consulter', 'GET /users/ali'], ['Consulter un inconnu', 'GET /users/zoe'], ['Supprimer', 'DELETE /users/ali', 'GET /users/ali']],
  fichiers: [{ nom: 'GrUser.java', src: `@⟦RestController⟧
@⟦RequestMapping("/users")⟧
public class GrUser {

    @⟦Autowired⟧
    private UserRepository repo;

    //§ ajouter
    @⟦PostMapping⟧
    public User ajouter(@⟦RequestBody⟧ User user) {
        return repo.⟦save⟧(user);
    }
    //§ modifier
    @⟦PutMapping⟧("/{login}")
    public User modifier(@⟦PathVariable⟧ String login, @⟦RequestBody⟧ User user) {
        user.⟦setLogin⟧(login);
        return repo.save(user);
    }
    //§ consulter
    @GetMapping("⟦/{login}⟧")
    public User consulter(@PathVariable String login) {
        return repo.findById(login).⟦orElse(null)⟧;
    }
    //§ supprimer
    @⟦DeleteMapping⟧("/{login}")
    public void supprimer(@PathVariable String login) {
        repo.⟦deleteById⟧(login);
    }
    //§
}` }, donne('User.java', lire('User.java')), donne('UserRepository.java', VIDE('User', 'String'))] }),
java({ id: 'comptes', titre: 'CompteController, janvier 2026', resume: 'Le vrai sujet, 12 points.', enonce: `**Janvier 2026, exercice 2, sur 12 points.** L’entité et le repository existent déjà. Complète le contrôleur.${urlTable([['a', 'POST', '/comptes/add'], ['b', 'GET', '/comptes/titulaire/{nom}'], ['c', 'GET', '/comptes/all/solde-desc'], ['d', 'GET', '/comptes/titulaire/{nom}/solde-min/{solde}'], ['e', 'DELETE', '/comptes/delete-before/{date}'], ['f', 'GET', '/comptes/created-between/{start}/{end}'], ['g', 'GET', '/comptes/solde-between/{min}/{max}'], ['h', 'GET', '/comptes/description-search/{keyword}'], ['i', 'PUT', '/comptes/update-solde/{numCompte}/{solde}']])}\n\nLe sujet ne montrait pas l’entité : ses attributs sont supposés.`, indices: ['Le début commun à toutes les URL : `/comptes`.', 'Le nom d’une méthode vient de l’**attribut** : `titulaire`, pas `nom`.', 'c : le `By` avant `OrderBy`. d : « >= » se dit `GreaterThanEqual`.', 'i : pour finir, regarde si le `/` est déjà imprimé.'], lecon: '**c** : `findAllByOrderBySoldeDesc`. **d** : `findByTitulaireAndSoldeGreaterThanEqual`. **e** demande `@Transactional`. **i** : `findByNumCompte`, puis `save`.\n\nNote en haut de ta copie les attributs que tu supposes.', donnees: C,
  essais: [['a. Ajouter un compte', 'POST /comptes/add {"numCompte":"C9","titulaire":"Ines","solde":10}'], ['b. Les comptes de Salah', 'GET /comptes/titulaire/Salah'], ['c. Tous, par solde décroissant', 'GET /comptes/all/solde-desc'], ['d. Salah, au moins 500', 'GET /comptes/titulaire/Salah/solde-min/500'], ['e. Supprimer avant une date', 'DELETE /comptes/delete-before/2025-01-01'], ['f. Combien créés en 2025', 'GET /comptes/created-between/2025-01-01/2025-12-31'], ['g. Soldes entre 90 et 1200, bornes comprises', 'GET /comptes/solde-between/90/1200'], ['h. La description contient « courant »', 'GET /comptes/description-search/courant'], ['i. Changer le solde de C1', 'PUT /comptes/update-solde/C1/999.5'], ['i. Un compte inconnu', 'PUT /comptes/update-solde/ZZ/1']],
  fichiers: [{ nom: 'CompteController.java', src: parties(ou(lire('CompteController.java'), { findAllByOrderBySoldeDesc: ['findByOrderBySoldeDesc'], deleteByDateDernierMouvementBefore: ['deleteByDateDernierMouvementLessThan'], findByDescriptionContaining: ['findByDescriptionContains'] })) }, donne('Compte.java', lire('Compte.java')), donne('CompteRepository.java', VIDE('Compte', 'String'), { cache: 1 })] }),
java({ id: 'livres', titre: 'LivreController', resume: 'Examen blanc 1 : maximum, croissant, sans paramètre.', enonce: `L’entité et le repository existent déjà. Complète le contrôleur.${urlTable([['a', 'POST', '/livres/add'], ['b', 'GET', '/livres/auteur/{nom}'], ['c', 'GET', '/livres/all/titre-asc'], ['d', 'GET', '/livres/auteur/{nom}/prix-max/{prix}'], ['e', 'DELETE', '/livres/delete-after/{date}'], ['f', 'GET', '/livres/published-between/{start}/{end}'], ['g', 'GET', '/livres/titre-start/{prefixe}'], ['h', 'GET', '/livres/disponibles'], ['i', 'PUT', '/livres/update-prix/{isbn}/{prix}']])}`, indices: ['d : « maximum » se dit `LessThanEqual`.', 'f : la méthode renvoie un nombre, `countBy`.', 'h : `True`, sans paramètre.'], lecon: '**f** : `countBy` renvoie directement un nombre. **h** : `findByDisponibleTrue` n’a **aucun** paramètre.', donnees: L,
  essais: [['a. Ajouter', 'POST /livres/add {"isbn":"978-9","titre":"XML","auteur":"Ines","prix":12}'], ['b. Les livres de Leila', 'GET /livres/auteur/Leila'], ['c. Tous, par titre', 'GET /livres/all/titre-asc'], ['d. Leila, 45.9 au plus', 'GET /livres/auteur/Leila/prix-max/45.9'], ['e. Supprimer après une date', 'DELETE /livres/delete-after/2023-01-20'], ['f. Combien entre 2021 et 2023', 'GET /livres/published-between/2021-01-01/2023-12-31'], ['g. Le titre commence par Java', 'GET /livres/titre-start/Java'], ['h. Disponibles', 'GET /livres/disponibles'], ['i. Changer un prix', 'PUT /livres/update-prix/978-2/33']],
  fichiers: [{ nom: 'LivreController.java', src: parties(lire('LivreController.java')) }, donne('Livre.java', lire('Livre.java')), donne('LivreRepository.java', VIDE('Livre', 'String'), { cache: 1 })] }),
java({ id: 'vols', titre: 'VolController', resume: 'Examen blanc 2 : `@PathVariable("ville")`, `IsNull`, PUT d’un objet.', enonce: `L’entité et le repository existent déjà. Complète le contrôleur.${urlTable([['a', 'POST', '/vols/add'], ['b', 'GET', '/vols/numero/{numero}'], ['c', 'GET', '/vols/trajet/{depart}/{arrivee}'], ['d', 'GET', '/vols/depart/{ville}/prix-asc'], ['e', 'GET', '/vols/count/{compagnie}'], ['f', 'GET', '/vols/moins-cher/{prix}'], ['g', 'GET', '/vols/sans-porte'], ['h', 'DELETE', '/vols/annules'], ['i', 'PUT', '/vols/update/{numero}']])}`, indices: ['b : `findById` renvoie un Optional.', 'd : filtre **puis** trie, `findByDepartOrderByPrixAsc`.', 'i : un objet entier dans le corps, son numéro dans l’URL.'], lecon: '**d** : le paramètre s’appelle `v` et l’URL dit `{ville}`, il faut `@PathVariable("ville")`. **i** : l’identifiant vient de l’URL, l’objet du corps.', donnees: V,
  essais: [['a. Ajouter', 'POST /vols/add {"numero":"XX1","compagnie":"X","depart":"Sfax","arrivee":"Rome","prix":99}'], ['b. Par numéro', 'GET /vols/numero/TU512'], ['b. Un numéro inconnu', 'GET /vols/numero/ZZ'], ['c. Tunis vers Paris', 'GET /vols/trajet/Tunis/Paris'], ['d. Départs de Tunis, par prix', 'GET /vols/depart/Tunis/prix-asc'], ['e. Combien chez Tunisair', 'GET /vols/count/Tunisair'], ['f. Moins de 380, strictement', 'GET /vols/moins-cher/380'], ['g. Sans porte', 'GET /vols/sans-porte'], ['h. Supprimer les annulés', 'DELETE /vols/annules'], ['i. Remplacer TU720', 'PUT /vols/update/TU720 {"compagnie":"Tunisair","depart":"Sfax","arrivee":"Lyon","prix":300}']],
  fichiers: [{ nom: 'VolController.java', src: parties(lire('VolController.java')) }, donne('Vol.java', lire('Vol.java')), donne('VolRepository.java', VIDE('Vol', 'String'), { cache: 1 })] }),
java({ id: 'reservations', titre: 'ReservationController', resume: 'Examen blanc 3 : écrire toute la classe.', enonce: 'Écris la classe `ReservationController` complète, avec la base `/reservations`, pour cinq actions : ajouter, lire toutes, lire une, modifier, annuler. Utilise des URI dans le style REST. Le repository s’appelle `ReservationRepository`.', section: 'rest-s1', niveaux: [2, 3], indices: ['Cinq actions, mais **deux** URI seulement.', '`r.setId(id)` avant de sauvegarder une modification.'], lecon: 'Cinq actions, deux URI : `/reservations` et `/reservations/{id}`. Sans parenthèses quand l’URL est exactement celle de la classe.', donnees: R,
  essais: [['Ajouter', 'POST /reservations {"client":"Ines","chambre":3,"montant":80}'], ['Lire toutes', 'GET /reservations'], ['Lire une', 'GET /reservations/2'], ['Lire une réservation absente', 'GET /reservations/77'], ['Modifier', 'PUT /reservations/1 {"client":"Salah","chambre":14,"montant":300,"payee":true}'], ['Annuler', 'DELETE /reservations/3', 'GET /reservations']],
  fichiers: [{ nom: 'ReservationController.java', src: lire('ReservationController.java').replace('    @PostMapping\n', '    //§ ajouter\n    @PostMapping\n').replace('    @GetMapping\n', '    //§ lire toutes\n    @GetMapping\n').replace('    @GetMapping("/{id}")', '    //§ lire une\n    @GetMapping("/{id}")').replace('    @PutMapping', '    //§ modifier\n    @PutMapping').replace('    @DeleteMapping', '    //§ annuler\n    @DeleteMapping').replace(/\}$/, '    //§\n}') }, donne('Reservation.java', lire('Reservation.java')), donne('ReservationRepository.java', VIDE('Reservation', 'Integer'))] }),
java({ id: 'depot', chap: 'jpa', section: 'jpa-s3', auto: false, titre: 'ReservationRepository', resume: 'Examen blanc 3 : trois méthodes, dont une `@Query`.', enonce: 'Le contrôleur est écrit et appelle trois méthodes. Écris l’interface :\n\n1. `findBy…` : les réservations **non payées** d’une chambre donnée ;\n2. les réservations dont l’arrivée est **après** une date, de la plus proche à la plus lointaine ;\n3. `grosMontants` : avec **`@Query`** et des paramètres nommés, les réservations d’un client dont le montant est **strictement supérieur** à une valeur.\n\nLe contrôleur les appelle par leur nom : regarde-le.', indices: ['`JpaRepository<l’entité, le type de son @Id>`.', '« non payées » : `PayeeFalse`, sans paramètre.', 'JPQL : `SELECT r FROM Reservation r WHERE …`, avec `@Param`.'], lecon: '`PayeeFalse` ne prend **pas** de paramètre. En JPQL, on écrit le nom de l’**entité** et chaque attribut suit l’alias.', donnees: R,
  essais: [['Non payées de la chambre 12', 'GET /r/chambre/12'], ['Non payées de la chambre 7', 'GET /r/chambre/7'], ['Après le 15 janvier', 'GET /r/apres/2026-01-15'], ['Salah, plus de 60', 'GET /r/gros/Salah/60'], ['Salah, plus de 10', 'GET /r/gros/Salah/10']], exige: [['@Query', 'Utilise `@Query` pour la troisième'], [':\\w+', 'Avec des paramètres nommés']],
  fichiers: [{ nom: 'ReservationRepository.java', src: `public interface ReservationRepository extends ⟦JpaRepository⟧<⟦Reservation⟧, ⟦Integer⟧> {
    //§ 1. non payées, d’une chambre
    List<Reservation> ⟦findByChambreAndPayeeFalse⟧(int chambre);
    //§ 2. arrivée après une date, triées
    List<Reservation> ⟦findByArriveeAfterOrderByArriveeAsc⟧(Date date);
    //§ 3. en JPQL
    @⟦Query⟧("SELECT r FROM ⟦Reservation⟧ r WHERE r.client = ⟦:client⟧ AND r.montant > ⟦:min⟧")
    List<Reservation> grosMontants(@⟦Param⟧("client") String client, @Param("min") double min);
    //§
}` }, donne('RController.java', `@RestController
@RequestMapping("/r")
public class RController {
    @Autowired
    private ReservationRepository repo;

    @GetMapping("/chambre/{c}")
    public List<Reservation> a(@PathVariable int c) {
        return repo.findByChambreAndPayeeFalse(c);
    }
    @GetMapping("/apres/{d}")
    public List<Reservation> b(@PathVariable Date d) {
        return repo.findByArriveeAfterOrderByArriveeAsc(d);
    }
    @GetMapping("/gros/{client}/{min}")
    public List<Reservation> c(@PathVariable String client, @PathVariable double min) {
        return repo.grosMontants(client, min);
    }
}`), donne('Reservation.java', lire('Reservation.java'))] }),
java({ id: 'entite', chap: 'jpa', section: 'jpa-s2', auto: false, titre: 'L’entité et son repository', resume: 'De la table à l’interface vide.', enonce: 'Une table de produits : `ref` (texte, clé), `nom` (texte), `prix` (nombre à virgule), `stock` (entier). Écris l’**entité** `Produit` et l’interface `ProduitRepository`, avec une seule méthode en plus : les produits dont le stock est à **zéro ou moins qu’une valeur** donnée, triés par nom.\n\nLe contrôleur l’appelle `findByStockLessThanOrderByNomAsc`. Les getters et setters sont ajoutés pour toi.', indices: ['`@Entity` sur la classe, `@Id` au-dessus de la clé.', 'Le deuxième type de `JpaRepository` est celui de l’`@Id`.'], lecon: '`@Entity` et `@Id` pour la classe ; `JpaRepository<Produit, String>` car la clé est un **String**.', donnees: { Produit: [{ ref: 'P1', nom: 'Souris', prix: 60, stock: 4 }, { ref: 'P2', nom: 'Clavier', prix: 90, stock: 0 }, { ref: 'P3', nom: 'Écran', prix: 700, stock: 12 }] },
  essais: [['Lire tout', 'GET /produits'], ['Bientôt épuisés', 'GET /produits/stock/5'], ['Ajouter', 'POST /produits {"ref":"P9","nom":"Casque","prix":120,"stock":3}']],
  fichiers: [{ nom: 'Produit.java', src: `@⟦Entity⟧
public class Produit {
    //§ les quatre attributs, la clé d’abord
    @⟦Id⟧
    private String ref;
    private ⟦String⟧ nom;
    private ⟦double⟧ prix;
    private ⟦int⟧ stock;
    //§
}` }, { nom: 'ProduitRepository.java', src: `//§ l’interface et sa méthode
public ⟦interface⟧ ProduitRepository extends JpaRepository<⟦Produit⟧, ⟦String⟧> {
    List<Produit> ⟦findByStockLessThanOrderByNomAsc⟧(int max);
}
//§` }, donne('ProduitController.java', `@RestController
@RequestMapping("/produits")
public class ProduitController {
    @Autowired
    private ProduitRepository repo;

    @GetMapping
    public List<Produit> tous() {
        return repo.findAll();
    }
    @GetMapping("/stock/{max}")
    public List<Produit> epuises(@PathVariable int max) {
        return repo.findByStockLessThanOrderByNomAsc(max);
    }
    @PostMapping
    public Produit ajouter(@RequestBody Produit p) {
        return repo.save(p);
    }
}`)] }),
java({ id: 'banque', chap: 'jpa', section: 'jpa-s2', titre: 'Le virement du TD', resume: 'L’exercice 3 du TD 1 : crédit, débit, virement.', enonce: '**TD 1, exercice 3.** Écris le contrôleur de la banque.\n\n| Méthode | URI | Action |\n|---|---|---|\n| GET | `/rechercher?nom=…` | les clients portant ce nom |\n| GET | `/client/{idClient}` | la description d’un client |\n| PUT | `/credit/{idCompte}/{somme}` | crédite le compte |\n| PUT | `/debit/{idCompte}/{somme}` | débite, sans découvert |\n| PUT | `/virement/{idCompte1}/{idCompte2}/{somme}` | « Virement effectué » ou « Virement refusé » |', indices: ['`/rechercher` n’a pas d’accolades : le nom arrive après un `?`.', 'Vérifie que les deux comptes existent et que le montant suffit, **avant** de débiter.', '`@Transactional` sur le virement.'], lecon: '`@RequestParam` pour `?nom=Salah`. Grâce à **`@Transactional`**, si le programme s’arrête entre le débit et le crédit, tout est annulé.', donnees: B, exige: [['@Transactional', 'Le virement est protégé par `@Transactional`']],
  essais: [['Rechercher Salah', 'GET /rechercher?nom=Salah'], ['Rechercher sans le nom', 'GET /rechercher'], ['Le client 1 et ses comptes', 'GET /client/1'], ['Créditer', 'PUT /credit/1/50'], ['Débiter', 'PUT /debit/1/50'], ['Débiter trop', 'PUT /debit/1/5000'], ['Virement de 120', 'PUT /virement/1/2/120', 'GET /client/2'], ['Virement impossible', 'PUT /virement/1/2/9999', 'GET /client/2'], ['Virement vers un compte inconnu', 'PUT /virement/1/99/10', 'GET /client/1']],
  fichiers: [{ nom: 'BanqueController.java', src: `@RestController
public class BanqueController {

    @Autowired
    private ClientRepository clients;
    @Autowired
    private CompteBancaireRepository comptes;

    //§ GET /rechercher?nom=Salah
    @GetMapping("/rechercher")
    public List<Client> rechercher(@⟦RequestParam⟧ String nom) {
        return clients.⟦findByNom⟧(nom);
    }
    //§ GET /client/{idClient}
    @GetMapping("/client/{idClient}")
    public Client un(@PathVariable Integer idClient) {
        return clients.findById(idClient).⟦orElse(null)⟧;
    }
    //§ PUT /credit/{idCompte}/{somme}
    @⟦PutMapping⟧("/credit/{idCompte}/{somme}")
    public CompteBancaire crediter(@PathVariable Integer idCompte, @PathVariable Double somme) {
        CompteBancaire c = comptes.findById(idCompte).orElse(null);
        if (c != null) {
            c.⟦setMontant⟧(c.getMontant() + somme);
            comptes.save(c);
        }
        return c;
    }
    //§ PUT /debit/{idCompte}/{somme}, sans découvert
    @PutMapping("/debit/{idCompte}/{somme}")
    public CompteBancaire debiter(@PathVariable Integer idCompte, @PathVariable Double somme) {
        CompteBancaire c = comptes.findById(idCompte).orElse(null);
        if (c != null && c.getMontant() ⟦>=⟧ somme) {
            c.setMontant(c.getMontant() - somme);
            comptes.save(c);
        }
        return c;
    }
    //§ PUT /virement/{idCompte1}/{idCompte2}/{somme}
    @PutMapping("/virement/{idCompte1}/{idCompte2}/{somme}")
    @⟦Transactional⟧
    public String virement(@PathVariable Integer idCompte1, @PathVariable Integer idCompte2,
                           @PathVariable Double somme) {
        CompteBancaire source = comptes.findById(idCompte1).orElse(null);
        CompteBancaire dest = comptes.findById(idCompte2).orElse(null);
        if (source == null || dest == null || source.getMontant() ⟦<⟧ somme)
            return "Virement refusé";
        ⟦debiter⟧(idCompte1, somme);
        ⟦crediter⟧(idCompte2, somme);
        return "Virement effectué";
    }
    //§
}` }, donne('Client.java', lire('Client.java')), donne('CompteBancaire.java', lire('CompteBancaire.java')), donne('Repositories.java', lire('BanqueRepositories.java'))] }),

// ── Documents et programmes à réparer ──
xml({ id: 'bug-orders', bug: 1, titre: 'orders.xml, janvier 2026', resume: 'Le vrai sujet, 3 points : douze fautes.', enonce: `**Janvier 2026, exercice 1, question 2.** Corrige ce document pour qu’il soit bien formé, puis **valide** pour « orders.xsd ». Le numéro de téléphone et la quantité manquants sont à inventer.\n\n${FAUTES}`, indices: ['Forme : prologue, guillemets, une balise de fin.', 'Schéma : `Order`, `Item`, `UnitPrice`, une date, deux éléments absents.', 'Le schéma s’appelle « orders.xsd ».'], lecon: 'Cinq fautes de **forme** : le prologue, trois attributs, `</status>`. Sept par rapport au **schéma** : `order`, `item`, `Unitprice`, le téléphone, la date, la quantité, le nom du fichier `.xsd`.',
  fautes: ['version="1\\.0"\\s+encoding="(utf|UTF)-8"', '<[Oo]rder OrderID="ORD001">', '</Status>', '<Customer CustomerID="CUST01">', '<Order OrderID="ORD002">', '<Order OrderID="ORD001">[\\s\\S]*</Order>', '<Item>\\s*<ProductName>Laptop', '<UnitPrice>750.25</UnitPrice>', 'johndoe@example\\.com</Email>\\s*<Phone>', '2025-04-10', 'Keyboard</ProductName>\\s*<Quantity>', 'orders\\.xsd'], exige: [['orders\\.xsd', 'Le fichier du schéma s’appelle « orders.xsd »']],
  fichiers: [{ nom: 'orders.xml', src: faux(lire('ex_orders.xml')), corrige: orders }, donne('orders.xsd', sol('ex_orders.xsd'))] }),
xml({ id: 'bug-biblio', bug: 1, titre: 'library.xml', resume: 'Examen blanc 1 : dix fautes.', enonce: `Corrige ce document pour qu’il soit bien formé et valide pour « library.xsd ».\n\n${FAUTES}`, indices: ['Forme : le prologue, un ISBN, un `&`, deux balises qui se chevauchent.', 'Schéma : une date, un prix, un nombre, un booléen, `book`, un ordre.'], lecon: 'Quatre fautes de **forme**, six par rapport au **schéma**, dont `Price` avant `PublishedDate` : `sequence` impose l’ordre.',
  fautes: ['version="1\\.0"\\s+encoding=', 'ISBN="978-1"', 'Java &amp; XML', 'Ali</Name>', '2021-05-12', '45\\.90', 'number="1"', '<Available>(true|1)<', '<Book ISBN="978-2">', '2023-01-20</PublishedDate>\\s*<Price>30'],
  fichiers: [{ nom: 'library.xml', src: faux(lire('b1_biblio.xml')), corrige: biblio }, donne('library.xsd', sol('b1_biblio.xsd'))] }),
xml({ id: 'bug-vols', bug: 1, titre: 'vols.xml', resume: 'Examen blanc 2 : neuf fautes.', enonce: `Corrige ce document pour qu’il soit bien formé et valide pour « vols.xsd ».\n\n${FAUTES}`, indices: ['Forme : une casse, un `<` dans le texte, des guillemets, une seconde racine.', 'Un `xs:ID` ne commence pas par un chiffre et il est unique.'], lecon: '`xs:ID` : unique, et il ne commence pas par un chiffre. `xs:time` : `08:30:00`.',
  fautes: ['numero="[A-Za-z_][^"]*"[\\s\\S]*Tunis', '08:30:00', '</arrivee>\\s*<etat>(retardé|prévu|annulé)<', '&lt; ?1 h|&lt;1 h', 'heure="09:15:00"', 'Lyon</arrivee>\\s*<etat>', '</vols>\\s*$'],
  fichiers: [{ nom: 'vols.xml', src: faux(lire('b2_vols.xml')), corrige: vols }, donne('vols.xsd', sol('b2_vols.xsd'))] }),
xml({ id: 'bug-film', bug: 1, chap: 'rest', section: 'rest-s2', mode: 'json', lang: 'json', titre: 'film.json', resume: 'Examen blanc 3 : sept erreurs dans un JSON.', enonce: 'Ce document JSON contient **sept** erreurs. Corrige-les.', indices: ['Guillemets doubles partout, même pour les clés.', '`4,5`, `True` : deux fautes de valeurs.', 'Regarde les virgules et la dernière accolade.'], lecon: 'Les sept : une chaîne entre apostrophes, une clé sans guillemets, une virgule décimale, `True`, une virgule oubliée, une virgule de trop, un tableau fermé par `}`.',
  fichiers: [{ nom: 'film.json', src: faux(lire('b3_film.json')), corrige: sol('b3_film.json') }] }),
...[
  ['bug-autowired', 'Tout répond 500', 'L’application démarre, chaque appel échoue.', 'Le contrôleur est complet, il compile, l’application démarre… et **chaque** appel répond **500**.', 'private CompteRepository repo;', '@Autowired\n    private CompteRepository repo;', 'Sans `@Autowired`, l’attribut vaut `null`.', 'rest-s3', 'rest'],
  ['bug-variable', 'La variable introuvable', '`GET /comptes/titulaire/Salah` répond 500.', 'L’URL dit une chose, le paramètre une autre. Répare **sans changer l’URL**.', '@PathVariable String nom)', '@PathVariable("nom") String titulaire)', 'Le paramètre porte **le même nom** que l’accolade, ou on écrit `@PathVariable("nom")`.', 'rest-s3', 'rest', '@PathVariable String titulaire)', ['findByTitulaire(nom)', 'findByTitulaire(titulaire)']],
  ['bug-body', 'Le compte vide', 'Ajouter un compte répond 500.', '`POST /comptes/add` reçoit un beau JSON, et répond pourtant **500** : l’identifiant vaut `null`.', '@RequestBody Compte c', '@RequestBody Compte c', 'Sans `@RequestBody`, Spring ne lit pas le corps : l’objet est vide.', 'rest-s3', 'rest', 'Compte c'],
].map(([id, titre, resume, enonce, , , lecon, section, chap]) => {
  const bon = `@RestController
@RequestMapping("/comptes")
public class CompteController {
    @Autowired
    private CompteRepository repo;

    @PostMapping("/add")
    public Compte ajouter(@RequestBody Compte c) {
        return repo.save(c);
    }
    @GetMapping("/titulaire/{nom}")
    public List<Compte> parTitulaire(@PathVariable String nom) {
        return repo.findByTitulaire(nom);
    }
    @GetMapping("/{numCompte}")
    public Compte un(@PathVariable String numCompte) {
        return repo.findById(numCompte).orElse(null);
    }
}`;
  const casse = { 'bug-autowired': bon.replace('    @Autowired\n', ''), 'bug-variable': bon.replace('@PathVariable String nom)', '@PathVariable String titulaire)').replace('findByTitulaire(nom)', 'findByTitulaire(titulaire)'), 'bug-body': bon.replace('@RequestBody ', '') }[id];
  return java({ id, bug: 1, titre, resume, enonce, lecon, section, chap, donnees: C, indices: ['Clique sur Vérifier : la réponse du serveur nomme la ligne.'], essais: [['Ajouter', 'POST /comptes/add {"numCompte":"C9","titulaire":"Ines","solde":10}'], ['Par titulaire', 'GET /comptes/titulaire/Salah'], ['Par numéro', 'GET /comptes/C3']], ...(id === 'bug-variable' ? { exige: [['titulaire/\\{nom\\}', 'L’URL n’a pas changé']] } : {}), fichiers: [{ nom: 'CompteController.java', src: casse, corrige: bon }, donne('Compte.java', lire('Compte.java')), donne('CompteRepository.java', VIDE('Compte', 'String'), { cache: 1 })] });
}),
...[
  ['bug-tri', 'L’application ne démarre pas', 'Une méthode de tri mal nommée.', '`No property \'desc\' found`… L’application ne démarre plus depuis que l’on a ajouté la troisième méthode. Répare le **repository** ; le contrôleur appelle déjà le bon nom.', 'List<Compte> findAllByOrderBySoldeDesc();', 'List<Compte> findAllOrderBySoldeDesc();', 'Le `By` avant `OrderBy` est obligatoire, même sans condition.'],
  ['bug-transaction', 'La suppression refusée', '`DELETE` répond 500.', 'La suppression répond **500** : *No EntityManager with actual transaction available*.', '@Transactional\n    void deleteByDateDernierMouvementBefore(Date date);', 'void deleteByDateDernierMouvementBefore(Date date);', 'Une méthode `deleteBy…` écrite par nous demande **`@Transactional`**.'],
].map(([id, titre, resume, enonce, bonne, mauvaise, lecon]) => {
  const bon = `public interface CompteRepository extends JpaRepository<Compte, String> {
    List<Compte> findBySoldeBetween(double min, double max);
    @Transactional
    void deleteByDateDernierMouvementBefore(Date date);
    List<Compte> findAllByOrderBySoldeDesc();
}`;
  return java({ id, bug: 1, auto: false, chap: 'jpa', section: 'jpa-s3', titre, resume, enonce, lecon, donnees: C, indices: ['Clique sur Vérifier et lis le message : c’est celui de Spring.'], essais: [['Trier', 'GET /comptes/tri'], ['Entre 90 et 1200', 'GET /comptes/entre/90/1200'], ['Supprimer les anciens', 'DELETE /comptes/anciens/2025-01-01', 'GET /comptes/tri']], fichiers: [{ nom: 'CompteRepository.java', src: bon.replace(bonne, mauvaise), corrige: bon }, donne('CompteController.java', `@RestController
@RequestMapping("/comptes")
public class CompteController {
    @Autowired
    private CompteRepository repo;

    @GetMapping("/tri")
    public List<Compte> tri() {
        return repo.findAllByOrderBySoldeDesc();
    }
    @GetMapping("/entre/{min}/{max}")
    public List<Compte> entre(@PathVariable double min, @PathVariable double max) {
        return repo.findBySoldeBetween(min, max);
    }
    @DeleteMapping("/anciens/{date}")
    public void anciens(@PathVariable Date date) {
        repo.deleteByDateDernierMouvementBefore(date);
    }
}`), donne('Compte.java', lire('Compte.java'))] });
}),
java({ id: 'bug-boucle', bug: 1, chap: 'jpa', section: 'jpa-s2', titre: 'Le JSON sans fin', resume: '`GET /client/1` répond 500.', enonce: 'Le client contient ses comptes, chaque compte contient son client, qui contient ses comptes… `GET /client/1` répond **500**. Répare l’entité `CompteBancaire`.', donnees: B, auto: true, indices: ['Une annotation cache un attribut dans le JSON.'], lecon: '**`@JsonIgnore`** d’un côté de la relation coupe la boucle.', essais: [['Le client 1 et ses comptes', 'GET /client/1'], ['Tous', 'GET /client']], fichiers: [{ nom: 'CompteBancaire.java', src: lire('CompteBancaire.java').replace(/    @JsonIgnore.*\n/, ''), corrige: lire('CompteBancaire.java') }, donne('Client.java', lire('Client.java')), donne('ClientController.java', `@RestController
@RequestMapping("/client")
public class ClientController {
    @Autowired
    private ClientRepository clients;

    @GetMapping("/{id}")
    public Client un(@PathVariable Integer id) {
        return clients.findById(id).orElse(null);
    }
    @GetMapping
    public List<Client> tous() {
        return clients.findAll();
    }
}`), donne('Repositories.java', lire('BanqueRepositories.java'), { cache: 1 })] }),
];
