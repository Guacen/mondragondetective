// Geometría del plano, en el lienzo 400 x 533 de scripts/guia-plano.py: coincide con la imagen
// 3:4 `meta.recursos.escenas.plano`. Norte arriba.

export default {
  viewBox: '0 0 400 533',
  salas: [
    { id: 'sala-estar', nombre: 'Sala de estar', x: 10, y: 12, w: 95, h: 120 },
    { id: 'comedor', nombre: 'Comedor', x: 105, y: 12, w: 90, h: 120 },
    { id: 'office', nombre: 'Cuarto de servicio', detalle: 'llaves, lavadero', x: 195, y: 12, w: 100, h: 120 },
    { id: 'cocina', nombre: 'Cocina y bodega', x: 295, y: 12, w: 95, h: 120 },
    { id: 'salon', nombre: 'Salón de música', detalle: 'piano', x: 10, y: 132, w: 95, h: 278 },
    { id: 'vestibulo', nombre: 'Vestíbulo', detalle: 'escalera, teléfono', x: 105, y: 132, w: 80, h: 278 },
    { id: 'corredor', nombre: 'Corredor este', x: 185, y: 132, w: 205, h: 73 },
    { id: 'tocador', nombre: 'Baño de visitas', x: 185, y: 205, w: 80, h: 205 },
    { id: 'biblioteca', nombre: 'Biblioteca', x: 265, y: 205, w: 125, h: 205 },
    { id: 'galeria', nombre: 'Galería cubierta', detalle: 'hacia el jardín', x: 10, y: 410, w: 380, h: 80 },
  ],
  puertas: [
    { id: 'P1', entre: ['salon', 'galeria'], x: 31, y: 410, w: 50 },
    { id: 'P2', entre: ['biblioteca', 'galeria'], x: 309, y: 410, w: 47 },
  ],
  rosa: { norte: 'Norte', sur: 'Sur' },
  // Índices de las filas de `caso.acustica` que corresponden a cada sala.
  acusticaPorSala: { biblioteca: [0, 1], tocador: [2], corredor: [2] },
};
