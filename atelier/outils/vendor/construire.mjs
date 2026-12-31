// Rebuilds src/vendor/atelier/{cm,mongo,rn,xml}.js, the libraries the atelier loads in the browser.
// They are committed, so this is only for an update:
//   mkdir /tmp/v && cp atelier/outils/vendor/* /tmp/v && cd /tmp/v && npm install
//   node construire.mjs /home/…/the_big_project/src/vendor/atelier
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const { build } = await import(pathToFileURL(path.join(here, 'node_modules/esbuild/lib/main.js')).href);
const out = process.argv[2];
if (!out) throw new Error('Usage : node construire.mjs <dossier de sortie>');
const ALL = { bundle: true, minify: true, absWorkingDir: here, legalComments: 'none', logLevel: 'warning' };
const FILES = {
  cm: { format: 'esm' }, // the code editor
  mongo: { format: 'esm' }, // mingo: MongoDB queries without a server
  xml: { format: 'esm', external: ['module', 'fs', 'node:*'] }, // libxml2 in WebAssembly: XML and XSD
  rn: { // React Native in a telephone frame: a plain script, for the iframe
    format: 'iife',
    define: { 'process.env.NODE_ENV': '"production"', global: 'window', __DEV__: 'false' },
    alias: { 'react-native': 'react-native-web' },
    resolveExtensions: ['.web.js', '.web.tsx', '.web.ts', '.js', '.jsx', '.ts', '.tsx', '.json'],
    loader: { '.js': 'jsx', '.png': 'dataurl', '.ttf': 'dataurl' },
  },
};
await Promise.all(Object.entries(FILES).map(([n, o]) => build({ ...ALL, ...o, entryPoints: [path.join(here, `${n}.js`)], outfile: path.join(out, `${n}.js`) })));
console.log(`${Object.keys(FILES).join(', ')} : écrits dans ${out}`);
