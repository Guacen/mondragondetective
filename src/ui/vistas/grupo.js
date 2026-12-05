// Un lugar o una persona: retrato, respuesta y temas. Todos los temas se pintan igual.
import { confianzaDe, gruposVisibles, temasDe } from '../../engine/reglas.js';
import { boton, h, porId, rico } from '../dom.js';
import { estadoRetrato } from '../recursos.js';
import { UI } from '../texto.js';
import { textoConfianza } from './capitulo.js';

function pintarBloque(bloque) {
  switch (bloque.tipo) {
    case 'dialogo':
      return h('p', { class: 'b-dialogo' },
        h('span', { class: 'b-quien' }, bloque.quien), ' ', rico('span', bloque.texto));
    case 'acotacion':
      return rico('p', bloque.texto, { class: 'b-acotacion' });
    case 'documento':
      return h('div', { class: 'b-documento' }, bloque.lineas.map((linea) => rico('p', linea)));
    default:
      return rico('p', bloque.texto, { class: 'b-narracion' });
  }
}

function anotaciones(caso, nuevos) {
  const lineas = [
    ...nuevos.pistas.map((id) => caso.indice.pistas.get(id).nombre),
    ...nuevos.declaraciones.map((id) => {
      const d = caso.indice.declaraciones.get(id);
      return `${d.quien}: ${d.dice}`;
    }),
  ];
  if (!lineas.length) return null;
  return h('ul', { class: 'anotado' },
    lineas.map((linea) => h('li', {},
      h('span', { class: 'anotado-marca' }, `${UI.anotado}:`), ' ', rico('span', linea))));
}

function pintarRespuesta(caso, respuesta) {
  if (!respuesta) return null;
  return h('article', { class: 'respuesta', id: 'respuesta', tabindex: '-1' },
    respuesta.titulo ? h('h3', {}, respuesta.titulo) : null,
    respuesta.bloques.map(pintarBloque),
    anotaciones(caso, respuesta.nuevos));
}

export function pintarGrupo(ctx, estado) {
  const { caso, ui, recursos } = ctx;
  const grupo = caso.indice.grupos.get(ui.grupo);
  const persona = caso.personas.find((p) => p.id === grupo.id);
  const confianza = confianzaDe(estado, grupo.id);
  const visible = gruposVisibles(estado, caso).find((g) => g.id === grupo.id);

  const cabeza = h('header', { class: 'ficha-cabeza', id: 'ficha-cabeza' });
  if (grupo.tipo !== 'lugar') {
    cabeza.append(recursos.retrato(grupo.id, estadoRetrato(confianza, ui.respuesta?.tipo)));
  }
  cabeza.append(h('div', { class: 'ficha-datos' },
    h('h2', { id: 'titulo-grupo', tabindex: '-1' }, grupo.titulo),
    persona && persona.nombre !== grupo.titulo ? h('p', { class: 'ficha-nombre' }, persona.nombre) : null,
    persona ? rico('p', persona.ficha, { class: 'ficha-texto' }) : null,
    confianza
      ? h('p', { class: 'ficha-trato', role: 'status' }, textoConfianza(caso, grupo.id, confianza))
      : null));

  const temas = h('ul', { class: 'temas' }, temasDe(estado, caso, grupo.id).map((tema) =>
    h('li', {}, boton('ver-tema', [
      h('span', {}, tema.titulo),
      tema.visto ? h('span', { class: 'tema-visto', 'aria-hidden': 'true' }, '✓') : null,
      tema.visto ? h('span', { class: 'solo-lector' }, `, ${UI.visto}`) : null,
    ].filter(Boolean), { class: 'tema', 'data-id': tema.id }))));

  porId('vista-grupo').replaceChildren(...[
    boton('volver-capitulo', `← ${UI.volver}`, { class: 'boton boton--tenue' }),
    cabeza,
    pintarRespuesta(caso, ui.respuesta),
    visible?.puedeConfrontar
      ? boton('abrir-prueba', caso.textos.confrontar, { class: 'boton boton--principal' })
      : null,
    temas,
  ].filter(Boolean));
}
