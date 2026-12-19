---
date: 2026-12-19
ordre: 2
tags: [machine-learning, examen, vision, hog, lbp]
---
# Examen — Reconnaissance de forme : HOG et LBP

Cours : [[Descripteurs d'images - HOG et LBP.pdf]] · résumé : [[Résumé - Descripteurs d'images - HOG et LBP]] · précédent : [[Examen - Chapitre 4 - Arbres de décision et forêts aléatoires]]

> [!info] Les conditions
> **Durée : 1 h 30.** Calculatrice autorisée, documents interdits. Faire l'examen **sans ouvrir les réponses**, puis se corriger.
> - Partie A, QCM : 16 questions × 0,5 = **8 points**. Une seule bonne réponse.
> - Partie B, exercices : **12 points** (5 + 5 + 2).
>
> Conventions du cours : 9 bins de 0° à 160° (pas de 20°), orientation non signée ; LBP lu **dans le sens horaire depuis le coin haut-gauche**, poids 1, 2, 4, 8, 16, 32, 64, 128 ; bit = 1 si $g_p \geq g_c$. Tous les corrigés ont été vérifiés avec Python et scikit-image.

## Partie A : QCM (8 points)

**1.** Une image couleur 224 × 224 donnée telle quelle à un modèle représente :
- a) 50 176 valeurs
- b) 150 528 valeurs
- c) 224 valeurs
- d) 672 valeurs

> [!question]- Réponse
> **b.** $224 \times 224 \times 3 = 150\,528$. 50 176 est la version en niveaux de gris.

**2.** Le cours présente le descripteur comme un « contrat » entre l'image et le modèle. Ce contrat demande un vecteur :
- a) le plus long possible
- b) assez compact pour apprendre avec peu de données, assez riche pour séparer les classes
- c) identique aux pixels mais normalisé
- d) appris automatiquement par un CNN

> [!question]- Réponse
> **b.** Diapositive 4.

**3.** LBP, Gabor et Haralick appartiennent à la famille des descripteurs de :
- a) forme
- b) couleur
- c) texture
- d) fréquence

> [!question]- Réponse
> **c.** HOG, SIFT et ORB sont des descripteurs de forme.

**4.** Le gradient horizontal d'un pixel se calcule par :
- a) $G_x = I(x+1, y) - I(x-1, y)$
- b) $G_x = I(x, y+1) - I(x, y-1)$
- c) $G_x = I(x+1, y) + I(x-1, y)$
- d) $G_x = \sqrt{I(x, y)}$

> [!question]- Réponse
> **a.** b est $G_y$.

**5.** Le gradient en un point d'un contour est :
- a) parallèle au contour
- b) perpendiculaire au contour
- c) toujours horizontal
- d) nul

> [!question]- Réponse
> **b.** Un bord vertical (noir | blanc) donne un gradient horizontal.

**6.** $G_x = 6$ et $G_y = 8$. La magnitude vaut :
- a) 14
- b) 48
- c) 10
- d) 2

> [!question]- Réponse
> **c.** $\sqrt{36 + 64} = 10$.

**7.** $G_x = 0$ et $G_y = 5$. Pourquoi utilise-t-on `atan2(Gy, Gx)` plutôt que $\arctan(G_y / G_x)$ ?
- a) `atan2` est plus rapide
- b) $G_y / G_x$ est une division par zéro ; `atan2` donne 90° et tient compte des signes
- c) `arctan` ne renvoie que des angles négatifs
- d) il n'y a aucune différence

> [!question]- Réponse
> **b.**

**8.** Dans HOG, la **magnitude** d'un pixel sert à :
- a) choisir le bin
- b) donner le poids de son vote dans l'histogramme
- c) choisir la taille des cellules
- d) rien, seule l'orientation compte

> [!question]- Réponse
> **b.** L'orientation choisit le bin, la magnitude pondère le vote : les contours forts comptent plus.

**9.** Les orientations HOG sont prises entre 0° et 180° parce que :
- a) au-delà, le calcul est impossible
- b) l'orientation est non signée : → et ← décrivent le même contour
- c) cela réduit le bruit de la caméra
- d) les images n'ont pas de contours au-delà de 180°

> [!question]- Réponse
> **b.** Diapositive 11.

**10.** Un pixel a θ = 30° et M = 10. Avec l'interpolation entre bins, il donne :
- a) 10 au bin 20°
- b) 10 au bin 40°
- c) 5 au bin 20° et 5 au bin 40°
- d) 3 au bin 20° et 7 au bin 40°

> [!question]- Réponse
> **c.** 30° est à mi-chemin (diapositive 12).

**11.** Un bloc HOG de 2 × 2 cellules avec 9 bins contient :
- a) 9 valeurs
- b) 18 valeurs
- c) 36 valeurs
- d) 81 valeurs

> [!question]- Réponse
> **c.** $4 \times 9 = 36$.

**12.** La normalisation des blocs rend HOG robuste :
- a) à la rotation de l'image
- b) aux variations d'éclairage et de contraste
- c) au changement de taille de l'image
- d) au bruit de compression JPEG

> [!question]- Réponse
> **b.** Diviser par la norme supprime un facteur multiplicatif : seules les proportions entre orientations restent.

**13.** Les blocs HOG **se chevauchent** pour que :
- a) le vecteur soit plus court
- b) une même cellule soit normalisée dans plusieurs contextes locaux
- c) le calcul soit plus rapide
- d) chaque pixel n'appartienne qu'à un bloc

> [!question]- Réponse
> **b.** Diapositive 13 : le chevauchement améliore la robustesse (mais allonge le vecteur).

**14.** En LBP, le bit d'un voisin vaut 1 quand :
- a) $g_p < g_c$
- b) $g_p \geq g_c$
- c) $g_p = 0$
- d) $g_p > 128$

> [!question]- Réponse
> **b.** Voisin plus clair **ou égal** au centre.

**15.** Combien de codes différents peut produire $\text{LBP}_{8,1}$ (sans regroupement) ?
- a) 8
- b) 10
- c) 256
- d) 512

> [!question]- Réponse
> **c.** 8 bits → $2^8 = 256$ codes (0 à 255).

**16.** Le prétraitement et les paramètres HOG doivent être :
- a) optimisés séparément sur le jeu de test
- b) identiques pour train, validation et test
- c) choisis au hasard pour chaque image
- d) différents entre train et test pour éviter le surapprentissage

> [!question]- Réponse
> **b.** Ils font partie du pipeline expérimental (diapositive 15).

## Partie B : exercices (12 points)

### Exercice 1 : HOG à la main (5 points)

1. Pour un pixel, $I(x+1, y) = 90$, $I(x-1, y) = 30$, $I(x, y+1) = 100$, $I(x, y-1) = 40$. Calculer $G_x$, $G_y$, la magnitude $M$ et l'orientation θ. (1,5 pt)
2. Une cellule contient cinq pixels (orientation, magnitude) : **(0°, 4) ; (25°, 10) ; (40°, 6) ; (85°, 3) ; (165°, 2)**.
   - a) Construire l'histogramme à 9 bins avec le **vote au bin le plus proche**. Quelle est l'orientation dominante ? (1 pt)
   - b) Le reconstruire avec l'**interpolation linéaire** entre les deux bins voisins (165° est entre 160° et 180° = 0°). Quelle est maintenant l'orientation dominante ? Conclure. (1,5 pt)
3. Normaliser le vecteur de bloc $v = [3, 4, 0, 12]$. Que devient le résultat si l'image est deux fois plus éclairée ($v = [6, 8, 0, 24]$) ? (1 pt)

> [!question]- Corrigé de l'exercice 1
> 1. $G_x = 90 - 30 =$ **60** ; $G_y = 100 - 40 =$ **60** ; $M = \sqrt{60^2 + 60^2} = 60\sqrt{2} \approx$ **84,85** ; $\theta = \text{atan2}(60, 60) =$ **45°**.
> 2. a) Vote simple : 0° ← 4 ; 25° est plus proche de 20° ← 10 ; 40° ← 6 ; 85° est plus proche de 80° ← 3 ; 165° est plus proche de 160° ← 2.
>
>    | Bin | 0° | 20° | 40° | 60° | 80° | 100° | 120° | 140° | 160° |
>    |---|---|---|---|---|---|---|---|---|---|
>    | Vote simple | 4 | **10** | 6 | 0 | 3 | 0 | 0 | 0 | 2 |
>
>    Dominante : **20°**.
>
>    b) Interpolation : 25° → 7,5 à 20° et 2,5 à 40° ; 85° → 2,25 à 80° et 0,75 à 100° ; 165° → 1,5 à 160° et 0,5 à 0°.
>
>    | Bin | 0° | 20° | 40° | 60° | 80° | 100° | 120° | 140° | 160° |
>    |---|---|---|---|---|---|---|---|---|---|
>    | Interpolé | 4,5 | 7,5 | **8,5** | 0 | 2,25 | 0,75 | 0 | 0 | 1,5 |
>
>    Dominante : **40°**. Le total reste 25. Conclusion : le vote simple rend l'histogramme **sensible** à de petites variations d'angle (25° tombe entièrement dans 20°) ; l'interpolation donne une description **plus stable**, c'est pourquoi HOG l'utilise.
> 3. $\lVert v \rVert = \sqrt{9 + 16 + 0 + 144} = \sqrt{169} = 13$ ; $v' = [3/13, 4/13, 0, 12/13] \approx$ **[0,231 ; 0,308 ; 0 ; 0,923]**. Pour $[6, 8, 0, 24]$ : norme 26, **même vecteur normalisé**. La normalisation annule le facteur d'éclairage.

### Exercice 2 : LBP à la main (5 points)

Voisinage 3 × 3 (pixel central encadré) :

| | | |
|---|---|---|
| 90 | 120 | 60 |
| 100 | **100** | 40 |
| 130 | 70 | 100 |

1. Écrire le motif binaire, puis la séquence de 8 bits lue dans le sens horaire depuis le coin haut-gauche. (1,5 pt)
2. Calculer le code LBP avec les poids du cours, et l'écrire en binaire (poids fort à gauche). (1 pt)
3. On ajoute 20 à tous les pixels, puis on multiplie l'image d'origine par 2. Le code change-t-il ? Pourquoi ? (1 pt)
4. Ce motif est-il **uniforme** ? Quel code reçoit-il avec `method="uniform"` ($P = 8$) ? (1 pt)
5. Dans une région, les codes uniformes observés sont : 5, 9, 5, 8, 4, 5, 9, 8, 5. Donner l'histogramme normalisé. (0,5 pt)

> [!question]- Corrigé de l'exercice 2
> 1. Comparaisons à 100 : 90 → 0, 120 → 1, 60 → 0, 40 → 0, 100 (bas-droite) → **1** (égal), 70 → 0, 130 → 1, 100 (gauche) → **1**.
>
>    | | | |
>    |---|---|---|
>    | 0 | 1 | 0 |
>    | 1 | · | 0 |
>    | 1 | 0 | 1 |
>
>    Séquence lue : **0 1 0 0 1 0 1 1**.
> 2. Bits à 1 aux positions de poids 2, 16, 64, 128 : $\text{LBP} = 2 + 16 + 64 + 128 =$ **210** $= 11010010_2$. (Attention à ne pas lire « 01001011 » comme un binaire ordinaire, ce qui donnerait 75.)
> 3. **Non**, le code reste 210 dans les deux cas : ajouter une constante ou multiplier par un nombre positif ne change pas le **signe** de $g_p - g_c$. LBP est robuste aux changements **monotones** d'éclairage.
> 4. Transitions en faisant le tour (0 1 0 0 1 0 1 1, puis retour au premier 0) : **6** > 2 → **non uniforme**. Code `uniform` : $P + 1 =$ **9**.
> 5. 9 pixels : code 4 → 1, code 5 → 4, code 8 → 2, code 9 → 2. Normalisé : 4 : **0,111** ; 5 : **0,444** ; 8 : **0,222** ; 9 : **0,222** (les autres codes : 0).

### Exercice 3 : lire un pipeline (2 points)

```python
from skimage.feature import hog

def extraire(img):          # img : niveaux de gris
    return hog(img, orientations=9, pixels_per_cell=(16, 16),
               cells_per_block=(2, 2), block_norm="L2-Hys")
```

1. Les images d'entraînement font 128 × 128. Quelle est la longueur du vecteur HOG ? (1 pt)
2. Un collègue a entraîné un SVM sur ces vecteurs. Pour aller plus vite, il redimensionne les images de **test** en 96 × 96 et appelle la même fonction `extraire`. Que se passe-t-il au moment de `predict` ? Quelle règle du cours n'a pas été respectée ? (1 pt)

> [!question]- Corrigé de l'exercice 3
> 1. 128 / 16 = 8 cellules par côté → 7 × 7 blocs → $49 \times 36 =$ **1 764** valeurs.
> 2. 96 / 16 = 6 cellules → 5 × 5 blocs → $25 \times 36 =$ **900** valeurs au lieu de 1 764. Le modèle attend 1 764 caractéristiques : `predict` **lève une erreur** (scikit-learn : `ValueError`, X a 900 caractéristiques alors que le modèle en attend 1 764). Règle violée : le **prétraitement** (redimensionnement) et les **paramètres HOG** doivent être **identiques** pour train, validation et test (diapositive 15).
