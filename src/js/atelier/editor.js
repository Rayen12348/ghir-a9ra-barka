// The code editor (CodeMirror 6, loaded only when a page shows code to write).
import { escape } from './core.js';

let cm = null;
const load = async () => { cm ??= await import('../../vendor/atelier/cm.js'); return cm; };
const LANG = {
  java: (c) => c.java(), js: (c) => c.javascript(), jsx: (c) => c.javascript({ jsx: true }), xml: (c) => c.xml(), xsd: (c) => c.xml(), python: (c) => c.python(),
  idl: (c) => c.StreamLanguage.define({ token(s) { if (s.eatSpace()) return null; if (s.match(/\/\/.*/)) return 'comment'; if (s.match(/"[^"]*"/)) return 'string'; if (s.match(/\d+/)) return 'number'; if (s.match(/(module|interface|struct|typedef|sequence|in|out|inout|raises|exception)\b/)) return 'keyword'; if (s.match(/(long|short|unsigned|float|double|boolean|char|octet|string|void)\b/)) return 'typeName'; if (s.match(/[A-Za-z_]\w*/)) return 'variableName'; s.next(); return null; } }),
};
export const langOf = (name, fallback) => ({ java: 'java', js: 'jsx', jsx: 'jsx', xml: 'xml', xsd: 'xsd', py: 'python', idl: 'idl' }[name.split('.').pop()] || fallback);

let theme = null;
function look(c) {
  const t = c.tags;
  const v = (x) => `var(--${x})`;
  return theme ??= [
    c.EditorView.theme({
      '&': { color: v('text'), backgroundColor: 'transparent', fontSize: '13.5px', height: '100%' },
      '.cm-scroller': { fontFamily: v('font-mono'), lineHeight: '1.6', overflow: 'auto' },
      '.cm-content': { caretColor: v('text'), padding: '12px 0' },
      '.cm-gutters': { backgroundColor: 'transparent', color: v('overlay0'), border: 'none', paddingRight: '6px' },
      '.cm-activeLine': { backgroundColor: v('fill') },
      '.cm-activeLineGutter': { backgroundColor: 'transparent', color: v('subtext0') },
      '&.cm-focused': { outline: 'none' },
      '.cm-cursor': { borderLeftColor: v('text') },
      '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: 'color-mix(in srgb, var(--c, var(--accent)) 28%, transparent)' },
      '.cm-matchingBracket': { backgroundColor: v('fill-2'), outline: `1px solid ${v('stroke-2')}` },
      '.cm-tooltip': { backgroundColor: v('mantle'), border: `1px solid ${v('stroke-2')}`, borderRadius: '10px', color: v('text') },
      '.cm-diagnostic': { padding: '6px 10px', fontFamily: v('font-ui'), fontSize: '13px' },
      '.cm-lintRange-error': { backgroundImage: 'none', textDecoration: `underline wavy ${v('red')}`, textUnderlineOffset: '4px' },
    }),
    c.syntaxHighlighting(c.HighlightStyle.define([
      { tag: [t.keyword, t.modifier, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.tagName], color: v('mauve') },
      { tag: [t.string, t.special(t.string), t.regexp, t.attributeValue], color: v('green') },
      { tag: [t.number, t.bool, t.null, t.atom, t.annotation, t.meta], color: v('peach') },
      { tag: [t.comment, t.lineComment, t.blockComment], color: v('overlay1'), fontStyle: 'italic' },
      { tag: [t.typeName, t.className, t.namespace], color: v('yellow') },
      { tag: [t.function(t.variableName), t.function(t.propertyName), t.attributeName], color: v('blue') },
      { tag: [t.propertyName], color: v('teal') },
      { tag: [t.operator, t.punctuation, t.bracket, t.angleBracket], color: v('overlay2') },
    ])),
  ];
}

// editor({ text, lang, readOnly, change, run }) → { el, get, set, mark, focus, destroy }
export async function editor({ text = '', lang, readOnly = false, change, run, label = 'Éditeur de code' }) {
  const c = await load();
  const el = document.createElement('div');
  el.className = 'at-editor';
  let quiet = false;
  const view = new c.EditorView({
    parent: el,
    state: c.EditorState.create({
      doc: text,
      extensions: [
        c.lineNumbers(), c.history(), c.drawSelection(), c.indentOnInput(), c.bracketMatching(), c.closeBrackets(), c.indentUnit.of(lang === 'python' || lang === 'jsx' || lang === 'js' || lang === 'xml' || lang === 'xsd' ? '  ' : '    '),
        readOnly ? [c.EditorState.readOnly.of(true), c.EditorView.editable.of(false)] : [c.highlightActiveLine(), c.highlightActiveLineGutter(), c.lintGutter()],
        c.keymap.of([{ key: 'Mod-Enter', run: () => { run?.(); return true; } }, ...c.closeBracketsKeymap, ...c.defaultKeymap, ...c.historyKeymap, c.indentWithTab]),
        LANG[lang]?.(c) ?? [], look(c),
        c.EditorView.contentAttributes.of({ 'aria-label': label, spellcheck: 'false', autocapitalize: 'off' }),
        c.EditorView.updateListener.of((u) => { if (u.docChanged && !quiet) change?.(u.state.doc.toString()); }),
      ],
    }),
  });
  return {
    el, view,
    get: () => view.state.doc.toString(),
    set(t) { quiet = true; view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: t } }); quiet = false; },
    // marks: [{ line, text }] (line counted from 1)
    mark(list) {
      view.dispatch(c.setDiagnostics(view.state, list.filter((m) => m.line >= 1 && m.line <= view.state.doc.lines).map((m) => { const l = view.state.doc.line(m.line); const start = l.text.search(/\S/); return { from: l.from + Math.max(0, start), to: Math.max(l.to, l.from + Math.max(0, start) + (l.length ? 1 : 0)), severity: 'error', message: m.text }; })));
    },
    focus: () => view.focus(),
    destroy: () => view.destroy(),
  };
}

// Code to read, with the site's colours (the same rules as the build's, for text made here).
const WORDS = { python: /\b(def|for|in|if|elif|else|return|while|and|or|not|lambda|True|False|None|fonction|fin|pour|chaque|si|alors|sinon|faire)\b/g, java: /\b(public|private|protected|class|interface|extends|implements|new|return|if|else|for|while|try|catch|finally|throws|throw|import|package|static|final|void|int|long|double|float|boolean|char|byte|this|super|null|true|false|instanceof)\b/g, jsx: /\b(import|export|default|from|const|let|var|function|return|if|else|for|while|new|await|async|null|true|false|undefined)\b/g };
export function colour(text, lang) {
  const re = lang === 'xml' || lang === 'xsd' ? /(<!--[\s\S]*?-->)|("[^"]*"|'[^']*')|(<\/?[\w:.-]+|\/?>)/g : lang === 'python' ? /(#[^\n]*|\/\/[^\n]*)|("[^"\n]*"|'[^'\n]*')|(@\w+)/g : /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`[^`]*`)|(@\w+)/g;
  let out = '';
  let at = 0;
  const words = (s) => { const w = WORDS[lang] || (lang === 'js' ? WORDS.jsx : null); return w ? escape(s).replace(w, '<span class="hljs-keyword">$1</span>') : escape(s); };
  for (const m of text.matchAll(re)) {
    out += words(text.slice(at, m.index)) + `<span class="hljs-${m[1] ? 'comment' : m[2] ? 'string' : lang === 'xml' || lang === 'xsd' ? 'tag' : 'meta'}">${escape(m[0])}</span>`;
    at = m.index + m[0].length;
  }
  return out + words(text.slice(at));
}
