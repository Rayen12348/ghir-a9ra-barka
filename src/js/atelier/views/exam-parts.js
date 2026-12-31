// Parts of an exam that the page grades itself: a program written step by step (DAR), a course
// question, a table, a diagram. Each one: { el, grade(java) → { points, text, solution } }.
import { h, gradeText, gradeTable, num } from '../core.js';
import { bilanDessin, schemaDessin, schemaVu, noterDessin } from '../diagram.js';
import { grid, showGrid } from './written.js';
import { gradeStep } from '../engines/java-compare.js';

const pts = (x) => Math.round(x * 100) / 100;
const ideas = (l) => h('ul.at-ideas', l.map((c) => h('li' + (c.ok ? '.ok' : '.ko'), h('span', { html: c.n }), c.p ? h('span.at-soft', ` ${num(c.p)}`) : null)));
// Code as on paper: Tab indents, Enter keeps the margin.
function sheet(value, rows, change, label, hint = '') {
  const e = h('textarea.at-write.mono', { rows: Math.max(1, rows), spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', wrap: 'off', 'aria-label': label, placeholder: hint });
  e.value = value || '';
  const size = () => { e.style.height = 'auto'; e.style.height = `${e.scrollHeight + 2}px`; };
  e.addEventListener('input', () => { change(e.value); size(); });
  e.addEventListener('keydown', (ev) => {
    const put = (t) => { ev.preventDefault(); e.setRangeText(t, e.selectionStart, e.selectionEnd, 'end'); e.dispatchEvent(new Event('input')); };
    if (ev.key === 'Tab' && !ev.shiftKey) put('    ');
    else if (ev.key === 'Enter' && !ev.ctrlKey) { const m = e.value.slice(0, e.selectionStart).split('\n').at(-1).match(/^\s*/)[0]; if (m) put(`\n${m}`); }
  });
  requestAnimationFrame(size);
  return e;
}
const outline = (e, line) => { let gap = ''; return h('div.at-outline', e.ossature.map((l) => { if (typeof l === 'string') { gap = l.match(/^ */)[0] + (/\{$/.test(l) ? '    ' : ''); return h('pre', l); } return line(l - 1, gap.length); })); };

export function stepPart(p, saved, change, readOnly = false) {
  const e = p.etape;
  const r = saved || {};
  const keep = () => change(r);
  const inputs = [];
  const el = h('div.at-step');
  if (readOnly) {
    if (e.libre) el.append(h('p', h('b', `Étape ${e.libre.n} : `), e.libre.but));
    el.append(e.ossature ? outline(e, (i, gap) => h('div.at-ask', { style: { marginLeft: `${gap}ch` } }, h('div', h('code.com', `// ${e.instructions[i].com}`), h('pre', e.instructions[i].code)))) : h('div.at-prose', { html: e.modele }));
    return { el };
  }
  if (e.libre) { const t = h('input.at-in', { type: 'text', placeholder: 'le but de cette étape', 'aria-label': `But de l’étape ${e.libre.n}`, autocomplete: 'off', value: r.titre || '', oninput: () => { r.titre = t.value; keep(); } }); inputs.push(t); el.append(h('label.at-aim', h('b', `Étape ${e.libre.n} :`), t)); }
  if (e.fichier && e.type !== 'jndi') el.append(h('p.at-src', e.fichier));
  if (e.ossature) {
    r.lignes ??= [];
    el.append(outline(e, (i, gap) => {
      const x = (r.lignes[i] ??= {});
      const com = h('input.at-in.com', { type: 'text', placeholder: 'à quoi sert cette instruction', 'aria-label': `Commentaire ${i + 1}`, spellcheck: 'false', autocomplete: 'off', value: x.com || '', oninput: () => { x.com = com.value; keep(); } });
      const c = sheet(x.code, 1, (v) => { x.code = v; keep(); }, `Instruction ${i + 1}`, 'l’instruction');
      inputs.push(com, c);
      return h('div.at-ask', { style: { marginLeft: `${gap}ch` } }, h('span.n', i + 1), h('div', h('label.com', '//', com), c));
    }));
  } else if (e.type === 'reponse') { const t = h('textarea.at-write', { rows: Math.max(3, e.lignes || 3), lang: 'fr', 'aria-label': 'Ta réponse', placeholder: 'Ta réponse', value: r.texte || '', oninput: () => { r.texte = t.value; keep(); } }); inputs.push(t); el.append(t); } else { const t = sheet(r.code, e.lignes || 3, (v) => { r.code = v; keep(); }, p.titre); inputs.push(t); el.append(t); }
  return {
    el, answer: r,
    grade(java) {
      const g = gradeStep(e, r, Boolean(java?.execution?.tourne));
      inputs.forEach((i) => { i.readOnly = true; });
      const model = h('details.at-more', { open: g.points < p.pts * 0.6 }, h('summary', 'La correction'), h('div.at-prose', { html: e.modele || '' }));
      let sol;
      if (e.instructions) {
        const of = (i, k) => g.list.find((x) => x.i === i && x.k === k);
        sol = h('div', e.libre ? ideas(g.list.slice(0, 1)) : null, h('ol.at-graded', e.instructions.map((k, i) => { const c = of(i, 'code'); const d = of(i, 'com'); const l = r.lignes?.[i] || {}; return h('li', h('div', h('code.com' + (d.ok ? '.ok' : '.ko'), `// ${l.com || '(pas de commentaire)'}`), h('pre' + (c.ok ? '.ok' : '.ko'), l.code?.trim() || '(vide)'), c.ok && d.ok ? null : h('div.at-wanted', h('p.at-src', 'Attendu'), h('code.com', `// ${k.com}`), h('pre', k.code))), h('span.at-soft', `${num((c.ok ? c.p : 0) + (d.ok ? d.p : 0))}/${num(k.p)}`)); })));
      } else sol = h('div', ideas(g.list), model);
      return { points: g.points, text: '', solution: sol, hide: Boolean(e.instructions) };
    },
  };
}

export function askPart(m, p, saved, change, readOnly = false) {
  const { type, id } = p.ask;
  const x = m[{ texte: 'textes', tableau: 'tableaux', schema: 'schemas' }[type]].find((y) => y.id === id);
  const q = h('div.at-prose', h('p', { html: x.q }));
  if (type === 'texte') {
    if (readOnly) return { el: h('div', q, h('div.at-corr.at-prose', { html: x.modele })) };
    const t = h('textarea.at-write', { rows: p.pts > 1 ? 7 : 4, lang: 'fr', placeholder: 'Ta réponse', 'aria-label': 'Ta réponse', value: saved || '', oninput: () => change(t.value) });
    return { el: h('div', q, t), grade() { const g = gradeText(x, t.value); t.readOnly = true; return { points: pts(p.pts * g.part), text: '', solution: h('div', ideas(g.cles.map((c) => ({ n: c.n, ok: c.ok }))), h('h3', 'Réponse modèle'), h('div.at-prose', { html: x.modele })) }; } };
  }
  if (type === 'tableau') {
    if (readOnly) return { el: h('div', q, h('div.tab', h('table', h('thead', h('tr', h('th', { html: x.coin || '' }), x.colonnes.map((c) => h('th', { html: c })))), h('tbody', x.tetes.map((t, i) => h('tr', h('th', { scope: 'row', html: t }), x.cellules[i].map((c) => h('td', { html: c.m })))))))) };
    const V = saved || [];
    const G = grid(x, V, () => change(V));
    return { el: h('div', q, G.el), grade() { const g = gradeTable(x, V); showGrid(G, g); return { points: pts(p.pts * g.part), text: `${g.good} case(s) sur ${g.n}.`, solution: null }; } };
  }
  if (readOnly) return { el: h('div', q, schemaVu(x), h('div.at-prose', h('p', { html: x.note }))) };
  const d = saved?.noeuds ? saved : { noeuds: [], liens: [] };
  return { el: h('div', q, schemaDessin(d, () => change(d))), grade() { const g = noterDessin(x, d); return { points: pts(p.pts * g.part), text: '', solution: h('div', bilanDessin(g), h('h3', 'Le schéma attendu'), schemaVu(x), h('div.at-prose', h('p', { html: x.note }))) }; } };
}
