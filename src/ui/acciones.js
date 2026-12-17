// Delegación de eventos: un solo listener por tipo de evento para toda la página.
import { MODOS, guardarPreferencias } from '../engine/preferencias.js';
import { NOMBRES_ACCIONES } from './acciones-nombres.js';
import { porId, ranuras, sinMovimiento } from './dom.js';
import { crearTablero } from './plano.js';
import { avanzarSecuencia } from './vinetas.js';
import { pintarAcusacion, respuestaDe } from './vistas/acusacion.js';
import {
  PIEZAS_POR_PRUEBA, abrirDialogo, actualizarMudo, cerrarDialogo, pintarConfirmar, pintarPlano,
  pintarPortadilla, pintarPrueba, pintarSonido, pintarVisor, pintarVisorVineta,
} from './vistas/dialogos.js';
import {
  PESTANAS, descartarNotas, mostrarPestana, pintarPestanas, programarNotas, vaciarNotas,
} from './vistas/pestanas.js';

const alternar = (lista, id) => (lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id]);

// Cambia las ranuras en sitio y activa el botón solo si están todas llenas.
function llenarRanuras(ctx, idRanuras, idBoton, seleccion) {
  const caja = porId(idRanuras);
  const cuantas = Number(caja.dataset.ranuras);
  caja.replaceWith(ranuras(ctx.caso, idRanuras, cuantas, seleccion));
  porId(idBoton).disabled = seleccion.length !== cuantas;
}

// Cambia la selección en sitio, sin repintar, para no perder foco ni desplazamiento.
function elegirPieza(ctx, el) {
  const { ambito, id } = el.dataset;
  const { ui } = ctx;
  let seleccion;
  if (ambito === 'pregunta') {
    const cuantas = Number(porId('ranuras-pregunta').dataset.ranuras);
    seleccion = ui.seleccion[ui.pregunta] = alternar(ui.seleccion[ui.pregunta] ?? [], id).slice(-cuantas);
    llenarRanuras(ctx, 'ranuras-pregunta', 'boton-relacionar', seleccion);
  } else if (ambito === 'prueba') {
    seleccion = ui.piezasPrueba = alternar(ui.piezasPrueba, id).slice(-PIEZAS_POR_PRUEBA);
    porId('boton-mostrar').disabled = seleccion.length !== PIEZAS_POR_PRUEBA;
    porId('cuenta-prueba').textContent = `${seleccion.length} / ${PIEZAS_POR_PRUEBA}`;
  } else if (ambito === 'piezas') {
    const cuantas = Number(porId('ranuras-acusacion').dataset.ranuras);
    seleccion = ui.borrador.piezas = alternar(ui.borrador.piezas, id).slice(-cuantas);
    llenarRanuras(ctx, 'ranuras-acusacion', 'boton-defender', seleccion);
  } else {
    // 'declaracion' o 'pista' del paso de pareja: una sola de cada una.
    seleccion = ui.borrador[ambito] = ui.borrador[ambito].includes(id) ? [] : [id];
  }
  for (const otro of document.querySelectorAll(`[data-ambito="${ambito}"]`)) {
    otro.setAttribute('aria-pressed', String(seleccion.includes(otro.dataset.id)));
  }
}

// Guarda el modo y repinta lo que ofrece piezas (libreta y acusación), sin mover el diálogo.
function cambiarModo(ctx, modo) {
  if (!MODOS.includes(modo) || modo === ctx.modo) return;
  ctx.modo = guardarPreferencias(ctx.almacen, { modo }).modo;
  const estado = ctx.partida.estado;
  pintarPestanas(ctx, estado);
  if (ctx.ui.vista === 'acusacion') pintarAcusacion(ctx, estado);
}

function elegirPestana(ctx, id) {
  const { ui } = ctx;
  if (!id) {
    const anterior = ui.pestana;
    ui.pestana = null;
    mostrarPestana(ctx);
    if (anterior) porId(`tab-${anterior}`).focus();
    return;
  }
  ui.pestana = ui.pestana === id ? null : id;
  mostrarPestana(ctx);
}

// Repinta solo el plano, conservando el desplazamiento y el foco.
function tocarTablero(ctx, el, cambios, selector) {
  const tablero = el.closest('[data-tablero]');
  const ambito = tablero.dataset.tablero;
  Object.assign(ctx.ui.tablero[ambito], { ficha: null, puerta: null, sala: null }, cambios);
  const nuevo = crearTablero(ctx, ctx.partida.estado, ambito);
  tablero.replaceWith(nuevo);
  nuevo.querySelector(selector)?.focus({ preventScroll: true });
}

function verLamina(ctx, el) {
  abrirDialogo('dlg-visor', el);
}

const MANEJADORES = {
  'abrir-grupo': (ctx, el) => ctx.irA('grupo', { grupo: el.dataset.grupo, lista: false }, '#titulo-grupo'),
  'volver-capitulo': (ctx) => ctx.irA('capitulo', {}, `[data-grupo="${ctx.ui.grupo}"]`),
  'ver-tema': (ctx, el) => ctx.partida.ejecutar('verTema', el.dataset.id),
  'alternar-lista': (ctx) => {
    ctx.ui.lista = !ctx.ui.lista;
    ctx.ui.enfocar = { selector: '[data-accion="alternar-lista"]' };
    ctx.pintar();
  },
  'avanzar': (ctx) => ctx.partida.ejecutar('avanzarCapitulo'),
  'pasar-capitulo': (ctx) => {
    ctx.ui.cierre = null;
    scrollTo(0, 0);
    ctx.pintar();
    ctx.abrirPortadilla(ctx.partida.estado.capitulo);
  },
  'releer-apertura': (ctx) => {
    ctx.ui.aperturaAbierta = !ctx.ui.aperturaAbierta;
    // Al releer se muestra entera.
    if (ctx.ui.aperturaAbierta) ctx.ui.pasos[`apertura-${ctx.partida.estado.capitulo}`] = Infinity;
    ctx.ui.enfocar = { selector: '[data-accion="releer-apertura"]' };
    ctx.pintar();
  },
  'siguiente-vineta': (ctx, el) => avanzarSecuencia(ctx, el.closest('[data-secuencia]')),
  'ver-todo': (ctx, el) => avanzarSecuencia(ctx, el.closest('[data-secuencia]'), true),
  'pestana': (ctx, el) => elegirPestana(ctx, el.dataset.id),
  'abrir-pregunta': (ctx, el) => {
    const { id } = el.dataset;
    ctx.ui.pregunta = ctx.ui.pregunta === id ? null : id;
    ctx.ui.avisoLibreta = null;
    pintarPestanas(ctx, ctx.partida.estado);
    document.querySelector(`[data-accion="abrir-pregunta"][data-id="${id}"]`)?.focus();
  },
  'elegir-pieza': elegirPieza,
  'relacionar': (ctx, el) => {
    const { id } = el.dataset;
    ctx.partida.ejecutar('relacionar', id, [...(ctx.ui.seleccion[id] ?? [])]);
  },
  'pagar-ayuda': (ctx, el) => {
    const { id, nivel } = el.dataset;
    ctx.ui.enfocar = { selector: `.ayuda--pagada[data-ayuda="${id}-${nivel}"]` };
    ctx.partida.ejecutar('pagarAyuda', id, nivel);
  },
  'abrir-prueba': (ctx, el) => {
    ctx.ui.piezasPrueba = [];
    pintarPrueba(ctx, ctx.partida.estado);
    abrirDialogo('dlg-prueba', el);
  },
  'mostrar-prueba': (ctx) => {
    if (ctx.ui.piezasPrueba.length !== PIEZAS_POR_PRUEBA) return;
    ctx.partida.ejecutar('confrontar', ctx.ui.grupo, [...ctx.ui.piezasPrueba]);
  },
  'abrir-plano': (ctx, el) => {
    pintarPlano(ctx, ctx.partida.estado);
    abrirDialogo('dlg-plano', el);
    ctx.audio.efecto('pagina');
  },
  'hora-plano': (ctx, el) => {
    const { hora } = el.dataset;
    tocarTablero(ctx, el, { hora }, `[data-hora="${hora}"]`);
    ctx.audio.efecto('pagina');
  },
  'ficha-plano': (ctx, el) => {
    const { id, puerta } = el.dataset;
    tocarTablero(ctx, el, id ? { ficha: id } : { puerta }, id ? `.ficha[data-id="${id}"]` : '.toque-puerta');
  },
  'sala-plano': (ctx, el) => {
    const { id } = el.dataset;
    tocarTablero(ctx, el, { sala: id }, `.sala[data-id="${id}"]`);
  },
  'abrir-acusacion': (ctx) => (ctx.partida.estado.resuelto
    ? ctx.irA('final', {}, '#titulo-final')
    : ctx.irA('acusacion', {}, '#titulo-acusacion, #titulo-fracaso')),
  'responder-paso': (ctx) => {
    if (ctx.ui.borrador) ctx.partida.ejecutar('responderPaso', respuestaDe(ctx.ui.borrador));
  },
  'reintentar': (ctx) => ctx.partida.ejecutar('reintentarReconstruccion'),
  'volver-notas': (ctx) => ctx.irA('capitulo', { pestana: 'libreta' }, '#tab-libreta'),
  'etapa-final': (ctx, el) => {
    const { etapa } = el.dataset;
    ctx.ui.etapa = etapa;
    if (etapa === 'desenlace') ctx.ui.pasos.desenlace = Infinity;
    ctx.ui.enfocar = { selector: etapa === 'desenlace' ? '#titulo-final' : '#titulo-etapa' };
    window.scrollTo({ top: 0, behavior: sinMovimiento() ? 'auto' : 'smooth' });
    ctx.pintar();
    if (etapa === 'epilogo') ctx.abrirPortadilla('epilogo');
  },
  'ver-objeto': (ctx, el) => {
    pintarVisor(ctx, el.dataset.id);
    verLamina(ctx, el);
  },
  'ver-vineta': (ctx, el) => {
    pintarVisorVineta(ctx, el.dataset.id, el.querySelector('img')?.alt ?? '');
    verLamina(ctx, el);
  },
  'alternar-zoom': (ctx, el) => {
    el.setAttribute('aria-pressed', String(el.getAttribute('aria-pressed') !== 'true'));
  },
  'cerrar-dialogo': (ctx, el) => {
    const dialogo = el.closest('dialog');
    if (dialogo.id === 'dlg-portadilla') ctx.audio.efecto('pagina');
    dialogo.close();
  },
  'empezar-de-nuevo': (ctx, el) => {
    pintarConfirmar();
    abrirDialogo('dlg-confirmar', el);
  },
  'confirmar-reinicio': (ctx) => {
    cerrarDialogo('dlg-confirmar', { sinFoco: true });
    descartarNotas();
    ctx.partida.reiniciar();
  },
  'salir-portada': (ctx) => {
    vaciarNotas(ctx);
    location.href = '../index.html';
  },
  'abrir-sonido': (ctx, el) => {
    pintarSonido(ctx);
    abrirDialogo('dlg-sonido', el);
  },
  'alternar-sonido': (ctx) => {
    ctx.audio.alternarSilencio();
    actualizarMudo(ctx);
    if (porId('dlg-sonido').open) pintarSonido(ctx);
  },
};

// La portadilla vive con las demás capas; aquí se ofrece al arranque y a las acciones.
export function abrirPortadilla(ctx, clave) {
  pintarPortadilla(ctx, clave);
  const titulo = clave === 'epilogo' ? porId('titulo-etapa') : porId('titulo-capitulo');
  abrirDialogo('dlg-portadilla', titulo);
}

function comprobarNombres() {
  const claves = Object.keys(MANEJADORES);
  const iguales = claves.length === NOMBRES_ACCIONES.length
    && NOMBRES_ACCIONES.every((nombre) => claves.includes(nombre));
  if (!iguales) throw new Error('Las acciones no coinciden con acciones-nombres.js');
}

function alPulsarTecla(ctx, evento) {
  const objetivo = evento.target;

  const tab = objetivo.closest?.('[role="tab"]');
  if (tab) {
    const actual = PESTANAS.indexOf(tab.dataset.id);
    const destino = {
      ArrowRight: (actual + 1) % PESTANAS.length,
      ArrowLeft: (actual - 1 + PESTANAS.length) % PESTANAS.length,
      Home: 0,
      End: PESTANAS.length - 1,
    }[evento.key];
    if (destino !== undefined) {
      evento.preventDefault();
      ctx.ui.pestana = PESTANAS[destino];
      mostrarPestana(ctx);
      porId(`tab-${PESTANAS[destino]}`).focus();
      return;
    }
  }

  if (evento.key === 'Escape' && !document.querySelector('dialog[open]') && ctx.ui.pestana) {
    elegirPestana(ctx, '');
    return;
  }

  // Las salas del plano son SVG con role="button": Intro y espacio equivalen a pulsar.
  if ((evento.key === 'Enter' || evento.key === ' ') && objetivo.getAttribute?.('role') === 'button'
    && objetivo.dataset.accion) {
    evento.preventDefault();
    objetivo.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
}

export function conectarAcciones(ctx) {
  if (import.meta.env.DEV) comprobarNombres();

  document.addEventListener('click', (evento) => {
    const el = evento.target.closest?.('[data-accion]');
    if (!el || el.disabled) return;
    MANEJADORES[el.dataset.accion]?.(ctx, el);
  });

  document.addEventListener('input', (evento) => {
    const { control } = evento.target.dataset;
    if (control === 'volumen') ctx.audio.fijarVolumen(Number(evento.target.value));
    if (control === 'notas') programarNotas(ctx);
  });

  document.addEventListener('change', (evento) => {
    const el = evento.target;
    if (el.dataset.control === 'modo') {
      cambiarModo(ctx, el.value);
      return;
    }
    if (el.dataset.control !== 'opcion' || !ctx.ui.borrador) return;
    if (el.dataset.sub === undefined) ctx.ui.borrador.opcion = el.value;
    else ctx.ui.borrador.subrespuestas[Number(el.dataset.sub)] = el.value;
  });

  document.addEventListener('keydown', (evento) => alPulsarTecla(ctx, evento));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) vaciarNotas(ctx);
  });
  addEventListener('pagehide', () => vaciarNotas(ctx));
}
