// Bandeja de candidatas: las piezas que la interfaz ofrece para llenar una ranura.
// Cada pregunta y cada paso con ranuras tiene una lista fija (las correctas y señuelos
// plausibles del mismo tipo). El modo solo cambia cuáles se muestran, nunca las reglas.
import { barajar } from './acusacion.js';
import { preguntaVisible } from './reglas.js';

const hash = (texto) => [...String(texto)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

// Lo que ya tiene el jugador, en el orden en que lo obtuvo, con su tipo.
const obtenidas = (estado, tipos) => [
  ...(tipos.includes('pista') ? estado.pistas.map((id) => ({ id, tipo: 'pista' })) : []),
  ...(tipos.includes('declaracion') ? estado.declaraciones.map((id) => ({ id, tipo: 'declaracion' })) : []),
  ...(tipos.includes('deduccion') ? estado.deducciones.map((id) => ({ id, tipo: 'deduccion' })) : []),
];

// contexto 'pregunta' (preguntaOPaso = 'X1') o 'acusacion' (preguntaOPaso = número de paso).
// Devuelve [{ id, tipo: 'pista' | 'declaracion' | 'deduccion' }] listo para pintar.
export function piezasOfrecidas(estado, caso, contexto, preguntaOPaso, modo = 'guiado') {
  let lista = null;
  let tipos = null;
  let semilla = 0;

  if (contexto === 'pregunta') {
    const deduccion = caso.indice.deducciones.get(preguntaOPaso);
    if (!deduccion || !preguntaVisible(estado, caso, deduccion)) return [];
    lista = caso.bandeja?.preguntas?.[preguntaOPaso];
    tipos = ['pista', 'declaracion'];
    semilla = hash(preguntaOPaso);
  } else if (contexto === 'acusacion') {
    const paso = caso.acusacion.pasos.find((p) => p.n === Number(preguntaOPaso));
    lista = paso && caso.bandeja?.pasos?.[paso.n];
    if (!lista) return [];
    // Paso de pareja (declaración y pista): ofrece las dos listas juntas.
    if (!Array.isArray(lista)) lista = [...lista.declaraciones, ...lista.pistas];
    tipos = paso.tipo === 'pareja' ? ['pista', 'declaracion'] : ['pista', 'deduccion'];
    semilla = estado.acusacion.semilla + paso.n * 7919;
  }
  if (!Array.isArray(lista)) return [];

  const poseidas = obtenidas(estado, tipos);
  if (modo === 'detective') return poseidas;

  // Guiado: se baraja la lista completa y luego se filtra, así el orden no cambia al ganar piezas.
  const tengo = new Map(poseidas.map((p) => [p.id, p]));
  return barajar(lista, semilla).filter((id) => tengo.has(id)).map((id) => tengo.get(id));
}
