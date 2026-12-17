import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  borrarPartida, calcularResultado, cargarPartida, claveGuardado, crearEstado, guardarPartida,
  guardarPreferencias, leerEstadisticas, leerPreferencias, prepararCaso,
  registrarResolucion, responderPaso, simular,
} from '../src/engine/index.js';
import { crearPartida } from '../src/app/partida.js';
import datos from '../src/data/caso-01/index.js';
import { crearAlmacen } from './apoyo/almacen-falso.mjs';

const caso = prepararCaso(datos);
const CLAVE = claveGuardado(caso.id);

function estadoAvanzado() {
  let estado = simular(caso).estado;
  estado.ayudas = ['X1:suave'];
  estado.notas = 'La puerta, ¿desde cuándo?';
  estado = responderPaso(estado, caso, { opcion: 'A', piezas: [] }).estado;
  estado = responderPaso(estado, caso, { opcion: 'C', piezas: ['P01', 'X7'] }).estado;
  estado.acusacion.semilla = 123456;
  estado.inicioMs = 10;
  estado.actualizadoMs = 20;
  return estado;
}

test('ida y vuelta completa', () => {
  const almacen = crearAlmacen();
  const estado = estadoAvanzado();
  assert.equal(guardarPartida(almacen, estado), true);
  const cargada = cargarPartida(almacen, caso);
  assert.equal(cargada.aviso, null);
  assert.deepStrictEqual(cargada.estado, estado);
  assert.equal(cargada.estado.acusacion.fijados.length, 1);
  assert.equal(cargada.estado.acusacion.errores, 1);
  borrarPartida(almacen, caso.id);
  assert.deepStrictEqual(cargarPartida(almacen, caso), { estado: null, aviso: null });
});

test('JSON roto: se aparta y se avisa', () => {
  const almacen = crearAlmacen();
  almacen.setItem(CLAVE, '{roto');
  assert.deepStrictEqual(cargarPartida(almacen, caso), { estado: null, aviso: 'corrupta' });
  assert.equal(almacen.getItem(`${CLAVE}.corrupta`), '{roto');
});

test('otra versión: se aparta y se avisa', () => {
  const almacen = crearAlmacen();
  const texto = JSON.stringify({ ...crearEstado(caso), version: 99 });
  almacen.setItem(CLAVE, texto);
  assert.deepStrictEqual(cargarPartida(almacen, caso), { estado: null, aviso: 'version' });
  assert.equal(almacen.getItem(`${CLAVE}.corrupta`), texto);
});

test('al restaurar se descartan ids desconocidos y se acotan los valores', () => {
  const almacen = crearAlmacen();
  almacen.setItem(CLAVE, JSON.stringify({
    version: 2,
    casoId: caso.id,
    capitulo: 9,
    vistos: ['ESC-01', 'FANTASMA', 'ESC-01'],
    pistas: ['P01', 'P99'],
    ayudas: ['X1:suave', 'X1:directa', 'X9:directa', 'X9:otra', 'AY-1-1'],
    confianza: { beatriz: 'furiosa', nadie: 'abierto' },
  }));
  const { estado, aviso } = cargarPartida(almacen, caso);
  assert.equal(aviso, null);
  assert.equal(estado.capitulo, 4);
  assert.deepStrictEqual(estado.vistos, ['ESC-01']);
  assert.deepStrictEqual(estado.pistas, ['P01']);
  assert.deepStrictEqual(estado.ayudas, ['X1:suave', 'X1:directa']);
  assert.equal(estado.confianza.beatriz, 'cauto');
  assert.ok(!('nadie' in estado.confianza));
  assert.deepStrictEqual(estado.deducciones, []);
  assert.equal(estado.notas, '');
  assert.equal(estado.acusacion.paso, 1);
});

test('una partida de la versión 1 se aparta y empieza una nueva', () => {
  const almacen = crearAlmacen();
  const texto = JSON.stringify({ ...crearEstado(caso), version: 1, pistas: ['P01'] });
  almacen.setItem(CLAVE, texto);
  const partida = crearPartida({ caso, almacen, semilla: 5 });
  assert.equal(partida.restaurada, false);
  assert.equal(partida.aviso, 'version');
  assert.deepStrictEqual(partida.estado.pistas, []);
  assert.equal(partida.estado.version, 2);
  assert.equal(almacen.getItem(`${CLAVE}.corrupta`), texto);
});

test('una partida de otro caso no se carga', () => {
  const almacen = crearAlmacen();
  almacen.setItem(CLAVE, JSON.stringify({ ...crearEstado(caso), casoId: 'otro' }));
  assert.deepStrictEqual(cargarPartida(almacen, caso), { estado: null, aviso: 'corrupta' });
});

test('estadísticas heredadas toleradas', () => {
  const vacio = { totalScore: 0, casesSolved: 0, accuracy: [], resueltos: [] };
  const almacen = crearAlmacen();
  assert.deepStrictEqual(leerEstadisticas(almacen), vacio);
  almacen.setItem('mondragon_save', 'basura');
  assert.deepStrictEqual(leerEstadisticas(almacen), vacio);
  almacen.setItem('mondragon_save', '{"totalScore":"x"}');
  assert.deepStrictEqual(leerEstadisticas(almacen), vacio);
  almacen.setItem('mondragon_save', '{"totalScore":80,"casesSolved":1,"accuracy":[100,"y"]}');
  assert.deepStrictEqual(leerEstadisticas(almacen),
    { totalScore: 80, casesSolved: 1, accuracy: [100], resueltos: [] });
});

test('registrar una resolución es idempotente y conserva otros campos', () => {
  const almacen = crearAlmacen();
  almacen.setItem('mondragon_save', '{"totalScore":80,"casesSolved":1,"accuracy":[100],"extra":"x"}');
  registrarResolucion(almacen, { casoId: 'a', puntaje: 90, precision: 75 });
  registrarResolucion(almacen, { casoId: 'a', puntaje: 90, precision: 75 });
  assert.deepStrictEqual(JSON.parse(almacen.getItem('mondragon_save')), {
    totalScore: 170, casesSolved: 2, accuracy: [100, 75], extra: 'x', resueltos: ['a'],
  });
});

test('puntaje y precisión', () => {
  const estado = crearEstado(caso);
  assert.deepStrictEqual(calcularResultado(estado, caso), { puntaje: 100, precision: 100 });
  estado.ayudas = ['X1:suave', 'X1:directa', 'X2:suave'];
  estado.erroresTotales = 2;
  assert.deepStrictEqual(calcularResultado(estado, caso), { puntaje: 77, precision: 75 });
  estado.erroresTotales = 40;
  assert.equal(calcularResultado(estado, caso).puntaje, 0);
});

test('preferencias: por defecto, ida y vuelta, límites y JSON roto', () => {
  const porDefecto = { version: 1, silencio: false, volumen: 0.5, modo: 'guiado' };
  const almacen = crearAlmacen();
  assert.deepStrictEqual(leerPreferencias(almacen), porDefecto);
  guardarPreferencias(almacen, { silencio: true });
  guardarPreferencias(almacen, { volumen: 0.2 });
  assert.deepStrictEqual(leerPreferencias(almacen), { version: 1, silencio: true, volumen: 0.2, modo: 'guiado' });
  assert.equal(guardarPreferencias(almacen, { volumen: 7 }).volumen, 1);
  assert.equal(guardarPreferencias(almacen, { volumen: -1 }).volumen, 0);
  almacen.setItem('mondragon.preferencias', '{roto');
  assert.deepStrictEqual(leerPreferencias(almacen), porDefecto);
});

test('reiniciar la partida no toca preferencias ni estadísticas', () => {
  const almacen = crearAlmacen();
  guardarPreferencias(almacen, { silencio: true, volumen: 0.3, modo: 'detective' });
  registrarResolucion(almacen, { casoId: 'a', puntaje: 1, precision: 1 });
  const antes = almacen.getItem('mondragon_save');

  const partida = crearPartida({ caso, almacen, semilla: 5 });
  partida.ejecutar('verTema', 'ESC-01');
  partida.reiniciar();

  assert.equal(almacen.getItem(CLAVE), null);
  assert.deepStrictEqual(partida.estado.vistos, []);
  assert.equal(almacen.getItem('mondragon_save'), antes);
  assert.deepStrictEqual(leerPreferencias(almacen), { version: 1, silencio: true, volumen: 0.3, modo: 'detective' });
});

test('un almacén que siempre lanza no rompe nada', (t) => {
  t.mock.method(console, 'warn', () => {});
  const almacen = crearAlmacen({ fallar: true });
  assert.equal(guardarPartida(almacen, crearEstado(caso)), false);
  assert.deepStrictEqual(cargarPartida(almacen, caso), { estado: null, aviso: null });
  assert.doesNotThrow(() => borrarPartida(almacen, caso.id));

  const partida = crearPartida({ caso, almacen, semilla: 5 });
  assert.equal(partida.restaurada, false);
  assert.equal(partida.ejecutar('verTema', 'ESC-01').tipo, 'respuesta');
  assert.deepStrictEqual(partida.estado.pistas, ['P01']);
  assert.doesNotThrow(() => partida.reiniciar());
  assert.equal(leerPreferencias(almacen).volumen, 0.5);
  assert.equal(guardarPreferencias(almacen, { volumen: 1 }).volumen, 1);
  assert.equal(leerEstadisticas(almacen).casesSolved, 0);
});
