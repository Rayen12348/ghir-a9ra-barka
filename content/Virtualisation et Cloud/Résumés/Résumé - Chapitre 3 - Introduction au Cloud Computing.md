---
date: 2026-12-25
ordre: 3
tags: [cloud, resume, nist, iaas, paas, saas, cloud-public, cloud-prive, cloud-hybride, multi-tenancy, elasticite, pay-per-use, vendor-lock-in]
---
# Résumé — Chapitre 3 : introduction au Cloud Computing

Support : [[Chapitre 3 - Introduction au Cloud Computing.pdf]] (38 pages) · Dr. Ing. Wided Ben Daoud · Université de Monastir, ISIMa · précédent : [[Résumé - Chapitre 2 - Principes de la virtualisation (suite)]] · suite : [[Résumé - Chapitre 4 - Cloud Computing (sécurité, DevOps et services)]] · s'entraîner : [[Correction - TD Cloud Computing]]

Les chapitres 1 et 2 expliquaient comment découper une machine physique en ressources virtuelles. Le **cloud** est l'étape suivante : ces ressources virtualisées sont **louées à la demande, à travers Internet, et facturées à l'usage**. Le chapitre tient en trois nombres : **5 caractéristiques, 3 modèles de service, 4 types de cloud**.

*Les numéros de page sont ceux du PDF, car les numéros imprimés sur les diapositives ne se suivent pas.*

## Le chapitre en un coup d'œil

```mermaid
flowchart TB
  C["Cloud Computing<br/>(modèle du NIST)"] --> K["5 caractéristiques"]
  C --> S["3 modèles de service"]
  C --> D["4 modèles de déploiement"]
  K --> K1["libre-service à la demande<br/>mise en commun des ressources<br/>élasticité rapide<br/>accès étendu<br/>service mesuré"]
  S --> S1["IaaS : infrastructure<br/>PaaS : plateforme<br/>SaaS : logiciel"]
  D --> D1["public<br/>privé<br/>hybride<br/>communautaire"]
```

| Pages | Thème |
|---|---|
| 6 et 7 | origine du cloud |
| 9 et 10 | définition |
| 11 à 15 | les cinq caractéristiques essentielles |
| 17 à 25 | les modèles de service : IaaS, PaaS, SaaS |
| 27 à 30 | les types de cloud et le récapitulatif |
| 31 et 32 | transition technologique et modèle d'affaire |
| 34 à 37 | avantages et inconvénients |

## 1. L'origine du cloud

*Pages 6 et 7*

- Le nombre d'**objets connectés (IoT)** augmente, et le **volume de données** à stocker et à traiter explose.
- **2006, le problème d'Amazon** : absorber le pic de commandes de **Noël**. Il faut un grand parc de machines, qui reste **sous-utilisé le reste de l'année**.
- **L'idée** : **louer ces ressources** à d'autres entreprises.

| Date | Événement |
|---|---|
| **2006** | **AWS** (*Amazon Web Services*), présenté comme le **1er cloud public** |
| **2010** | le cloud devient un **standard** |

La page 7 montre l'architecture générale : le **poste client** se connecte à un **nœud de contrôle**, qui répartit le travail entre les **serveurs d'applications**, la **base de données (stockage)** et le **réseau d'ordinateurs**. Le client ne voit que le nœud de contrôle.

> [!remarque] L'histoire de Noël (complément, hors diapositives)
> À l'examen, donner la version du cours. Pour la culture : Werner Vogels, directeur technique d'Amazon, a qualifié l'histoire de la capacité inutilisée de mythe. Selon lui, AWS a été pensé dès le départ comme une activité à part entière. Source : [citation reprise par Simon Willison](https://simonwillison.net/2011/Jan/5/werner/).

## 2. Définition

*Pages 9 et 10*

> [!definition] Cloud computing (informatique en nuage, infonuagique)
> Technologie qui exploite la **puissance de calcul ou de stockage de serveurs distants**, par l'intermédiaire d'un **réseau**, généralement **Internet**, pour gérer des données et des applications. C'est une **délocalisation de l'infrastructure informatique**.

- les opérations faites normalement sur nos ordinateurs sont **déportées sur des serveurs distants** ;
- ces serveurs sont **loués à la demande**, selon des critères techniques (puissance, bande passante…) ;
- **but** : accéder à des ressources variées (stockage, calcul, réseau), les partager, et y accéder **de partout**.

> [!important] La phrase à savoir par cœur (page 10)
> Le cloud est un ensemble de services **à la demande, consolidés, virtualisés, partagés, alloués automatiquement et facturés à l'usage**. Il est standardisé par le **NIST** (*National Institute of Standards and Technology*).

| Côté fournisseur (*data center*) | Côté client |
|---|---|
| le matériel, les logiciels et les données y **résident** | des PC, des Mac… reliés par Internet |
| le prestataire en assure la **gestion** (services, support, sauvegardes) | il **utilise** le service |

## 3. Les cinq caractéristiques essentielles

*Pages 11 à 15*

| Caractéristique | Nom anglais | Ce que cela veut dire | Mot-clé dans un énoncé |
|---|---|---|---|
| **Libre-service à la demande** | *On-demand self-service* | service demandé et fourni **rapidement**, sans installation ni configuration manuelle, **sans interaction humaine** avec le fournisseur | « tout seul », « automatiquement » |
| **Mise en commun des ressources** | *Resource pooling* | les ressources du fournisseur sont **regroupées pour servir plusieurs clients** ; elles sont assignées et réassignées dynamiquement | « partagent », « plusieurs clients » |
| **Élasticité rapide** | *Rapid elasticity* | ressources **ajoutées et libérées** rapidement selon la demande ; **illusion de ressources illimitées** | « s'adapte à la charge » |
| **Accès étendu** | *Broad network access* | accès par le réseau, **partout** et **à tout moment** | « depuis n'importe quel appareil » |
| **Service mesuré** | *Measured service* | l'utilisation est **surveillée, contrôlée et rapportée** ; transparence pour les deux parties | « paie selon l'usage », *pay-per-use* |

> [!definition] Multi-tenancy (modèle multi-locataire)
> **Plusieurs utilisateurs partagent une même ressource**, que chacun peut configurer selon ses besoins. Exemples de ressources : stockage, traitement, mémoire, bande passante. Le client n'a en général **ni contrôle ni connaissance de l'emplacement exact** des ressources.

> [!tip] Ne pas confondre
> - **Libre-service** : c'est le **client** qui demande, sans passer par un humain.
> - **Élasticité** : c'est la **quantité** de ressources qui suit la charge, dans les deux sens.
> - **Service mesuré** : c'est la **facture** qui suit l'utilisation.

## 4. Les trois modèles de service

*Pages 17 à 25*

```mermaid
flowchart BT
  P["Infrastructure physique"] --> I["IaaS<br/>machines virtuelles, stockage, réseau"]
  I --> PA["PaaS<br/>plateforme de développement"]
  PA --> SA["SaaS<br/>application prête à l'emploi"]
  I --> SA
  I --> U["Utilisateurs de services"]
  PA --> U
  SA --> U
```

Les modèles **s'empilent** : un fournisseur de SaaS peut s'appuyer sur du PaaS, qui peut lui-même s'appuyer sur de l'IaaS. Les utilisateurs peuvent consommer directement chacun des trois niveaux. Dans le schéma de la page 18, l'IaaS et le PaaS sont proposés par les **fournisseurs de cloud**, le SaaS par les **fournisseurs de services**.

| | **IaaS** | **PaaS** | **SaaS** |
|---|---|---|---|
| Nom | *Infrastructure as a Service* | *Platform as a Service* | *Software as a Service* |
| On reçoit | un **parc informatique virtualisé** : CPU, stockage, réseau, VM | une **plateforme de développement prête** : langages, bibliothèques, outils | une **application** utilisable avec un navigateur |
| Le client fait | installe son **OS** et ses **applications** | **déploie ses applications** | **utilise**, règle parfois quelques paramètres |
| Le fournisseur gère | le matériel et la virtualisation | en plus : l'**OS** et les outils d'infrastructure | **tout** : mises à jour, correctifs de sécurité, disponibilité |
| Verbe (page 23) | **host** (héberger) | **build** (construire) | **consume** (consommer) |
| Public (complément) | administrateur système | développeur | utilisateur final |
| Exemples du cours | Google Compute Engine, Microsoft Azure, Amazon EC2 | Google App Engine, Heroku, Force.com, Windows Azure | Gmail, Office 365, Google Docs, LotusLive, Facebook, Twitter, LinkedIn |

L'IaaS **s'apparente à l'hébergement classique** d'un centre de données : le client est dispensé d'acheter du matériel.

> [!astuce] Classer un service en trois questions
> 1. Est-ce que je me contente d'**utiliser** une application ? C'est du **SaaS**.
> 2. Est-ce que je fournis seulement **mon code ou mes données**, sans m'occuper de l'OS ? C'est du **PaaS**.
> 3. Est-ce que je reçois une **machine virtuelle** dont j'administre l'OS ? C'est de l'**IaaS**.

> [!remarque] Deux exemples à manier avec prudence
> - **Azure** apparaît en IaaS (page 19) **et** en PaaS (page 20). Ce n'est pas une erreur : Azure est un **catalogue**. *Azure Virtual Machines* est de l'IaaS, *Azure App Service* du PaaS (chapitre 4).
> - **Google BigQuery** est placé parmi les logos SaaS (page 21). C'est un entrepôt de données que l'on interroge en SQL, souvent classé en **PaaS** ailleurs.

### Les couches du cloud

*Page 22*

| Couche | Contenu | Exemples du cours |
|---|---|---|
| **Clients** | couche de présentation | navigateurs, tablettes, smartphones |
| **Applications** | SaaS | Google Docs, Google Calendar |
| **Plateforme** | PaaS | serveur web, serveur d'applications |
| **Infrastructure** | infrastructure physique distribuée **multi-sites** | rendue possible par la **virtualisation des serveurs** |

### Qui contrôle quoi ?

*Page 25*

| Élément | IaaS public | PaaS public | SaaS public |
|---|---|---|---|
| **Données** | entreprise | entreprise | **partagé** |
| **Applications** | entreprise | **partagé** | fournisseur |
| **Machine virtuelle** | **partagé** | **partagé** | fournisseur |
| **Serveur** | fournisseur | fournisseur | fournisseur |
| **Stockage** | fournisseur | fournisseur | fournisseur |
| **Réseau** | fournisseur | fournisseur | fournisseur |

À lire de gauche à droite : **plus on va vers le SaaS, plus le contrôle passe au fournisseur**. Le serveur, le stockage et le réseau physiques sont toujours chez lui.

> [!warning] Qui gère l'OS en IaaS ? Les figures semblent se contredire
> - La page 23 range l'**OS** dans l'accolade **IaaS**, comme s'il était fourni et géré par le fournisseur.
> - La page 19 dit que le **client** installe le système d'exploitation, et la page 25 parle de contrôle **partagé** de la VM.
>
> La règle à retenir : en IaaS, le fournisseur s'arrête à la **couche virtuelle**, et **l'OS de la VM est géré par le client**. La définition du NIST le confirme : le consommateur « a le contrôle sur les systèmes d'exploitation, le stockage et les applications déployées ». C'est la question 2 de l'exercice 3 du TD.

### Comment choisir ?

*Page 24*

La pyramide oppose deux critères : **contrôle** et **coût-efficacité**.

- en haut, le **SaaS** : le plus rentable, le moins de contrôle ;
- au milieu, le **PaaS** : un compromis ;
- en bas, l'**IaaS** : le plus de contrôle, mais plus de travail à la charge du client.

## 5. Les quatre types de cloud

*Pages 27 à 29*

| Type | Pour qui ? | Détenu et géré par | Emplacement |
|---|---|---|---|
| **Public** | le **grand public** | une entreprise, une université, une agence gouvernementale, ou une combinaison | dans les locaux du **fournisseur** |
| **Privé** | un **organisme unique** (avec plusieurs unités) | l'entreprise, un tiers, ou les deux | **dans ou hors** de ses locaux |
| **Communautaire** | des **organisations qui partagent les mêmes préoccupations** (mission, sécurité, politique) | une entreprise, un tiers, ou les deux | **dans ou hors** de ses locaux |
| **Hybride** | **deux clouds ou plus** (privés, communautaires, publics) reliés | selon chaque cloud | mixte |

Dans un cloud **hybride**, les clouds utilisent les **mêmes technologies, standardisées ou propriétaires**, pour garantir la **portabilité des données et des applications**, par exemple pour **équilibrer la charge** entre eux.

```mermaid
flowchart LR
  subgraph H["Cloud hybride"]
    direction LR
    PR["Cloud privé<br/>données sensibles"] <-->|"portabilité,<br/>équilibrage de charge"| PU["Cloud public<br/>applications web"]
  end
  E["Entreprise"] --> PR
  I["Internautes"] --> PU
```

> [!warning] Pièges
> - Un cloud **privé** n'est pas forcément **dans les locaux** de l'entreprise : un tiers peut l'héberger. Ce qui le définit est l'**usage exclusif**.
> - **Communautaire** n'est pas **public** : il est réservé à un groupe d'organisations.
> - **Hybride** n'est pas « deux fournisseurs publics côte à côte » sans lien : il faut une technologie commune et la portabilité.

> [!remarque] Page 28, « considérée comme une entité unique »
> La définition du NIST ([SP 800-145](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-145.pdf), septembre 2011) dit que les clouds d'un ensemble hybride *« remain unique entities, but are bound together »* : ils **restent des entités distinctes**, mais sont **liés** par une technologie commune. La diapositive traduit cela par « entité unique ». Si la phrase tombe telle quelle dans un QCM, c'est la formulation du cours.

## 6. De la machine physique au cloud

*Page 31*

Trois étapes : **physique, puis virtuel, puis cloud**. Les chiffres montrent que la virtualisation progresse plus vite que les ventes de serveurs :

| | 2010 | 2011 | 2012 | 2013 |
|---|---|---|---|---|
| Serveurs vendus (millions) | 7,7 | 8,2 | 8,6 | 9,0 |
| Part vendue pour être virtualisée | 19 % | 20 % | 22 % | 23 % |

Pour l'exercice 2015 : **36 millions de serveurs**, dont **26 % virtualisés**, portant **85 millions de serveurs virtuels**.

*Complément : 26 % de 36 millions font environ 9,4 millions de machines, soit à peu près **9 VM par serveur virtualisé**. Les sources citées datent de fin 2010 : les valeurs à partir de 2011 sont donc des **prévisions**, pas des mesures.*

## 7. Le modèle d'affaire : trois acteurs

*Page 32*

```mermaid
flowchart LR
  CP["Fournisseur de cloud<br/>possède et gère l'infrastructure"] -->|"loue des ressources"| SP["Fournisseur de service<br/>déploie ses applications"]
  SP -->|"offre des applications"| EU["Utilisateur final<br/>les utilise par Internet"]
```

| Acteur | Rôle | Exemple (complément) |
|---|---|---|
| **Fournisseur de cloud** (*Cloud Provider*) | **possède et gère** l'infrastructure | AWS |
| **Fournisseur de service** (*Service Provider*) | **loue** les ressources pour y déployer ses services | Netflix, qui utilise AWS |
| **Utilisateur final** (*End User*) | **utilise** les applications | un abonné à Netflix |

## 8. Avantages et inconvénients

*Pages 34 à 37*

| Avantages | Détail |
|---|---|
| **Coûts réduits** | pas d'investissement en matériel ni de frais de maintenance, *pay-per-use*, **économie d'échelle** |
| **Moins de formation** | moins de compétences techniques nécessaires en interne |
| **Fiabilité, tolérance aux pannes** | sauvegardes et pannes gérées automatiquement |
| **Accessibilité, flexibilité** | fichiers et déploiements depuis n'importe où, **travail collaboratif** facilité |
| **Évolutivité, élasticité** | ressources « infinies » sur demande, ajustées au besoin |
| **Efficacité** | stockage, traitements et bande passante **centralisés** ; meilleure surveillance des projets |
| **Sécurité** | des données, des logiciels, et sécurité **physique** |

| Inconvénients | Détail | Exemple du cours |
|---|---|---|
| **Pas de garantie de performance et de fiabilité** | une panne du fournisseur touche tous ses clients | 20 septembre 2015 : une panne d'**AWS** met hors ligne Amazon, Netflix… |
| **Perte de la maîtrise** | on perd le contrôle de ses applications ; **vendor lock-in** ; pas d'API standards | chaque fournisseur a ses **API propriétaires** |
| **Sécurité des données** | la connexion passe par Internet : cyberattaques, violation de confidentialité ; le cloud peut aussi servir à **lancer** des attaques | 2009 : un cheval de Troie utilise un service d'Amazon ; octobre 2014 : 7 millions de mots de passe **Dropbox** |

> [!definition] Vendor lock-in
> Le client est **dépendant** d'un fournisseur et **incapable d'en changer facilement**, car les API de chaque fournisseur sont propriétaires.

> [!remarque] Fiabilité et sécurité sont dans les deux colonnes
> Ce n'est pas une contradiction. Le fournisseur protège souvent **mieux** le matériel et les sauvegardes qu'une petite entreprise. En revanche, le client **dépend** de lui et ses données **circulent sur Internet**. À l'examen, préciser de quel côté on se place.

> [!remarque] Dropbox, octobre 2014 (complément)
> Dropbox a [nié avoir été piraté](https://www.helpnetsecurity.com/2014/10/14/dropbox-wasnt-hacked-says-leaked-credentials-are-from-unrelated-services/) : les identifiants viendraient d'autres services, réessayés sur Dropbox. Le nombre de 7 millions est celui annoncé par les pirates. La leçon reste valable : **ne pas réutiliser le même mot de passe**.

## À retenir

> [!abstract] Résumé
> - **Cloud** : services **à la demande, consolidés, virtualisés, partagés, alloués automatiquement, facturés à l'usage**, standardisés par le **NIST**.
> - **Origine** : pic de Noël d'Amazon, ressources sous-utilisées, location ; **AWS en 2006**.
> - **5 caractéristiques** : libre-service, mise en commun (*multi-tenancy*), élasticité, accès étendu, service mesuré (*pay-per-use*).
> - **3 services** : **IaaS** (*host*, une VM), **PaaS** (*build*, une plateforme), **SaaS** (*consume*, une application). Du bas vers le haut : moins de contrôle, plus de coût-efficacité.
> - **4 types** : **public** (tous), **privé** (un organisme), **communautaire** (des organisations aux mêmes objectifs), **hybride** (au moins deux clouds liés).
> - **3 acteurs** : fournisseur de cloud, fournisseur de service, utilisateur final.
> - **Inconvénients** : pas de garantie de performance, perte de maîtrise (*vendor lock-in*), sécurité des données.

## Questions de révision

1. Donner la définition du cloud en citant ses six adjectifs (page 10).
2. Quel problème d'Amazon est à l'origine d'AWS, et quelle a été la solution ?
3. Citer les cinq caractéristiques essentielles et donner un exemple pour chacune.
4. Quelle différence entre élasticité et libre-service à la demande ?
5. Qu'est-ce que le *multi-tenancy* ? À quelle caractéristique est-il rattaché ?
6. Qui gère l'OS en IaaS ? En PaaS ? En SaaS ?
7. Pourquoi Azure apparaît-il à la fois en IaaS et en PaaS ?
8. Un cloud privé est-il toujours dans les locaux de l'entreprise ?
9. Trois hôpitaux soumis aux mêmes règles partagent une infrastructure réservée. Quel type de cloud ?
10. Netflix loue des serveurs à AWS. Qui joue quel rôle dans le modèle d'affaire ?
11. Qu'est-ce que le *vendor lock-in* et quelle en est la cause ?

> [!question]- Réponses
> 1. Services à la demande, **consolidés, virtualisés, partagés, alloués automatiquement et facturés à l'usage**.
> 2. Le pic de commandes de Noël imposait un grand parc, sous-utilisé le reste de l'année. Solution : **louer** ces ressources (AWS, 2006).
> 3. Libre-service (créer une VM depuis une console), mise en commun (plusieurs clients sur un serveur), élasticité (ajout de serveurs pendant un pic), accès étendu (consulter ses fichiers depuis un téléphone), service mesuré (facture à l'heure).
> 4. Libre-service : le client obtient la ressource **sans intervention humaine** du fournisseur. Élasticité : la **quantité** augmente et diminue selon la charge.
> 5. Plusieurs clients partagent une même ressource, chacun avec sa configuration. **Mise en commun des ressources**.
> 6. IaaS : le **client**. PaaS et SaaS : le **fournisseur**.
> 7. Azure est un ensemble de services : *Virtual Machines* est de l'IaaS, *App Service* du PaaS.
> 8. **Non** : il peut être dans ou hors de ses locaux et géré par un tiers. Ce qui compte est l'usage **exclusif**.
> 9. **Communautaire** : des organisations aux mêmes préoccupations.
> 10. AWS : fournisseur de cloud. Netflix : fournisseur de service. L'abonné : utilisateur final.
> 11. La dépendance à un fournisseur dont on ne peut pas changer facilement, parce que les **API ne sont pas standardisées**.
