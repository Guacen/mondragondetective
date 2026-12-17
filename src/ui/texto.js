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
  defender: 'Confirmar este paso',
  cancelar: 'Cancelar',
  volverColeccion: 'Volver a la colección',
  sonido: 'Sonido',
  ajustes: 'Ajustes',
  modoJuego: 'Modo de juego',
  modos: {
    guiado: ['Guiado (recomendado)', 'Te muestra seis opciones por pregunta'],
    detective: ['Detective', 'Te muestra todas tus pruebas'],
  },
  mision: 'Misión de la noche',
  siguienteObjetivo: 'Siguiente:',
  objetivoHecho: 'Hecho:',
  objetivoPendiente: 'Pendiente:',
  silencio: 'Silencio',
  volumen: 'Volumen',
  volver: 'Volver',
  cerrar: 'Cerrar',
  anotado: 'Anotado',
  visto: 'visto',
  releer: 'Releer la apertura',
  plegar: 'Plegar la apertura',
  pruebas: 'Pruebas',
  deducciones: 'Deducciones',
  deduccion: 'Deducción',
  pista: 'Pista',
  declaracion: 'Testimonio',
  pasosFijados: 'Pasos confirmados',
  errores: 'Errores',
  incompleto: 'Falta completar la respuesta.',
  vacio: 'Nada anotado todavía.',
  retratoDe: 'Retrato de',
  partidaIlegible: 'No se pudo leer la partida guardada. Empieza una nueva.',
  errorCarga: 'No se pudo abrir el caso. Recargue la página.',

  // Viñetas
  siguiente: 'Siguiente',
  verTodo: 'Ver todo',
  toqueContinuar: 'Toque para continuar',
  novedad: 'Nuevo',
  careo: 'Enfrentar',
  listaObjetos: 'Ver como lista',
  ocultarLista: 'Ocultar la lista',
  sombraOffice: 'Una sombra en el cuarto de servicio',

  // Libreta
  preguntas: 'Preguntas',
  misNotas: 'Mis notas',
  ranuraVacia: 'Casilla vacía',
  ayudaSuave: 'Ayuda suave',
  ayudaDirecta: 'Ayuda directa',
  primeroSuave: 'Antes hay que ver la suave.',
  costoAyuda: 'Cada ayuda resta puntaje; la directa, más.',
  de: 'de',

  // Plano
  planoTitulo: 'Plano de la casa',
  horas: 'Hora',
  loAsegura: 'Lo asegura',
  versionPropia: 'Versión propia',
  sombra: 'Sombra',
  platillo: 'Platillo',
  nadaALaHora: 'Nada anotado a esta hora.',
  aEstaHora: 'A esta hora',
  contradiccion: 'Versiones que se contradicen',
  leyendaPropio: 'Lo dice la propia persona',
  leyendaOtro: 'Lo asegura otro',
  puertaCerrada: 'cerrada',
  toqueFicha: 'Toque una ficha o una sala.',

  // Desenlace
  reconstruccion: 'Reconstrucción',
  verReconstruccion: 'Ver la reconstrucción',
  verEpilogo: 'Pasar al epílogo',
  releerDesenlace: 'Releer el desenlace',
};

// Hora de la portadilla: la misma que dice en palabras el lugar de cada capítulo.
export const HORA_PORTADILLA = { 1: '01:00', 2: '02:00', 3: '03:30', 4: '06:00', epilogo: '08:00' };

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
