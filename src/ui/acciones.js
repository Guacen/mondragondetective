// Delegación de eventos: un solo listener por tipo de evento para toda la página.
import { NOMBRES_ACCIONES } from './acciones-nombres.js';
import { esAncho, porId } from './dom.js';
import { respuestaDe } from './vistas/acusacion.js';
import {
  PIEZAS_POR_PRUEBA, abrirDialogo, cerrarDialogo, pintarAyudas, pintarConfirmar, pintarPrueba,
  pintarSonido, pintarSalida, pintarVisor,
} from './vistas/dialogos.js';
import {
  PESTANAS, descartarNotas, mostrarPestana, pintarPlano, programarNotas, vaciarNotas,
} from './vistas/pestanas.js';

const alternar = (lista, id) => (lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id]);

// Cambia la selección en sitio, sin repintar, para no perder foco ni desplazamiento.
function elegirPieza(ctx, el) {
  const { ambito, id } = el.dataset;
  const { ui } = ctx;
  let seleccion;
  if (ambito === 'libreta') {
    seleccion = ui.piezasLibreta = alternar(ui.piezasLibreta, id);
    porId('boton-relacionar').disabled = seleccion.length === 0;
  } else if (ambito === 'prueba') {
    seleccion = ui.piezasPrueba = alternar(ui.piezasPrueba, id).slice(-PIEZAS_POR_PRUEBA);
    porId('boton-mostrar').disabled = seleccion.length !== PIEZAS_POR_PRUEBA;
    porId('cuenta-prueba').textContent = `${seleccion.length} / ${PIEZAS_POR_PRUEBA}`;
  } else if (ambito === 'piezas') {
    seleccion = ui.borrador.piezas = alternar(ui.borrador.piezas, id);
  } else {
    // 'declaracion' o 'pista' del paso de pareja: una sola de cada una.
    seleccion = ui.borrador[ambito] = ui.borrador[ambito].includes(id) ? [] : [id];
  }
  for (const otro of document.querySelectorAll(`[data-ambito="${ambito}"]`)) {
    otro.setAttribute('aria-pressed', String(seleccion.includes(otro.dataset.id)));
  }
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
  ui.pestana = !esAncho() && ui.pestana === id ? null : id;
  mostrarPestana(ctx);
}

const MANEJADORES = {
  'abrir-grupo': (ctx, el) => ctx.irA('grupo', { grupo: el.dataset.grupo }, '#titulo-grupo'),
  'volver-capitulo': (ctx) => ctx.irA('capitulo', {}, `[data-grupo="${ctx.ui.grupo}"]`),
  'ver-tema': (ctx, el) => ctx.partida.ejecutar('verTema', el.dataset.id),
  'avanzar': (ctx) => ctx.partida.ejecutar('avanzarCapitulo'),
  'releer-apertura': (ctx) => {
    ctx.ui.aperturaAbierta = !ctx.ui.aperturaAbierta;
    ctx.ui.enfocar = { selector: '[data-accion="releer-apertura"]' };
    ctx.pintar();
  },
  'pestana': (ctx, el) => elegirPestana(ctx, el.dataset.id),
  'abrir-prueba': (ctx, el) => {
    ctx.ui.piezasPrueba = [];
    pintarPrueba(ctx, ctx.partida.estado);
    abrirDialogo(ctx, 'dlg-prueba', el);
  },
  'elegir-pieza': elegirPieza,
  'mostrar-prueba': (ctx) => {
    if (ctx.ui.piezasPrueba.length !== PIEZAS_POR_PRUEBA) return;
    ctx.partida.ejecutar('confrontar', ctx.ui.grupo, [...ctx.ui.piezasPrueba]);
  },
  'relacionar': (ctx) => {
    if (ctx.ui.piezasLibreta.length) ctx.partida.ejecutar('relacionar', [...ctx.ui.piezasLibreta]);
  },
  'abrir-ayudas': (ctx, el) => {
    pintarAyudas(ctx, ctx.partida.estado);
    abrirDialogo(ctx, 'dlg-ayudas', el);
  },
  'pagar-ayuda': (ctx, el) => {
    ctx.ui.enfocar = { selector: `[data-ayuda="${el.dataset.id}"]` };
    ctx.partida.ejecutar('pagarAyuda', el.dataset.id);
  },
  'cerrar-dialogo': (ctx, el) => el.closest('dialog').close(),
  'empezar-de-nuevo': (ctx, el) => {
    pintarConfirmar();
    abrirDialogo(ctx, 'dlg-confirmar', el);
  },
  'confirmar-reinicio': (ctx) => {
    ctx.ui.disparador = null;
    cerrarDialogo('dlg-confirmar');
    descartarNotas();
    ctx.partida.reiniciar();
  },
  'abrir-acusacion': (ctx) => (ctx.partida.estado.resuelto
    ? ctx.irA('final', {}, '#titulo-final')
    : ctx.irA('acusacion', {}, '#titulo-acusacion, #titulo-fracaso')),
  'responder-paso': (ctx) => {
    if (ctx.ui.borrador) ctx.partida.ejecutar('responderPaso', respuestaDe(ctx.ui.borrador));
  },
  'reintentar': (ctx) => ctx.partida.ejecutar('reintentarReconstruccion'),
  'volver-notas': (ctx) => ctx.irA('capitulo', { pestana: 'libreta' }, '#tab-libreta'),
  'sala-plano': (ctx, el) => {
    const { id } = el.dataset;
    ctx.ui.sala = id;
    pintarPlano(ctx, ctx.partida.estado);
    document.querySelector(`.sala[data-id="${id}"]`)?.focus({ preventScroll: true });
  },
  'ver-objeto': (ctx, el) => {
    pintarVisor(ctx, el.dataset.id);
    abrirDialogo(ctx, 'dlg-visor', el);
  },
  'alternar-zoom': (ctx, el) => {
    el.setAttribute('aria-pressed', String(el.getAttribute('aria-pressed') !== 'true'));
  },
  'salir-portada': (ctx) => {
    vaciarNotas(ctx);
    location.href = '../index.html';
  },
  'abrir-sonido': (ctx, el) => {
    pintarSonido(ctx);
    abrirDialogo(ctx, 'dlg-sonido', el);
  },
  'alternar-sonido': (ctx) => {
    ctx.audio.alternarSilencio();
    pintarSonido(ctx);
  },
};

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

  if (evento.key === 'Escape' && !document.querySelector('dialog[open]') && !esAncho() && ctx.ui.pestana) {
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
    if (el.dataset.control !== 'opcion' || !ctx.ui.borrador) return;
    if (el.dataset.sub === undefined) ctx.ui.borrador.opcion = el.value;
    else ctx.ui.borrador.subrespuestas[Number(el.dataset.sub)] = el.value;
  });

  document.addEventListener('keydown', (evento) => alPulsarTecla(ctx, evento));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) vaciarNotas(ctx);
  });
  addEventListener('pagehide', () => vaciarNotas(ctx));
  matchMedia('(min-width: 900px)').addEventListener('change', () => mostrarPestana(ctx));
}
