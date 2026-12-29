---
icone: SEC
couleur: red
prof: Ben Hassine Ines
description: "Notions de base (services X.800, attaques, mécanismes, risque) puis cryptographie : chiffrements classiques, chiffrement symétrique et modes, DES, 3DES et AES."
ordre: 4
---
**Sécurité informatique** · code `573103532` · Semestre 5 · ISIMa

| UE | Coef | Crédits | Régime | Cours | TD | TP | Total |
|---|---|---|---|---|---|---|---|
| Machine Learning et sécurité (`573103530`) | 1 | 2 | Mixte | 21 h | — | 10,5 h | 31,5 h |

Pour commencer : [[Vidéo - Sécurité informatique, tout le cours expliqué]] (19 min).

## Le guide complet

[[Sécurité informatique - Guide complet.pdf]] (54 pages) reprend tout le cours en mots simples, avec des croquis, des calculs refaits pas à pas et des astuces pour retenir : chapitre 1 (p. 5), cryptographie classique (p. 10), chiffrement symétrique et modes (p. 13), DES, 3DES et AES (p. 17), RSA, signature et certificats (p. 20). Puis une méthode pour chaque type de question (p. 27), **l'examen 2025-2026** (p. 30, correction p. 32), trois QCM de 20 questions (p. 35, corrigés p. 38), trois examens blancs (p. 41, corrigés p. 47) et une synthèse à relire la veille (p. 53).

L'**examen blanc 3** (p. 45, corrigé p. 51) a la même forme que l'examen 2025-2026 ; rien ne garantit qu'elle sera reprise cette année. Les examens blancs sont des sujets d'entraînement, et les corrections sont les nôtres, pas des corrigés officiels. Le support sur le chiffrement asymétrique n'a pas été reçu : cette partie du guide s'appuie sur le TD 4 et sur l'examen. Les TP ne sont pas dans le guide.

## Plan du cours

1. **Chapitre I — Notions de base de la sécurité informatique** : pourquoi la sécurité, prévention, détection et réaction, intrus, menace, vulnérabilité et attaque, les cinq services de X.800, attaques passives et actives, mécanismes, sécurité dans les couches, modèle de sécurité réseau, gestion du risque, politique de sécurité, exemples d'attaques (rançongiciels, phishing, DDoS, fuite de données)
2. **Chapitre II — Cryptographie** (annoncé : systèmes symétriques et asymétriques, fonction de hachage, signature numérique)
   - **partie 1 — Chiffrements classiques** : crypto-système, cryptanalyse, substitution simple, César, analyse de fréquences, carré de Polybe, Vigenère
   - **partie 2 — Chiffrement symétrique et modes** : clé secrète, chiffrement par flux et par blocs, modes ECB et CBC
   - **partie 3 — DES, 3DES et AES** : réseau de Feistel, sous-clés, fonction f et S-boxes, faiblesses de DES, 2DES et la rencontre au milieu, 3DES, AES
   - pas encore distribués : le chiffrement asymétrique, le hachage et la signature numérique

Chaque support (PDF) est dans **Cours**, avec sa fiche détaillée dans **Résumés**. Les exemples des diapositives y ont été recalculés en Python (César, substitution, analyse de fréquences, Polybe, Vigenère, modes ECB et CBC, un DES complet comparé au vrai DES).

## Les TD, l'examen et leurs corrections

| Sujet | Correction |
|---|---|
| [[TD 1 - Introduction à la sécurité informatique.pdf]] | [[Correction - TD 1 - Introduction à la sécurité informatique.pdf]] |
| [[QCM avancé - Attaques et malwares.pdf]] | [[Correction - QCM avancé - Attaques et malwares.pdf]] |
| [[TD 2 - Cryptographie classique et symétrique.pdf]] | [[Correction - TD 2 - Cryptographie classique et symétrique.pdf]] |
| [[TD 4 - Cryptographie asymétrique, signatures et certificats.pdf]] | [[Correction - TD 4 - Cryptographie asymétrique, signatures et certificats.pdf]] |
| [[Examen Sécurité informatique - 2025-2026.pdf]] | [[Correction - Examen Sécurité informatique - 2025-2026.pdf]] |

Ces corrections sont rédigées d'après le cours : ce ne sont pas des corrigés officiels. Pour le TD 1, il existe aussi le [[Corrigé TD 1 - Introduction à la sécurité informatique.pdf|corrigé distribué]] et sa fiche : [[Résumé - TD 1 - Introduction à la sécurité informatique]].

Le TD 4 et une partie de l'examen portent sur le chiffrement asymétrique, les signatures et les certificats, dont le support n'est pas encore distribué : leurs corrections expliquent donc les notions utiles. Le TD 3 n'est pas sur le site.

Même UE que Machine Learning.
