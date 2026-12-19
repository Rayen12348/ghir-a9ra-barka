---
date: 2026-12-19
ordre: 1
tags: [r, analyse-de-donnees, examen, statistique-descriptive, inertie, acp]
---
# Examen — Analyse de données : chapitres I à III

Cours : [[Chapitres I à III - Statistique descriptive, nuage de points et ACP.pdf]] · résumé : [[Résumé - Chapitres I à III - Statistique descriptive, nuage de points et ACP]] · syntaxe : [[Cheat sheet - R]]

> [!info] Les conditions
> **Durée : 2 h.** Calculatrice autorisée, documents interdits. Faire l'examen **sans ouvrir les réponses**, puis se corriger.
> - Partie A, QCM : 16 questions × 0,5 = **8 points**. Une seule bonne réponse.
> - Partie B, exercices : **12 points** (4 + 4 + 4).
>
> Conventions du cours : variances et covariances divisées par **N** ; quartiles aux positions $\lceil N/4 \rceil$ et $\lceil 3N/4 \rceil$ de la série ordonnée. Tous les corrigés ont été vérifiés avec R 4.6.

## Partie A : QCM (8 points)

**1.** La variable « mention » (Passable, A.B, B, T.B) est :
- a) quantitative discrète
- b) quantitative continue
- c) qualitative nominale
- d) qualitative ordinale

> [!question]- Réponse
> **d.** Ses modalités sont des mots qui **s'ordonnent**.

**2.** Le « nombre d'étudiants d'un groupe » est une variable :
- a) quantitative discrète
- b) quantitative continue
- c) qualitative ordinale
- d) qualitative nominale

> [!question]- Réponse
> **a.** Des nombres, mais des valeurs isolées.

**3.** L'**échantillon** est :
- a) l'ensemble complet des individus étudiés
- b) un sous-ensemble tiré aléatoirement de la population, dont on généralise les résultats
- c) une variable statistique
- d) un individu particulier

> [!question]- Réponse
> **b.** a est la population.

**4.** Un capital évolue de +5 %, +10 %, puis −20 %. Quelle moyenne donne le rendement annuel moyen ?
- a) arithmétique
- b) géométrique
- c) harmonique
- d) le mode

> [!question]- Réponse
> **b.** Les facteurs (1,05 ; 1,10 ; 0,80) se **multiplient** : $\sqrt[3]{0{,}924} \approx 0{,}974$, soit **−2,6 % par an**.

**5.** Aller à 40 km/h, retour (même distance) à 60 km/h. La vitesse moyenne est :
- a) 50 km/h
- b) 48 km/h
- c) 52 km/h
- d) 100 km/h

> [!question]- Réponse
> **b.** Moyenne **harmonique** : $\frac{2}{1/40 + 1/60} = 48$ km/h.

**6.** Pour des valeurs positives, on a toujours :
- a) arithmétique ≤ géométrique ≤ harmonique
- b) harmonique ≤ géométrique ≤ arithmétique
- c) géométrique ≤ harmonique ≤ arithmétique
- d) les trois sont égales

> [!question]- Réponse
> **b.** Égalité seulement si toutes les valeurs sont égales.

**7.** Quelle mesure est la **plus sensible** aux valeurs extrêmes ?
- a) la médiane
- b) le mode
- c) la moyenne arithmétique
- d) la distance interquartile

> [!question]- Réponse
> **c.** Exemple du cours : un salaire de 10 000 DT fait passer la moyenne de 1 200 à 2 666,67 DT (et non 2 833,33 comme écrit dans le support).

**8.** La série 20, 25, 20, 30, 25 est :
- a) sans mode
- b) unimodale, de mode 20
- c) bimodale (20 et 25)
- d) de mode 30

> [!question]- Réponse
> **c.**

**9.** Le mode peut être calculé pour une variable qualitative nominale :
- a) vrai
- b) faux, seulement pour des nombres
- c) seulement si la variable est ordinale
- d) seulement si N est pair

> [!question]- Réponse
> **a.** C'est ce qui le rend particulier (la moyenne et la médiane ne s'appliquent pas).

**10.** La médiane de 8, 10, 12, 14, 16, 17 vaut :
- a) 12
- b) 13
- c) 14
- d) 12,83

> [!question]- Réponse
> **b.** $N$ pair : $\frac{12 + 14}{2} = 13$.

**11.** La distance interquartile $IQ = Q_3 - Q_1$ :
- a) mesure la dispersion totale
- b) est l'étendue de la moitié centrale des données (50 %)
- c) vaut toujours la moitié de l'étendue
- d) est le quart de l'étendue

> [!question]- Réponse
> **b.** a correspond à l'étendue.

**12.** En R, `mode(x)` appliqué à un vecteur de notes renvoie :
- a) la note la plus fréquente
- b) `"numeric"`, le type de stockage
- c) la médiane
- d) une erreur

> [!question]- Réponse
> **b.** Pour le mode statistique : `t <- table(x); names(t)[t == max(t)]`.

**13.** Le centre de gravité d'un nuage $X \in \mathbb{R}^{N \times p}$ est :
- a) $g = \frac{1}{N} X^T \mathbf{1}_N$, le vecteur des moyennes des variables
- b) $g = X \mathbf{1}_p$
- c) le point le plus proche de l'origine
- d) $g = \frac{1}{p} X \mathbf{1}_p$

> [!question]- Réponse
> **a.** En R : `colMeans(X)`.

**14.** On centre un nuage de points. Son inertie totale :
- a) devient nulle
- b) ne change pas
- c) est divisée par N
- d) devient égale à 1

> [!question]- Réponse
> **b.** Centrer translate le nuage et son centre ensemble : les distances à G restent les mêmes.

**15.** Dans une ACP, la **valeur propre** $\lambda_k$ associée à un axe :
- a) est la coordonnée d'un individu sur l'axe
- b) est l'inertie (la variance) portée par cet axe
- c) est toujours égale à 1
- d) est l'angle de l'axe

> [!question]- Réponse
> **b.** $\sum_k \lambda_k = I_T$ et la variance expliquée par l'axe $k$ vaut $\lambda_k / \sum \lambda$.

**16.** Dans une ACP **normée** sur 4 variables, la somme des valeurs propres vaut :
- a) 1
- b) 4
- c) 100
- d) elle dépend des données

> [!question]- Réponse
> **b.** C'est la trace de la matrice des corrélations, dont la diagonale vaut 1.

## Partie B : exercices (12 points)

### Exercice 1 : décrire une série (4 points)

Notes de 10 étudiants : **12, 8, 15, 10, 12, 18, 9, 12, 14, 5**.

1. Ordonner la série. Calculer la moyenne, la médiane et le mode. (1,5 pt)
2. Calculer $Q_1$, $Q_3$, la distance interquartile et l'étendue. (1,5 pt)
3. Un 11e étudiant a 60 (erreur de saisie : la note est sur 20). Recalculer la moyenne et la médiane. Laquelle résiste ? (0,5 pt)
4. Écrire le code R qui donne la moyenne, la médiane, le mode et les quartiles de la question 2. (0,5 pt)

> [!question]- Corrigé de l'exercice 1
> 1. Série ordonnée : 5, 8, 9, 10, 12, 12, 12, 14, 15, 18. Moyenne $115 / 10 =$ **11,5**. $N = 10$ pair : médiane $\frac{x_5 + x_6}{2} = \frac{12 + 12}{2} =$ **12**. Mode : **12** (3 fois).
> 2. $\lceil 10/4 \rceil = \lceil 2{,}5 \rceil = 3$ → $Q_1 = x_3 =$ **9**. $\lceil 30/4 \rceil = \lceil 7{,}5 \rceil = 8$ → $Q_3 = x_8 =$ **14**. $IQ = 14 - 9 =$ **5**. Étendue $18 - 5 =$ **13**.
> 3. Moyenne $175 / 11 \approx$ **15,91** ; médiane $x_6 =$ **12**. La **médiane** résiste à la valeur aberrante, la moyenne non.
> 4. Par exemple :
>    ```r
>    n <- c(12, 8, 15, 10, 12, 18, 9, 12, 14, 5)
>    mean(n); median(n)
>    t <- table(n); names(t)[t == max(t)]
>    quantile(n, c(0.25, 0.75), type = 1)    # 9 et 14
>    ```

### Exercice 2 : nuage, inertie et axes principaux (4 points)

$$X = \begin{pmatrix} 0 & 0 \\ 2 & 1 \\ 1 & 2 \\ 3 & 3 \end{pmatrix} \qquad N = 4 \text{ individus},\ p = 2 \text{ variables}$$

1. Calculer le centre de gravité $g$. (0,5 pt)
2. Calculer l'inertie totale avec la formule **non centrée** $I_T = \frac{1}{N}\text{tr}(X^T X) - \frac{1}{N^2} \mathbf{1}^T X X^T \mathbf{1}$, puis vérifier avec le nuage centré. (1 pt)
3. Calculer la matrice de covariance $\Sigma = \frac{1}{N} X_c^T X_c$, ses valeurs propres et ses vecteurs propres normés. (1,5 pt)
4. Calculer les composantes principales $Y = X_c U$ et la variance expliquée par chaque axe. Interpréter. (1 pt)

> [!question]- Corrigé de l'exercice 2
> 1. $g = \left(\frac{0 + 2 + 1 + 3}{4}, \frac{0 + 1 + 2 + 3}{4}\right) =$ **(1,5 ; 1,5)**.
> 2. $\text{tr}(X^T X) = (0 + 4 + 1 + 9) + (0 + 1 + 4 + 9) = 28$. $\mathbf{1}^T X X^T \mathbf{1} = \lVert X^T \mathbf{1} \rVert^2 = 6^2 + 6^2 = 72$. $I_T = \frac{28}{4} - \frac{72}{16} = 7 - 4{,}5 =$ **2,5**. Vérification : $X_c = \begin{pmatrix} -1{,}5 & -1{,}5 \\ 0{,}5 & -0{,}5 \\ -0{,}5 & 0{,}5 \\ 1{,}5 & 1{,}5 \end{pmatrix}$, somme des carrés $= 10$, $I_T = 10 / 4 = 2{,}5$ ✓.
> 3. $V(x_1) = V(x_2) = \frac{2{,}25 + 0{,}25 + 0{,}25 + 2{,}25}{4} = 1{,}25$ ; $\text{cov} = \frac{2{,}25 - 0{,}25 - 0{,}25 + 2{,}25}{4} = 1$. $\Sigma = \begin{pmatrix} 1{,}25 & 1 \\ 1 & 1{,}25 \end{pmatrix}$. $\det(\Sigma - \lambda I) = (1{,}25 - \lambda)^2 - 1 = 0$ → **$\lambda_1 = 2{,}25$**, **$\lambda_2 = 0{,}25$** (somme 2,5 = $I_T$ ✓). Vecteurs propres : $\hat{u}_1 = \frac{1}{\sqrt{2}}(1, 1)$, $\hat{u}_2 = \frac{1}{\sqrt{2}}(1, -1)$.
> 4. $Y = X_c U = \begin{pmatrix} -2{,}121 & 0 \\ 0 & 0{,}707 \\ 0 & -0{,}707 \\ 2{,}121 & 0 \end{pmatrix}$ ($\pm 3/\sqrt{2}$ et $\pm 1/\sqrt{2}$). Variance expliquée : axe 1 $2{,}25 / 2{,}5 =$ **90 %**, axe 2 **10 %**. Le nuage s'étale surtout le long de la diagonale $x_1 = x_2$ : les deux variables sont **fortement corrélées positivement** (corrélation $1 / 1{,}25 = 0{,}8$) ; l'axe 2 sépare seulement les individus 2 et 3.

### Exercice 3 : ACP normée (4 points)

Deux variables mesurées sur 4 individus, dans des unités très différentes :

| | $X_1$ | $X_2$ |
|---|---|---|
| Indiv 1 | 2 | 10 |
| Indiv 2 | 4 | 30 |
| Indiv 3 | 6 | 20 |
| Indiv 4 | 8 | 40 |

1. Calculer les moyennes, les écarts-types (divisés par $N$) et la matrice centrée réduite $Z$. (1,5 pt)
2. Calculer la matrice des corrélations $R = \frac{1}{N} Z^T Z$, ses valeurs propres et la variance expliquée par chaque axe. (1,5 pt)
3. Sans réduction, la matrice de covariance vaut $\Sigma = \begin{pmatrix} 5 & 20 \\ 20 & 125 \end{pmatrix}$ et son 1er axe porte 98,7 % de l'inertie. Expliquer pourquoi, et pourquoi on préfère ici l'ACP normée. Donner l'appel R correspondant. (1 pt)

> [!question]- Corrigé de l'exercice 3
> 1. $\bar{x}_1 = 5$, $\bar{x}_2 = 25$. Centrées : $(-3, -1, 1, 3)$ et $(-15, 5, -5, 15)$. $\sigma_1 = \sqrt{20/4} = \sqrt{5} \approx 2{,}236$ ; $\sigma_2 = \sqrt{500/4} = \sqrt{125} = 5\sqrt{5} \approx 11{,}18$.
>    $$Z \approx \begin{pmatrix} -1{,}342 & -1{,}342 \\ -0{,}447 & 0{,}447 \\ 0{,}447 & -0{,}447 \\ 1{,}342 & 1{,}342 \end{pmatrix}$$
> 2. $\text{cov}(X_1, X_2) = \frac{45 - 5 - 5 + 45}{4} = 20$, donc $r = \frac{20}{\sqrt{5} \times 5\sqrt{5}} = \frac{20}{25} =$ **0,8** et $R = \begin{pmatrix} 1 & 0{,}8 \\ 0{,}8 & 1 \end{pmatrix}$. Valeurs propres $1 \pm 0{,}8$ : **1,8** et **0,2** (somme = $p$ = 2). Variance expliquée : **90 %** et **10 %**. (Composantes : $Y_1 = (-1{,}897 ; 0 ; 0 ; 1{,}897)$, $Y_2 = (0 ; -0{,}632 ; 0{,}632 ; 0)$ au signe près.)
> 3. Sans réduction, $X_2$ a une variance **25 fois plus grande** (125 contre 5) : le 1er axe suit presque uniquement $X_2$, simplement à cause de son **unité**, pas de son importance. Réduire donne à chaque variable une variance de 1 : l'ACP décrit alors les **corrélations**. En R : `prcomp(X, scale. = TRUE)` (les proportions de variance sont les mêmes ; les coordonnées diffèrent d'un facteur $\sqrt{(N-1)/N}$ car `prcomp` divise par $N - 1$).
