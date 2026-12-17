// Reglas de la investigación. Funciones puras: las acciones devuelven { estado, resultado }
// con un estado nuevo y no mutan la entrada.
import { NIVELES_AYUDA, NIVELES_CONFIANZA } from './estado.js';

const sinNovedades = () => ({ pistas: [], declaraciones: [] });
const mismoConjunto = (a, b) =>
  a.length === b.length && new Set(a).size === a.length && a.every((x) => b.includes(x));

export function tiene(estado, caso, id) {
  switch (caso.tipoDe(id)) {
    case 'pista': return estado.pistas.includes(id);
    case 'declaracion': return estado.declaraciones.includes(id);
    case 'deduccion': return estado.deducciones.includes(id);
    case 'tema': return estado.vistos.includes(id);
    default: return false;
  }
}

export function cumple(estado, caso, ids) {
  return ids.every((id) => tiene(estado, caso, id));
}

// Una pieza es algo que se puede enseñar o relacionar: pista, declaración o deducción obtenida.
const esPiezaObtenida = (estado, caso, id) => caso.tipoDe(id) !== 'tema' && tiene(estado, caso, id);

export function confianzaDe(estado, grupoId) {
  return estado.confianza[grupoId] ?? null;
}

function moverConfianza(estado, grupoId, delta) {
  const antes = confianzaDe(estado, grupoId);
  if (antes === null || !delta) return { antes, despues: antes };
  const i = NIVELES_CONFIANZA.indexOf(antes) + delta;
  const despues = NIVELES_CONFIANZA[Math.min(NIVELES_CONFIANZA.length - 1, Math.max(0, i))];
  estado.confianza[grupoId] = despues;
  return { antes, despues };
}

function anotar(estado, caso, ids) {
  const nuevos = sinNovedades();
  for (const id of ids) {
    const destino = { pista: 'pistas', declaracion: 'declaraciones' }[caso.tipoDe(id)];
    if (!destino || estado[destino].includes(id)) continue;
    estado[destino].push(id);
    nuevos[destino].push(id);
  }
  return nuevos;
}

function temaDisponible(estado, caso, tema) {
  if (tema.tipo === 'confrontacion' && tema.modo === 'prueba') return false;
  if (estado.vistos.includes(tema.id)) return true;
  if (tema.cap > estado.capitulo || !cumple(estado, caso, tema.pide)) return false;
  return !tema.solo || confianzaDe(estado, tema.grupo) === tema.solo;
}

export function temasDe(estado, caso, grupoId) {
  return caso.temas
    .filter((t) => t.grupo === grupoId && temaDisponible(estado, caso, t))
    .map((t) => ({ id: t.id, titulo: t.titulo, visto: estado.vistos.includes(t.id) }));
}

function puedeConfrontar(estado, caso, grupo) {
  return grupo.tipo === 'personaje'
    && (caso.indice.cfPorGrupo.get(grupo.id) ?? [])
      .some((t) => t.modo === 'prueba' && t.cap <= estado.capitulo);
}

export function gruposVisibles(estado, caso) {
  return caso.grupos
    .filter((g) => temasDe(estado, caso, g.id).length > 0 || puedeConfrontar(estado, caso, g))
    .map((g) => ({
      id: g.id,
      titulo: g.titulo,
      tipo: g.tipo,
      confianza: confianzaDe(estado, g.id),
      puedeConfrontar: puedeConfrontar(estado, caso, g),
      ...indicadoresDe(estado, caso, g.id),
    }));
}

// Dos avisos sin cifras: hay algo sin preguntar, o ya se tienen las dos piezas de un careo.
export function indicadoresDe(estado, caso, grupoId) {
  return {
    novedad: temasDe(estado, caso, grupoId).some((t) => !t.visto),
    careo: (caso.indice.cfPorGrupo.get(grupoId) ?? []).some((t) => t.modo === 'prueba'
      && t.cap <= estado.capitulo && !estado.vistos.includes(t.id) && cumple(estado, caso, t.pide)),
  };
}

// Zonas tocables de la escena: solo las que ya se pueden examinar.
export function vistaEscena(estado, caso) {
  const { grupo, zonas } = caso.escena;
  const temas = new Map(temasDe(estado, caso, grupo).map((t) => [t.id, t]));
  return zonas
    .filter((z) => temas.has(z.tema))
    .map(({ tema, x, y, w, h }) => ({ ...temas.get(tema), x, y, w, h }));
}

// Cerrado, el personaje rehúsa solo la conversación que no anota nada y que nada exige.
function rehusa(estado, caso, grupo, tema) {
  return grupo.tipo === 'personaje'
    && confianzaDe(estado, grupo.id) === 'cerrado'
    && tema.tipo === 'tema'
    && tema.da.length === 0
    && !caso.indice.requeridos.has(tema.id)
    && !estado.vistos.includes(tema.id);
}

export function verTema(estado, caso, temaId) {
  const nuevo = structuredClone(estado);
  const tema = caso.indice.temas.get(temaId);
  if (!tema || !temaDisponible(nuevo, caso, tema)) {
    return {
      estado: nuevo,
      resultado: {
        tipo: 'invalida', temaId, grupoId: tema?.grupo ?? null, bloques: [],
        nuevos: sinNovedades(), confianza: { antes: null, despues: null },
      },
    };
  }

  const grupo = caso.indice.grupos.get(tema.grupo);
  const actual = confianzaDe(nuevo, grupo.id);
  const base = { temaId, grupoId: grupo.id };

  if (rehusa(nuevo, caso, grupo, tema)) {
    return {
      estado: nuevo,
      resultado: {
        ...base,
        tipo: 'rehusa',
        bloques: [{ tipo: 'dialogo', quien: grupo.titulo.split(' ')[0], texto: grupo.rehuso }],
        nuevos: sinNovedades(),
        confianza: { antes: actual, despues: actual },
      },
    };
  }

  let nuevos = sinNovedades();
  let confianza = { antes: actual, despues: actual };
  if (!nuevo.vistos.includes(tema.id)) {
    nuevo.vistos.push(tema.id);
    nuevos = anotar(nuevo, caso, tema.da);
    confianza = moverConfianza(nuevo, grupo.id, tema.conf);
  }
  return {
    estado: nuevo,
    resultado: { ...base, tipo: 'respuesta', bloques: tema.bloques, nuevos, confianza },
  };
}

export function confrontar(estado, caso, grupoId, piezas) {
  const nuevo = structuredClone(estado);
  const grupo = caso.indice.grupos.get(grupoId);
  const actual = confianzaDe(nuevo, grupoId);
  const sinEfecto = (tipo, extra = {}) => ({
    estado: nuevo,
    resultado: {
      tipo, bloques: [], nuevos: sinNovedades(),
      confianza: { antes: actual, despues: actual }, ...extra,
    },
  });

  const validas = Array.isArray(piezas) && piezas.length === 2 && piezas[0] !== piezas[1]
    && piezas.every((id) => esPiezaObtenida(nuevo, caso, id));
  if (!grupo?.fallo || !validas) return sinEfecto('invalida');

  const careo = (caso.indice.cfPorGrupo.get(grupoId) ?? [])
    .find((t) => t.modo === 'prueba' && mismoConjunto(t.pide, piezas));

  if (!careo) {
    const confianza = moverConfianza(nuevo, grupoId, grupo.fallo.conf);
    return {
      estado: nuevo,
      resultado: { tipo: 'fallo', bloques: grupo.fallo.bloques, nuevos: sinNovedades(), confianza },
    };
  }
  if (careo.cap > nuevo.capitulo) return sinEfecto('no-disponible');
  if (nuevo.vistos.includes(careo.id)) {
    return sinEfecto('repetida', { temaId: careo.id, bloques: careo.bloques });
  }

  nuevo.vistos.push(careo.id);
  const nuevos = anotar(nuevo, caso, careo.da);
  const confianza = moverConfianza(nuevo, grupoId, 1);
  return {
    estado: nuevo,
    resultado: { tipo: 'acierto', temaId: careo.id, bloques: careo.bloques, nuevos, confianza },
  };
}

// Una pregunta aparece en la libreta cuando se tiene su primera pieza.
export const preguntaVisible = (estado, caso, deduccion) => estado.deducciones.includes(deduccion.id)
  || deduccion.piezas.some((id) => tiene(estado, caso, id));

// Se prueba una pregunta llenando todas sus ranuras. Se dice cuántas encajan, nunca cuáles.
export function relacionar(estado, caso, preguntaId, piezas) {
  const nuevo = structuredClone(estado);
  const salida = (resultado) => ({ estado: nuevo, resultado });
  const deduccion = caso.indice.deducciones.get(preguntaId);
  if (!deduccion || !preguntaVisible(nuevo, caso, deduccion)) return salida({ tipo: 'invalida' });

  const { id, conclusion } = deduccion;
  if (nuevo.deducciones.includes(id)) return salida({ tipo: 'repetida', id, conclusion });

  const de = deduccion.piezas.length;
  const validas = Array.isArray(piezas) && piezas.length === de && new Set(piezas).size === de
    && piezas.every((p) => ['pista', 'declaracion'].includes(caso.tipoDe(p)) && tiene(nuevo, caso, p));
  if (!validas) return salida({ tipo: 'invalida', id });

  const encajan = piezas.filter((p) => deduccion.piezas.includes(p)).length;
  if (encajan < de) {
    return salida({ tipo: 'no-casan', id, encajan, de, texto: caso.deduccionFallida });
  }
  nuevo.deducciones.push(id);
  return salida({ tipo: 'deduccion', id, conclusion });
}

// Las preguntas visibles. Sin resolver no llevan piezas ni conclusión; las ayudas, solo si se pagaron.
export function preguntasDe(estado, caso) {
  return caso.deducciones
    .filter((d) => preguntaVisible(estado, caso, d))
    .map((d) => {
      const resuelta = estado.deducciones.includes(d.id);
      const ayuda = (nivel) => {
        const pagada = estado.ayudas.includes(`${d.id}:${nivel}`);
        return {
          pagada,
          disponible: !pagada && !resuelta
            && (nivel === 'suave' || estado.ayudas.includes(`${d.id}:suave`)),
          texto: pagada ? d.ayudas[nivel] : null,
        };
      };
      return {
        id: d.id,
        pregunta: d.pregunta,
        ranuras: d.piezas.length,
        resuelta,
        piezas: resuelta ? [...d.piezas] : null,
        conclusion: resuelta ? d.conclusion : null,
        ayudas: { suave: ayuda('suave'), directa: ayuda('directa') },
      };
    });
}

const capituloSiguiente = (estado, caso) => caso.capitulos.find((c) => c.n === estado.capitulo + 1);

export function puedeAvanzar(estado, caso) {
  const siguiente = capituloSiguiente(estado, caso);
  return Boolean(siguiente) && cumple(estado, caso, siguiente.requisitos);
}

export function avanzarCapitulo(estado, caso) {
  const nuevo = structuredClone(estado);
  const siguiente = capituloSiguiente(nuevo, caso);
  if (!siguiente) return { estado: nuevo, resultado: { tipo: 'ultimo' } };
  if (!puedeAvanzar(nuevo, caso)) {
    return { estado: nuevo, resultado: { tipo: 'bloqueado', texto: caso.textos.capituloBloqueado } };
  }
  const actual = caso.capitulos.find((c) => c.n === nuevo.capitulo);
  nuevo.capitulo = siguiente.n;
  return {
    estado: nuevo,
    resultado: {
      tipo: 'avanza', capitulo: siguiente.n, cierre: actual.cierre, apertura: siguiente.apertura,
    },
  };
}

// Ayuda de una pregunta abierta, 'suave' o 'directa'. Sin límite; cada una se paga una vez.
export function pagarAyuda(estado, caso, preguntaId, nivel) {
  const nuevo = structuredClone(estado);
  const deduccion = caso.indice.deducciones.get(preguntaId);
  const salida = (tipo, texto) => ({
    estado: nuevo,
    resultado: texto === undefined ? { tipo } : { tipo, texto },
  });

  if (!deduccion || !NIVELES_AYUDA.includes(nivel) || !preguntaVisible(nuevo, caso, deduccion)) {
    return salida('no-disponible');
  }
  const clave = `${preguntaId}:${nivel}`;
  if (nuevo.ayudas.includes(clave)) return salida('ya-pagada', deduccion.ayudas[nivel]);
  if (nuevo.deducciones.includes(preguntaId)) return salida('no-disponible');
  if (nivel === 'directa' && !nuevo.ayudas.includes(`${preguntaId}:suave`)) return salida('falta-suave');
  nuevo.ayudas.push(clave);
  return salida('pagada', deduccion.ayudas[nivel]);
}

// Transitorio hasta la parte B: la interfaz actual aún importa las ayudas por capítulo,
// que ya no existen. Se retiran junto con su diálogo.
export const ayudasDe = () => [];
export const ayudasRestantes = () => 0;

export function escribirNotas(estado, texto) {
  const nuevo = structuredClone(estado);
  nuevo.notas = String(texto ?? '');
  return { estado: nuevo, resultado: { tipo: 'notas' } };
}

export function notaPlanoVisible(estado, caso) {
  return Boolean(caso.textos.planoNota) && tiene(estado, caso, caso.textos.planoNota.tras);
}

export function pistasObtenidas(estado, caso) {
  return estado.pistas.map((id) => caso.indice.pistas.get(id));
}

export function declaracionesObtenidas(estado, caso) {
  return estado.declaraciones.map((id) => caso.indice.declaraciones.get(id));
}

export function deduccionesObtenidas(estado, caso) {
  return estado.deducciones.map((id) => caso.indice.deducciones.get(id));
}
