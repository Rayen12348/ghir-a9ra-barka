---
date: 2026-12-19
ordre: 1
tags: [machine-learning, examen, arbre-de-decision, gini, bagging, random-forest]
---
# Examen — Chapitre 4 : arbres de décision et forêts aléatoires

Cours : [[Chapitre 4 - Arbres de décision, ensemble learning et forêts aléatoires.pdf]] · résumé : [[Résumé - Chapitre 4 - Arbres de décision et forêts aléatoires]] · suite : [[Examen - Descripteurs d'images - HOG et LBP]]

> [!info] Les conditions
> **Durée : 1 h 30.** Calculatrice autorisée, documents interdits. Faire l'examen **sans ouvrir les réponses**, puis se corriger.
> - Partie A, QCM : 18 questions × 0,5 = **9 points**. Une seule bonne réponse.
> - Partie B, exercices : **11 points** (5 + 2 + 2 + 2).
>
> Tous les calculs des corrigés ont été vérifiés avec Python.

## Partie A : QCM (9 points)

**1.** Dans un arbre de classification, une **feuille** :
- a) effectue un test sur une variable
- b) renvoie une classe (et les fréquences des classes donnent des probabilités)
- c) contient toujours une seule observation
- d) définit le seuil de la racine

> [!question]- Réponse
> **b.** Les tests sont faits par la racine et les nœuds internes. Une feuille peut contenir beaucoup d'observations.

**2.** La **profondeur** d'un arbre est :
- a) le nombre de feuilles
- b) le nombre de nœuds internes
- c) le nombre d'arêtes du chemin le plus long entre la racine et une feuille
- d) le nombre de variables utilisées

> [!question]- Réponse
> **c.** Diapositive 4. `max_depth` limite exactement cette longueur.

**3.** L'algorithme CART construit l'arbre :
- a) en testant tous les arbres possibles et en gardant le meilleur
- b) de façon gloutonne : la meilleure séparation au nœud courant, sans retour en arrière
- c) des feuilles vers la racine
- d) en tirant les séparations au hasard

> [!question]- Réponse
> **b.** Partitionnement récursif glouton. Le meilleur choix local ne garantit pas l'arbre globalement optimal.

**4.** Un nœud contient **0 réussite et 8 échecs**. Ce nœud est :
- a) impur, car il n'y a aucune réussite
- b) pur : Gini = 0 et entropie = 0
- c) maximalement impur : Gini = 0,5
- d) impossible à évaluer

> [!question]- Réponse
> **b.** Pureté = absence de mélange (diapositive 12), pas « beaucoup de réussites ».

**5.** Pour deux classes, la valeur **maximale** de l'indice de Gini est :
- a) 1
- b) 0,5
- c) 0,25
- d) 2

> [!question]- Réponse
> **b.** Atteinte à 50 / 50 : $1 - 0{,}5^2 - 0{,}5^2 = 0{,}5$. L'entropie, elle, vaut 1 au maximum.

**6.** Le **gain d'information** est calculé à partir :
- a) de l'indice de Gini
- b) de l'entropie
- c) de l'erreur quadratique
- d) de l'accuracy

> [!question]- Réponse
> **b.** Diapositive 11 : gain basé sur l'entropie, `criterion="entropy"` dans scikit-learn.

**7.** Pour comparer deux séparations, on calcule l'impureté des enfants :
- a) en prenant le plus petit des deux
- b) en faisant leur moyenne simple
- c) en faisant leur moyenne pondérée par la taille de chaque enfant
- d) en les additionnant

> [!question]- Réponse
> **c.** Gain = impureté du parent − $\left(\frac{n_1}{n} I_1 + \frac{n_2}{n} I_2\right)$.

**8.** Un arbre obtient **100 %** sur l'entraînement et **72 %** en test. Quelle modification va dans le bon sens ?
- a) augmenter `max_depth`
- b) augmenter `max_leaf_nodes`
- c) augmenter `min_samples_leaf`
- d) diminuer `min_samples_split` à 2

> [!question]- Réponse
> **c.** C'est du sur-apprentissage : il faut simplifier l'arbre. a, b et d le rendent plus complexe.

**9.** Avec deux variables numériques, les frontières de décision d'un arbre sont formées de :
- a) droites obliques
- b) cercles
- c) segments parallèles aux axes (des rectangles)
- d) courbes lisses

> [!question]- Réponse
> **c.** Chaque test porte sur une seule variable ($x_j \leq t$). Diapositive 23.

**10.** Avant d'entraîner un arbre de décision, il faut :
- a) toujours standardiser les variables
- b) rien de tel : un arbre n'a pas besoin de standardisation
- c) standardiser seulement avec le critère Gini
- d) transformer toutes les variables en catégories

> [!question]- Réponse
> **b.** Un seuil $x_j \leq t$ ne dépend pas de l'échelle. C'est une différence avec le k-NN et le SVM.

**11.** Le **bagging** consiste à :
- a) entraîner des modèles l'un après l'autre, chacun corrigeant les erreurs du précédent
- b) entraîner des modèles indépendants sur des échantillons bootstrap puis voter ou moyenner
- c) entraîner un méta-modèle sur les prédictions de modèles différents
- d) entraîner un seul arbre très profond

> [!question]- Réponse
> **b.** a = boosting, c = stacking.

**12.** AdaBoost et XGBoost sont des méthodes de :
- a) bagging
- b) boosting
- c) stacking
- d) réduction de dimension

> [!question]- Réponse
> **b.** Diapositive 27.

**13.** Lequel est un échantillon **bootstrap** possible de [A, B, C, D, E] ?
- a) [A, B, C] uniquement
- b) [A, B, B, D, E]
- c) [A, B, C, D, E, F]
- d) [E, D, C, B, A, A, A]

> [!question]- Réponse
> **b.** Même taille ($n = 5$), tirage avec remise : B se répète, C manque. a et d n'ont pas la bonne taille, c contient F.

**14.** Pour un grand jeu de données, un échantillon bootstrap contient environ :
- a) 6,32 % d'observations distinctes
- b) 36,8 % d'observations distinctes
- c) 63,2 % d'observations distinctes
- d) 100 % des observations

> [!question]- Réponse
> **c.** $1 - (1 - 1/N)^N \to 1 - e^{-1} \approx 0{,}632$. **Piège** : la diapositive 30 écrit « 6,32 % », c'est une coquille. 36,8 % est la part **OOB**.

**15.** Les observations **Out-of-Bag** d'un arbre servent à :
- a) entraîner cet arbre une seconde fois
- b) estimer l'erreur de généralisation sans jeu de validation séparé
- c) choisir `max_features`
- d) normaliser les variables

> [!question]- Réponse
> **b.** Chaque observation est prédite par les arbres qui ne l'ont pas vue.

**16.** Dans une forêt aléatoire, `max_features` est :
- a) l'importance finale de chaque variable
- b) le nombre de variables candidates tirées au hasard à chaque séparation
- c) le nombre d'arbres
- d) le nombre de variables gardées pour tout l'arbre

> [!question]- Réponse
> **b.** Le tirage est refait **à chaque nœud** (d est faux), pour décorréler les arbres.

**17.** Pour prédire une classe, `RandomForestClassifier` :
- a) fait un vote strict des arbres
- b) fait la moyenne des probabilités des arbres puis prend la classe la plus probable
- c) garde l'arbre ayant le meilleur score OOB
- d) prend la médiane des classes

> [!question]- Réponse
> **b.** Diapositive 38. Le vote et la moyenne peuvent donner des réponses différentes.

**18.** Trois arbres d'une forêt de régression prédisent 210, 225 et 215 k€. La forêt prédit :
- a) 225 k€
- b) 215 k€
- c) 216,7 k€
- d) 650 k€

> [!question]- Réponse
> **c.** $(210 + 225 + 215) / 3 = 650 / 3 \approx 216{,}7$ k€ (diapositive 39).

## Partie B : exercices (11 points)

### Exercice 1 : choisir la racine (5 points)

Une banque veut prédire si un **prêt est remboursé** (Oui / Non). Le jeu d'entraînement contient **12 clients : 8 Oui et 4 Non**. Deux questions candidates pour la racine :

| Question | Branche « oui » | Branche « non » |
|---|---|---|
| Q1 : Revenu > 2 000 DT ? | 6 Oui · 0 Non | 2 Oui · 4 Non |
| Q2 : Propriétaire ? | 4 Oui · 2 Non | 4 Oui · 2 Non |

1. Calculer l'indice de Gini du nœud parent. (1 pt)
2. Calculer le Gini de chaque enfant de Q1, leur moyenne pondérée et le gain de Q1. (1,5 pt)
3. Même travail pour Q2. Que remarquez-vous ? (1 pt)
4. Quelle question CART place-t-il à la racine ? Écrire les deux règles SI… ALORS obtenues avec un arbre de profondeur 1 et donner la probabilité de remboursement prédite dans chaque feuille. (1,5 pt)

> [!question]- Corrigé de l'exercice 1
> 1. $p(\text{Oui}) = 8/12 = 2/3$. $\text{Gini} = 1 - (2/3)^2 - (1/3)^2 = 1 - 4/9 - 1/9 = 4/9 \approx$ **0,444**.
> 2. Enfant « oui » (6/0) : pur, **Gini = 0**. Enfant « non » (2/4) : $1 - (1/3)^2 - (2/3)^2 = 4/9 \approx$ **0,444**. Moyenne pondérée : $\frac{6}{12} \times 0 + \frac{6}{12} \times 0{,}444 =$ **0,222**. Gain : $0{,}444 - 0{,}222 =$ **0,222**.
> 3. Les deux enfants (4/2) ont exactement la proportion du parent (2/3 de Oui) : Gini 0,444 chacun, moyenne 0,444, **gain = 0**. Être propriétaire n'apporte aucune information ici.
> 4. **Q1 à la racine** (gain 0,222 > 0).
>    - SI revenu > 2 000 DT ALORS **Oui** (6/6, P(Oui) = 1).
>    - SI revenu ≤ 2 000 DT ALORS **Non** (4/6, P(Oui) = 2/6 ≈ 0,33).
>
>    *Complément* : avec l'entropie, parent $H = 0{,}918$, après Q1 $0{,}459$, gain d'information **0,459** ; Q1 gagne aussi.

### Exercice 2 : bootstrap et OOB (2 points)

Un jeu contient 8 observations numérotées de 1 à 8. Le bootstrap d'un arbre tire les indices : **2, 5, 5, 1, 8, 2, 7, 5**.

1. Quelles observations sont OOB pour cet arbre ? Quelle proportion d'observations distinctes l'arbre a-t-il vue ? (1 pt)
2. Calculer $(1 - 1/8)^8$ et comparer à la proportion théorique pour un grand jeu de données. (1 pt)

> [!question]- Corrigé de l'exercice 2
> 1. Distinctes : {1, 2, 5, 7, 8}, soit $5/8 =$ **62,5 %**. OOB : **3, 4 et 6**.
> 2. $(7/8)^8 \approx$ **0,344** : probabilité qu'une observation ne soit jamais tirée ; donc $\approx 65{,}6\ \%$ attendues comme distinctes. Quand $N$ grandit, $(1 - 1/N)^N \to e^{-1} \approx 0{,}368$, soit **63,2 %** de distinctes et 36,8 % d'OOB. Notre tirage (62,5 %) est proche de ces valeurs.

### Exercice 3 : vote ou moyenne (2 points)

Une forêt de **5 arbres** classe un client. Probabilités P(Oui) données par chaque arbre : **0,60 ; 0,60 ; 0,55 ; 0,10 ; 0,05**.

1. Quelle classe donne un vote majoritaire strict ? (0,5 pt)
2. Quelle classe renvoie `RandomForestClassifier` ? Justifier par le calcul. (1 pt)
3. Expliquer en une phrase pourquoi les deux réponses diffèrent. (0,5 pt)

> [!question]- Corrigé de l'exercice 3
> 1. Votes : Oui, Oui, Oui, Non, Non → **Oui** (3 contre 2).
> 2. Moyenne : $(0{,}60 + 0{,}60 + 0{,}55 + 0{,}10 + 0{,}05) / 5 = 1{,}90 / 5 =$ **0,38** < 0,5 → **Non**.
> 3. Les trois arbres « Oui » hésitent (0,55 à 0,60) alors que les deux arbres « Non » sont très sûrs (0,90 et 0,95 pour Non) : la moyenne tient compte de la **confiance**, le vote non.

### Exercice 4 : diagnostiquer et régler (2 points)

On fait varier `max_depth` d'un arbre :

| `max_depth` | Score train | Score test |
|---|---|---|
| 2 | 78 % | 76 % |
| 6 | 92 % | 88 % |
| None (sans limite) | 100 % | 81 % |

1. Nommer la situation pour chaque ligne et choisir une profondeur. (1 pt)
2. On passe à une forêt aléatoire. Citer **deux** hyperparamètres et leur effet, et dire si augmenter `n_estimators` peut faire sur-apprendre. (1 pt)

> [!question]- Corrigé de l'exercice 4
> 1. `max_depth = 2` : **sous-apprentissage** (les deux scores sont bas, biais élevé). `None` : **sur-apprentissage** (100 % en train, grand écart avec le test, variance élevée). **6** : meilleur compromis, à choisir (idéalement sur un jeu de validation, pas sur le test).
> 2. Par exemple : `max_features` ↓ → arbres **moins corrélés** ; `min_samples_leaf` ↑ → feuilles plus grandes, moins sensibles au bruit ; `max_depth` ↓ → arbres plus simples ; `max_samples` ↓ → bootstraps plus petits. Augmenter `n_estimators` **stabilise** la moyenne, ne fait pas sur-apprendre ; seul le coût (temps, mémoire) augmente.
