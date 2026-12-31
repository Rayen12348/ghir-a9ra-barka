// The 549 questions of the DAR atelier, in the shared format.
import { readFileSync } from 'node:fs';
const { questions } = JSON.parse(readFileSync(new URL('dar/qcm.json', import.meta.url), 'utf8'));
export default questions.map((q) => {
  const x = { ...q };
  if (q.type === 'fill') { x.brut = q.code; delete x.code; }
  if (q.type === 'bug') { x.lignes = q.code.split('\n'); x.lang = 'java'; delete x.code; } else if (q.code && q.type !== 'fill') x.code = /^(java|idl|xml|properties|text)\n/.test(q.code) ? q.code : `java\n${q.code}`;
  return x;
});
