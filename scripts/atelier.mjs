// Compiles atelier/<matière>/ (the exercises) into dist/data/atelier/*.json.
//
//   atelier/<matière>/index.mjs   chapters, labs, exams: what the matière contains
//   atelier/<matière>/guide/      the sources of its "guide complet" (course, QCM, practice exams)
//   atelier/<matière>/*.mjs       questions, written questions, code exercises, diagrams
//
// Text is written in the guides' Markdown: callouts (> [!retenir]), sketches (@@fig nom),
// maths ($…$), QCM placed inside an exam (@@qcm nom 1-14).

import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { Marked } from 'marked';
import hljs from 'highlight.js';
import katex from 'katex';

const ROOT = path.resolve(import.meta.dirname, '..');
export const ATELIER = path.join(ROOT, 'atelier');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 8);

hljs.registerLanguage('idl', (h) => ({ keywords: 'module interface struct typedef sequence in out inout long short unsigned float double boolean char octet string void', contains: [h.C_LINE_COMMENT_MODE] }));
const LANG = { js: 'javascript', jsx: 'javascript', xsd: 'xml', algo: null, text: null, console: null };
export function colorer(code, lang) {
  const l = lang in LANG ? LANG[lang] : lang;
  return l && hljs.getLanguage(l) ? hljs.highlight(code, { language: l }).value : esc(code);
}

// ── Code exercises ───────────────────────────────────────────────────────
// One annotated source, three levels of the same code exercise.
//   //§ text      starts an instruction to write (level 2); a line with //§ alone ends it.
//                 The comment sign follows the language: //§, #§, <!--§ … -->
//   ⟦answer¦other answer⟧   a blank (level 1)
const TROU = /⟦([^⟧]*)⟧/g;
const DEBUT = /^(\s*)(\/\/|#|--|<!--)§\s?(.*?)\s*(?:-->)?$/;
const premier = (t) => t.split('¦')[0];
const commentaire = (m) => `${m[1]}${m[2]} ${m[3]}${m[2] === '<!--' ? ' -->' : ''}`;

function solution(src) {
  return src.split('\n').flatMap((l) => {
    const m = l.match(DEBUT);
    return m ? (m[3] ? [commentaire(m)] : []) : [l];
  }).join('\n').replace(TROU, (_, t) => premier(t)).replace(/^\n/, '');
}
function aTrous(src) {
  const trous = [];
  const texte = solution(src.replace(TROU, (_, t) => {
    trous.push(t.split('¦'));
    return `\uE000${trous.length - 1}\uE001`;
  }));
  return { texte, trous };
}
function aCompleter(src) {
  const out = [];
  let dans = false;
  for (const l of src.replace(/^\n/, '').split('\n')) {
    const m = l.match(DEBUT);
    if (m) {
      dans = Boolean(m[3]);
      if (dans) out.push(commentaire(m), m[1]);
      continue;
    }
    if (!dans) out.push(l.replace(TROU, (_, t) => premier(t)));
  }
  return out.join('\n');
}

// ── Markdown ─────────────────────────────────────────────────────────────
const md = new Marked({ gfm: true });
md.use({
  extensions: [{
    name: 'math', level: 'inline', start: (s) => s.indexOf('$'),
    tokenizer(s) {
      const m = s.match(/^\$\$([\s\S]+?)\$\$/) || s.match(/^\$([^$\n]+?)\$/);
      if (m) return { type: 'math', raw: m[0], x: m[1], d: m[0][1] === '$' };
    },
    renderer: (t) => katex.renderToString(t.d ? t.x : t.x.replace(/\\frac/g, '\\dfrac'), { displayMode: t.d, output: 'html', throwOnError: true, strict: 'error' }),
  }],
});
let ici = null; // the matière being compiled: folder of its snippets, its QCM inside exams

const bloc = (html, titre, cls = '') => `<div class="code ${cls}">${titre ? `<div class="code-t">${esc(titre)}</div>` : ''}<pre><code>${html}</code></pre></div>`;
const lireExtrait = (f) => fs.readFileSync(path.join(ATELIER, ici.id, 'guide/snip', f), 'utf8').trimEnd();
md.use({
  renderer: {
    code({ text, lang }) {
      const [l, ...t] = (lang || 'text').split(' ');
      if (l === 'trou' || l === 'plein' || l === 'snip') {
        const [f, ...titre] = t;
        const src = lireExtrait(f);
        const ext = f.split('.').pop();
        if (l === 'snip') return bloc(colorer(src, ext), titre.join(' '));
        // ⟦answer⟧ = a blank, ⟪wrong|fixed⟫ = an error to correct
        const plein = l === 'plein';
        const html = esc(src).replace(/⟪([\s\S]*?)\|([\s\S]*?)⟫/g, (m, a, b) => (plein ? b.split('\n').map((x) => (x.trim() ? x.replace(/^(\s*)([\s\S]*)$/, '$1<mark>$2</mark>') : x)).join('\n') : a))
          .replace(/⟦([\s\S]*?)⟧/g, (m, a) => (plein ? `<mark>${a}</mark>` : '<span class="blanc"></span>'));
        return bloc(html, titre.join(' '));
      }
      if (l === 'cadre') return '<p class="papier">Dessine ta réponse sur une feuille, puis compare avec la correction.</p>';
      if (l === 'tableau') {
        const [h, ...r] = text.split('\n').map((x) => x.split('|').map((c) => md.parseInline(c.trim())));
        return `<div class="tab"><table><thead><tr>${h.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${r.map((x) => `<tr>${h.map((_, i) => `<td>${x[i] || ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      }
      if (l === 'bmc') return bmc(text);
      if (l === 'epreuve') return epreuve(text);
      return bloc(colorer(text, l), t.join(' '), l === 'console' ? 'console' : '');
    },
    table({ header, rows }) {
      const cell = (c, tag) => `<${tag}${c.align ? ` style="text-align:${c.align}"` : ''}>${this.parser.parseInline(c.tokens)}</${tag}>`;
      return `<div class="tab"><table><thead><tr>${header.map((c) => cell(c, 'th')).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => cell(c, 'td')).join('')}</tr>`).join('')}</tbody></table></div>`;
    },
  },
});
// Business Model Canvas: lines "P: …", "A: …" (items separated by " ; ").
const CASES = { P: 'Partenaires clés', A: 'Activités clés', R: 'Ressources clés', V: 'Proposition de valeur', L: 'Relations clients', D: 'Canaux de distribution', S: 'Segments de clients', C: 'Structure de coûts', E: 'Flux de revenus' };
function bmc(text) {
  const v = Object.fromEntries(text.split('\n').filter((l) => /^[A-Z]:/.test(l)).map((l) => [l[0], l.slice(2).trim()]));
  return `<div class="bmc">${Object.entries(CASES).map(([k, n]) => `<div class="bmc-${k}"><b>${n}</b>${v[k] ? `<ul>${v[k].split(/\s*;\s*/).map((x) => `<li>${md.parseInline(x)}</li>`).join('')}</ul>` : ''}</div>`).join('')}</div>`;
}
function epreuve(text) {
  const rows = [];
  for (const L of text.split('\n')) {
    const k = L[0];
    const v = L.slice(2);
    if (k === 'R') { rows.push([v, '']); continue; }
    rows.at(-1)[1] += k === 'D' ? '<div class="pointille"></div>'.repeat(+v) : k === 'F' ? `<div class="ligne-c"><code>${esc(v)}</code> <span class="blanc"></span></div>`
      : k === 'I' ? v.split(',').map((n) => `<div class="ligne-c">//Instruction ${n} : <span class="blanc"></span></div>`).join('') : k === 'C' ? `<pre>${esc(v)}</pre>` : `<div>${md.parseInline(v)}</div>`;
  }
  return `<div class="tab"><table><tbody>${rows.map(([p, c]) => `<tr><td>${c}</td><td class="pts">${esc(p)}</td></tr>`).join('')}</tbody></table></div>`;
}

export const NOMS = { astuce: 'Astuce mémo', simple: 'En simple', def: 'Définition', retenir: 'À retenir', piege: 'Piège', note: 'Remarque', plus: 'Complément, hors cours', exemple: 'Exemple', essai: 'Testé en vrai', rep: 'Réponse' };
// French spacing outside code: no line break before : ; ? !
function typo(html) {
  let off = 0;
  return html.split(/(<[^>]+>)/).map((t) => {
    if (t[0] === '<') {
      if (/^<(pre|code|svg|math)\b/.test(t)) off += 1;
      else if (/^<\/(pre|code|svg|math)/.test(t)) off -= 1;
      return t;
    }
    return off ? t : t.replace(/ ([:;?!»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/'/g, '’').replace(/&#39;/g, '’');
  }).join('');
}
export const enligne = (s) => typo(md.parseInline(String(s)));
function brut(src) {
  const out = [];
  const lines = src.split('\n');
  let buf = [];
  let fence = false;
  const flush = () => {
    if (buf.length) out.push(md.parse(buf.join('\n')));
    buf = [];
  };
  for (let i = 0; i < lines.length; i += 1) {
    const L = lines[i];
    let m;
    if (/^```/.test(L)) fence = !fence;
    if (fence) { buf.push(L); continue; }
    if ((m = L.match(/^> \[!(\w+)\]\s*(.*)$/))) {
      flush();
      const b = [];
      while (i + 1 < lines.length && /^>/.test(lines[i + 1])) b.push(lines[++i].replace(/^> ?/, ''));
      out.push(`<aside class="co ${m[1]}"><p class="co-t">${NOMS[m[1]] || m[1]}${m[2] ? `<span> : ${md.parseInline(m[2])}</span>` : ''}</p>${brut(b.join('\n'))}</aside>`);
      continue;
    }
    if ((m = L.match(/^@@fig (\w+)\s*(?:\|\s*(.*))?$/))) { flush(); out.push(`<figure><svg class="sk" data-n="${m[1]}"></svg>${m[2] ? `<figcaption>${md.parseInline(m[2])}</figcaption>` : ''}</figure>`); ici?.figs?.add(m[1]); continue; }
    if ((m = L.match(/^@@img (\S+) (\d+)\s*(?:\|\s*(.*))?$/))) { flush(); out.push(`<figure><img loading="lazy" src="data/atelier/img/${ici.id}/${m[1]}.png" style="width:${m[2]}%" alt="">${m[3] ? `<figcaption>${md.parseInline(m[3])}</figcaption>` : ''}</figure>`); continue; }
    if ((m = L.match(/^@@(cols|col|endcols)$/))) { flush(); out.push({ cols: '<div class="cols"><div>', col: '</div><div>', endcols: '</div></div>' }[m[1]]); continue; }
    if ((m = L.match(/^@@abc (.*)$/))) { flush(); out.push(`<ol class="abc">${m[1].split('||').map((x) => `<li>${md.parseInline(x.trim())}</li>`).join('')}</ol>`); continue; }
    if ((m = L.match(/^@@(qcm|cle) (\w+)(?: (\d+)-(\d+))?$/))) { flush(); out.push(`<!--${m[1]}:${m[2]}:${m[3] || 1}:${m[4] || 99}-->`); continue; }
    if (/^@@(break|toc|chap)/.test(L)) { flush(); continue; }
    if (/^<div class="cart">/.test(L)) { flush(); out.push(L); continue; }
    buf.push(L);
  }
  flush();
  return out.join('\n');
}
export const rendre = (src) => typo(brut(src));

// ── Course ───────────────────────────────────────────────────────────────
const lire = (id, f) => fs.readFileSync(path.join(ATELIER, id, 'guide', f.endsWith('.md') ? f : `${f}.md`), 'utf8');
const titreDe = (src) => { const m = src.match(/^@@chap (.*?) \| (.*?) \| (.*)$/m); return m ? { no: m[1], titre: m[2], phrase: enligne(m[3]) } : null; };
// A file may hold several chapters: [["@@chap …", body], …]
const decouper = (src) => src.split(/^(?=@@chap )/m).filter((x) => x.trim());
function sections(src, prefixe) {
  const out = [];
  let fence = false;
  let cour = { titre: null, L: [] };
  const L = [];
  for (const l of src.split('\n')) {
    if (/^```/.test(l)) fence = !fence;
    const m = !fence && l.match(/^## (.*)$/);
    if (m) { L.push(cour); cour = { titre: m[1], L: [] }; } else cour.L.push(l);
  }
  L.push(cour);
  let n = 0;
  for (const s of L) {
    const texte = s.L.join('\n');
    if (!s.titre && !texte.replace(/^@@.*$/gm, '').trim() && !/@@fig|@@img/.test(texte)) continue;
    const m = (ici?.sous && s.titre?.match(/^\d+\.(\d+)\s+(.*)$/)) || s.titre?.match(/^(\d+)\.\s*(.*)$/); // "3. …", or "1.10 …"
    n = m ? +m[1] : n + 1;
    out.push({ id: `${prefixe}-${m ? m[1] : `s${n}`}`, no: m ? (ici?.sous ? s.titre.split(' ')[0].replace(/\.$/, '') : m[1]) : '', titre: s.titre ? enligne(m ? m[2] : s.titre) : '', html: rendre(texte), brut: texte });
  }
  return out;
}

// ── Questions ────────────────────────────────────────────────────────────
const fence = (c) => { const [l, ...r] = c.split('\n'); return colorer(r.join('\n'), l); };
export function question(q, i) {
  const x = { id: q.id || `n${hash(q.type + q.q + (q.brut || '') + (q.code || '') + (q.lignes || []).join('') + (q.type === 'match' ? q.pairs.flat().join('') : ''))}`, c: q.chap, t: q.type, q: enligne(q.q), e: q.exp ? enligne(q.exp) : '' };
  if (q.code) x.code = fence(q.code);
  if (q.src) x.src = q.src;
  if (q.sec) x.sec = q.sec;
  if (q.type === 'single' || q.type === 'multi') {
    x.o = q.opts.map(enligne);
    x.a = q.a;
    if (new Set(q.opts).size !== q.opts.length) throw new Error(`question ${i} : deux réponses identiques (${q.q})`);
    if (q.fixe) x.fixe = 1;
  } else if (q.type === 'tf') x.a = !!q.a;
  else if (q.type === 'num') Object.assign(x, { a: q.a, tol: q.tol ?? 0, u: q.u || '' });
  else if (q.type === 'match') x.p = q.pairs.map((p) => p.map(enligne));
  else if (q.type === 'order') x.i = q.items.map(enligne);
  else if (q.type === 'fill') { x.b = q.blanks; x.brut = q.brut; } else if (q.type === 'bug') { x.l = q.lignes.map((l) => colorer(l, q.lang)); x.a = q.a; } else throw new Error(`type de question inconnu : ${q.type}`);
  return x;
}
// Guides: Q(question, [right answers first, then the wrong ones], why, { n: how many are right, c: code })
const duGuide = (q, chap, id, src) => ({ id, chap, type: (q.n || 1) > 1 ? 'multi' : 'single', q: q.q, code: q.c, opts: q.o, a: (q.n || 1) > 1 ? q.o.slice(0, q.n).map((_, i) => i) : 0, exp: q.w, src });
const duSujet = (q, chap, id, src) => { const a = [...q.r].map((l) => 'abcdef'.indexOf(l)); return { id, chap, type: a.length > 1 ? 'multi' : 'single', q: q.q, code: q.c, opts: q.o, a: a.length > 1 ? a : a[0], exp: q.w, src, fixe: true }; };

// The questions inside an exercise: "1. …", "**1.** …", "**a.** … **b.** …", "@@abc … || …" → { avant, items: [{ no, src }] }
export function decomposer(src) {
  const avant = [];
  const items = [];
  let dans = false;
  let cour = null;
  const nouveau = (no, txt) => { cour = { no, L: [txt] }; items.push(cour); };
  const suivante = (l) => String.fromCharCode(l.charCodeAt(0) + 1);
  for (const l of src.split('\n')) {
    if (/^```/.test(l)) dans = !dans;
    if (/^@@break/.test(l)) continue;
    let m;
    if (!dans && (m = l.match(/^@@abc (.*)$/))) { m[1].split('||').forEach((x, i) => nouveau('abcdefghij'[i], x.trim())); continue; }
    if (!dans && ((m = l.match(/^(\d+)\. (.*)$/)) || (m = l.match(/^\*\*(\d+|[a-j])\.?\*\*\.? (.*)$/)) || (m = l.match(/^\*\*([a-j])\. (.*)$/)))) {
      // The start of a numbered list inside an answer isn't a new question.
      const attendu = !items.length ? ['1', 'a'].includes(m[1]) : /\d/.test(m[1]) ? +m[1] === +items.at(-1).no + 1 : m[1] === suivante(items.at(-1).no);
      if (attendu) {
        let reste = m[2];
        let no = m[1];
        for (;;) {
          const k = /\d/.test(no) ? null : reste.match(new RegExp(`^(.*?)\\s\\*\\*${suivante(no)}\\.\\*\\* (.*)$`));
          nouveau(no, k ? k[1] : reste);
          if (!k) break;
          no = suivante(no);
          reste = k[2];
        }
        continue;
      }
    }
    (cour ? cour.L : avant).push(l.replace(/^ {3}(?=\S|`)/, cour ? '' : '$&'));
  }
  return { avant: avant.join('\n'), items: items.map((x) => ({ no: x.no, src: x.L.join('\n').trim() })) };
}
const PTS = /\s*\*\*\((\d+(?:,\d+)?)(?:\s*(?:points?|pts?))?\)\*\*/;
function questions(sujet, corrige, pts) {
  const s = decomposer(sujet);
  if (s.items.length < 2) return null;
  const k = decomposer(corrige || '');
  const complet = s.items.every((x) => k.items.some((y) => y.no === x.no));
  const items = s.items.map((x) => { const m = x.src.match(PTS); return { no: x.no, pts: m ? +m[1].replace(',', '.') : null, html: rendre(x.src.replace(PTS, '')), corr: complet ? rendre(k.items.find((y) => y.no === x.no).src) : undefined }; });
  const reste = items.filter((x) => x.pts == null).length;
  const connus = items.reduce((a, x) => a + (x.pts || 0), 0);
  // What is left is shared in quarters of a point, the first questions getting a little more.
  const quarts = Math.max(reste, Math.round((pts - connus) * 4));
  let k4 = 0;
  for (const x of items) if (x.pts == null) { x.pts = (Math.floor(quarts / reste) + (k4 < quarts % reste ? 1 : 0)) / 4; k4 += 1; }
  return { html: rendre(s.avant), items, reste: complet ? (k.avant.trim() ? rendre(k.avant) : undefined) : rendre(corrige || '') };
}

// A long problem numbered "**1.** … @@abc …": one part for each number. Its correction starts with "**1. Titre**" (or "**1 et 2. Titre**").
function probleme(sujet, corrige) {
  if (!/^\*\*1\.\*\* /m.test(sujet) || !/^@@abc /m.test(sujet)) return null;
  const L = sujet.replace(/^@@break$/gm, '').split(/^(?=\*\*\d+\.\*\* )/m);
  const K = [...(corrige || '').matchAll(/^\*\*(\d+)(?: et (\d+))?\. ([^*]+?)\.?\*\*/gm)];
  return { avant: L[0].trim(), parties: L.slice(1).map((x) => {
    const no = x.match(/^\*\*(\d+)/)[1];
    const i = K.findIndex((k) => k[1] === no || k[2] === no);
    const corr = i < 0 ? '' : corrige.slice(K[i].index + K[i][0].length, K[i + 1]?.index).trim();
    const txt = x.replace(/^\*\*\d+\.\*\* /, '');
    const pts = +(txt.match(PTS)?.[1] || '0').replace(',', '.');
    return { no, titre: K[i]?.[3], pts, txt: txt.replace(PTS, '').trim(), corr };
  }) };
}

// A step of the DAR exam: an outline to complete, graded line by line. The patterns travel as text.
const motif = (c) => ({ nom: enligne(c.nom), p: c.p, re: c.re.source });
function etapeVue(e) {
  const modele = e.modele && (e.type === 'reponse' ? rendre(e.modele) : bloc(colorer(e.modele, e.type === 'jndi' ? 'properties' : e.langue || 'text')));
  return {
    id: e.id, type: e.type, fichier: e.fichier, lignes: e.lignes, points: e.points, ossature: e.ossature, modele,
    libre: e.titreLibre && { n: e.titreLibre.n, but: e.titreLibre.but, p: e.titreLibre.p, re: e.titreLibre.re.source },
    criteres: e.criteres?.map(motif), cles: e.cles?.map(motif),
    instructions: e.instructions?.map((k) => ({ p: k.p, but: k.but, com: k.com, code: k.code, re: k.re.source, comRe: k.comRe.source })),
  };
}
const charger = async (id, f) => { const p = path.join(ATELIER, id, f); return fs.existsSync(p) ? (await import(`${pathToFileURL(p)}?t=${fs.statSync(p).mtimeMs}`)) : null; };

// One at a time: the Markdown renderer reads "ici", the matière being compiled.
let file = Promise.resolve();
export const compiler = (id) => (file = file.catch(() => {}).then(() => compilerUne(id)));
async function compilerUne(id) {
  const conf = (await charger(id, 'index.mjs')).default;
  ici = { id, figs: new Set(), sous: conf.sousNumeros };
  const chap = Object.fromEntries(conf.chapitres.map((c) => [c.k, c.id]));
  const ids = new Set(conf.chapitres.map((c) => c.id));
  const alertes = [];

  // Course
  const cours = [];
  for (const c of conf.chapitres) {
    const src = c.cours.map((f) => { const [nom, no] = f.split('#'); return no ? decouper(lire(id, nom))[+no] : lire(id, nom); });
    const t = titreDe(src[0]);
    cours.push({ id: c.id, nom: c.nom, no: t?.no, titre: t?.titre, phrase: t?.phrase, sections: sections(src.join('\n'), c.id) });
  }
  for (const a of conf.annexes || []) {
    const [nom, no] = a.cours.split('#');
    const src = no ? decouper(lire(id, nom))[+no] : lire(id, nom);
    cours.push({ id: a.id, nom: a.nom, phrase: titreDe(src)?.phrase, annexe: true, sections: sections(src, a.id) });
  }

  // QCM
  const Q = [];
  const g = await charger(id, 'guide/exams.mjs');
  if (g && conf.qcmGuide) g.default.forEach((ex, ei) => {
    const map = conf.qcmGuide[ei];
    if (map.length !== ex.qs.length) throw new Error(`${id} : qcmGuide[${ei}] a ${map.length} lettres pour ${ex.qs.length} questions`);
    ex.qs.forEach((q, i) => Q.push(duGuide(q, chap[map[i]], `g${ei + 1}-${i + 1}`, 'guide')));
  });
  const s = await charger(id, 'guide/sujets.mjs');
  if (s && conf.qcmSujets) for (const [nom, L] of Object.entries(s.default)) {
    const map = conf.qcmSujets[nom];
    if (!map) { alertes.push(`qcmSujets.${nom} manque : le QCM de cet examen ne serait pas corrigé`); continue; }
    if (map.lettres.length !== L.length) throw new Error(`${id} : qcmSujets.${nom} a ${map.lettres.length} lettres pour ${L.length} questions`);
    L.forEach((q, i) => Q.push(duSujet(q, chap[map.lettres[i]], `${nom}-${i + 1}`, map.src)));
  }
  const nq = await charger(id, 'qcm.mjs');
  if (nq) for (const q of nq.default) Q.push(q);
  const toutes = Q.map((q, i) => { if (!ids.has(q.chap)) throw new Error(`${id} : question « ${q.q} » sans chapitre (${q.chap})`); return question(q, i); });
  const vus = new Set();
  for (const q of toutes) { if (vus.has(q.id)) throw new Error(`${id} : deux questions ${q.id} (${q.q})`); vus.add(q.id); }

  // Written questions, tables, diagrams, flash cards
  const e = (await charger(id, 'ecrit.mjs')) || {};
  const cle = (k) => ({ n: enligne(k.nom), re: k.re.source, p: k.p ?? 1 });
  const textes = (e.textes || []).map((t) => ({ id: t.id, c: t.chap, sec: t.section, q: enligne(t.q), cles: t.cles.map(cle), modele: rendre(t.modele), ex: t.examen, comp: t.complement ? 1 : undefined }));
  const tableaux = (e.tableaux || []).map((t) => (t.cellules.every((L) => L.length === t.colonnes.length - 1) ? { ...t, coin: t.colonnes[0], colonnes: t.colonnes.slice(1) } : t)).map((t) => ({ coin: t.coin && enligne(t.coin), id: t.id, c: t.chap, sec: t.section, titre: enligne(t.titre), q: enligne(t.q), ex: t.examen, colonnes: t.colonnes.map(enligne), tetes: t.tetes.map(enligne), cellules: t.cellules.map((L) => L.map((x) => ({ m: enligne(x.modele), re: x.re.source }))) }));
  const sc = (await charger(id, 'schemas.mjs'))?.schemas || [];
  const schemas = sc.map((x) => ({ ...x, h: Math.max(...x.noeuds.map((k) => k.y + k.h)) + 40, c: x.chap, q: enligne(x.q), aide: x.aide ? enligne(x.aide) : '', note: enligne(x.note), noeuds: x.noeuds.map((n) => ({ ...n, re: n.re.source })), liens: x.liens.map((l) => ({ ...l, re: l.re?.source })) }));
  const cartes = (e.cartes || []).map(([c, r, v]) => ({ id: `c${hash(r)}`, c, r: enligne(r), v: rendre(v) }));

  // Code exercises: one annotated source gives the three levels.
  const cm = (await charger(id, 'code.mjs')) || {};
  const code = (cm.default || []).map((x) => ({
    ...x, c: x.chap, enonce: rendre(x.enonce), resume: x.resume ? enligne(x.resume) : '', indices: (x.indices || []).map(enligne), lecon: x.lecon ? rendre(x.lecon) : undefined, chap: undefined,
    fichiers: x.fichiers.map((f) => (x.bug ? { nom: f.nom, base: f.src.replace(/^\n/, ''), sol: (f.corrige ?? f.src).replace(/^\n/, ''), donne: f.donne } : f.donne ? { nom: f.nom, base: f.src.replace(/^\n/, ''), sol: f.src.replace(/^\n/, ''), donne: 1, cache: f.cache } : { nom: f.nom, src: f.src, trous: aTrous(f.src), completer: aCompleter(f.src), sol: solution(f.src) })),
  })).map((x) => {
    // Short programs have no part to take out: "compléter" would show the answer.
    const same = !x.bug && x.fichiers.every((f) => f.donne || f.completer.trim() === f.sol.trim());
    return same ? { ...x, niveaux: (x.niveaux || [1, 2, 3]).filter((n) => n !== 2) } : x;
  });

  // Exams. qcmDe: 'j25' or 'b1:1-14'
  const questionsDe = (ref) => { const [nom, plage] = ref.split(':'); const [a, b] = plage ? plage.split('-') : [1, 99]; return toutes.filter((q) => q.id.startsWith(`${nom}-`)).slice(a - 1, b).map((q) => q.id); };
  const examens = [];
  for (const x of conf.examens || []) {
    if (x.parties) { examens.push({ ...x, consigne: x.consigne ? rendre(x.consigne) : '', intro: x.intro ? rendre(x.intro) : undefined, plus: x.plus ? rendre(x.plus) : undefined, parties: x.parties.map(({ md: enonce, corrige, qcmDe, ...p }) => {
      const qcm = qcmDe ? questionsDe(qcmDe) : p.qcm;
      const Q = p.items ? { html: enonce ? rendre(enonce) : '', items: p.items.map((y) => ({ no: y.no, pts: y.pts, html: rendre(y.q), corr: rendre(y.r) })) } : enonce && !qcm && !p.code ? questions(enonce, corrige, p.pts) : null;
      if (p.etape) p = { ...p, etape: etapeVue(p.etape) };
      return { ...p, titre: enligne(p.titre), html: enonce ? rendre(enonce) : undefined, corr: corrige ? rendre(corrige) : undefined, ...(qcm ? { qcm } : {}), ...(Q ? { ...Q, corr: undefined } : {}) };
    }) });
    const tot = x.parties.reduce((a, p) => a + p.pts, 0);
    if (tot !== 20) alertes.push(`${x.id} : ${tot} points au total`);
    continue; }
    const pick = (ref) => { const [nom, no] = ref.split('#'); return no ? decouper(lire(id, nom))[+no] : lire(id, nom); };
    const su = pick(x.sujet);
    const co = pick(x.corrige);
    const t = titreDe(su);
    const S = sections(su, 's').map((y) => ({ ...y, titre: y.titre }));
    const K = sections(co, 'k');
    const num = (y) => y.titre.replace(/<[^>]+>/g, '').match(/^(?:Exercice|Partie|Question)\s*(\w+)/i)?.[1];
    const parties = [];
    let intro = '';
    for (const p of S) {
      const n = p.titre && num(p);
      if (!p.titre) { intro += p.html; continue; }
      const net = (t) => t.replace(/<[^>]+>/g, '').replace(/\(.*$/, '').replace(/^(le|la|les) /i, '').trim().toLowerCase();
      const k = (n && K.find((y) => y.titre && num(y) === n)) || K.find((y) => y.titre && net(y.titre) === net(p.titre));
      if (!k) alertes.push(`${x.id} : pas de correction pour « ${p.titre} »`);
      const pts = +(p.titre.match(/\((\d+(?:,\d+)?)\s*(?:points?|pts?)\)/)?.[1] || '0').replace(',', '.');
      const qcm = [...p.html.matchAll(/<!--qcm:(\w+):(\d+):(\d+)-->/g)].flatMap(([, nom, a, b]) => toutes.filter((q) => q.id.startsWith(`${nom}-`)).slice(a - 1, b).map((q) => q.id));
      const nu = p.titre.replace(/<[^>]+>/g, '');
      const prog = Object.entries(x.code || {}).find(([d]) => nu.startsWith(d))?.[1];
      const P = qcm.length || prog ? null : probleme(p.brut, k?.brut);
      if (P) {
        const s = P.parties.reduce((a, y) => a + y.pts, 0);
        if (Math.abs(s - pts) > 0.01) alertes.push(`${x.id} : « ${nu} » annonce ${pts} points, ses questions en font ${s}`);
        P.parties.forEach((y, i) => { const q = questions(y.txt, y.corr, y.pts); const html = rendre(`${i ? '' : `${P.avant}\n\n`}${q ? '' : y.txt}`); parties.push({ titre: `${nu.replace(/\s*\(.*/, '')}, ${y.no}${y.titre ? ` : ${enligne(y.titre)}` : ''}`, pts: y.pts, html, ...(q ? { ...q, html: html + q.html } : { items: [{ no: y.no, pts: y.pts, html: rendre(y.txt), corr: rendre(y.corr) }], html: i ? '' : rendre(P.avant) }) }); if (!y.corr) alertes.push(`${x.id} : pas de correction pour la question ${y.no}`); });
        continue;
      }
      const Q = qcm.length || prog ? null : questions(p.brut, k?.brut, pts);
      parties.push({ titre: p.titre.replace(/\s*\([^()]*(?:points?|pts?)\)/, ''), pts, html: prog ? '' : p.html, corr: k?.html.replace(/<!--cle:\w+:\d+:\d+-->/g, ''), ...(qcm.length ? { qcm } : {}), ...(prog ? { code: prog } : {}), ...(Q ? { ...Q, corr: undefined } : {}) });
      if (Q) { const s = Q.items.reduce((a, y) => a + y.pts, 0); if (Math.abs(s - pts) > 0.3) alertes.push(`${x.id} : « ${nu} » annonce ${pts} points, ses questions en font ${s}`); }
      if (!pts) alertes.push(`${x.id} : pas de barème pour « ${p.titre} »`);
    }
    const plus = K.filter((y) => y.titre && !parties.some((p) => num(y) && p.titre.includes(num(y)))).map((y) => `<h3>${y.titre}</h3>${y.html}`).join('');
    examens.push({ id: x.id, titre: x.titre || t.no, sous: x.sous || t.titre, duree: x.duree || 90, reel: x.reel ? 1 : 0, consigne: t.phrase, intro, plus, parties, c: x.chap });
    const tot = parties.reduce((a, p) => a + p.pts, 0);
    if (tot !== 20) alertes.push(`${x.id} : ${tot} points au total`);
  }

  const manque = [...ici.figs];
  const croquis = fs.readFileSync(path.join(ROOT, `src/js/atelier/croquis/${id}.js`), 'utf8');
  for (const f of manque) if (!new RegExp(`(^|[\\s,{])['"]?${f}['"]?\\s*:\\s*\\[`, 'm').test(croquis)) alertes.push(`croquis inconnu : ${f}`);

  const vue = { id, court: conf.court, chapitres: conf.chapitres.map(({ id: i, nom, resume, video }) => ({ id: i, nom, resume, video })), examen: conf.examen ? rendre(conf.examen) : '', labos: conf.labos || [], exos: conf.exos ? 1 : 0, langage: conf.langage, codeNom: conf.codeNom, bugsNom: conf.bugsNom, qcm: toutes, textes, tableaux, schemas, cartes, code, examens, blancs: conf.blancs || [], sorties: (cm.sorties || []).map((q) => ({ id: q.id, c: q.chap, sec: q.section, titre: q.titre, q: enligne(q.question), e: rendre(q.explication), r: q.reponse, o: q.options?.map(enligne), a: q.options ? q.bonne ?? q.options.findIndex((o) => o.includes(q.reponse)) : undefined, fichiers: q.fichiers.map((f) => ({ nom: f.nom, html: colorer(f.src.replace(/^\n|\n+$/g, ''), f.nom.split('.').pop()) })) })), enregistre: fs.existsSync(path.join(ATELIER, id, 'enregistre.json')) ? 1 : undefined, formules: conf.formules ? rendre(conf.formules) : '' };
  const exosFile = EXOS[id] && path.join(ROOT, 'src/js/atelier/exos', `${EXOS[id]}.js`);
  const exos = exosFile ? (await import(`${pathToFileURL(exosFile).href}?t=${fs.statSync(exosFile).mtimeMs}`)).default : [];
  const resume = {
    id, court: conf.court, chapitres: vue.chapitres.map(({ id: i, nom }) => ({ id: i, nom })), labos: vue.labos.map(({ id: i, nom, desc }) => ({ id: i, nom, desc })),
    n: { qcm: toutes.length, ecrit: textes.length + tableaux.length, schemas: schemas.length, cartes: cartes.length, code: code.filter((x) => !x.bug).length, bugs: code.filter((x) => x.bug).length, examens: examens.length + vue.blancs.length, exos: exos.length, sorties: (cm.sorties || []).length || undefined },
    cherche: [...code.map((x) => ({ t: x.titre, k: x.bug ? 'bug' : 'code', h: `code/${x.id}` })), ...examens.map((x) => ({ t: `${x.titre} : ${x.sous}`, k: 'examen', h: `examens/${x.id}` })), ...schemas.map((x) => ({ t: x.titre, k: 'schéma', h: `schemas/${x.id}` })), ...vue.labos.map((x) => ({ t: x.nom, k: 'laboratoire', h: `labo/${x.id}` })), ...exos.map((x) => ({ t: x.titre, k: 'exercice', h: `exos/${x.id}` }))],
  };
  return { vue, cours, resume, alertes };
}

// The exercises with changing numbers are code: src/js/atelier/exos/<name>.js
export const EXOS = { 'soa-et-services-web': 'soa', 'big-data': 'big-data', 'machine-learning': 'machine-learning', 'analyse-de-donnees-avec-r': 'analyse-de-donnees', 'securite-informatique': 'securite', iot: 'iot', 'virtualisation-et-cloud': 'cloud', 'developpement-mobile': 'mobile', 'applications-reparties': 'dar', entreprenariat: 'entreprenariat', 'environnement-professionnel': 'environnement' };

// The matières that have one.
export const ateliers = () => new Set(fs.readdirSync(ATELIER).filter((id) => fs.existsSync(path.join(ATELIER, id, 'index.mjs'))));

export async function construireAtelier(dist) {
  const out = path.join(dist, 'data', 'atelier');
  fs.mkdirSync(out, { recursive: true });
  const index = [];
  const alertes = [];
  for (const id of ateliers()) {
    const { vue, cours, resume, alertes: A } = await compiler(id);
    index.push(resume);
    alertes.push(...A.map((a) => `atelier/${id} : ${a}`));
    fs.writeFileSync(path.join(out, `${id}.json`), JSON.stringify(vue));
    fs.writeFileSync(path.join(out, `${id}-cours.json`), JSON.stringify(cours.map(({ sections: s, ...c }) => ({ ...c, sections: s.map(({ brut: b, ...y }) => y) }))));
    const films = path.join(ATELIER, id, 'enregistre.json');
    if (fs.existsSync(films)) fs.copyFileSync(films, path.join(out, `${id}-films.json`));
    const img = path.join(ATELIER, id, 'guide/img');
    if (fs.existsSync(img)) fs.cpSync(img, path.join(out, 'img', id), { recursive: true });
  }
  fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index));
  return { index, alertes };
}
