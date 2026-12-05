// Diálogos: ayudas, careo con dos piezas, confirmar reinicio y sonido.
import { ayudasDe, ayudasRestantes } from '../../engine/reglas.js';
import { boton, chip, h, porId, rico, textoPieza } from '../dom.js';
import { UI } from '../texto.js';

export const PIEZAS_POR_PRUEBA = 2;

const cabeza = (idTitulo, titulo) => h('div', { class: 'dialogo-cabeza' },
  h('h2', { id: idTitulo }, titulo),
  boton('cerrar-dialogo', UI.cerrar, { class: 'boton boton--papel' }));

// Al cerrar (botón o Escape) el foco vuelve a quien lo abrió.
export function montarDialogos(ctx) {
  for (const dialogo of document.querySelectorAll('dialog')) {
    dialogo.addEventListener('close', () => {
      if (ctx.ui.disparador?.isConnected) ctx.ui.disparador.focus();
      ctx.ui.disparador = null;
    });
  }
}

export function abrirDialogo(ctx, id, disparador) {
  const dialogo = porId(id);
  if (dialogo.open) return;
  ctx.ui.disparador = disparador;
  dialogo.showModal();
}

export function cerrarDialogo(id) {
  const dialogo = porId(id);
  if (dialogo.open) dialogo.close();
}

export function pintarAyudas(ctx, estado) {
  const { caso } = ctx;
  const ayudas = ayudasDe(estado, caso);
  const quedan = ayudasRestantes(estado, caso);
  const capitulos = caso.capitulos.filter((c) => ayudas.some((a) => a.capitulo === c.n));

  const secciones = capitulos.map((c) => {
    const etiqueta = c.etiqueta.charAt(0).toLowerCase() + c.etiqueta.slice(1);
    return h('section', {},
      h('h3', { class: 'subtitulo' }, c.etiqueta),
      ayudas.filter((a) => a.capitulo === c.n).map((ayuda) => {
        if (ayuda.pagada) {
          return rico('p', ayuda.texto, { class: 'nota', 'data-ayuda': ayuda.id, tabindex: '-1' });
        }
        const pagar = boton('pagar-ayuda', `${UI.ayudaDel} ${etiqueta}`, {
          class: 'tema', 'data-id': ayuda.id,
        });
        pagar.disabled = quedan === 0;
        return pagar;
      }));
  });

  porId('dlg-ayudas').replaceChildren(
    cabeza('titulo-ayudas', `${UI.ayudas} · ${quedan} / ${caso.maxAyudas}`),
    ...secciones,
  );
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
export function pintarVisor(ctx, pistaId) {
  const pista = ctx.caso.indice.pistas.get(pistaId);
  porId('dlg-visor').replaceChildren(
    cabeza('titulo-visor', pista.nombre),
    h('div', { class: 'visor-lienzo' },
      boton('alternar-zoom', h('img', { src: ctx.recursos.urlObjeto(pistaId), alt: pista.nombre }), {
        class: 'visor-imagen', 'aria-pressed': 'false', 'aria-label': UI.acercar,
      })),
    rico('p', pista.descripcion, { class: 'visor-pie' }),
  );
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

// El control de volumen se crea una vez; luego solo se actualiza el estado.
export function pintarSonido(ctx) {
  const { silencio, volumen } = ctx.audio.estado;
  const dialogo = porId('dlg-sonido');
  if (!dialogo.firstElementChild) {
    const deslizador = h('input', {
      type: 'range', id: 'volumen', min: '0', max: '1', step: '0.05', 'data-control': 'volumen',
    });
    dialogo.append(
      cabeza('titulo-sonido', UI.sonido),
      boton('alternar-sonido', UI.silencio, { class: 'chip', id: 'boton-silencio' }),
      h('label', { for: 'volumen', class: 'subtitulo' }, UI.volumen),
      deslizador,
    );
  }
  porId('boton-silencio').setAttribute('aria-pressed', String(silencio));
  porId('volumen').value = String(volumen);
}
