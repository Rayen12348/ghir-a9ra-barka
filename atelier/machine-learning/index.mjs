const N = (x) => `machine-learning/resumes/${x}`;
const F = N('video-machine-learning-tout-le-cours-explique');
export default {
  court: 'ML',
  chapitres: [
    { k: 'i', id: 'bases', nom: 'La démarche', cours: ['10'], resume: N('resume-chapitre-1-introduction-et-demarche-experimentale'), video: F },
    { k: 'k', id: 'knn', nom: 'k-NN', cours: ['20'], resume: N('resume-chapitre-2-k-nn'), video: F },
    { k: 's', id: 'svm', nom: 'SVM', cours: ['30'], resume: N('resume-chapitre-3-svm'), video: F },
    { k: 'a', id: 'arbres', nom: 'Arbres et forêts', cours: ['40'], resume: N('resume-chapitre-4-arbres-de-decision-et-forets-aleatoires'), video: F },
    { k: 'h', id: 'images', nom: 'HOG et LBP', cours: ['45'], resume: N('resume-descripteurs-d-images-hog-et-lbp'), video: F },
  ],
  annexes: [{ id: 'methode', nom: 'Méthode pour l’examen', cours: '50' }, { id: 'synthese', nom: 'La synthèse', cours: '90' }],
  qcmGuide: ['iiiiiiiiiiikkkkkssss', 'aaaaaaaaaaaaaaaaaaaa', 'hhhhhhhhhhhhhhkissak'],
  examens: [
    { id: 'blanc-1', sujet: '70', corrige: '80', duree: 90 },
    { id: 'blanc-2', sujet: '72', corrige: '82', duree: 90 },
    { id: 'blanc-3', sujet: '74', corrige: '84', duree: 90 },
  ],
  labos: [
    { id: 'knn', nom: 'Les voisins', desc: 'Déplace les points, change k, la distance et le vote : la frontière se redessine sous tes yeux.' },
    { id: 'svm', nom: 'La marge', desc: 'Un vrai SVM : règle C, γ et le noyau, et regarde la marge, les vecteurs de support et le sur-apprentissage.' },
    { id: 'arbre', nom: 'Fais pousser un arbre', desc: 'Choisis toi-même les questions, lis le Gini et le gain, puis compare avec CART et avec une forêt.' },
    { id: 'image', nom: 'HOG et LBP au pixel', desc: 'Dessine une petite image : gradient, histogrammes de directions et codes LBP se calculent pixel par pixel.' },
    { id: 'mesures', nom: 'Trop simple, trop complexe', desc: 'Augmente la complexité d’un modèle et regarde les scores train et validation se séparer.' },
  ],
  examen: 'Aucun sujet d’une année passée n’a été fourni. Les trois examens blancs suivent le contenu du cours : **questions de cours**, **calculs à la main** (k-NN, Gini, HOG, LBP) et une **étude de cas**.',
  formules: '| À savoir | Formule |\n|---|---|\n| Distance euclidienne | $\\sqrt{\\sum_i (x_i - y_i)^2}$ |\n| Distance de Manhattan | $\\sum_i \\lvert x_i - y_i \\rvert$ |\n| Min-Max | $x\' = \\frac{x - x_{\\min}}{x_{\\max} - x_{\\min}}$ |\n| Z-score | $x\' = \\frac{x - \\mu}{\\sigma}$ |\n| Un contre un | $\\frac{N(N-1)}{2}$ modèles |\n| Gini | $1 - \\sum_k p_k^2$ |\n| Entropie | $-\\sum_k p_k \\log_2 p_k$ |\n| Gain | $I(\\text{parent}) - \\sum \\frac{n_i}{n} I_i$ |\n| Jamais tirée (bootstrap) | $(1 - \\frac{1}{N})^N \\approx 0{,}368$ |\n| Gradient | $G_x = I(x+1,y) - I(x-1,y)$ |\n| Magnitude, angle | $\\sqrt{G_x^2 + G_y^2}$, $\\arctan(G_y / G_x)$ |\n| LBP | $\\sum_p s(g_p - g_c)\\, 2^p$ |',
};
