---
date: 2026-12-25
ordre: 1
pour: "[[TD - Cloud Computing.pdf]]"
tags: [cloud, td, correction, iaas, paas, saas, responsabilite-partagee, cloud-hybride, couts]
---
# Correction — TD Cloud Computing

Énoncé : [[TD - Cloud Computing.pdf]] (2 pages, 5 exercices) · cours : [[Résumé - Chapitre 3 - Introduction au Cloud Computing]] et [[Résumé - Chapitre 4 - Cloud Computing (sécurité, DevOps et services)]]

Correction rédigée **d'après le cours** : ce n'est pas un corrigé officiel de l'enseignante. Les pages citées sont celles des PDF (ch. 3 et ch. 4). Ce qui ne figure pas dans les diapositives est signalé par « complément ».

## Exercice 1 : IaaS, PaaS ou SaaS ?

**Méthode** : se demander **ce que le client reçoit**.

- une **machine virtuelle** dont il gère l'OS : **IaaS** ;
- une **plateforme** où il dépose son code ou ses données, sans gérer l'OS : **PaaS** ;
- une **application** prête à utiliser : **SaaS**.

| N° | Service | Réponse | Justification | Cours |
|---|---|---|---|---|
| 1 | Microsoft Azure Virtual Machines | **IaaS** | on loue des VM | ch. 4, p. 18 |
| 2 | Google Docs | **SaaS** | application bureautique dans le navigateur | ch. 3, p. 22 ; ch. 4, p. 16 |
| 3 | AWS Lambda | **PaaS** | on dépose une fonction, AWS gère serveurs et OS | complément |
| 4 | Oracle Autonomous Database | **PaaS** | base de données gérée par le fournisseur, on apporte ses données | complément |
| 5 | Google Kubernetes Engine (GKE) | **PaaS** | plateforme gérée pour déployer des conteneurs | complément |
| 6 | Microsoft 365 | **SaaS** | l'ancien Office 365 | ch. 3, p. 21 ; ch. 4, p. 16 |
| 7 | Amazon EC2 | **IaaS** | machines virtuelles à la demande | ch. 3, p. 19 ; ch. 4, p. 18 |
| 8 | Google App Engine | **PaaS** | hébergement d'applications Python, Java, Node.js | ch. 3, p. 20 ; ch. 4, p. 17 |
| 9 | Dropbox | **SaaS** | stockage et partage de fichiers en ligne | ch. 4, p. 16 |
| 10 | Heroku | **PaaS** | déploiement d'applications avec Git | ch. 3, p. 20 ; ch. 4, p. 17 |

**Bilan** : IaaS = 1, 7 · PaaS = 3, 4, 5, 8, 10 · SaaS = 2, 6, 9.

> [!remarque] Les trois services absents du cours (3, 4 et 5)
> Le cours ne classe pas ces services ; Lambda est seulement cité parmi les services intégrés à EC2 (ch. 4, p. 18). On trouve ailleurs des catégories plus fines :
> - **Lambda** : **FaaS** (*Function as a Service*, ou *serverless*) ;
> - **Oracle Autonomous Database** : **DBaaS** (*Database as a Service*) ;
> - **GKE** : **CaaS** (*Container as a Service*), **entre IaaS et PaaS**, car le client peut garder la main sur les machines du cluster.
>
> Avec les trois choix de l'énoncé, **PaaS** est la meilleure réponse : dans les trois cas, le client apporte son code, ses données ou ses conteneurs, et le fournisseur gère la plateforme. Pour GKE, justifier la réponse en une phrase.

## Exercice 2 : identifier la caractéristique

*Cours : ch. 3, p. 11 à 15.*

| | Situation | Caractéristique | Pourquoi |
|---|---|---|---|
| a | L'utilisateur met à jour son abonnement automatiquement | **Libre-service à la demande** (*on-demand self-service*) | pas d'interaction humaine avec le fournisseur |
| b | Deux utilisateurs partagent les mêmes ressources | **Mise en commun des ressources** (*resource pooling*) | modèle multi-locataire, *multi-tenancy* |
| c | L'application s'adapte automatiquement à la charge | **Élasticité rapide** (*rapid elasticity*) | ressources ajoutées et libérées selon la demande |
| d | L'entreprise paie selon son utilisation | **Service mesuré** (*measured service*) | modèle *pay-per-use* |
| e | Accès depuis n'importe quel appareil | **Accès étendu** (*broad network access*) | ressources accessibles partout par le réseau |

> [!warning] Le mot « automatiquement » est dans a et dans c
> En **a**, l'**utilisateur** agit seul sur son abonnement : libre-service. En **c**, ce sont les **ressources** qui suivent la charge : élasticité.

## Exercice 3 : vrai ou faux ?

*Cours : responsabilité partagée (ch. 4, p. 5), qui contrôle quoi (ch. 3, p. 19 à 25).*

| N° | Affirmation | Réponse | Justification |
|---|---|---|---|
| 1 | Le fournisseur est responsable de la sécurité des applications du client | **Faux** | la sécurité est **partagée** : le fournisseur protège l'infrastructure, le client protège **ses** applications, ses clés et ses accès |
| 2 | Le client doit gérer la sécurité de l'OS en IaaS | **Vrai** | en IaaS, c'est le client qui **installe l'OS** dans la VM, donc qui le met à jour et le sécurise |
| 3 | En SaaS, le client gère les mises à jour logicielles | **Faux** | le consommateur « n'a pas à se soucier d'effectuer des mises à jour » (ch. 3, p. 21) : c'est le **fournisseur** |
| 4 | La sécurité physique des datacenters est gérée par le fournisseur | **Vrai** | « AWS sécurise les datacenters » (ch. 4, p. 5) |
| 5 | Le chiffrement des données peut être délégué au fournisseur | **Vrai** | le chiffrement est une mesure technique (ch. 4, p. 4) que le fournisseur peut proposer comme service |

> [!remarque] Précisions
> - **Affirmation 2** : la figure de la page 23 (ch. 3) place l'OS dans la couche IaaS, ce qui peut faire hésiter. La page 19 tranche : le client installe le système d'exploitation.
> - **Affirmation 5** *(complément)* : déléguer le chiffrement ne supprime pas la responsabilité du client. Il choisit **quoi** chiffrer et **qui** a accès aux **clés**.

**Pour réviser, qui s'occupe de quoi** (synthèse des pages 19 à 25 du ch. 3 et 5 du ch. 4) :

| Tâche | IaaS | PaaS | SaaS |
|---|---|---|---|
| Sécurité physique du datacenter | fournisseur | fournisseur | fournisseur |
| OS : mises à jour, correctifs | **client** | fournisseur | fournisseur |
| Application | **client** | **client** (son code) | fournisseur |
| Comptes, clés et accès | **client** | **client** | **client** |

## Exercice 4 : optimiser les coûts

L'application coûte cher parce que des **instances restent toujours allumées** et que du **stockage est inutile**.

### 1. Trois méthodes d'optimisation

| Méthode | Ce qu'on fait | Problème réglé | Lien avec le cours |
|---|---|---|---|
| **1. Éteindre ce qui ne sert pas** | arrêter les instances la nuit et le week-end, surtout en test et développement | instances toujours allumées | *pay-per-use* : on paie ce qu'on utilise (ch. 3, p. 15) |
| **2. Montée en charge automatique** (*auto scaling*) | ajuster le nombre d'instances à la charge | instances toujours allumées | élasticité (ch. 3, p. 14), *Auto Scaling Groups* (ch. 4, p. 18), DevOps (ch. 4, p. 9) |
| **3. Nettoyer le stockage** | supprimer disques non attachés, vieux snapshots et doublons ; archiver les données rarement lues | stockage inutile | service mesuré : la surveillance montre ce qui est utilisé (ch. 3, p. 15) |

**Autres réponses possibles** *(compléments)* : choisir une **taille d'instance adaptée** (*rightsizing*), **réserver** les instances permanentes (question 2), fixer des **budgets et des alertes**, passer une tâche ponctuelle en *serverless*.

> [!warning] Arrêter une VM ne supprime pas tout le coût (complément)
> Une instance EC2 arrêtée n'est plus facturée en calcul, mais ses **disques EBS le restent**. Il faut donc traiter les deux problèmes de l'énoncé.

### 2. Pay-as-you-go ou Reserved Instances

Le cours donne le *pay-per-use* ; les **instances réservées** sont un complément.

| | **Pay-as-you-go** (à la demande) | **Reserved Instances** (réservées) |
|---|---|---|
| Principe | payer **ce qu'on consomme**, sans engagement | **s'engager** sur une durée contre une **réduction** |
| Durée | aucune, on arrête quand on veut | **1 ou 3 ans** chez AWS |
| Prix à l'heure | le plus **élevé** | plus **bas** : jusqu'à 72 % de réduction [annoncés par AWS](https://aws.amazon.com/ec2/pricing/reserved-instances/) |
| Si on n'utilise pas | on ne paie pas le calcul | on **paie quand même** |
| Idéal pour | charge **variable**, tests, projets courts | charge **stable et permanente** (serveur de production, base de données) |

> [!exemple] Exemple chiffré (prix inventés pour l'exercice)
> À la demande : **0,10 €/h**. Réservée un an : **0,06 €/h**, payée pour les 8 760 heures de l'année.
>
> | Usage | À la demande | Réservée | Le moins cher |
> |---|---|---|---|
> | 24 h/24 : 8 760 h | 876 € | 525,60 € | **réservée** |
> | 8 h par jour, 5 j/7 : 2 080 h | 208 € | 525,60 € | **à la demande** |
>
> Seuil de rentabilité : 525,60 / 0,10 = **5 256 h**, soit **60 %** de l'année. Au-delà, réserver devient intéressant.

**Phrase de conclusion** : pay-as-you-go = **flexibilité sans engagement** ; Reserved Instances = **économie contre engagement**. En pratique, on combine : réserver la base permanente, absorber les pics à la demande.

## Exercice 5 : la banque

### 1. Quel type de cloud ?

**Le cloud hybride** (ch. 3, p. 28), car les deux besoins correspondent à deux clouds différents :

- **données sensibles en interne** : **cloud privé**, réservé à un organisme unique ;
- **applications web internes et externes** : **cloud public**.

Un hybride est justement composé de **deux clouds ou plus**, liés par une technologie qui garantit la **portabilité** des données et des applications.

```mermaid
flowchart LR
  CL["Clients de la banque"] --> W
  EM["Employés"] --> W
  subgraph PU["Cloud public"]
    W["Applications web<br/>internes et externes"]
  end
  subgraph PR["Cloud privé, en interne"]
    D["Données sensibles<br/>comptes, transactions"]
  end
  W <-->|"liaison sécurisée<br/>et chiffrée"| D
```

> [!tip] Pourquoi pas les autres ?
> - **Public seul** : les données sensibles quitteraient la banque.
> - **Privé seul** : pas d'usage du cloud public, que la banque demande.
> - **Communautaire** : il faudrait plusieurs organisations aux mêmes objectifs ; ici, il n'y a qu'une banque.

### 2. Un avantage majeur et un inconvénient

| | Réponse | Explication |
|---|---|---|
| **Avantage majeur** | **sécurité et élasticité à la fois** | la banque **garde le contrôle** de ses données sensibles et profite de l'**élasticité** et du *pay-per-use* du public pour ses applications web |
| **Inconvénient** | **complexité** | il faut gérer, intégrer et sécuriser **deux environnements** et la liaison entre eux |

**Autres inconvénients acceptables** : la liaison passe par un réseau **exposé aux attaques** (ch. 3, p. 37), le coût du **cloud privé** à entretenir, la dépendance aux **API propriétaires** du fournisseur public (*vendor lock-in*, ch. 3, p. 36).

*Le cours définit l'hybride sans lister ses avantages et inconvénients : cette réponse est déduite de ceux des clouds public et privé.*

## Réponses rapides

> [!abstract] Pour vérifier son travail
> - **Ex. 1** : IaaS = 1, 7 · PaaS = 3, 4, 5, 8, 10 · SaaS = 2, 6, 9.
> - **Ex. 2** : a libre-service · b mise en commun · c élasticité · d service mesuré · e accès étendu.
> - **Ex. 3** : F, V, F, V, V.
> - **Ex. 4** : éteindre, *auto scaling*, nettoyer le stockage ; à la demande = sans engagement, réservée = engagement de 1 ou 3 ans contre réduction.
> - **Ex. 5** : cloud **hybride** ; avantage : données sensibles protégées et élasticité du public ; inconvénient : complexité.
