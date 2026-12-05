// Estadísticas de la colección. Conserva la forma heredada de `mondragon_save`.

const CLAVE = 'mondragon_save';

function leerCrudo(almacen) {
  try {
    const dato = JSON.parse(almacen.getItem(CLAVE));
    return dato && typeof dato === 'object' && !Array.isArray(dato) ? dato : {};
  } catch {
    return {};
  }
}

const numero = (x) => (Number.isFinite(x) ? x : 0);

function sanear(crudo) {
  return {
    totalScore: numero(crudo.totalScore),
    casesSolved: numero(crudo.casesSolved),
    accuracy: Array.isArray(crudo.accuracy) ? crudo.accuracy.filter(Number.isFinite) : [],
    resueltos: Array.isArray(crudo.resueltos) ? crudo.resueltos.filter((x) => typeof x === 'string') : [],
  };
}

export function leerEstadisticas(almacen) {
  return sanear(leerCrudo(almacen));
}

export function registrarResolucion(almacen, { casoId, puntaje, precision }) {
  const crudo = leerCrudo(almacen);
  const actual = sanear(crudo);
  if (actual.resueltos.includes(casoId)) return actual;

  const nuevo = {
    totalScore: actual.totalScore + numero(puntaje),
    casesSolved: actual.casesSolved + 1,
    accuracy: [...actual.accuracy, numero(precision)],
    resueltos: [...actual.resueltos, casoId],
  };
  try { almacen.setItem(CLAVE, JSON.stringify({ ...crudo, ...nuevo })); } catch { /* en memoria */ }
  return nuevo;
}

export function calcularResultado(estado, caso) {
  const pasos = caso.acusacion.pasos.length;
  const directas = estado.ayudas.filter((clave) => clave.endsWith(':directa')).length;
  const suaves = estado.ayudas.length - directas;
  const puntaje = 100 - 3 * suaves - 7 * directas - 5 * estado.erroresTotales;
  return {
    puntaje: Math.max(0, Math.min(100, puntaje)),
    precision: Math.round((100 * pasos) / (pasos + estado.erroresTotales)),
  };
}
