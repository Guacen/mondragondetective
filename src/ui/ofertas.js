// Piezas que la interfaz ofrece para llenar las casillas, según el modo de juego.
// Si un caso no trae bandeja, se ofrece todo lo obtenido (como antes).
import { piezasOfrecidas } from '../engine/bandeja.js';

const TODO = (estado) => [
  ...estado.pistas.map((id) => ({ id, tipo: 'pista' })),
  ...estado.declaraciones.map((id) => ({ id, tipo: 'declaracion' })),
  ...estado.deducciones.map((id) => ({ id, tipo: 'deduccion' })),
];

// contexto: 'pregunta' (clave = id de la pregunta) o 'acusacion' (clave = número de paso).
// tipos: los que admite esa casilla. Devuelve [{ id, tipo }].
export function ofrecidas(ctx, estado, contexto, clave, tipos) {
  const { caso } = ctx;
  const registro = contexto === 'pregunta' ? caso.bandeja?.preguntas : caso.bandeja?.pasos;
  const lista = registro?.[clave]
    ? piezasOfrecidas(estado, caso, contexto, clave, ctx.modo)
    : TODO(estado);
  return lista.filter((pieza) => tipos.includes(pieza.tipo));
}

export const idsDeTipo = (lista, tipo) => lista.filter((p) => p.tipo === tipo).map((p) => p.id);
