// XML and XSD, checked by libxml2 (the library behind xmllint), with its messages in French.
import { XmlDocument, XsdValidator } from '../../../vendor/atelier/xml.js';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const q = (t) => `<code>${esc(t)}</code>`;
// [pattern on the message, explanation]
const FR = [
  [/Opening and ending tag mismatch: (\S+) line (\d+) and (\S+)/, (m) => (m[1].toLowerCase() === m[3].toLowerCase() ? `${q(`<${m[1]}>`)} (ligne ${m[2]}) est fermé par ${q(`</${m[3]}>`)} : les majuscules comptent.` : `${q(`<${m[1]}>`)} (ligne ${m[2]}) est fermé par ${q(`</${m[3]}>`)} : une balise n’est pas fermée, ou deux balises se chevauchent.`)],
  [/Premature end of data in tag (\S+) line (\d+)/, (m) => `${q(`<${m[1]}>`)}, ouvert ligne ${m[2]}, n’est jamais fermé.`],
  [/AttValue: " or ' expected/, () => 'La valeur d’un attribut doit être entre guillemets.'],
  [/error parsing attribute name/, () => 'Le <b>nom</b> d’un attribut ne prend pas de guillemets : <code>nom="valeur"</code>.'],
  [/attributes construct error/, () => 'Un attribut est mal écrit : <code>nom="valeur"</code>, les guillemets entourent la valeur, jamais le nom.'],
  [/Specification mandates? value for attribute (\S+)/, (m) => `L’attribut ${q(m[1])} n’a pas de valeur.`],
  [/Couldn't find end of Start Tag (\S+)/, (m) => `La balise ouvrante ${q(`<${m[1]}`)} est mal terminée : regarde ses attributs et son <code>&gt;</code>.`],
  [/Extra content at the end of the document/, () => 'Il y a quelque chose après la fermeture de la racine : un document n’a qu’<b>une seule racine</b>.'],
  [/Start tag expected, '<' not found/, () => 'Le document doit commencer par une balise.'],
  [/StartTag: invalid element name/, () => 'Un <code>&lt;</code> n’est pas suivi d’un nom : pas d’espace juste après, et un « inférieur à » s’écrit <code>&amp;lt;</code>.'],
  [/xmlParseEntityRef: no name|EntityRef: expecting ';'/, () => 'Un <code>&amp;</code> seul est interdit : écris <code>&amp;amp;</code>.'],
  [/Entity '(\S+)' not defined/, (m) => `L’entité ${q(`&${m[1]};`)} n’existe pas. Les cinq permises : amp, lt, gt, quot, apos.`],
  [/Attribute (\S+) redefined/, (m) => `L’attribut ${q(m[1])} est écrit deux fois.`],
  [/XML declaration allowed only at the start/, () => 'Le prologue doit être au tout début : rien avant, pas même un espace.'],
  [/String not (closed|started)/, () => 'Il manque des guillemets autour d’une valeur.'],
  [/Malformed declaration expecting version|version/i, () => 'Dans le prologue, <code>version="1.0"</code> vient en premier.'],
  [/parsing XML declaration: '\?>' expected/, () => 'Le prologue est mal écrit : <code>&lt;?xml version="1.0" encoding="UTF-8"?&gt;</code>, dans cet ordre.'],
  [/Unsupported encoding|encoding/i, () => 'L’encodage du prologue est mal écrit.'],
  [/Comment not terminated|Double hyphen/, () => 'Un commentaire s’écrit <code>&lt;!-- texte --&gt;</code>.'],
  [/Namespace prefix (\S+)(?: for \S+)? on (\S+) is not defined/, (m) => `Le préfixe ${q(m[1])} de ${q(m[2])} n’est pas déclaré.`],
  // against a schema
  [/Element '([^']+)': No matching global declaration/, (m) => `La racine ${q(`<${m[1]}>`)} n’est pas celle du schéma.`],
  [/Element '([^']+)': This element is not expected\. Expected is(?: one of)? \( (.*?) \)/, (m) => `${q(`<${m[1]}>`)} n’est pas attendu ici. Le schéma attend ${m[2].split(',').map((x) => q(`<${x.trim()}>`)).join(' ou ')} : vérifie le nom, l’ordre, et ce qui manque.`],
  [/Element '([^']+)': This element is not expected/, (m) => `${q(`<${m[1]}>`)} n’a rien à faire ici : il est en trop, ou l’ordre de la <code>sequence</code> n’est pas respecté.`],
  [/Element '([^']+)': Missing child element\(s\)\. Expected is(?: one of)? \( (.*?) \)/, (m) => `Il manque quelque chose dans ${q(`<${m[1]}>`)} : ${m[2].split(',').map((x) => q(`<${x.trim()}>`)).join(' ou ')}.`],
  [/Element '([^']+)', attribute '([^']+)': The attribute '([^']+)' is not allowed/, (m) => `${q(`<${m[1]}>`)} n’a pas le droit d’avoir l’attribut ${q(m[2])}.`],
  [/Element '([^']+)': The attribute '([^']+)' is required but missing/, (m) => `L’attribut ${q(m[2])} de ${q(`<${m[1]}>`)} est obligatoire.`],
  [/\[facet 'enumeration'\] The value '([^']*)' is not an element of the set \{(.*?)\}/, (m) => `${q(m[1])} n’est pas une valeur permise : ${m[2].split(',').map((x) => q(x.trim().replace(/'/g, ''))).join(', ')}.`],
  [/'([^']*)' is not a valid value of the (?:atomic|union|list) type '(?:xs:)?([^']+)'/, (m) => `${q(m[1])} n’est pas une valeur de type <b>${m[2]}</b>${{ date: ' : <code>AAAA-MM-JJ</code>', time: ' : <code>08:30:00</code>', decimal: ' : le séparateur est un <b>point</b>', boolean: ' : <code>true</code> ou <code>false</code>', integer: ' : un nombre entier', ID: ' : il doit être unique et ne pas commencer par un chiffre' }[m[2]] || ''}.`],
  [/Duplicate key-sequence|ID '?(\S+?)'? already defined/i, () => 'Un <code>xs:ID</code> doit être unique dans le document.'],
  [/Element '([^']+)': Element content is not allowed/, (m) => `${q(`<${m[1]}>`)} ne doit contenir que du texte.`],
  [/Element '([^']+)': Character content other than whitespace is not allowed/, (m) => `${q(`<${m[1]}>`)} contient du texte, le schéma n’attend que des éléments.`],
  // the schema itself
  [/The QName value '(?:\{[^}]*\})?([^']+)' does not resolve to a\(n\) (type definition|attribute declaration|element declaration)/, (m) => `Le type ${q(m[1])} n’existe pas : vérifie son nom, sa casse, et sa déclaration <code>name="…"</code>.`],
  [/attribute'[^']*The attribute '(maxOccurs|minOccurs)' is not allowed/, (m) => `${q(m[1])} ne va pas ici : il se met sur un <code>element</code>, jamais sur un <code>attribute</code>.`],
  [/The value '([^']*)' is not valid\. Expected is '(.*)'/, (m) => `${q(m[1])} n’est pas une valeur permise ici. On attend : ${esc(m[2])}.`],
  [/The content is not valid\. Expected is (.*)\./, (m) => `Un élément du schéma est mal placé. Rappel : <code>element</code> &gt; <code>complexType</code> &gt; <code>sequence</code> &gt; <code>element</code>, et les <code>attribute</code> après la <code>sequence</code>.`],
  [/The attribute '(name|type|base|value)' is required but missing/, (m) => `L’attribut ${q(m[1])} est obligatoire ici.`],
  [/The XML document '.*' is not a schema document|no schema|not a schema/i, () => 'La racine doit être <code>&lt;xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema"&gt;</code>.'],
];
export function explain(e) {
  const list = (e.details?.length ? e.details : [{ message: e.message, line: 0 }]).map((d) => {
    const m = String(d.message).trim();
    for (const [re, f] of FR) { const k = m.match(re); if (k) return { line: d.line || 0, html: f(k), raw: m }; }
    return { line: d.line || 0, html: esc(m), raw: m };
  });
  return list.filter((x) => x.raw !== 'Blank needed here').filter((x, i, list)  => list.findIndex((y) => y.line === x.line && y.html === x.html) === i);
}
const open = (src) => { try { return { doc: XmlDocument.fromString(src) }; } catch (e) { return { errors: explain(e) }; } };
// → [] when well formed
export function wellFormed(src) { const r = open(src); r.doc?.dispose(); return r.errors || []; }
export function schemaErrors(xsd) { const r = open(xsd); if (r.errors) return r.errors; try { XsdValidator.fromDoc(r.doc).dispose(); return []; } catch (e) { return explain(e); } finally { r.doc.dispose(); } }
export function validate(xml, xsd) {
  const r = open(xml);
  if (r.errors) return { formed: false, errors: r.errors };
  const s = open(xsd);
  let v;
  try { if (s.errors) return { formed: true, schema: s.errors, errors: [] }; v = XsdValidator.fromDoc(s.doc); v.validate(r.doc); return { formed: true, errors: [] }; } catch (e) { return { formed: true, [v ? 'errors' : 'schema']: explain(e), ...(v ? {} : { errors: [] }) }; } finally { v?.dispose(); r.doc.dispose(); s.doc?.dispose(); }
}
// → { name, attrs: [[name, value]], text, kids } to draw the tree
export function tree(src) {
  const r = open(src);
  if (r.errors) return null;
  const walk = (e) => { const kids = []; let text = ''; for (let n = e.firstChild; n; n = n.next) { if (n.constructor.name === 'XmlElement' || n.attrs) kids.push(walk(n)); else if (/\S/.test(n.content || '') && !/Comment/.test(n.constructor.name)) text += n.content.trim(); } return { name: (e.prefix ? `${e.prefix}:` : '') + e.name, attrs: e.attrs.map((a) => [a.name, a.value]), text, kids }; };
  const t = walk(r.doc.root);
  r.doc.dispose();
  return t;
}
const items = (L, n = 6) => `<ul>${L.slice(0, n).map((e) => `<li>${e.line ? `Ligne ${e.line} : ` : ''}${e.html}</li>`).join('')}</ul>${L.length > n ? `<p>Et ${L.length - n} autre(s). Les premières causent souvent les suivantes.</p>` : ''}`;
const marks = (L, file) => L.filter((e) => e.line).map((e) => ({ line: e.line, text: e.raw, file }));

// Modes: 'xsd' (x.valides, x.invalides: [[name, document]]), 'xml' (against x.schema, or the given .xsd), 'forme', 'json'
export function verifierXml(x, files) {
  const mine = x.fichiers.find((f) => !f.donne);
  const name = mine.nom;
  const src = files[name].trim();
  const tests = [];
  const add = (n, ok, d = '') => tests.push({ n, ok, d: ok ? '' : d });
  if (!src) return { ok: false, titre: 'La page est vide.', tests: [] };
  if (x.mode === 'json') {
    let v;
    try { v = JSON.parse(src); } catch (e) { const at = +(e.message.match(/position (\d+)/)?.[1] ?? -1); const line = +(e.message.match(/line (\d+)/)?.[1] || (at >= 0 ? src.slice(0, at).split('\n').length : 1)); return { ok: false, titre: 'Ce n’est pas encore un JSON valide.', tests: [], message: `<p>La lecture s’arrête ligne ${line} : regarde cette ligne et la fin de la précédente (guillemets doubles, virgule, accolade).</p>`, marques: [{ line, text: 'la lecture s’arrête ici' }] }; }
    add('Le JSON se lit', true);
    const canon = (o) => (o && typeof o === 'object' ? (Array.isArray(o) ? o.map(canon) : Object.fromEntries(Object.keys(o).sort().map((k) => [k, canon(o[k])]))) : o);
    const w = JSON.parse(mine.sol);
    for (const k of Object.keys(Array.isArray(w) ? { 0: 0 } : w)) add(`La clé <code>${esc(k)}</code>`, JSON.stringify(canon(v?.[k])) === JSON.stringify(canon(w[k])), `Attendu : ${q(JSON.stringify(w[k]))}. Obtenu : ${q(JSON.stringify(v?.[k]) ?? 'absent')}.`);
    return { ok: tests.every((t) => t.ok), tests };
  }
  const left = (x.fautes || []).filter((re) => !new RegExp(re, 's').test(src)).length;
  const part = x.fautes ? 1 - left / x.fautes.length : undefined;
  const reste = left ? `<p>Fautes corrigées : <b>${x.fautes.length - left} sur ${x.fautes.length}</b>.</p>` : '';
  const form = wellFormed(files[name]);
  add('Le document est <b>bien formé</b>', !form.length, form.length ? items(form) : '');
  if (form.length) return { ok: false, tests, part, message: reste, marques: marks(form, name) };
  let bad = [];
  if (x.mode === 'xsd') {
    bad = schemaErrors(files[name]);
    add('C’est un schéma correct', !bad.length, items(bad));
    if (!bad.length) {
      for (const [n, doc] of x.valides || []) { const r = validate(doc, files[name]); add(`Accepte : ${n}`, r.formed && !r.errors.length, items(r.errors)); }
      for (const [n, doc] of x.invalides || []) { const r = validate(doc, files[name]); add(`Refuse : ${n}`, r.errors.length > 0, 'Ton schéma l’accepte, il devrait le refuser.'); }
    }
  } else if (x.mode !== 'forme') {
    const xsd = x.schema || x.fichiers.find((f) => f.donne && /\.xsd$/.test(f.nom)).sol;
    const r = validate(files[name], xsd);
    bad = r.errors;
    add('Il est <b>valide</b> pour le schéma', !bad.length, items(bad));
  }
  for (const [re, msg, neg] of x.exige || []) add(msg, new RegExp(re, 's').test(src) !== Boolean(neg));
  return { ok: tests.every((t) => t.ok), tests, part, message: tests.every((t) => t.ok) ? '' : reste, marques: marks(bad, name) };
}
export default { note: 'Ctrl + Entrée : le même contrôle que xmllint', verifier: async (x, files) => verifierXml(x, files) };
