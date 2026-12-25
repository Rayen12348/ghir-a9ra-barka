---
date: 2026-12-25
ordre: 4
tags: [cloud, resume, securite, iam, rbac, sso, saml, devops, ci-cd, datacenter, openstack, ec2, azure, gcp, services-web, sdn]
---
# Résumé — Chapitre 4 : Cloud Computing (sécurité, DevOps et services)

Support : [[Chapitre 4 - Cloud Computing (sécurité, DevOps et services).pdf]] (26 pages) · Dr. Ing. Wided Ben Daoud · Université de Monastir, ISIMa · précédent : [[Résumé - Chapitre 3 - Introduction au Cloud Computing]] · s'entraîner : [[Correction - TD Cloud Computing]]

Le chapitre 3 définissait le cloud. Celui-ci regarde **comment on l'exploite** : le **sécuriser**, y **livrer des applications** (DevOps), savoir **où il tourne** (centres de données), connaître les **services réels** (AWS, Azure, Google, OpenStack), les **technologies** qui le rendent possible et les **défis** qui restent.

*Les numéros de page sont ceux du PDF, car les numéros imprimés sur les diapositives ne se suivent pas.*

## Le chapitre en un coup d'œil

| Pages | Thème | L'idée en une ligne |
|---|---|---|
| 3 à 6 | sécurité cloud | la sécurité est **partagée** entre fournisseur et client |
| 8 à 10 | cloud DevOps | **Dev et Ops ensemble**, tout est automatisé |
| 12 à 14 | centres de données | le cloud tourne dans des **bâtiments réels** |
| 16 à 19 | exemples de cloud | SaaS, PaaS, IaaS et **OpenStack** |
| 21 à 23 | technologies habilitantes | **virtualisation**, **services web**, SDN |
| 25 | défis | gérer le service **et** l'infrastructure |

## 1. La sécurité dans le cloud

### Les problématiques spécifiques

*Page 3*

| Confidentialité, intégrité, disponibilité | Juridique, souveraineté |
|---|---|
| des **personnes externes**, pas directement sous contrat, peuvent accéder aux données (prestataire réseau) | de quelle **juridiction**, de quel **pays** dépendent les données et les machines du fournisseur ? |
| **authentification hors des défenses périmétriques** : login et mot de passe sur Internet | |
| données hébergées sur du **matériel qui n'appartient pas à l'entreprise** | |

### Les bonnes pratiques

*Page 4*

```mermaid
flowchart LR
  subgraph R["Réfléchir d'abord"]
    direction TB
    A["Analyse des risques<br/>enjeux, menaces"] --> B["Contraintes légales<br/>et réglementaires"] --> C["Exigences<br/>de sécurité"] --> D["Politique de sécurité<br/>dialogue, puis audit"]
  end
  subgraph M["Puis mettre en place des mesures"]
    direction TB
    O["Organisation<br/>gestion des clés, départ<br/>d'un administrateur, gouvernance"]
    F["Facteur humain<br/>sensibilisation, contrats"]
    T["Techniques<br/>chiffrement, jetons"]
  end
  R --> M
```

La **politique de sécurité** sert deux fois : d'abord comme **outil de dialogue** avec les prestataires, plus tard comme **outil d'audit**. Les mesures sont de **trois natures** : organisation, facteur humain, techniques. Le chiffrement seul ne suffit donc pas.

### Les pratiques propres au cloud

*Pages 5 et 6*

> [!definition] Modèle de responsabilité partagée
> Le **fournisseur et le client se partagent la sécurité**. Exemple du cours : AWS sécurise les **datacenters**, le client sécurise ses **clés** et ses **accès**.

> [!definition] IAM (*Identity and Access Management*)
> Gestion des **utilisateurs, des rôles, des permissions et des clés d'accès**. Objectif : **seules les personnes ou applications autorisées** accèdent aux ressources (VM, bases de données, stockage). Services natifs : **AWS IAM, Azure AD, Google Cloud IAM**.

| Sigle | Signification | Rôle |
|---|---|---|
| **RBAC** | *Role-Based Access Control* | permissions données à des **rôles**, pas personne par personne |
| **SSO** | *Single Sign-On* | **se connecter une seule fois** pour plusieurs services |
| **SAML** | *Security Assertion Markup Language* | langage qui **transfère l'identité** de façon sécurisée entre applications ; permet le SSO |
| **OAuth2** | — | cité avec l'authentification fédérée |

```mermaid
sequenceDiagram
  participant U as Utilisateur
  participant I as Fournisseur d'identité
  participant A as Application 1
  participant B as Application 2
  U->>I: se connecte une seule fois
  I-->>U: preuve d'identité (assertion SAML)
  U->>A: présente la preuve
  A-->>U: accès accordé
  U->>B: présente une preuve, sans nouveau mot de passe
  B-->>U: accès accordé
```

*Schéma simplifié, complément hors diapositives.*

| Pratique | Comment | Pourquoi |
|---|---|---|
| **Isolation multi-locataires** (*multi-tenancy isolation*) | isoler chaque client au niveau **logique et réseau** : **VPC**, sous-réseaux virtuels | empêcher un client d'accéder aux données d'un autre |
| **Sauvegarde et reprise après sinistre** (*backup & disaster recovery*) | sauvegardes automatiques entre **zones de disponibilité** et **régions** ; **réplication géo-redondante** | restaurer rapidement |

> [!remarque] Compléments, hors diapositives
> - **SSO, SAML et OAuth2 ne sont pas du même ordre** : le SSO est un **résultat**, SAML un **moyen** d'y arriver. OAuth2 sert surtout à l'**autorisation** (donner à une application un accès limité) ; c'est OpenID Connect qui lui ajoute l'authentification.
> - **Azure AD** s'appelle **Microsoft Entra ID** depuis 2023. À l'examen, garder le nom du cours.
> - Une **région** contient plusieurs **zones de disponibilité**. Copier entre deux zones protège de la panne d'un site ; copier entre deux **régions** protège d'un sinistre géographique.

## 2. Cloud DevOps

*Pages 8 à 10*

> [!definition] DevOps
> **Approche (ou culture)** qui **unifie les équipes de développement (Dev) et d'exploitation (Ops)** pour **accélérer la livraison**, améliorer la **qualité et la fiabilité**, et **automatiser** le déploiement et la gestion. Le mouvement vise à **réduire la friction** entre les *devs*, qui font **évoluer** le système, et les *ops*, qui **exploitent** les applications existantes.

```mermaid
flowchart LR
  subgraph DEV["Dev"]
    direction LR
    P["plan"] --> C["code"] --> B["build"] --> T["test"]
  end
  subgraph OPS["Ops"]
    direction LR
    R["release"] --> D["deploy"] --> O["operate"] --> M["monitor"]
  end
  T --> R
  M -->|"retour continu"| P
```

La boucle est **infinie** : ce qu'on observe en production (*monitor*) alimente la planification suivante (*plan*).

| Principe | Description |
|---|---|
| **Automatisation** | du code, des tests, du déploiement et de la surveillance |
| **Intégration continue (CI)** | le code est **testé et intégré** automatiquement à **chaque modification** |
| **Livraison continue (CD)** | les mises à jour sont **déployées automatiquement** en production |
| **Collaboration** | Dev et Ops travaillent **ensemble** |
| **Surveillance et retour continu** | analyser les performances pour s'améliorer |

**Ce que DevOps apporte au cloud** : il **automatise les déploiements** (pipelines CI/CD), assure **sécurité et conformité** par des tests automatiques, **réduit les coûts** en adaptant les ressources utilisées, et favorise l'**agilité**.

> [!remarque] Les deux sens de « CD »
> La définition de la page 10 (« déployées automatiquement en production ») est celle du **déploiement continu** (*continuous deployment*). Dans l'usage courant, la **livraison continue** (*continuous delivery*) garde le logiciel **prêt à être déployé**, avec une **validation humaine** avant la production ([explication d'AWS](https://aws.amazon.com/devops/continuous-delivery/)). À l'examen, suivre le cours, sauf si la question oppose explicitement les deux.

## 3. Les centres de données

*Pages 12 à 14*

> [!definition] Centre de données (*data center*)
> **Site physique** où se trouvent les équipements informatiques qui hébergent les services du cloud : **serveurs, switches, routeurs, câbles**, mais aussi **climatisation** et **éclairage**.

| | AWS | Google |
|---|---|---|
| Centres de données (chiffres du cours) | **125** | **37**, en service ou en développement |
| Étendue | plus de **26 millions de pieds carrés** (environ 2,4 millions de m²) | **13 pays** |
| Serveurs | des **milliers** par centre | — |

*Ces chiffres changent chaque année : les retenir comme des ordres de grandeur. La carte de la page 14 montre surtout le **réseau** de Google et ses **câbles sous-marins** (en vert), qui relient les sites entre eux.*

## 4. Exemples de cloud

### SaaS

*Page 16*

| Application | Fonction |
|---|---|
| **Gmail, Outlook.com** | e-mail |
| **Google Docs, Microsoft Office 365** | bureautique |
| **Salesforce** | CRM : gestion des clients et des ventes |
| **Slack, Microsoft Teams** | collaboration |
| **Dropbox, Google Drive, OneDrive** | stockage de fichiers |
| **Zoom, Google Meet** | visioconférence |

### PaaS

*Page 17*

| Service | Fonction | Exemple |
|---|---|---|
| **AWS Elastic Beanstalk** | déployer des applications web | on envoie le code, AWS gère serveur, montée en charge et mises à jour |
| **Google App Engine** | héberger des applications | application Python, Java ou Node.js |
| **Microsoft Azure App Service** | applications web et mobiles | déploiement sans gérer le serveur |
| **Heroku** | développement cloud | déploiement avec **Git** |

### IaaS : les trois services de calcul

*Page 18*

| Critère | Azure Virtual Machines | AWS EC2 | GCP Compute Engine |
|---|---|---|---|
| **Type** | IaaS | IaaS | IaaS |
| **OS** | Windows Server, Linux | Windows, Linux | Windows, Linux |
| **Stockage** | disques managés SSD/HDD, Ultra Disk | **EBS**, *instance store* | **Persistent Disk**, *local SSD* |
| **Réseau** | **VNet**, NSG, Load Balancer | **VPC**, Security Groups, Elastic IP, Load Balancer | **VPC**, Firewall, Cloud Load Balancing |
| **Montée en charge** | **VM Scale Sets** | **Auto Scaling Groups** | **Instance Groups** avec *autoscaling* |
| **Haute disponibilité** | zones et *sets* de disponibilité | zones de disponibilité, *Placement Groups* | zones et régions, *managed instance groups* |
| **Services intégrés** | Backup, Monitor, Security Center, DevOps | CloudWatch, CloudTrail, Backup, IAM, Lambda | Monitoring, Logging, IAM, Cloud Functions |

> [!tip] Lire le tableau par lignes
> Les trois fournisseurs offrent **la même chose sous des noms différents**. Il suffit d'associer : réseau privé = **VNet / VPC / VPC** ; pare-feu = **NSG / Security Groups / Firewall** ; montée en charge = **Scale Sets / Auto Scaling Groups / Instance Groups** ; disque = **disque managé / EBS / Persistent Disk**.

### OpenStack

*Page 19*

> [!definition] OpenStack
> Plateforme **open source** pour **créer et gérer des clouds privés ou publics**. Elle fournit des services **IaaS** : on construit son propre cloud, comme AWS ou Azure, mais **sur sa propre infrastructure**.

| Composant | Rôle | Équivalent AWS (complément) |
|---|---|---|
| **Nova** | gestion des **VM** | EC2 |
| **Cinder** | stockage en **bloc** | EBS |
| **Swift** | stockage **objet** | S3 |
| **Neutron** | gestion des **réseaux** | VPC |
| **Horizon** | **interface web** d'administration | la console AWS |

> [!warning] Cinder ou Swift ?
> **Cinder** fournit des **disques** que l'on attache à une VM (bloc). **Swift** stocke des **fichiers entiers** accessibles par HTTP (objet). C'est la confusion la plus fréquente.

*Dans le PDF, cette partie contient les diapositives « 2/5 » à « 4/5 » : les pages 1/5 et 5/5 n'y sont pas.*

## 5. Les technologies habilitantes

*Pages 21 à 23*

Le cours en cite quatre : **virtualisation**, **services web**, **SDN** (*Software Defined Networking*) et les **nouvelles technologies** adaptées aux infrastructures cloud. Seules les deux premières sont développées dans le PDF.

### La virtualisation

Elle consiste à **diviser des ressources physiques en ressources virtuelles** :

| Physique | Virtuel |
|---|---|
| un **serveur** | des **machines virtuelles** |
| un **lien** | des **liens virtuels** |
| un **centre de données** | des **centres de données virtuels** (VDC) |

La figure de la page 22 montre deux VDC (VDC1 et VDC2) sur le même centre physique : chaque **VM** est associée à un **serveur** réel, et chaque **switch virtuel** à un **switch physique**. Outils : **Xen, KVM** (hyperviseurs, chapitre 1) ; **OpenStack, CloudStack** (plateformes de gestion).

> [!definition] SDN (complément, hors diapositives)
> Réseau **défini par logiciel** : les décisions de routage sont prises par un **contrôleur logiciel central**, et les équipements se contentent de transmettre. On reconfigure le réseau par programme, sans intervenir sur chaque switch.

### Les services web

> [!definition] Service web
> Service **offert par une machine à une machine** à travers un réseau IP. Il utilise les technologies du Web (surtout **HTTP**) et des formats lus par les machines : **XML** ou **JSON**.

```mermaid
sequenceDiagram
  participant C as Client
  participant S as Serveur (/service/weather, interface REST)
  C->>S: requête JSON : city = Paris, units = C
  S-->>C: réponse JSON : low = 16, high = 23
```

- **Mashup** : une application offerte à l'utilisateur final est une **compilation de plusieurs services web** (par exemple une carte, la météo et un paiement).
- Chaque fournisseur de cloud expose ses services sous forme d'**API** (*Application Programming Interfaces*). Comme elles sont propriétaires, on retrouve le ***vendor lock-in*** du chapitre 3.

## 6. Les défis

*Page 25*

| Au niveau du **service / application** | Au niveau de l'**infrastructure** |
|---|---|
| approvisionnement dynamique des ressources | **allocation dynamique** des ressources, à la demande |
| gestion de la performance | **mesures et surveillance** |
| sécurité | garantie de performance et de **disponibilité** |
| | **détection et gestion des pannes** |
| | **minimiser les coûts** (énergie) |
| | sécurité des données et **confidentialité** |

La colonne de gauche concerne le **fournisseur de service**, celle de droite le **fournisseur de cloud** *(complément, d'après les trois acteurs du chapitre 3)*. Le cours conclut que ces défis sont autant d'**opportunités de recherche**.

## À retenir

> [!abstract] Résumé
> - **Sécurité** : confidentialité, intégrité, disponibilité, et **souveraineté**. Réfléchir (risques, loi, exigences, politique) avant d'agir (organisation, humain, technique).
> - **Responsabilité partagée** : le fournisseur protège les datacenters, le client ses clés et ses accès.
> - **IAM** = utilisateurs, rôles, permissions, clés ; **RBAC** = droits par rôle ; **SAML** permet le **SSO**.
> - **Isolation** des locataires par VPC et sous-réseaux ; **réplication géo-redondante** pour la reprise.
> - **DevOps** = Dev + Ops ; **CI** teste et intègre, **CD** livre et déploie ; boucle infinie.
> - **IaaS** : Azure VM, EC2, Compute Engine. **PaaS** : Beanstalk, App Engine, App Service, Heroku. **SaaS** : Gmail, Office 365, Salesforce, Dropbox, Zoom.
> - **OpenStack** : **Nova** (VM), **Cinder** (bloc), **Swift** (objet), **Neutron** (réseau), **Horizon** (interface web).
> - **Technologies** : virtualisation, services web (HTTP + XML/JSON, API, *mashup*), SDN.

## Questions de révision

1. Citer deux problèmes de confidentialité propres au cloud et un problème juridique.
2. Quelles sont les quatre étapes de la réflexion avant de mettre en place des mesures de sécurité ? À quoi sert la politique de sécurité ?
3. Dans le modèle de responsabilité partagée, qui protège les clés d'accès d'une instance EC2 ?
4. Que gère l'IAM ? Que veut dire RBAC ?
5. Quelle relation y a-t-il entre SAML et SSO ?
6. Comment empêcher un client d'un cloud public de voir les données d'un autre ?
7. Définir DevOps. Quelle est la différence entre CI et CD selon le cours ?
8. Citer les huit étapes de la boucle DevOps.
9. Donner l'équivalent chez AWS et GCP des *VM Scale Sets* d'Azure.
10. Associer Nova, Cinder, Swift, Neutron et Horizon à leur rôle.
11. OpenStack est-il un cloud public ?
12. Qu'est-ce qu'un service web ? Un *mashup* ?

> [!question]- Réponses
> 1. Accès par du personnel externe, authentification par Internet, matériel qui n'appartient pas à l'entreprise. Juridique : de quel pays dépendent les données.
> 2. Analyse des risques, contraintes légales, exigences de sécurité, formalisation de la politique. Elle sert au **dialogue** avec les prestataires, puis à l'**audit**.
> 3. Le **client**. Le fournisseur protège les datacenters.
> 4. Les utilisateurs, rôles, permissions et clés d'accès. RBAC : contrôle d'accès **basé sur les rôles**.
> 5. SAML transfère l'identité entre applications, ce qui **permet** le SSO, la connexion unique.
> 6. Par l'**isolation multi-locataires**, logique et réseau : VPC, sous-réseaux virtuels.
> 7. Approche qui unifie Dev et Ops. **CI** : code testé et intégré à chaque modification. **CD** : mises à jour déployées automatiquement en production.
> 8. plan, code, build, test, release, deploy, operate, monitor.
> 9. AWS : **Auto Scaling Groups**. GCP : **Instance Groups** avec autoscaling.
> 10. Nova : VM. Cinder : stockage bloc. Swift : stockage objet. Neutron : réseaux. Horizon : interface web.
> 11. Non, c'est un **logiciel** open source qui sert à construire un cloud, **privé ou public**.
> 12. Un service offert par une machine à une machine (HTTP, XML ou JSON). Un *mashup* est une application qui compile plusieurs services web.
