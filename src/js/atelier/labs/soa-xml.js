// A document and its schema, checked while you type, with the tree next to them. And surprise faults to find.
import { page, panel, two, button, choice, challenges, h, s, fill } from './kit.js';
import { editor } from '../editor.js';
import { wellFormed, validate, tree } from '../engines/xml.js';
import { rng } from '../core.js';

const XML = `<?xml version="1.0" encoding="UTF-8"?>
<bibliotheque ville="Tunis">
  <livre isbn="978-1">
    <titre>XML par la pratique</titre>
    <auteur>Leila</auteur>
    <prix>45.90</prix>
    <parution>2021-03-15</parution>
  </livre>
  <livre isbn="978-2">
    <titre>Spring en action</titre>
    <auteur>Walls</auteur>
    <prix>62.00</prix>
    <parution>2023-09-01</parution>
  </livre>
</bibliotheque>`;
const XSD = `<?xml version="1.0" encoding="UTF-8"?>
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">

  <xs:element name="bibliotheque">
    <xs:complexType>
      <xs:sequence>
        <xs:element name="livre" type="LivreType" maxOccurs="unbounded"/>
      </xs:sequence>
      <xs:attribute name="ville" type="xs:string"/>
    </xs:complexType>
  </xs:element>

  <xs:complexType name="LivreType">
    <xs:sequence>
      <xs:element name="titre" type="xs:string"/>
      <xs:element name="auteur" type="xs:string"/>
      <xs:element name="prix" type="xs:decimal"/>
      <xs:element name="parution" type="xs:date"/>
    </xs:sequence>
    <xs:attribute name="isbn" type="xs:string" use="required"/>
  </xs:complexType>

</xs:schema>`;
const FAULTS = [
  ['une balise mal fermée', (t) => t.replace('</auteur>', '</Auteur>')], ['une balise jamais fermée', (t) => t.replace('Walls</auteur>', 'Walls')], ['un guillemet oublié', (t) => t.replace('isbn="978-2"', 'isbn="978-2')], ['une date mal écrite', (t) => t.replace('2023-09-01', '01/09/2023')], ['une virgule dans un nombre', (t) => t.replace('45.90', '45,90')], ['un attribut obligatoire absent', (t) => t.replace(' isbn="978-1"', '')],
  ['deux éléments inversés', (t) => t.replace(/(<titre>XML[^\n]*)\n(\s*)(<auteur>[^\n]*)/, '$3\n$2$1')], ['un caractère réservé', (t) => t.replace('XML par la pratique', 'XML & compagnie')], ['un élément inconnu', (t) => t.replace('<prix>62.00</prix>', '<cout>62.00</cout>')], ['un élément absent', (t) => t.replace(/\n\s*<parution>2021-03-15<\/parution>/, '')], ['une seconde racine', (t) => `${t}\n<bibliotheque ville="Sfax"/>`], ['un attribut sans guillemets', (t) => t.replace('ville="Tunis"', 'ville=Tunis')],
];
const cut = (t, n) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
// The tree, from left to right: one row per leaf
function draw(root) {
  const nodes = []; let row = 0;
  const place = (n, d) => { const me = { n, d }; me.kids = n.kids.map((k) => place(k, d + 1)); me.y = me.kids.length ? (me.kids[0].y + me.kids.at(-1).y) / 2 : row++; nodes.push(me); return me; }; place(root, 0);
  const deep = Math.max(...nodes.map((x) => x.d)); const cw = 206; const rh = 46; const W = Math.max(560, (deep + 1) * cw + 20); const H = row * rh + 14; const X = (d) => 10 + d * cw; const Y = (y) => 26 + y * rh;
  const svg = s('svg', { class: 'at-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'L’arbre du document', style: `min-width:${Math.round(W * .82)}px` });
  for (const x of nodes) for (const k of x.kids) svg.append(s('path', { d: `M${X(x.d) + 168} ${Y(x.y)}C${X(x.d) + 190} ${Y(x.y)} ${X(k.d) - 24} ${Y(k.y)} ${X(k.d)} ${Y(k.y)}`, fill: 'none', stroke: 'var(--overlay0)', 'stroke-width': 1.5 }));
  for (const x of nodes) { const t = x.n.text?.trim(); const a = x.n.attrs.map(([k, v]) => `${k}="${v}"`).join(' '); const low = t || a; svg.append(s('g', s('rect', { x: X(x.d), y: Y(x.y) - 19, width: 168, height: 38, rx: 9, fill: x.d ? 'var(--surface0)' : 'color-mix(in srgb, var(--c) 26%, var(--mantle))', stroke: 'var(--c)', 'stroke-width': x.n.kids.length ? 1.6 : .8 }), s('text', { x: X(x.d) + 11, y: Y(x.y) + (low ? -3 : 5), style: 'font-weight:650;font-size:13.5px;fill:var(--text)' }, cut(x.n.name, 20)), low ? s('text', { x: X(x.d) + 11, y: Y(x.y) + 13, style: `font-size:12px;fill:${t ? 'var(--green)' : 'var(--peach)'}` }, cut(low, 26)) : null, s('title', `${x.n.name} ${a} ${t || ''}`))); }
  return svg;
}
export default async ({ m, lab, tabs }) => {
  const text = { xml: XML, xsd: XSD }; let kind = 'xml'; let ed; let wait; let hunt = null; let found = 0; const r = rng(Date.now() % 1e6);
  const defis = challenges(m, lab, [
    { id: 'trois', t: 'Ajoute un **troisième livre** : le document reste valide.', ok: (z) => z.ok && z.tree?.kids.length >= 3 },
    { id: 'forme', t: 'Écris un document **bien formé mais pas valide**.', ok: (z) => z.formed && !z.schema && z.errors.length },
    { id: 'racine', t: 'Casse la règle de la **racine unique**.', ok: (z) => !z.formed && z.errors.some((e) => /Extra content/.test(e.raw)) },
    { id: 'option', t: 'Dans le schéma, rends la **parution** facultative, puis enlève-la d’un livre.', ok: (z) => z.ok && /name="parution"[^>]*minOccurs="0"|minOccurs="0"[^>]*name="parution"/.test(text.xsd) && z.tree.kids.some((l) => !l.kids.some((k) => k.name === 'parution')) },
    { id: 'liste', t: 'Ajoute au schéma une valeur prise dans une **liste** (`enumeration`), et fais refuser une valeur hors liste.', ok: (z) => z.errors.some((e) => /enumeration/.test(e.raw)) },
    { id: 'pannes', t: 'Répare **quatre** pannes surprises.', ok: () => found >= 4 },
  ]);
  const zone = h('div', { style: { borderRadius: '12px', border: '1px solid var(--line)', overflow: 'hidden' } }); const word = h('div', { role: 'status' }); const pic = h('div', { style: { overflowX: 'auto' } }); const game = h('p.at-soft');
  function check() {
    let z; try { z = validate(text.xml, text.xsd); } catch (e) { z = { formed: false, errors: [{ line: 0, html: String(e.message), raw: '' }] }; }
    z.ok = z.formed && !z.schema && !z.errors.length; const bad = z.schema || []; z.tree = z.formed ? tree(text.xml) : null;
    const L = z.formed ? (bad.length ? bad : z.errors) : z.errors; const list = (E) => h('ul', E.slice(0, 6).map((e) => h('li', { html: `${e.line ? `Ligne ${e.line} : ` : ''}${e.html}` })));
    const step = (ok, t) => h('div', { style: { color: ok ? 'var(--ok)' : ok === null ? 'var(--overlay2)' : 'var(--ko)', fontWeight: 620 } }, `${ok ? 'Oui' : ok === null ? 'On ne sait pas encore' : 'Non'} : ${t}`);
    fill(word, step(z.formed, 'le document est bien formé'), step(bad.length ? false : wellFormed(text.xsd).length ? false : true, 'le schéma est correct'), step(!z.formed || bad.length ? null : z.ok, 'le document est valide pour ce schéma'), L.length ? list(L) : null);
    ed?.mark((kind === 'xml' ? (z.formed && bad.length ? [] : z.errors) : bad).filter((e) => e.line).map((e) => ({ line: e.line, text: e.html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') })));
    if (z.tree) { fill(pic, draw(z.tree)); pic.style.opacity = 1; } else pic.style.opacity = .35;
    if (hunt && z.ok) { found += 1; game.textContent = `Réparé : c’était ${hunt[0]}. ${found} panne(s) réparée(s).`; hunt = null; }
    defis.check(z);
  }
  async function open(k) { kind = k; const e = await editor({ text: text[k], lang: k, label: k === 'xml' ? 'Le document' : 'Le schéma', run: check, change: (t) => { text[k] = t; clearTimeout(wait); wait = setTimeout(check, 250); } }); ed?.destroy(); ed = e; e.el.style.height = '470px'; fill(zone, e.el); check(); }
  const pick = choice([['xml', 'Le document'], ['xsd', 'Le schéma']], 'xml', open);
  const back = () => { text.xml = XML; text.xsd = XSD; hunt = null; game.textContent = ''; pick.set('xml'); open('xml'); };
  const surprise = () => { text.xsd = XSD; const f = r.pick(FAULTS.filter((x) => x !== hunt)); text.xml = f[1](XML); hunt = f; game.textContent = 'Une panne est cachée dans le document. Trouve-la, puis répare-la sans tout recopier.'; pick.set('xml'); open('xml'); };
  await open('xml');
  return { el: page({ lab, tabs }, two([panel('', h('div.at-row', { style: { justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: '12px' } }, pick.el, h('div.at-row', button('Panne surprise', surprise, true), button('Recommencer', back))), game, zone)], [panel('Le contrôle', word), defis.el]), panel('L’arbre', pic, h('p.at-soft', 'En vert le texte, en orange les attributs. L’arbre pâlit quand le document n’est plus bien formé.'))), destroy: () => { clearTimeout(wait); ed?.destroy(); } };
};
