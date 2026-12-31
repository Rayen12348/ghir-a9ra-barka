// The section ids of a matière's course, to write the "sec" of the questions:
// node atelier/outils/sections.mjs <matière>
import { compiler } from '../../scripts/atelier.mjs';
for (const id of process.argv.slice(2)) { const { cours, alertes } = await compiler(id); for (const c of cours) console.log(`${c.id}${c.annexe ? ' (annexe)' : ''} : ${c.nom}\n   ${c.sections.map((s) => `${s.id.slice(c.id.length + 1)}=${s.titre.replace(/<[^>]+>/g, '') || '(début)'}`).join(' · ')}`); alertes.forEach((a) => console.log('!', a)); }
