---
date: 2026-12-19
ordre: 5
tags: [machine-learning, resume, vision, descripteur, hog, lbp, gradient, texture]
---
# Résumé — Reconnaissance de forme : les descripteurs HOG et LBP

Support : [[Descripteurs d'images - HOG et LBP.pdf]] (23 diapositives, « Reconnaissance de forme avec le Machine Learning ») · Dr. Ing. Ones Sidhom · précédent : [[Résumé - Chapitre 4 - Arbres de décision et forêts aléatoires]] · s'entraîner : [[Examen - Descripteurs d'images - HOG et LBP]]

Un SVM ou une forêt aléatoire attend un **vecteur de caractéristiques**. Pour une image, le plus simple serait de donner les pixels, mais ils réagissent à la lumière et au moindre décalage. Un **descripteur** transforme l'image en un vecteur plus utile : **HOG** décrit la **forme** (directions des contours), **LBP** décrit la **texture** (motifs clair / sombre autour de chaque pixel).

```mermaid
flowchart LR
    A["1 Acquisition<br/>caméra, scanner, base"] --> B["2 Prétraitement<br/>niveaux de gris, taille, contraste"]
    B --> C["3 Descripteur<br/>HOG, LBP ou combinaison"]
    C --> D["4 Apprentissage<br/>SVM, forêt, régression"]
    D --> E["5 Évaluation<br/>métriques, généralisation"]
```

*La chaîne complète de reconnaissance (diapositive 4). Ce cours porte sur l'étape 3.*

## 1. Pourquoi ne pas donner directement les pixels au modèle ?

*Diapositives 2 et 3*

C'est mathématiquement possible : une image 100 × 100 en niveaux de gris devient un vecteur de **10 000** valeurs qu'on donne à un SVM, un k-NN ou une forêt. Mais quatre problèmes apparaissent :

| Problème | Exemple du cours | Conséquence |
|---|---|---|
| **Dimension** | 224 × 224 = **50 176** valeurs en gris ; 224 × 224 × 3 = **150 528** en RGB | espace énorme, calcul coûteux, **risque de surapprentissage** |
| **Éclairage** | même objet : $X_A = [40, 50, 60, 180, 200]$, $X_B = [80, 100, 120, 230, 250]$ | $X_A \neq X_B$ alors que objet A = objet B |
| **Translation** | le même carré décalé de quelques pixels | $X_1 \neq X_2$ alors que forme 1 = forme 2 |
| **Structure** | les pixels disent « pixel n°45 = 87 », pas « contour de l'œil » | reconnaître ≠ mémoriser des intensités |

> [!definition] Descripteur (*feature extraction*)
> Transformation de l'image en informations **plus utiles pour la reconnaissance**. C'est un **contrat entre l'image et le modèle** : assez **compact** pour apprendre avec peu de données, assez **riche** pour séparer les classes.

### Les familles de descripteurs

*Diapositive 5*

| Famille | Exemples | Ce qu'elle décrit | Applications |
|---|---|---|---|
| **Forme / contours / points clés** | **HOG**, SIFT, ORB | géométrie locale : contours, orientations, points distinctifs | silhouettes, piétons, visages |
| **Texture** | **LBP**, Gabor, Haralick | motifs locaux, variations répétitives d'intensité | peau, matériaux, micro-motifs |
| **Couleur** | histogrammes HSV / Lab | distribution des couleurs | scènes, objets colorés, segmentation |
| **Fréquence** | FFT, ondelettes | variations lentes ou rapides à différentes échelles | périodicité, défauts, bruit |
| **Apprentissage profond** | CNN, Vision Transformer | caractéristiques **apprises automatiquement** | reconnaissance complexe à grande échelle |
| **Fusion** | HOG + LBP + couleur… | combine des informations complémentaires | améliorer la séparabilité entre classes |

## 2. HOG : l'idée

*Diapositives 6 et 7*

> [!definition] HOG (*Histogram of Oriented Gradients*)
> Décrit la **forme locale** par la **distribution des directions de contour**. Au lieu de demander « quelle est la valeur exacte de chaque pixel ? », HOG demande : « **dans cette petite région, quelles sont les directions dominantes des changements d'intensité ?** »

> [!important] L'idée directrice (diapositive 6)
> Le **pixel** décrit une intensité. Le **gradient** décrit un changement. L'**histogramme** décrit la forme locale. L'**ensemble des histogrammes** décrit la structure globale de l'objet.

Deux images peuvent avoir des pixels différents mais une **géométrie de contours similaire** : c'est ce que HOG capture.

## 3. Étape 1 : le gradient de chaque pixel

*Diapositives 7 à 9*

Le **gradient** répond à deux questions : dans **quelle direction** l'intensité change, et **à quel point**.

$$G_x = I(x+1, y) - I(x-1, y) \qquad\qquad G_y = I(x, y+1) - I(x, y-1)$$

- $G_x$ : changement **horizontal** (voisin de droite moins voisin de gauche) ;
- $G_y$ : changement **vertical**.

> [!exemple] Exemples des diapositives 7 et 8
> - Ligne 20, 22, 25, 28 | 220, 225, 230 : entre 28 et 220, le changement est énorme → **contour probable**.
> - Pixel central 20, à gauche 20, à droite 200 : $G_x = 200 - 20 = 180$ → très grand changement horizontal, **bord probable**.
> - $G_x = 3$, $G_y = 4$ : $M = \sqrt{3^2 + 4^2} = 5$ (Pythagore).

À partir de $G_x$ et $G_y$, chaque pixel reçoit **deux valeurs** :

| Valeur | Formule | Sens |
|---|---|---|
| **Magnitude** | $M = \sqrt{G_x^2 + G_y^2}$ | **force** du contour : petite → zone uniforme, grande → contour fort |
| **Orientation** | $\theta = \arctan\left(\dfrac{G_y}{G_x}\right)$, en pratique `atan2(Gy, Gx)` | **direction** du changement : 0° vers la droite, 45° haut-droite, 90° vers le haut, 135° haut-gauche |

> [!important] Gradient ≠ contour
> Le gradient est **perpendiculaire au contour**. Un bord **vertical** (noir | blanc) donne un gradient **horizontal** (→).

> [!tip]- Complément : pourquoi `atan2` et pas `arctan` ?
> $\arctan(G_y / G_x)$ échoue si $G_x = 0$ (division par zéro) et ne distingue pas $(3, 4)$ de $(-3, -4)$. `atan2(Gy, Gx)` utilise les deux signes et renvoie le bon angle sur tout le cercle. Pour $(G_x, G_y) = (3, 4)$ : $\theta \approx 53{,}13°$.

![[ml-hog-gradients.png]]

*Complément, hors diapositives : les formules de la diapositive 7 appliquées à une image de test de scikit-image (comme la diapositive 9). Les zones uniformes (fond, joues) deviennent noires, les contours (cheveux, sourire, col) s'allument.*

## 4. Étape 2 : les cellules

*Diapositive 10*

Une image 128 × 128 contient **16 384 pixels**, donc 16 384 gradients : trop d'informations. HOG découpe l'image en petits carrés appelés **cellules** (*cells*), par exemple **8 × 8 pixels**, et **résume** chaque cellule.

> [!important] Idée clé
> HOG ne mémorise pas chaque gradient séparément : il **résume localement** l'information dans des cellules. Chaque cellule décrit la **structure locale des contours**.

## 5. Étape 3 : l'histogramme d'orientations

*Diapositives 11 et 12 : « le cœur de HOG »*

Dans chaque cellule, on compte combien de contours pointent dans chaque direction, avec **9 bins** : 0°, 20°, 40°, …, 160°.

- **Orientation non signée (0° à 180°)** : → et ← sont considérés comme la **même orientation de contour**. On s'intéresse à l'orientation du contour, pas au sens exact du passage clair → sombre.
- **Chaque pixel vote** : l'**orientation choisit le bin**, la **magnitude donne le poids** du vote.
- Un contour fort pèse plus : pixel A (45°, M = 2) vote 2, pixel B (45°, M = 20) vote 20. HOG donne naturellement **plus d'importance aux contours forts**.
- **Interpolation entre deux bins** : un pixel à θ = 30°, M = 10 donne 5 au bin 20° et 5 au bin 40°. Au lieu de choisir brutalement un seul bin, HOG **répartit le vote** : la représentation est **plus stable**.

Au bout du compte, une cellule devient un vecteur de 9 nombres, par exemple $H = [4, 18, 30, 7, 2, 1, 0, 3, 5]$ : « dans cette petite région, les contours sont principalement orientés autour de **40°** ».

![[ml-hog-histogrammes.png]]

> [!remarque] Diapositive 11 : vote simple, diapositive 12 : vote réparti
> La diapositive 11 place chaque pixel **dans un seul bin** : P1 (10°, 5) → 0°, P2 (18°, 8) → 20°, P3 (95°, 3) → 100°, d'où les barres 5, 8 et 3. Or 10° est **exactement entre** 0° et 20° : le choix de 0° est arbitraire. Avec l'**interpolation** de la diapositive 12 (complément, calcul ci-dessous), on obtient **3,3** à 0°, **9,7** à 20°, **0,75** à 80° et **2,25** à 100°. En examen, si l'énoncé ne parle pas d'interpolation, appliquer le vote simple comme la diapositive 11.

> [!tip]- Complément : le calcul de l'interpolation
> Avec des bins tous les 20°, un pixel d'angle θ entre les bins $b$ et $b + 20$ donne $M \times \frac{b + 20 - \theta}{20}$ au bin $b$ et le reste au bin $b + 20$.
> - P1 (10°, 5) : 2,5 à 0° et 2,5 à 20°.
> - P2 (18°, 8) : $8 \times 2/20 = 0{,}8$ à 0° et 7,2 à 20°.
> - P3 (95°, 3) : $3 \times 5/20 = 0{,}75$ à 80° et 2,25 à 100°.
>
> Attention, `skimage.feature.hog` **n'interpole pas** : chaque pixel vote entièrement pour l'intervalle [0°, 20°[, [20°, 40°[, … qui le contient (vérifié : une cellule où tous les gradients sont à 30° met presque tout dans l'intervalle [20°, 40°[).

## 6. Étape 4 : blocs et normalisation

*Diapositive 13*

**Le problème** : la même forme photographiée plus sombre (M = 20) ou plus éclairée (M = 100) donne des **magnitudes différentes**. HOG ajoute donc une opération essentielle : la **normalisation**.

- On regroupe les cellules voisines en **blocs**, typiquement **2 × 2 cellules**. Si chaque cellule a 9 valeurs, le bloc en a $4 \times 9 =$ **36**.
- Le vecteur $v$ du bloc est divisé par sa norme :

$$v' = \frac{v}{\lVert v \rVert} \qquad \text{exemple : } v = [2, 4, 6, 8],\ \lVert v \rVert = \sqrt{4 + 16 + 36 + 64} = \sqrt{120} \approx 10{,}95$$

$$v' \approx [0{,}183\ ;\ 0{,}365\ ;\ 0{,}548\ ;\ 0{,}730]$$

- On ne veut plus seulement savoir combien le contour est lumineux ou contrasté, mais surtout la **proportion relative entre les différentes orientations**. Image sombre $[2, 4, 6]$ et image très éclairée $[20, 40, 60]$ donnent après normalisation le même vecteur $[0{,}267\ ;\ 0{,}535\ ;\ 0{,}802]$.
- Les blocs **se chevauchent** : bloc 1 = cellules 1, 2, 5, 6 ; bloc 2 = cellules 2, 3, 6, 7. Une même cellule est **normalisée dans plusieurs contextes locaux** : le chevauchement **améliore la robustesse**.

> [!tip]- Complément : `block_norm="L2-Hys"` et la taille du vecteur final
> **L2-Hys** = normaliser en L2, **plafonner** chaque valeur à 0,2 (un seul contour très fort ne doit pas tout écraser), puis renormaliser. Sur $v = [2, 4, 6, 8]$ : $[0{,}183 ; 0{,}365 ; 0{,}548 ; 0{,}730]$ → plafonné $[0{,}183 ; 0{,}2 ; 0{,}2 ; 0{,}2]$ → renormalisé $[0{,}466 ; 0{,}511 ; 0{,}511 ; 0{,}511]$.
>
> **Taille du descripteur** avec des cellules 8 × 8 et des blocs 2 × 2 glissant d'une cellule :
>
> $$\text{taille} = (\text{cellules en largeur} - 1) \times (\text{cellules en hauteur} - 1) \times 36$$
>
> | Image | Cellules | Blocs | Taille (vérifiée avec scikit-image) |
> |---|---|---|---|
> | 64 × 128 (fenêtre « piéton » classique) | 8 × 16 | 7 × 15 | **3 780** |
> | 100 × 100 | 12 × 12 (pixels restants ignorés) | 11 × 11 | 4 356 |
> | 128 × 128 | 16 × 16 | 15 × 15 | **8 100** |

## 7. Du pixel à la signature HOG

*Diapositives 14 et 15*

```mermaid
flowchart LR
    A["Image<br/>(niveaux de gris)"] --> B["Gradients<br/>Gx, Gy"]
    B --> C["Magnitude M<br/>+ orientation θ"]
    C --> D["Cellules 8×8<br/>histogramme 9 bins"]
    D --> E["Blocs 2×2<br/>normalisés (36 valeurs)"]
    E --> F["Concaténation<br/>vecteur HOG"]
    F --> G["Classifieur<br/>SVM, forêt…"]
```

| Étape (diapositive 14) | Ce qu'on voit |
|---|---|
| 1. Image d'entrée | les pixels contiennent l'intensité et la texture, mais la forme n'est pas encore codée |
| 2. Magnitude des gradients | les bords deviennent saillants : visage, cheveux, vêtements |
| 3. Visualisation HOG | chaque région résume ses orientations dominantes : une carte géométrique locale |
| 4. Signature finale | chaque cellule 8 × 8 devient un vecteur d'orientations $H = [h_1, \dots, h_9]$ : une **description compacte de la structure** |

![[ml-hog-visualisation.png]]

*Complément : la visualisation de scikit-image (`visualize=True`). Chaque cellule est dessinée comme une étoile dont les traits sont orientés le long des contours, et d'autant plus clairs que le bin est fort. Remarque : sur une image 256 × 256, le vecteur fait déjà 31 × 31 × 36 = 34 596 valeurs.*

Le code de la diapositive 15 :

```python
# hog_diapo15.py — extraction HOG avec scikit-image
from skimage import io, color
from skimage.feature import hog

img = io.imread("image.png")
gray = color.rgb2gray(img)

features, hog_vis = hog(
    gray,
    orientations=9,            # 9 bins angulaires
    pixels_per_cell=(8, 8),    # une statistique locale par zone 8x8
    cells_per_block=(2, 2),    # normalisation sur quatre cellules
    block_norm="L2-Hys",       # normalisation robuste du contraste
    visualize=True,            # renvoie aussi l'image de visualisation
    feature_vector=True,       # concaténation en un seul vecteur
)
print(features.shape)
```

> [!important] Même pipeline partout
> Le prétraitement, le redimensionnement et les paramètres HOG doivent être **identiques entre train, validation et test**. Ils font partie du **pipeline expérimental**. Changer la taille de l'image ou `pixels_per_cell` change la **longueur** du vecteur : le modèle ne pourrait plus l'utiliser.

> [!tip]- Complément : `rgb2gray` sur une image déjà en gris
> `color.rgb2gray` attend une image couleur (dernière dimension = 3). Sur une image déjà en niveaux de gris, les versions récentes de scikit-image lèvent une erreur : tester `img.ndim == 3` avant de convertir.

## 8. LBP : Local Binary Pattern

*Diapositives 16 à 21*

Une **texture** (peau lisse, cheveux, sourcils, rides, tissus…) ne dépend pas des valeurs absolues, mais de **la façon dont les valeurs changent localement**. La question de LBP : **autour d'un pixel, quels voisins sont plus clairs et lesquels sont plus sombres ?**

> [!definition] LBP (*Local Binary Pattern*)
> Encode la **texture locale** en **comparant chaque voisin au pixel central**. Pixel brut = quantité de lumière ; LBP = **organisation locale** de la lumière.
> - **Local** : on travaille sur un petit voisinage.
> - **Binary** : chaque comparaison donne 0 ou 1.
> - **Pattern** : la séquence décrit une forme locale de texture.

### Le calcul pas à pas (voisinage 3 × 3, centre $g_c = 50$)

**Étape 1 : comparer** (diapositive 17). Si $g_p \geq g_c$ → **1** (voisin plus clair ou égal), sinon → **0** (voisin plus sombre).

| Image locale | | | | Motif binaire | | | | Poids $2^p$ | | |
|---|---|---|---|---|---|---|---|---|---|---|
| 55 | 60 | 40 | | 1 | 1 | 0 | | 1 | 2 | 4 |
| 65 | **50** | 30 | | 1 | · | 0 | | 128 | · | 8 |
| 80 | 70 | 45 | | 1 | 1 | 0 | | 64 | 32 | 16 |

**Étape 2 : lire le motif** (diapositive 18) dans un ordre fixé, ici **sens horaire depuis le coin haut-gauche** : 1, 1, 0, 0, 0, 1, 1, 1 → la séquence **11000111**.

**Étape 3 : pondérer** (diapositive 19). Chaque position reçoit un poids $2^0 \dots 2^7$ ; bit = 1 → on garde le poids, bit = 0 → on ne prend rien :

$$\text{LBP} = 1 + 2 + 32 + 64 + 128 = \mathbf{227} = 11100011_2$$

Le nombre 227 **n'est pas une intensité** : il décrit la **configuration locale** de la texture autour du pixel 50.

> [!remarque] 11000111 ou 11100011 ?
> Les deux écritures des diapositives 18 et 19 désignent le **même motif**. **11000111** est la séquence **dans l'ordre de lecture** : le premier bit lu reçoit le poids $2^0 = 1$. Écrit comme un nombre binaire normal (poids fort à gauche), on obtient **11100011₂ = 227**. Lire « 11000111₂ » comme un binaire ordinaire donnerait **199** : c'est une erreur classique. Toujours repasser par les **poids**.

> [!important] Le protocole doit être fixé
> Changer le **point de départ** ou le **sens** de lecture **change le code**. Exemple réel : scikit-image commence ailleurs et tourne dans l'autre sens ; pour ce même voisinage il renvoie **124**, pas 227 (voir le code plus bas). Ce n'est pas grave tant que **toutes les images** sont codées de la même manière.

### Que signifie un motif ?

*Diapositive 20*

| Motif | Interprétation | Transitions 0↔1 (complément) |
|---|---|---|
| 11111111 | **zone uniforme** : les voisins ressemblent au centre | 0 → uniforme |
| 11110000 | **bord** : une partie claire, une partie sombre | 2 → uniforme |
| 00011100 | **ligne / transition** : variation organisée dans une direction | 2 → uniforme |
| 10101010 | **texture irrégulière** : alternance fréquente clair / sombre | 8 → **non uniforme** |

LBP observe des **micro-structures** ; le classifieur apprendra ensuite quelles **combinaisons** de micro-structures correspondent à une classe.

### La formule générale

*Diapositive 21*

$$\text{LBP}_{P,R} = \sum_{p=0}^{P-1} s(g_p - g_c)\, 2^p \qquad s(z) = \begin{cases} 1 & \text{si } z \geq 0 \\ 0 & \text{sinon} \end{cases}$$

- $P$ = **nombre de voisins** observés ; $R$ = **rayon** (distance entre le centre et les voisins).
- Cas classique **LBP₈,₁** : 8 voisins à 1 pixel de distance, donc $2^8 = 256$ codes possibles (0 à 255).

## 9. De l'image LBP au vecteur de caractéristiques

*Diapositives 22 et 23*

```mermaid
flowchart LR
    A["Image originale"] --> B["Image LBP<br/>1 code par pixel"]
    B --> C["Découper en régions<br/>(garder une idée de position)"]
    C --> D["Histogramme par région<br/>H(k) = nb de pixels de code k"]
    D --> E["Concaténer<br/>X = [H1, H2, …, Hn]"]
```

- L'histogramme répond : **quels motifs** de micro-texture apparaissent, **et combien de fois ?**
- Exemple : codes observés 3, 3, 4, 4, 4, 7, 3, 7, 4 → **3 apparaît 3 fois, 4 apparaît 4 fois, 7 apparaît 2 fois**.
- Découper en régions **conserve une idée de position** (le haut d'un visage n'a pas la même texture que le bas).

> [!remarque] Valeurs illustratives
> Les grilles 4 × 4 de la diapositive 22 (image originale → image LBP 12, 15, 15, 8…) illustrent le principe ; elles ne sortent pas d'un vrai calcul (le pixel 50 de la 2e ligne a un code de 247 avec les règles du cours). De même, la couverture affiche « 10010101₂ (LBP = 181) » alors que $10010101_2 = 128 + 16 + 4 + 1 = 149$. Ce sont des images décoratives : ne pas les utiliser comme exemples de calcul.

Le code de la diapositive 23 :

```python
# lbp_diapo23.py — histogramme LBP uniforme avec scikit-image
from skimage import io, color
from skimage.feature import local_binary_pattern
import numpy as np

img = io.imread("image.png")
gray = color.rgb2gray(img)
P = 8       # nombre de voisins
R = 1       # rayon du voisinage
lbp = local_binary_pattern(gray, P=P, R=R, method="uniform")
hist, _ = np.histogram(lbp.ravel(),                 # l'image LBP en une liste de codes
                       bins=np.arange(0, P + 3),     # 10 bins : 0 à 9
                       range=(0, P + 2))
hist = hist.astype("float")
hist /= hist.sum() + 1e-7                           # comparer des images de tailles différentes
print(lbp.shape, hist.shape)
```

`method="uniform"` **regroupe les motifs simples et réduit la dimension** (diapositive 23).

> [!tip]- Complément : pourquoi `np.arange(0, P + 3)`, soit 10 bins ?
> Un motif est **uniforme** s'il a **au plus 2 transitions** 0↔1 en faisant le tour (11110000 : oui ; 10101010 : non). Avec `method="uniform"`, scikit-image donne à un motif uniforme le code **« nombre de 1 »** (0 à $P$), et met **tous** les motifs non uniformes dans un seul code $P + 1$. Pour $P = 8$ : codes 0 à 9, donc **$P + 2 = 10$ valeurs** au lieu de 256. `np.arange(0, P + 3)` = 0, 1, …, 10 fournit les 11 bornes de ces 10 bins. Ce codage ne dépend plus du point de départ : il est **invariant à la rotation**.
>
> Le motif du cours (11000111) a 2 transitions et 5 bits à 1 : son code uniforme est **5**.
>
> Comme pour HOG, `local_binary_pattern` préfère une image **entière** (`uint8`) : sur une image `float` (comme la sortie de `rgb2gray`), scikit-image avertit que de minuscules écarts numériques peuvent changer les comparaisons.

![[ml-lbp-textures.png]]

*Complément, hors diapositives : LBP uniforme (P = 8, R = 1) sur deux textures de scikit-image. La brique a beaucoup de zones plates (code 8) et de bords nets (codes 4 et 5) ; l'herbe a plus de points isolés (code 0) et de motifs irréguliers (code 9). Dix nombres suffisent à les distinguer.*

## 10. En pratique : pixels bruts contre HOG

*Complément, hors diapositives : code exécuté avec scikit-learn 1.10 et scikit-image 0.26, sorties réelles.*

L'expérience vérifie les trois promesses des diapositives 2 et 3 : on entraîne le **même SVM** sur des chiffres manuscrits, une fois avec les pixels, une fois avec HOG, puis on teste sur des images **décalées** ou **ré-éclairées**.

```python
# pixels_vs_hog.py — mêmes chiffres, deux représentations : pixels bruts ou HOG
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.svm import SVC
from skimage.feature import hog
from skimage.transform import resize
from scipy.ndimage import shift

digits = load_digits()                                   # 1797 chiffres manuscrits 8x8
imgs = np.array([resize(im / 16, (24, 24)) for im in digits.images])   # agrandis en 24x24
X_tr, X_te, y_tr, y_te = train_test_split(imgs, digits.target, test_size=0.3, random_state=0, stratify=digits.target)

def pixels(images):                                      # l'image aplatie : 576 valeurs
    return images.reshape(len(images), -1)

def descripteur_hog(images):                             # mêmes paramètres pour train et test
    return np.array([hog(im, orientations=9, pixels_per_cell=(6, 6), cells_per_block=(2, 2),
                         block_norm="L2-Hys") for im in images])

tests = {
    "test normal":            X_te,
    "décalé de 2 pixels":     np.array([shift(im, (0, 2)) for im in X_te]),
    "éclairage x0,4 + 0,5":   np.clip(0.4 * X_te + 0.5, 0, 1),
}
for nom, extraire in [("pixels", pixels), ("HOG", descripteur_hog)]:
    modele = SVC(kernel="rbf", C=10, gamma="scale").fit(extraire(X_tr), y_tr)
    scores = "  ".join(f"{t} {modele.score(extraire(X), y_te):.3f}" for t, X in tests.items())
    print(f"{nom:<6} ({extraire(X_tr[:1]).shape[1]} valeurs) : {scores}")
```

```text
pixels (576 valeurs) : test normal 0.993  décalé de 2 pixels 0.857  éclairage x0,4 + 0,5 0.543
HOG    (324 valeurs) : test normal 0.993  décalé de 2 pixels 0.950  éclairage x0,4 + 0,5 0.993
```

| Situation | Pixels (576 valeurs) | HOG (324 valeurs) | Pourquoi |
|---|---|---|---|
| Test normal | 99,3 % | 99,3 % | sur des images « propres », les deux suffisent |
| Décalé de 2 pixels | 85,7 % | **95,0 %** | l'histogramme d'une cellule bouge peu si le contour se déplace un peu |
| Éclairage changé | 54,3 % | **99,3 %** | le gradient ignore le décalage (+ 0,5) et la normalisation des blocs efface le facteur (× 0,4) |

HOG est aussi **plus compact** : 24 × 24 avec des cellules 6 × 6 → 4 × 4 cellules → 3 × 3 blocs × 36 = **324** valeurs, contre 576 pixels.

### Le voisinage LBP du cours, avec scikit-image

```python
# lbp_patch.py — le voisinage 3x3 des diapositives 17 à 19
import numpy as np
from skimage.feature import local_binary_pattern

patch = np.array([[55, 60, 40],
                  [65, 50, 30],
                  [80, 70, 45]], dtype=np.uint8)
gc = patch[1, 1]                                         # pixel central : 50

# Ordre du cours : sens horaire en partant du coin haut-gauche
ordre = [(0, 0), (0, 1), (0, 2), (1, 2), (2, 2), (2, 1), (2, 0), (1, 0)]
bits = [int(patch[l, c] >= gc) for l, c in ordre]        # s(gp - gc)
code = sum(b * 2**p for p, b in enumerate(bits))         # somme des s(gp - gc) x 2^p
print("bits lus :", "".join(map(str, bits)), "-> LBP =", code, "=", format(code, "08b") + "₂")

# scikit-image : même idée, mais son propre point de départ et son propre sens
for methode in ["default", "uniform"]:
    print(f"skimage {methode:<8}:", int(local_binary_pattern(patch, P=8, R=1, method=methode)[1, 1]))
```

```text
bits lus : 11000111 -> LBP = 227 = 11100011₂
skimage default : 124
skimage uniform : 5
```

## Synthèse : HOG contre LBP

| | HOG | LBP |
|---|---|---|
| Décrit | la **forme** : directions des contours | la **texture** : motifs clair / sombre |
| Unité de base | gradient d'un pixel ($M$, $\theta$) | comparaison d'un voisin au centre (bit) |
| Résumé local | histogramme de **9 orientations** par **cellule** 8 × 8 | histogramme des **codes** par **région** |
| Robustesse à la lumière | **normalisation par blocs** (2 × 2 cellules, 36 valeurs) | les comparaisons $\geq$ ne dépendent pas d'un changement monotone de luminosité |
| Paramètres scikit-image | `orientations=9`, `pixels_per_cell=(8, 8)`, `cells_per_block=(2, 2)`, `block_norm="L2-Hys"` | `P=8`, `R=1`, `method="uniform"` (10 bins) |
| Exemples d'usage | piétons, silhouettes, visages | peau, matériaux, expressions faciales |

Les deux se **combinent** (famille « fusion », diapositive 5) : on concatène le vecteur HOG et l'histogramme LBP avant le classifieur.

## À retenir

- Les **pixels bruts** posent quatre problèmes : **dimension** (224 × 224 × 3 = 150 528), **éclairage**, **translation**, absence de **structure**. Un **descripteur** est un contrat compact et riche entre l'image et le modèle.
- **HOG** : gradient $G_x = I(x+1, y) - I(x-1, y)$, $G_y = I(x, y+1) - I(x, y-1)$ → **magnitude** $\sqrt{G_x^2 + G_y^2}$ (force) et **orientation** `atan2(Gy, Gx)` (direction, **perpendiculaire** au contour).
- Les pixels sont regroupés en **cellules 8 × 8** ; chaque cellule fait un **histogramme de 9 bins** (0° à 160°, orientation **non signée** sur 180°) où l'orientation choisit le bin et la **magnitude pondère** le vote, éventuellement **réparti** entre deux bins.
- Les cellules sont groupées en **blocs 2 × 2** (36 valeurs) **normalisés** ($v / \lVert v \rVert$) et **chevauchants** → robustesse à l'éclairage ; le vecteur final est la **concaténation**.
- **LBP** : comparer les 8 voisins au centre ($\geq$ → 1), lire dans un **ordre fixé**, pondérer par $2^p$ : exemple **227**. $\text{LBP}_{P,R} = \sum s(g_p - g_c) 2^p$, cas classique $P = 8$, $R = 1$.
- On résume l'image LBP par des **histogrammes de codes par région**, concaténés : $X = [H_1, \dots, H_n]$. `method="uniform"` réduit à **$P + 2 = 10$** valeurs.
- Mêmes **prétraitements et paramètres** pour train, validation et test.

## Questions de révision

1. Citer quatre raisons de ne pas donner directement les pixels à un modèle, avec les chiffres du cours.
2. Calculer $G_x$ pour le pixel central de la séquence 20, [20], 200. Que signifie une grande valeur ?
3. $G_x = 3$, $G_y = 4$ : calculer la magnitude et l'orientation.
4. Pourquoi l'orientation HOG est-elle prise entre 0° et 180° seulement ?
5. Trois pixels d'une cellule : (10°, 5), (18°, 8), (95°, 3). Donner l'histogramme avec le vote simple, puis avec l'interpolation.
6. Un pixel a θ = 30° et M = 10. Comment vote-t-il avec l'interpolation ?
7. Normaliser $v = [2, 4, 6, 8]$. Pourquoi cette étape rend-elle HOG robuste à l'éclairage ?
8. Combien de valeurs contient un bloc 2 × 2 ? Combien de valeurs HOG pour une image 64 × 128 (cellules 8 × 8, blocs 2 × 2) ?
9. Calculer le code LBP du voisinage 55 60 40 / 65 50 30 / 80 70 45 (sens horaire depuis le haut-gauche, poids 1, 2, 4, 8, 16, 32, 64, 128).
10. Pourquoi faut-il fixer le point de départ et le sens de lecture du code LBP ?
11. Le motif 10101010 est-il uniforme ? Et 11110000 ? Que valent leurs codes avec `method="uniform"` ?
12. Pourquoi `bins=np.arange(0, P + 3)` dans le code de la diapositive 23 ?
13. Pourquoi découpe-t-on l'image LBP en régions avant de faire les histogrammes ?

> [!question]- Réponses
> 1. **Dimension** : 100 × 100 = 10 000 valeurs, 224 × 224 = 50 176, 224 × 224 × 3 = 150 528 (calcul coûteux, surapprentissage). **Éclairage** : $X_A = [40, 50, 60, 180, 200]$ et $X_B = [80, 100, 120, 230, 250]$ pour le même objet. **Translation** : un petit décalage change énormément le vecteur. **Structure** : les pixels ne décrivent pas les contours, la forme du nez…
> 2. $G_x = I(x+1) - I(x-1) = 200 - 20 = 180$ : très grand changement horizontal, **bord probable** (vertical).
> 3. $M = \sqrt{9 + 16} = 5$ ; $\theta = \text{atan2}(4, 3) \approx 53{,}1°$.
> 4. L'orientation est **non signée** : un passage clair → sombre et sombre → clair le long du même contour donnent des gradients opposés (→ et ←) mais c'est **le même contour**.
> 5. Vote simple (diapositive 11) : 5 au bin 0°, 8 au bin 20°, 3 au bin 100°. Interpolation : 0° : 2,5 + 0,8 = **3,3** ; 20° : 2,5 + 7,2 = **9,7** ; 80° : **0,75** ; 100° : **2,25**.
> 6. 30° est à mi-chemin entre 20° et 40° : **5 au bin 20°, 5 au bin 40°**.
> 7. $\lVert v \rVert = \sqrt{120} \approx 10{,}95$, $v' \approx [0{,}183 ; 0{,}365 ; 0{,}548 ; 0{,}730]$. Un éclairage plus fort multiplie toutes les magnitudes du bloc par un même facteur ; la division par la norme l'annule : seules les **proportions** entre orientations restent.
> 8. $4 \times 9 = 36$. 64 × 128 → 8 × 16 cellules → 7 × 15 blocs → $105 \times 36 =$ **3 780** valeurs.
> 9. Bits (≥ 50 → 1) : 1, 1, 0, 0, 0, 1, 1, 1. LBP = 1 + 2 + 32 + 64 + 128 = **227** ($11100011_2$).
> 10. Le même voisinage donne un code différent selon le départ et le sens (227 dans le cours, 124 avec scikit-image) : si deux images n'étaient pas codées pareil, leurs histogrammes ne seraient pas comparables.
> 11. 10101010 : 8 transitions → **non uniforme**, code **9** ($P + 1$). 11110000 : 2 transitions → **uniforme**, code = nombre de 1 = **4**.
> 12. Avec `uniform`, les codes vont de 0 à $P + 1 = 9$ : il faut **10 bins**, donc 11 bornes 0, 1, …, 10 = `np.arange(0, P + 3)`.
> 13. Un seul histogramme pour toute l'image perdrait **où** se trouvent les textures. Un histogramme **par région**, concaténés, **conserve une idée de position**.
