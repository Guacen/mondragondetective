// Texto en pantalla. Módulo puro: sin DOM.
// Aquí solo viven los rótulos genéricos que no están en los documentos del caso;
// todo lo narrativo sale de los datos.

export const UI = {
  ampliar: 'Ampliar',
  acercar: 'Acercar o alejar la imagen',
  confirmarSalida: '¿Salir a la portada? La partida queda guardada.',
  salirOtraVez: 'Pulse Atrás otra vez para salir',
  continuar: 'Continuar',
  empezarDeNuevo: 'Empezar de nuevo',
  confirmarReinicio: '¿Seguro? Se borrará esta partida.',
  relacionar: 'Relacionar',
  defender: 'Defender este paso',
  cancelar: 'Cancelar',
  volverColeccion: 'Volver a la colección',
  ayudas: 'Ayudas',
  sonido: 'Sonido',
  silencio: 'Silencio',
  volumen: 'Volumen',
  volver: 'Volver',
  cerrar: 'Cerrar',
  anotado: 'Anotado',
  visto: 'visto',
  releer: 'Releer la apertura',
  plegar: 'Plegar la apertura',
  ayudaDel: 'Ayuda del',
  pruebas: 'Pruebas',
  deducciones: 'Deducciones',
  pasosFijados: 'Pasos defendidos',
  errores: 'Errores',
  incompleto: 'Falta completar la respuesta.',
  vacio: 'Nada anotado todavía.',
  retratoDe: 'Retrato de',
  partidaIlegible: 'No se pudo leer la partida guardada. Empieza una nueva.',
  errorCarga: 'No se pudo abrir el caso. Recargue la página.',
};

const ENTIDADES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escaparHtml(texto) {
  return String(texto ?? '').replace(/[&<>"']/g, (c) => ENTIDADES[c]);
}

// Escapa y después aplica el marcado en línea: **fuerte** y *énfasis*.
export function enLinea(texto) {
  return escaparHtml(texto)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}

export function ajustarGenero(texto, genero) {
  return genero === 'f' ? texto.replace('dispuesto', 'dispuesta') : texto;
}
