import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearEstado, prepararCaso, simular, vistaReloj } from '../src/engine/index.js';
import datos from '../src/data/caso-01/index.js';

const caso = prepararCaso(datos);
const PERSONAS = Object.keys(datos.meta.personajes);
const CAJON = { P: 'pistas', D: 'declaraciones', X: 'deducciones' };

// Estado con exactamente lo que se pasa: temas, pistas, declaraciones y deducciones.
function sabiendo(...ids) {
  const estado = crearEstado(caso);
  for (const id of ids) estado[/^[PDX]\d+$/.test(id) ? CAJON[id[0]] : 'vistos'].push(id);
  return estado;
}
const hora = (estado, h) => vistaReloj(estado, caso).horas.find((x) => x.hora === h);
const resumen = (estado, h) => hora(estado, h).fichas.map((f) => `${f.persona ?? f.tipo}@${f.sala}`);
const sombras = (vista) => vista.horas.flatMap((h) => h.fichas.filter((f) => f.tipo === 'sombra'));
const sinPersona = (ficha) => {
  assert.equal(ficha.persona, null, ficha.id);
  const texto = JSON.stringify(ficha).toLowerCase();
  for (const id of PERSONAS) assert.ok(!texto.includes(id), `${ficha.id} delata a ${id}`);
};

test('las nueve horas, y al empezar solo lo que sabe cualquiera', () => {
  const vista = vistaReloj(crearEstado(caso), caso);
  assert.deepStrictEqual(vista.horas.map((h) => h.hora),
    ['20:00', '20:15', '20:30', '21:45', '22:00', '22:10', '22:18', '22:25', '23:00']);
  assert.deepStrictEqual(vista.horas.flatMap((h) => h.fichas.map((f) => `${h.hora} ${f.persona}`)),
    ['21:45 augusto']);
  assert.deepStrictEqual(vista.sinHora, []);
  assert.ok(vista.horas.every((h) => !h.puertas.length && !h.avisos.length && !h.conflictos.length));
});

test('marcas: puerta cerrada, platillo que falta y «sin hora» desde P14', () => {
  assert.deepStrictEqual(hora(sabiendo('P08'), '20:15').puertas,
    [{ id: 'P2', estado: 'cerrada', asegura: 'Clodomiro' }]);
  assert.deepStrictEqual(hora(sabiendo('CLO-07'), '23:00').avisos,
    [{ sala: 'biblioteca', texto: 'falta el platillo' }]);
  assert.deepStrictEqual(vistaReloj(sabiendo('P14'), caso).sinHora, [{ sala: 'tocador', texto: 'sin hora' }]);
});

test('borde punteado para lo que dice uno de sí mismo', () => {
  const fichas = hora(sabiendo('CLO-03', 'P08'), '20:00').fichas;
  assert.deepStrictEqual(fichas.map((f) => [f.persona ?? f.objeto, f.asegura, f.propio]), [
    ['clodomiro', 'Clodomiro', true], ['isabel', 'Clodomiro', false],
    ['beatriz', 'Clodomiro', false], ['platillo', 'Clodomiro', false],
  ]);
});

test('Beatriz en dos salas: conflicto hasta que confiesa', () => {
  const antes = hora(sabiendo('P18', 'D01'), '22:10');
  assert.deepStrictEqual(antes.conflictos.map((c) => [c.persona, c.salas]), [['beatriz', ['galeria', 'tocador']]]);
  assert.deepStrictEqual(antes.fichas.filter((f) => f.conflicto).map((f) => f.sala), ['galeria', 'tocador']);

  const despues = sabiendo('P03', 'P04', 'P18', 'D01', 'D14');
  assert.deepStrictEqual(resumen(despues, '22:10'), ['beatriz@galeria', 'beatriz@biblioteca', 'lorenzo@salon']);
  assert.deepStrictEqual(hora(despues, '22:10').conflictos, []);
});

test('Rodrigo deja la cocina cuando admite la puerta', () => {
  assert.deepStrictEqual(resumen(sabiendo('D05'), '22:18'), ['rodrigo@cocina']);
  assert.deepStrictEqual(resumen(sabiendo('D05', 'P22'), '22:18'), ['rodrigo@corredor', 'sombra@biblioteca']);
});

test('la sombra no lleva persona mientras no se cumpla su revelado', () => {
  const antes = vistaReloj(sabiendo('P03', 'P04', 'P22'), caso);
  assert.equal(sombras(antes).length, 2);
  sombras(antes).forEach(sinPersona);
  assert.ok(!JSON.stringify(antes).toLowerCase().includes('beatriz'));

  const office = sombras(vistaReloj(sabiendo('X6', 'X7'), caso));
  assert.equal(office.length, 1);
  sinPersona(office[0]);
  assert.equal(sombras(vistaReloj(sabiendo('X6'), caso)).length, 0);

  const diez = hora(sabiendo('P03', 'P04', 'D14'), '22:10').fichas.find((f) => f.id === 'F27');
  assert.deepStrictEqual([diez.tipo, diez.persona], ['persona', 'beatriz']);
  const hojas = hora(sabiendo('P22', 'D15'), '22:18').fichas.find((f) => f.id === 'F32');
  assert.deepStrictEqual([hojas.tipo, hojas.persona], ['persona', 'beatriz']);
});

test('con todo investigado la sombra del office sigue sin nombre', () => {
  const quedan = sombras(vistaReloj(simular(caso).estado, caso));
  assert.deepStrictEqual(quedan.map((f) => f.id), ['F05']);
  sinPersona(quedan[0]);
});

test('la reconstrucción solo existe con el caso resuelto', () => {
  const estado = simular(caso).estado;
  assert.equal(vistaReloj(estado, caso, { reconstruccion: true }), null);
  estado.resuelto = true;
  const vista = vistaReloj(estado, caso, { reconstruccion: true });
  assert.deepStrictEqual(vista.horas.flatMap((h) => h.fichas.map((f) => `${h.hora} ${f.persona}@${f.sala}`)), [
    '20:00 isabel@office', '21:45 isabel@biblioteca', '21:52 isabel@tocador',
    '22:10 beatriz@biblioteca', '22:18 rodrigo@corredor',
  ]);
});
