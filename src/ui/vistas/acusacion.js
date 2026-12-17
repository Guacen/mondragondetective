// Acusación progresiva. Solo pinta lo que entrega vistaAcusacion.
import { vistaAcusacion } from '../../engine/acusacion.js';
import {
  boton, chip, h, porId, ranuras, rico, textoPieza,
} from '../dom.js';
import { idsDeTipo, ofrecidas } from '../ofertas.js';
import { UI } from '../texto.js';
import { beatsDeTexto, panorama } from '../vinetas.js';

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

// Ranuras exactas: como prueba valen las pistas anotadas y las deducciones logradas.
function pruebas(ctx, estado, paso, borrador) {
  const { caso } = ctx;
  const piezas = ofrecidas(ctx, estado, 'acusacion', paso.n, ['pista', 'deduccion']);
  const validas = piezas.map((p) => p.id);
  borrador.piezas = borrador.piezas.filter((id) => validas.includes(id)).slice(-paso.ranuras);
  return h('div', { class: 'pruebas' },
    h('h4', { class: 'subtitulo' }, UI.pruebas),
    ranuras(caso, 'ranuras-acusacion', paso.ranuras, borrador.piezas),
    selector(caso, caso.textos.pestanas[0], 'piezas', idsDeTipo(piezas, 'pista'), borrador.piezas),
    selector(caso, UI.deducciones, 'piezas', idsDeTipo(piezas, 'deduccion'), borrador.piezas));
}

function camposDelPaso(ctx, estado, paso, borrador) {
  const { caso } = ctx;
  switch (paso.tipo) {
    case 'pareja': {
      const piezas = ofrecidas(ctx, estado, 'acusacion', paso.n, ['pista', 'declaracion']);
      return [
        selector(caso, caso.textos.pestanas[1], 'declaracion', idsDeTipo(piezas, 'declaracion'), borrador.declaracion),
        selector(caso, caso.textos.pestanas[0], 'pista', idsDeTipo(piezas, 'pista'), borrador.pista),
      ];
    }
    case 'multiple':
      return [
        ...paso.subpreguntas.map((s, i) =>
          opciones(s.titulo, s.titulo, s.opciones, borrador.subrespuestas[i], i)),
        pruebas(ctx, estado, paso, borrador),
      ];
    case 'nombre':
      return [opciones(paso.pregunta, null, paso.opciones, borrador.opcion)];
    default:
      return [
        opciones(paso.pregunta, null, paso.opciones, borrador.opcion),
        pruebas(ctx, estado, paso, borrador),
      ];
  }
}

export const inspector = (ctx, clase = '') => h('div', { class: `vineta inspector ${clase}`.trim() },
  ctx.recursos.retrato(ctx.caso.meta.inspector.id, 'neutro'));

function pintarFracaso(ctx) {
  const { fracaso } = ctx.caso.desenlace;
  const [volverNotas, reintentar] = fracaso.botones;
  const cartuchos = beatsDeTexto(fracaso.parrafos);
  return [
    inspector(ctx, 'inspector--grande'),
    ...cartuchos,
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
    // Dentro del flujo, arriba: no flota sobre las pruebas.
    boton('volver-notas', caso.desenlace.fracaso.botones[0], { class: 'boton boton--tenue' }),
    panorama(ctx, 4, capitulo.lugar),
    h('div', { class: 'composicion composicion--acusacion' },
      inspector(ctx),
      h('header', { class: 'cartucho cartucho--titulo' },
        h('p', { class: 'etiqueta' }, capitulo.etiqueta),
        h('h2', { id: 'titulo-acusacion', tabindex: '-1' }, capitulo.titulo))),
  ];

  if (vista.fijados.length) {
    partes.push(
      h('h3', { class: 'solo-lector' }, UI.pasosFijados),
      h('ol', { class: 'fijados' }, vista.fijados.map((f) => h('li', { class: 'cartucho' },
        rico('strong', `${f.n}. ${f.pregunta}`),
        rico('span', f.resumen)))),
    );
  }

  const { paso } = vista;
  if (paso) {
    const borrador = borradorDe(ctx, estado, paso);
    const campos = camposDelPaso(ctx, estado, paso, borrador);
    const defender = boton('responder-paso', UI.defender, {
      class: 'boton boton--principal', id: 'boton-defender',
    });
    // Con ranuras sin llenar no se puede defender: contaría como error.
    defender.disabled = Boolean(paso.ranuras) && borrador.piezas.length !== paso.ranuras;

    partes.push(h('div', { class: 'hoja paso' },
      rico('h3', `${paso.n}. ${paso.pregunta}`, { id: 'titulo-paso', tabindex: '-1' }),
      paso.instruccion ? rico('p', paso.instruccion, { class: 'instruccion' }) : null,
      campos,
      h('div', { class: 'objecion', id: 'objecion', role: 'status', tabindex: '-1' },
        ui.objecion ? inspector(ctx, 'inspector--mini') : null,
        ui.objecion ? rico('p', ui.objecion, { class: 'globo' }) : null,
        ui.incompleto ? h('p', {}, UI.incompleto) : null,
        h('p', { class: 'contador' }, `${UI.errores}: ${vista.errores} / ${vista.maxErrores}`)),
      defender));
  }

  contenedor.replaceChildren(...partes);
}
