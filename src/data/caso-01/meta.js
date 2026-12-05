// Datos de máquina del caso: ids, nombres y rutas de recursos. Sin texto narrativo.
// `recursos` es la fuente única de rutas (sin barra inicial; van en public/).

const R = 'assets/caso-01';

const retratos = (grupo) => ({
  neutro: `${R}/retratos/${grupo}-neutro.webp`,
  reservado: `${R}/retratos/${grupo}-reservado.webp`,
  alterado: `${R}/retratos/${grupo}-alterado.webp`,
  quebrado: `${R}/retratos/${grupo}-quebrado.webp`,
});

const bucle = (nombre) => ({
  ogg: `${R}/audio/${nombre}.ogg`,
  mp3: `${R}/audio/${nombre}.mp3`,
});

export default {
  prefijos: {
    ESC: 'escena',
    CLO: 'clodomiro',
    BEA: 'beatriz',
    LOR: 'lorenzo',
    ISA: 'isabel',
    ROD: 'rodrigo',
    CAR: 'carmen',
    REG: 'registros',
    MAR: 'marulanda',
  },
  gruposSinPersonaje: { escena: 'lugar', registros: 'lugar', marulanda: 'testigo' },
  personajes: {
    clodomiro: { nombre: 'Clodomiro Pérez', genero: 'm' },
    beatriz: { nombre: 'Beatriz Villanueva', genero: 'f' },
    lorenzo: { nombre: 'Lorenzo Gaviria', genero: 'm' },
    isabel: { nombre: 'Isabel Montoya', genero: 'f' },
    rodrigo: { nombre: 'Rodrigo Salcedo', genero: 'm' },
    carmen: { nombre: 'Carmen Vélez', genero: 'f' },
    marulanda: { nombre: 'Doctor Marulanda', genero: 'm' },
    augusto: { nombre: 'Augusto Villanueva Leal', genero: 'm', victima: true },
  },
  inspector: { id: 'mondragon', nombre: 'Inspector Mondragón' },
  recursos: {
    retratos: {
      clodomiro: retratos('clodomiro'),
      beatriz: retratos('beatriz'),
      lorenzo: retratos('lorenzo'),
      isabel: retratos('isabel'),
      rodrigo: retratos('rodrigo'),
      carmen: retratos('carmen'),
      marulanda: { neutro: `${R}/retratos/marulanda-neutro.webp` },
      mondragon: retratos('mondragon'),
    },
    fondos: {
      1: `${R}/fondos/cap1-biblioteca.webp`,
      2: `${R}/fondos/cap2-sala-de-estar.webp`,
      3: `${R}/fondos/cap3-casa-de-noche.webp`,
      4: `${R}/fondos/cap4-biblioteca-amanecer.webp`,
      epilogo: `${R}/fondos/epilogo-dispensario.webp`,
    },
    objetos: {
      P04: `${R}/objetos/P04-panuelo-bv.webp`,
      P05: `${R}/objetos/P05-borrador.webp`,
      P06: `${R}/objetos/P06-agenda.webp`,
      P09: `${R}/objetos/P09-libreta-llamadas.webp`,
      P17: `${R}/objetos/P17-carta-bogota.webp`,
      P19: `${R}/objetos/P19-programa-carmen.webp`,
    },
    audio: {
      bucles: {
        lluvia: bucle('lluvia-noche'),
        interrogatorio: bucle('tension-interrogatorio'),
        piano: bucle('piano'),
      },
      contextos: {
        capitulo: 'lluvia',
        grupoLugar: 'lluvia',
        grupoPersonaje: 'interrogatorio',
        acusacion: 'interrogatorio',
        final: 'piano',
      },
    },
  },
};
