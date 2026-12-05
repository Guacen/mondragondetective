// Vista del reloj del plano: solo lo que el jugador ya sabe. Función pura.
import { cumple } from './reglas.js';

function fichaVisible(estado, caso, ficha) {
  if (ficha.salvo && cumple(estado, caso, ficha.salvo)) return null;
  const sabida = ficha.fuentes.find((f) => cumple(estado, caso, f.requiere));
  if (!sabida) return null;

  const revelada = ficha.revela && cumple(estado, caso, ficha.revela.requiere) ? ficha.revela : null;
  const quien = revelada?.persona ?? ficha.persona ?? null;
  return {
    tramo: revelada?.tramo ?? ficha.tramo ?? null,
    publica: {
      id: ficha.id,
      tipo: revelada ? 'persona' : ficha.tipo,
      persona: quien,
      objeto: ficha.objeto ?? null,
      sala: ficha.sala,
      puerta: ficha.puerta ?? null,
      accion: ficha.accion ?? null,
      asegura: revelada?.asegura ?? sabida.asegura,
      propio: Boolean(revelada ? revelada.propio : ficha.propio),
      conflicto: false,
    },
  };
}

// La misma persona, a la misma hora, en dos salas que no son pasos de un mismo recorrido.
function conflictosDe(fichas) {
  const conflictos = [];
  fichas.forEach((a, i) => {
    for (const b of fichas.slice(i + 1)) {
      const una = a.publica;
      const otra = b.publica;
      if (!una.persona || una.persona !== otra.persona || una.sala === otra.sala) continue;
      if (a.tramo && a.tramo === b.tramo) continue;
      una.conflicto = true;
      otra.conflicto = true;
      conflictos.push({ persona: una.persona, fichas: [una.id, otra.id], salas: [una.sala, otra.sala] });
    }
  });
  return conflictos;
}

function reconstruir({ reconstruccion }) {
  return {
    reconstruccion: true,
    sinHora: [],
    horas: reconstruccion.horas.map((hora) => ({
      hora,
      fichas: reconstruccion.fichas.filter((f) => f.hora === hora).map((f) => ({
        id: f.id, tipo: 'persona', persona: f.persona, objeto: null, sala: f.sala,
        puerta: f.puerta ?? null, accion: f.accion, asegura: null, propio: false, conflicto: false,
      })),
      puertas: [],
      avisos: [],
      conflictos: [],
    })),
  };
}

// Con { reconstruccion: true } devuelve null mientras el caso no esté resuelto.
export function vistaReloj(estado, caso, { reconstruccion = false } = {}) {
  const { linea } = caso;
  if (reconstruccion) return estado.resuelto ? reconstruir(linea) : null;

  const sabido = (x) => cumple(estado, caso, x.requiere);
  return {
    reconstruccion: false,
    sinHora: linea.sinHora.filter(sabido).map(({ sala, texto }) => ({ sala, texto })),
    horas: linea.horas.map((hora) => {
      const deLaHora = (x) => x.hora === hora;
      const fichas = linea.fichas.filter(deLaHora)
        .map((f) => fichaVisible(estado, caso, f))
        .filter(Boolean);
      const conflictos = conflictosDe(fichas);
      return {
        hora,
        fichas: fichas.map((f) => f.publica),
        puertas: linea.puertas.filter((p) => deLaHora(p) && sabido(p))
          .map(({ id, estado: como, asegura }) => ({ id, estado: como, asegura })),
        avisos: linea.avisos.filter((a) => deLaHora(a) && sabido(a))
          .map(({ sala, texto }) => ({ sala, texto })),
        conflictos,
      };
    }),
  };
}
