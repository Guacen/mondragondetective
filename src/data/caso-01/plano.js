// Geometría del plano, sacada del dibujo de «Plano y acústica» (doc 01). Norte arriba.

export default {
  viewBox: '0 0 400 250',
  salas: [
    { id: 'sala-estar', nombre: 'Sala de estar', x: 0, y: 0, w: 110, h: 70 },
    { id: 'comedor', nombre: 'Comedor', x: 110, y: 0, w: 100, h: 70 },
    { id: 'office', nombre: 'Office', detalle: 'llaves, lavadero', x: 210, y: 0, w: 90, h: 70 },
    { id: 'cocina', nombre: 'Cocina y bodega', x: 300, y: 0, w: 100, h: 70 },
    { id: 'salon', nombre: 'Salón de música', detalle: 'piano', x: 0, y: 70, w: 110, h: 110 },
    { id: 'vestibulo', nombre: 'Vestíbulo', detalle: 'escalera, teléfono', x: 110, y: 70, w: 100, h: 110 },
    { id: 'corredor', nombre: 'Corredor este', x: 210, y: 70, w: 190, h: 40 },
    { id: 'tocador', nombre: 'Tocador', x: 210, y: 110, w: 90, h: 70 },
    { id: 'biblioteca', nombre: 'Biblioteca', x: 300, y: 110, w: 100, h: 70 },
    { id: 'galeria', nombre: 'Galería cubierta', detalle: 'hacia el jardín', x: 0, y: 180, w: 400, h: 45 },
  ],
  puertas: [
    { id: 'P1', entre: ['salon', 'galeria'], x: 45, y: 180, w: 20 },
    { id: 'P2', entre: ['biblioteca', 'galeria'], x: 340, y: 180, w: 20 },
  ],
  rosa: { norte: 'Norte', sur: 'Sur' },
  // Índices de las filas de `caso.acustica` que corresponden a cada sala.
  acusticaPorSala: { biblioteca: [0, 1], tocador: [2], corredor: [2] },
};
