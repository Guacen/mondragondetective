// Objetivos de la noche («Misión»): lo que conviene hacer ahora, según lo ya hecho.
// Solo se muestran los del capítulo actual. Funciones puras.
import { tiene } from './reglas.js';

function acusacionDefendida(estado) {
  const { fijados, errores, intentos, estado: situacion } = estado.acusacion;
  return fijados.length > 0 || errores > 0 || intentos > 1 || situacion !== 'en-curso';
}

function cumpleCondicion(estado, caso, cuando) {
  switch (cuando.tipo) {
    case 'tiene':
      return cuando.ids.every((id) => tiene(estado, caso, id));
    case 'uno-de-cada':
      return cuando.grupos.every((grupo) => caso.temas
        .some((t) => t.grupo === grupo && estado.vistos.includes(t.id)));
    case 'algun-careo':
      return estado.vistos.some((id) => caso.indice.temas.get(id)?.tipo === 'confrontacion');
    case 'deducciones':
      return estado.deducciones.length >= cuando.minimo;
    case 'acusacion':
      return acusacionDefendida(estado);
    default:
      return false;
  }
}

// [{ id, capitulo, texto, hecho }] del capítulo actual, en el orden del documento.
export function objetivosDe(estado, caso) {
  return (caso.objetivos ?? [])
    .filter((o) => o.capitulo === estado.capitulo)
    .map((o) => ({
      id: o.id, capitulo: o.capitulo, texto: o.texto, hecho: cumpleCondicion(estado, caso, o.cuando),
    }));
}

// El primer objetivo pendiente del capítulo actual, o null si ya están todos.
export function siguienteObjetivo(estado, caso) {
  return objetivosDe(estado, caso).find((o) => !o.hecho) ?? null;
}
