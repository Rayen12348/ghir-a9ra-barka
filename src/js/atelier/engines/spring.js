// Checks a Spring exercise: the same requests go to the student's program and to the solution.
// x.essais: [[what it checks, 'GET /url', 'PUT /url {json}'…]], each on fresh data ; x.donnees: { Entity: [rows] }
import { app, readRequest, showBody } from './spring-core.js';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rich = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const cut = (t, n = 420) => (t.length > n ? `${t.slice(0, n)}…` : t);
export const answer = (r) => `<span class="${r.status < 400 ? 'in' : 'er'}">${r.status} ${r.reason}</span>${r.message ? `  ${esc(r.type)} : ${rich(r.message)}` : ''}${r.calls?.length ? `\n<span class="no">${r.calls.map(esc).join('\n')}</span>` : ''}${r.body != null ? `\n${esc(cut(showBody(r.body)))}` : ''}`;

export function verifierSpring(x, files) {
  const sol = Object.fromEntries(x.fichiers.map((f) => [f.nom, f.sol]));
  const start = (F) => app({ files: F, data: x.donnees, auto: x.auto });
  const A = start(files);
  const lines = [];
  if (A.errors.length) {
    const e = A.errors;
    return { ok: false, titre: 'L’application ne démarre pas.', tests: [], message: `<ul>${e.slice(0, 6).map((y) => `<li>${esc(y.file)}, ligne ${y.line} : ${rich(y.text)}</li>`).join('')}</ul>`, marques: e.map((y) => ({ line: y.line, text: y.text.replace(/\*\*/g, ''), file: y.file })) };
  }
  const tests = [];
  const marques = [];
  for (const [name, ...reqs] of x.essais) {
    const mine = start(files);
    const ref = start(sol);
    let ok = true;
    let why = '';
    for (const q of reqs) {
      const [m, u, b] = readRequest(q);
      const r = mine.request(m, u, b);
      const w = ref.request(m, u, b);
      lines.push(`<span class="no">${esc(name)}</span>\n${esc(m)} ${esc(u)}${b ? ` ${esc(cut(b, 120))}` : ''}\n${answer(r)}`);
      if (!ok) continue;
      if (r.status !== w.status) { ok = false; why = r.message ? `${r.compile ? `Ligne ${r.line} : ` : `<b>${r.status}</b>. `}${rich(r.message)}` : `Réponse <b>${r.status}</b>, on attend <b>${w.status}</b>.`; if (r.line) marques.push({ line: r.line, text: r.message.replace(/\*\*/g, ''), file: r.file }); } else if (!same(r.body, w.body)) { ok = false; why = `<code>${esc(m)} ${esc(u)}</code> devrait répondre <code>${esc(cut(showBody(w.body), 220)) || '(rien)'}</code>, et répond <code>${esc(cut(showBody(r.body), 220)) || '(rien)'}</code>.`; }
    }
    if (ok && !same(mine.tables(), ref.tables())) { ok = false; why = 'La réponse est bonne, mais la base n’est pas dans l’état attendu après l’appel.'; }
    tests.push({ n: esc(name), ok, d: why });
  }
  for (const [re, msg, neg] of x.exige || []) { const t = Object.entries(files).filter(([k]) => !x.fichiers.find((f) => f.nom === k)?.donne).map(([, v]) => v).join('\n'); if (new RegExp(re).test(t) === Boolean(neg)) tests.push({ n: msg, ok: false, d: '' }); }
  return { ok: tests.length > 0 && tests.every((t) => t.ok), tests, marques: marques.filter((k, i) => marques.findIndex((y) => y.line === k.line && y.file === k.file) === i), shown: lines.join('\n\n') };
}
export default {
  note: 'Ctrl + Entrée : l’application démarre et reçoit de vraies requêtes',
  async verifier(x, files, { zone } = {}) {
    const r = verifierSpring(x, files);
    if (zone) zone.innerHTML = r.shown ? `<div class="at-console" tabindex="0">${r.shown}</div>` : '';
    return r;
  },
};
