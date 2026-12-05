// Centro del capítulo: apertura, lugares y personas, y paso al siguiente.
import { gruposVisibles } from '../../engine/reglas.js';
import { boton, h, porId, rico } from '../dom.js';
import { estadoRetrato } from '../recursos.js';
import { UI, ajustarGenero } from '../texto.js';

export const generoDe = (caso, id) => caso.personas.find((p) => p.id === id)?.genero ?? 'm';

export const textoConfianza = (caso, grupoId, confianza) =>
  ajustarGenero(caso.textos.confianza[confianza], generoDe(caso, grupoId));

// Misma lámina para todos los lugares.
const EMBLEMA = '<svg viewBox="0 0 60 80" aria-hidden="true" focusable="false">'
  + '<path d="M18 30h24l6 16H12z"/><path d="M30 46v22M20 70h20M30 20v10"/></svg>';

function tarjeta(ctx, grupo) {
  const { caso, recursos } = ctx;
  const lamina = grupo.tipo === 'lugar'
    ? h('span', { class: 'recurso recurso--lugar', html: EMBLEMA })
    : recursos.retrato(grupo.id, estadoRetrato(grupo.confianza));
  lamina.setAttribute('aria-hidden', 'true');

  return h('li', {}, boton('abrir-grupo', [
    h('span', { class: 'tarjeta-lamina' }, lamina),
    h('span', { class: 'tarjeta-texto' },
      h('span', { class: 'tarjeta-nombre' }, grupo.titulo),
      grupo.confianza
        ? h('span', { class: 'tarjeta-trato' }, textoConfianza(caso, grupo.id, grupo.confianza))
        : null),
  ].flat(), { class: 'tarjeta', 'data-grupo': grupo.id }));
}

export function pintarCapitulo(ctx, estado) {
  const { caso, ui, recursos } = ctx;
  const capitulo = caso.capitulos.find((c) => c.n === estado.capitulo);
  const partes = [];

  if (ui.avisoPartida) {
    partes.push(h('p', { class: 'aviso', role: 'status' }, UI.partidaIlegible));
  }
  if (ui.cierre) {
    partes.push(h('div', { class: 'hoja hoja--cierre' }, ui.cierre.map((p) => rico('p', p))));
  }

  partes.push(
    recursos.fondo(capitulo.n),
    h('header', { class: 'encabezado' },
      h('p', { class: 'etiqueta' }, capitulo.etiqueta),
      h('h2', { id: 'titulo-capitulo', tabindex: '-1' }, capitulo.titulo),
      h('p', { class: 'lugar' }, capitulo.lugar)),
    boton('releer-apertura', ui.aperturaAbierta ? UI.plegar : UI.releer, {
      class: 'boton boton--tenue',
      'aria-expanded': String(ui.aperturaAbierta),
    }),
    h('div', { class: 'hoja hoja--apertura', hidden: !ui.aperturaAbierta },
      capitulo.apertura.map((p) => rico('p', p))),
    h('ul', { class: 'tarjetas' },
      gruposVisibles(estado, caso).map((grupo) => tarjeta(ctx, grupo))),
  );

  const acciones = h('div', { class: 'acciones' });
  if (ui.aviso) {
    acciones.append(h('p', { class: 'aviso', id: 'aviso-capitulo', role: 'status', tabindex: '-1' }, ui.aviso));
  }
  if (capitulo.n < caso.capitulos.length) {
    acciones.append(boton('avanzar', UI.continuar, { class: 'boton boton--principal' }));
  }
  if (capitulo.abreAcusacion) {
    acciones.append(boton('abrir-acusacion', capitulo.titulo, { class: 'boton boton--principal' }));
  }
  partes.push(acciones);

  porId('vista-capitulo').replaceChildren(...partes);
}
