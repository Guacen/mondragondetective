// Desenlace en viñetas, reconstrucción en el plano y epílogo.
// Nada de esto se toca hasta que el caso está resuelto.
import { boton, h, porId } from '../dom.js';
import { crearTablero } from '../plano.js';
import { UI } from '../texto.js';
import {
  altDeVineta, beatsDeTexto, panorama, secuencia, tiraOjos,
} from '../vinetas.js';

// Qué se dibuja en cada tira y qué párrafos del desenlace lleva como cartuchos.
const TIRAS = [
  { parrafos: [0], retrato: ['mondragon', 'neutro'], inserto: 'tocador' },
  { parrafos: [1], vineta: 'office', ojos: ['mondragon', 'neutro'] },
  { parrafos: [2, 3], vineta: 'lampara', inserto: 'unas' },
  { parrafos: [4], retrato: ['beatriz', 'quebrado'] },
  { parrafos: [5, 6], retrato: ['isabel', 'quebrado'], ojos: ['isabel', 'quebrado'] },
];

function dibujoDeTira(ctx, tira) {
  const { recursos, caso } = ctx;
  const vineta = (nombre) => h('div', { class: 'vineta' }, recursos.vineta(nombre, altDeVineta(caso, nombre)));
  const principal = tira.retrato
    ? h('div', { class: 'vineta composicion-principal' }, recursos.retrato(...tira.retrato))
    : vineta(tira.vineta);

  let dibujo = principal;
  if (tira.retrato && tira.inserto) {
    dibujo = h('div', { class: 'composicion' }, principal,
      h('div', { class: 'vineta composicion-inserto--imagen' }, recursos.vineta(tira.inserto, '')));
  } else if (tira.retrato) {
    dibujo = h('div', { class: 'retrato-centrado' }, principal);
  }

  return [
    dibujo,
    tira.ojos ? tiraOjos(ctx, ...tira.ojos) : null,
    tira.vineta && tira.inserto ? vineta(tira.inserto) : null,
  ];
}

function desenlace(ctx) {
  const { exito } = ctx.caso.desenlace;
  const tiras = TIRAS.map((tira, i) => {
    // La última tira recoge lo que sobre, para no perder ningún párrafo.
    const textos = i === TIRAS.length - 1
      ? exito.slice(tira.parrafos[0])
      : tira.parrafos.map((n) => exito[n]).filter(Boolean);
    return h('section', { class: 'tira', 'data-tira': '' }, dibujoDeTira(ctx, tira), beatsDeTexto(textos));
  });

  return [
    secuencia(ctx, 'desenlace', tiras, [
      h('div', { class: 'acciones', 'data-al-final': '' },
        boton('etapa-final', UI.verReconstruccion, {
          class: 'boton boton--principal', 'data-etapa': 'reconstruccion',
        })),
    ]),
  ];
}

function reconstruccion(ctx, estado) {
  return [
    h('h2', { class: 'veredicto', id: 'titulo-etapa', tabindex: '-1' }, UI.reconstruccion),
    crearTablero(ctx, estado, 'final'),
    h('div', { class: 'acciones' },
      boton('etapa-final', UI.releerDesenlace, { class: 'boton', 'data-etapa': 'desenlace' }),
      boton('etapa-final', UI.verEpilogo, { class: 'boton boton--principal', 'data-etapa': 'epilogo' })),
  ];
}

function epilogo(ctx) {
  const { epilogo: datos } = ctx.caso.desenlace;
  return [
    panorama(ctx, 'epilogo', datos.titulo),
    h('h2', { class: 'veredicto', id: 'titulo-etapa', tabindex: '-1' }, datos.titulo),
    secuencia(ctx, 'epilogo', beatsDeTexto(datos.parrafos)),
    h('div', { class: 'acciones' },
      boton('etapa-final', UI.releerDesenlace, { class: 'boton', 'data-etapa': 'desenlace' }),
      h('a', { class: 'boton', href: '../index.html' }, UI.volverColeccion),
      boton('empezar-de-nuevo', UI.empezarDeNuevo, { class: 'boton boton--principal' })),
  ];
}

export function pintarFinal(ctx, estado) {
  if (!estado.resuelto) return;
  const { etapa } = ctx.ui;
  let partes;
  if (etapa === 'reconstruccion') partes = reconstruccion(ctx, estado);
  else if (etapa === 'epilogo') partes = epilogo(ctx);
  else partes = desenlace(ctx);

  porId('vista-final').replaceChildren(
    h('h2', { class: 'solo-lector', id: 'titulo-final', tabindex: '-1' },
      ctx.caso.capitulos.at(-1).titulo),
    ...partes.filter(Boolean),
  );
}
