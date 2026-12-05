import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  barajar, crearEstado, escribirNotas, prepararCaso, reintentarReconstruccion, responderPaso,
  simular, vistaAcusacion,
} from '../src/engine/index.js';
import datos from '../src/data/caso-01/index.js';

const caso = prepararCaso(datos);
const GANADORAS = [
  { opcion: 'C', piezas: ['P01', 'X7'] },
  { opcion: 'C', piezas: ['X6', 'X9', 'P14'] },
  { declaracion: 'D08', pista: 'P13' },
  { opcion: 'D', piezas: ['P01', 'X8'] },
  { subrespuestas: ['B', 'A', 'B'], piezas: ['X3', 'X5', 'X6'] },
  { opcion: 'isabel' },
];

const investigado = () => simular(caso).estado;
function enPaso(n) {
  return GANADORAS.slice(0, n - 1).reduce((estado, respuesta) => {
    const salida = responderPaso(estado, caso, respuesta);
    assert.equal(salida.resultado.tipo, 'aceptado');
    return salida.estado;
  }, investigado());
}
const tipo = (estado, respuesta) => responderPaso(estado, caso, respuesta).resultado.tipo;

test('antes del capítulo IV no hay acusación', () => {
  const estado = crearEstado(caso, { semilla: 3 });
  assert.equal(vistaAcusacion(estado, caso).disponible, false);
  assert.equal(vistaAcusacion(estado, caso).paso, null);
  assert.equal(tipo(estado, GANADORAS[0]), 'invalida');
});

test('las pruebas van en ranuras exactas, sin sobrantes', () => {
  const estado = investigado();
  const con = (...piezas) => ({ opcion: 'C', piezas });
  assert.equal(tipo(estado, con('P01', 'X7')), 'aceptado');
  assert.equal(tipo(estado, con('X7', 'P01')), 'aceptado');
  for (const piezas of [['P01'], ['P01', 'X7', 'P02'], ['P01', 'X7', 'D01'], ['P01', 'P01'], ['P01', 'X1']]) {
    assert.equal(tipo(estado, con(...piezas)), 'rechazado', piezas.join());
  }
});

test('una deducción sin lograr no sirve como prueba', () => {
  const estado = investigado();
  estado.deducciones = estado.deducciones.filter((id) => id !== 'X7');
  assert.equal(tipo(estado, GANADORAS[0]), 'rechazado');
});

test('cada paso dice cuántas ranuras tiene, sin decir cuáles', () => {
  const ranuras = [1, 2, 3, 4, 5, 6].map((n) => vistaAcusacion(enPaso(n), caso).paso.ranuras ?? null);
  assert.deepStrictEqual(ranuras, [2, 3, null, 2, 3, null]);
});

test('P01 se exige en los pasos 1 y 4, y P14 en el 2', () => {
  const [uno, dos, , cuatro] = datos.acusacion.pasos;
  assert.ok(uno.exige.includes('P01') && cuatro.exige.includes('P01'));
  assert.ok(dos.exige.includes('P14'));
});

test('opción equivocada con las pruebas correctas', () => {
  const salida = responderPaso(investigado(), caso, { opcion: 'A', piezas: ['P01', 'X7'] });
  assert.equal(salida.resultado.tipo, 'rechazado');
  assert.equal(salida.resultado.objecion, datos.acusacion.pasos[0].objecion);
  assert.equal(salida.estado.acusacion.errores, 1);
});

test('una respuesta incompleta no cuenta como error', () => {
  const estado = investigado();
  for (const respuesta of [undefined, {}, { opcion: 'Z' }]) {
    const salida = responderPaso(estado, caso, respuesta);
    assert.equal(salida.resultado.tipo, 'invalida');
    assert.equal(salida.estado.erroresTotales, 0);
  }
});

test('paso 3: parejas válidas, mentiras menores y el resto', () => {
  const estado = enPaso(3);
  const paso = datos.acusacion.pasos[2];
  for (const [declaracion, pista] of paso.validas) {
    assert.equal(tipo(estado, { declaracion, pista }), 'aceptado', declaracion);
  }
  assert.equal(paso.validas.length, 5);
  const menor = responderPaso(estado, caso, { declaracion: 'D01', pista: 'P20' }).resultado;
  assert.equal(menor.objecion, paso.menores.objecion);
  const diploma = responderPaso(estado, caso, { declaracion: 'D12', pista: 'P17' }).resultado;
  assert.equal(diploma.tipo, 'rechazado');
  assert.equal(diploma.objecion, paso.menores.objecion);
});

test('paso 5: basta una subrespuesta mal para rechazar', () => {
  const salida = responderPaso(enPaso(5), caso, { ...GANADORAS[4], subrespuestas: ['B', 'A', 'A'] });
  assert.equal(salida.resultado.tipo, 'rechazado');
});

test('paso 6: un nombre equivocado recibe su objeción', () => {
  const salida = responderPaso(enPaso(6), caso, { opcion: 'beatriz' });
  assert.equal(salida.resultado.tipo, 'rechazado');
  assert.equal(salida.resultado.objecion, datos.acusacion.pasos[5].objecion);
  assert.ok(salida.resultado.objecion);
});

test('la secuencia correcta resuelve y entrega el desenlace', () => {
  const salida = responderPaso(enPaso(6), caso, GANADORAS[5]);
  assert.equal(salida.resultado.tipo, 'resuelto');
  assert.deepStrictEqual(salida.resultado.desenlace,
    { exito: datos.desenlace.exito, epilogo: datos.desenlace.epilogo });
  assert.equal(salida.estado.resuelto, true);
  assert.equal(vistaAcusacion(salida.estado, caso).paso, null);
  assert.equal(tipo(salida.estado, GANADORAS[5]), 'invalida');
});

test('los errores se acumulan entre pasos y el tercero cierra sin revelar nada', () => {
  let estado = investigado();
  const responder = (respuesta) => {
    const salida = responderPaso(estado, caso, respuesta);
    estado = salida.estado;
    return salida.resultado;
  };
  responder({ opcion: 'A', piezas: [] });
  responder(GANADORAS[0]);
  responder({ opcion: 'A', piezas: [] });
  responder(GANADORAS[1]);
  const ultimo = responder({ declaracion: 'D01', pista: 'P01' });

  assert.equal(ultimo.tipo, 'no-probado');
  assert.deepStrictEqual(ultimo.fracaso, datos.desenlace.fracaso);
  for (const texto of [JSON.stringify(ultimo), JSON.stringify(vistaAcusacion(estado, caso))]) {
    assert.ok(!texto.includes('Isabel'));
    for (const parrafo of datos.desenlace.exito) assert.ok(!texto.includes(parrafo));
  }
  assert.equal(tipo(estado, GANADORAS[2]), 'invalida');
});

test('reintentar vuelve al paso 1 y conserva lo investigado', () => {
  let estado = escribirNotas(investigado(), 'mis notas').estado;
  assert.equal(reintentarReconstruccion(estado, caso).resultado.tipo, 'invalida');
  for (let i = 0; i < 3; i += 1) estado = responderPaso(estado, caso, { opcion: 'A', piezas: [] }).estado;

  const salida = reintentarReconstruccion(estado, caso);
  assert.equal(salida.resultado.tipo, 'reiniciada');
  const nuevo = salida.estado;
  assert.equal(nuevo.acusacion.estado, 'en-curso');
  assert.equal(nuevo.acusacion.paso, 1);
  assert.equal(nuevo.acusacion.errores, 0);
  assert.deepStrictEqual(nuevo.acusacion.fijados, []);
  assert.equal(nuevo.acusacion.intentos, 2);
  assert.notEqual(nuevo.acusacion.semilla, estado.acusacion.semilla);
  assert.equal(nuevo.erroresTotales, 3);
  for (const clave of ['pistas', 'declaraciones', 'deducciones', 'vistos', 'notas']) {
    assert.deepStrictEqual(nuevo[clave], estado[clave], clave);
  }
});

test('la vista nunca lleva respuestas', () => {
  for (let n = 1; n <= 6; n += 1) {
    const vista = vistaAcusacion(enPaso(n), caso);
    assert.equal(vista.paso.n, n);
    assert.equal(vista.fijados.length, n - 1);
    assert.equal(vista.paso.admitePiezas, ['opcion', 'multiple'].includes(vista.paso.tipo));
    const texto = JSON.stringify(vista);
    for (const clave of ['correcta', 'exige', 'validas', 'menores']) assert.ok(!texto.includes(clave), clave);
  }
});

test('el orden depende de la semilla', () => {
  assert.deepStrictEqual(barajar([1, 2, 3, 4, 5], 42), barajar([1, 2, 3, 4, 5], 42));
  const ordenes = (semilla) => [1, 2, 3, 4, 5, 6].map((n) => {
    const estado = enPaso(n);
    estado.acusacion.semilla = semilla;
    const { paso } = vistaAcusacion(estado, caso);
    return JSON.stringify(paso.opciones ?? paso.subpreguntas ?? null);
  });
  assert.deepStrictEqual(ordenes(11), ordenes(11));
  assert.notDeepStrictEqual(ordenes(11), ordenes(987654));
});
