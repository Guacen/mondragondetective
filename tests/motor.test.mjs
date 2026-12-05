import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  avanzarCapitulo, confrontar, crearEstado, escribirNotas,
  gruposVisibles, indicadoresDe, notaPlanoVisible, pagarAyuda, pistasObtenidas, preguntasDe,
  prepararCaso, relacionar, simular, temasDe, verTema, vistaEscena,
} from '../src/engine/index.js';
import datos from '../src/data/caso-01/index.js';

const caso = prepararCaso(datos);
const ESCENA = ['ESC-01', 'ESC-02', 'ESC-03', 'ESC-04', 'ESC-05', 'ESC-06', 'ESC-07'];

function ver(estado, ...ids) {
  return ids.reduce((actual, id) => {
    const { estado: nuevo, resultado } = verTema(actual, caso, id);
    assert.equal(resultado.tipo, 'respuesta', id);
    return nuevo;
  }, estado);
}
const alCapitulo2 = () => avanzarCapitulo(ver(crearEstado(caso, { semilla: 7 }), ...ESCENA), caso).estado;
const todo = () => simular(caso).estado;
const con = (estado, cambios) => {
  const copia = structuredClone(estado);
  Object.assign(copia.confianza, cambios);
  return copia;
};
const listados = (estado, grupo) => temasDe(estado, caso, grupo).map((t) => t.id);
// Capítulo III con las piezas dadas y sin haber confrontado nada.
const careo = (piezas, confianza) => {
  const estado = crearEstado(caso, { semilla: 1 });
  estado.capitulo = 3;
  for (const id of piezas) estado[id.startsWith('D') ? 'declaraciones' : 'pistas'].push(id);
  Object.assign(estado.confianza, confianza);
  return estado;
};

test('las acciones no mutan el estado de entrada', () => {
  const inicial = crearEstado(caso, { semilla: 1 });
  const antes = JSON.stringify(inicial);
  verTema(inicial, caso, 'ESC-01');
  escribirNotas(inicial, 'x');
  pagarAyuda(inicial, caso, 'X1', 'suave');
  relacionar(inicial, caso, 'X1', ['P01', 'P02', 'P03']);
  avanzarCapitulo(inicial, caso);
  assert.equal(JSON.stringify(inicial), antes);
});

test('cerrado rehúsa solo lo que no anota nada y nada exige', () => {
  let estado = ver(alCapitulo2(), 'CLO-10', 'BEA-06');
  assert.equal(estado.confianza.beatriz, 'cerrado');

  const { estado: despues, resultado } = verTema(estado, caso, 'BEA-04');
  assert.equal(resultado.tipo, 'rehusa');
  assert.deepStrictEqual(resultado.bloques, [
    { tipo: 'dialogo', quien: 'Beatriz', texto: datos.grupos.find((g) => g.id === 'beatriz').rehuso },
  ]);
  assert.ok(!despues.vistos.includes('BEA-04'));
  assert.equal(verTema(estado, caso, 'BEA-05').resultado.tipo, 'rehusa');

  estado = ver(estado, 'BEA-01');
  assert.ok(estado.declaraciones.includes('D01'));
});

test('lo ya visto se puede releer aunque el personaje se cierre', () => {
  const estado = ver(alCapitulo2(), 'BEA-04', 'CLO-10', 'BEA-06');
  assert.equal(verTema(estado, caso, 'BEA-04').resultado.tipo, 'respuesta');
});

test('conf:-1 responde aun cerrado y se aplica una sola vez', () => {
  const base = ver(alCapitulo2(), 'CLO-10');
  const cerrada = verTema(con(base, { beatriz: 'cerrado' }), caso, 'BEA-06');
  assert.equal(cerrada.resultado.tipo, 'respuesta');
  assert.equal(cerrada.estado.confianza.beatriz, 'cerrado');

  const primera = verTema(base, caso, 'BEA-06');
  assert.deepStrictEqual(primera.resultado.confianza, { antes: 'cauto', despues: 'cerrado' });
  const segunda = verTema(con(primera.estado, { beatriz: 'abierto' }), caso, 'BEA-06');
  assert.equal(segunda.estado.confianza.beatriz, 'abierto');
  assert.deepStrictEqual(segunda.resultado.nuevos, { pistas: [], declaraciones: [] });
});

test('lo que abre otras puertas responde aunque estén cerrados', () => {
  const estado = alCapitulo2();
  assert.equal(verTema(con(estado, { isabel: 'cerrado' }), caso, 'ISA-01').resultado.tipo, 'respuesta');
  assert.equal(verTema(con(estado, { carmen: 'cerrado' }), caso, 'CAR-03').resultado.tipo, 'respuesta');
});

test('un tema fuera de alcance es inválido', () => {
  const estado = crearEstado(caso, { semilla: 1 });
  assert.equal(verTema(estado, caso, 'ESC-07').resultado.tipo, 'invalida');
  assert.equal(verTema(estado, caso, 'CLO-01').resultado.tipo, 'invalida');
  assert.equal(verTema(estado, caso, 'no-existe').resultado.tipo, 'invalida');
  assert.equal(verTema(careo(['D01', 'P20']), caso, 'CF-BEA-1').resultado.tipo, 'invalida');
});

test('confrontación acertada, repetida y fallida', () => {
  const estado = careo(['D01', 'P20', 'P01'], { beatriz: 'cauto' });

  const acierto = confrontar(estado, caso, 'beatriz', ['P20', 'D01']);
  assert.equal(acierto.resultado.tipo, 'acierto');
  assert.equal(acierto.resultado.temaId, 'CF-BEA-1');
  assert.deepStrictEqual(acierto.resultado.nuevos.declaraciones, ['D14']);
  assert.deepStrictEqual(acierto.resultado.confianza, { antes: 'cauto', despues: 'abierto' });

  const repetida = confrontar(acierto.estado, caso, 'beatriz', ['D01', 'P20']);
  assert.equal(repetida.resultado.tipo, 'repetida');
  assert.ok(repetida.resultado.bloques.length);
  assert.deepStrictEqual(repetida.estado, acierto.estado);

  const fallo = confrontar(acierto.estado, caso, 'beatriz', ['D01', 'P01']);
  assert.equal(fallo.resultado.tipo, 'fallo');
  assert.equal(fallo.estado.confianza.beatriz, 'cauto');
  assert.deepStrictEqual(fallo.resultado.bloques, datos.grupos.find((g) => g.id === 'beatriz').fallo.bloques);
});

test('la confianza tiene piso y techo, y confrontar responde estando cerrado', () => {
  const abajo = confrontar(careo(['D01', 'P01'], { beatriz: 'cerrado' }), caso, 'beatriz', ['D01', 'P01']);
  assert.equal(abajo.estado.confianza.beatriz, 'cerrado');
  const arriba = confrontar(careo(['D01', 'P20'], { beatriz: 'abierto' }), caso, 'beatriz', ['D01', 'P20']);
  assert.equal(arriba.estado.confianza.beatriz, 'abierto');
  const cerrada = confrontar(careo(['D01', 'P20'], { beatriz: 'cerrado' }), caso, 'beatriz', ['D01', 'P20']);
  assert.equal(cerrada.resultado.tipo, 'acierto');
  assert.equal(cerrada.estado.confianza.beatriz, 'cauto');
});

test('confrontaciones inválidas', () => {
  const estado = careo(['D01', 'P20'], {});
  for (const [grupo, piezas] of [
    ['beatriz', ['D01']], ['beatriz', ['D01', 'D01']], ['beatriz', ['D01', 'P02']],
    ['beatriz', ['D01', 'P20', 'P20']], ['clodomiro', ['D01', 'P20']], ['escena', ['D01', 'P20']],
  ]) {
    assert.equal(confrontar(estado, caso, grupo, piezas).resultado.tipo, 'invalida', `${grupo} ${piezas}`);
  }
});

test('confrontar antes de su capítulo no tiene efecto', () => {
  const estado = ver(alCapitulo2(), 'BEA-01', 'BEA-02');
  const salida = confrontar(estado, caso, 'beatriz', ['D01', 'P20']);
  assert.equal(salida.resultado.tipo, 'no-disponible');
  assert.deepStrictEqual(salida.resultado.bloques, []);
  assert.deepStrictEqual(salida.estado, estado);
});

test('«Mostrar una prueba» aparece desde el capítulo III y nunca para quien no tiene careos', () => {
  const capitulo2 = gruposVisibles(alCapitulo2(), caso);
  assert.ok(capitulo2.every((g) => !g.puedeConfrontar));
  const final = Object.fromEntries(gruposVisibles(todo(), caso).map((g) => [g.id, g]));
  assert.equal(final.beatriz.puedeConfrontar, true);
  assert.equal(final.clodomiro.puedeConfrontar, false);
  assert.equal(final.marulanda.confianza, null);
});

test('solo:abierto se oculta salvo con el personaje abierto', () => {
  const estado = careo([], { beatriz: 'cauto' });
  assert.ok(!listados(estado, 'beatriz').includes('BEA-07'));
  assert.ok(listados(con(estado, { beatriz: 'abierto' }), 'beatriz').includes('BEA-07'));
  const visto = ver(con(estado, { beatriz: 'abierto' }), 'BEA-07');
  assert.ok(listados(con(visto, { beatriz: 'cerrado' }), 'beatriz').includes('BEA-07'));
});

test('una confrontación de una sola pieza es una pregunta y nunca se rehúsa', () => {
  assert.ok(!listados(careo([], {}), 'lorenzo').includes('CF-LOR-2'));
  const estado = careo(['P23'], { lorenzo: 'cerrado' });
  assert.ok(listados(estado, 'lorenzo').includes('CF-LOR-2'));
  const salida = verTema(estado, caso, 'CF-LOR-2');
  assert.equal(salida.resultado.tipo, 'respuesta');
  assert.equal(salida.estado.confianza.lorenzo, 'cerrado');
});

test('capítulo bloqueado sin detalles y temas anteriores disponibles al final', () => {
  const bloqueado = avanzarCapitulo(crearEstado(caso, { semilla: 1 }), caso);
  assert.deepStrictEqual(bloqueado.resultado, { tipo: 'bloqueado', texto: datos.textos.capituloBloqueado });
  assert.equal(bloqueado.estado.capitulo, 1);

  const final = todo();
  assert.ok(listados(final, 'escena').includes('ESC-01'));
  assert.ok(listados(final, 'registros').includes('REG-01'));
  assert.equal(avanzarCapitulo(final, caso).resultado.tipo, 'ultimo');
});

test('al avanzar llegan el cierre anterior y la nueva apertura', () => {
  const salida = avanzarCapitulo(ver(crearEstado(caso, { semilla: 1 }), ...ESCENA), caso);
  assert.equal(salida.resultado.tipo, 'avanza');
  assert.equal(salida.resultado.capitulo, 2);
  assert.deepStrictEqual(salida.resultado.cierre, datos.capitulos[0].cierre);
  assert.deepStrictEqual(salida.resultado.apertura, datos.capitulos[1].apertura);
  assert.deepStrictEqual(
    pistasObtenidas(salida.estado, caso).map((p) => p.id),
    ['P01', 'P02', 'P03', 'P04', 'P05', 'P06', 'P07'],
  );
});

const abiertas = (estado) => preguntasDe(estado, caso).map((p) => p.id);

test('una pregunta aparece con su primera pieza y no delata las demás', () => {
  assert.deepStrictEqual(preguntasDe(crearEstado(caso), caso), []);
  assert.deepStrictEqual(abiertas(careo(['P03'], {})), ['X1']);
  assert.deepStrictEqual(abiertas(careo(['D15'], {})), ['X4']);

  const [x1] = preguntasDe(careo(['P03'], {}), caso);
  assert.equal(x1.pregunta, '«¿A qué hora murió don Augusto?»');
  assert.equal(x1.ranuras, 3);
  assert.equal(x1.resuelta, false);
  assert.equal(x1.piezas, null);
  assert.equal(x1.conclusion, null);
  const texto = JSON.stringify(x1);
  for (const oculto of ['P07', 'P10', datos.deducciones[0].conclusion, datos.deducciones[0].ayudas.suave]) {
    assert.ok(!texto.includes(oculto), oculto);
  }
});

test('las ranuras de cada pregunta son las aprobadas', () => {
  assert.deepStrictEqual(Object.fromEntries(datos.deducciones.map((d) => [d.id, d.piezas.join(' ')])), {
    X1: 'P03 P07 P10', X2: 'P04 P08', X3: 'P18 P20 P21', X4: 'P22 D15', X5: 'D13 P15',
    X6: 'P11 P16', X7: 'P02 P08 P10', X8: 'P05 P12 P17', X9: 'P06 P09 P13',
  });
});

test('probar una pregunta dice cuántas encajan, no cuáles', () => {
  const estado = careo(['P03', 'P07', 'P10', 'P01', 'P02'], {});
  assert.deepStrictEqual(relacionar(estado, caso, 'X1', ['P03', 'P07', 'P01']).resultado,
    { tipo: 'no-casan', id: 'X1', encajan: 2, de: 3, texto: datos.deduccionFallida });
  assert.equal(relacionar(estado, caso, 'X1', ['P01', 'P02', 'P03']).resultado.encajan, 1);

  const primera = relacionar(estado, caso, 'X1', ['P10', 'P03', 'P07']);
  assert.deepStrictEqual(primera.resultado,
    { tipo: 'deduccion', id: 'X1', conclusion: datos.deducciones[0].conclusion });
  assert.equal(relacionar(primera.estado, caso, 'X1', ['P03', 'P07', 'P10']).resultado.tipo, 'repetida');
  assert.deepStrictEqual(preguntasDe(primera.estado, caso).find((p) => p.id === 'X1').piezas,
    ['P03', 'P07', 'P10']);

  for (const piezas of [
    ['P03', 'P07'], ['P03', 'P07', 'P10', 'P01'], ['P03', 'P03', 'P07'], ['P03', 'P07', 'P08'], [],
  ]) {
    assert.equal(relacionar(estado, caso, 'X1', piezas).resultado.tipo, 'invalida', piezas.join());
  }
  assert.equal(relacionar(estado, caso, 'X4', ['P03', 'P07']).resultado.tipo, 'invalida');
  assert.equal(relacionar(estado, caso, 'X99', ['P03', 'P07']).resultado.tipo, 'invalida');
});

test('ayudas por pregunta: la directa exige la suave y cada una se paga una vez', () => {
  let estado = careo(['P03', 'P04'], {});
  const x1 = datos.deducciones[0];
  const pagar = (id, nivel) => {
    const salida = pagarAyuda(estado, caso, id, nivel);
    estado = salida.estado;
    return salida.resultado;
  };
  assert.equal(pagar('X1', 'directa').tipo, 'falta-suave');
  assert.deepStrictEqual(pagar('X1', 'suave'), { tipo: 'pagada', texto: x1.ayudas.suave });
  assert.equal(pagar('X1', 'suave').tipo, 'ya-pagada');
  assert.deepStrictEqual(pagar('X1', 'directa'), { tipo: 'pagada', texto: x1.ayudas.directa });
  assert.equal(pagar('X1', 'otra').tipo, 'no-disponible');
  assert.equal(pagar('X9', 'suave').tipo, 'no-disponible');
  assert.equal(pagar('X2', 'suave').tipo, 'pagada');
  assert.deepStrictEqual(estado.ayudas, ['X1:suave', 'X1:directa', 'X2:suave']);

  const vista = preguntasDe(estado, caso).find((p) => p.id === 'X2').ayudas;
  assert.deepStrictEqual(vista.suave, { pagada: true, disponible: false, texto: datos.deducciones[1].ayudas.suave });
  assert.deepStrictEqual(vista.directa, { pagada: false, disponible: true, texto: null });
});

test('no hay límite de ayudas y una pregunta resuelta ya no las vende', () => {
  let estado = simular(caso).estado;
  assert.equal(pagarAyuda(estado, caso, 'X1', 'suave').resultado.tipo, 'no-disponible');
  estado.deducciones = [];
  for (const { id } of datos.deducciones) {
    for (const nivel of ['suave', 'directa']) {
      const salida = pagarAyuda(estado, caso, id, nivel);
      assert.equal(salida.resultado.tipo, 'pagada', `${id} ${nivel}`);
      estado = salida.estado;
    }
  }
  assert.equal(estado.ayudas.length, 18);
});

test('indicadores: dos booleanos y ninguna cifra', () => {
  const inicial = gruposVisibles(crearEstado(caso), caso);
  assert.ok(inicial.every((g) => g.novedad === true && g.careo === false));

  const listo = careo(['D01', 'P20'], {});
  assert.deepStrictEqual(indicadoresDe(listo, caso, 'beatriz'), { novedad: true, careo: true });
  assert.equal(indicadoresDe(careo(['D01'], {}), caso, 'beatriz').careo, false);
  assert.equal(indicadoresDe({ ...listo, capitulo: 2 }, caso, 'beatriz').careo, false);
  assert.equal(indicadoresDe(confrontar(listo, caso, 'beatriz', ['D01', 'P20']).estado, caso, 'beatriz').careo, false);

  for (const g of gruposVisibles(todo(), caso)) {
    assert.deepStrictEqual([g.novedad, g.careo], [false, false], g.id);
  }
});

test('biblioteca tocable: solo las zonas que ya se pueden examinar, con su visto', () => {
  const inicial = vistaEscena(crearEstado(caso), caso);
  assert.deepStrictEqual(inicial.map((z) => z.id), ESCENA.slice(0, 6));
  assert.deepStrictEqual(inicial[0], { id: 'ESC-01', titulo: 'Las manos', visto: false, x: 52, y: 85, w: 20, h: 11 });
  const despues = vistaEscena(ver(crearEstado(caso), 'ESC-03'), caso);
  assert.equal(despues.length, 7);
  assert.equal(despues.find((z) => z.id === 'ESC-03').visto, true);
});

test('la nota del plano aparece solo tras preguntar por la sala', () => {
  const estado = alCapitulo2();
  assert.equal(notaPlanoVisible(estado, caso), false);
  assert.equal(notaPlanoVisible(ver(estado, 'CAR-03'), caso), true);
});
