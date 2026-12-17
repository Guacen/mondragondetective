// Reloj del plano: quién estaba dónde, según quién y desde qué momento se sabe. Datos puros.
// fuentes: basta una; cada `requiere` (temas, pistas, declaraciones o deducciones) va completo.
// propio: lo dice la misma persona. salvo: la ficha desaparece cuando se tiene.
// revela: la sombra pasa a ser alguien. tramo: pasos de un mismo recorrido, no se contradicen.
// Los ids son neutros a propósito: no pueden delatar quién hay detrás de una sombra.

const fuente = (asegura, ...requiere) => ({ asegura, requiere });

const persona = (id, hora, quien, sala, fuentes, extra = {}) =>
  ({ id, hora, tipo: 'persona', persona: quien, sala, fuentes, ...extra });
const sombra = (id, hora, sala, fuentes, extra = {}) =>
  ({ id, hora, tipo: 'sombra', sala, fuentes, ...extra });
const propio = { propio: true };

export default {
  horas: ['20:00', '20:15', '20:30', '21:45', '22:00', '22:10', '22:18', '22:25', '23:00'],

  fichas: [
    persona('F01', '20:00', 'clodomiro', 'cocina', [fuente('Clodomiro', 'CLO-03')], propio),
    persona('F02', '20:00', 'isabel', 'office', [fuente('Clodomiro', 'CLO-03')]),
    persona('F03', '20:00', 'beatriz', 'office', [fuente('Clodomiro', 'CLO-03')]),
    { id: 'F04', hora: '20:00', tipo: 'objeto', objeto: 'platillo', sala: 'office', fuentes: [fuente('Clodomiro', 'P08')] },
    sombra('F05', '20:00', 'office', [fuente('Las cuentas y la cápsula', 'X6', 'X7')], {
      objeto: 'platillo', accion: 'con el platillo',
    }),

    persona('F06', '20:15', 'augusto', 'biblioteca', [fuente('Clodomiro', 'P08')]),
    persona('F07', '20:15', 'clodomiro', 'biblioteca', [fuente('Clodomiro', 'P08')]),

    persona('F08', '20:30', 'lorenzo', 'vestibulo', [fuente('La libreta del teléfono', 'P09')], { tramo: 'lorenzo-2030' }),
    persona('F09', '20:30', 'rodrigo', 'biblioteca', [fuente('Rodrigo', 'ROD-01')], propio),
    persona('F10', '20:30', 'augusto', 'biblioteca', [fuente('Rodrigo', 'ROD-01')], propio),
    persona('F11', '20:30', 'lorenzo', 'biblioteca', [fuente('Lorenzo', 'P23')], { ...propio, tramo: 'lorenzo-2030' }),

    persona('F12', '21:45', 'augusto', 'biblioteca', [fuente('La casa')]),
    persona('F13', '21:45', 'isabel', 'biblioteca', [fuente('Isabel', 'D11')], propio),
    persona('F14', '21:45', 'carmen', 'salon', [fuente('El programa', 'P19')]),
    persona('F15', '21:45', 'lorenzo', 'salon', [fuente('Lorenzo', 'LOR-02')], propio),
    persona('F16', '21:45', 'beatriz', 'salon', [fuente('Beatriz', 'D01')], propio),
    persona('F17', '21:45', 'rodrigo', 'salon', [fuente('Carmen', 'CAR-02'), fuente('Lorenzo', 'LOR-02')]),

    persona('F18', '22:00', 'augusto', 'biblioteca', [fuente('Clodomiro', 'P10')]),
    persona('F19', '22:00', 'clodomiro', 'corredor', [fuente('Clodomiro', 'P10')]),
    persona('F20', '22:00', 'carmen', 'salon', [fuente('El programa', 'P19')]),
    persona('F21', '22:00', 'lorenzo', 'salon', [fuente('Lorenzo', 'LOR-02')], propio),
    persona('F22', '22:00', 'rodrigo', 'salon', [fuente('Carmen', 'CAR-02'), fuente('Lorenzo', 'LOR-02')]),
    persona('F23', '22:00', 'beatriz', 'salon', [fuente('Beatriz', 'D01')], propio),
    persona('F24', '22:00', 'isabel', 'salon', [fuente('Lorenzo', 'LOR-03'), fuente('Carmen', 'CAR-04')]),

    persona('F25', '22:10', 'beatriz', 'galeria', [fuente('Lorenzo', 'P18')], { tramo: 'beatriz-p2' }),
    persona('F26', '22:10', 'beatriz', 'tocador', [fuente('Beatriz', 'D01')], { ...propio, salvo: ['D14'] }),
    sombra('F27', '22:10', 'biblioteca', [fuente('La puerta y la butaca', 'P03', 'P04')], {
      puerta: 'P2',
      accion: 'entrando por P2',
      revela: { requiere: ['D14'], persona: 'beatriz', asegura: 'Beatriz', propio: true, tramo: 'beatriz-p2' },
    }),
    persona('F28', '22:10', 'lorenzo', 'salon', [fuente('Lorenzo', 'P18')]),
    persona('F29', '22:10', 'carmen', 'salon', [fuente('El programa', 'P19')]),

    persona('F30', '22:18', 'rodrigo', 'cocina', [fuente('Rodrigo', 'D05')], { ...propio, salvo: ['P22'] }),
    persona('F31', '22:18', 'rodrigo', 'corredor', [fuente('Rodrigo', 'P22')], propio),
    sombra('F32', '22:18', 'biblioteca', [fuente('El ruido tras la puerta', 'P22')], {
      accion: 'pasando hojas',
      revela: { requiere: ['D15'], persona: 'beatriz', asegura: 'Beatriz', propio: true },
    }),

    persona('F33', '22:25', 'beatriz', 'salon', [fuente('El programa', 'P19'), fuente('Clodomiro', 'P21')]),
    persona('F34', '22:25', 'carmen', 'salon', [fuente('El programa', 'P19')]),

    persona('F35', '23:00', 'clodomiro', 'biblioteca', [fuente('Clodomiro', 'CLO-07')]),
    persona('F36', '23:00', 'augusto', 'biblioteca', [fuente('Clodomiro', 'CLO-07')]),
  ],

  puertas: [
    { hora: '20:15', id: 'P2', estado: 'cerrada', asegura: 'Clodomiro', requiere: ['P08'] },
  ],
  avisos: [
    { hora: '23:00', sala: 'biblioteca', texto: 'falta el platillo', requiere: ['CLO-07'] },
  ],
  // Marcas visibles a cualquier hora.
  sinHora: [
    { sala: 'tocador', texto: 'sin hora', requiere: ['P14'] },
  ],

  // Solo se muestra con el caso resuelto.
  reconstruccion: {
    horas: ['20:00', '21:45', '21:52', '22:10', '22:18'],
    fichas: [
      { id: 'R1', hora: '20:00', persona: 'isabel', sala: 'office', accion: 'cambia la cápsula' },
      { id: 'R2', hora: '21:45', persona: 'isabel', sala: 'biblioteca', accion: 'en la biblioteca' },
      { id: 'R3', hora: '21:52', persona: 'isabel', sala: 'tocador', accion: 'lava el platillo' },
      { id: 'R4', hora: '22:10', persona: 'beatriz', sala: 'biblioteca', puerta: 'P2', accion: 'entra por P2' },
      { id: 'R5', hora: '22:18', persona: 'rodrigo', sala: 'corredor', accion: 'en la puerta' },
    ],
  },
};
