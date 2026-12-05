// Estadísticas de la portada de la colección.
import './fuentes.js';
import { conectarNativo } from './nativo.js';
import { UI } from './texto.js';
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

// En la portada, «Atrás» sale de la app solo si se pulsa dos veces seguidas.
let ultimoAtras = 0;
conectarNativo((App) => {
  if (Date.now() - ultimoAtras < 2000) {
    App.exitApp();
    return;
  }
  ultimoAtras = Date.now();
  const aviso = document.createElement('p');
  aviso.textContent = UI.salirOtraVez;
  aviso.setAttribute('role', 'status');
  aviso.style.cssText = 'position:fixed;left:50%;bottom:2rem;transform:translateX(-50%);width:max-content;max-width:90%;padding:.6rem 1rem;background:#141c28;color:#f5efe2;border:1px solid #e0a24a;text-align:center;z-index:50';
  document.body.append(aviso);
  setTimeout(() => aviso.remove(), 2000);
}).catch((error) => console.warn('[Nativo]', error));
