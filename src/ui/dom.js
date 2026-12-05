// Ayudas mínimas para crear elementos. No registran eventos: eso es cosa de acciones.js.
import { UI, enLinea } from './texto.js';

export function h(etiqueta, atributos = {}, ...hijos) {
  const el = document.createElement(etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) {
    if (valor === null || valor === undefined || valor === false) continue;
    if (nombre === 'class') el.className = valor;
    else if (nombre === 'html') el.innerHTML = valor;
    else el.setAttribute(nombre, valor === true ? '' : valor);
  }
  for (const hijo of hijos.flat()) {
    if (hijo !== null && hijo !== undefined && hijo !== false) el.append(hijo);
  }
  return el;
}

// Elemento con texto del guion (escapado y con *marcado* en línea).
export const rico = (etiqueta, texto, atributos = {}) =>
  h(etiqueta, { ...atributos, html: enLinea(texto) });

export function boton(accion, contenido, atributos = {}) {
  const el = h('button', { type: 'button', ...atributos }, contenido);
  el.dataset.accion = accion;
  return el;
}

// Pieza seleccionable (pista, declaración o deducción). Todas se ven iguales.
export function chip(ambito, id, texto, pulsada) {
  return boton('elegir-pieza', rico('span', texto), {
    class: 'chip', 'data-ambito': ambito, 'data-id': id, 'aria-pressed': String(pulsada),
  });
}

export function textoPieza(caso, id) {
  const pista = caso.indice.pistas.get(id);
  if (pista) return pista.nombre;
  const declaracion = caso.indice.declaraciones.get(id);
  if (declaracion) return `${declaracion.quien}: ${declaracion.dice}`;
  return caso.indice.deducciones.get(id)?.conclusion ?? '';
}

// Huecos numerados donde se van colocando las piezas elegidas.
export function ranuras(caso, id, cuantas, elegidas) {
  return h('ol', { class: 'ranuras', id, 'data-ranuras': String(cuantas), 'aria-live': 'polite' },
    Array.from({ length: cuantas }, (_, i) => (elegidas[i]
      ? rico('li', textoPieza(caso, elegidas[i]), { class: 'ranura ranura--llena' })
      : h('li', { class: 'ranura' }, UI.ranuraVacia))));
}

export const porId = (id) => document.getElementById(id);

export const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
