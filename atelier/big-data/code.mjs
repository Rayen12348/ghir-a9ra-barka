const M = (id, titre, resume, enonce, src, x = {}) => ({ id, chap: 'mongodb', section: `mongodb-${x.s || 12}`, titre, resume, enonce, moteur: 'mongo', donnees: 'boutique', lang: 'js', fichiers: [{ nom: 'requete.js', src }], ...x });
const R = (id, titre, resume, enonce, entree, src, x = {}) => ({ id, chap: 'mapreduce', section: `mapreduce-${x.s || 3}`, titre, resume, enonce, moteur: 'mapreduce', entree, lang: 'python', fichiers: [{ nom: 'job.py', src }], ...x });
const banque = ['2023-01-10,12345,Withdrawal,500', '2023-01-10,67890,Deposit,1000', '2023-01-11,12345,Deposit,200', '2023-01-12,67890,Withdrawal,300', '2023-01-13,12345,Withdrawal,100', '2023-01-13,67890,Deposit,500'];
const taxis = ['132,08:10,17.5,52.0,1', '161,08:40,1.8,11.5,1', '132,09:05,16.2,49.0,2', '237,09:30,2.4,14.0,1', '161,18:20,2.1,13.0,2', '132,07:45,18.0,55.5,1', '237,07:15,1.2,9.5,1', '161,10:00,3.0,16.0,1', '48,06:50,4.4,21.0,2', '48,09:59,3.6,18.5,1'];
const taxiTxt = 'Chaque ligne d’un trajet : `zone,heure,distance,montant,paiement`. Par exemple `132,08:10,17.5,52.0,1`.';
const aide = 'Écris en Python simplifié ou en **pseudo-code français**, comme sur ta copie : les deux sont exécutés.';

export default [
// ── MapReduce ──
R('wordcount', 'WordCount', 'Le programme à savoir écrire les yeux fermés.', `Compte combien de fois chaque mot apparaît. Le Mapper reçoit une **ligne**, le Reducer un mot et la **liste** de ses valeurs.\n\n${aide}`,
  ['notre jour se leve', 'notre tour grisaille', 'notre jour', 'notre'], `
def mapper(ligne):
    #§ pour chaque mot de la ligne, émettre (mot, 1)
    for mot in ⟦ligne.split()¦ligne.split(" ")⟧:
        emit(⟦mot⟧, ⟦1⟧)
    #§

def reducer(mot, valeurs):
    #§ additionner les 1
    emit(mot, ⟦sum(valeurs)¦len(valeurs)⟧)
    #§
`, { indices: ['`ligne.split()` donne la liste des mots.', 'Un couple par mot **lu**, même répété : (notre, 1) quatre fois.', 'Le Reducer reçoit (notre, [1, 1, 1, 1]).'], lecon: 'Le même programme compte autre chose en changeant **la clé** : l’URL dans des logs, le produit dans des ventes.', s: 3 }),
R('total-client', 'Le total par client', 'L’exercice 2 de l’examen de janvier 2025, sur 5 points.', `Calcule le **montant total des transactions** de chaque client. Chaque ligne : \`Date,Client_Id,Type_Transaction,Montant\`.\n\n\`\`\`text\n${banque.join('\n')}\n\`\`\`\n\n${aide}`, banque, `
def mapper(ligne):
    #§ découper la ligne, puis émettre (client, montant)
    champs = ligne.split(⟦","⟧)
    client = ⟦champs[1]⟧
    montant = ⟦float(champs[3])¦int(champs[3])⟧
    emit(⟦client⟧, ⟦montant⟧)
    #§

def reducer(client, montants):
    #§ additionner les montants du client
    total = 0
    for montant in montants:
        ⟦total = total + montant¦total += montant⟧
    emit(client, total)
    #§
`, { indices: ['Le mot après « **par** » est la clé.', 'On compte les colonnes à partir de 0 : la date est `champs[0]`.', 'Un retrait **s’ajoute** : on demande le total des transactions, pas le solde.'], lecon: 'Sur la copie, une phrase vaut des points : « la clé est le client, car on veut un total par client ; la valeur est le montant ». La somme accepte aussi un Combiner, avec le même code que le Reducer.', s: 2 }),
R('solde-client', 'Le solde par client', 'La variante qui piège : un retrait se soustrait.', `Même fichier que l’examen de 2025, mais on veut le **solde** : un \`Deposit\` s’ajoute, un \`Withdrawal\` se retranche.\n\n${aide}`, banque, `
def mapper(ligne):
    champs = ligne.split(",")
    montant = float(champs[3])
    #§ rendre le montant négatif pour un retrait, puis émettre
    if champs[2] == ⟦"Withdrawal"⟧:
        montant = ⟦-montant¦montant * -1¦0 - montant⟧
    emit(⟦champs[1]⟧, ⟦montant⟧)
    #§

def reducer(client, montants):
    #§ le solde
    emit(client, ⟦sum(montants)⟧)
    #§
`, { indices: ['Tout se joue dans le Mapper. Le Reducer reste une somme.', 'Compare des textes avec `==`.'], lecon: 'Le Mapper peut **transformer** la valeur. Lis toujours si l’énoncé demande un total ou un solde.', s: 2 }),
R('par-paiement', 'Compter par mode de paiement', 'Choisir la clé d’après la question.', `Combien de trajets **par mode de paiement** ? ${taxiTxt}\n\n${aide}`, taxis, `
def mapper(trajet):
    #§ émettre (paiement, 1)
    champs = trajet.split(",")
    emit(⟦champs[4]⟧, ⟦1⟧)
    #§

def reducer(paiement, uns):
    #§ compter
    emit(paiement, ⟦sum(uns)¦len(uns)⟧)
    #§
`, { indices: ['Le paiement est la 5e colonne, donc `champs[4]`.'], s: 2 }),
R('combiner', 'Revenu par zone, avec un Combiner', 'Additionner avant d’envoyer sur le réseau.', `Calcule le **revenu par zone**, et ajoute un **Combiner** qui réduit ce qui traverse le réseau. ${taxiTxt}\n\n${aide}`, taxis, `
def mapper(trajet):
    champs = trajet.split(",")
    emit(⟦champs[0]⟧, ⟦float(champs[3])⟧)

def ⟦combiner⟧(zone, montants):
    #§ la somme partielle, dans ce Mapper
    emit(⟦zone⟧, ⟦sum(montants)⟧)
    #§

def reducer(zone, montants):
    #§ la somme totale
    emit(zone, ⟦sum(montants)⟧)
    #§
`, { indices: ['Le Combiner a la même forme qu’un Reducer : une clé et une liste.', 'Il doit émettre des couples **du même type** que ceux du Mapper.'], lecon: 'La somme est **associative** : le Combiner et le Reducer ont le même code. Hadoop peut l’appeler zéro, une ou plusieurs fois.', s: 5 }),
R('moyenne', 'La distance moyenne par zone', 'Le piège de la moyenne des moyennes.', `Calcule la **distance moyenne par zone**, avec un Combiner **correct**. ${taxiTxt}\n\nLa vérification découpe les lignes de plusieurs façons : ton résultat ne doit pas changer.\n\n${aide}`, taxis, `
def mapper(trajet):
    champs = trajet.split(",")
    #§ émettre la zone et le couple (distance, 1)
    emit(champs[0], ⟦(float(champs[2]), 1)⟧)
    #§

def combiner(zone, couples):
    #§ émettre (somme, nombre), sans diviser
    somme = 0
    nombre = 0
    for (s, n) in couples:
        somme = somme + s
        nombre = nombre + n
    emit(zone, ⟦(somme, nombre)⟧)
    #§

def reducer(zone, couples):
    #§ diviser, une seule fois
    somme = 0
    nombre = 0
    for (s, n) in couples:
        somme = somme + s
        nombre = nombre + ⟦n⟧
    emit(zone, ⟦somme / nombre⟧)
    #§
`, { indices: ['Transporte **(somme, nombre)**.', 'Le Combiner émet la même forme que le Mapper : (nombre décimal, compteur).', 'On ne divise qu’à la fin, dans le Reducer.'], lecon: 'Moyenne des moyennes = 7 km, vraie moyenne = 9,45 km dans l’exemple du cours. (somme, nombre) voyage, la division attend.', s: 6 }),
R('top-zones', 'Le revenu du matin', 'Le premier job du Top-10.', `Premier job du Top-10 : le revenu de chaque zone pour les départs entre **07:00** inclus et **10:00** exclu. ${taxiTxt}\n\nLes heures sont des textes \`HH:MM\` : on peut les comparer directement.\n\n${aide}`, taxis, `
def mapper(trajet):
    champs = trajet.split(",")
    heure = champs[1]
    #§ garder les départs dans [07:00, 10:00), émettre (zone, montant)
    if heure >= ⟦"07:00"⟧ and heure ⟦<⟧ "10:00":
        emit(champs[0], ⟦float(champs[3])⟧)
    #§

def combiner(zone, montants):
    emit(zone, sum(montants))

def reducer(zone, montants):
    #§ le revenu de la zone
    emit(zone, ⟦sum(montants)⟧)
    #§
`, { indices: ['Le filtre se place dans le **Mapper** : moins de couples traversent le réseau.', '10:00 est **exclu** : le trajet de 10:00 ne compte pas.'], lecon: 'Un Reducer ne voit pas toutes les zones : il faut un **second job** pour classer et garder les dix premières.', s: 10 }),
R('max-temp', 'La température maximale par machine', 'Un maximum se combine aussi.', `Chaque ligne : \`machine,minute,température\`. Donne la **température maximale** de chaque machine. Un capteur muet envoie \`-\` : ignore cette ligne.\n\n${aide}`, ['M42,1,81', 'M41,1,64', 'M42,2,87', 'M40,2,-', 'M41,3,66', 'M42,3,-', 'M40,4,59', 'M41,5,-', 'M40,6,71'], `
def mapper(ligne):
    (machine, minute, temp) = ligne.split(",")
    #§ ignorer les capteurs muets, émettre (machine, température)
    if temp ⟦!=⟧ "-":
        emit(⟦machine⟧, ⟦float(temp)¦int(temp)⟧)
    #§

def combiner(machine, temps):
    emit(machine, ⟦max(temps)⟧)

def reducer(machine, temps):
    #§ le maximum
    emit(machine, ⟦max(temps)⟧)
    #§
`, { indices: ['Une absence n’est **pas** un zéro : on l’écarte.', '`max(liste)` donne le plus grand.'], lecon: 'Somme, comptage, minimum et maximum se combinent directement. La moyenne, non.', s: 5 }),
// ── MongoDB ──
M('find-filtre', 'Filtrer, projeter, trier', 'La requête type du cours.', 'Dans `products`, affiche le **nom** et le **prix** des produits de marque **Lenovo** à **2 000 ou plus**, du plus cher au moins cher, sans l’`_id`.', `
//§ filtre, projection, tri
db.products.find(
  { brand: ⟦"Lenovo"⟧, price: { ⟦$gte⟧: 2000 } },
  { _id: ⟦0⟧, name: 1, price: ⟦1⟧ }
).⟦sort⟧({ price: ⟦-1⟧ })
//§
`, { indices: ['Quatre questions : quel filtre, quels champs, quel tri, combien ?', '« 2 000 **ou plus** » : `$gte`.', '1 affiche, 0 cache.'], lecon: 'Deux conditions dans le même objet = **ET**. Des guillemets pour les textes, jamais pour les nombres.' }),
M('find-intervalle', 'Un intervalle de prix', 'Deux opérateurs sur le même champ.', 'Affiche les produits dont le prix est **entre 1 400 inclus et 3 400 exclu**, triés par prix croissant. Garde tous les champs.', `
db.products.find({
  price: { ⟦$gte⟧: 1400, ⟦$lt⟧: 3400 }
}).sort({ ⟦price⟧: ⟦1⟧ })
`, { indices: ['Les deux opérateurs vont dans le **même** objet.', 'Exclu : `$lt`, sans e.'], lecon: 'Écrire `price` deux fois dans le filtre ne marcherait pas : la seconde clé remplacerait la première.' }),
M('find-imbrique', 'Chercher dans un sous-document', 'La notation pointée.', 'Affiche le **nom** des ordinateurs qui ont **au moins 16** Go de RAM (`specs.ram`). Sans l’`_id`.', `
db.products.find(
  { category: "ordinateur", ⟦"specs.ram"⟧: { ⟦$gte⟧: 16 } },
  { _id: 0, ⟦name⟧: 1 }
)
`, { indices: ['Un champ imbriqué s’écrit avec un point, **entre guillemets**.'], lecon: 'Les caractéristiques sont **imbriquées** : petites, bornées, lues avec le produit.', s: 11 }),
M('update', 'Modifier et compter', '`$set` ou `$inc` ?', 'Fais ces trois modifications :\n\n1. le produit **101** passe **à** 2 999 ;\n2. on vend **3** exemplaires du produit **102** ;\n3. **tous** les casques prennent le champ `promo: true`.', `
//§ 1. mettre le prix à 2999
db.products.updateOne({ _id: ⟦101⟧ }, { ⟦$set⟧: { price: 2999 } })
//§ 2. retirer 3 au stock
db.products.updateOne({ _id: 102 }, { ⟦$inc⟧: { stock: ⟦-3⟧ } })
//§ 3. tous les casques
db.products.⟦updateMany⟧({ category: "casque" }, { $set: { ⟦promo: true⟧ } })
//§
`, { indices: ['**set** = mets *à*. **inc** = ajoute *de*.', '« Tous » : `updateMany`.'], lecon: '`matchedCount: 1, modifiedCount: 0` voudrait dire : trouvé, mais la valeur était déjà la bonne.' }),
M('insert-delete', 'Créer et supprimer', 'Le C et le D de CRUD.', 'Ajoute la souris **111** (`name: "Souris M185"`, `brand: "Logitech"`, `price: 60`, `stock: 40`), puis supprime le produit **106**.', `
db.products.⟦insertOne⟧({
  ⟦_id⟧: 111, name: "Souris M185", brand: "Logitech", price: 60, stock: 40
})
db.products.⟦deleteOne⟧({ _id: ⟦106⟧ })
`, { indices: ['`insert()` est déprécié : utilise `insertOne()`.'], lecon: 'Sans `_id`, MongoDB en crée un tout seul, de type ObjectId.' }),
M('pagination', 'La page 3', '`skip` et `limit`.', 'Avec **3 produits par page**, triés par `_id`, affiche la **page 3**. Puis réécris-la **par clé**, en repartant du dernier `_id` de la page 2, qui est 106.', `
//§ avec skip
db.products.find().sort({ _id: 1 }).skip(⟦6⟧).limit(⟦3⟧)
//§ par clé
db.products.find({ _id: { ⟦$gt⟧: 106 } }).sort({ _id: 1 }).limit(⟦3⟧)
//§
`, { indices: ['skip = (page − 1) × taille.', 'Par clé : on prend ce qui est **strictement après** le dernier reçu.'], lecon: '`skip` parcourt tout ce qui précède. La pagination par clé ne lit que la page.', s: 13 }),
M('index', 'L’index composé', 'La règle du préfixe, en vrai.', 'Crée l’index qui accélère « les produits d’une marque, du plus cher au moins cher », puis demande le plan d’exécution de cette recherche pour **Lenovo**.', `
//§ créer l'index
db.products.createIndex({ ⟦brand⟧: 1, ⟦price⟧: ⟦-1⟧ })
//§ le plan
db.products.find({ brand: "Lenovo" }).sort({ price: -1 }).⟦explain("executionStats")⟧
//§
`, { indices: ['D’abord le champ de l’**égalité**, puis celui du **tri**.'], lecon: 'Le plan dit **IXSCAN** et ne contient pas de SORT : l’index donne déjà le bon ordre. `totalDocsExamined` vaut `nReturned`.', s: 14, exige: [['explain\\(', 'Tu demandes le plan avec explain']] }),
M('schema', 'Valider un schéma', 'Refuser un prix négatif.', 'Crée la collection `clients` qui **refuse** un document sans `nom` ni `email`, et dont l’`age`, s’il est donné, est un entier d’au moins **18**.', `
db.createCollection(⟦"clients"⟧, {
  validator: { ⟦$jsonSchema⟧: {
    bsonType: "object",
    //§ les champs obligatoires
    ⟦required⟧: ["nom", "email"],
    //§ les propriétés
    properties: {
      nom: { bsonType: ⟦"string"⟧ },
      email: { bsonType: "string" },
      age: { bsonType: "int", ⟦minimum⟧: 18 }
    }
    //§
  } },
  validationAction: "error"
})
`, { donnees: 'vide', indices: ['`required` est une **liste** de noms.', '`minimum: 18` accepte 18.'], lecon: 'Un champ en plus serait accepté : le schéma reste flexible.', s: 10, essais: [['db.clients.insertOne({ nom: "Rim", email: "r@x.tn", age: 22 })', 'Un client complet est accepté'], ['db.clients.insertOne({ nom: "Rim" })', 'Un client sans email est refusé'], ['db.clients.insertOne({ nom: "Ali", email: "a@x.tn", age: 12 })', 'Un client de 12 ans est refusé'], ['db.clients.insertOne({ nom: "Lina", email: "l@x.tn", ville: "Sfax" })', 'Un champ en plus est accepté']] }),
M('collections-2025', 'Les collections de janvier 2025', 'L’exercice 3 de l’examen, sur 5 points.', 'Insère **un exemple par collection** pour la plateforme de l’examen de 2025 :\n\n- l’employée **1**, Sarra Ben Ali, *Ingénieure données*, salaire 3200, dans le département 10, affectée aux projets 100 et 101 ;\n- le département **10**, *Informatique*, dont elle est la responsable ;\n- le projet **100**, *Plateforme Big Data*, du 2025-01-15 au 2025-09-30, budget 80000, dont elle est la chef.\n\nNoms attendus : `employes` (`nom`, `prenom`, `poste`, `salaire`, `departement_id`, `projets_ids`), `departements` (`nom`, `responsable_id`), `projets` (`nom`, `date_debut`, `date_fin`, `budget`, `chef_id`).', `
//§ l'employée : une référence, et des références multiples
db.employes.insertOne({
  _id: 1, nom: "Ben Ali", prenom: "Sarra",
  poste: "Ingénieure données", salaire: 3200,
  departement_id: ⟦10⟧,
  projets_ids: ⟦[100, 101]⟧
})
//§ le département
db.departements.insertOne({ _id: 10, nom: "Informatique", ⟦responsable_id⟧: 1 })
//§ le projet, avec ses dates
db.projets.insertOne({
  _id: 100, nom: "Plateforme Big Data",
  date_debut: ⟦ISODate("2025-01-15")¦new Date("2025-01-15")⟧, date_fin: ISODate("2025-09-30"),
  budget: 80000, ⟦chef_id⟧: 1
})
//§
`, { donnees: 'vide', indices: ['Un seul : **un ID**. Plusieurs : **une liste d’IDs**.', 'Une date s’écrit `ISODate("2025-01-15")`.', 'Ne mets pas la liste des employés dans le département : elle grandirait à chaque embauche.'], lecon: 'Sur la copie, justifie chaque lien en une phrase, et dis pourquoi l’imbrication ne convient à aucun : chaque objet **existe seul** et peut être partagé.', s: 11 }),
M('relire-liens', 'Suivre les liens', 'Interroger des collections reliées.', 'Trois lectures, dans cet ordre :\n\n1. le **nom** des employés du département **10** ;\n2. le **nom** des employés affectés au projet **102** ;\n3. le **nombre** d’employés qui gagnent **plus de 2 500**.\n\nSans l’`_id` pour les deux premières.', `
//§ 1. les employés du département 10
db.employes.find({ ⟦departement_id⟧: 10 }, { _id: 0, nom: 1 })
//§ 2. l'équipe du projet 102
db.employes.find({ ⟦projets_ids⟧: ⟦102⟧ }, { _id: 0, nom: 1 })
//§ 3. compter
db.employes.⟦countDocuments⟧({ salaire: { ⟦$gt⟧: 2500 } })
//§
`, { donnees: 'entreprise', indices: ['Chercher une valeur dans une **liste** s’écrit comme un champ simple.'], lecon: 'C’est pour cela que la liste des employés n’a pas besoin d’être dans le département : la référence suffit pour la retrouver.', s: 11 }),
// ── bugs ──
{ id: 'bug-inc', bug: 1, chap: 'mongodb', section: 'mongodb-12', titre: 'Le stock négatif', resume: 'Après la vente de 3 pièces, le stock vaut −3.', enonce: 'On vend 3 exemplaires du produit 103. Après cette commande, le stock vaut **−3** au lieu de 17. Répare-la.', moteur: 'mongo', donnees: 'boutique', lang: 'js', indices: ['set met *à*, inc ajoute *de*.'], lecon: '`$set` remplace la valeur, `$inc` l’augmente. Pour diminuer, on ajoute un nombre négatif.', fichiers: [{ nom: 'requete.js', src: `
db.products.updateOne({ _id: 103 }, { $set: { stock: -3 } })
`, corrige: `
db.products.updateOne({ _id: 103 }, { $inc: { stock: -3 } })
` }] },
{ id: 'bug-type', bug: 1, chap: 'mongodb', section: 'mongodb-10', titre: 'Le produit introuvable', resume: '`findOne` renvoie `null`, le produit existe pourtant.', enonce: 'Le produit 104 est bien dans la collection, mais cette recherche renvoie `null`. Répare-la.', moteur: 'mongo', donnees: 'boutique', lang: 'js', indices: ['Regarde le **type** de l’identifiant.'], lecon: '`104` et `"104"` sont deux valeurs différentes : **la valeur et le type** comptent.', fichiers: [{ nom: 'requete.js', src: `
db.products.findOne({ _id: "104" })
`, corrige: `
db.products.findOne({ _id: 104 })
` }] },
{ id: 'bug-double', bug: 1, chap: 'mongodb', section: 'mongodb-12', titre: 'L’intervalle qui déborde', resume: 'Des produits trop chers passent le filtre.', enonce: 'On veut les prix entre 1 000 et 2 000 inclus. Des produits à plus de 4 000 apparaissent. Répare le filtre, sans toucher au tri.', moteur: 'mongo', donnees: 'boutique', lang: 'js', indices: ['Un objet ne peut pas avoir deux fois la même clé.'], lecon: 'La seconde clé `price` **remplace** la première. Les deux opérateurs vont dans le même objet.', fichiers: [{ nom: 'requete.js', src: `
db.products.find({
  price: { $lte: 2000 },
  price: { $gte: 1000 }
}).sort({ price: 1 })
`, corrige: `
db.products.find({
  price: { $gte: 1000, $lte: 2000 }
}).sort({ price: 1 })
` }] },
{ id: 'bug-moyenne', bug: 1, chap: 'mapreduce', section: 'mapreduce-6', titre: 'La moyenne qui change', resume: 'Le résultat dépend du nombre de Mappers.', enonce: 'Ce job calcule la distance moyenne par zone. Selon le découpage du fichier, il ne donne pas le même résultat. Répare le **Combiner** et le Reducer, en gardant un Combiner.', moteur: 'mapreduce', entree: taxis, lang: 'python', indices: ['Le Combiner fait une moyenne de moyennes.', 'Il doit émettre (somme, nombre), et le Mapper (distance, 1).'], lecon: 'Le Combiner ne doit **jamais** changer le résultat, même s’il est appelé zéro fois.', fichiers: [{ nom: 'job.py', src: `
def mapper(trajet):
    champs = trajet.split(",")
    emit(champs[0], float(champs[2]))

def combiner(zone, distances):
    emit(zone, sum(distances) / len(distances))

def reducer(zone, distances):
    emit(zone, sum(distances) / len(distances))
`, corrige: `
def mapper(trajet):
    champs = trajet.split(",")
    emit(champs[0], (float(champs[2]), 1))

def combiner(zone, couples):
    emit(zone, (sum(s for (s, n) in couples), sum(n for (s, n) in couples)))

def reducer(zone, couples):
    emit(zone, sum(s for (s, n) in couples) / sum(n for (s, n) in couples))
` }] },
{ id: 'bug-cle', bug: 1, chap: 'mapreduce', section: 'mapreduce-2', titre: 'Tout dans le même groupe', resume: 'Une seule ligne de résultat, au lieu d’une par client.', enonce: 'On voulait un total **par client**. Le job ne rend qu’une seule ligne. Répare-le.', moteur: 'mapreduce', entree: banque, lang: 'python', indices: ['Qui décide du regroupement ?'], lecon: 'La **clé** décide des groupes. Avec une clé constante, un seul Reducer reçoit tout.', fichiers: [{ nom: 'job.py', src: `
def mapper(ligne):
    champs = ligne.split(",")
    emit("total", float(champs[3]))

def reducer(client, montants):
    emit(client, sum(montants))
`, corrige: `
def mapper(ligne):
    champs = ligne.split(",")
    emit(champs[1], float(champs[3]))

def reducer(client, montants):
    emit(client, sum(montants))
` }] },
{ id: 'bug-texte', bug: 1, chap: 'mapreduce', section: 'mapreduce-3', titre: 'Additionner des textes', resume: 'Le Reducer s’arrête sur une erreur.', enonce: 'Le job s’arrête dans le Reducer : il essaie d’additionner des textes. Répare-le **au bon endroit**.', moteur: 'mapreduce', entree: taxis, lang: 'python', indices: ['Tout ce qui sort de `split` est un texte.'], lecon: 'On convertit dans le **Mapper**, dès la lecture : `float(champs[3])`.', fichiers: [{ nom: 'job.py', src: `
def mapper(trajet):
    champs = trajet.split(",")
    emit(champs[0], champs[3])

def reducer(zone, montants):
    emit(zone, sum(montants))
`, corrige: `
def mapper(trajet):
    champs = trajet.split(",")
    emit(champs[0], float(champs[3]))

def reducer(zone, montants):
    emit(zone, sum(montants))
` }] },
];
