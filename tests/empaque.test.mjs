// Lo que no puede fallar antes de empaquetar: botones enlazados, rutas locales y ninguna clave.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import meta from '../src/data/caso-01/meta.js';
import disponibles from '../src/data/caso-01/recursos-disponibles.js';
import { NOMBRES_ACCIONES } from '../src/ui/acciones-nombres.js';
import { decidirAtras } from '../src/ui/nativo.js';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const leer = (ruta) => readFileSync(join(RAIZ, ruta), 'utf8');
const archivos = (dir) => (!existsSync(join(RAIZ, dir)) ? [] : readdirSync(join(RAIZ, dir), { recursive: true })
  .map((n) => join(dir, n)).filter((f) => statSync(join(RAIZ, f)).isFile()));
const HTML = ['index.html', 'caso-01/index.html', 'caso-02/coming-soon.html', 'caso-03/coming-soon.html'];

test('sin manejadores inline ni peticiones externas en las páginas', () => {
  for (const pagina of HTML) {
    const html = leer(pagina);
    assert.doesNotMatch(html, /\son[a-z]+\s*=/i, pagina);
    assert.doesNotMatch(html, /https?:\/\//, pagina);
  }
});

test('cada data-accion está declarada y tiene manejador', () => {
  const usadas = new Set();
  for (const f of [...HTML, ...archivos('src/ui')]) {
    const texto = leer(f);
    for (const m of texto.matchAll(/data-accion="([a-z-]+)"/g)) usadas.add(m[1]);
    for (const m of texto.matchAll(/boton\(\s*'([a-z-]+)'/g)) usadas.add(m[1]);
  }
  const manejadores = leer('src/ui/acciones.js');
  for (const nombre of usadas) assert.ok(NOMBRES_ACCIONES.includes(nombre), `sin declarar: ${nombre}`);
  for (const nombre of NOMBRES_ACCIONES) assert.match(manejadores, new RegExp(`['"]?${nombre}['"]?\\s*:`), nombre);
});

function rutasDeMeta(nodo, salida = []) {
  if (typeof nodo === 'string') { if (nodo.startsWith('assets/')) salida.push(nodo); } else if (nodo) {
    for (const v of Object.values(nodo)) rutasDeMeta(v, salida);
  }
  return salida;
}

test('meta, prompts y manifiesto nombran las mismas rutas', () => {
  const deMeta = rutasDeMeta(meta.recursos).sort();
  const prompts = JSON.parse(leer('scripts/assets-prompts.json'));
  const dePrompts = [...prompts.imagenes, ...prompts.audio].map((i) => i.ruta).sort();
  const deManifiesto = [...new Set(leer('ASSETS_MANIFEST.md').match(/assets\/caso-01\/[^\s|`)]+\.(webp|ogg|mp3)/g))].sort();
  assert.deepStrictEqual(dePrompts, deMeta);
  assert.deepStrictEqual(deManifiesto, deMeta);
  for (const ruta of disponibles.rutas) {
    assert.ok(deMeta.includes(ruta), `no declarada: ${ruta}`);
    assert.ok(existsSync(join(RAIZ, 'public', ruta)), `no existe: ${ruta}`);
  }
});

test('la clave de generación no sale de .env.local', () => {
  const entorno = existsSync(join(RAIZ, '.env.local')) ? leer('.env.local') : '';
  const valor = entorno.match(/^GEMINI_API_KEY=["']?([^"'\n]+)/m)?.[1];
  const revisar = ['src', 'public', 'dist', 'tests', 'docs', 'android/app/src/main/assets'].flatMap(archivos)
    .filter((f) => !f.endsWith('empaque.test.mjs'));
  for (const f of revisar) {
    const bytes = readFileSync(join(RAIZ, f));
    if (valor) assert.ok(!bytes.includes(valor), `valor de la clave en ${f}`);
    if (/\.(js|html|json|css)$/.test(f)) {
      assert.doesNotMatch(bytes.toString('utf8'), /GEMINI_API_KEY|VITE_GEMINI|generativelanguage\.googleapis|AIza[0-9A-Za-z_-]{35}/, f);
    }
  }
  for (const f of [...archivos('dist'), ...archivos('android/app/src/main/assets')]) {
    assert.doesNotMatch(f, /\.env|assets-originales/, f);
  }
  assert.match(leer('.gitignore'), /^\.env\.local$/m);
  assert.match(leer('.gitignore'), /^assets-originales\/$/m);
});

test('«Atrás» cierra lo que tapa antes de retroceder y nunca sale de golpe', () => {
  const base = { dialogoAbierto: false, panelAbierto: false, vista: 'capitulo' };
  assert.equal(decidirAtras({ ...base, dialogoAbierto: true, panelAbierto: true }), 'cerrar-dialogo');
  assert.equal(decidirAtras({ ...base, panelAbierto: true, vista: 'grupo' }), 'cerrar-panel');
  assert.equal(decidirAtras({ ...base, vista: 'grupo' }), 'al-capitulo');
  assert.equal(decidirAtras({ ...base, vista: 'acusacion' }), 'al-capitulo');
  assert.equal(decidirAtras({ ...base, vista: 'final' }), 'a-portada');
  assert.equal(decidirAtras(base), 'preguntar-salida');
});
