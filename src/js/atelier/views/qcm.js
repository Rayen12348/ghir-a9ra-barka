// QCM: spaced practice, and timed mock exams corrected at the end.
import { h, fill, record, save, answered, due, shuffle, plural, num, day, toNumber, active } from '../core.js';
import { openCourse } from '../drawer.js';
import { again } from '../main.js';

const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

// One question, any type → { el, ready(), right(), correct(), key(k) }
export function question(q, { change = () => {}, fixed = false } = {}) {
  const el = h('div.at-q', h('div.at-q-t', { html: q.q }), q.code ? h('div.code', h('pre', h('code', { html: q.code }))) : null);
  let done = false;
  let ready = () => false;
  let right = () => false;
  let correct = () => {};
  let key = () => false;
  if (q.t === 'single' || q.t === 'multi' || q.t === 'tf') {
    const opts = q.t === 'tf' ? ['Vrai', 'Faux'] : q.o;
    const order = q.t === 'tf' || q.fixe || fixed ? opts.map((_, i) => i) : shuffle(opts.map((_, i) => i));
    const good = q.t === 'tf' ? [q.a ? 0 : 1] : [].concat(q.a);
    let r = [];
    if (q.t === 'multi') el.append(h('p.at-soft', 'Plusieurs bonnes réponses : il les faut toutes, sans en ajouter une fausse.'));
    const choose = (i) => {
      if (done || !b[i]) return;
      r = q.t === 'multi' ? (r.includes(i) ? r.filter((x) => x !== i) : [...r, i]) : [i];
      b.forEach((e, n) => e.setAttribute('aria-pressed', String(r.includes(n))));
      change();
    };
    const b = order.map((o, i) => h('button.at-opt', { type: 'button', 'aria-pressed': 'false', onclick: () => choose(i) }, h('span.l', 'ABCDEFGH'[i]), h('span', { html: opts[o] })));
    el.append(h('div.at-opts', { role: 'group' }, b));
    ready = () => r.length > 0;
    right = () => same(r.map((i) => order[i]), good);
    key = (t) => {
      const i = /^[1-8]$/.test(t) ? +t - 1 : t.length === 1 ? 'abcdefgh'.indexOf(t.toLowerCase()) : -1;
      if (i < 0 || i >= b.length) return false;
      choose(i);
      return true;
    };
    correct = () => b.forEach((e, i) => { const ok = good.includes(order[i]); e.classList.add(ok ? 'good' : r.includes(i) ? 'bad' : 'dim'); if (ok && q.t === 'multi' && !r.includes(i)) e.classList.add('missed'); });
  } else if (q.t === 'num') {
    const i = h('input.at-in', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Ta réponse', oninput: () => change() });
    const box = h('div.at-num', i, q.u ? h('span', q.u) : null);
    el.append(box);
    ready = () => toNumber(i.value) != null;
    right = () => { const v = toNumber(i.value); return v != null && Math.abs(v - q.a) <= (q.tol || 0) + 1e-9; };
    correct = () => { i.readOnly = true; const ok = right(); box.classList.add(ok ? 'good' : 'bad'); if (!ok) box.append(h('span.at-want', `${num(q.a, 4)} ${q.u || ''}`)); };
  } else if (q.t === 'match') {
    const D = shuffle([...new Set(q.p.map((p) => p[1]))]);
    const S = q.p.map(() => h('select', { onchange: () => change(), 'aria-label': 'Associer' }, h('option', { value: '' }, 'Choisir'), D.map((d, i) => h('option', { value: i + 1, html: d }))));
    const L = q.p.map((p, i) => h('li', h('span', { html: p[0] }), S[i]));
    const val = (i) => D[S[i].value - 1];
    el.append(h('ul.at-match', L));
    ready = () => S.every((x) => x.value);
    right = () => S.every((_, i) => val(i) === q.p[i][1]);
    correct = () => S.forEach((x, i) => { x.disabled = true; const ok = val(i) === q.p[i][1]; L[i].classList.add(ok ? 'good' : 'bad'); if (!ok) L[i].append(h('span.at-want', { html: q.p[i][1] })); });
  } else if (q.t === 'order') {
    let L = shuffle(q.i);
    while (q.i.length > 1 && L.every((x, i) => x === q.i[i])) L = shuffle(q.i);
    let held = null;
    const ol = h('ol.at-order');
    el.append(h('p.at-soft', 'Glisse les lignes, ou utilise les flèches.'), ol);
    const move = (i, d) => { const j = i + d; if (done || j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; draw(); ol.children[j].querySelector(d < 0 ? '.up' : '.down')?.focus(); };
    const draw = () => {
      fill(ol, L.map((t, i) => h('li', { draggable: String(!done), ondragstart: () => { held = i; }, ondragover: (e) => { e.preventDefault(); if (held == null || held === i) return; const [x] = L.splice(held, 1); L.splice(i, 0, x); held = i; draw(); }, ondragend: () => { held = null; } },
        h('span.l', i + 1), h('span.t', { html: t }), done ? null : h('span.at-arrows', h('button.up', { type: 'button', 'aria-label': 'Monter', disabled: i === 0, onclick: () => move(i, -1) }, '↑'), h('button.down', { type: 'button', 'aria-label': 'Descendre', disabled: i === L.length - 1, onclick: () => move(i, 1) }, '↓')))));
      if (done) [...ol.children].forEach((e, i) => { const ok = L[i] === q.i[i]; e.classList.add(ok ? 'good' : 'bad'); if (!ok) e.append(h('span.at-want', `place ${q.i.indexOf(L[i]) + 1}`)); });
    };
    draw();
    ready = () => true;
    right = () => L.every((x, i) => x === q.i[i]);
    correct = () => { done = true; draw(); };
  } else if (q.t === 'fill') {
    const S = q.b.map((b) => h('select.at-hole', { onchange: () => change(), 'aria-label': 'Trou' }, h('option', { value: '' }, '……'), shuffle(b.o).map((o) => h('option', { value: o }, o))));
    const code = h('code');
    q.brut.split(/\[\[(\d+)\]\]/).forEach((x, i) => code.append(i % 2 ? S[+x] : x));
    el.append(h('div.code', h('pre', code)));
    ready = () => S.every((x) => x.value);
    right = () => S.every((x, i) => x.value === q.b[i].a);
    correct = () => S.forEach((x, i) => { x.disabled = true; const ok = x.value === q.b[i].a; x.classList.add(ok ? 'good' : 'bad'); if (!ok) x.after(h('span.at-want', q.b[i].a)); });
  } else if (q.t === 'bug') {
    let r = null;
    const B = q.l.map((l, i) => h('button.at-line', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (done) return; r = i; B.forEach((e, n) => e.setAttribute('aria-pressed', String(n === i))); change(); } }, h('span.l', i + 1), h('code', { html: l || ' ' })));
    el.append(h('p.at-soft', 'Clique sur la ligne fautive.'), h('div.code.at-lines-code', B));
    ready = () => r != null;
    right = () => r === q.a;
    correct = () => { B[q.a].classList.add('good'); if (r != null && r !== q.a) B[r].classList.add('bad'); };
  }
  return {
    el, ready, right: () => ready() && right(), key: (t) => !done && key(t),
    correct() { correct(); done = true; if (q.e) el.append(h('div.at-why', { html: q.e })); },
  };
}

export function qcmHome(m) {
  const R = record(m.id);
  const set = (R.reglages ??= {});
  const chosen = new Set((set.chap || m.chapitres.map((c) => c.id)).filter((c) => m.chap[c]));
  let n = set.n || 20;
  const dues = due(m).length;
  const start = (mode) => { set.chap = [...chosen]; set.n = n; save(m.id, true); location.hash = `#/atelier/${m.id}/qcm/serie/${mode}`; };
  const info = h('span.at-soft');
  const count = () => { const c = m.qcm.filter((q) => chosen.has(q.c)); info.textContent = `${plural(c.length, 'question')} dans ces chapitres, dont ${c.filter((q) => !R.qcm[q.id]).length} jamais vues`; };
  count();
  const chips = m.chapitres.filter((c) => m.qcm.some((q) => q.c === c.id)).map((c) => { const b = h('button.at-chip', { 'aria-pressed': String(chosen.has(c.id)), onclick: () => { if (chosen.has(c.id)) chosen.delete(c.id); else chosen.add(c.id); b.setAttribute('aria-pressed', String(chosen.has(c.id))); count(); } }, c.nom); return b; });
  const blancs = [...m.blancs];
  return {
    title: 'QCM',
    el: h('div.at-page',
      h('header.at-title', h('h1', 'QCM'), h('p', 'Une question ratée revient à la fin de la série, puis le lendemain. Une question réussie revient dans 1, 3, 7, 14 puis 30 jours.')),
      h('section', h('h2', 'Entraînement'), h('div.at-chips', { role: 'group', 'aria-label': 'Chapitres' }, chips),
        h('div.at-row', h('div.at-seg', { role: 'group', 'aria-label': 'Nombre de questions' }, [10, 20, 40].map((x) => h('button', { 'aria-pressed': String(x === n), onclick: (e) => { n = x; for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } }, `${x} questions`))), info),
        h('div.at-row', h('button.at-btn.pri', { onclick: () => { if (chosen.size) start('mixte'); } }, 'Commencer une série'), h('button.at-btn', { disabled: !dues, onclick: () => start('revoir') }, dues ? `Revoir ${plural(dues, 'question due', 'questions dues')}` : 'Rien à revoir aujourd’hui'))),
      blancs.length ? h('section', h('h2', 'QCM blancs'), h('ul.at-lines', blancs.map((e) => { const L = R.examens.filter((x) => x.id === e.id); const best = L.length ? Math.max(...L.map((x) => x.note)) : null; return h('li', h('div', h('a.t', { href: `#/atelier/${m.id}/qcm/blanc/${e.id}` }, `${e.titre} : ${e.sous}`), h('p.at-soft', e.desc || `${e.ids.length} questions, ${e.duree} minutes, sans correction avant la fin.`)), h('span.at-state' + (best != null ? '.ok' : ''), best != null ? `meilleur : ${num(best)}/${e.ids.length}` : 'pas encore fait')); }))) : null),
  };
}

export function series(m, mode = 'mixte') {
  const R = record(m.id);
  const set = { chap: m.chapitres.map((c) => c.id), n: 20, ...R.reglages };
  const pool = m.qcm.filter((q) => set.chap.includes(q.c));
  const old = (q) => R.qcm[q.id];
  let queue;
  if (mode === 'revoir') queue = shuffle(due(m)).slice(0, 40);
  else if (mode === 'jour') queue = [...shuffle(due(m)), ...shuffle(m.qcm.filter((q) => !old(q))), ...shuffle(m.qcm.filter((q) => old(q) && !(old(q).ok && old(q).d === day()))).sort((a, b) => old(a).b - old(b).b)].slice(0, 10);
  else if (m.chap[mode]) queue = shuffle(m.qcm.filter((q) => q.c === mode)).sort((a, b) => (old(a)?.b ?? 0) - (old(b)?.b ?? 0)).slice(0, 15);
  else {
    const d = shuffle(due(m).filter((q) => set.chap.includes(q.c)));
    const fresh = shuffle(pool.filter((q) => !old(q)));
    const rest = shuffle(pool.filter((q) => old(q) && !d.includes(q))).sort((a, b) => old(a).b - old(b).b);
    const half = Math.ceil(set.n / 2);
    queue = shuffle([...d.slice(0, half), ...fresh, ...d.slice(half), ...rest].slice(0, set.n));
  }
  queue = [...new Set(queue)];
  if (!queue.length) return { title: 'QCM', el: h('div.at-page', h('h1', 'Rien à revoir'), h('p.at-soft', 'Aucune question n’est due aujourd’hui.'), h('div.at-row', h('a.at-btn.pri', { href: `#/atelier/${m.id}/qcm` }, 'Retour aux QCM'))) };
  const total = queue.length;
  let i = 0;
  let good = 0;
  let cur = null;
  let shown = false;
  const missed = [];
  const redo = new Set();
  const gauge = h('div.at-gauge', h('i'));
  const pos = h('span.at-soft');
  const scene = h('div');
  const btn = h('button.at-btn.pri', { onclick: check }, 'Valider');
  const see = h('button.at-btn', { hidden: true }, 'Revoir le cours');
  const foot = h('div.at-row.at-bottom', btn, see, h('span.at-soft.at-keys', 'Une lettre pour choisir, Entrée pour valider'));
  const el = h('div.at-page.narrow', h('div.at-h', h('a.at-back', { href: `#/atelier/${m.id}/qcm` }, 'QCM'), pos), gauge, scene, foot);
  function show() {
    shown = false;
    const q = queue[i];
    cur = question(q, { change: () => { btn.disabled = !cur.ready(); } });
    fill(scene, h('p.at-chap', m.chap[q.c].nom, redo.has(q.id) ? h('span.at-mark', 'de nouveau') : null), cur.el);
    btn.textContent = 'Valider';
    btn.disabled = !cur.ready();
    see.hidden = true;
    pos.textContent = `Question ${i + 1} sur ${queue.length}`;
    gauge.firstChild.style.width = `${(i / queue.length) * 100}%`;
  }
  function check() {
    if (shown) { i += 1; if (i < queue.length) show(); else end(); return; }
    if (!cur.ready()) return;
    const q = queue[i];
    const ok = cur.right();
    cur.correct();
    shown = true;
    if (redo.has(q.id)) active(m.id);
    else {
      answered(m, q.id, ok);
      if (ok) good += 1;
      else { missed.push(q); redo.add(q.id); queue.push(q); }
    }
    cur.el.prepend(h('p.at-verdict' + (ok ? '.ok' : '.ko'), ok ? 'Juste' : missed.includes(q) && queue.indexOf(q) !== i ? 'Encore faux. Elle reviendra demain.' : 'Faux. Elle reviendra à la fin de la série.'));
    btn.textContent = i + 1 < queue.length ? 'Question suivante' : 'Voir le bilan';
    btn.disabled = false;
    see.hidden = ok;
    see.onclick = () => openCourse(m, q.sec || q.c, { find: q });
    btn.focus({ preventScroll: true });
    gauge.firstChild.style.width = `${((i + 1) / queue.length) * 100}%`;
  }
  function end() {
    pos.textContent = '';
    foot.remove();
    gauge.remove();
    fill(scene, h('h1', `${good} sur ${total}`), h('p.at-soft', good === total ? 'Sans faute du premier coup.' : `${plural(missed.length, 'question')} à retravailler, dans ton carnet d’erreurs.`),
      missed.length ? h('ul.at-lines', missed.map((q) => h('li', h('div', h('p', { html: q.q }), h('p.at-soft', { html: q.e }))))) : null,
      h('div.at-row', h('button.at-btn.pri', { onclick: again }, 'Une autre série'), h('a.at-btn', { href: `#/atelier/${m.id}` }, 'Retour à la séance')));
  }
  const press = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.at-drawer, .launcher:not([hidden])')) return;
    const field = e.target.closest?.('select, textarea, input');
    if (e.key === 'Enter') {
      if (field?.tagName === 'SELECT' || (e.target.closest?.('button, a') && e.target !== btn && !e.target.classList.contains('at-opt'))) return;
      e.preventDefault();
      if (btn.isConnected && !btn.disabled) check();
    } else if (!field && !shown && cur?.key(e.key)) { e.preventDefault(); e.stopPropagation(); }
  };
  addEventListener('keydown', press, true);
  show();
  return { title: 'QCM', el, destroy: () => removeEventListener('keydown', press, true) };
}

export function clock(minutes, onEnd) {
  const el = h('span.at-clock');
  const end = Date.now() + minutes * 60e3;
  const f = () => {
    const x = Math.max(0, Math.round((end - Date.now()) / 1000));
    el.textContent = `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;
    el.classList.toggle('ko', x < 300);
    if (!x) { clearInterval(t); onEnd(); }
  };
  const t = setInterval(f, 1000);
  f();
  return { el, stop: () => clearInterval(t) };
}

export function mock(m, id) {
  const ex = m.blancs.find((e) => e.id === id);
  if (!ex) return { el: h('div.at-page', h('h1', 'Ce QCM n’existe pas')) };
  const items = [];
  let over = false;
  let time = null;
  const el = h('div.at-page.narrow');
  const count = h('span.at-soft');
  const start = () => {
    const L = h('ol.at-copy');
    for (const q of ex.ids.map((x) => m.byId.get(x))) {
      const x = question(q, { change: () => { count.textContent = `${items.filter((y) => y.x.ready()).length} sur ${items.length}`; } });
      items.push({ q, x });
      L.append(h('li', x.el));
    }
    count.textContent = `0 sur ${items.length}`;
    time = clock(ex.duree, give);
    fill(el, h('div.at-exam-bar', { data: { busy: '' } }, h('strong', ex.titre), count, time.el, h('button.at-btn.pri', { onclick: () => { const r = items.filter((y) => !y.x.ready()).length; if (!r || confirm(`${plural(r, 'question')} sans réponse. Rendre quand même ?`)) give(); } }, 'Rendre la copie')), L);
    el.closest('.view').scrollTop = 0;
  };
  function give() {
    if (over) return;
    over = true;
    time?.stop();
    let n = 0;
    for (const { q, x } of items) {
      const ok = x.right();
      if (ok) n += 1;
      const had = x.ready();
      x.correct();
      x.el.prepend(h('p.at-verdict' + (ok ? '.ok' : '.ko'), ok ? 'Juste' : had ? 'Faux' : 'Sans réponse'));
      answered(m, q.id, ok);
    }
    record(m.id).examens.push({ id, date: day(), note: n, sur: items.length });
    save(m.id, true);
    const goal = Math.ceil(items.length * 0.75);
    fill(el, h('header.at-title', h('a.at-back', { href: `#/atelier/${m.id}/examens` }, 'Examens'), h('h1', `${n} sur ${items.length}`), h('p', n >= goal ? 'Objectif atteint.' : `Objectif : ${goal}. Il te manque ${plural(goal - n, 'bonne réponse', 'bonnes réponses')}.`)), h('ol.at-copy', items.map((y) => h('li', y.x.el))));
    el.closest('.view').scrollTop = 0;
  }
  fill(el, h('a.at-back', { href: `#/atelier/${m.id}/examens` }, 'Examens'), h('header.at-title', h('h1', `${ex.titre} : ${ex.sous}`), h('p', ex.desc || `${ex.ids.length} questions, ${ex.duree} minutes.`), h('p', 'Un point par réponse exactement juste. La correction arrive à la fin.')), h('div.at-row', h('button.at-btn.pri', { onclick: start }, 'Commencer')));
  return { title: ex.titre, el, destroy: () => time?.stop() };
}
