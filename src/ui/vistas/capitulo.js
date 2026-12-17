// Página del capítulo: panorámica, apertura en cartuchos, viñetas de lugares y personas.
import { objetivosDe, siguienteObjetivo } from '../../engine/objetivos.js';
import { gruposVisibles } from '../../engine/reglas.js';
import { boton, h, porId, rico } from '../dom.js';
import { estadoRetrato } from '../recursos.js';
import { UI, ajustarGenero } from '../texto.js';
import { beatsDeTexto, panorama, secuencia } from '../vinetas.js';

export const generoDe = (caso, id) => caso.personas.find((p) => p.id === id)?.genero ?? 'm';

export const textoConfianza = (caso, grupoId, confianza) =>
  ajustarGenero(caso.textos.confianza[confianza], generoDe(caso, grupoId));

// El primer capítulo transcurre en la biblioteca: usa la propia escena.
export const claveDeCapitulo = (n) => (n === 1 ? 'biblioteca' : n);

const LAMINA_DE_LUGAR = { escena: 'biblioteca', registros: 3 };

// Dos avisos sin cifras, iguales para todos.
function sellos(grupo) {
  if (!grupo.novedad && !grupo.careo) return null;
  return h('span', { class: 'sellos' },
    grupo.careo ? h('span', { class: 'sello sello--careo' }, UI.careo) : null,
    grupo.novedad ? h('span', { class: 'sello' }, UI.novedad) : null);
}

function vinetaDeGrupo(ctx, grupo, ancha) {
  const { caso, recursos } = ctx;
  const lamina = grupo.tipo === 'lugar'
    ? recursos.ambiente(LAMINA_DE_LUGAR[grupo.id] ?? 3, grupo.titulo)
    : recursos.retrato(grupo.id, estadoRetrato(grupo.confianza));
  lamina.setAttribute('aria-hidden', 'true');

  return h('li', { class: ancha ? 'ancha' : null }, boton('abrir-grupo', [
    lamina,
    sellos(grupo),
    h('span', { class: 'rotulo-vineta' },
      h('span', { class: 'rotulo-nombre' }, grupo.titulo),
      grupo.confianza
        ? h('span', { class: 'rotulo-trato' }, textoConfianza(caso, grupo.id, grupo.confianza))
        : null),
  ], { class: `vineta ficha-grupo ficha-grupo--${grupo.tipo}`, 'data-grupo': grupo.id }));
}

function mosaico(ctx, grupos) {
  // La escena abre la página a todo lo ancho; si queda una viñeta suelta, también.
  const resto = grupos.filter((g) => g.id !== 'escena').length;
  return h('ul', { class: 'mosaico' }, grupos.map((grupo, i) => vinetaDeGrupo(ctx, grupo,
    grupo.id === 'escena' || (resto % 2 === 1 && i === grupos.length - 1))));
}

// «Misión de la noche»: cartucho con los objetivos del capítulo y el siguiente paso.
// Lo que acaba de pasar a «hecho» se resalta una vez (y suena la pista si no hay una hoja abierta).
function cartuchoMision(ctx, estado) {
  const { caso, ui } = ctx;
  const objetivos = objetivosDe(estado, caso);
  if (!objetivos.length) return null;

  const hechos = objetivos.filter((o) => o.hecho).map((o) => o.id);
  const previo = ui.objetivos;
  const nuevos = previo?.capitulo === estado.capitulo ? hechos.filter((id) => !previo.hechos.includes(id)) : [];
  ui.objetivos = { capitulo: estado.capitulo, hechos };
  if (nuevos.length && ui.pestana === null) ctx.audio.efecto('pista');

  const siguiente = siguienteObjetivo(estado, caso);
  return h('section', { class: 'cartucho mision', 'aria-labelledby': 'titulo-mision' },
    h('h3', { class: 'etiqueta', id: 'titulo-mision' }, UI.mision),
    h('ul', { class: 'mision-lista' }, objetivos.map((o) => h('li', {
      class: nuevos.includes(o.id) ? 'mision-objetivo mision-objetivo--nuevo' : 'mision-objetivo',
      'data-objetivo': o.id,
      'data-hecho': String(o.hecho),
    },
    h('span', { class: 'mision-casilla', 'aria-hidden': 'true' }),
    h('span', { class: 'solo-lector' }, o.hecho ? UI.objetivoHecho : UI.objetivoPendiente),
    rico('span', o.texto, { class: 'mision-texto' })))),
    siguiente
      ? h('p', { class: 'mision-siguiente' }, h('strong', {}, UI.siguienteObjetivo), ' ', rico('span', siguiente.texto))
      : null);
}

// Cierre del capítulo anterior, antes de la portadilla del siguiente.
function pintarCierre(ctx, estado) {
  const anterior = ctx.caso.capitulos.find((c) => c.n === estado.capitulo - 1);
  return [
    panorama(ctx, claveDeCapitulo(anterior.n), anterior.lugar),
    h('h2', { class: 'solo-lector', id: 'titulo-cierre', tabindex: '-1' }, anterior.titulo),
    secuencia(ctx, `cierre-${anterior.n}`, beatsDeTexto(ctx.ui.cierre), [
      h('div', { class: 'acciones', 'data-al-final': '' },
        boton('pasar-capitulo', UI.continuar, { class: 'boton boton--principal' })),
    ]),
  ];
}

export function pintarCapitulo(ctx, estado) {
  const { caso, ui } = ctx;
  const contenedor = porId('vista-capitulo');
  if (ui.cierre) {
    contenedor.replaceChildren(...pintarCierre(ctx, estado));
    return;
  }
  const capitulo = caso.capitulos.find((c) => c.n === estado.capitulo);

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

  contenedor.replaceChildren(...[
    ui.avisoPartida ? h('p', { class: 'aviso', role: 'status' }, UI.partidaIlegible) : null,
    h('div', { class: 'cabecera-capitulo' },
      panorama(ctx, claveDeCapitulo(capitulo.n), capitulo.lugar),
      h('header', { class: 'cartucho cartucho--titulo' },
        h('p', { class: 'etiqueta' }, capitulo.etiqueta),
        h('h2', { id: 'titulo-capitulo', tabindex: '-1' }, capitulo.titulo),
        rico('p', capitulo.lugar, { class: 'lugar' }))),
    boton('releer-apertura', ui.aperturaAbierta ? UI.plegar : UI.releer, {
      class: 'boton boton--tenue',
      'aria-expanded': String(ui.aperturaAbierta),
    }),
    ui.aperturaAbierta
      ? secuencia(ctx, `apertura-${capitulo.n}`, beatsDeTexto(capitulo.apertura))
      : null,
    cartuchoMision(ctx, estado),
    mosaico(ctx, gruposVisibles(estado, caso)),
    acciones,
  ].filter(Boolean));
}
