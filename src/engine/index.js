// API pública del motor. Funciones puras: sin DOM, reloj ni azar propios.
export { prepararCaso } from './caso.js';
export { crearEstado, normalizarEstado } from './estado.js';
export {
  tiene, cumple, confianzaDe, gruposVisibles, temasDe, verTema, confrontar, relacionar,
  puedeAvanzar, avanzarCapitulo, ayudasDe, ayudasRestantes, pagarAyuda, escribirNotas,
  notaPlanoVisible, pistasObtenidas, declaracionesObtenidas, deduccionesObtenidas,
  preguntasDe, indicadoresDe, vistaEscena,
} from './reglas.js';
export { objetivosDe, siguienteObjetivo } from './objetivos.js';
export { piezasOfrecidas } from './bandeja.js';
export { vistaReloj } from './reloj.js';
export { MAX_TARJETA, partirEnTarjetas, tarjetasDeBloque } from './tarjetas.js';
export { vistaAcusacion, responderPaso, reintentarReconstruccion, barajar } from './acusacion.js';
export {
  VERSION_GUARDADO, claveGuardado, cargarPartida, guardarPartida, borrarPartida,
} from './guardado.js';
export { leerEstadisticas, registrarResolucion, calcularResultado } from './estadisticas.js';
export { MODOS, leerPreferencias, guardarPreferencias } from './preferencias.js';
export { validarCaso, simular } from './validador.js';
