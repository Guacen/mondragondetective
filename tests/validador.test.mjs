import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepararCaso, simular, validarCaso } from '../src/engine/index.js';
import datos from '../src/data/caso-01/index.js';

function conCambio(cambiar) {
  const copia = structuredClone(datos);
  cambiar(copia);
  return validarCaso(copia).errores;
}
const tema = (d, id) => d.temas.find((t) => t.id === id);
const hayError = (errores, patron) =>
  assert.ok(errores.some((e) => patron.test(e)), `Falta un error ${patron}. Hubo: ${errores.join(' | ')}`);

test('el caso es válido', () => {
  assert.deepStrictEqual(validarCaso(datos).errores, []);
});

test('la simulación alcanza todo el caso', () => {
  const { estado, alcanzados, rehusados } = simular(prepararCaso(datos));
  assert.equal(estado.capitulo, 4);
  assert.equal(alcanzados.pistas.length, datos.pistas.length);
  assert.equal(alcanzados.declaraciones.length, datos.declaraciones.length);
  assert.equal(alcanzados.deducciones.length, datos.deducciones.length);
  assert.equal(alcanzados.temas.length, datos.temas.length);
  assert.deepStrictEqual(rehusados, []);
});

test('una pista que nadie anota', () => {
  const errores = conCambio((d) => { tema(d, 'CLO-02').da = []; });
  hayError(errores, /P08: ningún tema la anota/);
  hayError(errores, /P08: su origen CLO-02 no la anota/);
});

test('una referencia que no existe', () => {
  hayError(conCambio((d) => { tema(d, 'CLO-01').pide = ['ZZZ']; }), /CLO-01 pide: «ZZZ»/);
});

test('una puerta que depende de la confianza', () => {
  hayError(conCambio((d) => { tema(d, 'CLO-01').pide = ['BEA-07']; }), /CLO-01 pide BEA-07/);
});

test('un capítulo que pide algo de más adelante', () => {
  const errores = conCambio((d) => { d.capitulos[2].requisitos.push('P14'); });
  hayError(errores, /Capítulo 3: no se puede reunir P14/);
});

test('un recurso disponible que no está declarado', () => {
  const errores = conCambio((d) => { d.disponibles = { rutas: ['assets/caso-01/otra.webp'] }; });
  hayError(errores, /otra\.webp/);
});

test('una deducción sin ayuda directa', () => {
  hayError(conCambio((d) => { d.deducciones[0].ayudas.directa = ''; }), /X1: le falta la pregunta/);
});

test('el reloj no admite referencias, salas ni sombras mal puestas', () => {
  hayError(conCambio((d) => { d.linea.fichas[0].fuentes[0].requiere = ['ZZZ']; }), /reloj F01: «ZZZ»/);
  hayError(conCambio((d) => { d.linea.fichas[0].sala = 'sotano'; }), /sala «sotano»/);
  hayError(conCambio((d) => { d.linea.fichas[4].persona = 'isabel'; }), /una sombra no puede llevar persona/);
});

test('una zona de la escena que no existe o se sale', () => {
  hayError(conCambio((d) => { d.escena.zonas[0].tema = 'CLO-01'; }), /no es un tema de la escena/);
  hayError(conCambio((d) => { d.escena.zonas[0].w = 80; }), /se sale de la imagen/);
});

test('una función dentro de los datos', () => {
  const copia = { ...datos, textos: { ...datos.textos, trampa: () => 1 } };
  hayError(validarCaso(copia).errores, /función en datos\.textos\.trampa/);
});

test('con los seis personajes cerrados de entrada el caso sigue siendo resoluble', () => {
  const errores = conCambio((d) => {
    for (const g of d.grupos) if (g.confianzaInicial) g.confianzaInicial = 'cerrado';
  });
  assert.deepStrictEqual(errores, []);
});

test('con confianza forzada a cerrado se anota todo', () => {
  const caso = prepararCaso(datos);
  const { alcanzados, estado } = simular(caso, { forzarConfianza: 'cerrado' });
  assert.equal(estado.capitulo, 4);
  assert.equal(alcanzados.pistas.length, datos.pistas.length);
  assert.equal(alcanzados.declaraciones.length, datos.declaraciones.length);
  assert.equal(alcanzados.deducciones.length, datos.deducciones.length);
});
