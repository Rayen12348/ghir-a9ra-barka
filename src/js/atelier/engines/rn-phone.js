// A telephone in an iframe: the student's React Native files are compiled and rendered there with the real React,
// React Navigation and Redux (react-native-web draws the views). Shared by the code exercises and the laboratories.
import { h } from '../core.js';

export const norm = (t) => String(t).replace(/[\u00a0\u202f\s]+/g, ' ').trim();
const sleep = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
const REACT = {
  31: 'On n’affiche pas un objet directement : choisis un champ, comme {user.name}.',
  130: 'Un élément n’existe pas : vérifie son import, son export et la majuscule de son nom.',
  185: 'Une mise à jour en déclenche une autre, sans fin. Regarde les setters appelés à chaque rendu.',
  301: 'Trop de rendus. Un setter est appelé pendant l’affichage : écris onPress={() => …}, et non onPress={…()}.',
  321: 'Un hook s’appelle tout en haut d’un composant, jamais dans une condition, une boucle ou une autre fonction.',
};
export class RnErreur extends Error { constructor(t, file, line) { super(t); this.file = file; this.line = line; } }
export function french(e) {
  const m = String(e?.message || e);
  const n = m.match(/Minified React error #(\d+)/);
  if (n) return REACT[n[1]] || `React s’arrête (erreur ${n[1]}).`;
  let k;
  if ((k = m.match(/^(\w+) is not defined/))) return `« ${k[1]} » n’existe pas ici : import oublié, ou faute de frappe ?`;
  if ((k = m.match(/Cannot read properties of (undefined|null) \(reading '(.+?)'\)/))) return `On lit « .${k[2]} » sur une valeur qui vaut ${k[1]}.`;
  if ((k = m.match(/^(.+?) is not a function/))) return `« ${k[1].replace(/\(0 , _\w+\.(\w+)\)/, '$1')} » n’est pas une fonction.`;
  if ((k = m.match(/^(.+?) is not iterable/))) return `« ${k[1]} » n’est pas une liste : les … et les crochets demandent un tableau.`;
  if (/Assignment to constant/.test(m)) return 'Une constante ne se change pas : passe par le setter, comme setCompteur(…).';
  if (/could not find react-redux context/.test(m)) return 'useSelector et useDispatch ne marchent qu’à l’intérieur de <Provider store={store}>.';
  if (/Couldn't find a navigation object|must be wrapped|Couldn't register the navigator|NavigationContainer/.test(m)) return 'La navigation doit être enveloppée par <NavigationContainer>.';
  if (/was not handled by any navigator/.test(m)) return 'navigate(…) demande un écran qui n’est pas déclaré : son nom doit être celui de Stack.Screen.';
  return m;
}

export function phone({ w = 360, ht = 640, api = {}, scale = 1, hidden = false, delay = 40, title = 'Téléphone' } = {}) {
  const base = document.baseURI.split('#')[0];
  const el = h('iframe.rn-ecran', { title, tabindex: hidden ? -1 : 0, width: w, height: ht, srcdoc: `<!doctype html><html lang="fr"><head><base href="${base}"><style>html,body{height:100%;margin:0;background:#fff;color:#111;font:14px system-ui,sans-serif}body{overflow:hidden}#r{height:100%;display:flex;flex-direction:column}</style><script src="vendor/atelier/rn.js"></script></head><body><div id="r"></div></body></html>` });
  Object.assign(el.style, { border: 0, display: 'block' });
  if (hidden) Object.assign(el.style, { position: 'fixed', left: '-3000px', top: '0', opacity: '0', pointerEvents: 'none' });
  const box = h('div.rn-tel', el);
  if (scale !== 1) { Object.assign(el.style, { transform: `scale(${scale})`, transformOrigin: '0 0' }); Object.assign(box.style, { width: `${w * scale}px`, height: `${ht * scale}px` }); }
  if (hidden) document.body.append(box);
  const ready = new Promise((ok, ko) => { el.addEventListener('load', () => (el.contentWindow?.RNKit ? ok(el.contentWindow) : ko(new Error('React Native n’a pas pu se charger.')))); });
  ready.catch(() => {});
  let root = null; let S = null; let lots = 0;
  const seen = (e) => { if (S && !S.error) S.error = e; };
  // Where in the student's file an error comes from
  const place = (e, files) => { if (e.file) return e; const m = String(e?.stack || '').match(new RegExp(`(${Object.keys(files).map((f) => f.replace(/\W/g, '\\$&')).join('|')}):(\\d+)(?::\\d+)?`)); return Object.assign(e, m ? { file: m[1], line: +m[2] - 2 } : {}); };
  async function run(files, entry) {
    const win = await ready; const K = win.RNKit; const RN = K.modules['react-native'];
    lots += 1; const me = lots;
    try { root?.unmount(); } catch { /* the last program was broken */ }
    win.document.querySelector('#r').replaceWith(Object.assign(win.document.createElement('div'), { id: 'r' }));
    S = { error: null, warn: new Set(), logs: [], calls: [], wait: 0, files };
    const mine = S;
    const hosts = new Set([RN.View, RN.ScrollView, RN.TouchableOpacity, RN.TouchableHighlight, RN.Pressable, RN.SafeAreaView, RN.ImageBackground].filter(Boolean));
    const each = (c, f) => { for (const x of c) { if (Array.isArray(x)) { if (x.some((y) => y && typeof y === 'object' && y.key == null)) mine.warn.add('Dans une liste, chaque élément a besoin d’une « key » unique.'); each(x, f); } else f(x); } };
    const make = (type, props, ...kids) => {
      if (hosts.has(type)) each(kids.length ? kids : [props?.children], (k) => { if ((typeof k === 'string' && k.trim()) || typeof k === 'number') throw new Error(`Le texte « ${norm(k).slice(0, 40)} » doit être dans un <Text>.`); });
      if (type === RN.Button && typeof props?.title !== 'string') throw new Error('<Button> a besoin d’un title : c’est son texte.');
      if (type === undefined) throw new Error('Un élément n’existe pas : vérifie son import et la majuscule de son nom.');
      for (const s of [props?.style].flat(4)) if (s && typeof s === 'object') for (const [a, v] of Object.entries(s)) if (typeof v === 'string' && /^\d+(\.\d+)?px$/.test(v)) throw new Error(`${a} : une taille s’écrit sans unité, ${parseFloat(v)} et non '${v}'.`);
      return K.React.createElement(type, props, ...kids);
    };
    Object.assign(win, {
      fetch: (url) => { mine.calls.push(String(url)); if (mine.calls.length > 20) { seen(new Error('Le serveur est appelé sans fin : le tableau [] manque dans useEffect.')); return new Promise(() => {}); } mine.wait += 1; return new Promise((ok, ko) => { setTimeout(() => { mine.wait -= 1; const d = api[url]; if (d === undefined) ko(new Error(`Aucune réponse à l’adresse ${url}.`)); else ok({ ok: true, status: 200, json: async () => JSON.parse(JSON.stringify(d)), text: async () => JSON.stringify(d) }); }, delay); }); },
    });
    if (!win.rnReady) { win.rnReady = true; win.addEventListener('error', (e) => { seen(e.error || new Error(e.message)); e.preventDefault(); }); win.addEventListener('unhandledrejection', (e) => { seen(e.reason); e.preventDefault(); }); win.console.error = () => {}; win.console.warn = (m) => { if (/Non-serializable/.test(m)) S.warn.add('Une fonction dans les paramètres : React Navigation affiche un avertissement (Non-serializable values).'); }; RN.Alert.alert = (a, b) => S.logs.push(`Alerte : ${[a, b].filter(Boolean).join(' · ')}`); }
    const log = (...a) => mine.logs.push(a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '));
    const cache = {};
    const names = (src) => [...src.matchAll(/^\s*import\s+([^'"]*?)\s+from\s+['"]([^'"]+)['"]/gm)].map((m) => ({ from: m[2], line: src.slice(0, m.index).split('\n').length + (m[0].match(/^\s*\n/) ? 1 : 0), all: (m[1].match(/\{([\s\S]*)\}/)?.[1] || '').split(',').map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean), def: /^\w+/.test(m[1].trim()) }));
    function load(name) {
      if (cache[name]) return cache[name].exports;
      const src = files[name]; const mod = { exports: {} }; cache[name] = mod;
      let js;
      try { js = K.transform(src, { transforms: ['jsx', 'imports'], production: true, jsxRuntime: 'classic', jsxPragma: '__h', jsxFragmentPragma: '__F' }).code; } catch (e) { const m = e.message.match(/\((\d+):(\d+)\)/); const l = +(m?.[1] || 1); throw new RnErreur(`${name}, ligne ${l} : la syntaxe est cassée${/Unexpected token/.test(e.message) ? ' autour de ce mot. Compte les accolades, les parenthèses et les balises fermées.' : `. ${e.message.replace(/^Error transforming.*?: /, '').replace(/\(\d+:\d+\)/, '')}`}`, name, l); }
      const need = (from) => {
        if (K.modules[from]) return K.modules[from];
        const f = Object.keys(files).find((x) => `./${x}`.replace(/\.\w+$/, '') === from.replace(/\.\w+$/, ''));
        if (!f) throw new RnErreur(from[0] === '.' ? `Le fichier « ${from} » n’existe pas. Fichiers : ${Object.keys(files).join(', ')}.` : `La bibliothèque « ${from} » n’existe pas ici.`, name, names(src).find((y) => y.from === from)?.line);
        return load(f);
      };
      for (const i of names(src)) { const m = need(i.from); const bad = i.all.find((x) => !(x in m)); if (bad) { const home = Object.keys(K.modules).find((q) => bad in K.modules[q]); throw new RnErreur(`« ${bad} » n’est pas dans '${i.from}'.${home ? ` Il vient de '${home}'.` : ' Est-il exporté ?'}`, name, i.line); } if (i.def && i.from[0] === '.' && !('default' in m)) throw new RnErreur(`${i.from} n’a pas d’export default : importe avec des accolades.`, name, i.line); }
      let fn;
      try { fn = new win.Function('require', 'exports', 'module', '__h', '__F', 'console', `${js}\n//# sourceURL=${name}`); } catch (e) { throw new RnErreur(`${name} : ${e.message}`, name); }
      fn(need, mod.exports, mod, make, K.React.Fragment, { log, warn: log, error: log, info: log });
      return mod.exports;
    }
    try {
      const m = load(entry); const App = m.default;
      if (typeof App !== 'function' && typeof App !== 'object') throw new RnErreur(`${entry} doit exporter le composant à afficher : export default function App() { … }`, entry);
      root = K.ReactDOMClient.createRoot(win.document.querySelector('#r'), { onUncaughtError: seen, onCaughtError: seen, onRecoverableError: () => {} });
      const Up = () => { K.React.useEffect(() => { mine.up = true; }, []); return K.React.createElement(App); };
      root.render(K.React.createElement(Up));
    } catch (e) { seen(e); }
    await until(() => mine.up || mine.error || me !== lots);
    await settle();
    if (me === lots && S.error) place(S.error, files);
    return { error: S.error, warn: [...S.warn], logs: S.logs, calls: S.calls };
  }
  // Waits for facts, not for a fixed time: on a busy computer the screen can take much longer to follow.
  async function until(f, max = 4000) { const t = Date.now(); while (!f() && Date.now() - t < max) await sleep(8); }
  async function settle(ms = 45) {
    let last = Date.now();
    const eye = new MutationObserver(() => { last = Date.now(); });
    eye.observe(el.contentDocument.documentElement, { subtree: true, childList: true, characterData: true, attributes: true });
    const from = last;
    await sleep(ms);
    await until(() => S.wait === 0);
    // One message and one timer through the frame: React's own queue has been emptied before ours.
    await new Promise((ok) => { const c = new MessageChannel(); c.port1.onmessage = () => setTimeout(ok, 0); c.port2.postMessage(0); });
    await until(() => Date.now() - last > 24, Math.max(400, ms) + Date.now() - from);
    eye.disconnect();
  }
  const doc = () => el.contentDocument;
  const visible = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !e.closest('[aria-hidden="true"], [inert]') && e.getBoundingClientRect().height > 0;
  const texts = () => [...doc().querySelectorAll('#r *')].filter((e) => [...e.childNodes].some((c) => c.nodeType === 3) && visible(e));
  const words = () => [...texts().map((e) => norm(e.textContent)), ...[...doc().querySelectorAll('#r input, #r textarea')].filter(visible).map((e) => norm(e.value))];
  async function tap(t) {
    const L = texts().filter((e) => norm(e.textContent).toLowerCase() === norm(t).toLowerCase()); const e = L.at(-1);
    if (!e) return `Je ne trouve pas « ${t} » à l’écran.`;
    if (e.closest('[aria-disabled="true"], [disabled]')) return `« ${t} » est désactivé.`;
    e.click(); await settle(); return '';
  }
  async function type(ph, v) {
    const L = [...doc().querySelectorAll('#r input, #r textarea')].filter(visible); const e = L.find((x) => norm(x.placeholder) === norm(ph)) || (L.length === 1 && !L[0].placeholder ? L[0] : null);
    if (!e) return `Je ne trouve pas de champ avec le placeholder « ${ph} ».`;
    const W = el.contentWindow; Object.getOwnPropertyDescriptor(e.tagName === 'INPUT' ? W.HTMLInputElement.prototype : W.HTMLTextAreaElement.prototype, 'value').set.call(e, v);
    e.dispatchEvent(new W.Event('input', { bubbles: true })); await settle(); return '';
  }
  const layout = () => Object.fromEntries([...doc().querySelectorAll('#r [data-testid]')].map((e) => { const r = e.getBoundingClientRect(); const c = el.contentWindow.getComputedStyle(e); return [e.dataset.testid, { x: r.x, y: r.y, w: r.width, h: r.height, color: c.color, size: c.fontSize, weight: c.fontWeight, bg: c.backgroundColor, radius: c.borderTopLeftRadius }]; }));
  return { el: box, frame: el, ready, run, settle, tap, type, words, layout, async resize(a, b) { el.width = a; el.height = b; await until(() => el.contentWindow?.innerWidth === a && el.contentWindow.innerHeight === b); await sleep(0); }, get state() { return S; }, destroy() { try { root?.unmount(); } catch { /* broken program */ } box.remove(); } };
}
