// Acusación progresiva y pantalla final. Solo pinta lo que entrega vistaAcusacion;
// el desenlace no se toca hasta que el caso está resuelto.
import { vistaAcusacion } from '../../engine/acusacion.js';
import { boton, chip, h, porId, rico, textoPieza } from '../dom.js';
import { UI } from '../texto.js';

// Lo que el jugador lleva marcado en el paso actual; sobrevive a los repintados.
function borradorDe(ctx, estado, paso) {
  const clave = `${estado.acusacion.intentos}.${paso.n}`;
  if (ctx.ui.borrador?.clave !== clave) {
    ctx.ui.borrador = {
      clave,
      tipo: paso.tipo,
      opcion: null,
      subrespuestas: new Array(paso.subpreguntas?.length ?? 0).fill(null),
      piezas: [],
      declaracion: [],
      pista: [],
    };
  }
  return ctx.ui.borrador;
}

export function respuestaDe(borrador) {
  switch (borrador.tipo) {
    case 'pareja':
      return { declaracion: borrador.declaracion[0], pista: borrador.pista[0] };
    case 'multiple':
      return { subrespuestas: [...borrador.subrespuestas], piezas: [...borrador.piezas] };
    case 'nombre':
      return { opcion: borrador.opcion };
    default:
      return { opcion: borrador.opcion, piezas: [...borrador.piezas] };
  }
}

function opciones(nombre, leyenda, lista, elegida, sub = null) {
  return h('fieldset', { class: 'opciones' },
    h('legend', { class: leyenda ? 'subtitulo' : 'solo-lector' }, leyenda ?? nombre),
    lista.map((o) => {
      const radio = h('input', {
        type: 'radio', name: sub === null ? 'opcion' : `sub-${sub}`, value: o.clave,
        'data-control': 'opcion', 'data-sub': sub === null ? null : String(sub),
      });
      radio.checked = o.clave === elegida;
      return h('label', { class: 'opcion' }, radio, rico('span', o.texto));
    }));
}

function selector(caso, titulo, ambito, ids, elegidas) {
  return h('fieldset', {},
    h('legend', { class: 'subtitulo' }, titulo),
    ids.length
      ? h('div', { class: 'chips' }, ids.map((id) =>
        chip(ambito, id, textoPieza(caso, id), elegidas.includes(id))))
      : h('p', { class: 'vacio' }, UI.vacio));
}

function camposDelPaso(ctx, estado, paso) {
  const { caso } = ctx;
  const borrador = borradorDe(ctx, estado, paso);
  const pruebas = () => selector(caso, UI.pruebas, 'piezas', estado.pistas, borrador.piezas);

  switch (paso.tipo) {
    case 'pareja':
      return [
        selector(caso, caso.textos.pestanas[1], 'declaracion', estado.declaraciones, borrador.declaracion),
        selector(caso, caso.textos.pestanas[0], 'pista', estado.pistas, borrador.pista),
      ];
    case 'multiple':
      return [
        ...paso.subpreguntas.map((s, i) =>
          opciones(s.titulo, s.titulo, s.opciones, borrador.subrespuestas[i], i)),
        pruebas(),
      ];
    case 'nombre':
      return [opciones(paso.pregunta, null, paso.opciones, borrador.opcion)];
    default:
      return [opciones(paso.pregunta, null, paso.opciones, borrador.opcion), pruebas()];
  }
}

const inspector = (ctx, clase = '') => h('div', { class: `inspector ${clase}`.trim() },
  ctx.recursos.retrato(ctx.caso.meta.inspector.id, 'neutro'));

function pintarFracaso(ctx) {
  const { fracaso } = ctx.caso.desenlace;
  const [volverNotas, reintentar] = fracaso.botones;
  return [
    inspector(ctx),
    h('div', { class: 'hoja' }, fracaso.parrafos.map((p) => rico('p', p))),
    h('h2', { class: 'veredicto', id: 'titulo-fracaso', tabindex: '-1' }, fracaso.titulo),
    h('div', { class: 'acciones' },
      boton('volver-notas', volverNotas, { class: 'boton' }),
      boton('reintentar', reintentar, { class: 'boton boton--principal' })),
  ];
}

export function pintarAcusacion(ctx, estado) {
  const { caso, ui } = ctx;
  const vista = vistaAcusacion(estado, caso);
  const contenedor = porId('vista-acusacion');

  if (vista.estado === 'no-probado') {
    contenedor.replaceChildren(...pintarFracaso(ctx));
    return;
  }

  const capitulo = caso.capitulos.find((c) => c.abreAcusacion);
  const partes = [
    boton('volver-notas', caso.desenlace.fracaso.botones[0], { class: 'boton boton--tenue' }),
    inspector(ctx),
    h('header', { class: 'encabezado' },
      h('p', { class: 'etiqueta' }, capitulo.etiqueta),
      h('h2', { id: 'titulo-acusacion', tabindex: '-1' }, capitulo.titulo)),
  ];

  if (vista.fijados.length) {
    partes.push(
      h('h3', { class: 'solo-lector' }, UI.pasosFijados),
      h('ol', { class: 'fijados' }, vista.fijados.map((f) => h('li', {},
        rico('strong', `${f.n}. ${f.pregunta}`),
        rico('span', f.resumen)))),
    );
  }

  const { paso } = vista;
  if (paso) {
    partes.push(h('div', { class: 'hoja paso' },
      rico('h3', `${paso.n}. ${paso.pregunta}`, { id: 'titulo-paso', tabindex: '-1' }),
      paso.instruccion ? rico('p', paso.instruccion, { class: 'instruccion' }) : null,
      camposDelPaso(ctx, estado, paso),
      h('div', { class: 'objecion', id: 'objecion', role: 'status', tabindex: '-1' },
        ui.objecion ? inspector(ctx, 'inspector--mini') : null,
        ui.objecion ? rico('p', ui.objecion) : null,
        ui.incompleto ? h('p', {}, UI.incompleto) : null,
        h('p', { class: 'contador' }, `${UI.errores}: ${vista.errores} / ${vista.maxErrores}`)),
      boton('responder-paso', UI.defender, { class: 'boton boton--principal' })));
  }

  contenedor.replaceChildren(...partes);
}

export function pintarFinal(ctx, estado) {
  const { caso, recursos } = ctx;
  if (!estado.resuelto) return;
  const { exito, epilogo } = caso.desenlace;

  porId('vista-final').replaceChildren(
    h('h2', { class: 'solo-lector', id: 'titulo-final', tabindex: '-1' },
      caso.capitulos.at(-1).titulo),
    inspector(ctx),
    h('div', { class: 'hoja' }, exito.map((p) => rico('p', p))),
    recursos.fondo('epilogo'),
    h('h2', { class: 'veredicto' }, epilogo.titulo),
    h('div', { class: 'hoja' }, epilogo.parrafos.map((p) => rico('p', p))),
    h('div', { class: 'acciones' },
      h('a', { class: 'boton', href: '../index.html' }, UI.volverColeccion),
      boton('empezar-de-nuevo', UI.empezarDeNuevo, { class: 'boton boton--principal' })),
  );
}
