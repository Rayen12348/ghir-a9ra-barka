---
date: 2026-12-29
ordre: 1
tags: [r, analyse-de-donnees, resume, statistique-descriptive, moyenne, mediane, quartiles, variance, covariance, correlation, regression, inertie, acp]
---
# Résumé — Chapitres I à III : statistique descriptive, nuage de points et ACP

Support : [[Chapitres I à III - Statistique descriptive, nuage de points et ACP.pdf]] (version corrigée de 23 pages, cours du 23/09, du 07/10 et du 04/11/2026) · la syntaxe R : [[Cheat sheet - R]] · s'entraîner : [[Examen - Analyse de données, chapitres I à III]]

Le cours avance en trois temps : **décrire une variable** (où sont les valeurs, sont-elles dispersées ?), **décrire un nuage de points** à plusieurs variables (centre, covariance, régression, inertie), puis **le résumer** sur quelques axes bien choisis : l'**ACP**.

```mermaid
flowchart LR
    A["Chap. I<br/>une variable"] --> A1["position<br/>moyennes, mode, médiane, quantiles"]
    A --> A2["dispersion<br/>étendue, IQ, boîte"]
    B["Chap. II<br/>N individus × p variables"] --> B1["centre de gravité g"]
    B1 --> B4["deux variables<br/>covariance, r, régression"]
    B4 --> B2["inertie totale I_T"]
    B2 --> B3["axes principaux<br/>valeurs et vecteurs propres"]
    C["Chap. III<br/>ACP normée"] --> C1["centrer, réduire : Z"]
    C1 --> C2["corrélations R"]
    C2 --> C3["composantes Y = Z U<br/>variance expliquée, cercle"]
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

*Pages 2 à 4*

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

### La moyenne est sensible aux valeurs extrêmes

*Page 4.* Salaires 1 000, 1 100, 1 200, 1 300, 1 400 DT : moyenne **1 200 DT**. On ajoute un 6e salaire de **10 000 DT** :

$$\bar{x} = \frac{6\,000 + 10\,000}{6} = \frac{16\,000}{6} \approx 2\,666{,}67 \text{ DT}$$

La moyenne est **sensible aux valeurs extrêmes** (*outliers*).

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

> [!tip] Quantile est le nom général
> Médiane, quartiles, déciles et centiles sont tous des quantiles. Avec $\alpha = 1/2$, on retrouve les deux conditions de la médiane.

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

La règle est donc l'**arrondi supérieur** : rang $\lceil N/4 \rceil$ pour $Q_1$, rang $\lceil 3N/4 \rceil$ pour $Q_3$.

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

> [!note] Colonne ou ligne ?
> Dans tout le cours, $g$ est une **colonne** et $g^T$ une **ligne**.

## 10. Deux variables : covariance, corrélation, régression

*Pages 9 à 12 (parties II et III du chapitre)*

### Variance et écart-type

| Mesure | Formule | À savoir |
|---|---|---|
| **Variance** | $V = \sigma^2 = \dfrac{1}{N} \sum (x_i - \bar{x})^2 = \dfrac{1}{N} \sum x_i^2 - \bar{x}^2$ | la 2e forme est plus rapide à la main : « moyenne des carrés moins carré de la moyenne » ; unité des données **au carré** |
| **Écart-type** | $\sigma = \sqrt{V}$ | **même unité** que les données |

**Exemple** : 8, 10, 12, 14, 16 avec $\bar{x} = 12$ : $V = \frac{16 + 4 + 0 + 4 + 16}{5} =$ **8** ; vérification $\frac{64 + 100 + 144 + 196 + 256}{5} - 144 = 152 - 144 = 8$. $\sigma = \sqrt{8} \approx$ **2,83**.

### Le coefficient d'asymétrie

$$\beta_1 = \frac{1}{N \sigma^3} \sum_{i=1}^{N} (x_i - \bar{x})^3$$

| Signe | Forme de la distribution |
|---|---|
| $\beta_1 = 0$ | **symétrique** |
| $\beta_1 > 0$ | étalée vers la **droite** : quelques valeurs très grandes |
| $\beta_1 < 0$ | étalée vers la **gauche** : quelques valeurs très petites |

**Exemple** : 2, 2, 3, 9 avec $\bar{x} = 4$ : $V = 8{,}5$, $\sigma \approx 2{,}915$, $\beta_1 = \frac{-8 - 8 - 1 + 125}{4 \times 8{,}5 \times 2{,}915} = \frac{108}{99{,}13} \approx$ **1,09**. La valeur 9 étire la distribution vers la droite.

### Covariance et coefficient de corrélation

$$\text{cov}(X, Y) = \frac{1}{N} \sum (x_i - \bar{x})(y_i - \bar{y}) = \overline{xy} - \bar{x}\,\bar{y}$$

$$r = \frac{\text{cov}(X, Y)}{\sigma_x \sigma_y}, \quad -1 \leq r \leq 1$$

| Covariance | Corrélation | Interprétation |
|---|---|---|
| $> 0$ | $0 < r < 1$ | X et Y varient dans le **même sens** |
| $< 0$ | $-1 < r < 0$ | X et Y varient en **sens opposés** |
| $= 0$ | $r = 0$ | **pas de relation linéaire** |
| | $r = 1$ ou $r = -1$ | relation linéaire **parfaite** |

Plus $r$ est proche de 1 ou de −1, plus la relation linéaire est **forte**. Le signe donne le **sens**, la valeur donne la **force**.

### La droite de régression

$$\hat{Y} = a X + b \qquad a = \frac{\text{cov}(X, Y)}{V(X)} = r\,\frac{\sigma_y}{\sigma_x} \qquad b = \bar{y} - a\,\bar{x}$$

$X$ est la variable **explicative**, $Y$ la variable **à expliquer**, $a$ la **pente**, $b$ l'**ordonnée à l'origine**. La droite passe **toujours** par $G(\bar{x}, \bar{y})$.

### L'exemple complet du cours (page 12)

Heures de révision $x$ et note $y$ de cinq étudiants :

| $x_i$ | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| $y_i$ | 8 | 10 | 11 | 14 | 17 |

1. **Moyennes** : $\bar{x} = 3$, $\bar{y} = 12$.
2. **Variances** : $V(X) = \frac{4 + 1 + 0 + 1 + 4}{5} = 2$, $V(Y) = \frac{16 + 4 + 1 + 4 + 25}{5} = 10$.
3. **Covariance** : $\frac{(-2)(-4) + (-1)(-2) + 0(-1) + 1 \times 2 + 2 \times 5}{5} = \frac{22}{5} =$ **4,4**.
4. **Corrélation** : $r = \frac{4{,}4}{\sqrt{2} \times \sqrt{10}} \approx$ **0,98** : positive et très forte.
5. **Régression** : $a = \frac{4{,}4}{2} = 2{,}2$ et $b = 12 - 2{,}2 \times 3 = 5{,}4$, donc $\hat{Y} = 2{,}2\,X + 5{,}4$.
6. **Prédiction** : pour 4,5 heures, $2{,}2 \times 4{,}5 + 5{,}4 =$ **15,3**.

![[r-regression.png]]

*À gauche : les cinq points tombent dans les zones où les deux écarts ont le même signe, ou sur la limite. Les produits sont donc positifs ou nuls, et la covariance aussi est positive. À droite : la droite passe par G.*

> [!definition] Matrice de covariance
> $$\Sigma = \begin{pmatrix} V(X) & \text{cov}(X, Y) \\ \text{cov}(X, Y) & V(Y) \end{pmatrix} = \begin{pmatrix} 2 & 4{,}4 \\ 4{,}4 & 10 \end{pmatrix}$$
> Elle est **symétrique**, avec les **variances sur la diagonale**, car $\text{cov}(X, X) = V(X)$ et $\text{cov}(X, Y) = \text{cov}(Y, X)$. Avec les données centrées, on l'obtient en un seul calcul : $\Sigma = \frac{1}{N} X_c^T X_c$.

### En R

*Complément : code exécuté avec R 4.6, sorties réelles.*

```r
# bivariee.R — covariance, corrélation, régression
x <- 1:5; y <- c(8, 10, 11, 14, 17)
V <- function(z) mean((z - mean(z))^2)      # variance du cours (divisée par N)
c(V(x), V(y))
mean((x - mean(x)) * (y - mean(y)))         # covariance du cours
cor(x, y)                                   # corrélation : N ou N - 1, même résultat
reg <- lm(y ~ x)                            # régression de y en fonction de x
coef(reg)                                   # b, puis a
predict(reg, data.frame(x = 4.5))
z <- c(2, 2, 3, 9)
mean((z - mean(z))^3) / V(z)^1.5            # coefficient d'asymétrie
var(x)                                      # attention : R divise par N - 1
```

```text
[1]  2 10
[1] 4.4
[1] 0.9838699
(Intercept)           x 
        5.4         2.2 
   1 
15.3 
[1] 1.08952
[1] 2.5
```

## 11. L'inertie totale

*Pages 13 et 14*

> [!definition] Inertie totale
> La **dispersion du nuage autour de G** : la moyenne des carrés des distances des points à G.
> $$I_T = \frac{1}{N} \sum_{i=1}^{N} \lVert x_i - g \rVert^2 = \frac{1}{N} \sum_{i=1}^{N} \sum_{j=1}^{p} (x_{ij} - g_j)^2$$

| Forme matricielle | Formule |
|---|---|
| nuage **non centré** | $I_T = \dfrac{1}{N} \text{tr}(X^T X) - \dfrac{1}{N^2} \mathbf{1}_N^T X X^T \mathbf{1}_N$ |
| nuage **centré** | $I_T = \dfrac{1}{N} \text{tr}(X_c^T X_c) = \dfrac{1}{N} \text{tr}(X_c X_c^T)$, avec $X_c = X - \mathbf{1}_N g^T$ |

**Le calcul du cours** pour $X = \begin{pmatrix} 1 & 2 \\ 2 & 3 \\ 3 & 4 \end{pmatrix}$ :

1. **Non centré** : $X^T X = \begin{pmatrix} 14 & 20 \\ 20 & 29 \end{pmatrix}$, $\text{tr} = 43$ ; $X X^T = \begin{pmatrix} 5 & 8 & 11 \\ 8 & 13 & 18 \\ 11 & 18 & 25 \end{pmatrix}$, $\mathbf{1}_3^T X X^T \mathbf{1}_3 = 117$ (somme de tous les termes). $I_T = \frac{43}{3} - \frac{117}{9} = 14{,}33 - 13 = \frac{4}{3} \approx$ **1,33**.
2. **Centré** : $X_c = \begin{pmatrix} -1 & -1 \\ 0 & 0 \\ 1 & 1 \end{pmatrix}$, $X_c^T X_c = \begin{pmatrix} 2 & 2 \\ 2 & 2 \end{pmatrix}$, $I_T = \frac{2 + 2}{3} = \frac{4}{3}$.

| | Sans centrage | Avec centrage |
|---|---|---|
| Points | (1, 2) (2, 3) (3, 4) | (−1, −1) (0, 0) (1, 1) |
| Centre de gravité | (2, 3) | (0, 0) |
| Inertie | 1,33, mesurée autour de (2, 3) | 1,33 : **même dispersion**, ramenée à l'origine |

> [!tip] Inertie = somme des variances = trace de $\Sigma$ (page 14)
> $\frac{1}{N} \text{tr}(X_c^T X_c)$ additionne les variances des $p$ variables (calculées en divisant par $N$). Ici $V(x_1) = V(x_2) = \frac{1 + 0 + 1}{3} = \frac{2}{3}$, et $\frac{2}{3} + \frac{2}{3} = \frac{4}{3}$. **Centrer ne change pas l'inertie** : on déplace le nuage, on ne le déforme pas. Pour les cinq étudiants : $I_T = 2 + 10 = 12$, la **trace** de $\Sigma$.

## 12. Les axes principaux

*Pages 14 à 19*

L'idée de l'ACP (**Analyse en Composantes Principales**) : trouver les **directions** dans lesquelles le nuage s'étale le plus. Elles sont données par la **matrice de covariance**

$$\Sigma = C = \frac{1}{N} X_c^T X_c \in \mathbb{R}^{p \times p}$$

- ses **vecteurs propres** $u_k$ sont les **axes principaux** ;
- ses **valeurs propres** $\lambda_k$ sont l'**inertie portée par chaque axe**, et $\sum_k \lambda_k = I_T$.

### Exemple 4 × 3 (page 15)

| | $X_1$ | $X_2$ | $X_3$ |
|---|---|---|---|
| Ind 1 | 1 | 2 | 3 |
| Ind 2 | 2 | 3 | 4 |
| Ind 3 | 3 | 2 | 1 |
| Ind 4 | 4 | 3 | 2 |

$g = (2{,}5 ; 2{,}5 ; 2{,}5)$, $X_c = \begin{pmatrix} -1{,}5 & -0{,}5 & 0{,}5 \\ -0{,}5 & 0{,}5 & 1{,}5 \\ 0{,}5 & -0{,}5 & -1{,}5 \\ 1{,}5 & 0{,}5 & -0{,}5 \end{pmatrix}$ et $I_T = \frac{11}{4} =$ **2,75**.

$$\Sigma = \frac{1}{4} X_c^T X_c = \begin{pmatrix} 1{,}25 & 0{,}25 & -0{,}75 \\ 0{,}25 & 0{,}25 & 0{,}25 \\ -0{,}75 & 0{,}25 & 1{,}25 \end{pmatrix}$$

| Axe | Valeur propre | Vecteur propre normalisé | Variance expliquée |
|---|---|---|---|
| 1 | $\lambda_1 = 2$ | $\hat{u}_1 = \frac{1}{\sqrt{2}}(1, 0, -1)^T$ | **72,73 %** |
| 2 | $\lambda_2 = 0{,}75$ | $\hat{u}_2 = \frac{1}{\sqrt{3}}(1, 1, 1)^T$ | **27,27 %** |
| 3 | $\lambda_3 = 0$ | $\hat{u}_3 = \frac{1}{\sqrt{6}}(1, -2, 1)^T$ | 0 % |

Vérification : $2 + 0{,}75 + 0 = 2{,}75 = I_T$. *Complément : $\lambda_3 = 0$ veut dire que les 4 points sont dans un **plan**.*

### Exercice d'application, étape par étape (pages 16 à 19)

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

### Le cercle des corrélations (pages 18 et 19)

Chaque **variable** est représentée par une **flèche**. Ses coordonnées sont ses corrélations avec les axes :

$$\text{corr}(X_j, \text{axe } k) = \frac{\sqrt{\lambda_k}\; \hat{u}_{jk}}{\sigma_j}$$

Ici $\lambda_1 = \frac{4}{3}$, $\hat{u}_{11} = \hat{u}_{21} = \frac{1}{\sqrt{2}}$ et $\sigma_1 = \sigma_2 = \sqrt{\frac{2}{3}}$, donc $\text{corr}(X_1, \text{axe 1}) = \text{corr}(X_2, \text{axe 1}) = \frac{\sqrt{4/3} \times 1/\sqrt{2}}{\sqrt{2/3}} =$ **1**. Les deux flèches sont **confondues**, sur l'axe 1, et touchent le cercle.

| Ce qu'on voit | Ce qu'on en conclut |
|---|---|
| flèche qui touche presque le cercle | variable **bien représentée** par les deux axes |
| deux flèches proches | corrélation **positive** |
| flèches perpendiculaires | **pas** de corrélation linéaire |
| flèches opposées | corrélation **négative** |

*Le tableau de lecture est un complément ; il vaut pour des flèches proches du cercle.*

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

*Pages 20 à 23.* Quand les variables n'ont pas la même unité ou la même dispersion, on les **réduit** (divise par l'écart-type) avant l'ACP : chaque variable compte alors autant. L'ACP se fait sur la **matrice des corrélations**.

```mermaid
flowchart LR
    E1["E1 Tableau X<br/>N × p"] --> E2["E2 Centrer, réduire<br/>Z = Xc · Dσ⁻¹"]
    E2 --> E3["E3 Corrélations<br/>R = Zᵀ Z / N"]
    E3 --> E4["E4 Valeurs propres<br/>det(R − λI) = 0"]
    E4 --> E5["E5 Vecteurs propres<br/>(R − λI) u = 0"]
    E5 --> E6["E6 Normaliser<br/>U = [û₁ | û₂ | û₃]"]
    E6 --> E7["E7 Composantes<br/>Y = Z · U"]
    E7 --> E8["E8 Variance<br/>expliquée"]
    E8 --> E9["E9 Cercle des<br/>corrélations"]
    E9 --> E10["E10 Interpréter"]
```

## 13. E1 et E2 : tableau, centrage et réduction

$$X = \begin{pmatrix} 2 & 4 & 1 \\ 4 & 2 & 3 \\ 6 & 6 & 5 \end{pmatrix} \qquad N = 3 \text{ individus},\ p = 3 \text{ variables}$$

**Moyennes** : $\bar{x}_1 = 4$, $\bar{x}_2 = 4$, $\bar{x}_3 = 3$, donc $g = (4, 4, 3)$ et

$$X_c = X - \mathbf{1}_3 g^T = \begin{pmatrix} -2 & 0 & -2 \\ 0 & -2 & 0 \\ 2 & 2 & 2 \end{pmatrix}$$

**Variances et écarts-types** (divisés par $N$) :

$$V_j = \sigma_j^2 = \frac{1}{N} \sum_{i=1}^{N} (x_{ij} - \bar{x}_j)^2 \qquad V_1 = \frac{4 + 0 + 4}{3} = \frac{8}{3} \qquad \sigma_1 = \sigma_2 = \sigma_3 = \sqrt{\tfrac{8}{3}} = \frac{2\sqrt{6}}{3} \approx 1{,}633$$

**Réduction** : $z_{ij} = \dfrac{x_{ij} - \bar{x}_j}{\sigma_j}$, soit $Z = X_c D_\sigma^{-1}$ avec $D_\sigma = \frac{2\sqrt{6}}{3} I_3$ et $D_\sigma^{-1} = \frac{\sqrt{6}}{4} I_3$ :

$$Z = \frac{\sqrt{6}}{4} X_c = \begin{pmatrix} -\frac{\sqrt{6}}{2} & 0 & -\frac{\sqrt{6}}{2} \\ 0 & -\frac{\sqrt{6}}{2} & 0 \\ \frac{\sqrt{6}}{2} & \frac{\sqrt{6}}{2} & \frac{\sqrt{6}}{2} \end{pmatrix} \approx \begin{pmatrix} -1{,}225 & 0 & -1{,}225 \\ 0 & -1{,}225 & 0 \\ 1{,}225 & 1{,}225 & 1{,}225 \end{pmatrix}$$

Chaque colonne de $Z$ a une moyenne 0 et une variance 1.

## 14. E3 : la matrice des corrélations

$$R = \frac{1}{N} Z^T Z = \frac{1}{3} \left(\frac{\sqrt{6}}{2}\right)^2 \begin{pmatrix} 2 & 1 & 2 \\ 1 & 2 & 1 \\ 2 & 1 & 2 \end{pmatrix} = \frac{1}{2} \begin{pmatrix} 2 & 1 & 2 \\ 1 & 2 & 1 \\ 2 & 1 & 2 \end{pmatrix} = \begin{pmatrix} 1 & 0{,}5 & 1 \\ 0{,}5 & 1 & 0{,}5 \\ 1 & 0{,}5 & 1 \end{pmatrix}$$

- La **diagonale vaut 1** : chaque variable est parfaitement corrélée avec elle-même.
- $r(X_1, X_3) = 1$ : $X_1$ et $X_3$ varient **exactement ensemble** ($X_3 = X_1 - 1$ ici).
- $r(X_1, X_2) = r(X_2, X_3) = 0{,}5$ : corrélation positive moyenne.

> [!important] Une corrélation nulle
> Elle veut dire que les deux variables ne sont **pas corrélées linéairement**. Elles peuvent rester liées autrement, par exemple par $y = x^2$ (page 21).

## 15. E4 : les valeurs propres

On résout $\det(R - \lambda I_3) = 0$ :

$$\begin{vmatrix} 1 - \lambda & \frac{1}{2} & 1 \\ \frac{1}{2} & 1 - \lambda & \frac{1}{2} \\ 1 & \frac{1}{2} & 1 - \lambda \end{vmatrix} \overset{C_1 \leftarrow C_1 - C_3}{=} \begin{vmatrix} -\lambda & \frac{1}{2} & 1 \\ 0 & 1 - \lambda & \frac{1}{2} \\ \lambda & \frac{1}{2} & 1 - \lambda \end{vmatrix} \overset{L_3 \leftarrow L_3 + L_1}{=} \begin{vmatrix} -\lambda & \frac{1}{2} & 1 \\ 0 & 1 - \lambda & \frac{1}{2} \\ 0 & 1 & 2 - \lambda \end{vmatrix}$$

$$= -\lambda\left[(1 - \lambda)(2 - \lambda) - \frac{1}{2}\right] = -\lambda\left(\lambda^2 - 3\lambda + \frac{3}{2}\right) = 0$$

$$\lambda = 0 \qquad \lambda = \frac{3 + \sqrt{3}}{2} \approx 2{,}366 \qquad \lambda = \frac{3 - \sqrt{3}}{2} \approx 0{,}634$$

On les range dans l'ordre décroissant : $\lambda_1 = \frac{3 + \sqrt{3}}{2} \approx 2{,}366$, $\lambda_2 = \frac{3 - \sqrt{3}}{2} \approx 0{,}634$, $\lambda_3 = 0$. En R : `eigen()`.

> [!tip] Vérification rapide
> La **somme des valeurs propres = trace de $R$ = $p$** : $2{,}366 + 0{,}634 + 0 = 3$ ✓. En ACP normée, l'inertie totale vaut toujours $p$ (chaque variable réduite apporte une variance de 1).

## 16. E5 et E6 : vecteurs propres et normalisation

On résout $(R - \lambda I) u = 0$ pour chaque valeur propre.

- **$\lambda_3 = 0$** : $x + \frac{1}{2}y + z = 0$ et $\frac{1}{2}x + y + \frac{1}{2}z = 0$ donnent $y = 0$, $z = -x$ → $u_3 = (1, 0, -1)^T$.
- **$\lambda_1$ et $\lambda_2$** : la 1re et la 3e ligne donnent $z = x$, la 2e donne $x = (\lambda - 1)\,y$. On choisit $y = 1$ :
  $u_1 = \left(\frac{1 + \sqrt{3}}{2}, 1, \frac{1 + \sqrt{3}}{2}\right)^T$ et $u_2 = \left(\frac{1 - \sqrt{3}}{2}, 1, \frac{1 - \sqrt{3}}{2}\right)^T$.

> [!tip] Vérifier un vecteur propre
> On calcule $R u$ : on doit retrouver $\lambda u$. Un seul chiffre mal recopié et l'égalité tombe.

**Normalisation** $\hat{u}_k = u_k / \lVert u_k \rVert$, avec $\lVert u_1 \rVert \approx 2{,}175$, $\lVert u_2 \rVert \approx 1{,}126$ et $\lVert u_3 \rVert = \sqrt{2}$ :

$$U = [\hat{u}_1 \mid \hat{u}_2 \mid \hat{u}_3] = \begin{pmatrix} 0{,}628 & -0{,}325 & 0{,}707 \\ 0{,}460 & 0{,}888 & 0 \\ 0{,}628 & -0{,}325 & -0{,}707 \end{pmatrix}$$

## 17. E7 à E10 : composantes, variance expliquée, cercle, interprétation

*Page 23. Calculs vérifiés avec R.*

**E7, les composantes principales** :

$$Y = Z U \approx \begin{pmatrix} -1{,}538 & 0{,}796 & 0 \\ -0{,}563 & -1{,}088 & 0 \\ 2{,}101 & 0{,}291 & 0 \end{pmatrix}$$

**E8, la variance expliquée** ($\lambda_k / p$) :

| Axe | Valeur propre | Variance expliquée | Cumul |
|---|---|---|---|
| 1 | 2,366 | $2{,}366 / 3 =$ **78,87 %** | 78,87 % |
| 2 | 0,634 | **21,13 %** | 100 % |
| 3 | 0 | 0 % | 100 % |

On garde **deux axes** : le plan qu'ils forment contient toute l'information (la 3e colonne de $Y$ est nulle).

**E9, le cercle des corrélations.** Les données sont réduites, donc $\sigma_j = 1$ et la formule devient $\text{corr}(X_j, \text{axe } k) = \sqrt{\lambda_k}\; \hat{u}_{jk}$ :

| Variable | Axe 1 | Axe 2 |
|---|---|---|
| $X_1$ | 0,966 | −0,259 |
| $X_2$ | 0,707 | 0,707 |
| $X_3$ | 0,966 | −0,259 |

**E10, l'interprétation** :

- **Axe 1** : les trois variables ont des corrélations **positives** avec lui (effet de taille). Il oppose l'individu 3, qui a les plus grandes valeurs, aux individus 1 et 2.
- **Axe 2** : il **oppose** $X_2$ à $X_1$ et $X_3$. L'individu 2, qui a la plus petite valeur de $X_2$, est tout en bas.
- $X_1$ et $X_3$ ont une corrélation de **1** : leurs flèches sont **confondues**, elles donnent la même information.

![[r-acp.png]]

*Les trois figures avec R : l'éboulis des valeurs propres, le plan des individus et le cercle des corrélations.*

### En R

```r
# acp.R — chapitre III : ACP normée sur le tableau 3 x 3
X <- matrix(c(2, 4, 6,
              4, 2, 6,
              1, 3, 5), ncol = 3)        # colonne X3 = (1, 3, 5)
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
| Corrélation de deux variables | $r = \text{cov}(X, Y) / (\sigma_x \sigma_y)$ | `cor(x, y)` |
| Droite de régression | $a = \text{cov}(X, Y) / V(X)$, $b = \bar{y} - a \bar{x}$ | `lm(y ~ x)` |
| Inertie totale | $I_T = \frac{1}{N} \text{tr}(X_c^T X_c)$ | `sum(Xc^2) / N` |
| Covariance (ACP simple) | $\Sigma = \frac{1}{N} X_c^T X_c$ | `t(Xc) %*% Xc / N` (`cov()` divise par $N - 1$) |
| Réduction (ACP normée) | $Z = X_c D_\sigma^{-1}$ | `sweep(Xc, 2, sigma, "/")` |
| Corrélations | $R = \frac{1}{N} Z^T Z$ | `cor(X)` |
| Axes et inertie par axe | $R u = \lambda u$, $\sum \lambda = I_T$ | `eigen(R)` |
| Composantes principales | $Y = Z U$ | `Z %*% U` ou `prcomp(X, scale. = TRUE)$x` |
| Variance expliquée | $\lambda_k / \sum \lambda$ | `summary(prcomp(...))` |
| Cercle des corrélations | $\sqrt{\lambda_k}\; \hat{u}_{jk} / \sigma_j$ | `cor(X, Y)` |

## À retenir

- **Types de variables** : qualitative (nominale / ordinale) ou quantitative (discrète / continue) ; on décide en regardant les **modalités**.
- **Moyennes** : arithmétique (valeurs additives, même poids), pondérée (coefficients), géométrique (taux qui s'enchaînent), harmonique (vitesses sur une même distance). **H ≤ G ≤ A**.
- La **moyenne** est sensible aux valeurs extrêmes ; le **mode** et la **médiane** beaucoup moins. Le mode s'applique aussi aux variables qualitatives.
- **Médiane** : $x_{(N+1)/2}$ si $N$ impair, moyenne des deux valeurs centrales si $N$ pair. **Quartiles** : position $\lceil N/4 \rceil$ et $\lceil 3N/4 \rceil$. **IQ = Q3 − Q1** contient 50 % des données ; **étendue = max − min**.
- **Variance** = moyenne des carrés moins carré de la moyenne ; **écart-type** $= \sqrt{V}$ ; $\beta_1 > 0$ : étalée à droite.
- **Covariance** : son signe donne le sens. **Corrélation** $r = \text{cov} / (\sigma_x \sigma_y)$, entre −1 et 1 : elle donne la force. **Régression** : $a = \text{cov} / V(X)$, $b = \bar{y} - a\bar{x}$, et la droite passe par **G**.
- **Nuage** $X \in \mathbb{R}^{N \times p}$ (lignes = individus, colonnes = variables, poids $1/N$). **G** = vecteur des moyennes. **Inertie** = dispersion autour de G = somme des variances ; le centrage ne la change pas.
- **ACP** : diagonaliser $\Sigma$ (ou $R$ en ACP normée). **Vecteurs propres = axes**, **valeurs propres = inertie de chaque axe**, $\sum \lambda_k = I_T$ ($= p$ en ACP normée). **Composantes** $Y = X_c U$ (ou $Z U$). **Variance expliquée** = $\lambda_k / \sum \lambda$. **Cercle** : flèches proches = variables corrélées.
- En R, `var`, `sd` et `cov` divisent par **$N - 1$** ; le cours divise par **$N$**.

## Questions de révision

1. « Mention » (A.B, B, T.B) et « nombre d'enfants » : quel est le type de chaque variable ?
2. Un placement fait +10 %, +20 %, −10 %. Quel est le rendement annuel moyen ? Pourquoi pas la moyenne arithmétique ?
3. Un trajet : 100 km à 60 km/h puis 100 km à 120 km/h. Vitesse moyenne ? Quelle moyenne utiliser ?
4. Salaires 1 000 à 1 400 DT (pas de 100) puis on ajoute 10 000 DT. Nouvelle moyenne et nouvelle médiane ? Laquelle résiste ?
5. Donner le mode de 20, 25, 20, 30, 25 et de 8, 10, 12, 14.
6. Vérifier avec les deux conditions que 4 n'est pas la médiane de 1, 2, 3, 4, 5.
7. Calculer Q1, Q3 et IQ pour 10, 1, 8, 14, 10, 13, 10, 14, 1.
8. Calculer le centre de gravité et l'inertie de $X = \begin{pmatrix} 1 & 2 \\ 2 & 3 \\ 3 & 4 \end{pmatrix}$ avec la formule non centrée.
9. Pourquoi l'inertie ne change-t-elle pas quand on centre le nuage ?
10. Pour l'exercice d'application, donner les valeurs propres, les axes et la variance expliquée. Interpréter.
11. Dans l'ACP normée, pourquoi la somme des valeurs propres vaut-elle 3 ?
12. Comment vérifier que $u_2 = \left(\frac{1 - \sqrt{3}}{2}, 1, \frac{1 - \sqrt{3}}{2}\right)$ est bien un vecteur propre de $R$ ?
13. Pourquoi `cov(X)` ne donne-t-il pas la même matrice que le calcul du cours ?
14. Heures de révision 2, 4, 6, 8, 10 et nombre de fautes 17, 15, 12, 9, 7. Calculer la covariance, $r$, la droite de régression, et prédire les fautes après 7 heures.
15. Le coefficient d'asymétrie d'une série de salaires vaut 1,8. Que dire de sa forme ?
16. Sur un cercle des corrélations, que veulent dire deux flèches confondues ? deux flèches perpendiculaires ?

> [!question]- Réponses
> 1. Mention : **qualitative ordinale** (des mots qui s'ordonnent). Nombre d'enfants : **quantitative discrète** (valeurs isolées).
> 2. Moyenne **géométrique** des facteurs : $\sqrt[3]{1{,}1 \times 1{,}2 \times 0{,}9} \approx 1{,}0591$, soit **+5,91 % par an**. Les taux se **multiplient**, ils ne s'additionnent pas ; la moyenne arithmétique (+6,67 %) surestime.
> 3. Moyenne **harmonique** : $\frac{2}{1/60 + 1/120} = 80$ km/h (200 km en 2,5 h).
> 4. Moyenne $16\,000 / 6 \approx$ **2 666,67 DT** ; médiane $(1\,200 + 1\,300)/2 =$ **1 250 DT**. La **médiane** résiste à la valeur extrême.
> 5. 20, 25, 20, 30, 25 : **bimodale** (20 et 25). 8, 10, 12, 14 : **pas de mode**.
> 6. $\#\{x_i \leq 4\}/5 = 4/5 \geq 1/2$ ✓ mais $\#\{x_i \geq 4\}/5 = 2/5 < 1/2$ ✗ : la 2e condition échoue.
> 7. Série ordonnée 1, 1, 8, 10, 10, 10, 13, 14, 14. $\lceil 9/4 \rceil = 3$ → **Q1 = 8** ; $\lceil 27/4 \rceil = 7$ → **Q3 = 13** ; **IQ = 5**.
> 8. $g = (2, 3)$. $\text{tr}(X^T X) = 14 + 29 = 43$ ; $\mathbf{1}^T X X^T \mathbf{1} = 117$ ; $I_T = 43/3 - 117/9 = 4/3$.
> 9. L'inertie mesure les distances **au centre de gravité**. Centrer translate tous les points **et** G du même vecteur : les distances restent les mêmes.
> 10. $\lambda_1 = 4/3$, $\lambda_2 = 0$ ; axes $u_1 = (1, 1)/\sqrt{2}$ et $u_2 = (1, -1)/\sqrt{2}$ ; variance expliquée **100 %** et **0 %**. Les points sont alignés : $x_1$ et $x_2$ sont parfaitement corrélées positivement, un seul axe suffit.
> 11. La somme des valeurs propres est la **trace de R**, qui vaut $1 + 1 + 1 = 3$ : chaque variable réduite a une variance de 1, donc l'inertie totale vaut $p = 3$.
> 12. On calcule $R u_2$ et on doit retrouver $\lambda_2 u_2 \approx 0{,}634\, u_2$. Pour la 2e ligne : $\frac{1}{2}x + y + \frac{1}{2}z = x + 1 = \frac{3 - \sqrt{3}}{2} = \lambda_2 \times 1$, c'est juste.
> 13. `cov()` divise par $N - 1$ (estimateur sans biais) alors que le cours divise par $N$. Il faut multiplier par $(N - 1)/N$ pour retrouver le cours.
> 14. $\bar{x} = 6$, $\bar{y} = 12$, $V(X) = 8$, $V(Y) = \frac{25 + 9 + 0 + 9 + 25}{5} = 13{,}6$. $\text{cov} = \frac{-20 - 6 + 0 - 6 - 20}{5} =$ **−10,4** ; $r = \frac{-10{,}4}{\sqrt{8 \times 13{,}6}} \approx$ **−0,997** : négative et très forte. $a = -10{,}4 / 8 = -1{,}3$, $b = 12 + 1{,}3 \times 6 = 19{,}8$, donc $\hat{Y} = -1{,}3\,X + 19{,}8$. Après 7 heures : **10,7** fautes.
> 15. $\beta_1 > 0$ : elle est étalée vers la **droite**, quelques salaires très grands tirent la moyenne vers le haut.
> 16. Confondues : corrélation de **1**, les variables donnent la même information. Perpendiculaires : **pas de corrélation linéaire** (si les flèches sont proches du cercle).
