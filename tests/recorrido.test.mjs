import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  leerEstadisticas, prepararCaso, claveGuardado, vistaAcusacion,
} from '../src/engine/index.js';
import { crearPartida } from '../src/app/partida.js';
import datos from '../src/data/caso-01/index.js';
import { crearAlmacen } from './apoyo/almacen-falso.mjs';

const caso = prepararCaso(datos);

const serie = (prefijo, desde, hasta) => Array.from(
  { length: hasta - desde + 1 },
  (_, i) => `${prefijo}-${String(desde + i).padStart(2, '0')}`,
);
const ver = (id) => ['verTema', id];
const careo = (grupo, ...piezas) => ['confrontar', grupo, piezas];
const unir = (...piezas) => ['relacionar', piezas];
const avanzar = ['avanzarCapitulo'];

const CAPITULO_1 = [...serie('ESC', 1, 7).map(ver), avanzar];
const CAPITULO_2 = [
  ...[
    ...serie('CLO', 1, 10), ...serie('BEA', 1, 5), 'BEA-06', ...serie('LOR', 1, 6),
    ...serie('ISA', 1, 8), ...serie('ROD', 1, 6), ...serie('CAR', 1, 6),
  ].map(ver),
  avanzar,
];
const CAPITULO_3 = [
  ...[...serie('REG', 1, 5), 'CLO-11', 'CLO-12'].map(ver),
  unir('P03', 'P07', 'P10'), // X1
  unir('P04', 'P08'), // X2
  unir('P18', 'P19', 'P20', 'P21'), // X3
  unir('D13', 'P15'), // X5
  unir('P11', 'P16'), // X6
  unir('P02', 'P08', 'P10'), // X7
  unir('P01', 'P05', 'P12', 'P17'), // X8
  unir('P06', 'P09', 'P13', 'P14'), // X9
  ...serie('MAR', 1, 3).map(ver),
  careo('beatriz', 'D01', 'P20'),
  careo('beatriz', 'D14', 'P18'),
  careo('beatriz', 'D03', 'P08'),
  careo('beatriz', 'D02', 'P15'),
  careo('lorenzo', 'D04', 'P09'),
  ver('CF-LOR-2'),
  ver('LOR-07'),
  careo('isabel', 'D07', 'P05'),
  careo('isabel', 'D08', 'P13'),
  careo('isabel', 'D09', 'P12'),
  careo('isabel', 'D10', 'P19'),
  careo('isabel', 'D11', 'P14'),
  careo('isabel', 'D12', 'P17'),
  careo('rodrigo', 'D05', 'P18'),
  careo('rodrigo', 'P22', 'D15'),
  ver('ROD-07'),
  careo('carmen', 'D06', 'P19'),
  ver('CAR-07'),
  unir('P22', 'D15'), // X4
  ver('BEA-07'),
  ver('ISA-09'),
  avanzar,
];
const ACUSACION = [
  { opcion: 'C', piezas: ['P01', 'P02', 'P10'] },
  { opcion: 'C', piezas: ['P08', 'P13', 'P14', 'P16'] },
  { declaracion: 'D08', pista: 'P13' },
  { opcion: 'D', piezas: ['P01', 'P12', 'P17'] },
  { subrespuestas: ['B', 'A', 'B'], piezas: ['P08', 'P11', 'P15', 'P18', 'P20'] },
  { opcion: 'isabel' },
];

const ESPERADO = {
  verTema: 'respuesta', confrontar: 'acierto', relacionar: 'deduccion', avanzarCapitulo: 'avanza',
};

function jugar(partida, pasos) {
  for (const [accion, ...args] of pasos) {
    const resultado = partida.ejecutar(accion, ...args);
    assert.equal(resultado.tipo, ESPERADO[accion], `${accion} ${JSON.stringify(args)}`);
  }
}

function crearNubeFalsa() {
  const nube = { guardados: 0, completados: [] };
  nube.guardar = () => { nube.guardados += 1; };
  nube.completar = (datosFinales) => { nube.completados.push(datosFinales); };
  return nube;
}

test('recorrido ganador, con recarga en mitad del capítulo III', () => {
  const almacen = crearAlmacen();
  let reloj = 1000;
  const ahora = () => { reloj += 1000; return reloj; };
  const nube = crearNubeFalsa();

  const primera = crearPartida({ caso, almacen, nube, semilla: 99, ahora });
  assert.equal(primera.restaurada, false);
  const avisos = [];
  primera.suscribir((aviso) => avisos.push(aviso.accion));
  jugar(primera, [...CAPITULO_1, ...CAPITULO_2, ...CAPITULO_3.slice(0, 15)]);
  assert.equal(avisos.length, CAPITULO_1.length + CAPITULO_2.length + 15);
  assert.equal(nube.guardados, avisos.length);

  const segunda = crearPartida({ caso, almacen, nube, ahora });
  assert.equal(segunda.restaurada, true);
  assert.equal(segunda.aviso, null);
  assert.deepStrictEqual(segunda.estado, primera.estado);
  assert.equal(segunda.estado.capitulo, 3);

  jugar(segunda, CAPITULO_3.slice(15));
  const investigado = segunda.estado;
  assert.equal(investigado.capitulo, 4);
  assert.equal(investigado.pistas.length, 23);
  assert.equal(investigado.declaraciones.length, 16);
  assert.equal(investigado.deducciones.length, 9);
  assert.equal(investigado.vistos.length, datos.temas.length);

  ACUSACION.forEach((respuesta, i) => {
    const resultado = segunda.ejecutar('responderPaso', respuesta);
    assert.equal(resultado.tipo, i < 5 ? 'aceptado' : 'resuelto', `paso ${i + 1}`);
  });
  assert.equal(segunda.ejecutar('responderPaso', ACUSACION[5]).tipo, 'invalida');

  assert.equal(segunda.estado.completadoRegistrado, true);
  const estadisticas = leerEstadisticas(almacen);
  assert.equal(estadisticas.casesSolved, 1);
  assert.equal(estadisticas.totalScore, 100);
  assert.deepStrictEqual(estadisticas.accuracy, [100]);
  assert.deepStrictEqual(estadisticas.resueltos, [caso.id]);

  assert.equal(nube.completados.length, 1);
  const [final] = nube.completados;
  assert.equal(final.puntaje, 100);
  assert.equal(final.ayudas, 0);
  assert.equal(final.pistas.length, 23);
  assert.equal(final.acusado, 'isabel');
  assert.ok(final.segundos > 0);

  const tercera = crearPartida({ caso, almacen, nube, ahora });
  assert.equal(tercera.estado.acusacion.estado, 'resuelto');
  assert.equal(tercera.ejecutar('responderPaso', ACUSACION[5]).tipo, 'invalida');
  assert.equal(nube.completados.length, 1);
});

test('recorrido fallido: no revela al culpable y conserva lo investigado', () => {
  const almacen = crearAlmacen();
  const previas = JSON.stringify({ totalScore: 40, casesSolved: 0, accuracy: [] });
  almacen.setItem('mondragon_save', previas);
  const nube = crearNubeFalsa();
  const partida = crearPartida({ caso, almacen, nube, semilla: 3 });
  jugar(partida, [...CAPITULO_1, ...CAPITULO_2, ...CAPITULO_3]);
  const investigado = partida.estado;

  const errada = { opcion: 'A', piezas: ['P01', 'P02', 'P10'] };
  const resultados = [1, 2, 3].map(() => partida.ejecutar('responderPaso', errada));
  assert.deepStrictEqual(resultados.map((r) => r.tipo), ['rechazado', 'rechazado', 'no-probado']);

  const culpable = datos.meta.personajes.isabel.nombre.split(' ')[0];
  for (const valor of [...resultados, vistaAcusacion(partida.estado, caso)]) {
    assert.ok(!JSON.stringify(valor).includes(culpable));
  }

  assert.equal(partida.ejecutar('reintentarReconstruccion').tipo, 'reiniciada');
  const reintento = partida.estado;
  assert.equal(reintento.acusacion.paso, 1);
  for (const clave of ['capitulo', 'pistas', 'declaraciones', 'deducciones', 'vistos', 'notas']) {
    assert.deepStrictEqual(reintento[clave], investigado[clave], clave);
  }

  partida.reiniciar();
  assert.equal(almacen.getItem(claveGuardado(caso.id)), null);
  assert.equal(partida.estado.capitulo, 1);
  assert.equal(almacen.getItem('mondragon_save'), previas);
  assert.equal(nube.completados.length, 0);
});

test('una nube o un suscriptor que fallan no detienen la partida', (t) => {
  t.mock.method(console, 'warn', () => {});
  const nube = { guardar() { throw new Error('sin red'); }, completar() { throw new Error('sin red'); } };
  const partida = crearPartida({ caso, almacen: crearAlmacen(), nube, semilla: 1 });
  partida.suscribir(() => { throw new Error('vista rota'); });
  assert.equal(partida.ejecutar('verTema', 'ESC-01').tipo, 'respuesta');
  assert.throws(() => partida.ejecutar('inventada'), /Acción desconocida/);
});
