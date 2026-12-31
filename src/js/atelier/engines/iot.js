// Checks an IoT program: Python with a simulated broker, a Mosquitto ACL file, or an IoT Core rule.
import { run, repr, truthy, PyError } from './py-mini.js';
import { matches, readAcl, allowed } from './mqtt-core.js';
import { readRule, applyRule, RegleErreur } from './regle-core.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const c = (s) => `<code>${esc(s)}</code>`;
const FR = {
  NameError: 'Ce nom n’existe pas encore : vérifie l’orthographe, ou l’ordre des lignes.', TypeError: 'Une valeur n’a pas le type attendu.', KeyError: 'Cette clé n’est pas dans le dictionnaire.', IndexError: 'La liste est plus courte que ça.', AttributeError: 'Cet objet ne connaît pas ce nom.', ZeroDivisionError: 'Division par zéro : que se passe-t-il quand la liste est vide ?', ConnectionRefusedError: 'Le broker ne répond pas, ou refuse le client.', JSONDecodeError: 'Le texte reçu n’est pas du JSON.', ModuleNotFoundError: 'Cette bibliothèque n’est pas disponible ici.', UnboundLocalError: 'Une fonction qui modifie une variable du programme doit la déclarer avec global.', PyError: '',
};
const stamp = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export function consoleOf(r, max = 46) {
  const L = [...r.out.map((x, i) => ({ t: x.t, i, h: esc(x.s) })), ...r.broker.log.filter((x) => !(x.t === 'connect' && x.from === '_test')).map((x, i) => ({ t: x.at ?? 0, i: i + 0.5, k: x.t, h: x.t === 'publish' ? `<span class="in">→ ${esc(x.from === '_test' ? 'un autre client' : x.from)} publie</span> ${esc(x.topic)}  ${esc(x.payload)}${x.qos ? `  <span class="no">QoS ${x.qos}</span>` : ''}${x.retain ? '  <span class="no">retain</span>' : ''}` : x.t === 'deliver' ? `<span class="in">← ${esc(x.to)} reçoit</span> ${esc(x.topic)}` : x.t === 'subscribe' ? `<span class="in">${esc(x.from)} s’abonne</span> à ${esc(x.topic)}  <span class="no">QoS ${x.qos}</span>` : x.t === 'connect' ? `<span class="in">${esc(x.from)} se connecte</span>` : x.t === 'refused' ? `<span class="er">refusé : ${esc(x.from)} sur ${esc(x.topic)}</span>` : x.t === 'lost' ? `<span class="er">perdu pour ${esc(x.to)}</span>` : `<span class="no">${esc(x.from)} se déconnecte</span>` }))].sort((a, b) => a.t - b.t);
  const cut = L.length > max ? [...L.slice(0, max - 6), null, ...L.slice(-5)] : L;
  return cut.map((x) => (x ? `<span class="no">${stamp(x.t)}</span>  ${x.h}` : `<span class="no">… ${L.length - max + 1} lignes de plus</span>`)).join('\n') || '<span class="no">(le programme n’affiche et ne publie rien)</span>';
}
const errorOf = (e) => ({ ok: false, tests: [], titre: e.type === 'SyntaxError' ? 'Python n’arrive pas à lire ce programme.' : 'Le programme s’arrête sur une erreur.', message: `<p>${e.line ? `Ligne ${e.line} : ` : ''}${e.type === 'SyntaxError' ? '' : `<strong>${esc(e.type)}</strong> `}${esc(e.message)}</p>${FR[e.type] ? `<p>${FR[e.type]}</p>` : ''}`, marques: e.line ? [{ line: e.line, text: e.type === 'SyntaxError' ? e.message : `${e.type} : ${e.message}` }] : [] });

export function verifierPython(x, files) {
  const mine = x.fichiers.filter((f) => !f.donne).map((f) => files[f.nom]); const given = x.fichiers.filter((f) => f.donne).map((f) => files[f.nom]);
  const src = mine.join('\n'); const cache = new Map();
  const go = (monde = {}) => { const o = { ...x.monde, ...monde, avant: given.join('\n') || undefined }; const k = JSON.stringify(monde); if (!cache.has(k)) { let r; try { r = run(src, o); } catch (e) { if (!(e instanceof PyError)) throw e; r = { error: e, out: [], broker: { log: [], clients: new Map() } }; } cache.set(k, r); } return cache.get(k); };
  const main = go();
  if (main.error && !x.monde?.erreur) return { ...errorOf(main.error), r: main };
  const tests = [];
  for (const t of x.tests) {
    const r = t.monde ? go(t.monde) : main;
    let ok = false; let d = t.d || '';
    if (r.error) { tests.push({ n: t.n, ok, d: `Le programme s’arrête : ${c(`${r.error.type} : ${r.error.message}`)}${r.error.line ? `, ligne ${r.error.line}` : ''}. ${d}` }); continue; }
    const pubs = (f) => r.broker.log.filter((y) => y.t === 'publish' && y.from !== '_test' && (!f || matches(f, y.topic)));
    try {
      if (t.py) { const v = repr(r.eval(t.py)); ok = t.v === undefined ? v === 'True' : v === t.v || (/^-?\d+(\.0)?$/.test(v) && /^-?\d+(\.0)?$/.test(t.v) && +v === +t.v); if (!ok) d = `${t.v === undefined ? '' : `${c(t.py)} : on attend ${c(t.v)}, tu obtiens ${c(v)}. `}${d}`; }
      if (t.pubs) { const [f, a, b = a] = t.pubs; const n = pubs(f).length; ok = n >= a && n <= b; if (!ok) d = `${n ? `${n} message(s) publié(s)` : 'Aucun message publié'} sur ${c(f)}, on en attend ${a === b ? a : `de ${a} à ${b}`}. ${d}`; }
      if (t.charge) { const [f, code, i = 0] = t.charge; const L = pubs(f); const m = L.at(i); if (!m) d = `Aucun message sur ${c(f)}. ${d}`; else { let j = null; try { j = JSON.parse(m.payload); } catch { /* not JSON */ } if (j === null || typeof j !== 'object') d = `Le message publié n’est pas un objet JSON : ${c(m.payload)}. ${d}`; else { ok = L.length > 0 && [...(i === 'tous' ? L : [m])].every(() => truthy(r.eval(`(lambda m: ${code})(__import_json(${JSON.stringify(m.payload)}))`))); if (!ok) d = `Reçu : ${c(m.payload)}. ${d}`; } } }
      if (t.qos) { const [f, q] = t.qos; const L = pubs(f); ok = L.length > 0 && L.every((m) => m.qos === q); if (!ok) d = L.length ? `Tu publies en QoS ${L.find((m) => m.qos !== q).qos}. ${d}` : `Aucun message sur ${c(f)}. ${d}`; }
      if (t.retain) { const [f, q] = t.retain; const L = pubs(f); ok = L.length > 0 && L.every((m) => !!m.retain === q); }
      if (t.abonne) { const L = r.broker.log.filter((y) => y.t === 'subscribe' && y.from !== '_test'); ok = L.some((y) => t.abonne.includes(y.topic) && (t.q === undefined || y.qos === t.q)); if (!ok) d = `${L.length ? `Tu t’abonnes à ${L.map((y) => `${c(y.topic)} en QoS ${y.qos}`).join(', ')}.` : 'Aucun abonnement.'} ${d}`; }
      if (t.recoit !== undefined) { const n = r.broker.log.filter((y) => y.t === 'deliver' && y.to !== '_test').length; ok = n === t.recoit; if (!ok) d = `Ton programme reçoit ${n} message(s) sur ${t.recoit}. ${d}`; }
      if (t.sortie) { const o = r.out.map((y) => y.s).join('\n'); ok = new RegExp(t.sortie, 'im').test(o) && !(t.sans && new RegExp(t.sans, 'im').test(o)); }
      if (t.lignes) { ok = r.out.length === t.lignes; if (!ok) d = `${r.out.length} ligne(s) affichée(s), on en attend ${t.lignes}. ${d}`; }
      if (t.client) { const k = r.net.clients[0]; ok = !!k && Object.entries(t.client).every(([a, b]) => k[a] === b); if (!ok && !k) d = `Le client ne se connecte pas. ${d}`; }
    } catch (e) { if (!(e instanceof PyError)) throw e; ok = false; d = `${c(`${e.type} : ${e.message}`)} ${d}`; }
    tests.push({ n: t.n, ok, d });
  }
  return { ok: tests.every((t) => t.ok), tests, r: main };
}
export function verifierAcl(x, files) {
  const src = files[x.fichiers.find((f) => !f.donne).nom]; const { rules, errors } = readAcl(src);
  if (errors.length) return { ok: false, titre: 'Le fichier contient une ligne que Mosquitto refuse.', message: `<p>Ligne ${errors[0].line} : ${esc(errors[0].text)}</p>`, tests: [], marques: errors.map((e) => ({ line: e.line, text: e.text })) };
  const tests = x.acces.map(([u, act, topic, want, d]) => { const got = allowed(rules, u, act, topic); return { n: `${c(u)} ${want ? 'peut' : 'ne peut pas'} ${act === 'write' ? 'publier sur' : 'lire'} ${c(topic)}`, ok: got === want, d: d || (want ? 'Aucune ligne ne lui donne ce droit.' : 'Une ligne lui donne ce droit : elle est trop large.') }; });
  return { ok: tests.every((t) => t.ok), tests, table: tests };
}
export function verifierRegle(x, files) {
  const src = files[x.fichiers.find((f) => !f.donne).nom]; const sol = readRule(x.fichiers.find((f) => !f.donne).sol);
  let r; let R;
  try { r = readRule(src); R = x.messages.map(([topic, payload], i) => applyRule(r, { topic, payload, t: 1767168000000 + i * 1000 })); } catch (e) { if (!(e instanceof RegleErreur)) throw e; return { ok: false, titre: 'IoT Core refuse cette règle.', message: `<p>Ligne ${e.line} : ${esc(e.message)}</p>`, tests: [], marques: [{ line: e.line, text: e.message }] }; }
  const W = x.messages.map(([topic, payload], i) => applyRule(sol, { topic, payload, t: 1767168000000 + i * 1000 }));
  const eq = (a, b) => JSON.stringify(Object.entries(a || {}).sort()) === JSON.stringify(Object.entries(b || {}).sort());
  const tests = []; const say = (i) => `${c(x.messages[i][0])} ${c(JSON.stringify(x.messages[i][1]))}`;
  const miss = W.findIndex((w, i) => w && !R[i]); const more = W.findIndex((w, i) => !w && R[i]); const diff = W.findIndex((w, i) => w && R[i] && !eq(w, R[i]));
  tests.push({ n: 'Aucun message utile n’est oublié', ok: miss < 0, d: miss < 0 ? '' : `La règle ignore ${say(miss)}.` });
  tests.push({ n: 'Aucun message de trop', ok: more < 0, d: more < 0 ? '' : `La règle garde ${say(more)}.` });
  tests.push({ n: 'Les bons champs sont gardés', ok: diff < 0 && R.some(Boolean), d: diff < 0 ? 'La règle ne garde rien.' : `On attend ${c(JSON.stringify(W[diff]))}, tu obtiens ${c(JSON.stringify(R[diff]))}.` });
  return { ok: tests.every((t) => t.ok), tests, R };
}
export const verifierIot = (x, files) => (x.mode === 'acl' ? verifierAcl : x.mode === 'regle' ? verifierRegle : verifierPython)(x, files);

export default {
  note: 'Le programme tourne dans la page, avec un broker simulé. Le temps est accéléré : time.sleep(5) avance l’horloge de 5 secondes',
  async verifier(x, files, { zone } = {}) {
    const v = verifierIot(x, files);
    if (zone) zone.innerHTML = v.r?.out ? `<div class="at-console" tabindex="0">${consoleOf(v.r)}</div>` : v.R ? `<div class="at-console" tabindex="0">${x.messages.map(([t, p], i) => `${v.R[i] ? '<span class="in">gardé </span>' : '<span class="no">ignoré</span>'} ${esc(t)}  ${esc(JSON.stringify(p))}${v.R[i] ? `\n       <span class="in">→</span> ${esc(JSON.stringify(v.R[i]))}` : ''}`).join('\n')}</div>` : '';
    return v;
  },
};
