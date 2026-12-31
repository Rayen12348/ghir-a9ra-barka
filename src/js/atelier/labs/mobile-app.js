// The React Native sandbox: several files, a telephone that follows the typing.
import { page, panel, button, challenges, h, fill } from './kit.js';
import { editor, langOf } from '../editor.js';
import { phone, french } from '../engines/rn-phone.js';
import { MODELS, API } from './mobile-models.js';
import { record, save, escape } from '../core.js';

export default async ({ m, lab, tabs }) => {
  const L = (record(m.id).labos[lab.id] ??= {}); let files = L.code || { ...MODELS[0].files }; let file = Object.keys(files)[0]; let ed; let wait; let turn = 0; let before = ''; let broken = false; const seen = {};
  const tel = phone({ api: API, scale: .92, title: 'Ton application' });
  const all = () => Object.values(files).join('\n');
  const defis = challenges(m, lab, [
    { id: 'appui', t: 'Fais **changer l’écran** en appuyant sur un bouton à toi.', ok: () => seen.tap },
    { id: 'deux', t: 'Dans le compteur, ajoute un bouton **Retirer** qui ne descend jamais sous 0.', ok: () => seen.zero },
    { id: 'param', t: 'Dans « Deux écrans », envoie un **troisième paramètre** et affiche-le.', ok: () => seen.param },
    { id: 'store', t: 'Avec Redux, écris un **nouveau reducer** et déclenche-le depuis un bouton.', ok: () => seen.redux },
    { id: 'effet', t: 'Enlève le **[]** de useEffect : que se passe-t-il ? Puis répare.', ok: () => seen.loop && seen.fixed },
    { id: 'erreur', t: 'Écris un texte **hors** de `<Text>`, lis l’erreur, répare.', ok: () => seen.text && seen.textFixed },
  ]);
  const zone = h('div', { style: { border: '1px solid var(--line)', borderRadius: '12px', overflow: 'hidden' } }); const bar = h('div.at-row', { style: { flexWrap: 'wrap', gap: '6px', marginBottom: '10px' } }); const say = h('div', { role: 'status', style: { marginTop: '14px' } });
  const words = () => { try { return tel.words().join('|'); } catch { return ''; } };
  async function run() {
    turn += 1; const t = turn; const entry = files['App.jsx'] ? 'App.jsx' : Object.keys(files)[0];
    const r = await tel.run(files, entry).catch((e) => ({ error: e, warn: [], logs: [] })); if (t !== turn) return;
    const e = r.error; const text = e ? french(e) : ''; ed?.mark(e?.line > 0 && e.file === file ? [{ line: e.line, text }] : []);
    say.innerHTML = e ? `<div class="at-note">${e.file ? `<b>${escape(e.file)}${e.line > 0 ? `, ligne ${e.line}` : ''}</b> : ` : ''}${escape(text)}</div>` : '<p class="at-soft">Rechargé. Le téléphone répond aux appuis.</p>';
    if (e && /doit être dans un <Text>/.test(text)) seen.text = true; else if (!e && seen.text) seen.textFixed = true;
    if (/sans fin/.test(text)) seen.loop = true; else if (!e && seen.loop && /useEffect/.test(all())) seen.fixed = true;
    broken = !!e; before = words(); defis.check(); logs();
  }
  function logs() { const S = tel.state; if (!S || broken) return; const old = say.querySelector('.at-console'); old?.remove(); const T = [...S.warn, ...S.logs]; if (T.length) say.append(h('div.at-console', { style: { maxHeight: '180px' } }, T.slice(-30).join('\n'))); }
  // After each tap: did the screen change, and thanks to what?
  let lastNum = null; const watch = setInterval(async () => {
    if (!el.isConnected || broken || !tel.state) return; if (tel.state.error) { broken = true; const x = french(tel.state.error); if (/sans fin/.test(x)) seen.loop = true; say.innerHTML = `<div class="at-note">${escape(x)}</div>`; defis.check(); return; } const now = words(); if (!now || now === before) { return; } const src = all(); seen.tap = seen.tap || src !== Object.values(MODELS.find((x) => x.id === L.model)?.files || {}).join('\n');
    const n = now.split('|').map(Number).find((x) => Number.isInteger(x)); if (/Retirer/i.test(src) && n != null) { if (lastNum === 1 && n === 0) seen.low = true; lastNum = n; }
    const sent = src.match(/navigate\(\s*'[^']+'\s*,\s*\{([^}]*)\}/); if (sent && sent[1].split(',').filter((x) => x.trim()).length >= 3 && /route\.params/.test(src)) seen.param = true;
    if (/createSlice/.test(src) && (src.match(/\(state(?:,\s*action)?\)\s*=>/g) || []).length >= 4 && /dispatch\(/.test(src)) seen.redux = true; before = now; logs(); defis.check();
  }, 350);
  // « Retirer » at zero: tap it once more and see that nothing moves
  async function zero() { if (!seen.low || seen.zero || broken) return; const a = words(); if (!a.split('|').includes('0')) return; await tel.tap('Retirer'); if (words() === a) { seen.zero = true; defis.check(); } }
  const guard = setInterval(() => { if (el.isConnected) zero(); }, 900);
  const store = () => { L.code = { ...files }; save(m.id); };
  function names() { fill(bar, Object.keys(files).map((f) => h('button.at-chip', { type: 'button', 'aria-pressed': String(f === file), style: { fontFamily: 'var(--font-mono)' }, onclick: () => open(f) }, f)), button('+ fichier', () => { let n = prompt('Nom du fichier', 'Ecran.jsx'); if (!n) return; n = n.trim().replace(/[^\w.]/g, ''); if (!/\.jsx?$/.test(n)) n += '.jsx'; if (!files[n]) files[n] = `import React from 'react';\nimport { View, Text } from 'react-native';\n\nexport default function ${n.replace(/\.jsx?$/, '')}() {\n  return (\n    <View>\n      <Text>${n.replace(/\.jsx?$/, '')}</Text>\n    </View>\n  );\n}\n`; store(); open(n); }), Object.keys(files).length > 1 && file !== 'App.jsx' ? button('Supprimer ce fichier', () => { if (!confirm(`Supprimer ${file} ?`)) return; delete files[file]; store(); open('App.jsx'); run(); }) : null); }
  async function open(f) { file = f; const e = await editor({ text: files[f], lang: langOf(f, 'jsx'), label: f, run, change: (t) => { files[f] = t; store(); clearTimeout(wait); wait = setTimeout(run, 600); } }); ed?.destroy(); ed = e; e.el.style.height = '590px'; fill(zone, e.el); names(); }
  const models = h('div.at-row', { style: { flexWrap: 'wrap', gap: '7px' } }, MODELS.map((x) => h('button.at-chip', { type: 'button', onclick: async () => { const mine = !MODELS.some((y) => JSON.stringify(y.files) === JSON.stringify(files)); if (mine && !confirm('Remplacer ton programme par ce modèle ?')) return; files = { ...x.files }; L.model = x.id; lastNum = null; seen.low = false; store(); await open('App.jsx'); run(); } }, x.nom))); L.model ??= 'compteur';
  await open(file);
  const el = page({ lab, tabs }, panel('Partir d’un modèle', models), h('div.at-phone-lab', h('div.at-panel', bar, zone), h('div', tel.el, say)), defis.el, h('p.at-soft', 'Le téléphone utilise le vrai React, React Navigation et Redux, dessinés par react-native-web : quelques détails d’apparence changent sur un vrai appareil. Ton programme reste enregistré sur cet ordinateur.'));
  return { el, mounted: run, destroy: () => { clearTimeout(wait); clearInterval(watch); clearInterval(guard); ed?.destroy(); tel.destroy(); } };
};
