// A Spring application that starts: write the controller, send it requests, read what comes back.
import { page, panel, two, button, choice, challenges, table, h, fill, inline } from './kit.js';
import { editor } from '../editor.js';
import { app, showBody } from '../engines/spring-core.js';
import { answer } from '../engines/spring.js';
import { ENTITIES, javaClass } from './soa-data.js';
import { escape, num, record, save } from '../core.js';

const START = `@RestController
@RequestMapping("/comptes")
public class CompteController {

    @Autowired
    private CompteRepository compteRepository;

    @GetMapping
    public List<Compte> tous() {
        return compteRepository.findAll();
    }

    @GetMapping("/{num}")
    public Compte un(@PathVariable String num) {
        return compteRepository.findById(num).get();
    }

    @GetMapping("/riches/{min}")
    public List<Compte> riches(@PathVariable double min) {
        return compteRepository.findBySoldeGreaterThan(min);
    }

    // À toi : ajouter, modifier, supprimer, chercher…

}`;
const REPO = `public interface CompteRepository extends JpaRepository<Compte, String> {

    List<Compte> findBySoldeGreaterThan(double min);

}`;
const FULL = START.replace('    // À toi : ajouter, modifier, supprimer, chercher…\n', `    @PostMapping
    public Compte ajouter(@RequestBody Compte c) {
        return compteRepository.save(c);
    }

    @PutMapping("/{num}/solde/{solde}")
    public Compte changer(@PathVariable String num, @PathVariable double solde) {
        Compte c = compteRepository.findById(num).orElse(null);
        c.setSolde(solde);
        return compteRepository.save(c);
    }

    @DeleteMapping("/{num}")
    public void supprimer(@PathVariable String num) {
        compteRepository.deleteById(num);
    }
`).replace('.get()', '.orElse(null)');
const JSON1 = '{"numCompte":"C9","titulaire":"Ines","solde":10}';

export default async ({ m, lab, tabs }) => {
  const L = (record(m.id).labos[lab.id] ??= {}); const E = ENTITIES.Compte;
  const files = { 'CompteController.java': L.code?.c || START, 'CompteRepository.java': L.code?.r || REPO, 'Compte.java': javaClass(E) };
  let A = null; let file = 'CompteController.java'; let ed; let hist = []; let wait; let dirty = false; const seen = { codes: {}, wrote: {} };
  const defis = challenges(m, lab, [
    { id: '404', t: 'Obtiens un **404** : aucune méthode ne répond.', ok: () => seen.codes[404] },
    { id: '405', t: 'Obtiens un **405** : la bonne adresse, avec la mauvaise méthode HTTP.', ok: () => seen.codes[405] },
    { id: '400', t: 'Obtiens un **400** : un texte là où il faut un nombre.', ok: () => seen.codes[400] },
    { id: '500', t: 'Obtiens un **500** en demandant un compte qui n’existe pas, puis répare la méthode.', ok: () => seen.codes[500] && seen.fixed },
    { id: 'post', t: 'Écris la méthode qui **ajoute** un compte, puis ajoute-le.', ok: () => seen.wrote.POST },
    { id: 'delete', t: 'Écris celle qui **supprime** un compte par son numéro.', ok: () => seen.wrote.DELETE },
    { id: 'jpa', t: 'Déclare une **nouvelle** méthode dans le repository et réponds avec elle à une URL à toi.', ok: () => seen.jpa },
  ]);
  const state = h('p', { role: 'status' }); const routes = h('div'); const out = h('div.at-console', { tabindex: 0, style: { minHeight: '120px', maxHeight: '360px' } }); const base = h('div'); const bar = h('div');
  const method = () => { body.hidden = !/POST|PUT|PATCH/.test(how.value); }; // only these send a body
  const how = h('select', { 'aria-label': 'Méthode HTTP', onchange: () => method() }, ['GET', 'POST', 'PUT', 'DELETE'].map((x) => h('option', { value: x }, x)));
  const url = h('input', { type: 'text', value: '/comptes', spellcheck: 'false', autocapitalize: 'off', 'aria-label': 'URL', style: { flex: 1, minWidth: '160px', fontFamily: 'var(--font-mono)' }, onkeydown: (e) => { if (e.key === 'Enter') send(); } });
  const body = h('textarea', { rows: 3, spellcheck: 'false', 'aria-label': 'Corps JSON', hidden: true, style: { width: '100%', fontFamily: 'var(--font-mono)', fontSize: '13px' } }); body.value = JSON1;
  function boot(quiet) {
    clearTimeout(wait); dirty = false; const keep = A && !A.errors.length ? A.tables().Compte : E.data;
    try { A = app({ files, data: { Compte: keep }, auto: false }); } catch (e) { A = { errors: [{ file, line: 1, text: e.message }], routes: [] }; }
    const bad = A.errors; ed?.mark(bad.filter((e) => e.file === file).map((e) => ({ line: e.line, text: e.text.replace(/\*\*/g, '') })));
    state.innerHTML = bad.length ? `<b style="color:var(--ko)">L’application ne démarre pas.</b>` : `<b style="color:var(--ok)">Démarrée</b> sur http://localhost:8080, ${A.routes.length} route(s).`;
    fill(routes, bad.length ? h('ul', bad.slice(0, 5).map((e) => h('li', { html: `${escape(e.file)}, ligne ${e.line} : ${inline(e.text)}` }))) : h('div.at-row', { style: { flexWrap: 'wrap', gap: '7px' } }, A.routes.map((r) => h('button.at-chip', { type: 'button', style: { fontFamily: 'var(--font-mono)', fontSize: '12.5px' }, title: `${r.f.name}()`, onclick: () => { how.value = r.how; method(); url.value = r.path.replace(/\{(\w+)\}/g, (x, k) => (/min|solde|montant/i.test(k) ? '1000' : /num|id/i.test(k) ? 'C1' : /date|start/i.test(k) ? '2025-01-01' : 'Salah')); send(); } }, `${r.how} ${r.path}`))));
    if (!quiet) tables();
  }
  function tables() { if (!A.errors.length) { const T = A.tables().Compte; fill(base, table(Object.keys(E.fields), T.map((r) => Object.keys(E.fields).map((k) => (r[k] == null ? 'null' : typeof r[k] === 'number' ? num(r[k]) : r[k]))))); } }
  function send() {
    if (dirty) boot(true); if (A.errors.length) { out.innerHTML = '<span class="er">L’application ne démarre pas : corrige d’abord les erreurs.</span>'; return; }
    const before = A.tables().Compte.length; const b = body.hidden ? undefined : body.value; const u = url.value.trim().startsWith('/') || /^http/.test(url.value) ? url.value.trim() : `/${url.value.trim()}`; const r = A.request(how.value, u, b); const n = A.tables().Compte.length;
    if (r.type !== 'Compilation') seen.codes[r.status] = 1;
    const one = u.match(/^\/comptes\/(\w+)$/); if (seen.codes[500] && how.value === 'GET' && r.status < 500 && one && !E.data.some((x) => x.numCompte === one[1]) && r.r?.f.name && /\/\{\w+\}$/.test(r.r.path)) seen.fixed = 1;
    if (how.value === 'POST' && n > before && r.status < 400) seen.wrote.POST = 1; if (how.value === 'DELETE' && n < before && r.status < 400) seen.wrote.DELETE = 1;
    const mine = [...files['CompteRepository.java'].matchAll(/\b((?:find|count|delete)\w*By\w+)\s*\(/g)].map((x) => x[1]).filter((x) => x !== 'findBySoldeGreaterThan'); if (r.status < 400 && r.r && mine.some((x) => new RegExp(`\\b${x}\\b`).test(files['CompteController.java'])) && r.calls?.some((c) => c && !/^select \* from compte$/.test(c))) seen.jpa = 1;
    hist.unshift(`<b>${how.value} ${escape(u)}</b>${b ? `\n<span class="no">${escape(b)}</span>` : ''}\n${answer(r)}${r.line && !r.compile ? `\n<span class="no">${escape(r.file)}, ligne ${r.line}</span>` : ''}`); hist = hist.slice(0, 12); out.innerHTML = hist.join('\n\n'); out.scrollTop = 0;
    if (r.compile && r.file === file) ed.mark([{ line: r.line, text: r.message.replace(/\*\*/g, '') }]); tables(); defis.check();
  }
  const store = () => { L.code = { c: files['CompteController.java'], r: files['CompteRepository.java'] }; save(m.id); };
  async function open(f) { file = f; const next = await editor({ text: files[f], lang: 'java', readOnly: f === 'Compte.java', label: f, run: () => { boot(); send(); }, change: (t) => { files[f] = t; dirty = true; store(); clearTimeout(wait); wait = setTimeout(() => boot(true), 500); } }); ed?.destroy(); ed = next; next.el.style.height = '440px'; fill(zone, next.el); boot(true); }
  const zone = h('div', { style: { borderRadius: '12px', border: '1px solid var(--line)', overflow: 'hidden' } }); const pick = choice(Object.keys(files).map((k) => [k, k.replace('.java', '')]), file, (k) => open(k));
  const set = (c) => { files['CompteController.java'] = c; files['CompteRepository.java'] = REPO; A = null; hist = []; out.innerHTML = '<span class="no">Clique sur une route, ou écris une adresse.</span>'; store(); pick.set('CompteController.java'); open('CompteController.java').then(tables); };
  await open(file); tables(); out.innerHTML = '<span class="no">Clique sur une route, ou écris une adresse.</span>';
  fill(bar, h('div.at-row', how, url, button('Envoyer', send, true)), body);
  return { el: page({ lab, tabs }, two([panel('', h('div.at-row', { style: { justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: '12px' } }, pick.el, h('div.at-row', button('Le point de départ', () => set(START)), button('Un exemple complet', () => set(FULL)))), zone, state, routes), panel('La table compte', base, h('div.at-row', button('Remettre les six comptes', () => { A = null; boot(); })))], [panel('Envoyer une requête', bar, h('h3', 'Les réponses'), out), defis.el, h('p.at-soft', 'Spring est simulé dans la page : routes, conversions, JSON, requêtes JPA et codes de réponse sont ceux de Spring Boot. Ctrl + Entrée redémarre et envoie.')])), destroy: () => { clearTimeout(wait); ed?.destroy(); } };
};
