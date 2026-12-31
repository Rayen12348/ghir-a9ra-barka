// The code exercises: fill the blanks, then complete, then write from nothing; and code to repair.
// Each exercise names its engine (engines/<moteur>.js), which knows how to check it.
import { h, fill, inline, record, save, active, plural, plain, say } from '../core.js';
import { openCourse } from '../drawer.js';
import { again } from '../main.js';
import { editor, langOf, colour } from '../editor.js';

export const LEVELS = { 1: 'À trous', 2: 'Compléter', 3: 'De zéro' };
const ENGINES = {
  mongo: () => import('../engines/mongo.js'),
  mapreduce: () => import('../engines/mapreduce.js'),
  xml: () => import('../engines/xml.js'),
  spring: () => import('../engines/spring.js'),
  iot: () => import('../engines/iot.js'),
  rn: () => import('../engines/rn.js'),
  java: () => import('../engines/java.js'),
};
const remplir = (text, answers) => text.replace(/\uE000(\d+)\uE001/g, (_, i) => answers[+i] ?? '');
const engineOf = async (x) => (await ENGINES[x.moteur]()).default;
const levels = (x) => (x.bug ? [] : (x.niveaux || [1, 2, 3]));
export function nextLevel(m, x) {
  const R = record(m.id).code[x.id] || {};
  return levels(x).find((n) => !R[`n${n}`]?.ok) || 0;
}

export function codeList(m) {
  const R = record(m.id).code;
  const u = (x, n) => `#/atelier/${m.id}/code/${x.id}${n ? `/${n}` : ''}`;
  const row = (x) => h('li', h('div', h('a.t', { href: u(x, x.bug ? '' : nextLevel(m, x) || levels(x).at(-1)) }, x.titre), h('p.at-soft', { html: x.resume })),
    x.bug ? h('span.at-state' + (R[x.id]?.ok ? '.ok' : ''), R[x.id]?.ok ? 'réparé' : 'à réparer') : h('div.at-levels', levels(x).map((n) => { const e = R[x.id]?.[`n${n}`]; return h('a' + (e?.ok ? '.ok' : e ? '.on' : ''), { href: u(x, n) }, LEVELS[n]); })));
  const code = m.code.filter((x) => !x.bug);
  const bugs = m.code.filter((x) => x.bug);
  const by = (l) => m.chapitres.map((c) => { const L = l.filter((x) => x.c === c.id); return L.length ? h('section', h('h2', c.nom), h('ul.at-lines', L.map(row))) : null; });
  return {
    title: m.codeNom || 'Code',
    el: h('div.at-page', h('header.at-title', h('h1', m.codeNom || 'Code'), h('p', { html: inline(m.langage || 'Trois passages sur le même programme : tu bouches les trous, tu complètes les parties qui manquent, puis tu l’écris en entier.') })),
      by(code), bugs.length ? [h('h2.at-big', m.bugsNom || 'Chasse aux bugs'), h('p.at-soft', 'Chaque programme contient une erreur classique. Trouve-la, corrige, vérifie.'), by(bugs)] : null),
  };
}

// The files being written, whatever the level: { files(), mount, reset() }
async function desk(m, x, n, saved, change, run) {
  const base = (f) => (x.bug || f.donne ? f.base : n === 2 ? f.completer : n === 3 ? f.vide ?? '' : '');
  const files = x.fichiers.filter((f) => !f.cache).map((f) => ({ ...f, lang: langOf(f.nom, x.lang), text: saved?.[f.nom] ?? null }));
  const tabs = h('div.at-files', { role: 'tablist' });
  const zone = h('div.at-paper');
  let on = null;
  const eds = new Map();
  const mine = files.filter((f) => !f.donne);
  // Level 1: inputs inside the code
  const holes = (f) => {
    const box = h('pre.at-holes');
    const vals = Array.isArray(f.text) ? [...f.text] : f.trous.map(() => '');
    f.vals = vals;
    f.inputs = [];
    for (const [i, part] of split(f)) {
      if (part != null) { box.append(h('span', { html: colour(part, f.lang) })); continue; }
      const t = f.trous[i];
      const inp = h('input.at-hole', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': `Trou ${i + 1}`, style: { width: `${Math.max(4, Math.min(46, Math.max(...t.map((y) => y.length)) + 2))}ch` }, value: vals[i] || '', oninput: (e) => { vals[i] = e.target.value; inp.classList.remove('good', 'bad'); change(state()); } });
      f.inputs[i] = inp;
      box.append(inp);
    }
    return box;
  };
  const split = function* (f) { let at = 0; for (const k of f.trous.texte.matchAll(/\uE000(\d+)\uE001/g)) { yield [null, f.trous.texte.slice(at, k.index)]; yield [+k[1], null]; at = k.index + k[0].length; } yield [null, f.trous.texte.slice(at)]; };
  if (n === 1 && !x.bug) for (const f of mine) { f.trous = Object.assign([...f.trous.trous], { texte: f.trous.texte }); }
  const state = () => Object.fromEntries(mine.map((f) => [f.nom, n === 1 && !x.bug ? f.vals ?? (Array.isArray(f.text) ? f.text : []) : f.text ?? base(f)]));
  const read = (f) => (f.donne ? f.sol ?? f.base : n === 1 && !x.bug ? remplir(f.trous.texte, f.vals ?? (Array.isArray(f.text) ? f.text : [])) : f.text ?? base(f));
  async function open(name) {
    const f = files.find((y) => y.nom === name) || files[0];
    on = f;
    for (const b of tabs.children) b.setAttribute('aria-selected', String(b.dataset.f === f.nom));
    if (n === 1 && !x.bug && !f.donne) { f.box ??= holes(f); fill(zone, f.box); return; }
    if (!eds.has(f.nom)) eds.set(f.nom, await editor({ text: f.donne ? f.base : f.text ?? base(f), lang: f.lang, readOnly: Boolean(f.donne), run, label: f.nom, change: (t) => { f.text = t; change(state()); } }));
    if (on === f) fill(zone, eds.get(f.nom).el);
  }
  fill(tabs, files.map((f) => h('button', { type: 'button', role: 'tab', data: { f: f.nom }, onclick: () => open(f.nom) }, f.nom, f.donne ? h('small', 'fourni') : null)));
  if (files.length === 1) tabs.classList.add('one');
  await open((mine[0] || files[0]).nom);
  return {
    el: h('div.at-desk', tabs, zone), open,
    files: () => Object.fromEntries([...files.map((f) => [f.nom, read(f)]), ...x.fichiers.filter((f) => f.cache).map((f) => [f.nom, f.sol])]),
    // level 1: which blanks differ from every accepted answer
    check() {
      let bad = 0;
      if (n !== 1 || x.bug) return 0;
      const tidy = (v) => String(v).replace(/\s+/g, ' ').replace(/\s*([(){}<>,;:.=[\]+])\s*/g, '$1').replace(/'/g, '"').trim();
      for (const f of mine) { f.box ??= holes(f); f.trous.forEach((t, i) => { const ok = t.some((a) => tidy(a) === tidy(f.vals[i] || '')); if (!ok) bad += 1; f.inputs[i].classList.toggle('good', ok); f.inputs[i].classList.toggle('bad', !ok); f.inputs[i].title = ok ? '' : 'à revoir'; }); }
      return bad;
    },
    accept() { for (const f of mine) f.inputs?.forEach((i) => { i.classList.add('good'); i.classList.remove('bad'); }); },
    blanks: () => mine.reduce((a, f) => a + (f.trous?.length || 0), 0),
    fillIn() { for (const f of mine) { f.box ??= holes(f); f.trous.forEach((t, i) => { if (!f.inputs[i].classList.contains('good')) { f.vals[i] = t[0]; f.inputs[i].value = t[0]; f.inputs[i].classList.remove('bad'); f.inputs[i].classList.add('shown'); } }); } change(state()); },
    mark(list) { for (const [name, ed] of eds) ed.mark(list.filter((y) => !y.file || y.file === name)); },
    destroy() { eds.forEach((ed) => ed.destroy()); },
  };
}

export const testList = (tests) => h('ul.at-tests', tests.map((t) => h('li' + (t.ok ? '.ok' : '.ko'), h('span', { html: t.n }), t.d && !t.ok ? h('div.at-soft', { html: t.d }) : null)));
const solutionView = (x) => h('div.at-sol', x.fichiers.filter((f) => !f.donne && !f.cache).map((f) => h('div.code', h('p.code-t', f.nom), h('pre', h('code', { html: colour(f.sol, langOf(f.nom, x.lang)) })))));

export async function code(m, id, lv) {
  const x = m.code.find((y) => y.id === id);
  if (!x) return { el: h('div.at-page', h('h1', 'Ce programme n’existe pas')) };
  const R = record(m.id);
  const L = levels(x);
  const n = x.bug ? 0 : L.includes(+lv) ? +lv : nextLevel(m, x) || L.at(-1);
  const e = (R.code[id] ??= {});
  const key = n ? `n${n}` : 'bug';
  const draft = `${id}.${key}`;
  const engine = await engineOf(x);
  await engine.pret?.();
  const out = h('div.at-result', { 'aria-live': 'polite' });
  const extra = h('div.at-extra');
  let busy = false;
  let shown = false;
  let live = 0;
  const d = await desk(m, x, n, R.brouillons[draft], (s) => { R.brouillons[draft] = s; save(m.id); if (engine.apercu) { clearTimeout(live); live = setTimeout(() => engine.apercu(x, d.files(), extra), 500); } }, () => check());
  const go = h('button.at-btn.pri', { onclick: () => check(), title: 'Ctrl + Entrée' }, 'Vérifier');
  async function check() {
    if (busy) return;
    busy = true;
    go.disabled = true;
    try {
      const r = await engine.verifier(x, d.files(), { zone: extra, m, niveau: n, desk: d });
      d.mark(r.marques || []);
      let ok = r.ok;
      const bad = d.check();
      if (n === 1 && !x.bug && ok) d.accept();
      if (r.aucun) ok = bad === 0; // nothing can run here: the blanks decide
      active(m.id);
      const rec = n ? (e[key] ??= { n: 0 }) : e;
      rec.n = (rec.n || 0) + 1;
      if (ok && !shown) { rec.ok = true; e.ok = x.bug ? true : e.ok; }
      save(m.id, true);
      const nx = n && ok ? L[L.indexOf(n) + 1] : 0;
      fill(out, h('div.at-win' + (ok ? '' : '.ko'), h('strong', ok ? (x.bug ? 'Réparé.' : 'Tout passe.') : r.titre || (r.tests?.length ? `${r.tests.filter((t) => t.ok).length} vérification(s) sur ${r.tests.length}.` : 'Pas encore.')), ' ', ok ? (shown ? 'Tu avais ouvert la solution : refais-le demain pour qu’il compte.' : x.bug ? '' : n === 3 ? 'Tu sais l’écrire de mémoire.' : 'Passe au niveau suivant.') : n === 1 && bad ? `${plural(bad, 'trou')} à revoir, en rouge.` : ''),
        r.message ? h('div.at-note', { html: r.message }) : null, r.tests?.length ? testList(r.tests) : null, r.el || null,
        ok && x.lecon ? h('div.at-model.at-prose', { html: x.lecon }) : null,
        nx ? h('div.at-row', h('a.at-btn.pri', { href: `#/atelier/${m.id}/code/${id}/${nx}` }, `Niveau suivant : ${LEVELS[nx].toLowerCase()}`)) : null);
    } catch (err) {
      console.error(err);
      fill(out, h('div.at-win.ko', h('strong', 'La vérification n’a pas pu se faire. '), err.message));
    }
    busy = false;
    go.disabled = false;
  }
  let hint = 0;
  const hints = h('ol.at-hints');
  const more = x.indices.length ? h('button.at-btn', { onclick: () => { hints.append(h('li', { html: x.indices[hint] })); hint += 1; if (hint >= x.indices.length) more.disabled = true; } }, 'Indice') : null;
  const sol = h('button.at-btn', { onclick: () => { if (!shown && !e[key]?.ok && !confirm('Afficher la solution ? Le niveau ne comptera pas cette fois-ci.')) return; shown = !(e[key]?.ok || e.ok); if (n === 1) d.fillIn(); fill(out, h('div.at-fix', h('h2', 'Solution'), solutionView(x), x.lecon ? h('div.at-prose', { html: x.lecon }) : null)); } }, 'Solution');
  const list = m.code.filter((y) => Boolean(y.bug) === Boolean(x.bug));
  const next = list[list.indexOf(x) + 1];
  const el = h('div.at-work' + (engine.apercu ? '.with-view' : ''),
    h('section.at-brief', h('a.at-back', { href: `#/atelier/${m.id}/code` }, m.codeNom || 'Code'), h('h1.mid', x.titre),
      n ? h('div.at-seg', { role: 'group' }, L.map((k) => h('a', { href: `#/atelier/${m.id}/code/${id}/${k}`, 'aria-current': k === n ? 'page' : null }, LEVELS[k]))) : null,
      h('div.at-prose', { html: x.enonce }), hints,
      h('div.at-row', more, h('button.at-btn', { onclick: () => openCourse(m, x.section || x.c) }, 'Cours'), h('button.at-btn', { onclick: () => { if (confirm('Effacer ce que tu as écrit et repartir du début ?')) { delete R.brouillons[draft]; save(m.id, true); again(); } } }, 'Repartir du début'), sol),
      next ? h('p.at-soft', 'Ensuite : ', h('a', { href: `#/atelier/${m.id}/code/${next.id}` }, next.titre)) : null),
    h('section.at-right', d.el, h('div.at-run', go, h('span.at-soft', engine.note || 'Ctrl + Entrée')), extra, out));
  return { title: x.titre, el, full: true, mounted: () => engine.apercu?.(x, d.files(), extra), destroy: () => { clearTimeout(live); d.destroy(); engine.fermer?.(); } };
}

// Inside a practice exam: the same editor from nothing, checked when the copy is handed in.
export function codePart(m, p, saved, change, readOnly = false) {
  const x = m.code.find((y) => y.id === p.code);
  const el = h('div.at-part-code', h('div.at-prose', { html: x.enonce }));
  if (readOnly) { el.append(solutionView(x)); return { el }; }
  const n = x.bug ? 0 : p.niveau || 3;
  let d = null;
  const ready = desk(m, x, n, saved, change, () => {}).then((r) => { d = r; el.append(r.el); });
  ready.catch((e) => say(e.message));
  return {
    el,
    async grade() {
      await ready;
      const engine = await engineOf(x);
      const zone = h('div.at-extra');
      const r = await engine.verifier(x, d.files(), { zone, m, niveau: n, desk: d }).catch((e) => ({ ok: false, tests: [], message: e.message }));
      const T = r.tests || [];
      const bad = d.check();
      const part = r.ok ? 1 : r.part != null ? r.part : n === 1 ? 1 - bad / (d.blanks() || 1) : T.length ? T.filter((t) => t.ok).length / T.length : 0;
      return { part, text: r.ok ? 'Toutes les vérifications passent.' : T.length ? `${T.filter((t) => t.ok).length} vérification(s) sur ${T.length}.` : plain(r.titre || '') || 'Rien à vérifier.', solution: h('div', r.message ? h('div.at-note', { html: r.message }) : null, T.length ? testList(T) : null, h('h3', 'La solution'), solutionView(x), x.lecon ? h('div.at-prose', { html: x.lecon }) : null) };
    },
    destroy: () => d?.destroy(),
  };
}
