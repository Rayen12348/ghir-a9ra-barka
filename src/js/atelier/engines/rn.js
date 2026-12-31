// Checks a React Native exercise in a hidden telephone: it taps, types and looks, like a user.
// x.essais: [[name, 'voir Texte', 'pas Texte', 'tap Bouton', 'saisir Champ = valeur', 'nb 2 Texte', 'appels 1', 'attendre 300', 'comme']]
// 'comme' compares place and size of every testID with the solution, on two screen sizes.
import { h, fill } from '../core.js';
import { phone, norm, french } from './rn-phone.js';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const c = (t) => `<code>${esc(t)}</code>`;
const px = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
const SIZES = [[360, 640], [412, 780]];
const entryOf = (x) => x.entree || x.fichiers[0].nom;
let hid = null; let hidFor = null;
const lab = (x) => { if (hidFor !== x.id) { hid?.destroy(); hid = null; } hidFor = x.id; hid ??= phone({ hidden: true, api: x.api || {} }); return hid; };

async function step(p, s, x) {
  const [, k, v] = s.match(/^(\w+)\s*([\s\S]*)$/);
  const W = () => p.words(); const see = (t) => W().some((w) => w.toLowerCase().includes(norm(t).toLowerCase()));
  const now = () => { const L = [...new Set(W())].slice(0, 8); return L.length ? `À l’écran : ${L.map((t) => `« ${esc(t)} »`).join(', ')}.` : 'L’écran est vide.'; };
  if (k === 'tap') return p.tap(v);
  if (k === 'saisir') { const [a, b] = v.split(' = '); return p.type(a, b); }
  if (k === 'voir') return see(v) ? '' : `On attend « ${esc(v)} ». ${now()}`;
  if (k === 'pas') return see(v) ? `« ${esc(v)} » ne devrait pas être affiché.` : '';
  if (k === 'nb') { const [, n, t] = v.match(/^(\d+) (.*)$/); const m = W().filter((w) => w.toLowerCase().includes(norm(t).toLowerCase())).length; return m === +n ? '' : `« ${esc(t)} » apparaît ${m} fois, on en attend ${n}.`; }
  if (k === 'appels') { const n = p.state.calls.length; return n === +v ? '' : `Le serveur a été appelé ${n} fois, on en attend ${v}.${n > 1 ? ' Regarde le deuxième argument de useEffect.' : ''}`; }
  if (k === 'attendre') { await p.settle(+v); return ''; }
  if (k === 'log') return p.state.logs.some((l) => l.includes(v)) ? '' : `La console devrait afficher « ${esc(v)} ».`;
  throw new Error(`étape inconnue : ${s} (${x.id})`);
}
const errorText = (e) => `<p>${e.file && !String(e.message).startsWith(e.file) ? `${esc(e.file)}${e.line > 0 ? `, ligne ${e.line}` : ''} : ` : ''}${esc(french(e)).replace(/&lt;(\w+)&gt;/g, '<code>&lt;$1&gt;</code>')}</p>`;

export async function verifierRn(x, files) {
  const p = lab(x); const entry = entryOf(x); const sol = Object.fromEntries(x.fichiers.map((f) => [f.nom, f.sol]));
  await p.ready; await p.resize(...SIZES[0]);
  const r0 = await p.run(files, entry);
  if (r0.error) return { ok: false, tests: [], titre: 'L’écran ne s’affiche pas.', message: errorText(r0.error), marques: r0.error.line > 0 ? [{ line: r0.error.line, file: r0.error.file, text: french(r0.error) }] : [] };
  const tests = []; const marques = []; let first = true;
  for (const [name, ...S] of x.essais) {
    let why = '';
    if (S[0] === 'comme') {
      for (const z of x.ecrans || SIZES) {
        await p.resize(...z); await p.run(sol, entry); const want = p.layout(); const r = await p.run(files, entry); const got = p.layout();
        if (r.error) { why = french(r.error); break; }
        const bad = Object.entries(want).find(([k, a]) => !got[k] || ['x', 'y', 'w', 'h'].some((q) => Math.abs(a[q] - got[k][q]) > 1.2) || ['color', 'size', 'weight', 'bg', 'radius'].some((q) => S.includes(q) && a[q] !== got[k][q]));
        if (bad) { const [k, a] = bad; const b = got[k]; why = !b ? `Je ne trouve plus ${c(k)}.` : `Écran ${z.join(' × ')}, ${c(k)} : on attend ${px(a.w)} × ${px(a.h)} en (${px(a.x)}, ${px(a.y)})${S.includes('color') ? `, ${esc(a.color)}` : ''}${S.includes('size') ? `, ${esc(a.size)}` : ''}, tu obtiens ${px(b.w)} × ${px(b.h)} en (${px(b.x)}, ${px(b.y)})${S.includes('color') ? `, ${esc(b.color)}` : ''}${S.includes('size') ? `, ${esc(b.size)}` : ''}.`; break; }
      }
      await p.resize(...SIZES[0]); first = false;
    } else {
      if (!first) await p.run(files, entry); first = false;
      for (const s of S) { why = await step(p, s, x); if (p.state.error) { const e = p.state.error; why = `${french(e)}`; const m = String(e.stack || '').match(/(\w+\.jsx?):(\d+)/); if (m) marques.push({ file: m[1], line: +m[2] - 2, text: french(e) }); } if (why) break; }
    }
    tests.push({ n: esc(name), ok: !why, d: why });
  }
  for (const [re, msg, neg] of x.exige || []) { const t = x.fichiers.filter((f) => !f.donne).map((f) => files[f.nom]).join('\n').replace(/\/\/.*$/gm, ''); if (new RegExp(re).test(t) === Boolean(neg)) tests.push({ n: esc(msg), ok: false, d: '' }); }
  return { ok: tests.every((t) => t.ok), tests, marques, warn: r0.warn };
}

let mine = null; let model = null; let box = null; let turn = 0;
export default {
  note: 'Le téléphone à côté est vivant : appuie, écris, navigue',
  async apercu(x, files, zone) {
    const scale = x.cible ? 0.56 : 0.72;
    if (!box || !zone.contains(box) || box.dataset.x !== x.id) {
      mine?.destroy(); model?.destroy(); model = null;
      mine = phone({ api: x.api || {}, scale, title: 'Ton application' }); const say = h('div.rn-dit', { 'aria-live': 'polite' });
      box = h('div.rn-vues', { data: { x: x.id } }, h('figure', mine.el, h('figcaption', 'Ton écran')), x.cible ? (model = phone({ api: x.api || {}, scale, title: 'L’écran à obtenir' }), h('figure', model.el, h('figcaption', 'L’écran à obtenir'))) : null, say);
      box.say = say; fill(zone, box);
      if (model) model.run(Object.fromEntries(x.fichiers.map((f) => [f.nom, f.sol])), entryOf(x)).catch(() => {});
    }
    turn += 1; const t = turn; const say = box.say;
    const empty = x.fichiers.some((f) => !f.donne && !String(files[f.nom]).trim());
    if (empty) { fill(say, h('p.at-soft', 'Écris le programme : l’écran s’affiche ici au fur et à mesure.')); return; }
    const r = await mine.run(files, entryOf(x)).catch((e) => ({ error: e, warn: [], logs: [] }));
    if (t !== turn) return;
    say.innerHTML = r.error ? `<div class="at-note">${errorText(r.error)}</div>` : r.warn.map((w) => `<p class="at-soft">${esc(w)}</p>`).join('') + (r.logs.length ? `<div class="at-console" tabindex="0">${r.logs.map(esc).join('\n')}</div>` : '');
  },
  async verifier(x, files, { zone } = {}) {
    if (zone?.isConnected) this.apercu(x, files, zone);
    const r = await verifierRn(x, files);
    if (r.warn?.length && r.ok) r.message = `<p>${r.warn.map(esc).join('<br>')}</p>`;
    return r;
  },
  fermer() { turn += 1; mine?.destroy(); model?.destroy(); hid?.destroy(); mine = null; model = null; hid = null; hidFor = null; box = null; },
};
