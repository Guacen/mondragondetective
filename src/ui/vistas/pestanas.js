// Pistas, declaraciones, libreta y plano. En móvil se abren como hoja; en ancho, panel fijo.
import {
  declaracionesObtenidas, deduccionesObtenidas, pistasObtenidas,
} from '../../engine/reglas.js';
import { boton, chip, esAncho, h, porId, rico, textoPieza } from '../dom.js';
import { montarPlano } from '../plano.js';
import { UI } from '../texto.js';

export const PESTANAS = ['pistas', 'declaraciones', 'libreta', 'plano'];
const ESPERA_NOTAS_MS = 500;

let temporizador = null;

// Se monta una sola vez: la libreta no se vuelve a crear mientras se escribe.
export function montarPestanas(ctx) {
  const { caso, partida } = ctx;
  PESTANAS.forEach((id, i) => {
    const etiqueta = caso.textos.pestanas[i];
    const tab = porId(`tab-${id}`);
    tab.textContent = etiqueta;
    tab.setAttribute('aria-controls', `panel-${id}`);
    porId(`panel-${id}`).replaceChildren(
      h('div', { class: 'panel-cabeza' },
        h('h2', {}, etiqueta),
        boton('pestana', UI.cerrar, { class: 'boton boton--papel cerrar-panel', 'data-id': '' })),
      h('div', { class: 'panel-cuerpo', id: `cuerpo-${id}` }),
    );
  });

  const area = h('textarea', {
    id: 'notas', class: 'notas', rows: '8', 'data-control': 'notas',
    'aria-label': caso.textos.pestanas[2],
  });
  area.value = partida.estado.notas;
  porId('cuerpo-libreta').append(area, h('div', { id: 'libreta-relacionar' }));
}

export function programarNotas(ctx) {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => vaciarNotas(ctx), ESPERA_NOTAS_MS);
}

export function vaciarNotas(ctx) {
  clearTimeout(temporizador);
  const area = porId('notas');
  if (area && area.value !== ctx.partida.estado.notas) {
    ctx.partida.ejecutar('escribirNotas', area.value);
  }
}

// Para empezar de nuevo: lo pendiente de la partida vieja no se escribe en la nueva.
export function descartarNotas() {
  clearTimeout(temporizador);
  const area = porId('notas');
  if (area) area.value = '';
}

const vacio = () => h('p', { class: 'vacio' }, UI.vacio);

function pintarPistas(ctx, estado) {
  const { caso, recursos } = ctx;
  const pistas = pistasObtenidas(estado, caso);
  porId('cuerpo-pistas').replaceChildren(pistas.length
    ? h('ol', { class: 'lista' }, pistas.map((p) => h('li', { class: 'nota' },
      recursos.tieneObjeto(p.id) ? recursos.objeto(p.id) : null,
      h('div', {},
        rico('h3', p.nombre),
        rico('p', p.descripcion)))))
    : vacio());
}

function pintarDeclaraciones(ctx, estado) {
  const declaraciones = declaracionesObtenidas(estado, ctx.caso);
  porId('cuerpo-declaraciones').replaceChildren(declaraciones.length
    ? h('ol', { class: 'lista' }, declaraciones.map((d) => h('li', { class: 'nota' },
      h('div', {}, h('h3', {}, d.quien), rico('p', d.dice)))))
    : vacio());
}

function pintarRelacionar(ctx, estado) {
  const { caso, ui } = ctx;
  const piezas = [...estado.pistas, ...estado.declaraciones];
  ui.piezasLibreta = ui.piezasLibreta.filter((id) => piezas.includes(id));
  const { avisoLibreta } = ui;
  const mensaje = avisoLibreta?.conclusion ?? avisoLibreta?.texto ?? '';
  const deducciones = deduccionesObtenidas(estado, caso);

  const relacionar = boton('relacionar', UI.relacionar, {
    class: 'boton boton--principal', id: 'boton-relacionar',
  });
  relacionar.disabled = ui.piezasLibreta.length === 0;

  porId('libreta-relacionar').replaceChildren(
    h('h3', { class: 'subtitulo' }, UI.relacionar),
    piezas.length
      ? h('div', { class: 'chips' }, piezas.map((id) =>
        chip('libreta', id, textoPieza(caso, id), ui.piezasLibreta.includes(id))))
      : vacio(),
    relacionar,
    rico('p', mensaje, { class: 'aviso aviso--papel', id: 'resultado-libreta', role: 'status', tabindex: '-1' }),
    h('h3', { class: 'subtitulo' }, UI.deducciones),
    deducciones.length
      ? h('ol', { class: 'lista' }, deducciones.map((d) => h('li', { class: 'nota' },
        h('div', {},
          rico('p', d.conclusion, { class: 'conclusion' }),
          rico('p', d.piezas.map((id) => textoPieza(caso, id)).join(' · '), { class: 'piezas' })))))
      : vacio(),
  );
}

export const pintarPlano = (ctx, estado) =>
  montarPlano(porId('cuerpo-plano'), ctx.caso, estado, ctx.ui.sala);

export function mostrarPestana(ctx) {
  const activa = ctx.ui.pestana ?? (esAncho() ? PESTANAS[0] : null);
  PESTANAS.forEach((id) => {
    const tab = porId(`tab-${id}`);
    const elegida = id === activa;
    tab.setAttribute('aria-selected', String(elegida));
    tab.tabIndex = elegida || (!activa && id === PESTANAS[0]) ? 0 : -1;
    porId(`panel-${id}`).hidden = !elegida;
  });
}

export function pintarPestanas(ctx, estado) {
  pintarPistas(ctx, estado);
  pintarDeclaraciones(ctx, estado);
  pintarRelacionar(ctx, estado);
  pintarPlano(ctx, estado);
  mostrarPestana(ctx);
}
