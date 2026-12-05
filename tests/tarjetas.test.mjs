import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_TARJETA, partirEnTarjetas, tarjetasDeBloque } from '../src/engine/index.js';
import guion from '../src/data/caso-01/guion.generado.js';

function textos(valor, salida = []) {
  if (typeof valor === 'string') salida.push(valor);
  else if (valor && typeof valor === 'object') Object.values(valor).forEach((v) => textos(v, salida));
  return salida;
}
const asteriscos = (t) => (t.match(/\*/g) ?? []).length;

test('todos los textos del caso: caben, no pierden nada y no dejan asteriscos sueltos', () => {
  const todos = textos(guion);
  assert.ok(todos.filter((t) => t.length > MAX_TARJETA).length > 20);
  for (const texto of todos) {
    const tarjetas = partirEnTarjetas(texto);
    assert.equal(tarjetas.join(' '), texto);
    for (const tarjeta of tarjetas) {
      assert.ok(tarjeta.length <= MAX_TARJETA, `${tarjeta.length}: ${tarjeta}`);
      assert.equal(tarjeta, tarjeta.trim(), texto);
      if (asteriscos(texto) % 2 === 0) assert.equal(asteriscos(tarjeta) % 2, 0, tarjeta);
    }
  }
});

test('corta por frases, luego por cláusulas y nunca dentro de una palabra', () => {
  assert.deepStrictEqual(partirEnTarjetas('Uno dos. Tres cuatro.', 12), ['Uno dos.', 'Tres cuatro.']);
  assert.deepStrictEqual(partirEnTarjetas('Uno dos, tres cuatro; cinco.', 12), ['Uno dos,', 'tres cuatro;', 'cinco.']);
  assert.deepStrictEqual(partirEnTarjetas('murciélago paraguas', 5), ['murciélago', 'paraguas']);
  assert.deepStrictEqual(partirEnTarjetas('Vino el Dr. Ocampo. Se fue.', 20), ['Vino el Dr. Ocampo.', 'Se fue.']);
  assert.deepStrictEqual(partirEnTarjetas('«No.» *Mira la puerta.* «Sí.»', 20), ['«No.»', '*Mira la puerta.*', '«Sí.»']);
  assert.deepStrictEqual(partirEnTarjetas(''), []);
});

test('un bloque conserva su tipo y quién habla; los documentos no se parten', () => {
  const texto = 'Frase uno bastante larga. Frase dos bastante larga.';
  assert.deepStrictEqual(tarjetasDeBloque({ tipo: 'dialogo', quien: 'Isabel', texto }, 30), [
    { tipo: 'dialogo', quien: 'Isabel', texto: 'Frase uno bastante larga.' },
    { tipo: 'dialogo', quien: 'Isabel', texto: 'Frase dos bastante larga.' },
  ]);
  const documento = { tipo: 'documento', lineas: [texto] };
  assert.deepStrictEqual(tarjetasDeBloque(documento, 10), [documento]);
});
