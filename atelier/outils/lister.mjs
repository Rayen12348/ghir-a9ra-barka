// Lists the guide's QCM questions, to write the qcmGuide letters of index.mjs: node atelier/outils/lister.mjs big-data
const id = process.argv[2];
const g = await import(`../${id}/guide/exams.mjs`).catch(() => null);
g?.default.forEach((e, i) => { console.log(`# ${i} ${e.t} (${e.qs.length})`); e.qs.forEach((q, j) => console.log(`${j + 1}. ${q.q.replace(/\n/g, ' ').slice(0, 88)} => ${q.o.slice(0, q.n || 1).join(' + ').slice(0, 50)}`)); });
const s = await import(`../${id}/guide/sujets.mjs`).catch(() => null);
if (s) for (const [k, L] of Object.entries(s.default)) { console.log(`# ${k} (${L.length})`); L.forEach((q, j) => console.log(`${j + 1}. ${q.q.replace(/\n/g, ' ').slice(0, 88)}`)); }
