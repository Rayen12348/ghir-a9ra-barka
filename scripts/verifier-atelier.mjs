#!/usr/bin/env node
// Checks the atelier's content: node scripts/verifier-atelier.mjs [matière…]
//   - it compiles, with no warning; every "sec" exists; every pattern accepts its own model answer
//   - code: the solution passes, the broken program fails, an empty file fails, every blank is needed
//   - exercises: 300 seeds each, their own answers accepted, their known mistakes really wrong
import katex from 'katex';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { compiler, ateliers, EXOS } from './atelier.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const js = (f) => import(pathToFileURL(path.join(ROOT, 'src/js/atelier', f)));
const plain = (x) => String(x ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘`]/g, "'").replace(/œ/g, 'oe').replace(/\s+/g, ' ').trim();
const strip = (h) => String(h).replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\u00a0/g, ' ');
const ENGINES = { rn: null, iot: async () => (await js('engines/iot.js')).verifierIot, mongo: async () => (await js('engines/mongo.js')).verifierMongo, mapreduce: async () => (await js('engines/mapreduce.js')).verifierJob, xml: async () => (await js('engines/xml.js')).verifierXml, spring: async () => (await js('engines/spring.js')).verifierSpring,
  // Java is not run here (atelier/outils/enregistrer-dar.mjs does that): this checks the comparison the published site makes.
  java: async () => { const { keyLines, repaired } = await js('engines/java-compare.js'); return (x, files) => { const L = (x.bug ? repaired : keyLines)(x, files); return { ok: L.length > 0 && L.every((l) => l.ok), tests: L.map((l) => ({ n: `${l.file} ${l.label || ''}`, ok: l.ok, d: l.line })) }; }; } };

async function check(id) {
  const bad = [];
  const say = (t) => bad.push(t);
  const { vue, cours, resume, alertes } = await compiler(id);
  alertes.forEach(say);
  const secs = new Set(cours.flatMap((c) => c.sections.map((s) => s.id)));
  const seen = new Set([...secs, ...cours.map((c) => c.id)]);
  for (const q of vue.qcm) if (q.sec && !seen.has(q.sec)) say(`QCM « ${strip(q.q).slice(0, 50)} » : section ${q.sec} inconnue`);
  for (const q of vue.qcm) if (q.t === 'match' && new Set(q.p.map((p) => p[1])).size < 2) say(`association sans choix : ${q.q}`);
  for (const q of vue.qcm) if (q.t === 'bug' && q.a < 0) say(`bug sans ligne fautive : ${q.q}`);
  for (const t of [...vue.textes, ...vue.tableaux, ...vue.schemas, ...vue.code]) { const s = t.sec ?? t.section; if (s && !seen.has(s)) say(`${t.id} : section ${s} inconnue`); if (!vue.chapitres.some((c) => c.id === t.c)) say(`${t.id} : chapitre ${t.c} inconnu`); }
  for (const t of vue.textes) { const p = plain(strip(t.modele)); for (const c of t.cles) if (!new RegExp(c.re).test(p)) say(`${t.id} : le modèle ne contient pas « ${strip(c.n)} » (${c.re})`); }
  for (const t of vue.tableaux) if (t.cellules.length !== t.tetes.length || t.cellules.some((L) => L.length !== t.colonnes.length)) say(`${t.id} : tableau de ${t.tetes.length} × ${t.colonnes.length}, cases ${t.cellules.map((L) => L.length).join(', ')}`);
  for (const q of vue.qcm) if (q.t === 'fill' && (!q.b.length || (q.brut.match(/\[\[\d+\]\]/g) || []).length !== q.b.length || /\{\{|\|.*\}\}/.test(q.brut))) say(`trous mal lus : ${q.brut.slice(0, 80)}`);
  for (const t of vue.tableaux) t.cellules.forEach((L, i) => L.forEach((c, j) => { if (!new RegExp(c.re).test(plain(strip(c.m)))) say(`${t.id} : case ${i + 1},${j + 1} refuse son modèle « ${strip(c.m)} »`); }));
  for (const s of vue.schemas) { const N = new Set(s.noeuds.map((n) => n.id)); for (const n of s.noeuds) if (!new RegExp(n.re).test(plain(n.t))) say(`${s.id} : le cadre « ${n.t} » refuse son propre texte`); for (const l of s.liens) { if (!N.has(l.de) || !N.has(l.vers)) say(`${s.id} : flèche ${l.de} → ${l.vers}`); if (l.re && !new RegExp(l.re).test(plain(l.t))) say(`${s.id} : la flèche « ${l.t} » refuse son texte`); } }
  for (const [k, l] of [['textes', vue.textes], ['tableaux', vue.tableaux], ['schemas', vue.schemas], ['code', vue.code], ['cartes', vue.cartes]]) if (new Set(l.map((x) => x.id)).size !== l.length) say(`deux ${k} ont le même identifiant`);
  for (const c of vue.cartes) if (!vue.chapitres.some((x) => x.id === c.c)) say(`carte « ${strip(c.r)} » : chapitre ${c.c}`);
  for (const x of vue.examens) for (const p of x.parties) { if (p.code && !vue.code.some((c) => c.id === p.code)) say(`${x.id} : programme ${p.code} inconnu`); if (!p.pts) say(`${x.id} : partie sans points`); if (!p.qcm && !p.items && !p.code && !p.etape && !p.ask && !(p.html && p.corr)) say(`${x.id} : « ${strip(p.titre)} » n’a rien à faire`); if (p.items) { const t = p.items.reduce((a, i) => a + (i.pts || 0), 0); if (Math.abs(t - p.pts) > 0.011) say(`${x.id} : « ${strip(p.titre)} » vaut ${p.pts} points, ses questions ${t}`); } }
  if (vue.examens.some((x) => x.parties.some((p) => p.etape))) { const { gradeStep } = await js('engines/java-compare.js'); for (const x of vue.examens) for (const p of x.parties) if (p.etape) { const e = p.etape; const t = e.modele && strip(e.modele); const g = gradeStep(e, { titre: e.libre?.but, code: t, texte: t, lignes: e.instructions?.map((k) => ({ com: k.com, code: k.code })) }); if (Math.abs(g.points - p.pts) > 0.011) say(`${x.id} : « ${strip(p.titre)} », la correction ne vaut que ${g.points} sur ${p.pts}`); if (gradeStep(e, {}).points) say(`${x.id} : « ${strip(p.titre)} », une copie blanche a des points`); } }
  for (const b of vue.blancs) for (const q of b.ids) if (!vue.qcm.some((x) => x.id === q)) say(`${b.id} : question ${q} inconnue`);
  // Code
  let ran = 0;
  for (const x of vue.code) {
    if (!ENGINES[x.moteur]) continue;
    const run = await ENGINES[x.moteur]();
    const files = (k) => Object.fromEntries(x.fichiers.map((f) => [f.nom, f.donne ? f.sol : k(f)]));
    const ok = await run(x, files((f) => f.sol));
    ran += 1;
    if (!ok.ok) say(`${x.id} : la solution échoue. ${ok.message ? strip(ok.message) : ''} ${(ok.tests || []).filter((t) => !t.ok).map((t) => `${strip(t.n)} : ${strip(t.d || '')}`).join(' | ')}`);
    const start = await Promise.resolve().then(() => run(x, files((f) => (x.bug ? f.base : f.completer)))).catch(() => ({ ok: false }));
    if (start.ok && x.fichiers.some((f) => !f.donne && (x.bug ? f.base !== f.sol : f.completer.trim() !== f.sol.trim()))) say(`${x.id} : ${x.bug ? 'le programme cassé' : 'le programme à compléter'} passe déjà`);
    if (!x.bug && x.moteur !== 'java') for (const f of x.fichiers.filter((y) => y.trous)) for (const [i, t] of f.trous.trous.entries()) for (const alt of t) {
      const src = f.trous.texte.replace(/\uE000(\d+)\uE001/g, (_, j) => (+j === i ? alt : f.trous.trous[j][0]));
      const r = await run(x, { ...files((y) => y.sol), [f.nom]: src });
      if (!r.ok) say(`${x.id} : la réponse « ${alt} » du trou ${i + 1} est refusée`);
    }
  }
  // Exercises
  let nex = 0;
  if (EXOS[id]) {
    const { rng, right } = await js('exos/outils.js');
    const L = (await js(`exos/${EXOS[id]}.js`)).default;
    nex = L.length;
    for (const x of L) {
      if (!vue.chapitres.some((c) => c.id === x.c)) say(`${x.id} : chapitre ${x.c}`);
      if (x.sec && !seen.has(x.sec)) say(`${x.id} : section ${x.sec}`);
      try {
        for (let s = 1; s <= 300; s += 1) {
          const g = x.gen(rng(s * 7919));
          const F = [...(g.f || []), ...(g.grille?.lignes.flat().filter((c) => c && typeof c === 'object') || [])];
          if (!F.length || !g.sol || !g.q) { say(`${x.id} (${s}) : incomplet`); break; }
          if (/NaN|undefined|Infinity/.test(`${g.q}${g.sol}${JSON.stringify(g.f ?? "")}`)) { say(`${x.id} (${s}) : NaN ou undefined`); break; }
          const wrong = F.find((f) => f.a === undefined || (f.t !== 'choix' && f.t !== 'txt' && !Number.isFinite(f.a)) || (f.t === 'choix' && (!f.o.includes(f.a) || new Set(f.o).size !== f.o.length)));
          if (wrong) { say(`${x.id} (${s}) : champ « ${wrong.l} » mal formé`); break; }
          // Every formula on the page must be read by KaTeX, not shown as raw code.
          if (s <= 40) for (const t of [g.q, g.sol, g.aide, x.desc, ...F.flatMap((f) => [f.l, ...(f.err || []).map((e) => e[1])])]) for (const [, k, k2] of String(t ?? '').replace(/`[^`]+`/g, '').matchAll(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g)) try { katex.renderToString(k ?? k2, { throwOnError: true, strict: false }); } catch (e) { say(`${x.id} (${s}) : formule « ${(k ?? k2).slice(0, 60)} »`); s = 999; break; }
          // The shown solution, rounded as the page writes it, must be accepted.
          const tight = F.find((f) => { const v = f.t === 'choix' ? f.a : f.t === 'txt' ? f.montre ?? [].concat(f.a).find((y) => !(y instanceof RegExp)) : Number(f.a).toLocaleString('fr-FR', { maximumFractionDigits: f.dec ?? 4 }); return !right(f, v); });
          if (tight) { say(`${x.id} (${s}) : « ${tight.l} » refuse sa propre réponse ${tight.a}`); break; }
        }
      } catch (e) { say(`${x.id} : ${e.message}`); }
    }
  }
  return { id, bad, n: { ...resume.n, exos: nex, exécutés: ran } };
}
const wanted = process.argv.slice(2).length ? process.argv.slice(2) : [...ateliers()];
const out = await Promise.all(wanted.map((id) => check(id).catch((e) => ({ id, bad: [e.stack], n: {} }))));
let k = 0;
for (const r of out) { console.log(`${r.bad.length ? '✗' : '✓'} ${r.id}  ${Object.entries(r.n).map(([a, b]) => `${a} ${b}`).join(' · ')}`); for (const b of r.bad.slice(0, 40)) console.log(`    ${b}`); k += r.bad.length; }
process.exit(k ? 1 : 0);
