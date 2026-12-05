// Estado de una partida: crear y normalizar (lo que se restaura del almacén).

export const NIVELES_CONFIANZA = ['cerrado', 'cauto', 'abierto'];
export const NIVELES_AYUDA = ['suave', 'directa'];
export const VERSION_ESTADO = 2;

const ESTADOS_ACUSACION = ['en-curso', 'no-probado', 'resuelto'];

const esObjeto = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const numero = (x, porDefecto = 0) => (Number.isFinite(x) ? x : porDefecto);
const entero = (x, min, max, porDefecto = min) =>
  (Number.isInteger(x) ? Math.min(max, Math.max(min, x)) : porDefecto);

// Ids conocidos, sin repetir y en el orden en que llegaron.
const conocidos = (lista, mapa) =>
  (Array.isArray(lista) ? [...new Set(lista)].filter((id) => mapa.has(id)) : []);

function confianzaInicial(caso) {
  return Object.fromEntries(
    caso.grupos.filter((g) => g.confianzaInicial).map((g) => [g.id, g.confianzaInicial]),
  );
}

export function crearEstado(caso, { semilla = 1, ahoraMs = 0 } = {}) {
  return {
    version: VERSION_ESTADO,
    casoId: caso.id,
    capitulo: 1,
    vistos: [],
    pistas: [],
    declaraciones: [],
    deducciones: [],
    confianza: confianzaInicial(caso),
    ayudas: [],
    notas: '',
    acusacion: {
      estado: 'en-curso', paso: 1, fijados: [], errores: 0, semilla: semilla >>> 0, intentos: 1,
    },
    erroresTotales: 0,
    resuelto: false,
    completadoRegistrado: false,
    inicioMs: ahoraMs,
    actualizadoMs: ahoraMs,
  };
}

function normalizarAcusacion(caso, cruda, base) {
  const a = esObjeto(cruda) ? cruda : {};
  const total = caso.acusacion.pasos.length;
  const estado = ESTADOS_ACUSACION.includes(a.estado) ? a.estado : 'en-curso';

  // Los pasos fijados son consecutivos desde el 1.
  const fijados = [];
  for (const f of Array.isArray(a.fijados) ? a.fijados : []) {
    if (fijados.length >= total || !esObjeto(f) || f.n !== caso.acusacion.pasos[fijados.length].n
      || !esObjeto(f.respuesta)) break;
    fijados.push({ n: f.n, respuesta: structuredClone(f.respuesta) });
  }

  return {
    estado,
    paso: fijados.length + 1,
    fijados,
    errores: entero(a.errores, 0, caso.acusacion.maxErrores, 0),
    semilla: Number.isFinite(a.semilla) ? a.semilla >>> 0 : base.semilla,
    intentos: entero(a.intentos, 1, Number.MAX_SAFE_INTEGER, 1),
  };
}

export function normalizarEstado(caso, crudo) {
  if (!esObjeto(crudo) || crudo.version !== VERSION_ESTADO || crudo.casoId !== caso.id) return null;

  const base = crearEstado(caso);
  const { indice } = caso;
  const confianza = { ...base.confianza };
  for (const id of Object.keys(confianza)) {
    const valor = crudo.confianza?.[id];
    if (NIVELES_CONFIANZA.includes(valor)) confianza[id] = valor;
  }
  // Claves «X1:suave». Una directa sin su suave no puede existir.
  const idsAyudas = new Set(
    caso.deducciones.flatMap((d) => NIVELES_AYUDA.map((nivel) => `${d.id}:${nivel}`)),
  );
  const pagadas = conocidos(crudo.ayudas, idsAyudas);

  return {
    version: VERSION_ESTADO,
    casoId: caso.id,
    capitulo: entero(crudo.capitulo, 1, caso.capitulos.length),
    vistos: conocidos(crudo.vistos, indice.temas),
    pistas: conocidos(crudo.pistas, indice.pistas),
    declaraciones: conocidos(crudo.declaraciones, indice.declaraciones),
    deducciones: conocidos(crudo.deducciones, indice.deducciones),
    confianza,
    ayudas: pagadas.filter((clave) => !clave.endsWith(':directa')
      || pagadas.includes(clave.replace(':directa', ':suave'))),
    notas: typeof crudo.notas === 'string' ? crudo.notas : '',
    acusacion: normalizarAcusacion(caso, crudo.acusacion, base.acusacion),
    erroresTotales: entero(crudo.erroresTotales, 0, Number.MAX_SAFE_INTEGER, 0),
    resuelto: crudo.resuelto === true,
    completadoRegistrado: crudo.completadoRegistrado === true,
    inicioMs: numero(crudo.inicioMs),
    actualizadoMs: numero(crudo.actualizadoMs),
  };
}
