// Controlador de una partida: motor + guardado + nube + suscriptores. No toca el DOM.
import { crearEstado } from '../engine/estado.js';
import {
  avanzarCapitulo, confrontar, escribirNotas, pagarAyuda, relacionar, verTema,
} from '../engine/reglas.js';
import { reintentarReconstruccion, responderPaso } from '../engine/acusacion.js';
import { borrarPartida, cargarPartida, guardarPartida } from '../engine/guardado.js';
import { calcularResultado, registrarResolucion } from '../engine/estadisticas.js';

const ACCIONES = {
  verTema,
  confrontar,
  relacionar,
  avanzarCapitulo,
  pagarAyuda,
  escribirNotas: (estado, _caso, texto) => escribirNotas(estado, texto),
  responderPaso,
  reintentarReconstruccion,
};

export function crearPartida({
  caso, almacen, nube = null, semilla = null, ahora = () => Date.now(),
}) {
  const suscriptores = new Set();
  const estadoNuevo = () => crearEstado(caso, {
    semilla: semilla ?? (Math.random() * 2 ** 32) >>> 0,
    ahoraMs: ahora(),
  });

  const cargada = cargarPartida(almacen, caso);
  const restaurada = cargada.estado !== null;
  let estado = cargada.estado ?? estadoNuevo();

  // La nube y los suscriptores nunca pueden tumbar la partida.
  const aSalvo = (fn) => {
    try { fn(); } catch (error) { console.warn('[Partida]', error); }
  };
  const guardar = () => {
    estado.actualizadoMs = ahora();
    if (!guardarPartida(almacen, estado)) console.warn('[Partida] No se pudo guardar; se juega en memoria.');
  };
  const avisar = (accion, resultado) => {
    for (const fn of suscriptores) {
      aSalvo(() => fn({ accion, resultado, estado: structuredClone(estado) }));
    }
  };

  function registrar() {
    const { puntaje, precision } = calcularResultado(estado, caso);
    registrarResolucion(almacen, { casoId: caso.id, puntaje, precision });
    aSalvo(() => nube?.completar({
      puntaje,
      ayudas: estado.ayudas.length,
      pistas: [...estado.pistas],
      segundos: Math.max(0, Math.round((ahora() - estado.inicioMs) / 1000)),
      acusado: caso.acusacion.pasos.at(-1).correcta,
    }));
    estado.completadoRegistrado = true;
    guardar();
  }

  return {
    get estado() { return structuredClone(estado); },
    restaurada,
    aviso: cargada.aviso,

    suscribir(fn) {
      suscriptores.add(fn);
      return () => suscriptores.delete(fn);
    },

    ejecutar(accion, ...args) {
      if (!Object.hasOwn(ACCIONES, accion)) throw new Error(`Acción desconocida: ${accion}`);
      const salida = ACCIONES[accion](estado, caso, ...args);
      estado = salida.estado;
      guardar();
      aSalvo(() => nube?.guardar(structuredClone(estado)));
      if (salida.resultado.tipo === 'resuelto' && !estado.completadoRegistrado) registrar();
      avisar(accion, salida.resultado);
      return salida.resultado;
    },

    reiniciar() {
      borrarPartida(almacen, caso.id);
      estado = estadoNuevo();
      avisar('reiniciar', { tipo: 'reiniciada' });
    },
  };
}
