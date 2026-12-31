import { readFileSync } from 'node:fs';
const N = (x) => `securite-informatique/resumes/${x}`;
const F = N('video-securite-informatique-tout-le-cours-explique');

// The real exam: its questions come from guide/54.md, the corrections from guide/55.md.
const lire = (f) => readFileSync(new URL(`./guide/${f}.md`, import.meta.url), 'utf8');
const sujet = lire('54').split('## Problème')[1];
const corrige = lire('55');
const Q = (n) => sujet.split(new RegExp(`^\\*\\*${n}\\.\\*\\* `, 'm'))[1].split(/^\*\*\d\.\*\* /m)[0].trim();
const bloc = (titre) => corrige.split(`## Problème, ${titre}`)[1].split('\n').slice(1).join('\n').split(/^## /m)[0];
const R = (titre, l) => { const t = bloc(titre); const a = t.split(new RegExp(`^\\*\\*${l}\\. ?`, 'm'))[1]; const c = a.split(/^\*\*[a-h1-9]\. ?/m)[0].trim(); return /^\*\*|^\S[^*]*\*\*/.test(c) && !c.startsWith('**') ? c.replace(/^([^*]*)\*\*/, '**$1**') : c.replace(/^\*\* ?/, ''); };
const lettres = (n) => { const q = Q(n); const [avant, abc] = q.split('@@abc '); return [avant.trim(), abc.split('||').map((x) => x.trim())]; };
const sous = (n, titre, pts) => { const [md, L] = lettres(n); return { md, items: L.map((q, i) => ({ no: 'abcdef'[i], pts, q, r: R(titre, 'abcdef'[i]) })) }; };

export default {
  court: 'SEC',
  chapitres: [
    { k: 'b', id: 'bases', nom: 'Notions de base', cours: ['10'], resume: N('resume-chapitre-1-notions-de-base-de-la-securite-informatique'), video: F },
    { k: 'c', id: 'classiques', nom: 'Chiffrements classiques', cours: ['20'], resume: N('resume-chapitre-2-chiffrements-classiques'), video: F },
    { k: 's', id: 'symetrique', nom: 'Symétrique et modes', cours: ['30'], resume: N('resume-chapitre-2-chiffrement-symetrique-et-modes-operatoires'), video: F },
    { k: 'd', id: 'des-aes', nom: 'DES, 3DES et AES', cours: ['40'], resume: N('resume-chapitre-2-des-3des-et-aes'), video: F },
    { k: 'r', id: 'rsa', nom: 'RSA, signature, certificats', cours: ['45'], video: F },
  ],
  annexes: [{ id: 'methode', nom: 'Méthode pour l’examen', cours: '50' }, { id: 'synthese', nom: 'La synthèse', cours: '90' }],
  qcmGuide: ['bbbbbbbbbbbbcccccccc', 'ssssssssssdddddddddd', 'rrrrrrrrrrrrrrrrrrrr'],
  qcmSujets: { x25: { lettres: 'rbbrrsrrsr', src: 'Examen 2025-2026' }, b1: { lettres: 'bbbbbccbcr', src: 'Examen blanc 1' }, b2: { lettres: 'ssssdddddr', src: 'Examen blanc 2' }, b3: { lettres: 'rrsrsrrrrr', src: 'Examen blanc 3' } },
  examens: [
    {
      id: 'examen-2025-2026', titre: 'Examen 2025-2026', sous: 'le vrai sujet', reel: 1, duree: 90,
      consigne: 'Retranscrit des photos. La durée n’est pas indiquée sur la feuille : donne-toi 1 h 30. La correction et le barème du problème sont les nôtres, ce n’est pas le corrigé officiel.',
      parties: [
        { titre: 'QCM', pts: 10, qcmDe: 'x25', corrige: '**La question 1 se discute.** Une signature prouve aussi l’**intégrité** (diapo 24), donc (b) se défend. La **non-répudiation** est la réponse la plus sûre. La confidentialité est fausse : tout le monde a la clé publique.' },
        { titre: 'Problème, 1 et 2 : les deux schémas', pts: 3, items: [
          { no: 1, pts: 1.5, q: Q(1), r: `@@fig clesec\n\n${R('questions 1 et 2 : les deux schémas', '1')}` },
          { no: 2, pts: 1.5, q: Q(2), r: `@@fig clepub\n\n${R('questions 1 et 2 : les deux schémas', '2')}` },
        ] },
        { titre: 'Problème, 3 : la voix sur le mobile', pts: 2, ...sous(3, 'question 3 : la voix sur le mobile', 0.5) },
        { titre: 'Problème, 4 : RSA avec p = 17 et q = 11', pts: 1.5, ...sous(4, 'question 4 : RSA avec p = 17 et q = 11', 0.5) },
        { titre: 'Problème, 5 : la signature', pts: 1.5, ...sous(5, 'question 5 : la signature', 0.5) },
        { titre: 'Problème, 6 : les certificats', pts: 2, ...sous(6, 'question 6 : les certificats', 0.4) },
      ],
    },
    { id: 'blanc-1', sujet: '70', corrige: '80', duree: 90 },
    { id: 'blanc-2', sujet: '72', corrige: '82', duree: 90 },
    { id: 'blanc-3', sujet: '74', corrige: '84', duree: 90 },
  ],
  labos: [
    { id: 'classiques', nom: 'Casser un message', desc: 'César, substitution, Vigenère, transposition : chiffre, puis joue l’intrus et retrouve la clé avec les fréquences.' },
    { id: 'modes', nom: 'ECB contre CBC', desc: 'Chiffre une image en ECB et en CBC, abîme un bloc, modifie un message chiffré par flux sans la clé.' },
    { id: 'aes', nom: 'DES vu de l’intérieur', desc: 'Un vrai DES, tour par tour : sous-clés, expansion, S-boxes, et l’effet d’un seul bit changé.' },
    { id: 'rsa', nom: 'RSA, signature et pirate', desc: 'Fabrique tes clés, chiffre, signe, puis laisse un pirate se mettre au milieu, avec et sans certificat.' },
  ],
  examen: 'L’examen de **2025-2026** : un **QCM de 10 questions sur 10 points**, à une ou plusieurs réponses, et un **problème sur 10 points** : les deux schémas, le chiffrement hybride, un RSA à calculer, une signature, les certificats.\n\nSix questions du QCM sur dix et presque tout le problème portent sur **RSA, la signature et les certificats**. Ce support n’a pas encore été distribué : le guide l’a rédigé d’après le TD 4 et l’examen.',
  formules: '| À savoir | Formule |\n|---|---|\n| César, Vigenère | $c = (m + k) \\bmod 26$ |\n| Clés symétriques | $\\frac{n(n-1)}{2}$ |\n| Flux | $c = m \\oplus s$ |\n| CBC, chiffrer | $c_i = E_K(m_i \\oplus c_{i-1})$ |\n| CBC, déchiffrer | $m_i = D_K(c_i) \\oplus c_{i-1}$ |\n| Feistel | $L_{i+1} = R_i$, $R_{i+1} = L_i \\oplus f(R_i, K_{i+1})$ |\n| Fonction f | $P(S(E(R) \\oplus K))$ |\n| RSA | $n = pq$, $\\varphi(n) = (p-1)(q-1)$ |\n| Clé privée | $e \\times d = 1 \\bmod \\varphi(n)$ |\n| Chiffrer, déchiffrer | $C = M^e \\bmod n$, $M = C^d \\bmod n$ |\n| Signer | $S = h(M)^d \\bmod n$ |\n| Vérifier | $S^e \\bmod n = h(M\')$ ? |',
};
