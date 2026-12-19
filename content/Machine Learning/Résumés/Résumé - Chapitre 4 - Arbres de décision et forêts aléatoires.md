---
date: 2026-12-19
ordre: 4
tags: [machine-learning, resume, arbre-de-decision, gini, entropie, bagging, random-forest]
---
# Résumé — Chapitre 4 : Arbres de décision, apprentissage ensembliste et forêts aléatoires

Support : [[Chapitre 4 - Arbres de décision, ensemble learning et forêts aléatoires.pdf]] (42 diapositives) · Dr. Ing. Ones Sidhom · précédent : [[Résumé - Chapitre 3 - SVM]] · suite : [[Résumé - Descripteurs d'images - HOG et LBP]] · s'entraîner : [[Examen - Chapitre 4 - Arbres de décision et forêts aléatoires]]

Un arbre de décision pose **une suite de questions simples** (« le lien est-il suspect ? ») et range chaque exemple dans une feuille. C'est lisible, mais un arbre seul est **instable**. La forêt aléatoire en entraîne des centaines, chacun un peu différent, et fait **voter** le groupe.

```mermaid
flowchart LR
    A["Un arbre<br/>(règles SI… ALORS)"] -->|"instable,<br/>sur-apprend"| B["Ensemble learning<br/>(combiner des modèles)"]
    B --> C["Bagging<br/>(bootstrap + vote)"]
    B --> D["Boosting<br/>(séquentiel)"]
    B --> E["Stacking<br/>(méta-modèle)"]
    C -->|"+ variables tirées<br/>à chaque nœud"| F["Random Forest"]
```

## 1. Qu'est-ce qu'un arbre de décision ?

*Diapositives 2 à 6*

> [!definition] Arbre de décision
> Un modèle prédictif qui apprend une série de **règles de décision** en **divisant récursivement** l'espace des caractéristiques en **régions homogènes** selon la variable cible. Il sert à la **classification** et à la **régression**.

L'exemple du cours classe un e-mail (arbre **fictif**, règles illustratives) :

```mermaid
flowchart TD
    R{"Lien suspect ?"} -->|oui| S1["SPAM"]
    R -->|non| E{"Expéditeur connu ?"}
    E -->|oui| N1["NON SPAM"]
    E -->|non| U{"Expression urgente ?"}
    U -->|non| S2["SPAM"]
    U -->|oui| N2["NON SPAM"]
```

| Élément | Rôle (diapositive 4) |
|---|---|
| **Racine** | premier nœud : contient **toutes** les observations d'apprentissage et la **première règle** de séparation |
| **Nœud interne** | effectue un **test** sur une caractéristique, par exemple $x_i < \text{seuil}$ |
| **Branche** | l'**issue** du test (oui / non, seuil, catégorie) |
| **Feuille** | retourne une **classe** (classification) ou une **valeur** (régression) |
| **Profondeur** | nombre d'**arêtes** du chemin le plus long depuis la racine |

Dans un arbre **binaire**, chaque nœud interne a **deux enfants**. Une nouvelle observation emprunte **un seul chemin** de la racine à une feuille.

> [!remarque] Deux versions du même arbre dans les diapositives
> Sur la **couverture** (diapositive 1), « Expression urgente ? » envoie **oui → SPAM** et non → NON SPAM. Sur les diapositives **3 et 5**, c'est l'inverse : **non → SPAM** (« SI lien suspect = non ET expéditeur connu = non ET expression urgente = Non, ALORS spam »). L'arbre est fictif, les deux sont « valables » ; pour l'examen, retenir la version des diapositives 3 et 5, qui est celle du texte. Ce qui compte est le mécanisme : **un chemin = une règle**.

### De l'arbre aux règles SI… ALORS

*Diapositive 5.* Chaque chemin racine → feuille est une règle **explicable** ; c'est l'un des principaux atouts des arbres.

| Parcours | Règle |
|---|---|
| 1 | SI lien suspect = oui ALORS **spam** (une seule condition) |
| 2 | SI lien suspect = non ET expéditeur connu = oui ALORS **non-spam** |
| 3 | SI lien suspect = non ET expéditeur connu = non ET expression urgente = non ALORS **spam** |

### Classification et régression

*Diapositive 6.* Même structure, sortie différente :

- **classification** : la feuille prédit une **catégorie** ; les **fréquences** des classes dans la feuille donnent aussi des **probabilités** ;
- **régression** : la feuille prédit un **nombre** ; avec une perte quadratique, c'est la **moyenne** des valeurs de la feuille. Exemple du cours (prix en k€) : Surface < 70 m² ? puis Quartier central ? → 140, 115, 260 ou 210 k€.

## 2. Comment l'arbre apprend : CART

*Diapositive 7*

**CART** (*Classification And Regression Trees*) construit l'arbre **de haut en bas** par **partitionnement récursif** :

1. **Choisir une question candidate** : pour chaque variable, essayer des séparations ($x_j \le \text{seuil}$ pour un nombre, un test adapté pour une catégorie).
2. **Évaluer sa qualité** : mesurer l'**impureté** des groupes obtenus. Une séparation est intéressante si les enfants sont, **en moyenne pondérée**, plus homogènes que le parent.
3. **Sélectionner et recommencer** : garder la meilleure séparation, puis refaire la même chose sur chaque enfant jusqu'à un **critère d'arrêt**.

> [!important] CART est glouton
> Il prend **la meilleure question au nœud courant**, sans revenir en arrière. Le meilleur choix local **ne garantit pas** l'arbre globalement optimal (diapositives 7 et 17).

## 3. Impureté : Gini, entropie, gain

*Diapositives 9 à 17*

- Un nœud est **pur** quand toutes ses observations ont **la même classe** : son impureté est **nulle**. Attention : 0 réussite / 8 échecs est **aussi** pur. Pureté = **absence de mélange**, pas « beaucoup de réussites » (diapositive 12).
- Un nœud est **mélangé** quand plusieurs classes coexistent ; la classe majoritaire reste prédictible mais **incertaine**.
- **Gini** : penser « **mélange** ». **Entropie** : penser « **doute** » (est-il facile de deviner la classe ?). Même objectif : des enfants **plus homogènes** que le parent (diapositive 15).
- **Valeur proche de 0** → nœud « propre » ; **valeur élevée** → classes très mélangées (diapositive 10).

> [!tip]- Complément, hors diapositives : les formules
> Les diapositives décrivent Gini et l'entropie sans formule. Avec $p_k$ la proportion de la classe $k$ dans le nœud :
>
> $$\text{Gini} = 1 - \sum_k p_k^2 \qquad\qquad H = -\sum_k p_k \log_2 p_k$$
>
> Gain d'une séparation en enfants $E_1, E_2$ de tailles $n_1, n_2$ ($n = n_1 + n_2$) :
>
> $$\text{Gain} = I(\text{parent}) - \left(\frac{n_1}{n} I(E_1) + \frac{n_2}{n} I(E_2)\right)$$
>
> où $I$ est le Gini ou l'entropie. Avec l'entropie, ce gain s'appelle le **gain d'information** (c'est ce que fait `criterion="entropy"` dans `DecisionTreeClassifier`, diapositive 11).

![[ml-ch4-gini-entropie.png]]

*Complément : les trois nœuds de la diapositive 12 placés sur les courbes (calculés avec Python).*

| Nœud (diapositives 12 à 14) | Gini | Entropie | Lecture |
|---|---|---|---|
| 8 réussites · 0 échec | 0 | 0 | pur : aucune hésitation |
| 6 · 2 | 0,375 | 0,811 | la majorité appartient à une classe |
| 4 · 4 | **0,5** (max à 2 classes) | **1** (max) | deux classes également représentées |

### Le calcul de la diapositive 17, pas à pas

Jeu de **10 e-mails** (diapositive 8) : 6 spam, 4 non-spam.

| Groupe | Spam | Non-spam | Total |
|---|---|---|---|
| Lien suspect = oui | 4 | 0 | 4 |
| Lien suspect = non | 2 | 4 | 6 |
| **Total** | 6 | 4 | 10 |

1. **Parent** : $p(\text{spam}) = 0{,}6$, donc $\text{Gini} = 1 - 0{,}6^2 - 0{,}4^2 = 1 - 0{,}36 - 0{,}16 = 0{,}48$.
2. **Enfant « oui »** (4/0) : pur, Gini $= 0$.
3. **Enfant « non »** (2/4) : $1 - (2/6)^2 - (4/6)^2 = 1 - 0{,}111 - 0{,}444 = 0{,}4444$.
4. **Moyenne pondérée** : $\frac{4}{10} \times 0 + \frac{6}{10} \times 0{,}4444 = 0{,}2667$.
5. **Gain** : $0{,}48 - 0{,}2667 = 0{,}2133$.

Pour « Expéditeur inconnu ? », les deux enfants sont 3/2 et 3/2 : chacun a le Gini du parent ($0{,}48$), donc le **gain est nul**.

| Test | Répartition | Gini après | Gain |
|---|---|---|---|
| Lien suspect ? | 4/0 et 2/4 | 0,2667 | **0,2133** |
| Expéditeur inconnu ? | 3/2 et 3/2 | 0,4800 | 0,0000 |

→ L'arbre met **« lien suspect ? » à la racine**, car $0{,}2133 > 0$.

> [!exemple] La diapositive 16 (12 étudiants, 6 R / 6 E) en entropie
> Parent : $H = 1$ (6/6). **Question A** « Révise régulièrement ? » donne 5R·1E et 1R·5E : chaque enfant vaut $H(5/6) = 0{,}650$, gain $= 1 - 0{,}650 = 0{,}350$. **Question B** « Prend le bus ? » donne 3R·3E et 3R·3E : $H = 1$ partout, **gain nul**. L'arbre préfère A. *(Valeurs numériques : complément, la diapositive ne les donne pas.)*

## 4. Hyperparamètres d'un arbre et sur-apprentissage

*Diapositives 18 à 22*

Un arbre **entièrement développé** finit par isoler chaque exemple : il suit le **bruit** et les exceptions du jeu d'entraînement. On le **contraint** :

| Hyperparamètre | Ce qu'il fixe | L'augmenter… |
|---|---|---|
| `max_depth` | nombre maximal de niveaux (longueur max racine → feuille) | arbre plus complexe, **risque d'overfitting** |
| `min_samples_split` | nb minimal d'échantillons pour **diviser** un nœud | arbre plus simple (régularise) |
| `min_samples_leaf` | nb minimal d'échantillons **dans chaque feuille** | feuilles plus grandes, moins sensible au bruit |
| `max_leaf_nodes` | nombre total maximal de feuilles | arbre plus complexe |
| `criterion` | mesure de qualité des séparations (`"gini"`, `"entropy"`) | — |

On arrête aussi de diviser quand une feuille est **pure** ou quand **aucune séparation n'améliore** le critère.

| Aspect (diapositive 22) | Valeurs faibles de `min_samples_*` | Modérées | Trop élevées |
|---|---|---|---|
| Complexité | très élevée (beaucoup de feuilles) | équilibrée | faible |
| Biais | faible | modéré | **élevé** |
| Variance | **élevée** (sensible au bruit) | modérée | faible |
| Risque | **sur-apprentissage** | bon compromis | **sous-apprentissage** |

> [!important] Règle à retenir
> Des **contraintes plus fortes** (petit `max_depth`, grands `min_samples_split` / `min_samples_leaf`) **simplifient** l'arbre : c'est une **régularisation**. Mais `max_depth` et `max_leaf_nodes` vont dans l'autre sens : quand **ils augmentent**, la complexité et le risque d'overfitting **augmentent**.

### Frontières de décision

*Diapositive 23.* Avec deux variables numériques, les tests $x_1 \le t$ ou $x_2 \le t$ donnent des frontières **parallèles aux axes** : chaque **rectangle** est une feuille. Une frontière irrégulière (en diagonale, courbe) demande **beaucoup** de tests, donc plus de variance et moins de lisibilité.

![[ml-ch4-profondeur.png]]

*Complément, hors diapositives : le même jeu (deux « lunes » bruitées, 240 points d'entraînement, 160 de test) avec trois profondeurs. `max_depth = 1` coupe une seule fois (79 % en test), `max_depth = 4` suit la forme (83 %), l'arbre sans limite atteint 100 % sur l'entraînement mais retombe à 79 % en test : il a appris le bruit.*

## 5. Forces et limites d'un arbre seul

*Diapositive 24*

| Atouts | Limites |
|---|---|
| règles **interprétables** | **instabilité** : un petit changement des données peut donner un arbre très différent |
| prédiction **rapide** | un arbre profond **sur-apprend** |
| relations **non linéaires** et **interactions** entre variables | partitions **parallèles aux axes** |
| **pas besoin de standardiser** les variables | probabilités parfois mal **calibrées**, généralisation limitée **hors de la plage observée** |

C'est la transition vers les ensembles : garder la flexibilité des arbres **en réduisant leur instabilité**.

## 6. Apprentissage ensembliste (Ensemble Learning)

*Diapositives 25 à 27*

> [!definition] Ensemble Learning
> Entraîner **plusieurs prédicteurs** (les « apprenants de base »), puis **combiner** leurs sorties pour une décision souvent **plus robuste** qu'un modèle seul.
> - **Classification** : **vote** ou combinaison des **probabilités**.
> - **Régression** : **moyenne** (éventuellement pondérée) des prédictions.

Exemple de la diapositive 26 : trois arbres disent Spam, Non-spam, Spam → **vote 2/3 → SPAM**. En régression, 120, 135 et 150 k€ → $(120 + 135 + 150) / 3 = $ **135 k€**.

| Méthode | Comment les modèles sont entraînés | Combinaison | Effet visé | Exemple |
|---|---|---|---|---|
| **Bagging** (*Bootstrap Aggregating*) | **indépendamment, en parallèle**, chacun sur un échantillon **tiré avec remise** | vote ou moyenne | **réduire la variance**, stabiliser | **Random Forest** |
| **Boosting** | **séquentiellement** : chaque modèle **corrige les erreurs** des précédents | somme pondérée | modèle de plus en plus performant | **AdaBoost**, **XGBoost** |
| **Stacking** (*Stacked Generalization*) | modèles **éventuellement de types différents** | un **méta-modèle** apprend à combiner leurs prédictions | précision globale | SVM + Random Forest + k-NN |

```mermaid
flowchart LR
    subgraph Bagging
        D1["Données"] --> B1["Bootstrap 1"] --> M1["Modèle 1"]
        D1 --> B2["Bootstrap 2"] --> M2["Modèle 2"]
        D1 --> B3["Bootstrap 3"] --> M3["Modèle 3"]
        M1 & M2 & M3 --> V["Vote / moyenne"]
    end
    subgraph Boosting
        S1["Modèle 1"] -->|"erreurs"| S2["Modèle 2"] -->|"erreurs"| S3["Modèle 3"] --> W["Somme pondérée"]
    end
```

## 7. Bootstrap et Out-of-Bag

*Diapositives 28 à 32*

> [!definition] Bootstrap
> À partir d'un jeu de $n$ observations, tirer **$n$ indices** indépendamment et uniformément, **avec remise** : des exemples se **répètent**, d'autres **manquent**. Ce n'est **pas** un découpage sans remise. Exemple ($n = 5$) : [A, B, C, D, E] → [A, B, **B**, D, E] : B apparaît deux fois, **C est absent**.

Chaque arbre voit un jeu un peu différent, donc apprend des règles un peu différentes : c'est la **diversité**.

### Le calcul des 63,2 %

Pour une observation donnée, sur un jeu de taille $N$ :

$$P(\text{non choisie à un tirage}) = 1 - \frac{1}{N} \qquad P(\text{jamais choisie en } N \text{ tirages}) = \left(1 - \frac{1}{N}\right)^N \xrightarrow[N \to \infty]{} e^{-1} \approx 0{,}368$$

Donc une observation est tirée **au moins une fois** avec probabilité $1 - 0{,}368 = $ **0,632, soit 63,2 %**.

> [!remarque] Erreur de frappe sur la diapositive 30
> La diapositive écrit « 1 − 0,368 = 0,632 = **6,32 %** ». C'est **63,2 %** (0,632 × 100). La diapositive 31 donne d'ailleurs la bonne valeur, 63,2 %.

![[ml-ch4-bootstrap.png]]

*Complément : la limite est atteinte très vite. Pour $N = 10$, $(0{,}9)^{10} = 0{,}349$ ; pour $N = 1000$, $0{,}368$. Une simulation de 200 bootstraps de taille 1000 donne en moyenne 63,3 % d'observations distinctes.*

### Out-of-Bag (OOB)

Les ≈ **36,8 %** d'observations qu'un arbre **n'a pas vues** sont ses données **OOB** : on les lui fait prédire, comme un jeu de validation **gratuit**.

- **Évaluation automatique** : pas besoin d'un jeu de validation séparé.
- **Économie de données** : les mêmes observations servent à entraîner (les autres arbres) et à évaluer.
- **Estimation de la généralisation** sur des données non vues.

> [!exemple] Exemple de la diapositive 32 ($n = 10$)
> Observations 1 à 10 ; bootstrap tiré : 1, 2, 2, 4, 5, 5, 6, 6, 8, 8. Jamais tirées : **3, 7, 9, 10** → ce sont les OOB de cet arbre. On les prédit **avec les arbres où elles sont OOB**.

## 8. Random Forest

*Diapositives 33 à 40*

> [!definition] Forêt aléatoire (Random Forest)
> Méthode **supervisée d'ensemble** qui construit **de nombreux arbres de décision** en diversifiant **les échantillons** (bootstrap) **et les variables candidates**, puis **combine** leurs prédictions. Intuition : des arbres qui apprennent des règles différentes ont des erreurs qui **se compensent** en partie.

**Deux sources de diversité** (diapositive 35) : les **lignes** (bootstrap) et les **variables** (sous-ensemble tiré à chaque nœud).

```mermaid
flowchart LR
    D["Dataset<br/>N observations, p variables"] --> B1["Bootstrap 1"] --> A1["Arbre 1<br/>variables tirées à chaque nœud"]
    D --> B2["Bootstrap 2"] --> A2["Arbre 2"]
    D --> B3["Bootstrap B"] --> A3["Arbre B"]
    A1 & A2 & A3 --> G["Agrégation<br/>probabilités ou moyenne"] --> R["Classe ou valeur"]
```

### Random Feature Selection

*Diapositive 37*

- À **chaque séparation**, l'arbre ne teste qu'un **sous-ensemble aléatoire** de `max_features` variables (ex. nœud 1 : Âge, Dette, Épargne ; nœud 2 : Revenu, Ancienneté, Historique).
- Le tirage est **refait à chaque nœud** : ce n'est pas un sous-ensemble fixé pour tout l'arbre.
- Cela force des arbres **différents** et **réduit leur corrélation** ; le bootstrap seul ne le garantit pas (si une variable est très forte, tous les arbres la mettraient à la racine).
- `max_features` règle le **nombre de variables candidates par séparation**, **pas** leur importance finale.

> [!tip]- Complément : valeurs par défaut dans scikit-learn
> `RandomForestClassifier` : `max_features="sqrt"` (racine carrée du nombre de variables), `n_estimators=100`, `bootstrap=True`. `RandomForestRegressor` : `max_features=1.0` (toutes les variables : la diversité ne vient alors que du bootstrap).

### Vote majoritaire ou moyenne des probabilités

*Diapositive 38.* Le vote est une intuition utile, mais **`RandomForestClassifier` moyenne les probabilités** des arbres puis prend la classe de probabilité maximale. Les deux ne donnent **pas toujours** la même réponse :

| Arbre | P(A) | P(B) | Classe de l'arbre |
|---|---|---|---|
| 1 | 0,55 | 0,45 | A |
| 2 | 0,55 | 0,45 | A |
| 3 | 0,05 | 0,95 | B |
| **Vote strict** | | | **A** (2 voix contre 1) |
| **Moyenne** | $\frac{0{,}55 + 0{,}55 + 0{,}05}{3} = 0{,}383$ | 0,617 | **B** |

L'arbre 3 est **très sûr** de B, les deux autres hésitent : la moyenne en tient compte, le vote non.

> [!remarque] « Forêt de 5 arbres » avec 4 arbres
> La diapositive 38 s'intitule « classification par une forêt de **5** arbres » mais n'en dessine que **4** (Oui, Oui, Oui, Non → OUI). La conclusion ne change pas : 3 voix contre 1.

### Régression

*Diapositive 39.* La forêt fait la **moyenne** des valeurs : 210, 225 et 215 k€ → $650 / 3 = $ **216,7 k€**.

| Dimension (diapositive 40) | Classification | Régression |
|---|---|---|
| Cible | catégorie (Oui / Non) | quantité (prix) |
| Sortie d'un arbre | classe et probabilités | valeur numérique |
| Agrégation | **moyenne des probabilités** (scikit-learn) | **moyenne des valeurs** |
| Critères | Gini, entropie, log loss | erreur quadratique, erreur absolue |
| Évaluation | accuracy, F1, recall… | MAE, RMSE, R²… |

![[ml-ch4-arbre-vs-foret.png]]

*Complément, hors diapositives : un arbre sans limite contre une forêt de 300 arbres sur les mêmes données. La frontière de la forêt est plus régulière et le score de test passe de 79 % à 84 %.*

## 9. Hyperparamètres d'une forêt

*Diapositives 41 et 42*

**Pré-élagage** (*pre-pruning*) : les contraintes sont vérifiées **pendant** la construction de chaque arbre, sans phase de suppression après coup : `max_depth`, `min_samples_split`, `min_samples_leaf`, `max_leaf_nodes`, et **`min_impurity_decrease`** (exiger un **gain minimal** pour créer une séparation).

| Paramètre | Effet dominant | À surveiller |
|---|---|---|
| `n_estimators` ↑ | prédictions plus **stables** | temps et mémoire ↑ |
| `max_depth` ↑ | arbres plus complexes | sur-apprentissage |
| `min_samples_leaf` ↑ | feuilles plus grandes | règles moins fines |
| `max_features` ↓ | arbres **moins corrélés** | splits parfois moins bons |
| `max_samples` ↓ | bootstraps plus petits | moins d'information par arbre |
| `class_weight` | rééquilibre les classes | compromis précision / rappel |

Ce sont des **tendances** : la bonne direction se vérifie **sur la validation**.

> [!tip] Ajouter des arbres ne fait pas sur-apprendre
> Augmenter `n_estimators` stabilise la moyenne ; au-delà d'un certain nombre, le score ne bouge plus, seul le coût augmente. Ce sont la **profondeur** et la **taille des feuilles** qui règlent le sur-apprentissage.

## 10. En pratique avec scikit-learn

*Complément, hors diapositives : code exécuté avec scikit-learn 1.10, sorties réelles.*

### L'arbre des 10 e-mails

```python
# arbre_spam.py — les 10 e-mails des diapositives 8 et 17
import numpy as np
from sklearn.tree import DecisionTreeClassifier, export_text

# colonnes : lien_suspect (1 = oui), expediteur_inconnu (1 = oui)
X = np.array([[1, 1], [1, 1], [1, 0], [1, 0],     # lien suspect : 4 spam
              [0, 1], [0, 1], [0, 1],             # lien non, expéditeur inconnu
              [0, 0], [0, 0], [0, 0]])            # lien non, expéditeur connu
y = np.array([1, 1, 1, 1, 1, 0, 0, 1, 0, 0])     # 1 = spam, 0 = non-spam

arbre = DecisionTreeClassifier(criterion="gini", max_depth=1, random_state=0)
arbre.fit(X, y)
print(export_text(arbre, feature_names=["lien_suspect", "expediteur_inconnu"]))

# impureté de chaque nœud et nombre d'exemples
print("gini des noeuds :", arbre.tree_.impurity.round(4))
print("effectifs       :", arbre.tree_.n_node_samples)
```

```text
|--- lien_suspect <= 0.50
|   |--- class: 0
|--- lien_suspect >  0.50
|   |--- class: 1

gini des noeuds : [0.48   0.4444 0.    ]
effectifs       : [10  6  4]
```

scikit-learn retrouve le calcul à la main : racine 0,48, enfant « non » 0,4444, enfant « oui » 0. Les données respectent aussi la diapositive 17 (expéditeur inconnu : 3/2 et 3/2), et c'est bien **lien_suspect** qui est choisi.

### Un arbre contre une forêt, avec l'OOB

```python
# foret_oob.py — un arbre seul contre une forêt, avec l'estimation OOB
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier

X, y = load_breast_cancer(return_X_y=True)          # 569 tumeurs, 30 variables
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)

arbre = DecisionTreeClassifier(random_state=42).fit(X_tr, y_tr)
print(f"arbre seul : train {arbre.score(X_tr, y_tr):.3f}  test {arbre.score(X_te, y_te):.3f}"
      f"  profondeur {arbre.get_depth()}  feuilles {arbre.get_n_leaves()}")

foret = RandomForestClassifier(
    n_estimators=300,        # nombre d'arbres
    max_features="sqrt",     # variables candidates tirées à chaque nœud
    oob_score=True,          # évaluer chaque arbre sur ses observations hors bootstrap
    random_state=42,
    n_jobs=-1,
).fit(X_tr, y_tr)
print(f"forêt      : OOB {foret.oob_score_:.3f}  test {foret.score(X_te, y_te):.3f}")

# Les 5 variables les plus utilisées par la forêt
import numpy as np
noms = load_breast_cancer().feature_names
for i in np.argsort(foret.feature_importances_)[::-1][:5]:
    print(f"  {noms[i]:<22} {foret.feature_importances_[i]:.3f}")
```

```text
arbre seul : train 1.000  test 0.923  profondeur 7  feuilles 18
forêt      : OOB 0.962  test 0.958
  worst perimeter        0.146
  worst area             0.144
  worst concave points   0.115
  mean concave points    0.098
  worst radius           0.072
```

- L'arbre seul fait **100 % sur l'entraînement** mais 92,3 % en test : il sur-apprend.
- La forêt monte à **95,8 %** en test, et son **score OOB (96,2 %) l'avait annoncé** sans toucher au jeu de test.
- Aucune standardisation n'a été nécessaire (contrairement au k-NN et au SVM).

### Vote ou moyenne (diapositive 38)

```python
# vote_moyenne.py — diapositive 38 : vote strict et moyenne des probabilités
import numpy as np
proba = np.array([[0.55, 0.45],    # arbre 1 : P(A), P(B)
                  [0.55, 0.45],    # arbre 2
                  [0.05, 0.95]])   # arbre 3
votes = proba.argmax(axis=1)                    # classe de chaque arbre
print("votes :", ["AB"[v] for v in votes], "-> vote strict :", "AB"[np.bincount(votes).argmax()])
moy = proba.mean(axis=0)
print("moyenne :", moy.round(3), "-> classe :", "AB"[moy.argmax()])
```

```text
votes : ['A', 'A', 'B'] -> vote strict : A
moyenne : [0.383 0.617] -> classe : B
```

## Synthèse : les quatre modèles du semestre

| | k-NN | SVM | Arbre de décision | Random Forest |
|---|---|---|---|---|
| Idée | voter avec les voisins | marge maximale | questions successives | beaucoup d'arbres qui votent |
| Standardiser ? | **oui** | **oui** | non | non |
| Interprétable | moyen | faible (noyau) | **très** | faible (mais importances des variables) |
| Frontière | irrégulière | lisse (noyau) | **parallèle aux axes**, en escalier | escalier lissé |
| Hyperparamètres clés | $k$ | $C$, $\gamma$, noyau | `max_depth`, `min_samples_leaf` | `n_estimators`, `max_features`, profondeur |
| Point faible | coût de prédiction | réglage, grandes bases | **instabilité, overfitting** | coût, moins lisible |

## À retenir

- Un **arbre de décision** découpe l'espace par des **tests simples** ; chaque chemin racine → feuille est une **règle SI… ALORS**. Racine, nœud interne, branche, feuille, profondeur (nombre d'arêtes du plus long chemin).
- **CART** : partitionnement **récursif**, **glouton**, binaire ; pour chaque nœud, il choisit la séparation qui **réduit le plus l'impureté**.
- **Gini** (« mélange », max 0,5 à 2 classes) et **entropie** (« doute », max 1) valent **0 pour un nœud pur**. **Gain** = impureté du parent − moyenne **pondérée** des enfants. Exemple : lien suspect, gain **0,2133**.
- Un arbre trop profond **sur-apprend**. On le limite avec `max_depth`, `min_samples_split`, `min_samples_leaf`, `max_leaf_nodes`, `min_impurity_decrease` (**pré-élagage**).
- **Bagging** = bootstrap (tirage **avec remise**) + modèles **parallèles** + vote / moyenne → **réduit la variance**. **Boosting** = modèles **séquentiels** qui corrigent les erreurs. **Stacking** = **méta-modèle** sur des modèles différents.
- Un bootstrap contient ≈ **63,2 %** d'observations distinctes ; les **36,8 %** restantes sont **OOB** et servent de validation interne.
- **Random Forest** = bagging d'arbres **+ tirage aléatoire de `max_features` variables à chaque nœud** (arbres moins corrélés). scikit-learn **moyenne les probabilités** ; en régression, moyenne des valeurs.

## Questions de révision

1. Définir racine, nœud interne, branche, feuille et profondeur d'un arbre.
2. Traduire en règles SI… ALORS les trois chemins de l'arbre « spam » des diapositives 3 et 5.
3. Pourquoi dit-on que CART est glouton ? Quelle conséquence ?
4. Un nœud contient 0 réussite et 8 échecs. Est-il pur ? Que valent son Gini et son entropie ?
5. Refaire le calcul de la diapositive 17 : Gini du parent, des deux enfants, moyenne pondérée et gain pour « lien suspect ? ».
6. Pourquoi le gain de « expéditeur inconnu ? » est-il nul ?
7. Un arbre a 100 % sur le train et 75 % en test. Citer deux hyperparamètres à modifier et le sens de la modification.
8. Différence entre bagging, boosting et stacking (mode d'entraînement, combinaison, exemple).
9. Montrer que la probabilité qu'une observation ne soit jamais tirée tend vers 36,8 %. Quelle erreur la diapositive 30 contient-elle ?
10. Qu'est-ce que l'erreur OOB et pourquoi évite-t-elle un jeu de validation ?
11. Que fait `max_features` et pourquoi le tirage est-il refait à chaque nœud ?
12. Trois arbres donnent P(A) = 0,55 ; 0,55 ; 0,05. Quelle classe prédit le vote strict ? Et `RandomForestClassifier` ?

> [!question]- Réponses
> 1. **Racine** : premier nœud, contient toutes les observations et la première règle. **Nœud interne** : effectue un test sur une variable. **Branche** : issue d'un test (oui/non, seuil). **Feuille** : renvoie une classe ou une valeur. **Profondeur** : nombre d'arêtes du plus long chemin racine → feuille.
> 2. SI lien suspect = oui ALORS spam. SI lien suspect = non ET expéditeur connu = oui ALORS non-spam. SI lien suspect = non ET expéditeur connu = non ET expression urgente = non ALORS spam (et = oui → non-spam).
> 3. Il prend la meilleure séparation **au nœud courant** sans revenir sur ses choix. Le meilleur choix local ne garantit pas l'arbre globalement optimal.
> 4. **Oui** : une seule classe. Gini = 0 et entropie = 0. La pureté mesure l'absence de mélange, pas le nombre de réussites.
> 5. Parent : $1 - 0{,}6^2 - 0{,}4^2 = 0{,}48$. Enfant oui (4/0) : 0. Enfant non (2/4) : $1 - (1/3)^2 - (2/3)^2 = 0{,}4444$. Moyenne pondérée : $0{,}4 \times 0 + 0{,}6 \times 0{,}4444 = 0{,}2667$. Gain : $0{,}48 - 0{,}2667 = 0{,}2133$.
> 6. Les deux enfants (3/2 et 3/2) ont exactement la proportion du parent (60 % de spam) : Gini 0,48 chacun, moyenne 0,48, rien n'a été appris.
> 7. Sur-apprentissage : **diminuer `max_depth`** (ou `max_leaf_nodes`), **augmenter `min_samples_leaf`** ou `min_samples_split`, ou fixer `min_impurity_decrease`. Ou passer à une forêt.
> 8. **Bagging** : modèles indépendants, en parallèle, sur des bootstraps ; vote/moyenne ; réduit la variance ; Random Forest. **Boosting** : modèles séquentiels, chacun corrige les erreurs du précédent ; AdaBoost, XGBoost. **Stacking** : modèles de types différents, un méta-modèle apprend à combiner leurs prédictions ; SVM + Random Forest + k-NN.
> 9. À chaque tirage, $P(\text{non choisie}) = 1 - 1/N$ ; après $N$ tirages indépendants, $(1 - 1/N)^N \to e^{-1} \approx 0{,}368$. Donc 63,2 % sont tirées au moins une fois. La diapositive écrit « 0,632 = 6,32 % » au lieu de **63,2 %**.
> 10. Chaque observation est prédite par les seuls arbres qui ne l'ont **pas** vue à l'entraînement (≈ 36,8 % des arbres) ; le taux d'erreur obtenu estime la généralisation, sans réserver de données.
> 11. Le nombre de variables **candidates** examinées à chaque séparation. Le tirer à chaque nœud force des arbres différents et **décorrélés**, même quand une variable domine ; cela rend la moyenne plus efficace.
> 12. Vote strict : **A** (2 voix contre 1). Moyenne : P(A) = 0,383, P(B) = 0,617 → **B**, ce que renvoie `RandomForestClassifier`.
