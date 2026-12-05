// Piezas de novela gráfica: cartuchos, globos, secuencias, recortes, panorámicas e impacto.
import { confianzaDe } from '../engine/reglas.js';
import { partirEnTarjetas, tarjetasDeBloque } from '../engine/tarjetas.js';
import {
  boton, h, porId, rico, sinMovimiento, textoPieza,
} from './dom.js';
import { estadoRetrato } from './recursos.js';
import { UI } from './texto.js';

// Pistas que tienen viñeta propia en cuanto se anotan.
export const VINETA_DE_PISTA = { P01: 'unas', P10: 'lampara', P14: 'tocador' };

// La sombra del office solo aparece cuando se han logrado las dos deducciones.
export const officeVisible = (estado) =>
  estado.deducciones.includes('X6') && estado.deducciones.includes('X7');

export const altDeVineta = (caso, nombre) => {
  const pista = Object.keys(VINETA_DE_PISTA).find((id) => VINETA_DE_PISTA[id] === nombre);
  return pista ? caso.indice.pistas.get(pista).nombre : UI.sombraOffice;
};

// Viñeta dibujada que se puede ampliar a pantalla completa.
export function vinetaAmpliable(ctx, nombre) {
  const alt = altDeVineta(ctx.caso, nombre);
  const imagen = ctx.recursos.vineta(nombre, alt);
  if (!ctx.recursos.urlVineta(nombre)) return h('div', { class: 'vineta' }, imagen);
  return boton('ver-vineta', imagen, {
    class: 'vineta ver-vineta', 'data-id': nombre, 'aria-label': `${UI.ampliar}: ${alt}`,
  });
}

// Marca un nodo como paso de una secuencia: se revela al tocar.
export function paso(nodo) {
  nodo.setAttribute('data-paso', '');
  return nodo;
}

export const cartucho = (texto, clase = '') =>
  rico('p', texto, { class: `cartucho ${clase}`.trim() });

export const beatsDeTexto = (parrafos, clase = '') =>
  parrafos.flatMap((p) => partirEnTarjetas(p).map((t) => paso(cartucho(t, clase))));

// «Mondragón» → 'mondragon', que es la clave de su retrato.
const idHablante = (quien) =>
  quien.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().split(' ')[0];

function miniatura(ctx, estado, id) {
  const tipo = id === ctx.ui.grupo ? ctx.ui.respuesta?.tipo : null;
  const retrato = ctx.recursos.retrato(id, estadoRetrato(confianzaDe(estado, id), tipo));
  return h('span', { class: 'vineta turno-mini', 'aria-hidden': 'true' }, retrato);
}

function globo(ctx, estado, quien, texto, sigue) {
  const id = idHablante(quien);
  const nombre = h('span', { class: 'quien' }, quien);
  // Mondragón habla en cartucho; el resto, en globo con cola hacia su viñeta.
  if (id === ctx.caso.meta.inspector.id) {
    return h('div', { class: 'cartucho cartucho--mondragon' }, nombre, rico('p', texto));
  }
  return h('div', { class: sigue ? 'turno turno--sigue' : 'turno' },
    sigue ? h('span') : miniatura(ctx, estado, id),
    h('div', { class: sigue ? 'globo' : 'globo globo--cola' }, nombre, rico('p', texto)));
}

// Bloques del guion convertidos en pasos de lectura, de 2 a 3 líneas cada uno.
export function beatsDeBloques(ctx, estado, bloques) {
  let anterior = null;
  return bloques.flatMap((bloque) => {
    if (bloque.tipo === 'documento') {
      anterior = null;
      return [paso(h('div', { class: 'documento' }, bloque.lineas.map((linea) => rico('p', linea))))];
    }
    return tarjetasDeBloque(bloque).map((tarjeta) => {
      if (tarjeta.tipo !== 'dialogo') {
        anterior = null;
        return paso(cartucho(tarjeta.texto, tarjeta.tipo === 'acotacion' ? 'cartucho--acotacion' : ''));
      }
      const sigue = anterior === tarjeta.quien;
      anterior = tarjeta.quien;
      return paso(globo(ctx, estado, tarjeta.quien, tarjeta.texto, sigue));
    });
  });
}

export function recorte({
  etiqueta, titulo, texto = null, lamina = null, destino,
}) {
  const el = h('div', { class: 'recorte' },
    h('span', { class: 'recorte-sello' }, etiqueta),
    lamina,
    rico('strong', titulo, { class: 'recorte-titulo' }),
    texto ? rico('p', texto) : null);
  el.setAttribute('data-recorte', destino);
  return paso(el);
}

// Recortes de lo recién anotado, que van a parar a la libreta.
export function recortesDe(ctx, nuevos) {
  const { caso, recursos } = ctx;
  return [
    ...nuevos.pistas.map((id) => {
      const pista = caso.indice.pistas.get(id);
      let lamina = null;
      if (VINETA_DE_PISTA[id]) lamina = vinetaAmpliable(ctx, VINETA_DE_PISTA[id]);
      else if (recursos.tieneObjeto(id)) lamina = recursos.objeto(id);
      return recorte({
        etiqueta: `${UI.anotado}: ${UI.pista}`,
        titulo: pista.nombre,
        texto: pista.descripcion,
        lamina,
        destino: 'pistas',
      });
    }),
    ...nuevos.declaraciones.map((id) => {
      const d = caso.indice.declaraciones.get(id);
      return recorte({
        etiqueta: `${UI.anotado}: ${UI.declaracion}`,
        titulo: d.quien,
        texto: d.dice,
        destino: 'declaraciones',
      });
    }),
  ];
}

// La pestaña a la que va el recorte da un respingo. Sin cifras.
export function senalarPestana(id) {
  const tab = porId(`tab-${id}`);
  if (!tab) return;
  tab.classList.remove('llega');
  void tab.offsetWidth; // reinicia la animación
  tab.classList.add('llega');
}

// ── Secuencias: las viñetas se revelan al tocar ──

function mostrar(ctx, caja, cuantos) {
  const pasos = [...caja.querySelectorAll('[data-paso]')];
  const visibles = Math.min(cuantos, pasos.length);
  pasos.forEach((el, i) => { el.hidden = i >= visibles; });
  for (const tira of caja.querySelectorAll('[data-tira]')) {
    tira.hidden = !tira.querySelector('[data-paso]:not([hidden])');
  }
  const completa = visibles >= pasos.length;
  caja.querySelector('.secuencia-mandos').hidden = completa;
  for (const el of caja.querySelectorAll('[data-al-final]')) el.hidden = !completa;
  const cuerpo = caja.querySelector('.secuencia-cuerpo');
  if (completa) cuerpo.removeAttribute('data-accion');
  else cuerpo.setAttribute('data-accion', 'siguiente-vineta');
  ctx.ui.pasos[caja.dataset.secuencia] = completa ? Infinity : visibles;
  return pasos.slice(0, visibles);
}

// `clave` recuerda por dónde iba la lectura aunque se repinte. `alFinal`: nodos [data-al-final].
export function secuencia(ctx, clave, contenido, alFinal = []) {
  const nueva = !(clave in ctx.ui.pasos);
  const cuerpo = h('div', { class: 'secuencia-cuerpo', 'aria-live': 'polite' }, contenido);
  const mandos = h('div', { class: 'secuencia-mandos' },
    boton('siguiente-vineta', `${UI.siguiente} ▸`, { class: 'boton boton--principal' }),
    boton('ver-todo', UI.verTodo, { class: 'boton boton--tenue' }));
  const caja = h('div', { class: 'secuencia', 'data-secuencia': clave }, cuerpo, mandos, alFinal);
  const visibles = mostrar(ctx, caja, ctx.ui.pasos[clave] ?? 1);
  if (nueva) visibles[0]?.classList.add('entra');
  return caja;
}

export function avanzarSecuencia(ctx, caja, todo = false) {
  const pasos = [...caja.querySelectorAll('[data-paso]')];
  const antes = pasos.filter((el) => !el.hidden).length;
  if (antes >= pasos.length) return;
  const visibles = mostrar(ctx, caja, todo ? Infinity : antes + 1);
  const nuevos = visibles.slice(antes);
  for (const el of nuevos) el.classList.add('entra');

  const recortes = nuevos.filter((el) => el.hasAttribute('data-recorte'));
  ctx.audio.efecto(recortes.length ? 'pista' : 'pagina');
  for (const el of recortes) senalarPestana(el.getAttribute('data-recorte'));

  const foco = todo ? nuevos[0] : nuevos.at(-1);
  if (!todo) {
    foco.scrollIntoView({ block: 'nearest', behavior: sinMovimiento() ? 'auto' : 'smooth' });
  }
  // Al terminar desaparecen los mandos: el foco pasa a la viñeta para no perderse.
  if (visibles.length === pasos.length) {
    foco.setAttribute('tabindex', '-1');
    foco.focus({ preventScroll: true });
  }
}

// ── Viñetas grandes ──

// Panorámica de una estancia, con lluvia y luz cálida.
export function panorama(ctx, clave, alt) {
  return h('div', { class: 'vineta panorama' },
    ctx.recursos.ambiente(clave, alt),
    h('span', { class: 'lluvia', 'aria-hidden': 'true' }),
    h('span', { class: 'luz', 'aria-hidden': 'true' }));
}

// Tira estrecha con el mismo retrato acercado a los ojos.
export function tiraOjos(ctx, id, gesto) {
  return h('div', { class: 'vineta tira-ojos', 'aria-hidden': 'true' }, ctx.recursos.retrato(id, gesto));
}

function evidencia(ctx, piezas) {
  const { caso, recursos } = ctx;
  const pistas = piezas.filter((id) => caso.indice.pistas.has(id));
  const conObjeto = pistas.find((id) => recursos.urlObjeto(id));
  if (conObjeto) return recursos.objeto(conObjeto);
  const conVineta = pistas.find((id) => VINETA_DE_PISTA[id]);
  if (conVineta) return vinetaAmpliable(ctx, VINETA_DE_PISTA[conVineta]);
  return rico('p', textoPieza(caso, pistas[0] ?? piezas[0]), { class: 'impacto-texto' });
}

// Careo acertado: la prueba y, al lado, el primer plano que se quiebra.
export function dobleImpacto(ctx, grupoId, piezas, nuevo) {
  return h('div', { class: nuevo ? 'impacto golpea' : 'impacto' },
    h('div', { class: 'impacto-prueba' }, evidencia(ctx, piezas)),
    h('div', { class: 'impacto-rostro' }, ctx.recursos.retrato(grupoId, 'quebrado')));
}
