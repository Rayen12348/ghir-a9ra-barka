const N = (x) => `analyse-de-donnees-avec-r/resumes/${x}`;
const F = N('video-analyse-de-donnees-avec-r-tout-le-cours-explique');
const R = N('resume-chapitres-i-a-iii-statistique-descriptive-nuage-de-points-et-acp');
export default {
  court: 'ADD',
  chapitres: [
    { k: 'd', id: 'decrire', nom: 'Décrire une variable', cours: ['10'], resume: R, video: F },
    { k: 'r', id: 'relier', nom: 'Relier deux variables', cours: ['20'], resume: R, video: F },
    { k: 'x', id: 'axes', nom: 'Nuage, inertie et axes', cours: ['30'], resume: R, video: F },
    { k: 'p', id: 'acp', nom: 'L’ACP normée', cours: ['40'], resume: R, video: F },
  ],
  annexes: [{ id: 'methode', nom: 'Méthode pour l’examen', cours: '50' }, { id: 'synthese', nom: 'La synthèse', cours: '90' }],
  qcmGuide: ['dddddddddddddddddddd', 'rrrrrrrrrrrrxxxxxxxx', 'pppppppppppppppppppp'],
  qcmSujets: { b1: { lettres: 'ddddddrrrd', src: 'Examen blanc 1' }, b2: { lettres: 'ddxxxxxxxx', src: 'Examen blanc 2' }, b3: { lettres: 'pppppxpppp', src: 'Examen blanc 3' } },
  examens: [
    { id: 'blanc-1', sujet: '70', corrige: '80', duree: 90 },
    { id: 'blanc-2', sujet: '72', corrige: '82', duree: 90 },
    { id: 'blanc-3', sujet: '74', corrige: '84', duree: 120 },
  ],
  labos: [
    { id: 'stat', nom: 'La série vivante', desc: 'Glisse les valeurs : moyenne, médiane, quartiles, boîte à moustaches et asymétrie bougent avec elles.' },
    { id: 'nuage', nom: 'La droite et le nuage', desc: 'Déplace les points, essaie ta propre droite, et vois la covariance se construire rectangle par rectangle.' },
    { id: 'acp', nom: 'L’ACP pas à pas', desc: 'Entre ton tableau : les dix étapes se calculent devant toi, du centrage au cercle des corrélations.' },
  ],
  examen: 'Aucun sujet d’une année passée n’a été fourni. Les examens blancs suivent le cours : un **QCM**, puis surtout des **calculs à la main**, de la série statistique à l’ACP normée complète.\n\nLe langage R n’est pas ici : il appartient aux TP.',
  formules: '| À savoir | Formule |\n|---|---|\n| Géométrique | $\\sqrt[N]{x_1 \\cdots x_N}$ |\n| Harmonique | $\\frac{N}{\\sum 1/x_i}$ |\n| Variance | $V = \\overline{x^2} - \\bar{x}^2$ |\n| Asymétrie | $\\beta_1 = \\frac{1}{N\\sigma^3}\\sum(x_i - \\bar{x})^3$ |\n| Covariance | $\\overline{xy} - \\bar{x}\\,\\bar{y}$ |\n| Corrélation | $r = \\frac{\\text{cov}}{\\sigma_x \\sigma_y}$ |\n| Droite | $a = \\frac{\\text{cov}}{V(X)}$, $b = \\bar{y} - a\\bar{x}$ |\n| Inertie, centré | $\\frac{1}{N}\\text{tr}(X_c^T X_c)$ |\n| Inertie, non centré | $\\frac{1}{N}\\text{tr}(X^T X) - \\frac{1}{N^2}\\mathbf{1}^T X X^T \\mathbf{1}$ |\n| Covariances | $\\Sigma = \\frac{1}{N}X_c^T X_c$ |\n| Corrélations | $R = \\frac{1}{N}Z^T Z$ |\n| Composantes | $Y = X_c U$ ou $Z U$ |\n| Variance expliquée | $\\lambda_k / \\sum \\lambda$ |\n| Cercle | $\\sqrt{\\lambda_k}\\,\\hat{u}_{jk} / \\sigma_j$ |',
};
