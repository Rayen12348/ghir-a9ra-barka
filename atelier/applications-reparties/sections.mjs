// "2.9" → rmi-9, "Le système réparti" → intro-s2: the DAR atelier names sections by their number or title.
const TITRES = { 'Le système réparti': 'intro-s2', 'L’application répartie': 'intro-s3', 'Service, contrat, interface': 'intro-s4', 'Les trois techniques côte à côte': 'synthese-s1' };
export function sec(s) {
  if (!s) return '';
  if (TITRES[s]) return TITRES[s];
  const m = String(s).match(/^(\d)\.(\d+)$/);
  if (!m) throw new Error(`section DAR inconnue : ${s}`);
  const [, c, n] = m;
  return `${c === '2' ? (+n < 8 ? 'archi' : 'rmi') : { 1: 'sockets', 3: 'corba', 4: 'jndi', 5: 'jms' }[c]}-${n}`;
}
