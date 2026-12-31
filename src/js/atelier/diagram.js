// Diagrams: put the labels back on a drawing, or draw it from memory. Graded as a graph.
import { fill as garnir, h, s, shuffle as melange, plural as pluriel, plain as plat } from './core.js';
const arrondi = (x) => Math.round(x * 100) / 100;
const rx = (x) => (x.re ? new RegExp(x.re) : null);

/** Étiquettes placées sur un schéma dont la structure est donnée. reponses : { "n:cf": "texte", "l:0": "texte" } */
export function noterEtiquettes(s, reponses) {
  const cases = {};
  for (const x of s.noeuds) cases['n:' + x.id] = { attendu: x.t, ok: rx(x).test(plat(reponses['n:' + x.id])) };
  s.liens.forEach((l, i) => { if (l.t && !l.fixe) cases['l:' + i] = { attendu: l.t, ok: !!plat(reponses['l:' + i]) && (plat(reponses['l:' + i]) === plat(l.t) || (rx(l)?.test(plat(reponses['l:' + i])) ?? false)) }; });
  const v = Object.values(cases);
  return { part: arrondi(v.filter((c) => c.ok).length / v.length), cases };
}
/** Schéma dessiné de mémoire : { noeuds: [{id, t}], liens: [{de, vers, t}] } */
export function noterDessin(s, d) {
  const N = (d?.noeuds || []).map((x) => ({ ...x, p: plat(x.t) })), L = d?.liens || [];
  const groupes = new Map();
  for (const x of s.noeuds) { const k = String(x.re); const g = groupes.get(k) || { re: x.re, noms: [], fusion: false }; g.noms.push(x.t); g.fusion ||= !!x.fusion; groupes.set(k, g); }
  const noeuds = [...groupes.values()].map((g) => { const attendu = g.fusion ? 1 : g.noms.length; const vu = Math.min(attendu, N.filter((x) => x.p && rx(g).test(x.p)).length); return { nom: g.noms[0] + (attendu > 1 ? ` (${attendu})` : ''), attendu, vu }; });
  const par = Object.fromEntries(s.noeuds.map((x) => [x.id, x]));
  const gl = new Map();
  for (const l of s.liens) { const k = [par[l.de].re, par[l.vers].re, l.re].join('|'); const g = gl.get(k) || { l, de: par[l.de], vers: par[l.vers], attendu: 0 }; g.attendu = (g.de.fusion || g.vers.fusion) ? 1 : g.attendu + 1; gl.set(k, g); }
  const pris = new Set();
  const liens = [...gl.values()].map((g) => {
    const cand = L.filter((x) => { if (pris.has(x)) return false; const A = N.find((y) => y.id === x.de)?.p || '', B = N.find((y) => y.id === x.vers)?.p || ''; return (rx(g.de).test(A) && rx(g.vers).test(B)) || (g.l.double && rx(g.de).test(B) && rx(g.vers).test(A)); });
    // on préfère les flèches dont le texte convient
    cand.sort((x, y) => (rx(g.l)?.test(plat(y.t)) ? 1 : 0) - (rx(g.l)?.test(plat(x.t)) ? 1 : 0));
    const vus = cand.slice(0, g.attendu); vus.forEach((x) => pris.add(x));
    const nommes = g.l.re ? vus.filter((x) => rx(g.l).test(plat(x.t))).length : vus.length;
    return { nom: `${g.de.t} → ${g.vers.t}`, texte: g.l.t, attendu: g.attendu, vu: vus.length, nommes };
  });
  const pn = noeuds.reduce((x, g) => x + g.vu, 0) / noeuds.reduce((x, g) => x + g.attendu, 0);
  const tl = liens.reduce((x, g) => x + g.attendu, 0), pl = tl ? (liens.reduce((x, g) => x + g.vu * 0.6 + g.nommes * 0.4, 0) / tl) : 1;
  return { part: arrondi(pn * 0.5 + pl * 0.5), noeuds, liens };
}

/** Distance à parcourir depuis (x, y), dans la direction (ux, uy), pour sortir du cadre. */
function sortie(a, x, y, ux, uy) { const m = 3, kx = ux > 0 ? (a.x + a.w + m - x) / ux : ux < 0 ? (a.x - m - x) / ux : 1e9, ky = uy > 0 ? (a.y + a.h + m - y) / uy : uy < 0 ? (a.y - m - y) / uy : 1e9; return Math.max(0, Math.min(kx, ky)); }
/** Une flèche d'un bord à l'autre. dec : décalage à gauche du sens de la flèche, pour deux flèches parallèles. */
export function trace(a, b, dec = 0) {
  const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2, L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L, nx = uy * dec, ny = -ux * dec;
  const k = sortie(a, ax + nx, ay + ny, ux, uy), q = sortie(b, bx + nx, by + ny, -ux, -uy), x1 = ax + nx + ux * k, y1 = ay + ny + uy * k, x2 = bx + nx - ux * q, y2 = by + ny - uy * q;
  return { x1, y1, x2, y2, mx: (x1 + x2) / 2, my: (y1 + y2) / 2, biais: Math.abs(x2 - x1) >= 20 && Math.abs(y2 - y1) >= 20 };
}
const fleches = (id) => s('defs', {}, s('marker', { id, viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 8, markerHeight: 8, orient: 'auto-start-reverse' }, s('path', { d: 'M0 1 L9 5 L0 9 z', class: 'pointe' })));
const couper = (t, max) => { const L = ['']; for (const m of t.split(' ')) { if ((L.at(-1) + ' ' + m).trim().length > max && L.at(-1)) L.push(m); else L[L.length - 1] = (L.at(-1) + ' ' + m).trim(); } return L; };
export function texteNoeud(n, t) { const L = couper(t, Math.floor(n.w / 8.1)); return L.map((l, i) => s('text', { x: n.x + n.w / 2, y: n.y + n.h / 2 + 5 + (i - (L.length - 1) / 2) * 17, 'text-anchor': 'middle' }, l)); }
/** Le schéma complet, pour le corrigé. */
export function schemaVu(S) { const par = Object.fromEntries(S.noeuds.map((n) => [n.id, n])), id = 'f' + Math.random().toString(36).slice(2, 7); const svg = s('svg', { viewBox: `0 0 900 ${S.h}`, class: 'schema', role: 'img', 'aria-label': S.titre }, fleches(id)); const mots = []; for (const l of S.liens) { const t = trace(par[l.de], par[l.vers], l.dec || 0); svg.append(s('line', { x1: t.x1, y1: t.y1, x2: t.x2, y2: t.y2, class: 'lien', 'marker-end': `url(#${id})`, 'marker-start': l.double ? `url(#${id})` : null })); if (l.t) mots.push(s('text', { x: t.mx + (l.lx || (Math.abs(t.x2 - t.x1) < 20 ? 10 : 0)), y: t.my + (l.ly ?? (Math.abs(t.x2 - t.x1) < 20 || t.biais && !l.lx ? 5 : -9)), 'text-anchor': l.lx || Math.abs(t.x2 - t.x1) >= 20 ? 'middle' : 'start', class: 'l-lien' }, l.t)); } svg.append(...mots); for (const n of S.noeuds) svg.append(s('g', { class: 'noeud ' + n.r }, s('rect', { x: n.x, y: n.y, width: n.w, height: n.h, rx: 9 }), ...texteNoeud(n, n.t))); return svg; }

/** Mode « étiquettes ». */
export function schemaEtiquettes(S, { fini }) {
  const par = Object.fromEntries(S.noeuds.map((n) => [n.id, n])), id = 'f' + Math.random().toString(36).slice(2, 7); const rep = {}, cases = []; let main = null, corrige = false;
  const svg = s('svg', { viewBox: `0 0 900 ${S.h}`, class: 'schema', role: 'group', 'aria-label': S.titre }, fleches(id));
  const lots = []; for (const n of S.noeuds) lots.push(n.t); S.liens.forEach((l) => { if (l.t && !l.fixe) lots.push(l.t); }); const jetons = melange([...lots, ...(S.intrus || [])]).map((t, i) => ({ t, i, pris: null }));
  const banc = h('div.jetons', { role: 'group', 'aria-label': 'Étiquettes' });
  const caseVue = (cle, x, y, w, hh, cl) => { const g = s('g', { class: 'case ' + cl, tabindex: 0, role: 'button', 'aria-label': 'Emplacement vide', onclick: () => poser(cle), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poser(cle); } } }, s('rect', { x, y, width: w, height: hh, rx: 9 })); g.addEventListener('dragover', (e) => e.preventDefault()); g.addEventListener('drop', (e) => { e.preventDefault(); poser(cle); }); const c = { cle, g, x, y, w, h: hh }; cases.push(c); return g; };
  for (const [i, l] of S.liens.entries()) { const t = trace(par[l.de], par[l.vers], l.dec || 0); svg.append(s('line', { x1: t.x1, y1: t.y1, x2: t.x2, y2: t.y2, class: 'lien', 'marker-end': `url(#${id})`, 'marker-start': l.double ? `url(#${id})` : null })); if (!l.t) continue; const w = Math.max(74, Math.min(210, l.t.length * 7.4 + 20)), vert = Math.abs(t.x2 - t.x1) < 20, cx = t.mx + (l.lx ? l.lx * 1.05 : 0), cy = t.my + (l.ly ? l.ly * 1.15 : 0); if (l.fixe) svg.append(s('text', { x: t.mx, y: t.my - 9, 'text-anchor': 'middle', class: 'l-lien' }, l.t)); else svg.append(caseVue('l:' + i, cx - w / 2, cy - 14, w, 28, 'petite')); }
  for (const n of S.noeuds) svg.append(caseVue('n:' + n.id, n.x, n.y, n.w, n.h, n.r));
  const peindre = () => { for (const c of cases) { const j = rep[c.cle]; c.g.querySelectorAll('text').forEach((t) => t.remove()); c.g.classList.toggle('pleine', !!j); c.g.classList.toggle('cible', !!main && !corrige); if (j) { const petit = c.h < 40, max = Math.floor(c.w / (petit ? 7 : 8.1)), L = petit ? [j.t.length > max ? j.t.slice(0, max - 1) + '…' : j.t] : couper(j.t, max); L.forEach((l, i) => c.g.append(s('text', { x: c.x + c.w / 2, y: c.y + c.h / 2 + 5 + (i - (L.length - 1) / 2) * 17, 'text-anchor': 'middle' }, l))); c.g.setAttribute('aria-label', j.t); } }
    garnir(banc, ...jetons.filter((j) => !j.pris).map((j) => h('button.jeton', { type: 'button', draggable: true, 'aria-pressed': String(main === j), onclick: () => { main = main === j ? null : j; peindre(); }, ondragstart: (e) => { main = j; e.dataTransfer.setData('text/plain', j.t); setTimeout(peindre); }, ondragend: () => peindre() }, j.t))); btn.disabled = !Object.keys(rep).length; const v = cases.filter((c) => !rep[c.cle]).length; reste.textContent = corrige ? '' : v ? pluriel(v, 'case vide', 'cases vides') : 'Tout est rempli'; };
  function poser(cle) { if (corrige) return; const la = rep[cle]; if (la) { la.pris = null; delete rep[cle]; if (!main) { main = la; peindre(); return; } } if (!main) return; if (main.pris) delete rep[main.pris]; rep[cle] = main; main.pris = cle; main = null; peindre(); }
  const reste = h('span.at-soft'), btn = h('button.at-btn.pri', { onclick: async () => { const r = await fini(Object.fromEntries(Object.entries(rep).map(([k, j]) => [k, j.t]))); corrige = true; for (const c of cases) { const x = r.cases[c.cle]; c.g.classList.add(x.ok ? 'juste' : 'faux'); } garnir(banc); btn.remove(); reste.textContent = ''; peindre(); garnir(banc); } }, 'Vérifier');
  peindre(); return h('div.schema-jeu', h('p.at-soft', 'Choisis une étiquette, puis sa place. Tu peux aussi la glisser. Certaines étiquettes n’ont rien à faire là.'), svg, banc, h('div.at-row', btn, reste));
}

/** Mode « de mémoire » : un petit éditeur de schémas. d : { noeuds:[{id,t,x,y}], liens:[{de,vers,t}] } */
export function schemaDessin(d, change = () => {}, { lecture = false } = {}) {
  d.noeuds ??= []; d.liens ??= []; const id = 'f' + Math.random().toString(36).slice(2, 7), W = 900, H = 470; let choisi = null, relie = null, glisse = null;
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'schema planche', role: 'group', 'aria-label': 'Planche à dessin', tabindex: lecture ? null : 0 }); const saisie = h('input.saisie', { type: 'text', placeholder: 'Nom du cadre', 'aria-label': 'Texte', hidden: true, spellcheck: false });
  const boite = (n) => ({ ...n, w: Math.max(120, Math.min(230, (n.t || '').length * 8.1 + 30)), h: (n.t || '').length > 26 ? 60 : 46 }); const pt = (e) => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const maj = () => { change(d); dessiner(); };
  function dessiner() {
    garnir(svg, fleches(id)); const B = Object.fromEntries(d.noeuds.map((n) => [n.id, boite(n)]));
    d.liens.forEach((l, i) => { const a = B[l.de], b = B[l.vers]; if (!a || !b) return; const inv = d.liens.some((x) => x.de === l.vers && x.vers === l.de); const t = trace(a, b, inv ? 13 : 0); const sel = choisi?.k === 'l' && choisi.i === i; svg.append(s('g', { class: 'tracé' + (sel ? ' choisi' : ''), onclick: (e) => { e.stopPropagation(); if (!lecture) choisir({ k: 'l', i }); } }, s('line', { x1: t.x1, y1: t.y1, x2: t.x2, y2: t.y2, class: 'prise' }), s('line', { x1: t.x1, y1: t.y1, x2: t.x2, y2: t.y2, class: 'lien', 'marker-end': `url(#${id})` }), s('text', { x: t.mx, y: t.my + (inv && t.x1 > t.x2 ? 18 : -8), 'text-anchor': 'middle', class: 'l-lien' }, l.t || (lecture ? '' : '(nomme la flèche)')))); });
    for (const n of d.noeuds) { const b = B[n.id], sel = choisi?.k === 'n' && choisi.id === n.id; const g = s('g', { class: `noeud neutre${sel ? ' choisi' : ''}${relie === n.id ? ' relie' : ''}`, tabindex: lecture ? null : 0, role: 'button', 'aria-label': n.t || 'cadre sans nom' }, s('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 9 }), ...texteNoeud(b, n.t || '…'));
      if (!lecture) { g.addEventListener('pointerdown', (e) => { if (e.target.closest('.poignee')) return; e.stopPropagation(); if (relie) { if (relie !== n.id) { d.liens.push({ de: relie, vers: n.id, t: '' }); relie = null; choisir({ k: 'l', i: d.liens.length - 1 }); change(d); } else { relie = null; dessiner(); } return; } const [x, y] = pt(e); glisse = { n, dx: x - n.x, dy: y - n.y, b, bouge: false }; svg.setPointerCapture(e.pointerId); }); g.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (relie && relie !== n.id) { d.liens.push({ de: relie, vers: n.id, t: '' }); relie = null; choisir({ k: 'l', i: d.liens.length - 1 }); change(d); } else choisir({ k: 'n', id: n.id }); } }); }
      svg.append(g); if (sel && !lecture) { const p = s('g', { class: 'poignee', tabindex: 0, role: 'button', 'aria-label': 'Tirer une flèche depuis ce cadre' }, s('circle', { cx: b.x + b.w, cy: b.y + b.h / 2, r: 9 }), s('path', { d: `M${b.x + b.w - 4} ${b.y + b.h / 2} h8 m-3 -3 l3 3 l-3 3` })); const f = (e) => { e.stopPropagation(); e.preventDefault(); relie = n.id; choisi = null; montrerSaisie(); dessiner(); }; p.addEventListener('pointerdown', f); p.addEventListener('keydown', (e) => { if (e.key === 'Enter') f(e); }); svg.append(p); } }
    if (!d.noeuds.length && !lecture) svg.append(s('text', { x: W / 2, y: H / 2, 'text-anchor': 'middle', class: 'vide' }, 'Double-clique pour poser ton premier cadre'));
    if (!lecture) aide.textContent = relie ? 'Clique sur le cadre d’arrivée de la flèche.' : choisi?.k === 'n' ? 'Tire la pastille bleue vers un autre cadre pour créer une flèche. Suppr pour effacer.' : choisi?.k === 'l' ? 'Écris ce que fait la flèche : « crée », « envoie vers »…' : 'Double-clique pour ajouter un cadre. Clique sur un cadre pour le renommer ou le relier.';
  }
  function montrerSaisie() { if (!choisi) { saisie.hidden = true; return; } const c = choisi.k === 'n' ? d.noeuds.find((n) => n.id === choisi.id) : d.liens[choisi.i]; saisie.hidden = false; saisie.placeholder = choisi.k === 'n' ? 'Nom du cadre' : 'Texte de la flèche'; saisie.value = c.t || ''; }
  function choisir(c) { choisi = c; montrerSaisie(); dessiner(); if (c) setTimeout(() => { saisie.focus(); saisie.select(); }); }
  const ajouter = (x, y) => { const n = { id: 'c' + Date.now().toString(36) + d.noeuds.length, t: '', x: Math.max(8, Math.min(W - 150, x - 60)), y: Math.max(8, Math.min(H - 60, y - 23)) }; d.noeuds.push(n); change(d); choisir({ k: 'n', id: n.id }); };
  const effacer = () => { if (!choisi) return; if (choisi.k === 'n') { d.noeuds = d.noeuds.filter((n) => n.id !== choisi.id); d.liens = d.liens.filter((l) => l.de !== choisi.id && l.vers !== choisi.id); } else d.liens.splice(choisi.i, 1); choisi = null; montrerSaisie(); maj(); };
  const aide = h('span.at-soft', { 'aria-live': 'polite' });
  if (lecture) { dessiner(); return svg; }
  saisie.addEventListener('input', () => { const c = choisi?.k === 'n' ? d.noeuds.find((n) => n.id === choisi.id) : d.liens[choisi?.i]; if (!c) return; c.t = saisie.value; maj(); }); saisie.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); choisi = null; montrerSaisie(); dessiner(); } });
  svg.addEventListener('dblclick', (e) => { if (e.target.closest('.noeud')) return; ajouter(...pt(e)); }); svg.addEventListener('click', (e) => { if (e.target === svg) { relie = null; choisi = null; montrerSaisie(); dessiner(); } });
  svg.addEventListener('pointermove', (e) => { if (!glisse) return; const [x, y] = pt(e); if (!glisse.bouge && Math.hypot(x - glisse.dx - glisse.n.x, y - glisse.dy - glisse.n.y) < 5) return; glisse.bouge = true; glisse.n.x = Math.max(4, Math.min(W - glisse.b.w - 4, x - glisse.dx)); glisse.n.y = Math.max(4, Math.min(H - glisse.b.h - 4, y - glisse.dy)); dessiner(); });
  svg.addEventListener('pointerup', () => { if (!glisse) return; const g = glisse; glisse = null; if (g.bouge) change(d); else choisir({ k: 'n', id: g.n.id }); }); svg.addEventListener('keydown', (e) => { if ((e.key === 'Delete' || e.key === 'Backspace') && choisi && document.activeElement !== saisie) { e.preventDefault(); effacer(); } });
  dessiner();
  return h('div.dessin', h('div.outils-dessin', h('button.at-btn', { type: 'button', onclick: () => { const n = d.noeuds.length; ajouter(110 + (n % 4) * 210, 50 + Math.floor(n / 4) * 95); } }, 'Ajouter un cadre'), saisie, h('button.at-link', { type: 'button', onclick: effacer }, 'Effacer la sélection')), svg, aide);
}
export const bilanDessin = (r) => h('div.bilan-dessin', h('div', h('h4', 'Cadres'), h('ul.at-ideas', r.noeuds.map((n) => h('li' + (n.vu >= n.attendu ? '.ok' : '.ko'), n.nom, n.attendu > 1 && n.vu < n.attendu ? h('span.at-soft', ` : ${n.vu} trouvé`) : null)))), h('div', h('h4', 'Flèches'), h('ul.at-ideas', r.liens.map((l) => h('li' + (l.nommes >= l.attendu ? '.ok' : l.vu >= l.attendu ? '.demi' : '.ko'), l.nom, l.texte ? h('span.at-soft', ` : ${l.texte}${l.vu >= l.attendu && l.nommes < l.attendu ? ' (flèche là, nom à revoir)' : ''}`) : null)))));
