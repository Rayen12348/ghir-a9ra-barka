// Exercises with changing numbers: a new statement each time, every field checked,
// the usual mistakes recognised, and the solution written step by step.
import { h, fill, record, save, active, rng, rich, inline, right, num, plural, loadKatex, shuffle } from '../core.js';
import { openCourse } from '../drawer.js';

const LEVEL = ['', 'simple', 'moyen', 'difficile'];
export function exoList(m) {
  const R = record(m.id);
  return {
    title: 'Exercices',
    el: h('div.at-page', h('header.at-title', h('h1', 'Exercices'), h('p', 'Les nombres changent à chaque fois. Un exercice est acquis après trois réussites de suite sans aide.')),
      m.chapitres.map((c) => {
        const l = m.exos.filter((x) => x.c === c.id);
        return l.length ? h('section', h('h2', c.nom), h('ul.at-lines', l.map((x) => { const e = R.exos[x.id]; return h('li', h('div', h('a.t', { href: `#/atelier/${m.id}/exos/${x.id}` }, x.titre), h('p.at-soft', { html: inline(x.desc) })), h('span.at-dots', { title: `${e?.s || 0} réussite(s) de suite`, role: 'img', 'aria-label': `${e?.b || 0} sur 3` }, [0, 1, 2].map((i) => h('i' + (i < (e?.b || 0) ? '.on' : '')))), h('span.at-state', LEVEL[x.niveau || 1])); }))) : null;
      })),
  };
}

const want = (f) => (f.t === 'choix' ? f.a : f.t === 'txt' ? f.montre ?? [].concat(f.a).find((x) => !(x instanceof RegExp)) : `${num(f.a, f.dec ?? 4)}${f.u ? ` ${f.u}` : ''}`);

function field(f) {
  const el = f.t === 'choix' ? h('select', { 'aria-label': f.l || 'choix' }, h('option', { value: '' }, 'Choisir'), (f.melange === false ? f.o : shuffle(f.o)).map((o) => h('option', { value: o }, o)))
    : h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', inputmode: f.t === 'txt' ? 'text' : 'decimal', 'aria-label': f.l || 'réponse', placeholder: f.ex || '' });
  if (f.t === 'txt') el.classList.add('wide');
  return el;
}

export async function exo(m, id) {
  const x = m.exos.find((y) => y.id === id);
  if (!x) return { el: h('div.at-page', h('h1', 'Cet exercice n’existe pas')) };
  await loadKatex();
  const R = record(m.id);
  const e = (R.exos[id] ??= { s: 0, b: 0, n: 0 });
  const box = h('div');
  const dots = h('span.at-dots');
  const paint = () => fill(dots, [0, 1, 2].map((i) => h('i' + (i < Math.min(3, e.s) ? '.on' : ''))));
  paint();
  let stop = null;
  function draw(seed = Math.floor(Math.random() * 1e9)) {
    stop?.();
    const g = x.gen(rng(seed));
    const all = []; // { f, el, box }
    let helped = false;
    let tries = 0;
    let won = false;
    const out = h('div.at-out', { 'aria-live': 'polite' });
    const statement = h('div.at-prose.at-state-b', { html: rich(g.q) });
    if (g.fig) statement.append(typeof g.fig === 'string' ? h('div.at-fig', { html: g.fig }) : g.fig);
    const lines = (g.f || []).map((f) => { const i = field(f); const b = h('div.at-field', h('label', h('span', { html: inline(f.l) }), i, f.u ? h('span.u', f.u) : null)); all.push({ f, el: i, box: b }); return b; });
    // A grid: cells are { a, … } to fill or text already given.
    const grid = g.grille ? h('div.tab.at-fillin.small', h('table', g.grille.col ? h('thead', h('tr', g.grille.col.map((c) => h('th', { html: inline(c) })))) : null, h('tbody', g.grille.lignes.map((L) => h('tr', L.map((c, j) => { if (typeof c !== 'object') return h(j ? 'td' : 'th', { html: inline(String(c)) }); const i = field(c); const td = h('td', i); all.push({ f: c, el: i, box: td }); return td; })))))) : null;
    const btn = h('button.at-btn.pri', { type: 'submit' }, 'Vérifier');
    const hint = g.aide ? h('button.at-btn', { onclick: () => { helped = true; hint.disabled = true; out.append(h('div.at-hint', { html: rich(g.aide) })); } }, 'Un coup de pouce') : null;
    const sol = h('button.at-btn', { onclick: () => { helped = true; solve(); } }, 'Voir la solution');
    const form = h('form', { onsubmit: (ev) => { ev.preventDefault(); check(); } }, grid, lines.length ? h('div.at-fields' + (lines.length > 3 ? '.two' : ''), lines) : null, h('div.at-row', btn, hint, sol));
    function check() {
      if (won) { draw(); return; }
      const empty = all.filter((y) => !y.el.value.trim());
      if (empty.length === all.length) { empty[0].el.focus(); return; }
      tries += 1;
      const notes = [];
      let good = 0;
      for (const y of all) {
        y.box.classList.remove('good', 'bad');
        if (!y.el.value.trim()) continue;
        const ok = right(y.f, y.el.value);
        y.box.classList.add(ok ? 'good' : 'bad');
        if (ok) good += 1;
        else for (const [v, t] of y.f.err || []) if (right({ ...y.f, a: v, tol: y.f.tol }, y.el.value)) { notes.push(t); break; }
      }
      out.querySelectorAll('.at-note').forEach((n) => n.remove());
      if (good === all.length) {
        won = true;
        if (!helped && tries === 1) { e.s = (e.s || 0) + 1; e.b = Math.max(e.b || 0, Math.min(3, e.s)); } else e.b = Math.max(e.b || 0, 1);
        e.n += 1;
        active(m.id);
        e.d = R.vu;
        save(m.id, true);
        paint();
        btn.textContent = 'Un autre';
        fill(out, h('div.at-win', h('strong', e.b >= 3 && e.s >= 3 ? 'Exercice acquis.' : 'Juste.'), ' ', e.s >= 3 ? 'Trois de suite sans aide.' : helped || tries > 1 ? 'Refais-en un du premier coup, sans aide, pour qu’il compte.' : `Encore ${plural(3 - e.s, 'réussite')} de suite.`), h('details.at-more', h('summary', 'La méthode, étape par étape'), h('div.at-prose', { html: rich(g.sol) })));
      } else {
        if (e.s) { e.s = 0; paint(); }
        save(m.id);
        out.prepend(h('div.at-note', h('strong', `${good} sur ${all.length}.`), ' ', notes.length ? h('span', { html: inline([...new Set(notes)].join(' ')) }) : empty.length ? 'Il reste des cases vides.' : 'Corrige les cases en rouge, ou demande un coup de pouce.'));
      }
    }
    function solve() {
      if (!won) { e.s = 0; paint(); active(m.id); save(m.id); }
      won = true;
      for (const y of all) { const ok = y.el.value.trim() && right(y.f, y.el.value); y.box.classList.remove('good', 'bad'); y.box.classList.add(ok ? 'good' : 'shown'); if (!ok) { if (y.el.tagName === 'SELECT') y.el.value = y.f.a; else y.el.value = want(y.f).replace(y.f.u && y.f.t !== 'txt' ? ` ${y.f.u}` : '\u0000', ''); } }
      btn.textContent = 'Un autre';
      sol.disabled = true;
      fill(out, h('div.at-fix', h('h2', 'Solution'), h('div.at-prose', { html: rich(g.sol) })));
    }
    fill(box, statement, form, out);
    stop = g.live?.(statement) || null;
    all[0]?.el.focus({ preventScroll: true });
  }
  draw();
  const list = m.chapitres.flatMap((c) => m.exos.filter((y) => y.c === c.id));
  const next = list[list.indexOf(x) + 1];
  return {
    title: x.titre,
    el: h('div.at-page.narrow', h('div.at-h', h('a.at-back', { href: `#/atelier/${m.id}/exos` }, 'Exercices'), dots), h('h1.mid', x.titre), box,
      h('div.at-row.at-bottom', h('button.at-btn', { onclick: () => openCourse(m, x.sec || x.c) }, 'Cours'), h('button.at-btn', { onclick: () => draw() }, 'Changer les nombres'), next ? h('a.at-btn', { href: `#/atelier/${m.id}/exos/${next.id}` }, `Suivant : ${next.titre}`) : null)),
    destroy: () => stop?.(),
  };
}
