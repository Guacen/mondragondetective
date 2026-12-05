// Plano de la casa dibujado en código a partir de caso.plano. Tinta sobre papel:
// todas las salas se ven igual y solo se sombrea la que el jugador toca.
import { notaPlanoVisible } from '../engine/reglas.js';
import { h } from './dom.js';

const NS = 'http://www.w3.org/2000/svg';
// En unidades del dibujo: a 320 px de ancho equivale a unos 44 px de pantalla.
const TOQUE_MINIMO = 56;

function s(etiqueta, atributos = {}, ...hijos) {
  const el = document.createElementNS(NS, etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  el.append(...hijos);
  return el;
}

const rotulo = (x, y, clase, texto) =>
  s('text', { x, y, class: clase, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, texto);

function dibujarSala(sala, seleccionada) {
  const cx = sala.x + sala.w / 2;
  const cy = sala.y + sala.h / 2;
  const tw = Math.max(sala.w, TOQUE_MINIMO);
  const th = Math.max(sala.h, TOQUE_MINIMO);
  const g = s('g', {
    class: 'sala',
    role: 'button',
    tabindex: '0',
    'aria-pressed': String(seleccionada),
    'aria-label': [sala.nombre, sala.detalle].filter(Boolean).join(', '),
  });
  g.dataset.accion = 'sala-plano';
  g.dataset.id = sala.id;
  g.append(
    s('rect', { class: 'sala-toque', x: cx - tw / 2, y: cy - th / 2, width: tw, height: th }),
    s('rect', { class: 'sala-muro', x: sala.x, y: sala.y, width: sala.w, height: sala.h }),
    rotulo(cx, sala.detalle ? cy - 6 : cy, 'sala-nombre', sala.nombre),
  );
  if (sala.detalle) g.append(rotulo(cx, cy + 9, 'sala-detalle', sala.detalle));
  return g;
}

function dibujarPuerta({ id, x, y, w }) {
  return s('g', { class: 'puerta' },
    s('rect', { class: 'puerta-hueco', x, y: y - 3, width: w, height: 6 }),
    s('line', { class: 'puerta-jamba', x1: x, y1: y - 5, x2: x, y2: y + 5 }),
    s('line', { class: 'puerta-jamba', x1: x + w, y1: y - 5, x2: x + w, y2: y + 5 }),
    rotulo(x + w / 2, y + 14, 'puerta-nombre', id));
}

export function montarPlano(contenedor, caso, estado, seleccion = null) {
  const { plano } = caso;
  const [x, y, ancho, alto] = plano.viewBox.split(/\s+/).map(Number);
  const centro = x + ancho / 2;

  const svg = s('svg', {
    viewBox: `${x - 4} ${y - 18} ${ancho + 8} ${alto + 36}`,
    class: 'plano-dibujo',
    role: 'group',
    'aria-label': caso.textos.pestanas.at(-1),
  });
  // Las salas estrechas se dibujan al final para que su área de toque gane.
  const salas = [...plano.salas].sort((a, b) => Math.min(b.w, b.h) - Math.min(a.w, a.h));
  svg.append(
    ...salas.map((sala) => dibujarSala(sala, sala.id === seleccion)),
    ...plano.puertas.map(dibujarPuerta),
    rotulo(centro, y - 8, 'rosa', plano.rosa.norte),
    rotulo(centro, y + alto + 6, 'rosa', plano.rosa.sur),
  );

  const nota = notaPlanoVisible(estado, caso);
  const figura = h('figure', { class: 'plano' }, svg,
    nota ? h('figcaption', { class: 'plano-nota' }, caso.textos.planoNota.texto) : null);

  const ficha = h('div', { class: 'plano-ficha', role: 'status' });
  const sala = plano.salas.find((p) => p.id === seleccion);
  if (sala) {
    ficha.append(h('h3', {}, sala.nombre));
    if (sala.detalle) ficha.append(h('p', {}, sala.detalle));
    const filas = nota ? plano.acusticaPorSala[sala.id] ?? [] : [];
    if (filas.length) {
      ficha.append(h('ul', {}, filas.map((i) => h('li', {},
        `${caso.acustica[i].lugar}: ${caso.acustica[i].sonido}`))));
    }
  }

  contenedor.replaceChildren(figura, ficha);
}
