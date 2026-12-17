// Capas sobre la página: enfrentar, plano, portadilla, visor, ajustes y confirmaciones.
// Todas son <dialog>: Escape y «Atrás» cierran primero la de arriba.
import { MODOS } from '../../engine/preferencias.js';
import {
  boton, chip, h, porId, rico, textoPieza,
} from '../dom.js';
import { crearTablero } from '../plano.js';
import { HORA_PORTADILLA, UI } from '../texto.js';
import { claveDeCapitulo } from './capitulo.js';

export const PIEZAS_POR_PRUEBA = 2;

const SILENCIO = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
  + '<path d="M4 9h4l5-4v14l-5-4H4z"/><path class="ondas" d="M16 9c1.5 1.5 1.5 4.5 0 6M19 6.5c3 3 3 8 0 11"/>'
  + '<path class="tachado" d="M16 9l5 6M21 9l-5 6"/></svg>';

const pila = [];
const disparadores = new WeakMap();

export function botonMudo(ctx) {
  const { silencio, hayAudio } = ctx.audio.estado;
  return boton('alternar-sonido', h('span', { class: 'icono', html: SILENCIO }), {
    class: 'icono-boton boton-mudo', 'aria-label': UI.silencio, 'aria-pressed': String(silencio), hidden: !hayAudio,
  });
}

const cabeza = (idTitulo, titulo, extra = null) => h('div', { class: 'dialogo-cabeza' },
  h('h2', { id: idTitulo }, titulo),
  extra,
  boton('cerrar-dialogo', UI.cerrar, { class: 'boton boton--papel' }));

// Al cerrar (botón, Escape o «Atrás») el foco vuelve a quien abrió la capa.
export function montarDialogos() {
  for (const dialogo of document.querySelectorAll('dialog')) {
    dialogo.addEventListener('close', () => {
      const i = pila.lastIndexOf(dialogo);
      if (i >= 0 && !dialogo.open) pila.splice(i, 1);
      const destino = disparadores.get(dialogo);
      disparadores.delete(dialogo);
      if (destino?.isConnected) destino.focus({ preventScroll: true });
    });
  }
}

export function abrirDialogo(id, disparador = null) {
  const dialogo = porId(id);
  if (dialogo.open) return;
  disparadores.set(dialogo, disparador);
  pila.push(dialogo);
  dialogo.showModal();
}

export function cerrarDialogo(id, { sinFoco = false } = {}) {
  const dialogo = porId(id);
  if (sinFoco) disparadores.delete(dialogo);
  if (dialogo.open) dialogo.close();
}

export function dialogoSuperior() {
  for (let i = pila.length - 1; i >= 0; i -= 1) {
    if (pila[i].open) return pila[i];
  }
  return document.querySelector('dialog[open]');
}

export function pintarPrueba(ctx, estado) {
  const { caso, ui } = ctx;
  const grupo = (titulo, ids) => h('section', {},
    h('h3', { class: 'subtitulo' }, titulo),
    ids.length
      ? h('div', { class: 'chips' }, ids.map((id) =>
        chip('prueba', id, textoPieza(caso, id), ui.piezasPrueba.includes(id))))
      : h('p', { class: 'vacio' }, UI.vacio));

  const mostrar = boton('mostrar-prueba', caso.textos.confrontar, {
    class: 'boton boton--principal', id: 'boton-mostrar',
  });
  mostrar.disabled = ui.piezasPrueba.length !== PIEZAS_POR_PRUEBA;

  porId('dlg-prueba').replaceChildren(
    cabeza('titulo-prueba', caso.textos.confrontar),
    grupo(caso.textos.pestanas[1], estado.declaraciones),
    grupo(caso.textos.pestanas[0], estado.pistas),
    h('div', { class: 'dialogo-pie' },
      h('p', { id: 'cuenta-prueba', role: 'status' }, `${ui.piezasPrueba.length} / ${PIEZAS_POR_PRUEBA}`),
      mostrar),
  );
}

export function pintarPlano(ctx, estado) {
  porId('dlg-plano').replaceChildren(
    cabeza('titulo-plano', UI.planoTitulo, botonMudo(ctx)),
    crearTablero(ctx, estado, 'vivo'),
  );
}

// clave: número de capítulo o 'epilogo'. Un toque en cualquier parte la pasa.
export function pintarPortadilla(ctx, clave) {
  const { caso, recursos } = ctx;
  const capitulo = caso.capitulos.find((c) => c.n === clave);
  const [etiqueta, titulo] = capitulo
    ? [capitulo.etiqueta, capitulo.titulo]
    : caso.desenlace.epilogo.titulo.split(' · ');
  const lugar = capitulo?.lugar ?? null;
  const fondo = recursos.ambiente(capitulo ? claveDeCapitulo(clave) : 'epilogo', lugar ?? titulo);

  porId('dlg-portadilla').replaceChildren(
    boton('cerrar-dialogo', [
      fondo,
      h('span', { class: 'lluvia', 'aria-hidden': 'true' }),
      h('span', { class: 'luz', 'aria-hidden': 'true' }),
      h('span', { class: 'portadilla-cartucho' },
        h('span', { class: 'etiqueta' }, `${etiqueta} · ${HORA_PORTADILLA[clave]}`),
        h('span', { class: 'portadilla-titulo', id: 'titulo-portadilla' }, titulo),
        lugar ? h('span', { class: 'lugar' }, lugar) : null),
      h('span', { class: 'portadilla-toque' }, UI.toqueContinuar),
    ], { class: 'portadilla', autofocus: true }),
    botonMudo(ctx),
  );
}

export function pintarConfirmar() {
  porId('dlg-confirmar').replaceChildren(
    h('h2', { id: 'titulo-confirmar' }, UI.empezarDeNuevo),
    h('p', {}, UI.confirmarReinicio),
    h('div', { class: 'acciones' },
      boton('cerrar-dialogo', UI.cancelar, { class: 'boton boton--papel', autofocus: true }),
      boton('confirmar-reinicio', UI.empezarDeNuevo, { class: 'boton boton--principal' })),
  );
}

// Lámina a pantalla completa; un toque sobre ella la amplía y permite recorrerla.
function pintarLamina(titulo, ruta, pie) {
  porId('dlg-visor').replaceChildren(...[
    cabeza('titulo-visor', titulo),
    h('div', { class: 'visor-lienzo' },
      boton('alternar-zoom', h('img', { src: ruta, alt: titulo }), {
        class: 'visor-imagen', 'aria-pressed': 'false', 'aria-label': UI.acercar,
      })),
    pie ? rico('p', pie, { class: 'visor-pie' }) : null,
  ].filter(Boolean));
}

export function pintarVisor(ctx, pistaId) {
  const pista = ctx.caso.indice.pistas.get(pistaId);
  pintarLamina(pista.nombre, ctx.recursos.urlObjeto(pistaId), pista.descripcion);
}

export function pintarVisorVineta(ctx, nombre, titulo) {
  pintarLamina(titulo, ctx.recursos.urlVineta(nombre), null);
}

export function pintarSalida() {
  porId('dlg-confirmar').replaceChildren(
    h('h2', { id: 'titulo-confirmar' }, UI.volverColeccion),
    h('p', {}, UI.confirmarSalida),
    h('div', { class: 'acciones' },
      boton('cerrar-dialogo', UI.cancelar, { class: 'boton boton--papel', autofocus: true }),
      boton('salir-portada', UI.volverColeccion, { class: 'boton boton--principal' })),
  );
}

// Ajustes: sonido (si hay audio) y modo de juego. Los controles se crean una vez;
// luego solo se actualiza su estado.
export function pintarSonido(ctx) {
  const { silencio, volumen, hayAudio } = ctx.audio.estado;
  const dialogo = porId('dlg-sonido');
  if (!dialogo.firstElementChild) {
    const deslizador = h('input', {
      type: 'range', id: 'volumen', min: '0', max: '1', step: '0.05', 'data-control': 'volumen',
    });
    dialogo.append(
      cabeza('titulo-sonido', UI.ajustes),
      h('section', { class: 'ajuste', id: 'ajuste-sonido' },
        h('h3', { class: 'subtitulo' }, UI.sonido),
        boton('alternar-sonido', UI.silencio, { class: 'chip', id: 'boton-silencio' }),
        h('label', { for: 'volumen', class: 'subtitulo' }, UI.volumen),
        deslizador),
      h('fieldset', { class: 'opciones ajuste', id: 'ajuste-modo' },
        h('legend', { class: 'subtitulo' }, UI.modoJuego),
        MODOS.map((modo) => h('label', { class: 'opcion' },
          h('input', { type: 'radio', name: 'modo', value: modo, 'data-control': 'modo' }),
          h('span', { class: 'opcion-texto' },
            h('strong', {}, UI.modos[modo][0]),
            h('small', {}, UI.modos[modo][1]))))),
    );
  }
  porId('ajuste-sonido').hidden = !hayAudio;
  porId('boton-silencio').setAttribute('aria-pressed', String(silencio));
  porId('volumen').value = String(volumen);
  for (const radio of dialogo.querySelectorAll('input[data-control="modo"]')) {
    radio.checked = radio.value === ctx.modo;
  }
}

// Mantiene al día todos los botones de silencio (cabecera, plano y portadilla).
export function actualizarMudo(ctx) {
  const { silencio, hayAudio } = ctx.audio.estado;
  for (const el of document.querySelectorAll('.boton-mudo')) {
    el.setAttribute('aria-pressed', String(silencio));
    el.hidden = !hayAudio;
  }
}
