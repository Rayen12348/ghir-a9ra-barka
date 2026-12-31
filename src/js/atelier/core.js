// The atelier's core: DOM helpers, what the student has done (kept in this browser),
// spaced repetition and the mastery of each chapter.
import { toast } from '../util.js';
import { plain, toNumber } from './exos/outils.js';

export { shuffle, rng, plain, toNumber, right } from './exos/outils.js';

// ── DOM ──────────────────────────────────────────────────────────────────
// h('button.btn.primary', { onclick }, 'Text', child…)
function put(el, children) {
  for (const c of children.flat(Infinity)) if (c != null && c !== false && c !== true) el.append(c.nodeType ? c : String(c));
  return el;
}
function props(el, p) {
  for (const [k, v] of Object.entries(p)) {
    if (v == null || v === false) continue;
    if (k === 'html') el.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') for (const [n, x] of Object.entries(v)) el.style.setProperty(n.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), x);
    else if (k === 'data') Object.assign(el.dataset, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
}
const plainProps = (x) => x && typeof x === 'object' && !x.nodeType && !Array.isArray(x);
export function h(sel, ...args) {
  const [tag, ...cls] = sel.split('.');
  const el = document.createElement(tag || 'div');
  if (cls.length) el.className = cls.join(' ');
  if (tag === 'button') el.type = 'button'; // inside a form, a button submits by default
  if (plainProps(args[0])) props(el, args.shift());
  return put(el, args);
}
export function s(tag, p = {}, ...children) {
  if (typeof p !== 'object' || p?.nodeType) { children.unshift(p); p = {}; }
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  props(el, p);
  return put(el, children);
}
export const fill = (el, ...children) => { el.replaceChildren(); return put(el, children); };
export const say = (msg) => toast(msg);
export const plural = (n, one, many = `${one}s`) => `${n.toLocaleString('fr-FR')} ${Math.abs(n) >= 2 ? many : one}`;
export const num = (n, d = 2) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: d });
export const pct = (x) => `${Math.round(x * 100)} %`;
export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// ── What the student has done ────────────────────────────────────────────
const KEY = 'cozy.atelier';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const parts = new Map(); // matière → its record
const dirty = new Set();
let timer = 0;
export const common = read(KEY); // { jours: { '2026-12-30': 12 }, dernier }
common.jours ??= {};
export function record(id) {
  if (!parts.has(id)) {
    const x = read(`${KEY}.${id}`);
    for (const k of ['qcm', 'exos', 'textes', 'tableaux', 'schemas', 'code', 'cartes', 'lu', 'copies', 'brouillons', 'labos', 'sorties']) x[k] ??= {};
    x.examens ??= [];
    parts.set(id, x);
  }
  return parts.get(id);
}
function flush() {
  clearTimeout(timer);
  timer = 0;
  try {
    for (const id of dirty) localStorage.setItem(id ? `${KEY}.${id}` : KEY, JSON.stringify(id ? parts.get(id) : common));
    dirty.clear();
  } catch { toast('Ce navigateur ne peut plus rien enregistrer : la place est pleine.'); }
}
export function save(id = '', now = false) {
  dirty.add(id);
  if (now) flush();
  else timer ||= setTimeout(flush, 400);
}
addEventListener('pagehide', flush);
// Another tab worked: take its version rather than overwrite it later.
addEventListener('storage', (e) => {
  if (!e.key?.startsWith(KEY)) return;
  const id = e.key.slice(KEY.length + 1);
  if (id && !dirty.has(id)) parts.delete(id);
  if (!id && !dirty.has('')) Object.assign(common, read(KEY));
});
export function active(id) {
  common.jours[day()] = (common.jours[day()] || 0) + 1;
  record(id).vu = day();
  save('');
  save(id);
}
export function exporter() {
  flush();
  const out = {};
  for (let i = 0; i < localStorage.length; i += 1) { const k = localStorage.key(i); if (k.startsWith(KEY)) out[k] = JSON.parse(localStorage.getItem(k)); }
  return JSON.stringify({ atelier: 1, date: day(), donnees: out });
}
export function importer(text) {
  let x;
  try { x = JSON.parse(text); } catch { throw new Error('ce fichier est abîmé, ou ce n’est pas un export'); }
  if (x?.atelier !== 1 || !x.donnees) throw new Error('ce fichier ne vient pas de l’atelier');
  for (const [k, v] of Object.entries(x.donnees)) if (k.startsWith(KEY)) localStorage.setItem(k, JSON.stringify(v));
  parts.clear();
  Object.assign(common, read(KEY));
}

// ── Spaced repetition: a question seen right comes back in 1, 3, 7, 14, 30 days ──
const STEPS = [0, 1, 3, 7, 14, 30];
export function answered(m, id, ok, box = 'qcm') {
  const R = record(m.id)[box];
  const q = (R[id] ??= { b: 0, n: 0, ko: 0 });
  // Right twice the same day doesn't count twice.
  if (ok) q.b = q.d === day() && q.b > 0 && q.ok ? q.b : Math.min(5, q.b + 1);
  else { q.b = 0; q.ko += 1; }
  q.ok = ok ? 1 : 0;
  q.n += 1;
  q.d = day();
  active(m.id);
}
export const isDue = (q) => {
  if (!q) return false;
  const d = new Date(`${q.d}T12:00`);
  d.setDate(d.getDate() + STEPS[q.b]);
  return day(d) <= day();
};
export const due = (m) => { const R = record(m.id).qcm; return m.qcm.filter((q) => isDue(R[q.id]) && !(R[q.id].ok && R[q.id].d === day())); };

// ── Mastery ──────────────────────────────────────────────────────────────
const avg = (l) => (l.length ? l.reduce((a, x) => a + x, 0) / l.length : null);
const BOX = [0, 0.55, 0.8, 1, 1, 1];
const WEIGHT = { qcm: 4, pratique: 4, ecrit: 2, lecture: 1 };
export function mastery(m, chap) {
  const R = record(m.id);
  const of = (l) => l.filter((x) => !chap || x.c === chap);
  const qcm = avg(of(m.qcm).map((q) => BOX[R.qcm[q.id]?.b ?? 0]));
  const exos = of(m.exos || []).map((x) => Math.min(1, (R.exos[x.id]?.b || 0) / 3));
  const code = of(m.code).map((x) => (x.bug ? (R.code[x.id]?.ok ? 1 : 0) : (R.code[x.id]?.n1?.ok ? 0.35 : 0) + (R.code[x.id]?.n2?.ok ? 0.3 : 0) + (R.code[x.id]?.n3?.ok ? 0.35 : 0)));
  const guess = of(m.sorties || []).map((x) => (R.sorties[x.id]?.ok ? 1 : 0));
  const pratique = avg([...exos, ...code, ...guess]);
  const ecrit = avg([...of(m.textes).map((t) => R.textes[t.id]?.m || 0), ...of(m.tableaux).map((t) => R.tableaux[t.id]?.m || 0), ...of(m.schemas).map((x) => Math.max((R.schemas[x.id]?.e || 0) * 0.6, R.schemas[x.id]?.d || 0))]);
  const sec = (m.cours || []).filter((c) => !c.annexe && (!chap || c.id === chap)).flatMap((c) => c.sections);
  const lecture = sec.length ? avg(sec.map((x) => (R.lu[x.id] ? 1 : 0))) : null;
  const v = { qcm, pratique, ecrit, lecture };
  let a = 0;
  let b = 0;
  for (const [k, w] of Object.entries(WEIGHT)) if (v[k] != null) { a += v[k] * w; b += w; }
  return { ...v, total: b ? a / b : 0 };
}
// Kept for the home page, which doesn't load every matière.
export function remember(m) {
  const R = record(m.id);
  const total = mastery(m).total;
  if (Math.abs((R.maitrise ?? -1) - total) > 0.001) { R.maitrise = total; save(m.id); }
  R.dues = due(m).length;
  return total;
}
export const daysLeft = (id) => { const d = record(id).date; return d ? Math.round((new Date(`${d}T12:00`) - new Date(`${day()}T12:00`)) / 864e5) : null; };

// ── Text ─────────────────────────────────────────────────────────────────
export const escape = (x) => String(x ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const strip = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; };
// Bold, code and $maths$ for the text written by the exercises while the page runs.
let katex = null;
export const loadKatex = async () => { katex ??= (await import('../../vendor/katex/katex.mjs')).default; };
const tex = (x, d) => { try { return katex ? katex.renderToString(x, { displayMode: d, output: 'html', throwOnError: false }) : escape(x); } catch { return escape(x); } };
export function inline(t) {
  return String(t).split(/(`[^`]+`|\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/).map((x, i) => {
    if (i % 2) return x[0] === '`' ? `<code>${escape(x.slice(1, -1))}</code>` : x.startsWith('$$') ? tex(x.slice(2, -2), true) : tex(x.slice(1, -1).replace(/\\frac/g, '\\dfrac'), false);
    return escape(x).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>').replace(/ ([:;?!»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/'/g, '’');
  }).join('');
}
// Paragraphs, "- lists", "1. lists", | tables | and ``` blocks.
export function rich(text) {
  const out = [];
  const L = String(text).replace(/^\n+|\s+$/g, '').split('\n');
  for (let i = 0; i < L.length; i += 1) {
    const l = L[i];
    if (!l.trim()) continue;
    if (l.startsWith('```')) {
      const b = [];
      while (++i < L.length && !L[i].startsWith('```')) b.push(L[i]);
      out.push(`<div class="code"><pre><code>${escape(b.join('\n'))}</code></pre></div>`);
    } else if (/^\s*[-*] /.test(l) || /^\s*\d+\. /.test(l)) {
      const ol = /^\s*\d+\. /.test(l);
      const b = [l];
      while (i + 1 < L.length && /^\s*([-*]|\d+\.) /.test(L[i + 1])) b.push(L[++i]);
      out.push(`<${ol ? 'ol' : 'ul'}>${b.map((x) => `<li>${inline(x.replace(/^\s*([-*]|\d+\.) /, ''))}</li>`).join('')}</${ol ? 'ol' : 'ul'}>`);
    } else if (l.startsWith('|')) {
      const b = [l];
      while (i + 1 < L.length && L[i + 1].startsWith('|')) b.push(L[++i]);
      const rows = b.filter((x) => !/^\|[\s:|-]+\|$/.test(x)).map((x) => x.slice(1, x.lastIndexOf('|')).split('|').map((c) => inline(c.trim())));
      const head = b.length > 1 && /^\|[\s:|-]+\|$/.test(b[1]);
      out.push(`<div class="tab"><table>${head ? `<thead><tr>${rows[0].map((c) => `<th>${c}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.slice(head ? 1 : 0).map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else if (l.startsWith('<')) out.push(l);
    else {
      const b = [l];
      while (i + 1 < L.length && L[i + 1].trim() && !/^(\s*([-*]|\d+\.) |\||```|<)/.test(L[i + 1])) b.push(L[++i]);
      out.push(`<p>${inline(b.join(' '))}</p>`);
    }
  }
  return out.join('');
}

// ── Grading ──────────────────────────────────────────────────────────────
const round = (x) => Math.round(x * 100) / 100;
export function gradeText(t, answer) {
  const p = plain(answer);
  const total = t.cles.reduce((a, c) => a + c.p, 0);
  const cles = t.cles.map((c) => ({ n: c.n, p: c.p, ok: Boolean(p) && new RegExp(c.re).test(p) }));
  return { part: round(cles.filter((c) => c.ok).reduce((a, c) => a + c.p, 0) / total), cles };
}
export function gradeTable(t, answers) {
  let good = 0;
  let n = 0;
  const cells = t.cellules.map((l, i) => l.map((c, j) => {
    n += 1;
    const r = plain(answers?.[i]?.[j]);
    // An empty cell can be the right answer, once something is written on its line.
    const ok = (Boolean(r) || (!c.m && (answers?.[i] || []).some((x) => String(x || '').trim()))) && new RegExp(c.re).test(r);
    if (ok) good += 1;
    return { ok, m: c.m || 'rien ici' };
  }));
  return { part: round(good / n), good, n, cells };
}
