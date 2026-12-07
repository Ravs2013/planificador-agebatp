import * as esbuild from 'esbuild';
import path from 'node:path';

// Soporte para argumentos de CLI (para sembrar o generar catálogo)
const args = process.argv.slice(2);
let entrada = 'src/index.ts';
let salida = 'dist/index.js';
let formato = 'esm';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--entrada' && args[i + 1]) {
    entrada = args[i + 1];
    i++;
  } else if (args[i] === '--salida' && args[i + 1]) {
    salida = args[i + 1];
    i++;
  } else if (args[i] === '--formato' && args[i + 1]) {
    formato = args[i + 1];
    i++;
  }
}

const raizRepo = path.resolve('..');
const carpetaPdf = path.join(raizRepo, 'src', 'pdf') + path.sep;

// Import Vite "?url" (worker de pdf.js en parseFichaMonitoreo.js) -> módulo vacío
const stubUrl = {
  name: 'stub-url-imports',
  setup(b) {
    b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'stub-url' }));
    b.onLoad({ filter: /.*/, namespace: 'stub-url' }, () => ({ contents: "export default ''", loader: 'js' }));
  },
};

// src/pdf/*.js importan './membrete' -> wrapper Node que sirve los membretes embebidos
const membreteNode = {
  name: 'membrete-node',
  setup(b) {
    b.onResolve({ filter: /^\.\/membrete(\.js)?$/ }, (a) =>
      a.importer && a.importer.startsWith(carpetaPdf)
        ? { path: path.resolve('src/compat/membrete.node.js') }
        : undefined);
  },
};

await esbuild.build({
  entryPoints: [entrada],
  outfile: salida,
  bundle: true,
  platform: 'node',
  format: formato,
  target: 'node20',
  sourcemap: true,
  nodePaths: [path.resolve('node_modules')],
  resolveExtensions: ['.ts', '.js', '.mjs', '.cjs', '.json'],
  conditions: ['node'],
  loader: { '.png': 'dataurl', '.jpeg': 'dataurl', '.jpg': 'dataurl' },
  alias: {
    jspdf: './src/compat/jspdf.cjs',
    'pdfjs-dist': 'pdfjs-dist/legacy/build/pdf.mjs',
  },
  external: [
    'pdfjs-dist',
    'pdfjs-dist/*',
    'firebase-admin',
    'firebase-admin/*',
    'firebase-functions',
    'firebase-functions/*',
    'googleapis',
    '@napi-rs/canvas'
  ],
  plugins: [stubUrl, membreteNode],
  banner: formato === 'esm' ? {
    js: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);"
  } : undefined,
  logLevel: 'info',
});
