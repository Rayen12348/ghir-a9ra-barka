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

## Plan du cours

1. **Chapitre I — Sockets** : introduction aux sockets, sockets en mode connecté (TCP), en mode paquet (UDP), API Java `java.net`
2. **Chapitre II — Architectures client/serveur** : problèmes d'intégration d'applications, fondements du client/serveur, RMI, API Java JNDI
3. **Chapitre III — Intergiciels orientés objets (CORBA)** : introduction aux intergiciels, architecture CORBA, composants et services, langage IDL et projection en Java
4. **Chapitre IV — Intergiciels orientés messages** : intergiciels orientés messages, API Java JMS, création et échange de messages, fiabilité

Chaque séance a son support (PDF) dans **Cours** et sa fiche détaillée dans **Résumés** : séance 1 (introduction), séances 2 à 4 (chapitre I), séances 5 et 7 (chapitre II) et séances 8 à 10 (chapitre III). Le support de la séance 6 (début de RMI, diapositives 24 à 36) n'a pas été reçu. Le code des diapositives a été compilé : les erreurs trouvées (séances 7 et 10) sont signalées dans les fiches. Pour tout revoir vite : [[Fiche simple - DAR, tout le cours]].

## Travaux pratiques

| TP | Sujet | Correction |
|---|---|---|
| TP 1 — Sockets TCP | première connexion client/serveur, puis x × 5 avec `read()` / `write()` | [[Correction TP 1 - Sockets TCP]] |
| TP 2 — Chaînes et objets | calculatrice : texte (`PrintWriter`, `BufferedReader`) puis objet sérialisé | [[Correction TP 2 - Sockets TCP, chaînes et objets]] |
| TP 3 — Serveur multithread | numéroter les clients, calculatrice multithread (énoncé non transmis) | [[Correction TP 3 - Serveur multithread]] |
| TP 4 — Sockets UDP | bonjour, majuscules, « Quelle heure est-il ? » | [[Correction TP 4 - Sockets UDP]] |
| TP 5 — Java RMI | service calculatrice, service banque | [[Correction TP 5 - Java RMI]] |
| TP 6 — CORBA | service banque avec IDL, `idlj`, POA, JNDI et `tnameserv` | [[Correction TP 6 - CORBA]] |

Les énoncés (PDF) sont dans **TP**, les corrections dans **Corrections**. Chaque correction commence par **comment travailler le TP** (PC du labo ou votre PC), puis donne le code, les consoles et les erreurs, tous vérifiés avec le JDK 8.

## Préparer l'examen (QCM)

L'examen est un **QCM**. Commencer par [[Comment réviser DAR pour le QCM]], puis :

| QCM | Questions |
|---|---|
| [[QCM - Chapitre 1 - Sockets]] | 42 |
| [[QCM - Chapitre 2 - Client-serveur et RMI]] | 42 |
| [[QCM - Chapitre 3 - CORBA]] | 58 |
| [[QCM - TP 1 à TP 6]] | 42 |
| [[Examen blanc QCM]] | 30, en 30 minutes |

Chaque question a sa réponse expliquée, à ouvrir après avoir répondu.

Même UE que Développement Mobile.
