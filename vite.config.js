import { defineConfig } from 'vite';
import { resolve } from 'path';
import { existsSync, readdirSync } from 'fs';

// Detecta si se está desplegando a GitHub Pages bajo /mondragondetective/
// o si es deploy local/custom-domain
const isGhPages = process.env.GH_PAGES === 'true';

// La colección más cada caso-*/index.html y caso-*/coming-soon.html que exista.
function entradas() {
  const input = { main: resolve(__dirname, 'index.html') };
  const carpetas = readdirSync(__dirname, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith('caso-'))
    .map((d) => d.name)
    .sort();
  for (const carpeta of carpetas) {
    for (const archivo of ['index', 'coming-soon']) {
      const ruta = resolve(__dirname, carpeta, `${archivo}.html`);
      if (existsSync(ruta)) input[`${carpeta}${archivo}`.replaceAll('-', '')] = ruta;
    }
  }
  return input;
}

export default defineConfig({
  base: isGhPages ? '/mondragondetective/' : '/',
  root: '.',
  publicDir: 'public',

  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: entradas(),
    },
  },

  server: {
    port: 4242,
    open: '/index.html',
  },
});
