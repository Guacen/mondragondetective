import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  avanzarCapitulo, confrontar, crearEstado, guardarPreferencias, leerPreferencias, objetivosDe,
  piezasOfrecidas, prepararCaso, relacionar, responderPaso, siguienteObjetivo, simular, validarCaso,
  verTema,
} from '../src/engine/index.js';
import datos from '../src/data/caso-01/index.js';
import { crearAlmacen } from './apoyo/almacen-falso.mjs';

const caso = prepararCaso(datos);
const completa = () => simular(caso).estado;
const enCapitulo = (n, ...vistos) => {
  const estado = crearEstado(caso, { semilla: 4 });
  estado.capitulo = n;
  for (const id of vistos) estado[id.startsWith('D') ? 'declaraciones' : id.startsWith('P') ? 'pistas' : 'vistos'].push(id);
  return estado;
};
const hechos = (estado) => objetivosDe(estado, caso).map((o) => o.hecho);
const ids = (lista) => lista.map((p) => p.id);

// ── Objetivos ────────────────────────────────────────────────

test('objetivos: textos y forma por capítulo', () => {
  const vista = (n) => objetivosDe(enCapitulo(n), caso);
  assert.deepStrictEqual(vista(1).map((o) => o.texto), [
    'Mira con calma la biblioteca.',
    'Pregúntale al médico forense a qué hora murió.',
  ]);
  assert.equal(vista(2).length, 3);
  assert.equal(vista(3).length, 3);
  assert.deepStrictEqual(vista(4).map((o) => o.texto), [
    'Resuelve seis preguntas de la libreta.',
    'Cuando estés listo, presenta tu acusación.',
  ]);
  assert.deepStrictEqual(Object.keys(vista(1)[0]), ['id', 'capitulo', 'texto', 'hecho']);
  assert.ok(vista(3).every((o) => o.capitulo === 3 && o.hecho === false));
});

test('objetivos: capítulo 1 sigue lo visto en la biblioteca', () => {
  const sin = enCapitulo(1);
  assert.deepStrictEqual(hechos(sin), [false, false]);
  assert.equal(siguienteObjetivo(sin, caso).texto, 'Mira con calma la biblioteca.');

  const casi = enCapitulo(1, 'ESC-01', 'ESC-02', 'ESC-03', 'ESC-04', 'ESC-05');
  assert.deepStrictEqual(hechos(casi), [false, false]);
  const seis = enCapitulo(1, 'ESC-01', 'ESC-02', 'ESC-03', 'ESC-04', 'ESC-05', 'ESC-06');
  assert.deepStrictEqual(hechos(seis), [true, false]);
  assert.equal(siguienteObjetivo(seis, caso).texto, 'Pregúntale al médico forense a qué hora murió.');
  const todo = enCapitulo(1, 'ESC-01', 'ESC-02', 'ESC-03', 'ESC-04', 'ESC-05', 'ESC-06', 'ESC-07');
  assert.deepStrictEqual(hechos(todo), [true, true]);
  assert.equal(siguienteObjetivo(todo, caso), null);
});

test('objetivos: capítulo 2 pide un tema de cada grupo, P18 y las cinco declaraciones', () => {
  const cinco = ['clodomiro', 'beatriz', 'lorenzo', 'isabel', 'rodrigo']
    .map((g) => datos.temas.find((t) => t.grupo === g && t.tipo === 'tema').id);
  assert.deepStrictEqual(hechos(enCapitulo(2, ...cinco)), [false, false, false]);
  const carmen = datos.temas.find((t) => t.grupo === 'carmen' && t.tipo === 'tema').id;
  assert.deepStrictEqual(hechos(enCapitulo(2, ...cinco, carmen)), [true, false, false]);
  // Un careo no cuenta como «escuchar» si es de otro grupo ya cubierto; solo importan los seis grupos.
  assert.deepStrictEqual(hechos(enCapitulo(2, 'P18')), [false, true, false]);
  assert.deepStrictEqual(hechos(enCapitulo(2, 'D01', 'D04', 'D05', 'D06')), [false, false, false]);
  assert.deepStrictEqual(hechos(enCapitulo(2, 'D01', 'D04', 'D05', 'D06', 'D11')), [false, false, true]);
});

test('objetivos: capítulo 3 con registros, careos y preguntas', () => {
  assert.deepStrictEqual(hechos(enCapitulo(3, 'REG-01', 'REG-02')), [false, false, false]);
  const reg = enCapitulo(3, 'REG-01', 'REG-02', 'REG-03');
  assert.deepStrictEqual(hechos(reg), [true, false, false]);

  const careo = datos.temas.find((t) => t.tipo === 'confrontacion');
  assert.deepStrictEqual(hechos(enCapitulo(3, careo.id)), [false, true, false]);

  const tres = enCapitulo(3);
  tres.deducciones = ['X1', 'X2'];
  assert.deepStrictEqual(hechos(tres), [false, false, false]);
  tres.deducciones.push('X3');
  assert.deepStrictEqual(hechos(tres), [false, false, true]);
});

test('objetivos: capítulo 4 con seis preguntas y la acusación', () => {
  const estado = enCapitulo(4);
  estado.deducciones = ['X1', 'X2', 'X3', 'X4', 'X5'];
  assert.deepStrictEqual(hechos(estado), [false, false]);
  estado.deducciones.push('X6');
  assert.deepStrictEqual(hechos(estado), [true, false]);

  const lista = completa();
  assert.equal(lista.capitulo, 4);
  assert.deepStrictEqual(hechos(lista), [true, false]);
  assert.equal(siguienteObjetivo(lista, caso).texto, 'Cuando estés listo, presenta tu acusación.');
  const tras = responderPaso(lista, caso, { opcion: 'C', piezas: ['P01', 'X7'] });
  assert.equal(tras.resultado.tipo, 'aceptado');
  assert.deepStrictEqual(hechos(tras.estado), [true, true]);
  assert.equal(siguienteObjetivo(tras.estado, caso), null);
  // Un paso rechazado también cuenta como defendido.
  const mal = responderPaso(lista, caso, { opcion: 'A', piezas: [] });
  assert.deepStrictEqual(hechos(mal.estado), [true, true]);
});

test('objetivos: un careo visto cuenta para el capítulo 3 y no muta el estado', () => {
  const careo = datos.temas.find((t) => t.modo === 'prueba' && t.cap <= 3);
  const base = enCapitulo(3);
  for (const id of careo.pide) base[id.startsWith('D') ? 'declaraciones' : 'pistas'].push(id);
  const antes = JSON.stringify(base);
  const { estado, resultado } = confrontar(base, caso, careo.grupo, careo.pide);
  assert.equal(resultado.tipo, 'acierto');
  assert.equal(hechos(estado)[1], true);
  objetivosDe(base, caso);
  siguienteObjetivo(base, caso);
  assert.equal(JSON.stringify(base), antes);
});

test('objetivos: solo salen los del capítulo actual al avanzar', () => {
  let estado = enCapitulo(1, 'ESC-01', 'ESC-02', 'ESC-03', 'ESC-04', 'ESC-05', 'ESC-06', 'ESC-07');
  const antes = new Set(objetivosDe(estado, caso).map((o) => o.id));
  estado = avanzarCapitulo(estado, caso).estado;
  assert.equal(estado.capitulo, 2);
  assert.ok(objetivosDe(estado, caso).every((o) => o.capitulo === 2 && !antes.has(o.id)));
});

// ── Bandeja ──────────────────────────────────────────────────

const LISTAS_PREGUNTAS = {
  X1: 'P03 P07 P10 P02 P04 P08', X2: 'P04 P08 P03 P10 P21 P18', X3: 'P18 P20 P21 P19 P22 P04',
  X4: 'P22 D15 P18 D14 P20 D01', X5: 'D13 P15 P16 P11 D02 P01', X6: 'P11 P16 P15 P01 P12 P17',
  X7: 'P02 P08 P10 P03 P01 P11', X8: 'P05 P12 P17 P01 P23 P06', X9: 'P06 P09 P13 P05 P12 P14',
};
const LISTAS_PASOS = {
  1: 'P01 X7 X1 P02 P10 X2', 2: 'X6 X9 P14 X7 P16 P13', 4: 'P01 X8 X1 P12 P05 X6', 5: 'X3 X5 X6 X4 X2 P15',
};
const conjunto = (texto) => texto.split(' ').sort();

test('bandeja: las listas del caso son las acordadas y de seis piezas', () => {
  for (const [id, texto] of Object.entries(LISTAS_PREGUNTAS)) {
    assert.deepStrictEqual([...datos.bandeja.preguntas[id]].sort(), conjunto(texto), id);
    assert.equal(datos.bandeja.preguntas[id].length, 6);
  }
  for (const [n, texto] of Object.entries(LISTAS_PASOS)) {
    assert.deepStrictEqual([...datos.bandeja.pasos[n]].sort(), conjunto(texto), `paso ${n}`);
  }
  assert.deepStrictEqual([...datos.bandeja.pasos[3].declaraciones].sort(), conjunto('D01 D07 D08 D09 D10 D11'));
  assert.deepStrictEqual([...datos.bandeja.pasos[3].pistas].sort(), conjunto('P05 P12 P13 P14 P19 P20'));
});

test('bandeja guiado: solo candidatas que el jugador ya tiene, con su tipo', () => {
  const estado = enCapitulo(3, 'P03', 'P07', 'P01', 'P23', 'D01');
  const ofrecidas = piezasOfrecidas(estado, caso, 'pregunta', 'X1', 'guiado');
  assert.deepStrictEqual(ids(ofrecidas).sort(), ['P03', 'P07']);
  assert.ok(ofrecidas.every((p) => p.tipo === 'pista'));
  // P01 y P23 no son candidatas de X1 y D01 no es de X1.
  const conD15 = enCapitulo(3, 'P22', 'D15', 'D01', 'P01');
  const x4 = piezasOfrecidas(conD15, caso, 'pregunta', 'X4', 'guiado');
  assert.deepStrictEqual(ids(x4).sort(), ['D01', 'D15', 'P22']);
  assert.deepStrictEqual(x4.filter((p) => p.tipo === 'declaracion').map((p) => p.id).sort(), ['D01', 'D15']);
  // Es el modo por defecto.
  assert.deepStrictEqual(piezasOfrecidas(estado, caso, 'pregunta', 'X1'), ofrecidas);
});

test('bandeja detective: todo lo que tiene del tipo que admite la ranura', () => {
  const estado = enCapitulo(3, 'P03', 'P07', 'P01', 'P23', 'D01');
  estado.deducciones.push('X7');
  const libreta = piezasOfrecidas(estado, caso, 'pregunta', 'X1', 'detective');
  assert.deepStrictEqual(ids(libreta).sort(), ['D01', 'P01', 'P03', 'P07', 'P23']);

  const paso1 = piezasOfrecidas(estado, caso, 'acusacion', 1, 'detective');
  assert.deepStrictEqual(ids(paso1).sort(), ['P01', 'P03', 'P07', 'P23', 'X7']);
  const guiado1 = piezasOfrecidas(estado, caso, 'acusacion', 1, 'guiado');
  assert.deepStrictEqual(ids(guiado1).sort(), ['P01', 'X7']);

  const paso3 = piezasOfrecidas(estado, caso, 'acusacion', 3, 'detective');
  assert.deepStrictEqual(ids(paso3).sort(), ['D01', 'P01', 'P03', 'P07', 'P23']);
});

test('bandeja: paso 3 ofrece declaraciones y pistas; el paso del nombre y lo oculto, nada', () => {
  const estado = completa();
  const paso3 = piezasOfrecidas(estado, caso, 'acusacion', 3, 'guiado');
  assert.equal(paso3.length, 12);
  assert.deepStrictEqual(ids(paso3.filter((p) => p.tipo === 'declaracion')).sort(),
    conjunto('D01 D07 D08 D09 D10 D11'));
  assert.deepStrictEqual(ids(paso3.filter((p) => p.tipo === 'pista')).sort(),
    conjunto('P05 P12 P13 P14 P19 P20'));
  assert.deepStrictEqual(piezasOfrecidas(estado, caso, 'acusacion', 6, 'detective'), []);
  assert.deepStrictEqual(piezasOfrecidas(estado, caso, 'acusacion', 99), []);
  assert.deepStrictEqual(piezasOfrecidas(estado, caso, 'otro', 'X1'), []);
  // Una pregunta aún no visible no ofrece nada.
  assert.deepStrictEqual(piezasOfrecidas(enCapitulo(1), caso, 'pregunta', 'X1', 'detective'), []);
});

test('bandeja: orden estable, sin delatar la solución y sin mutar el estado', () => {
  const estado = completa();
  const antes = JSON.stringify(estado);
  const a = ids(piezasOfrecidas(estado, caso, 'pregunta', 'X7'));
  assert.deepStrictEqual(a, ids(piezasOfrecidas(estado, caso, 'pregunta', 'X7')));
  assert.equal(a.length, 6);
  assert.notDeepEqual(a.slice(0, 3), ['P02', 'P08', 'P10']);
  // Al ganar piezas no se reordenan las que ya estaban.
  const parcial = structuredClone(estado);
  parcial.pistas = parcial.pistas.filter((id) => id !== a[0]);
  assert.deepStrictEqual(ids(piezasOfrecidas(parcial, caso, 'pregunta', 'X7')), a.slice(1));
  assert.equal(JSON.stringify(estado), antes);
});

test('bandeja: el modo no cambia las reglas ni lo que se puede resolver', () => {
  const estado = completa();
  for (const d of caso.deducciones) {
    const guiado = ids(piezasOfrecidas(estado, caso, 'pregunta', d.id, 'guiado'));
    for (const id of d.piezas) assert.ok(guiado.includes(id), `${d.id} guiado sin ${id}`);
    const detective = ids(piezasOfrecidas(estado, caso, 'pregunta', d.id, 'detective'));
    for (const id of guiado) assert.ok(detective.includes(id));
    assert.equal(relacionar(estado, caso, d.id, d.piezas).resultado.tipo, 'repetida');
  }
  // La acusación se resuelve igual con las piezas de la bandeja guiada.
  for (const paso of caso.acusacion.pasos.filter((p) => p.exige?.length)) {
    const guiado = ids(piezasOfrecidas(estado, caso, 'acusacion', paso.n, 'guiado'));
    for (const id of paso.exige) assert.ok(guiado.includes(id), `paso ${paso.n} sin ${id}`);
  }
});

// ── Preferencias ─────────────────────────────────────────────

test('preferencias: modo guiado por defecto, se guarda y valores raros vuelven a guiado', () => {
  const almacen = crearAlmacen();
  assert.equal(leerPreferencias(almacen).modo, 'guiado');
  assert.equal(guardarPreferencias(almacen, { modo: 'detective' }).modo, 'detective');
  assert.equal(leerPreferencias(almacen).modo, 'detective');
  // Cambiar el sonido no toca el modo.
  assert.equal(guardarPreferencias(almacen, { silencio: true }).modo, 'detective');
  for (const raro of ['experto', '', null, 7, undefined, {}, 'DETECTIVE']) {
    assert.equal(guardarPreferencias(almacen, { modo: raro }).modo, 'guiado', String(raro));
  }
  almacen.setItem('mondragon.preferencias', JSON.stringify({ modo: 'detective', volumen: 'x' }));
  assert.deepStrictEqual(leerPreferencias(almacen), {
    version: 1, silencio: false, volumen: 0.5, modo: 'detective',
  });
  almacen.setItem('mondragon.preferencias', '{roto');
  assert.equal(leerPreferencias(almacen).modo, 'guiado');
});

// ── Validador ────────────────────────────────────────────────

function errores(cambiar) {
  const copia = structuredClone(datos);
  cambiar(copia);
  return validarCaso(copia).errores;
}
const hay = (lista, patron) =>
  assert.ok(lista.some((e) => patron.test(e)), `Falta ${patron}. Hubo: ${lista.join(' | ')}`);

test('validador: el caso con bandeja y objetivos es válido', () => {
  assert.deepStrictEqual(validarCaso(datos).errores, []);
});

test('validador: falta una pieza necesaria en la bandeja', () => {
  hay(errores((d) => { d.bandeja.preguntas.X1 = ['P03', 'P07', 'P02', 'P04', 'P08', 'P11']; }),
    /bandeja X1: falta la pieza necesaria P10/);
  hay(errores((d) => { d.bandeja.pasos[2] = ['X6', 'X9', 'P01', 'X7', 'P16', 'P13']; }),
    /bandeja acusación 2: falta la pieza necesaria P14/);
  hay(errores((d) => { d.bandeja.pasos[3].pistas = ['P05', 'P12', 'P13', 'P19', 'P20', 'P22']; }),
    /bandeja acusación 3 pistas: falta la pieza necesaria P14/);
  hay(errores((d) => { delete d.bandeja.preguntas.X9; }), /bandeja X9: no tiene lista/);
});

test('validador: un señuelo de otro tipo rompe las reglas', () => {
  // Una deducción en una pregunta de la libreta, o una declaración en una ranura de la acusación.
  hay(errores((d) => { d.bandeja.preguntas.X2[5] = 'X1'; }), /bandeja X2: «X1»/);
  hay(errores((d) => { d.bandeja.pasos[1][5] = 'D01'; }), /bandeja acusación 1: «D01»/);
  hay(errores((d) => { d.bandeja.pasos[3].declaraciones[0] = 'P01'; }), /acusación 3 declaraciones: «P01»/);
  hay(errores((d) => { d.bandeja.preguntas.X3[5] = 'ZZZ'; }), /bandeja X3: «ZZZ»/);
});

test('validador: listas repetidas, sin señuelos o de preguntas inexistentes', () => {
  hay(errores((d) => { d.bandeja.preguntas.X1[5] = 'P03'; }), /bandeja X1: hay piezas repetidas/);
  hay(errores((d) => { d.bandeja.preguntas.X2 = ['P04', 'P08']; }), /bandeja X2: no ofrece señuelos/);
  hay(errores((d) => { d.bandeja.preguntas.X99 = ['P01', 'P02', 'P03']; }), /la pregunta «X99»/);
  hay(errores((d) => { d.bandeja.pasos[6] = ['P01', 'P02']; }), /acusación 6: el paso no lleva ranuras/);
});

test('validador: objetivos con referencias rotas o sin capítulo', () => {
  hay(errores((d) => { d.objetivos[0].cuando.ids.push('ZZZ'); }), /objetivo O1-1: «ZZZ» no existe/);
  hay(errores((d) => { d.objetivos[2].cuando.grupos.push('nadie'); }), /el grupo «nadie» no existe/);
  hay(errores((d) => { d.objetivos = d.objetivos.filter((o) => o.capitulo !== 3); }),
    /Capítulo 3: no tiene objetivos/);
  hay(errores((d) => { d.objetivos.at(-2).cuando.minimo = 20; }), /pide más deducciones/);
});

test('el conversor lee objetivos y bandeja de la sección del doc 03', () => {
  assert.equal(datos.objetivos.length, 10);
  assert.deepStrictEqual(datos.objetivos.map((o) => o.id),
    ['O1-1', 'O1-2', 'O2-1', 'O2-2', 'O2-3', 'O3-1', 'O3-2', 'O3-3', 'O4-1', 'O4-2']);
  assert.deepStrictEqual(datos.objetivos.map((o) => o.cuando.tipo), [
    'tiene', 'tiene', 'uno-de-cada', 'tiene', 'tiene', 'tiene', 'algun-careo', 'deducciones',
    'deducciones', 'acusacion',
  ]);
});

test('objetivos: ver el tema de la escena marca el avance', () => {
  let estado = crearEstado(caso, { semilla: 2 });
  estado = verTema(verTema(estado, caso, 'ESC-03').estado, caso, 'ESC-07').estado;
  assert.deepStrictEqual(hechos(estado), [false, true]);
});
