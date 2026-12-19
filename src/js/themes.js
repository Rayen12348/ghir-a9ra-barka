import { store, emitter } from './util.js';

// Themes. Every theme maps onto the same 26 color names (borrowed from Catppuccin) so the CSS,
// the graph and the canvas only know one vocabulary:
//   crust = the deepest layer (sidebar) · mantle = the page · base = cards and sheets
//   surface0-2 = borders and fills · overlay0-2 = faint text · subtext/text = text
//   the color names are the inks (pastel on dark themes, deep on light ones).
const KEYS = 'rosewater flamingo pink mauve red maroon peach yellow green teal sky sapphire blue lavender text subtext1 subtext0 overlay2 overlay1 overlay0 surface2 surface1 surface0 base mantle crust'.split(' ');
const palette = (dark, list, shade) => ({ dark, shade, c: Object.fromEntries(KEYS.map((k, i) => [k, list.split(' ')[i]])) });

// Bumped when the palettes change, so index.html never pre-paints colors saved by an older design.
export const THEME_VERSION = '3';

const DARK_INKS = '#f6d5cb #f4b8c4 #f490c9 #b79bff #ff8593 #f6a0ad #ffae7a #f5d27a #7ee2a8 #5fdccb #7dd4f7 #64b6f5 #8eb2ff #aab5ff';
export const THEMES = {
  aurore: { label: 'Aurore', ...palette(true, `${DARK_INKS} #eceefa #cdd1ea #b3b8d7 #9da3c6 #8a90b6 #5d6389 #383e62 #282d4a #1d2138 #141729 #0c0e1b #080a14`, '2 4 20') },
  abysse: { label: 'Abysse', ...palette(true, `${DARK_INKS} #e6f2f4 #c6dcdf #aac4c9 #93b0b6 #7f9ea5 #55717a #2f4a52 #22383f #192b31 #11222a #09161b #060f13`, '0 10 14') },
  braise: { label: 'Braise', ...palette(true, '#f8d6c8 #f6b9bd #f59bc4 #c6a2fb #ff8a80 #f7a1a8 #ffb070 #f7d070 #9edc8f #79d6c1 #8bd0ee #7ab4ec #9ab0fb #b7b2fa #f5ece6 #ded1c8 #c7b7ac #b09f93 #9c8b7f #6b5d54 #45392f #342a23 #271f1a #1d1713 #130f0c #0c0907', '12 6 2') },
  nuage: { label: 'Nuage', ...palette(false, '#9a4f43 #b03f53 #b0307a #6a3fd4 #c22a3c #a83a4f #a4490b #8a6200 #1a7240 #0d7569 #0b6e98 #1c63a6 #3454d6 #4e54c8 #141726 #2f3449 #43495f #545a72 #5d6480 #8c92ab #c4c9dc #d9ddeb #e7e9f3 #ffffff #f3f4fa #eaecf5', '30 40 90') },
  aube: { label: 'Aube', ...palette(false, '#a3533f #ad3d4c #ad2f6f #7142c4 #bf2f2a #a63a48 #a94d0d #855f00 #2a7038 #126e65 #126a90 #1f619c #3553c4 #5653bd #241a17 #3d302b #52433d #64544d #6d5d56 #9c8b83 #d8c6bd #e8dad2 #f2e8e2 #fffcfa #fbf4ef #f5ebe4', '90 40 20') },
};
export const DEFAULT_THEME = 'aurore';

export const ACCENTS = ['mauve', 'blue', 'sky', 'teal', 'green', 'yellow', 'peach', 'red', 'pink', 'lavender'];
export const PAIR = { mauve: 'blue', pink: 'mauve', flamingo: 'pink', red: 'peach', peach: 'yellow', yellow: 'green', green: 'teal', teal: 'sky', sky: 'blue', blue: 'mauve', lavender: 'pink' };

export const themeEvents = emitter();
export const current = { theme: DEFAULT_THEME, accent: 'mauve' };

export function applyTheme(theme = current.theme, accent = current.accent) {
  const id = THEMES[theme] ? theme : DEFAULT_THEME;
  const t = THEMES[id];
  Object.assign(current, { theme: id, accent: t.c[accent] ? accent : 'mauve' });
  const vars = Object.fromEntries(KEYS.map((k) => [`--${k}`, t.c[k]]));
  vars['--accent'] = t.c[current.accent];
  vars['--accent-2'] = t.c[PAIR[current.accent] ?? 'blue'];
  vars['--on-accent'] = t.dark ? t.c.crust : t.c.base;
  vars['--shade'] = t.shade;
  vars['--ui'] = THEME_VERSION;
  const root = document.documentElement;
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
  root.style.colorScheme = t.dark ? 'dark' : 'light';
  root.dataset.theme = current.theme;
  root.dataset.mode = t.dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.c.mantle);
  store.set('theme', current);
  store.set('themeVars', { ...vars, mode: root.dataset.mode });
  themeEvents.emit(current);
}

export function initTheme(defaults) {
  const saved = store.get('theme', null);
  // A theme saved by an older design (papier, mocha, nord…) no longer exists: start on the default.
  const known = saved && THEMES[saved.theme];
  applyTheme(known ? saved.theme : defaults.theme ?? DEFAULT_THEME, known ? saved.accent : defaults.accent ?? 'mauve');
}

// Resolves a palette name ("mauve"), a JSON Canvas preset ("1"…"6") or a hex to a concrete color.
const PRESETS = { 1: 'red', 2: 'peach', 3: 'yellow', 4: 'green', 5: 'teal', 6: 'mauve' };
export function color(name, fallback = 'overlay1') {
  const c = THEMES[current.theme].c;
  if (!name) return c[fallback];
  if (name.startsWith?.('#')) return name;
  if (name === 'accent') return c[current.accent];
  return c[PRESETS[name] ?? name] ?? c[fallback];
}
