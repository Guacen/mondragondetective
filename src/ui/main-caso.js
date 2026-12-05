// Arranque de la página de un caso. El caso lo decide <body data-caso="…">.
import './estilos/base.css';
import './estilos/caso.css';
import { prepararCaso } from '../engine/caso.js';
import { ayudasRestantes } from '../engine/reglas.js';
import { crearPartida } from '../app/partida.js';
import { crearNube } from '../app/nube.js';
import { conectarAcciones } from './acciones.js';
import { crearAudio } from './audio.js';
import { esAncho, h, porId, sinMovimiento } from './dom.js';
import { conectarNativo, decidirAtras } from './nativo.js';
import { crearRecursos } from './recursos.js';
import { UI } from './texto.js';
import { pintarAcusacion, pintarFinal } from './vistas/acusacion.js';
import { pintarCapitulo } from './vistas/capitulo.js';
import {
  abrirDialogo, cerrarDialogo, montarDialogos, pintarAyudas, pintarSalida,
} from './vistas/dialogos.js';
import { pintarGrupo } from './vistas/grupo.js';
import {
  montarPestanas, mostrarPestana, pintarPestanas, vaciarNotas,
} from './vistas/pestanas.js';

const cargadores = import.meta.glob('../data/*/index.js');

const PINTORES = {
  capitulo: pintarCapitulo,
  grupo: pintarGrupo,
  acusacion: pintarAcusacion,
  final: pintarFinal,
};

// Sin almacén (modo privado, permisos) se juega en memoria.
function almacenDelNavegador() {
  try {
    return window.localStorage;
  } catch {
    const memoria = new Map();
    return {
      getItem: (clave) => memoria.get(clave) ?? null,
      setItem: (clave, valor) => memoria.set(clave, String(valor)),
      removeItem: (clave) => memoria.delete(clave),
    };
  }
}

const uiInicial = () => ({
  vista: 'capitulo',
  grupo: null,
  respuesta: null,
  cierre: null,
  aperturaAbierta: true,
  aviso: null,
  avisoPartida: false,
  pestana: null,
  sala: null,
  piezasLibreta: [],
  avisoLibreta: null,
  piezasPrueba: [],
  borrador: null,
  objecion: null,
  incompleto: false,
  disparador: null,
  enfocar: null,
});

function contextoDeAudio(ctx, estado) {
  const { ui, caso } = ctx;
  if (ui.vista === 'grupo') {
    return caso.indice.grupos.get(ui.grupo).tipo === 'personaje' ? 'grupoPersonaje' : 'grupoLugar';
  }
  if (ui.vista === 'acusacion') return estado.acusacion.estado === 'en-curso' ? 'acusacion' : 'final';
  return ui.vista === 'final' ? 'final' : 'capitulo';
}

function pintarCabecera(ctx, estado) {
  porId('texto-ayudas').textContent = UI.ayudas;
  porId('ayudas-restantes').textContent = String(ayudasRestantes(estado, ctx.caso));
}

function aplicarFoco(ctx) {
  const pendiente = ctx.ui.enfocar;
  ctx.ui.enfocar = null;
  const el = pendiente && document.querySelector(pendiente.selector);
  if (!el) return;
  el.focus({ preventScroll: true });
  if (pendiente.desplazar) {
    const destino = document.querySelector(pendiente.desplazar) ?? el;
    destino.scrollIntoView({ block: 'start', behavior: sinMovimiento() ? 'auto' : 'smooth' });
  }
}

function pintar(ctx) {
  const estado = ctx.partida.estado;
  const { ui } = ctx;
  for (const nombre of Object.keys(PINTORES)) {
    const seccion = porId(`vista-${nombre}`);
    seccion.hidden = nombre !== ui.vista;
    if (nombre !== ui.vista) seccion.replaceChildren();
  }
  document.body.dataset.vista = ui.vista;
  PINTORES[ui.vista](ctx, estado);
  pintarCabecera(ctx, estado);
  pintarPestanas(ctx, estado);
  if (porId('dlg-ayudas').open) pintarAyudas(ctx, estado);
  ctx.audio.contexto(contextoDeAudio(ctx, estado));
  aplicarFoco(ctx);
}

// Traduce el resultado de una acción del motor a lo que se ve.
function reflejar(ctx, accion, resultado) {
  const { ui, caso } = ctx;
  const { tipo } = resultado;

  switch (accion) {
    case 'verTema':
      if (tipo === 'invalida') return;
      ui.respuesta = {
        tipo,
        titulo: caso.indice.temas.get(resultado.temaId)?.titulo,
        bloques: resultado.bloques,
        nuevos: resultado.nuevos,
      };
      ui.enfocar = { selector: '#respuesta', desplazar: '#respuesta' };
      break;
    case 'confrontar':
      // Sin texto narrativo, el diálogo se queda abierto.
      if (!['acierto', 'fallo', 'repetida'].includes(tipo)) return;
      ui.disparador = null;
      cerrarDialogo('dlg-prueba');
      ui.respuesta = {
        tipo,
        titulo: caso.indice.temas.get(resultado.temaId)?.titulo,
        bloques: resultado.bloques,
        nuevos: resultado.nuevos,
      };
      // Se desplaza hasta el retrato para que se vea el cambio de gesto.
      ui.enfocar = { selector: '#respuesta', desplazar: '#ficha-cabeza' };
      break;
    case 'relacionar':
      ui.avisoLibreta = resultado;
      if (tipo === 'deduccion') ui.piezasLibreta = [];
      ui.enfocar = { selector: '#resultado-libreta' };
      break;
    case 'avanzarCapitulo':
      if (tipo === 'avanza') {
        Object.assign(ui, { cierre: resultado.cierre, aperturaAbierta: true, aviso: null, avisoPartida: false });
        ui.enfocar = { selector: '#titulo-capitulo' };
        scrollTo(0, 0);
      } else if (tipo === 'bloqueado') {
        ui.aviso = resultado.texto;
        ui.enfocar = { selector: '#aviso-capitulo' };
      }
      break;
    case 'responderPaso':
      ui.incompleto = tipo === 'invalida';
      ui.objecion = tipo === 'rechazado' ? resultado.objecion : null;
      if (tipo === 'resuelto') {
        ui.vista = 'final';
        ui.pestana = null;
        ui.enfocar = { selector: '#titulo-final' };
        scrollTo(0, 0);
      } else if (tipo === 'no-probado') {
        ui.enfocar = { selector: '#titulo-fracaso' };
        scrollTo(0, 0);
      } else if (tipo === 'aceptado') {
        ui.enfocar = { selector: '#titulo-paso', desplazar: '#titulo-paso' };
      } else {
        ui.enfocar = { selector: '#objecion' };
      }
      break;
    case 'reintentarReconstruccion':
      Object.assign(ui, { borrador: null, objecion: null, incompleto: false });
      ui.enfocar = { selector: '#titulo-acusacion' };
      scrollTo(0, 0);
      break;
    case 'reiniciar':
      Object.assign(ui, uiInicial());
      ui.enfocar = { selector: '#titulo-capitulo' };
      scrollTo(0, 0);
      break;
    default:
      break;
  }
  ctx.pintar();
}

function atrasEnCaso(ctx) {
  const dialogo = document.querySelector('dialog[open]');
  const decision = decidirAtras({
    dialogoAbierto: Boolean(dialogo),
    panelAbierto: !esAncho() && ctx.ui.pestana !== null,
    vista: ctx.ui.vista,
  });
  if (decision === 'cerrar-dialogo') dialogo.close();
  else if (decision === 'cerrar-panel') {
    ctx.ui.pestana = null;
    mostrarPestana(ctx);
  } else if (decision === 'al-capitulo') ctx.irA('capitulo');
  else if (decision === 'a-portada') {
    vaciarNotas(ctx);
    location.href = '../index.html';
  } else {
    pintarSalida();
    abrirDialogo(ctx, 'dlg-confirmar', null);
  }
}

async function arrancar() {
  const casoId = document.body.dataset.caso;
  const { default: datos } = await cargadores[`../data/${casoId}/index.js`]();
  const caso = prepararCaso(datos);
  const almacen = almacenDelNavegador();
  const partida = crearPartida({ caso, almacen, nube: crearNube(caso.id) });

  const ctx = {
    caso,
    partida,
    audio: crearAudio({ caso, almacen }),
    recursos: crearRecursos(caso),
    ui: uiInicial(),
  };
  ctx.pintar = () => pintar(ctx);
  ctx.irA = (vista, cambios = {}, selector = null) => {
    Object.assign(ctx.ui, {
      vista, respuesta: null, cierre: null, aviso: null, avisoPartida: false, pestana: null,
      aperturaAbierta: false, objecion: null, incompleto: false,
    }, cambios);
    ctx.ui.enfocar = selector ? { selector } : null;
    scrollTo(0, 0);
    ctx.pintar();
  };

  const { acusacion } = partida.estado;
  if (acusacion.estado === 'resuelto') ctx.ui.vista = 'final';
  else if (acusacion.estado === 'no-probado') ctx.ui.vista = 'acusacion';
  ctx.ui.aperturaAbierta = !partida.restaurada;
  ctx.ui.avisoPartida = partida.aviso !== null;

  montarPestanas(ctx);
  montarDialogos(ctx);
  conectarAcciones(ctx);
  porId('abrir-sonido').hidden = !ctx.audio.estado.hayAudio;
  partida.suscribir(({ accion, resultado }) => {
    // La libreta se guarda mientras se escribe: repintar movería el cursor.
    if (accion !== 'escribirNotas') reflejar(ctx, accion, resultado);
  });
  ctx.pintar();
  conectarNativo(() => atrasEnCaso(ctx)).catch((error) => console.warn('[Nativo]', error));
}

arrancar().catch((error) => {
  console.error('[Caso]', error);
  porId('principal').replaceChildren(h('p', { class: 'aviso', role: 'alert' }, UI.errorCarga));
});
