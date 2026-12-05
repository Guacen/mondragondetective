// Un lugar o una persona en viñetas. La biblioteca es un splash tocable.
// Todos los temas y todos los rostros se pintan igual.
import {
  confianzaDe, gruposVisibles, temasDe, vistaEscena,
} from '../../engine/reglas.js';
import { boton, h, porId, rico } from '../dom.js';
import { estadoRetrato } from '../recursos.js';
import { UI } from '../texto.js';
import {
  beatsDeBloques, dobleImpacto, panorama, recortesDe, secuencia, tiraOjos,
} from '../vinetas.js';
import { claveDeCapitulo, textoConfianza } from './capitulo.js';

// Estancia que se ve según el tema o la persona.
const FONDO_DE_TEMA = {
  'ESC-03': 'galeria',
  'ISA-08': 'galeria',
  'LOR-02': 'salon',
  'REG-01': 'tocador',
  'REG-02': 'bodega',
  'REG-03': 'office',
  'REG-04': 'biblioteca',
  'REG-05': 'biblioteca',
};
const FONDO_DE_GRUPO = { carmen: 'salon', clodomiro: 'office' };
const SALA_DE_FONDO = {
  salon: 'salon', office: 'office', tocador: 'tocador', galeria: 'galeria', bodega: 'cocina', biblioteca: 'biblioteca',
};

function ambienteDe(ctx, estado, grupo) {
  const clave = FONDO_DE_TEMA[ctx.ui.respuesta?.temaId]
    ?? FONDO_DE_GRUPO[grupo.id]
    ?? claveDeCapitulo(estado.capitulo);
  const sala = ctx.caso.plano.salas.find((p) => p.id === SALA_DE_FONDO[clave]);
  const alt = sala?.nombre ?? ctx.caso.capitulos.find((c) => c.n === estado.capitulo).lugar;
  return { clave, alt };
}

function listaDeTemas(ctx, estado, grupoId, oculta = false) {
  return h('ul', { class: 'temas', id: 'temas', hidden: oculta },
    temasDe(estado, ctx.caso, grupoId).map((tema) => h('li', {}, boton('ver-tema', [
      h('span', {}, tema.titulo),
      tema.visto ? h('span', { class: 'tema-visto', 'aria-hidden': 'true' }, '✓') : null,
      tema.visto ? h('span', { class: 'solo-lector' }, `, ${UI.visto}`) : null,
    ], { class: tema.visto ? 'tema tema--visto' : 'tema', 'data-id': tema.id }))));
}

// Splash de la biblioteca con pines de tinta sobre las zonas que se pueden examinar.
function splash(ctx, estado, grupo) {
  // Las zonas grandes primero: las pequeñas quedan encima.
  const zonas = vistaEscena(estado, ctx.caso).sort((a, b) => b.w * b.h - a.w * a.h);
  return h('div', { class: 'vineta splash' },
    ctx.recursos.escena(grupo.titulo),
    h('span', { class: 'luz', 'aria-hidden': 'true' }),
    zonas.map((z) => boton('ver-tema', h('span', { class: 'pin', 'aria-hidden': 'true' }, z.visto ? '✓' : ''), {
      class: z.visto ? 'zona zona--vista' : 'zona',
      'data-id': z.id,
      'aria-label': z.visto ? `${z.titulo}, ${UI.visto}` : z.titulo,
      style: `left:calc(${z.x + z.w / 2}% - max(${z.w / 2}%, 22px));`
        + `top:calc(${z.y + z.h / 2}% - max(${z.h / 2}%, 22px));`
        + `width:max(${z.w}%, 44px);height:max(${z.h}%, 44px)`,
    })));
}

function composicion(ctx, estado, grupo, persona, confianza) {
  const { recursos, caso, ui } = ctx;
  const { clave, alt } = ambienteDe(ctx, estado, grupo);
  const inserto = h('div', { class: 'composicion-inserto' },
    h('div', { class: 'cartucho cartucho--nombre' },
      h('h2', { id: 'titulo-grupo', tabindex: '-1' }, grupo.titulo),
      persona && persona.nombre !== grupo.titulo ? h('p', {}, persona.nombre) : null),
    confianza
      ? h('p', { class: 'cartucho cartucho--trato', role: 'status' }, textoConfianza(caso, grupo.id, confianza))
      : null,
    // Detalle acercado de la misma estancia.
    h('div', { class: 'vineta detalle', 'aria-hidden': 'true' }, recursos.ambiente(clave, alt)));

  const principal = grupo.tipo === 'lugar'
    ? h('div', { class: 'vineta composicion-principal composicion-principal--lugar' }, recursos.ambiente(clave, alt))
    : h('div', { class: 'vineta composicion-principal' },
      recursos.retrato(grupo.id, estadoRetrato(confianza, ui.respuesta?.tipo)));

  return [
    panorama(ctx, clave, alt),
    h('div', { class: 'composicion' }, principal, inserto),
    persona ? rico('p', persona.ficha, { class: 'cartucho' }) : null,
  ];
}

function pintarRespuesta(ctx, estado, grupo) {
  const { ui } = ctx;
  const { respuesta } = ui;
  if (!respuesta) return null;
  const clave = `respuesta-${respuesta.n}`;
  const nueva = !(clave in ui.pasos);
  const conRostro = grupo.tipo === 'personaje';
  const gesto = estadoRetrato(confianzaDe(estado, grupo.id), respuesta.tipo);

  return h('article', { class: 'respuesta', id: 'respuesta', tabindex: '-1' },
    respuesta.titulo ? h('h3', { class: 'cartucho cartucho--tema' }, respuesta.titulo) : null,
    respuesta.tipo === 'acierto' ? dobleImpacto(ctx, grupo.id, respuesta.piezas, nueva) : null,
    conRostro && respuesta.tipo !== 'acierto' ? tiraOjos(ctx, grupo.id, gesto) : null,
    secuencia(ctx, clave, [
      ...beatsDeBloques(ctx, estado, respuesta.bloques),
      ...recortesDe(ctx, respuesta.nuevos),
    ]));
}

export function pintarGrupo(ctx, estado) {
  const { caso, ui } = ctx;
  const grupo = caso.indice.grupos.get(ui.grupo);
  const persona = caso.personas.find((p) => p.id === grupo.id);
  const confianza = confianzaDe(estado, grupo.id);
  const visible = gruposVisibles(estado, caso).find((g) => g.id === grupo.id);
  const esEscena = grupo.id === caso.escena.grupo;

  const cabeza = h('div', { class: 'ficha-cabeza', id: 'ficha-cabeza' },
    esEscena
      ? [
        h('h2', { class: 'cartucho cartucho--nombre', id: 'titulo-grupo', tabindex: '-1' }, grupo.titulo),
        splash(ctx, estado, grupo),
        boton('alternar-lista', ui.lista ? UI.ocultarLista : UI.listaObjetos, {
          class: 'boton boton--tenue', 'aria-expanded': String(ui.lista), 'aria-controls': 'temas',
        }),
        listaDeTemas(ctx, estado, grupo.id, !ui.lista),
      ]
      : composicion(ctx, estado, grupo, persona, confianza));

  porId('vista-grupo').replaceChildren(...[
    boton('volver-capitulo', `← ${UI.volver}`, { class: 'boton boton--tenue' }),
    cabeza,
    pintarRespuesta(ctx, estado, grupo),
    visible?.puedeConfrontar
      ? boton('abrir-prueba', [
        caso.textos.confrontar,
        visible.careo ? h('span', { class: 'sello sello--careo' }, UI.careo) : null,
      ], { class: 'boton boton--principal boton--careo' })
      : null,
    esEscena ? null : listaDeTemas(ctx, estado, grupo.id),
  ].filter(Boolean));
}
