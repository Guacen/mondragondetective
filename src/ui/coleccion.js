// Estadísticas de la portada de la colección.
import './fuentes.js';
import { leerEstadisticas } from '../engine/estadisticas.js';

function almacen() {
  try {
    return window.localStorage;
  } catch {
    return null; // leerEstadisticas tolera la falta de almacén
  }
}

const RANGOS = [
  [50, 'Detective Novato · Rango I'],
  [150, 'Inspector de Campo · Rango II'],
  [300, 'Inspector Senior · Rango III'],
  [500, 'Inspector Jefe · Rango IV'],
  [Infinity, 'Inspector Legendario · Rango V'],
];

const poner = (id, texto) => {
  document.getElementById(id).textContent = texto;
};

const { casesSolved, totalScore, accuracy, resueltos } = leerEstadisticas(almacen());

poner('det-cases-solved', casesSolved);
poner('det-total-score', totalScore);
poner('det-accuracy', accuracy.length
  ? `${Math.round(accuracy.reduce((a, b) => a + b, 0) / accuracy.length)}%`
  : '—');
poner('det-rank', RANGOS.find(([tope]) => totalScore < tope)?.[1] ?? RANGOS.at(-1)[1]);

// Los guardados antiguos no traen `resueltos`: basta con tener algún caso resuelto.
if (resueltos.includes('caso-01') || (!resueltos.length && casesSolved > 0)) {
  document.getElementById('cc1-solved').style.display = 'block';
}
