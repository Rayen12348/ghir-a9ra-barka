---
icone: DAR
couleur: blue
prof: Dr. Leïla Bayoudhi
description: Développement d'Applications Réparties — sockets, architectures client/serveur (RMI, JNDI), CORBA et intergiciels orientés messages (JMS).
ordre: 1
---
**Développement d'Applications Réparties (DAR)** · code `573103522` · Semestre 5 · LCS3 GLSI

| UE | Coef | Crédits | Régime | Cours | TD | TP | Total |
|---|---|---|---|---|---|---|---|
| Développement d'applications (`573103520`) | 1,5 | 3 | Mixte | 21 h | — | 21 h | 42 h |

Pour commencer : [[Vidéo - Applications réparties, tout le cours expliqué]] (2 h 11, en cinq parties).

## Plan du cours

1. **Chapitre I — Sockets** : introduction aux sockets, sockets en mode connecté (TCP), en mode paquet (UDP), API Java `java.net`
2. **Chapitre II — Architectures client/serveur** : problèmes d'intégration d'applications, fondements du client/serveur, RMI, API Java JNDI
3. **Chapitre III — Intergiciels orientés objets (CORBA)** : introduction aux intergiciels, architecture CORBA, composants et services, langage IDL et projection en Java
4. **Chapitre IV — Intergiciels orientés messages** : intergiciels orientés messages, API Java JMS, création et échange de messages, fiabilité

Chaque séance a son support (PDF) dans **Cours** et sa fiche détaillée dans **Résumés** : séance 1 (introduction), séances 2 à 4 (chapitre I), séances 5 et 7 (chapitre II) et séances 8 à 10 (chapitre III). Le support de la séance 6 (début de RMI, diapositives 24 à 36) n'a pas été reçu. Le code des diapositives a été compilé : les erreurs trouvées (séances 7 et 10) sont signalées dans les fiches. L'API JNDI a son propre support : [[Support JNDI - Service de nommage et d'annuaire.pdf]]. Pour tout revoir vite : [[Fiche simple - DAR, tout le cours]].

## Le guide complet de révision

[[DAR - Guide complet de révision.pdf]] (90 pages) reprend tout le cours en mots simples, avec des croquis et du code testé. On y trouve aussi :

- **l'examen du 10 janvier 2025**, avec une correction (p. 45) ;
- **quatre sujets d'entraînement** du même type, corrigés (p. 52) ;
- quatre QCM de 30 questions, corrigés (p. 78) ;
- un chapitre sur **JMS** (p. 39), écrit d'après la documentation de Java, car ce support n'a pas été reçu.

Les corrections sont proposées d'après le cours : ce ne sont pas des corrigés officiels.

## Préparer l'examen (QCM)

Un **QCM** est annoncé cette année, mais l'examen de janvier 2025 était **entièrement écrit** : code à compléter, schéma et questions de cours. Mieux vaut préparer les deux, avec le guide ci-dessus pour l'écrit. Pour le QCM, commencer par [[Comment réviser DAR pour le QCM]], puis :

| QCM | Questions |
|---|---|
| [[QCM - Chapitre 1 - Sockets]] | 42 |
| [[QCM - Chapitre 2 - Client-serveur et RMI]] | 42 |
| [[QCM - Chapitre 3 - CORBA]] | 58 |
| [[QCM - TP 1 à TP 6]] | 42 |
| [[Examen blanc QCM]] | 30, en 30 minutes |

Chaque question a sa réponse expliquée, à ouvrir après avoir répondu.

Même UE que Développement Mobile.
