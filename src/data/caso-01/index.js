// Une el texto generado desde docs/caso-01/ con los datos hechos a mano.
import guion from './guion.generado.js';
import meta from './meta.js';
import plano from './plano.js';
import linea from './linea.js';
import escena from './escena.js';
import disponibles from './recursos-disponibles.js';

export default { ...guion, meta, plano, linea, escena, disponibles };
