import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { convertir, leerFuentes } from '../scripts/convertir-guion.mjs';
import guion from '../src/data/caso-01/guion.generado.js';
import meta from '../src/data/caso-01/meta.js';
import plano from '../src/data/caso-01/plano.js';
import datos from '../src/data/caso-01/index.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const fuentes = leerFuentes(RAIZ, 'caso-01');
const generado = readFileSync(join(RAIZ, 'src/data/caso-01/guion.generado.js'), 'utf8');
const conversion = convertir({ ...fuentes, meta, casoId: 'caso-01' });

// Claves cuyo valor es de máquina (ids, tipos, referencias), no texto del autor.
const ESTRUCTURALES = new Set([
  'id', 'fuentes', 'tipo', 'modo', 'grupo', 'genero', 'solo', 'confianzaInicial', 'pide', 'da',
  'requisitos', 'piezas', 'exige', 'validas', 'parejas', 'origen', 'clave', 'correcta',
  'ajustaGenero', 'tras',
]);

function textos(valor, ruta = [], salida = []) {
  if (typeof valor === 'string') salida.push({ ruta: ruta.join('.'), texto: valor });
  else if (valor && typeof valor === 'object') {
    for (const [clave, hijo] of Object.entries(valor)) {
      if (!ESTRUCTURALES.has(clave)) textos(hijo, [...ruta, clave], salida);
    }
  }
  return salida;
}

const ORIGEN_DE = {
  capitulos: 'md02', grupos: 'md02', temas: 'md02', desenlace: 'md02',
  pistas: 'md03', declaraciones: 'md03', deducciones: 'md03', deduccionFallida: 'md03',
  acusacion: 'md03', textos: 'md03', objetivos: 'md03', bandeja: 'md03',
  personas: 'md01', acustica: 'md01',
};

test('guion.generado.js coincide con lo que produce el conversor', () => {
  assert.deepStrictEqual(conversion.datos, guion);
});

test('no queda ninguna línea sin clasificar', () => {
  assert.deepStrictEqual(conversion.cobertura.sinClasificar, []);
});

test('una línea de reglas nueva hace saltar la cobertura', () => {
  const md03 = fuentes.md03.replace('## Declaraciones', '## Declaraciones\n\n- Regla nueva.');
  const { cobertura } = convertir({ ...fuentes, md03, meta });
  assert.equal(cobertura.sinClasificar.length, 1);
  assert.equal(cobertura.sinClasificar[0].texto, '- Regla nueva.');
});

test('todo texto es subcadena literal de su .md', () => {
  for (const [clave, valor] of Object.entries(guion)) {
    if (ESTRUCTURALES.has(clave)) continue;
    assert.ok(ORIGEN_DE[clave], `Sección sin documento de origen: ${clave}`);
    for (const { ruta, texto } of textos(valor, [clave])) {
      assert.ok(fuentes[ORIGEN_DE[clave]].includes(texto), `${ruta} no está en el .md: ${texto}`);
    }
  }
});

test('los nombres de las salas salen del dibujo del plano', () => {
  const dibujo = fuentes.md01.match(/## Plano y acústica\s+```([\s\S]*?)```/)[1];
  const palabras = (s) => s.toLowerCase().match(/\p{L}+/gu) ?? [];
  const delDibujo = new Set(palabras(dibujo));
  const rotulos = [
    ...plano.salas.flatMap((s) => [s.nombre, s.detalle ?? '']),
    ...Object.values(plano.rosa),
  ];
  for (const rotulo of rotulos) {
    for (const palabra of palabras(rotulo)) {
      assert.ok(delDibujo.has(palabra), `«${palabra}» (${rotulo}) no está en el plano del doc 01`);
    }
  }
});

test('conteos del caso', () => {
  assert.equal(datos.pistas.length, 23);
  assert.equal(datos.declaraciones.length, 16);
  assert.equal(datos.deducciones.length, 9);
  assert.equal(datos.temas.filter((t) => t.tipo === 'tema').length, 64);
  assert.equal(datos.temas.filter((t) => t.tipo === 'confrontacion').length, 15);
  assert.equal(datos.temas.filter((t) => t.modo === 'prueba').length, 14);
  assert.equal(datos.temas.filter((t) => t.modo === 'pregunta').length, 1);
  assert.equal(datos.deducciones.filter((d) => d.pregunta && d.ayudas.suave && d.ayudas.directa).length, 9);
  assert.equal(datos.acusacion.pasos.length, 6);
});

test('del doc 01 no llega nada fuera de las tablas de personas y acústica', () => {
  const seccion = (titulo) => fuentes.md01.split(`## ${titulo}`)[1].split('\n## ')[0];
  const publico = `${fuentes.md02}\n${fuentes.md03}`;

  for (const titulo of ['Cronología anterior (1952)', 'Noche del martes 16 de septiembre']) {
    const filas = seccion(titulo).split('\n').filter((l) => l.startsWith('|')).slice(2);
    assert.ok(filas.length > 5, titulo);
    for (const fila of filas) {
      const hecho = fila.split('|')[2].trim();
      assert.ok(!generado.includes(fila), `Fila del doc 01 en el bundle: ${fila}`);
      // Lo que también figura en el guion o en las pistas es público por esa vía.
      if (!publico.includes(hecho)) assert.ok(!generado.includes(hecho), `Hecho filtrado: ${hecho}`);
    }
  }
  const verdad = seccion('La verdad').split('\n').map((l) => l.trim()).filter(Boolean);
  assert.ok(verdad.length >= 5);
  for (const parrafo of verdad) {
    for (const frase of parrafo.split(/(?<=\.)\s+/)) {
      if (!publico.includes(frase)) assert.ok(!generado.includes(frase), `Solución filtrada: ${frase}`);
    }
  }
});

test('los datos no contienen funciones', () => {
  const revisar = (valor, ruta) => {
    assert.notEqual(typeof valor, 'function', ruta);
    if (valor && typeof valor === 'object') {
      for (const [k, v] of Object.entries(valor)) revisar(v, `${ruta}.${k}`);
    }
  };
  revisar(datos, 'datos');
});

test('estados iniciales de confianza', () => {
  const iniciales = Object.fromEntries(
    datos.grupos.filter((g) => g.confianzaInicial).map((g) => [g.id, g.confianzaInicial]),
  );
  assert.deepStrictEqual(iniciales, {
    clodomiro: 'abierto',
    beatriz: 'cauto',
    lorenzo: 'cauto',
    isabel: 'abierto',
    rodrigo: 'cauto',
    carmen: 'abierto',
  });
});
