---
date: 2026-12-19
ordre: 1
tags: [r, analyse-de-donnees, resume, statistique-descriptive, moyenne, mediane, quartiles, inertie, acp]
---
# Résumé — Chapitres I à III : statistique descriptive, nuage de points et ACP

Support : [[Chapitres I à III - Statistique descriptive, nuage de points et ACP.pdf]] (18 pages, cours du 23/09, du 07/10 et du 04/11/2026) · la syntaxe R : [[Cheat sheet - R]] · s'entraîner : [[Examen - Analyse de données, chapitres I à III]]

Le cours avance en trois temps : **décrire une variable** (où sont les valeurs, sont-elles dispersées ?), **décrire un nuage de points** à plusieurs variables (centre, inertie), puis **le résumer** sur quelques axes bien choisis : l'**ACP**.

```mermaid
flowchart LR
    A["Chap. I<br/>une variable"] --> A1["position<br/>moyennes, mode, médiane, quantiles"]
    A --> A2["dispersion<br/>étendue, IQ, boîte"]
    B["Chap. II<br/>N individus × p variables"] --> B1["centre de gravité g"]
    B1 --> B2["inertie totale I_T"]
    B2 --> B3["axes principaux<br/>valeurs et vecteurs propres"]
    C["Chap. III<br/>ACP normée"] --> C1["centrer, réduire : Z"]
    C1 --> C2["corrélations R"]
    C2 --> C3["composantes Y = Z U<br/>variance expliquée"]
    A2 --> B
    B3 --> C
```

# Chapitre I : notions de base

## 1. Analyse des données et langage R

*Pages 1 et 2*

- La **science des données** enchaîne la **préparation** des données, leur **analyse** et la **prédiction**.
- L'**analyse des données** est une branche de la statistique : des méthodes pour **faire ressortir l'information** contenue dans les données.
- **R** : multiplateforme (Windows, Linux, macOS), open source, riche en **bibliothèques statistiques** ; on installe l'interpréteur R puis l'IDE **RStudio**.

## 2. Vocabulaire

| Terme | Définition | Exemple du cours |
|---|---|---|
| **Population** | ensemble **complet** des individus, objets ou événements étudiés | les villes de la Tunisie, les étudiants de X |
| **Individu** (unité statistique) | toute unité de la population | un client, un étudiant |
| **Échantillon** | sous-ensemble **tiré aléatoirement** ; on l'analyse et on **généralise** à la population | — |
| **Variable** (caractère) | l'aspect observé sur chaque individu ; elle prend des **modalités** | âge, mention |

Pour connaître le type d'une variable, **on regarde ses modalités** :

```mermaid
flowchart LR
    V["Variable"] -->|"modalités = mots"| QL["Qualitative"]
    V -->|"modalités = nombres"| QT["Quantitative"]
    QL -->|"s'ordonnent"| O["Ordinale<br/>mentions A.B, B, T.B"]
    QL -->|"ne s'ordonnent pas"| N["Nominale<br/>masculin, féminin"]
    QT -->|"toutes les valeurs<br/>d'un intervalle"| CO["Continue<br/>poids, âge"]
    QT -->|"valeurs isolées"| D["Discrète<br/>nombre d'étudiants"]
```

## 3. Mesures de tendance centrale : les moyennes

*Pages 3 à 5*

| Moyenne | Formule | Quand l'utiliser |
|---|---|---|
| **Arithmétique** | $\bar{X} = \dfrac{1}{N} \sum_{i=1}^{N} x_i$ | les données s'**additionnent** et ont le **même poids** |
| **Pondérée** | $\bar{X} = \sum_{i=1}^{N} w_i x_i$ avec $\sum w_i = 1$ | il existe des **coefficients** |
| **Géométrique** | $\bar{X} = \left(\prod_{i=1}^{N} x_i\right)^{1/N} = \sqrt[N]{x_1 x_2 \cdots x_N}$ | des **taux / facteurs multiplicatifs** qui s'enchaînent |
| **Harmonique** | $\bar{X} = \dfrac{N}{\sum_{i=1}^{N} \frac{1}{x_i}}$ | des **vitesses** (ou rapports) sur une **même distance** |

Avec des **poids bruts** $p_i$ (coefficients), on prend $w_i = p_i / \sum p_j$, d'où $\bar{X} = \dfrac{\sum p_i x_i}{\sum p_i}$.

> [!important] Ordre des moyennes
> Pour des valeurs positives : **harmonique ≤ géométrique ≤ arithmétique**. Le type de moyenne dépend de la **nature des données** (page 4).

> [!exemple] Les exemples du cours, calculés
> - **Arithmétique** : 17, 16, 15, 10 → $58 / 4 =$ **14,5**. Série 8, 10, 12, 14, 16 → **12**.
> - **Pondérée** : 17, 16, 15, 10 avec les poids 2, 1, 3, 1,5 → $\dfrac{34 + 16 + 45 + 15}{7{,}5} = \dfrac{110}{7{,}5} \approx$ **14,67**. Notes 14 (coef 3), 16 (coef 4), 12 (coef 2) → $\dfrac{130}{9} \approx$ **14,44**.
> - **Géométrique** : +10 %, +20 %, −10 % → facteurs 1,1 ; 1,2 ; 0,9 → $\sqrt[3]{1{,}188} \approx 1{,}0591$ : en moyenne **+5,91 % par an** (facteur net = $\bar{x} - 1$). La moyenne arithmétique des facteurs (1,0667, soit +6,67 %) **surestime** le rendement.
> - **Harmonique** : 100 km à 60 km/h puis 100 km à 120 km/h. Temps total $\frac{100}{60} + \frac{100}{120} = 2{,}5$ h, donc $V = 200 / 2{,}5 =$ **80 km/h** $= \dfrac{2}{\frac{1}{60} + \frac{1}{120}}$. Pas 90 km/h : on roule **plus longtemps** à la petite vitesse.

> [!remarque] Deux erreurs dans l'exemple de la vitesse (page 4)
> 1. L'énoncé dit « 100 km à **110** km/h » mais tout le calcul utilise **120** km/h. Avec 120, on trouve bien 80 km/h. Avec 110, on aurait $200 / (1{,}667 + 0{,}909) \approx$ **77,65 km/h**.
> 2. La formule harmonique est écrite $\dfrac{2}{\frac{1}{80} + \frac{1}{120}}$ : il faut $\dfrac{2}{\frac{1}{\mathbf{60}} + \frac{1}{120}} = 80$. Avec 1/80, le résultat serait 96, pas 80.

### La moyenne est sensible aux valeurs extrêmes

*Page 5.* Salaires 1 000, 1 100, 1 200, 1 300, 1 400 DT : moyenne **1 200 DT**. On ajoute un 6e salaire de **10 000 DT** :

$$\bar{x} = \frac{6\,000 + 10\,000}{6} = \frac{16\,000}{6} \approx 2\,666{,}67 \text{ DT}$$

> [!remarque] Erreur de calcul (page 5)
> Le cours écrit **2 833,33 DT**. La somme des six salaires est 16 000, donc la moyenne est **2 666,67 DT** (2 833,33 correspondrait à un 6e salaire de 11 000 DT). La conclusion ne change pas : la moyenne est **sensible aux valeurs extrêmes** (*outliers*).

![[r-moyenne-mediane.png]]

*Complément, hors cours : la médiane ne passe que de 1 200 à 1 250 DT. C'est pour cela qu'on publie le salaire **médian**.*

## 4. Le mode

*Page 5*

> [!definition] Mode
> La modalité qui a l'**effectif le plus élevé**.

- 10, 12, 14, 12, 16, 12, 15 : 12 apparaît 3 fois → **mode = 12** (la note modale).
- 20, 25, 20, 30, 25 : 20 et 25 apparaissent 2 fois → série **bimodale**.
- 8, 10, 12, 14 : tous une fois → **pas de mode**.

Le mode est particulier : il s'utilise aussi pour des **données qualitatives** (contrairement à la moyenne) et il est **peu sensible aux valeurs extrêmes**.

## 5. La médiane

*Pages 5 et 6*

> [!definition] Médiane $M_e$
> Toute valeur qui partage la série **ordonnée** en **deux parties de même effectif**. Elle vérifie les deux conditions :
> $$\frac{1}{N} \sum_{i=1}^{N} \mathbf{1}\{x_i \leq M_e\} \geq \frac{1}{2} \qquad \text{et} \qquad \frac{1}{N} \sum_{i=1}^{N} \mathbf{1}\{x_i \geq M_e\} \geq \frac{1}{2}$$
> où $\mathbf{1}\{x_i \leq M_e\}$ vaut 1 si $x_i \leq M_e$ et 0 sinon.

**Vérification** sur 2, 1, 4, 3, 5 (ordonnée : 1, 2, 3, 4, 5) : $M_e = 4$ donne $\#\{x_i \leq 4\}/5 = 4/5 \geq 1/2$ mais $\#\{x_i \geq 4\}/5 = 2/5 < 1/2$ → **4 n'est pas la médiane**.

**En pratique**, après avoir **ordonné** la série :

| $N$ | Médiane | Exemples |
|---|---|---|
| **impair** | $M_e = x_{\frac{N+1}{2}}$ | 1, 2, 3, 4, 5 → $x_3 =$ **3** |
| **pair** | $M_e = \dfrac{1}{2}\left(x_{\frac{N}{2}} + x_{\frac{N}{2}+1}\right)$ | 8, 10, 12, 14, 16, 17 → $\frac{12 + 14}{2} =$ **13** ; 10, 11, 12, 13 → **11,5** |

## 6. Les quantiles

*Page 6*

Pour $\alpha \in \,]0, 1[$, le **quantile d'ordre $\alpha$** est le réel $M_\alpha$ qui laisse au moins une proportion $\alpha$ des données **en dessous** et au moins $1 - \alpha$ **au-dessus** :

$$\frac{1}{N} \sum_{i=1}^{N} \mathbf{1}\{x_i \leq M_\alpha\} \geq \alpha \qquad \text{et} \qquad \frac{1}{N} \sum_{i=1}^{N} \mathbf{1}\{x_i \geq M_\alpha\} \geq 1 - \alpha$$

| Nom | Découpe la série en | Exemples |
|---|---|---|
| **Médiane** | 2 parties de 50 % | $M_{1/2}$ |
| **Quartiles** | 4 parties de 25 % | $Q_1 = M_{1/4}$, $Q_2 = M_e$, $Q_3 = M_{3/4}$ |
| **Déciles** | 10 parties de 10 % | $D_1, \dots, D_9$ |
| **Centiles** | 100 parties de 1 % | $C_1, \dots, C_{99}$ |

> [!remarque] Deux coquilles dans la définition (page 6)
> 1. Le cours recopie les conditions de la médiane ($\geq \frac{1}{2}$ deux fois). Pour un quantile d'ordre $\alpha$, les seuils sont **$\alpha$** et **$1 - \alpha$** ; avec $\alpha = 1/2$, on retrouve la médiane.
> 2. « **Quantile** → 4 parties de 25 % » : c'est le **quartile**. Quantile est le nom général (médiane, quartiles, déciles et centiles sont tous des quantiles).

## 7. Mesures de dispersion

*Pages 6 et 7*

| Mesure | Formule | Ce qu'elle mesure | Exemple |
|---|---|---|---|
| **Étendue** | $E = x_{\max} - x_{\min}$ | la dispersion **totale** (sensible aux extrêmes) | 8, 10, …, 18 → $18 - 8 = 10$ |
| **Distance interquartile** | $IQ = Q_3 - Q_1 = M_{3/4} - M_{1/4}$ | l'étendue de la **moitié centrale** des données (50 %) | voir l'exercice |

### L'exercice du cours

Série 10, 1, 8, 14, 10, 13, 10, 14, 1, ordonnée : **1, 1, 8, 10, 10, 10, 13, 14, 14** ($N = 9$).

| Valeurs | 1 | 8 | 10 | 13 | 14 |
|---|---|---|---|---|---|
| Effectifs | 2 | 1 | 3 | 1 | 2 |

- $N/4 = 2{,}25$ : $Q_1$ est la **plus petite valeur couvrant au moins 25 %** des données. La 2e position ne couvre que $2/9 = 22{,}2\ \% < 25\ \%$ → on prend la **3e** : $Q_1 = x_3 =$ **8**.
- $3N/4 = 6{,}75$ → 7e position : $Q_3 = x_7 =$ **13**.
- $IQ = 13 - 8 =$ **5**.

> [!remarque] « 2,25 ≈ 2 » (page 7)
> Le cours écrit $N/4 = 2{,}25 \approx 2$, puis utilise la **3e** position. La règle est l'**arrondi supérieur** : position $\lceil N/4 \rceil = 3$ pour $Q_1$, $\lceil 3N/4 \rceil = 7$ pour $Q_3$. Le résultat (Q1 = 8, Q3 = 13, IQ = 5) est juste.

![[r-boxplot-quartiles.png]]

*La boîte à moustaches (box plot) de la page 7 dessinée avec R : la boîte va de Q1 à Q3 (50 % des données), le trait épais est la médiane, les moustaches vont jusqu'aux extrêmes.*

### En R

*Complément : code exécuté avec R 4.6, sorties réelles.*

```r
# mesures.R — les mesures du chapitre I
notes <- c(17, 16, 15, 10)
mean(notes)                                  # moyenne arithmétique
weighted.mean(notes, w = c(2, 1, 3, 1.5))    # moyenne pondérée (poids p_i)
facteurs <- c(1.1, 1.2, 0.9)
prod(facteurs)^(1 / length(facteurs))        # moyenne géométrique
vitesses <- c(60, 120)
1 / mean(1 / vitesses)                       # moyenne harmonique
salaires <- c(1000, 1100, 1200, 1300, 1400)
s6 <- c(salaires, 10000)
c(moyenne = mean(s6), mediane = median(s6))  # effet d'une valeur extrême
x <- c(10, 12, 14, 12, 16, 12, 15)
effectifs <- table(x)
names(effectifs)[effectifs == max(effectifs)]   # le mode
mode(x)                                      # piège : ce n'est PAS le mode statistique
q <- c(10, 1, 8, 14, 10, 13, 10, 14, 1)
quantile(q, c(0.25, 0.5, 0.75), type = 1)    # quartiles, méthode du cours
IQR(q)                                       # distance interquartile
diff(range(q))                               # étendue
```

```text
[1] 14.5
[1] 14.66667
[1] 1.059105
[1] 80
 moyenne  mediane 
2666.667 1250.000 
[1] "12"
[1] "numeric"
25% 50% 75% 
  8  10  13 
[1] 5
[1] 13
```

> [!tip]- Complément : pièges de R pour ce chapitre
> - **`mode(x)` n'est pas le mode** : il renvoie le **type de stockage** (« numeric »). R n'a pas de fonction pour le mode statistique : on passe par `table()`.
> - **`quantile()` a 9 méthodes** (`type = 1` à `9`). `type = 1` applique exactement la règle du cours (plus petite valeur couvrant au moins α). Le défaut, `type = 7`, interpole entre deux valeurs ; sur cette série il donne aussi 8, 10 et 13, mais pas toujours.
> - `range(q)` renvoie **le min et le max** (1 et 14), pas l'étendue : l'étendue est `diff(range(q))`.
> - `boxplot(q)` dessine la boîte ; `fivenum(q)` donne les cinq nombres utilisés : 1, 8, 10, 13, 14.

# Chapitre II : analyse d'un nuage de points

## 8. Le nuage de points

*Page 8*

Un **nuage de points** (diagramme de dispersion) représente une série statistique **à plusieurs variables**. On range les données dans une matrice :

$$X = [x_{ij}] \in \mathbb{R}^{N \times p} = \begin{pmatrix} x_{11} & x_{12} & \cdots & x_{1p} \\ \vdots & \vdots & & \vdots \\ x_{N1} & x_{N2} & \cdots & x_{Np} \end{pmatrix}$$

- **$N$ lignes = les individus** (observations) ; **$p$ colonnes = les variables**.
- La ligne $x_i = (x_{i1}, \dots, x_{ip})$ est **un point du nuage** ; tous les points ont le **même poids $\frac{1}{N}$**.
- En R, c'est un `data.frame` ou une `matrix` : `nrow(X)` donne $N$, `ncol(X)` donne $p$.

## 9. Le centre de gravité

*Pages 8 et 9*

> [!definition] Centre de gravité $G$
> Le point $G = (g_1, \dots, g_p)$ dont chaque coordonnée est la **moyenne de la variable** :
> $$g_j = \frac{1}{N} \sum_{i=1}^{N} x_{ij} \qquad\qquad \text{en matrice : } g = \frac{1}{N} X^T \mathbf{1}_N \quad \left(\text{ou } g^T = \tfrac{1}{N} \mathbf{1}_N^T X\right)$$
> où $\mathbf{1}_N$ est le vecteur colonne de $N$ uns.

**Exemple** : $X = \begin{pmatrix} 1 & 2 \\ 2 & 3 \\ 3 & 4 \end{pmatrix}$ ($N = 3$, $p = 2$) : $g_1 = \frac{1 + 2 + 3}{3} = 2$, $g_2 = \frac{2 + 3 + 4}{3} = 3$ → **G (2, 3)**. En R : `colMeans(X)`.

## 10. L'inertie totale

*Pages 10 et 11*

> [!definition] Inertie totale
> La **dispersion du nuage autour de G** : la moyenne des carrés des distances des points à G.
> $$I_T = \frac{1}{N} \sum_{i=1}^{N} \lVert x_i - g \rVert^2 = \frac{1}{N} \sum_{i=1}^{N} \sum_{j=1}^{p} (x_{ij} - g_j)^2$$

| Forme matricielle | Formule |
|---|---|
| nuage **non centré** | $I_T = \dfrac{1}{N} \text{tr}(X^T X) - \dfrac{1}{N^2} \mathbf{1}_N^T X X^T \mathbf{1}_N$ |
| nuage **centré** | $I_T = \dfrac{1}{N} \text{tr}(X_c^T X_c) = \dfrac{1}{N} \text{tr}(X_c X_c^T)$, avec $X_c = X - \mathbf{1}_N g^T$ |

> [!remarque] Coquille dans la formule du centrage (page 10)
> Le cours écrit $X_c = X - \mathbf{1}_N^T g$, ce qui n'a pas les bonnes dimensions. Il faut $X_c = X - \mathbf{1}_N g^T$ : $\mathbf{1}_N g^T$ est la matrice $N \times p$ dont **chaque ligne est $g^T$**. C'est d'ailleurs la formule utilisée page 11.

**Le calcul du cours** pour $X = \begin{pmatrix} 1 & 2 \\ 2 & 3 \\ 3 & 4 \end{pmatrix}$ :

1. **Non centré** : $X^T X = \begin{pmatrix} 14 & 20 \\ 20 & 29 \end{pmatrix}$, $\text{tr} = 43$ ; $X X^T = \begin{pmatrix} 5 & 8 & 11 \\ 8 & 13 & 18 \\ 11 & 18 & 25 \end{pmatrix}$, $\mathbf{1}_3^T X X^T \mathbf{1}_3 = 117$ (somme de tous les termes). $I_T = \frac{43}{3} - \frac{117}{9} = 14{,}33 - 13 = \frac{4}{3} \approx$ **1,33**.
2. **Centré** : $X_c = \begin{pmatrix} -1 & -1 \\ 0 & 0 \\ 1 & 1 \end{pmatrix}$, $X_c^T X_c = \begin{pmatrix} 2 & 2 \\ 2 & 2 \end{pmatrix}$, $I_T = \frac{2 + 2}{3} = \frac{4}{3}$.

| | Sans centrage | Avec centrage |
|---|---|---|
| Points | (1, 2) (2, 3) (3, 4) | (−1, −1) (0, 0) (1, 1) |
| Centre de gravité | (2, 3) | (0, 0) |
| Inertie | 1,33, mesurée autour de (2, 3) | 1,33 : **même dispersion**, ramenée à l'origine |

> [!tip] Complément : inertie = somme des variances
> $\frac{1}{N} \text{tr}(X_c^T X_c)$ additionne les variances des $p$ variables (calculées en divisant par $N$). Ici $V(x_1) = V(x_2) = \frac{1 + 0 + 1}{3} = \frac{2}{3}$, et $\frac{2}{3} + \frac{2}{3} = \frac{4}{3}$. **Centrer ne change pas l'inertie** : on déplace le nuage, on ne le déforme pas.

## 11. Les axes principaux

*Pages 11 à 15*

L'idée de l'ACP (**Analyse en Composantes Principales**) : trouver les **directions** dans lesquelles le nuage s'étale le plus. Elles sont données par la **matrice de covariance**

$$\Sigma = C = \frac{1}{N} X_c^T X_c \in \mathbb{R}^{p \times p}$$

- ses **vecteurs propres** $u_k$ sont les **axes principaux** ;
- ses **valeurs propres** $\lambda_k$ sont l'**inertie portée par chaque axe**, et $\sum_k \lambda_k = I_T$.

### Exemple 4 × 3 (page 12)

| | $X_1$ | $X_2$ | $X_3$ |
|---|---|---|---|
| Ind 1 | 1 | 2 | 3 |
| Ind 2 | 2 | 3 | 4 |
| Ind 3 | 3 | 2 | 1 |
| Ind 4 | 4 | 3 | 2 |

$g = (2{,}5 ; 2{,}5 ; 2{,}5)$, $X_c = \begin{pmatrix} -1{,}5 & -0{,}5 & 0{,}5 \\ -0{,}5 & 0{,}5 & 1{,}5 \\ 0{,}5 & -0{,}5 & -1{,}5 \\ 1{,}5 & 0{,}5 & -0{,}5 \end{pmatrix}$ et $I_T = \frac{11}{4} =$ **2,75**. Le cours pose $\Sigma = \frac{1}{4} X_c^T X_c$ sans finir le calcul.

> [!tip]- Complément : la fin du calcul (vérifiée avec R)
> $$\Sigma = \begin{pmatrix} 1{,}25 & 0{,}25 & -0{,}75 \\ 0{,}25 & 0{,}25 & 0{,}25 \\ -0{,}75 & 0{,}25 & 1{,}25 \end{pmatrix}$$
> Valeurs propres : **2 ; 0,75 ; 0** (somme 2,75 = $I_T$). L'axe 1 porte $2 / 2{,}75 =$ **72,7 %** de l'inertie, l'axe 2 **27,3 %**, l'axe 3 rien : les 4 points sont dans un **plan** (on a toujours $x_1 + x_3 = 4$, soit $X_3 = 4 - X_1$).

### Exercice d'application, étape par étape (pages 13 à 15)

$X = \begin{pmatrix} 1 & 2 \\ 2 & 3 \\ 3 & 4 \end{pmatrix}$, $N = 3$ observations, $p = 2$ variables.

1. **Centre de gravité** : $g = (2, 3)$.
2. **Inertie** : $X_c = \begin{pmatrix} -1 & -1 \\ 0 & 0 \\ 1 & 1 \end{pmatrix}$, $I_T = \frac{4}{3}$.
3. **Covariance** : $\Sigma = \frac{1}{3} X_c^T X_c = \begin{pmatrix} 2/3 & 2/3 \\ 2/3 & 2/3 \end{pmatrix}$.
4. **Valeurs propres** : $\det(\Sigma - \lambda I) = \left(\frac{2}{3} - \lambda\right)^2 - \left(\frac{2}{3}\right)^2 = 0$, donc $\frac{2}{3} - \lambda = \pm\frac{2}{3}$ : **$\lambda_1 = \frac{4}{3}$** et **$\lambda_2 = 0$**.
5. **Vecteurs propres** : pour $\lambda_1$, $\frac{2}{3}x + \frac{2}{3}y = \frac{4}{3}x$ donne $y = x$ → $u_1 = (1, 1)^T$ ; pour $\lambda_2 = 0$, $x + y = 0$ → $u_2 = (1, -1)^T$.
6. **Normalisation** : $\hat{u}_1 = \frac{1}{\sqrt{2}}(1, 1)^T$, $\hat{u}_2 = \frac{1}{\sqrt{2}}(1, -1)^T$. Ils sont **orthogonaux** ($\hat{u}_1 \cdot \hat{u}_2 = \frac{1}{2} - \frac{1}{2} = 0$) : $\{\hat{u}_1, \hat{u}_2\}$ est une **base orthonormée** de $\mathbb{R}^2$.
7. **Matrice des axes principaux** : $U = [\hat{u}_1, \hat{u}_2] = \begin{pmatrix} 1/\sqrt{2} & 1/\sqrt{2} \\ 1/\sqrt{2} & -1/\sqrt{2} \end{pmatrix}$ (1re colonne = 1er axe).
8. **Composantes principales** : $Y = X_c U = \begin{pmatrix} -\sqrt{2} & 0 \\ 0 & 0 \\ \sqrt{2} & 0 \end{pmatrix}$. La 1re colonne contient les **coordonnées des points sur l'axe 1** ($y_1 = X_c u_1$) ; la 2e est **nulle** : aucune variance dans cette direction.
9. **Variance expliquée** : $\sum \lambda_i = \frac{4}{3} + 0 = I_T$ ✓. Axe 1 : $\frac{\lambda_1}{\sum \lambda_i} \times 100 =$ **100 %** ; axe 2 : **0 %**. $u_1$ est l'axe principal.

**Interprétation** : les trois points sont **alignés** sur la droite $x_2 = x_1 + 1$. Les deux variables sont **parfaitement et positivement corrélées** ; une seule dimension suffit à décrire le nuage.

![[r-nuage-centrage.png]]

### En R

*Complément : code exécuté, sorties réelles.*

```r
# nuage.R — chapitre II : centre de gravité, inertie, axes principaux
X <- matrix(c(1, 2, 3,
              2, 3, 4), ncol = 2)        # 3 individus, 2 variables
N <- nrow(X)
g <- colMeans(X)                          # centre de gravité
Xc <- sweep(X, 2, g)                      # nuage centré : X - 1 g^T
IT <- sum(diag(t(Xc) %*% Xc)) / N         # inertie totale
S <- t(Xc) %*% Xc / N                     # covariance du cours (divisée par N)
e <- eigen(S)                             # valeurs et vecteurs propres
Y <- Xc %*% e$vectors                     # composantes principales
g; IT; S; e$values; e$vectors; Y
cov(X)                                    # attention : R divise par N - 1
```

```text
[1] 2 3
[1] 1.333333
          [,1]      [,2]
[1,] 0.6666667 0.6666667
[2,] 0.6666667 0.6666667
[1] 1.333333 0.000000
          [,1]       [,2]
[1,] 0.7071068 -0.7071068
[2,] 0.7071068  0.7071068
          [,1] [,2]
[1,] -1.414214    0
[2,]  0.000000    0
[3,]  1.414214    0
     [,1] [,2]
[1,]    1    1
[2,]    1    1
```

> [!important] Deux différences avec le calcul à la main
> - **`cov()`, `var()` et `sd()` divisent par $N - 1$** (estimateur sans biais), le cours divise par $N$. D'où `cov(X)` = 1 au lieu de 2/3. Pour retrouver le cours : `cov(X) * (N - 1) / N`.
> - **Le signe d'un vecteur propre est arbitraire** : R donne $u_2 = (-0{,}707 ; 0{,}707)$, le cours $(1, -1)/\sqrt{2}$. Les deux décrivent le **même axe**.

# Chapitre III : l'ACP normée

*Pages 16 à 18.* Quand les variables n'ont pas la même unité ou la même dispersion, on les **réduit** (divise par l'écart-type) avant l'ACP : chaque variable compte alors autant. L'ACP se fait sur la **matrice des corrélations**.

```mermaid
flowchart LR
    E1["E1 Tableau X<br/>N × p"] --> E2["E2 Centrer, réduire<br/>Z = Xc · Dσ⁻¹"]
    E2 --> E3["E3 Corrélations<br/>R = Zᵀ Z / N"]
    E3 --> E4["E4 Valeurs propres<br/>det(R − λI) = 0"]
    E4 --> E5["E5 Vecteurs propres<br/>(R − λI) u = 0"]
    E5 --> E6["E6 Normaliser<br/>U = [u₂ | u₃ | u₁]"]
    E6 --> E7["E7 Composantes<br/>Y = Z · U"]
```

## 12. E1 et E2 : tableau, centrage et réduction

$$X = \begin{pmatrix} 2 & 4 & 1 \\ 4 & 2 & 3 \\ 6 & 6 & 5 \end{pmatrix} \qquad N = 3 \text{ individus},\ p = 3 \text{ variables}$$

> [!remarque] Le tableau E1 indique 6, le calcul utilise 5
> Le tableau de la page 16 donne **6** pour l'individu 3 sur $X_3$ (et la matrice de départ aussi), mais la moyenne $\bar{x}_3 = \frac{1 + 3 + 5}{3} = 3$ et la matrice centrée utilisent **5**. Tout le reste du cours est calculé avec **$X_3 = (1, 3, 5)$** ; c'est cette valeur qu'il faut garder. (Avec 6, on aurait $\bar{x}_3 = 3{,}33$, d'autres corrélations et d'autres valeurs propres.)

**Moyennes** : $\bar{x}_1 = 4$, $\bar{x}_2 = 4$, $\bar{x}_3 = 3$, donc $g = (4, 4, 3)$ et

$$X_c = X - \mathbf{1}_3 g^T = \begin{pmatrix} -2 & 0 & -2 \\ 0 & -2 & 0 \\ 2 & 2 & 2 \end{pmatrix}$$

**Variances et écarts-types** (divisés par $N$) :

$$V_j = \sigma_j^2 = \frac{1}{N} \sum_{i=1}^{N} (x_{ij} - \bar{x}_j)^2 \qquad V_1 = \frac{4 + 0 + 4}{3} = \frac{8}{3} \qquad \sigma_1 = \sigma_2 = \sigma_3 = \sqrt{\tfrac{8}{3}} = \frac{2\sqrt{6}}{3} \approx 1{,}633$$

**Réduction** : $z_{ij} = \dfrac{x_{ij} - \bar{x}_j}{\sigma_j}$, soit $Z = X_c D_\sigma^{-1}$ avec $D_\sigma = \frac{2\sqrt{6}}{3} I_3$ et $D_\sigma^{-1} = \frac{\sqrt{6}}{4} I_3$ :

$$Z = \frac{\sqrt{6}}{4} X_c = \begin{pmatrix} -\frac{\sqrt{6}}{2} & 0 & -\frac{\sqrt{6}}{2} \\ 0 & -\frac{\sqrt{6}}{2} & 0 \\ \frac{\sqrt{6}}{2} & \frac{\sqrt{6}}{2} & \frac{\sqrt{6}}{2} \end{pmatrix} \approx \begin{pmatrix} -1{,}225 & 0 & -1{,}225 \\ 0 & -1{,}225 & 0 \\ 1{,}225 & 1{,}225 & 1{,}225 \end{pmatrix}$$

Chaque colonne de $Z$ a une moyenne 0 et une variance 1.

## 13. E3 : la matrice des corrélations

$$R = \frac{1}{N} Z^T Z = \frac{1}{3} \left(\frac{\sqrt{6}}{2}\right)^2 \begin{pmatrix} 2 & 1 & 2 \\ 1 & 2 & 1 \\ 2 & 1 & 2 \end{pmatrix} = \frac{1}{2} \begin{pmatrix} 2 & 1 & 2 \\ 1 & 2 & 1 \\ 2 & 1 & 2 \end{pmatrix} = \begin{pmatrix} 1 & 0{,}5 & 1 \\ 0{,}5 & 1 & 0{,}5 \\ 1 & 0{,}5 & 1 \end{pmatrix}$$

- La **diagonale vaut 1** : chaque variable est parfaitement corrélée avec elle-même.
- $r(X_1, X_3) = 1$ : $X_1$ et $X_3$ varient **exactement ensemble** ($X_3 = X_1 - 1$ ici).
- $r(X_1, X_2) = r(X_2, X_3) = 0{,}5$ : corrélation positive moyenne.

> [!remarque] Étiquette E3 absente, et « indépendants »
> Les étapes passent de E2 à E4 : la matrice $R$ ci-dessus est l'étape **E3**. Le cours note aussi « si c'est 0, les variables sont indépendantes linéairement ». Plus précisément : une corrélation nulle signifie **aucune relation linéaire** (variables **non corrélées**) ; des variables peuvent être liées autrement (par exemple $y = x^2$) avec une corrélation nulle.

## 14. E4 : les valeurs propres

On résout $\det(R - \lambda I_3) = 0$ :

$$\begin{vmatrix} 1 - \lambda & \frac{1}{2} & 1 \\ \frac{1}{2} & 1 - \lambda & \frac{1}{2} \\ 1 & \frac{1}{2} & 1 - \lambda \end{vmatrix} \overset{C_1 \leftarrow C_1 - C_3}{=} \begin{vmatrix} -\lambda & \frac{1}{2} & 1 \\ 0 & 1 - \lambda & \frac{1}{2} \\ \lambda & \frac{1}{2} & 1 - \lambda \end{vmatrix} \overset{L_3 \leftarrow L_3 + L_1}{=} \begin{vmatrix} -\lambda & \frac{1}{2} & 1 \\ 0 & 1 - \lambda & \frac{1}{2} \\ 0 & 1 & 2 - \lambda \end{vmatrix}$$

$$= -\lambda\left[(1 - \lambda)(2 - \lambda) - \frac{1}{2}\right] = -\lambda\left(\lambda^2 - 3\lambda + \frac{3}{2}\right) = 0$$

$$\lambda = 0 \qquad \lambda = \frac{3 + \sqrt{3}}{2} \approx 2{,}366 \qquad \lambda = \frac{3 - \sqrt{3}}{2} \approx 0{,}634$$

Dans l'ordre décroissant : $\lambda_2 \approx 2{,}366 > \lambda_3 \approx 0{,}634 > \lambda_1 = 0$ (le cours garde la numérotation de la résolution).

> [!remarque] Les opérations sur le déterminant (page 17)
> Le cours écrit « $C_1 \leftarrow C_1 - C_2$ » puis « $L_3 \leftarrow L_1 - L_2$ ». Les matrices obtenues correspondent en fait à **$C_1 \leftarrow C_1 - C_3$** (la 1re colonne devient $(-\lambda, 0, \lambda)$) puis **$L_3 \leftarrow L_3 + L_1$** (la 3e ligne devient $(0, 1, 2 - \lambda)$). Les valeurs propres trouvées sont justes.

> [!tip] Vérification rapide
> La **somme des valeurs propres = trace de $R$ = $p$** : $0 + 2{,}366 + 0{,}634 = 3$ ✓. En ACP normée, l'inertie totale vaut toujours $p$ (chaque variable réduite apporte une variance de 1).

## 15. E5 et E6 : vecteurs propres et normalisation

On résout $(R - \lambda I) u = 0$ pour chaque valeur propre.

- **$\lambda_1 = 0$** : $x + \frac{1}{2}y + z = 0$ et $\frac{1}{2}x + y + \frac{1}{2}z = 0$ donnent $y = 0$, $x = -z$ → $u_1 = (1, 0, -1)^T$.
- **$\lambda_2 = \frac{3 + \sqrt{3}}{2}$** : $u_2 = \left(\frac{1 + \sqrt{3}}{2}, 1, \frac{1 + \sqrt{3}}{2}\right)^T$.
- **$\lambda_3 = \frac{3 - \sqrt{3}}{2}$** : $u_3 = \left(\frac{1 - \sqrt{3}}{2}, \mathbf{1}, \frac{1 - \sqrt{3}}{2}\right)^T$.

> [!remarque] Deux erreurs de recopie (page 18)
> 1. Le cours écrit $u_3 = \left(\frac{1 - \sqrt{3}}{2}, \mathbf{0}, \frac{1 - \sqrt{3}}{2}\right)$. Avec un 0 au milieu, $R u_3 \neq \lambda_3 u_3$ (vérifié avec R). La bonne composante est **1** ; c'est d'ailleurs ce que donne la matrice $U$ normalisée (0,888 au milieu).
> 2. En E6, le cours écrit $\hat{u}_2 = (0{,}628 ; 0{,}460 ; \mathbf{-0{,}325})$ : la 3e composante est **0,628** (le vecteur est symétrique, comme la 1re colonne de $U$).

**Normalisation** $\hat{u}_k = u_k / \lVert u_k \rVert$ et rangement **par valeur propre décroissante** :

$$U = [\hat{u}_2 \mid \hat{u}_3 \mid \hat{u}_1] = \begin{pmatrix} 0{,}628 & -0{,}325 & 0{,}707 \\ 0{,}460 & 0{,}888 & 0 \\ 0{,}628 & -0{,}325 & -0{,}707 \end{pmatrix}$$

## 16. E7 : composantes principales et interprétation

*Le cours s'arrête à la formule $Y = Z \cdot U$. Complément : le calcul, vérifié avec R.*

$$Y = Z U \approx \begin{pmatrix} -1{,}538 & 0{,}796 & 0 \\ -0{,}563 & -1{,}088 & 0 \\ 2{,}101 & 0{,}291 & 0 \end{pmatrix}$$

| Axe | Valeur propre | Variance expliquée | Cumul |
|---|---|---|---|
| 1 | 2,366 | $2{,}366 / 3 =$ **78,9 %** | 78,9 % |
| 2 | 0,634 | **21,1 %** | 100 % |
| 3 | 0 | 0 % | 100 % |

- **Deux axes suffisent** à tout représenter : la 3e colonne de $Y$ est nulle (car $X_1$ et $X_3$ sont redondantes).
- **Axe 1** : coefficients tous positifs (0,628 ; 0,460 ; 0,628) → un **effet de taille** : l'individu 3, grand sur toutes les variables, est à droite (+2,10) ; l'individu 1 à gauche.
- **Axe 2** : oppose $X_2$ (0,888) à $X_1$ et $X_3$ (−0,325) → l'individu 2 (fort en $X_2$ relativement… mais ici plus faible partout) se distingue de l'individu 1.

![[r-acp.png]]

*Complément : l'éboulis des valeurs propres, le plan des individus et le cercle des corrélations (corrélation d'une variable avec une composante = $u_{jk}\sqrt{\lambda_k}$). Les flèches de $X_1$ et $X_3$ sont confondues : corrélation 1.*

### En R

```r
# acp.R — chapitre III : ACP normée sur le tableau 3 x 3
X <- matrix(c(2, 4, 6,
              4, 2, 6,
              1, 3, 5), ncol = 3)        # colonne X3 = (1, 3, 5), voir la remarque
N <- nrow(X)
Xc <- scale(X, scale = FALSE)             # centrage
sigma <- sqrt(colMeans(Xc^2))             # écarts-types du cours (divisés par N)
Z <- sweep(Xc, 2, sigma, "/")             # matrice centrée réduite
R <- t(Z) %*% Z / N                       # matrice des corrélations
e <- eigen(R)
U <- e$vectors                            # axes principaux (colonnes)
Y <- Z %*% U                              # composantes principales
round(e$values, 4); round(100 * e$values / sum(e$values), 1); round(U, 3); round(Y, 4)
acp <- prcomp(X, scale. = TRUE)           # la même ACP en une ligne
summary(acp)
```

```text
[1] 2.366 0.634 0.000
[1] 78.9 21.1  0.0
       [,1]   [,2]   [,3]
[1,] -0.628  0.325  0.707
[2,] -0.460 -0.888  0.000
[3,] -0.628  0.325 -0.707
        [,1]    [,2] [,3]
[1,]  1.5382 -0.7962    0
[2,]  0.5630  1.0877    0
[3,] -2.1012 -0.2914    0
                            PC1       PC2          PC3
Standard deviation     1.538189 0.7962252 2.482534e-17
Proportion of Variance 0.788680 0.2113200 0.000000e+00
Cumulative Proportion  0.788680 1.0000000 1.000000e+00
```

- `R` est identique à `cor(X)` (le facteur $N$ ou $N - 1$ se simplifie dans une corrélation).
- `eigen()` renvoie les colonnes 1 et 2 **de signe opposé** au cours : même axes, signes arbitraires.
- `prcomp(X, scale. = TRUE)` donne les **mêmes proportions** (78,9 % et 21,1 %) ; ses coordonnées `acp$x` valent celles du cours multipliées par $\sqrt{(N-1)/N} = \sqrt{2/3}$, parce que `prcomp` réduit avec `sd()` (division par $N - 1$).

## Synthèse : la chaîne complète

| Étape | Formule | En R |
|---|---|---|
| Centre de gravité | $g = \frac{1}{N} X^T \mathbf{1}_N$ | `colMeans(X)` |
| Centrage | $X_c = X - \mathbf{1}_N g^T$ | `scale(X, scale = FALSE)` |
| Inertie totale | $I_T = \frac{1}{N} \text{tr}(X_c^T X_c)$ | `sum(Xc^2) / N` |
| Covariance (ACP simple) | $\Sigma = \frac{1}{N} X_c^T X_c$ | `t(Xc) %*% Xc / N` (`cov()` divise par $N - 1$) |
| Réduction (ACP normée) | $Z = X_c D_\sigma^{-1}$ | `sweep(Xc, 2, sigma, "/")` |
| Corrélations | $R = \frac{1}{N} Z^T Z$ | `cor(X)` |
| Axes et inertie par axe | $R u = \lambda u$, $\sum \lambda = I_T$ | `eigen(R)` |
| Composantes principales | $Y = Z U$ | `Z %*% U` ou `prcomp(X, scale. = TRUE)$x` |
| Variance expliquée | $\lambda_k / \sum \lambda$ | `summary(prcomp(...))` |

## À retenir

- **Types de variables** : qualitative (nominale / ordinale) ou quantitative (discrète / continue) ; on décide en regardant les **modalités**.
- **Moyennes** : arithmétique (valeurs additives, même poids), pondérée (coefficients), géométrique (taux qui s'enchaînent), harmonique (vitesses sur une même distance). **H ≤ G ≤ A**.
- La **moyenne** est sensible aux valeurs extrêmes ; le **mode** et la **médiane** beaucoup moins. Le mode s'applique aussi aux variables qualitatives.
- **Médiane** : $x_{(N+1)/2}$ si $N$ impair, moyenne des deux valeurs centrales si $N$ pair. **Quartiles** : position $\lceil N/4 \rceil$ et $\lceil 3N/4 \rceil$. **IQ = Q3 − Q1** contient 50 % des données ; **étendue = max − min**.
- **Nuage** $X \in \mathbb{R}^{N \times p}$ (lignes = individus, colonnes = variables, poids $1/N$). **G** = vecteur des moyennes. **Inertie** = dispersion autour de G = somme des variances ; le centrage ne la change pas.
- **ACP** : diagonaliser $\Sigma$ (ou $R$ en ACP normée). **Vecteurs propres = axes**, **valeurs propres = inertie de chaque axe**, $\sum \lambda_k = I_T$ ($= p$ en ACP normée). **Composantes** $Y = X_c U$ (ou $Z U$). **Variance expliquée** = $\lambda_k / \sum \lambda$.
- En R, `var`, `sd` et `cov` divisent par **$N - 1$** ; le cours divise par **$N$**.

## Questions de révision

1. « Mention » (A.B, B, T.B) et « nombre d'enfants » : quel est le type de chaque variable ?
2. Un placement fait +10 %, +20 %, −10 %. Quel est le rendement annuel moyen ? Pourquoi pas la moyenne arithmétique ?
3. Un trajet : 100 km à 60 km/h puis 100 km à 120 km/h. Vitesse moyenne ? Quelle moyenne utiliser ?
4. Salaires 1 000 à 1 400 DT (pas de 100) puis on ajoute 10 000 DT. Nouvelle moyenne et nouvelle médiane ? Quelle erreur contient le cours ?
5. Donner le mode de 20, 25, 20, 30, 25 et de 8, 10, 12, 14.
6. Vérifier avec les deux conditions que 4 n'est pas la médiane de 1, 2, 3, 4, 5.
7. Calculer Q1, Q3 et IQ pour 10, 1, 8, 14, 10, 13, 10, 14, 1.
8. Calculer le centre de gravité et l'inertie de $X = \begin{pmatrix} 1 & 2 \\ 2 & 3 \\ 3 & 4 \end{pmatrix}$ avec la formule non centrée.
9. Pourquoi l'inertie ne change-t-elle pas quand on centre le nuage ?
10. Pour l'exercice d'application, donner les valeurs propres, les axes et la variance expliquée. Interpréter.
11. Dans l'ACP normée, pourquoi la somme des valeurs propres vaut-elle 3 ?
12. Quelle erreur contient $u_3$ dans le cours, et comment la détecter ?
13. Pourquoi `cov(X)` ne donne-t-il pas la même matrice que le calcul du cours ?

> [!question]- Réponses
> 1. Mention : **qualitative ordinale** (des mots qui s'ordonnent). Nombre d'enfants : **quantitative discrète** (valeurs isolées).
> 2. Moyenne **géométrique** des facteurs : $\sqrt[3]{1{,}1 \times 1{,}2 \times 0{,}9} \approx 1{,}0591$, soit **+5,91 % par an**. Les taux se **multiplient**, ils ne s'additionnent pas ; la moyenne arithmétique (+6,67 %) surestime.
> 3. Moyenne **harmonique** : $\frac{2}{1/60 + 1/120} = 80$ km/h (200 km en 2,5 h).
> 4. Moyenne $16\,000 / 6 \approx$ **2 666,67 DT** (le cours écrit 2 833,33, c'est faux) ; médiane $(1\,200 + 1\,300)/2 =$ **1 250 DT**.
> 5. 20, 25, 20, 30, 25 : **bimodale** (20 et 25). 8, 10, 12, 14 : **pas de mode**.
> 6. $\#\{x_i \leq 4\}/5 = 4/5 \geq 1/2$ ✓ mais $\#\{x_i \geq 4\}/5 = 2/5 < 1/2$ ✗ : la 2e condition échoue.
> 7. Série ordonnée 1, 1, 8, 10, 10, 10, 13, 14, 14. $\lceil 9/4 \rceil = 3$ → **Q1 = 8** ; $\lceil 27/4 \rceil = 7$ → **Q3 = 13** ; **IQ = 5**.
> 8. $g = (2, 3)$. $\text{tr}(X^T X) = 14 + 29 = 43$ ; $\mathbf{1}^T X X^T \mathbf{1} = 117$ ; $I_T = 43/3 - 117/9 = 4/3$.
> 9. L'inertie mesure les distances **au centre de gravité**. Centrer translate tous les points **et** G du même vecteur : les distances restent les mêmes.
> 10. $\lambda_1 = 4/3$, $\lambda_2 = 0$ ; axes $u_1 = (1, 1)/\sqrt{2}$ et $u_2 = (1, -1)/\sqrt{2}$ ; variance expliquée **100 %** et **0 %**. Les points sont alignés : $x_1$ et $x_2$ sont parfaitement corrélées positivement, un seul axe suffit.
> 11. La somme des valeurs propres est la **trace de R**, qui vaut $1 + 1 + 1 = 3$ : chaque variable réduite a une variance de 1, donc l'inertie totale vaut $p = 3$.
> 12. La composante du milieu est écrite **0** au lieu de **1**. On le détecte en calculant $R u_3$ : avec 0, le résultat n'est pas proportionnel à $u_3$ ; avec 1, on obtient bien $0{,}634\, u_3$.
> 13. `cov()` divise par $N - 1$ (estimateur sans biais) alors que le cours divise par $N$. Il faut multiplier par $(N - 1)/N$ pour retrouver le cours.
