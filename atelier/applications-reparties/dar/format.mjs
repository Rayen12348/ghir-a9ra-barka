// Une source annotée = trois niveaux.
//   //§ texte      début d'une instruction à écrire (niveau 2) ; //§ seul la termine
//   ⟦réponse¦autre réponse⟧   trou du niveau 1
const TROU = /⟦([^⟧]*)⟧/g;
const DEBUT = /^(\s*)(\/\/|#)§\s?(.*)$/;
const premier = (t) => t.split('¦')[0];

export function solution(src) {
  return src.split('\n').flatMap((l) => { const m = l.match(DEBUT); return m ? (m[3] ? [`${m[1]}${m[2]} ${m[3]}`] : []) : [l]; }).join('\n').replace(TROU, (_, t) => premier(t)).replace(/^\n/, '');
}
export function aTrous(src) {
  const trous = [];
  const texte = solution(src.replace(TROU, (_, t) => { trous.push(t.split('¦')); return `\uE000${trous.length - 1}\uE001`; }));
  return { texte, trous };
}
export function aCompleter(src) {
  const out = []; let dans = false, marge = '';
  for (const l of src.replace(/^\n/, '').split('\n')) {
    const m = l.match(DEBUT);
    if (m) { dans = !!m[3]; marge = m[1]; if (dans) out.push(`${marge}${m[2]} ${m[3]}`, marge); continue; }
    if (!dans) out.push(l.replace(TROU, (_, t) => premier(t)));
  }
  return out.join('\n');
}
export const aInstructions = (src) => /^\s*(\/\/|#)§ \S/m.test(src);
export const aDesTrous = (src) => /⟦/.test(src);
export const remplir = (texte, reponses) => texte.replace(/\uE000(\d+)\uE001/g, (_, i) => reponses[+i] ?? '');

// raccourcis pour écrire les plans d'exécution
export const srv = (main, attend, x = {}) => ({ id: 'serveur', main, attend, ...x });
export const cli = (main, x = {}) => ({ id: 'client', main, fin: true, ...x });
export const annuaire = { id: 'annuaire', type: 'annuaire', port: 900 };
export const courtier = { id: 'courtier', type: 'courtier' };
