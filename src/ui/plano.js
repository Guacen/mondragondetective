// Plano de expediente: la pintura de la casa, un SVG transparente encima y las fichas del reloj.
// Solo pinta lo que entrega vistaReloj; la sombra es genérica y no lleva nombre ni rasgos.
import { notaPlanoVisible } from '../engine/reglas.js';
import { vistaReloj } from '../engine/reloj.js';
import {
  boton, h, rico,
} from './dom.js';
import { UI } from './texto.js';
import { officeVisible, vinetaAmpliable } from './vinetas.js';

const NS = 'http://www.w3.org/2000/svg';
const PASO = 50; // hueco por ficha, en unidades del dibujo (unos 44 px a 360 de ancho)
const ROTULO = 18;

const SOMBRA = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">'
  + '<path class="sombra-mancha" d="M20 4C29 3 36 10 35 18C37 26 31 36 21 36C11 38 4 30 5 21C3 12 10 5 20 4Z"/>'
  + '<text x="20" y="21" text-anchor="middle" dominant-baseline="middle">?</text></svg>';

const PLATILLO = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">'
  + '<ellipse cx="20" cy="22" rx="15" ry="9"/><ellipse cx="20" cy="22" rx="9" ry="4.5"/>'
  + '<path d="M17 20l6 3"/></svg>';

function s(etiqueta, atributos = {}, ...hijos) {
  const el = document.createElementNS(NS, etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) el.setAttribute(nombre, valor);
  el.append(...hijos);
  return el;
}

const medidas = (caso) => caso.plano.viewBox.split(/\s+/).map(Number).slice(2);

function nombreCorto(caso, id) {
  const nombre = caso.personas.find((p) => p.id === id)?.nombre ?? '';
  return nombre.replace(/^Doctor /, '').split(' ')[0];
}

function nombreFicha(caso, ficha) {
  if (ficha.tipo === 'sombra') return UI.sombra;
  if (ficha.tipo === 'objeto') return UI.platillo;
  return caso.personas.find((p) => p.id === ficha.persona)?.nombre ?? '';
}

const nombreSala = (caso, id) => caso.plano.salas.find((p) => p.id === id)?.nombre ?? '';

// Reparte las fichas de una sala en una rejilla centrada bajo su rótulo.
function huecos(sala, n) {
  const columnas = Math.max(1, Math.min(n, Math.floor((sala.w + 6) / PASO)));
  const filas = Math.ceil(n / columnas);
  const arriba = sala.y + Math.max(ROTULO, (sala.h - filas * PASO) / 2);
  return Array.from({ length: n }, (_, i) => {
    const fila = Math.floor(i / columnas);
    const enFila = fila === filas - 1 ? n - fila * columnas : columnas;
    const izquierda = sala.x + sala.w / 2 - (enFila * PASO) / 2;
    return {
      x: izquierda + (i % columnas) * PASO + PASO / 2,
      y: arriba + fila * PASO + PASO / 2,
    };
  });
}

function posiciones(caso, fichas) {
  const salida = new Map();
  for (const sala of caso.plano.salas) {
    const enSala = fichas.filter((f) => f.sala === sala.id);
    huecos(sala, enSala.length).forEach((punto, i) => salida.set(enSala[i].id, punto));
  }
  return salida;
}

function dibujo(caso, momento, puntos, seleccion) {
  const [ancho, alto] = medidas(caso);
  const svg = s('svg', {
    viewBox: caso.plano.viewBox, class: 'mapa-trazos', role: 'group', 'aria-label': UI.planoTitulo,
  });

  for (const sala of caso.plano.salas) {
    const g = s('g', {
      class: 'sala',
      role: 'button',
      tabindex: '0',
      'aria-pressed': String(seleccion.sala === sala.id),
      'aria-label': [sala.nombre, sala.detalle].filter(Boolean).join(', '),
    });
    g.dataset.accion = 'sala-plano';
    g.dataset.id = sala.id;
    g.append(
      s('rect', { class: 'sala-muro', x: sala.x + 2, y: sala.y + 2, width: sala.w - 4, height: sala.h - 4 }),
      s('text', { class: 'sala-nombre', x: sala.x + sala.w / 2, y: sala.y + 12, 'text-anchor': 'middle' },
        sala.nombre),
    );
    svg.append(g);
  }

  for (const puerta of caso.plano.puertas) {
    const cerrada = momento.puertas.some((p) => p.id === puerta.id && p.estado === 'cerrada');
    const { id, x, y, w } = puerta;
    const g = s('g', { class: 'puerta', 'aria-hidden': 'true' },
      s('text', { class: 'puerta-nombre', x: x + w / 2, y: y + 16, 'text-anchor': 'middle' }, id));
    if (cerrada) g.append(s('path', { class: 'puerta-barra', d: `M${x} ${y}l${w / 2} -1.5l${w / 2} 2` }));
    svg.append(g);
  }

  // Por dónde entró: trazo de tinta desde la puerta hasta la ficha.
  for (const ficha of momento.fichas) {
    const puerta = caso.plano.puertas.find((p) => p.id === ficha.puerta);
    const punto = puntos.get(ficha.id);
    if (!puerta || !punto) continue;
    const x0 = puerta.x + puerta.w / 2;
    const y1 = punto.y + 26;
    svg.append(s('path', {
      class: 'rastro',
      d: `M${x0} ${puerta.y}Q${x0 + 14} ${(puerta.y + y1) / 2} ${punto.x} ${y1}`
        + `m-6 8l6 -8l6 8`,
    }));
  }

  for (const conflicto of momento.conflictos) {
    const [a, b] = conflicto.fichas.map((id) => puntos.get(id));
    if (!a || !b) continue;
    const cx = Math.min(ancho, Math.max(0, (a.x + b.x) / 2 + 18));
    const cy = Math.min(alto, Math.max(0, (a.y + b.y) / 2 - 18));
    svg.append(
      s('path', { class: 'linea-roja', d: `M${a.x} ${a.y}Q${cx} ${cy} ${b.x} ${b.y}` }),
      s('path', { class: 'linea-roja linea-roja--fina', d: `M${a.x + 2} ${a.y + 3}Q${cx - 3} ${cy + 4} ${b.x - 2} ${b.y + 2}` }),
    );
  }
  return svg;
}

function cara(ctx, ficha) {
  if (ficha.tipo === 'sombra') return h('span', { class: 'ficha-cara', html: SOMBRA });
  if (ficha.tipo === 'objeto') return h('span', { class: 'ficha-cara', html: PLATILLO });
  const ruta = ctx.recursos.url(ctx.caso.meta.recursos.retratos[ficha.persona]?.neutro);
  if (!ruta) {
    const iniciales = nombreFicha(ctx.caso, ficha).split(' ').slice(0, 2).map((p) => p[0]).join('');
    return h('span', { class: 'ficha-cara ficha-cara--sigla' }, iniciales);
  }
  return h('span', { class: 'ficha-cara' }, h('img', { src: ruta, alt: '' }));
}

function descripcion(caso, ficha) {
  return [
    nombreFicha(caso, ficha),
    nombreSala(caso, ficha.sala),
    ficha.accion,
    ficha.asegura ? `${UI.loAsegura}: ${ficha.asegura}` : null,
    ficha.propio ? UI.versionPropia : null,
    ficha.conflicto ? UI.contradiccion : null,
  ].filter(Boolean).join('. ');
}

function marcadorFicha(ctx, ficha, punto, elegida) {
  const [ancho, alto] = medidas(ctx.caso);
  const clases = ['ficha', `ficha--${ficha.tipo}`];
  if (ficha.propio) clases.push('ficha--propio');
  if (ficha.conflicto) clases.push('ficha--conflicto');
  return boton('ficha-plano', [
    cara(ctx, ficha),
    ficha.tipo === 'persona'
      ? h('span', { class: 'ficha-rotulo' }, nombreCorto(ctx.caso, ficha.persona))
      : null,
  ], {
    class: clases.join(' '),
    'data-id': ficha.id,
    'aria-pressed': String(elegida),
    'aria-label': descripcion(ctx.caso, ficha),
    style: `left:calc(${(punto.x / ancho) * 100}% - 22px);top:calc(${(punto.y / alto) * 100}% - 22px)`,
  });
}

function sello(caso, salaId, texto, clase) {
  const sala = caso.plano.salas.find((p) => p.id === salaId);
  if (!sala) return null;
  const [ancho, alto] = medidas(caso);
  return h('span', {
    class: `sello-mapa ${clase}`,
    style: `left:${((sala.x + sala.w / 2) / ancho) * 100}%;top:${((sala.y + sala.h - 20) / alto) * 100}%`,
  }, texto);
}

// Detalle de lo que se toca: quién lo asegura, o la sala y su acústica.
function expedienteFicha(ctx, estado, momento, seleccion) {
  const { caso, recursos } = ctx;
  const caja = h('div', { class: 'expediente-ficha', role: 'status' });

  const ficha = momento.fichas.find((f) => f.id === seleccion.ficha);
  const puerta = momento.puertas.find((p) => p.id === seleccion.puerta);
  const sala = caso.plano.salas.find((p) => p.id === seleccion.sala);

  if (ficha) {
    caja.append(
      h('h3', {}, nombreFicha(caso, ficha)),
      h('p', {}, [nombreSala(caso, ficha.sala), ficha.accion].filter(Boolean).join(' · ')));
    if (ficha.asegura) {
      caja.append(h('p', { class: 'asegura' }, h('strong', {}, `${UI.loAsegura}: `), ficha.asegura,
        ficha.propio ? ` (${UI.versionPropia.toLowerCase()})` : ''));
    }
    if (ficha.conflicto) caja.append(h('p', { class: 'contradiccion' }, UI.contradiccion));
  } else if (puerta) {
    caja.append(
      h('h3', {}, `${puerta.id} ${UI.puertaCerrada}`),
      h('p', { class: 'asegura' }, h('strong', {}, `${UI.loAsegura}: `), puerta.asegura));
  } else if (sala) {
    caja.append(h('h3', {}, sala.nombre));
    if (sala.detalle) caja.append(h('p', {}, sala.detalle));
    if (sala.id === 'galeria') {
      caja.append(h('div', { class: 'vineta expediente-vista' }, recursos.ambiente('galeria', sala.nombre)));
    }
    const filas = notaPlanoVisible(estado, caso) ? caso.plano.acusticaPorSala[sala.id] ?? [] : [];
    if (filas.length) {
      caja.append(h('ul', {}, filas.map((i) => h('li', {},
        `${caso.acustica[i].lugar}: ${caso.acustica[i].sonido}`))));
    }
  } else {
    caja.append(h('p', { class: 'vacio' }, UI.toqueFicha));
  }
  return caja;
}

// ambito: 'vivo' (lo que se sabe) o 'final' (reconstrucción, solo con el caso resuelto).
export function crearTablero(ctx, estado, ambito) {
  const { caso, ui } = ctx;
  const vista = vistaReloj(estado, caso, { reconstruccion: ambito === 'final' });
  if (!vista) return null;

  const seleccion = ui.tablero[ambito];
  const momento = vista.horas.find((x) => x.hora === seleccion.hora)
    ?? vista.horas.find((x) => x.fichas.length) ?? vista.horas[0];
  seleccion.hora = momento.hora;

  const [ancho, alto] = medidas(caso);
  const puntos = posiciones(caso, momento.fichas);
  const fondo = ctx.recursos.url(caso.meta.recursos.escenas.plano);

  const horas = h('div', { class: 'horas', role: 'group', 'aria-label': UI.horas },
    vista.horas.map((x) => boton('hora-plano', x.hora, {
      class: x.fichas.length || x.avisos.length || x.puertas.length ? 'hora hora--sabida' : 'hora',
      'data-hora': x.hora,
      'aria-pressed': String(x.hora === momento.hora),
    })));

  const mapa = h('div', { class: fondo ? 'mapa' : 'mapa mapa--sin-pintura' },
    fondo ? h('img', { src: fondo, alt: '', class: 'mapa-pintura' }) : null,
    h('span', { class: 'mapa-textura', 'aria-hidden': 'true' }),
    dibujo(caso, momento, puntos, seleccion),
    momento.puertas.map((p) => {
      const puerta = caso.plano.puertas.find((x) => x.id === p.id);
      if (!puerta) return null;
      return boton('ficha-plano', '', {
        class: 'toque-puerta',
        'data-puerta': p.id,
        'aria-label': `${p.id} ${UI.puertaCerrada}. ${UI.loAsegura}: ${p.asegura}`,
        style: `left:calc(${((puerta.x + puerta.w / 2) / ancho) * 100}% - 22px);`
          + `top:calc(${(puerta.y / alto) * 100}% - 22px)`,
      });
    }),
    momento.fichas.map((f) => marcadorFicha(ctx, f, puntos.get(f.id) ?? { x: 0, y: 0 }, f.id === seleccion.ficha)),
    vista.sinHora.map((m) => sello(caso, m.sala, m.texto, 'sello-mapa--sinhora')),
    momento.avisos.map((a) => sello(caso, a.sala, a.texto, 'sello-mapa--aviso')));

  const nota = ambito === 'vivo' && notaPlanoVisible(estado, caso) ? caso.textos.planoNota.texto : null;

  const lista = h('div', { class: 'cronica' },
    h('h3', { class: 'subtitulo' }, `${UI.aEstaHora}: ${momento.hora}`),
    momento.fichas.length || momento.avisos.length || vista.sinHora.length
      ? h('ul', {},
        momento.fichas.map((f) => h('li', {}, descripcion(caso, f))),
        momento.puertas.map((p) => h('li', {}, `${p.id} ${UI.puertaCerrada}. ${UI.loAsegura}: ${p.asegura}`)),
        momento.avisos.map((a) => h('li', {}, `${nombreSala(caso, a.sala)}: ${a.texto}`)),
        vista.sinHora.map((m) => h('li', {}, `${nombreSala(caso, m.sala)}: ${m.texto}`)))
      : h('p', { class: 'vacio' }, UI.nadaALaHora));

  return h('div', { class: 'tablero', 'data-tablero': ambito },
    horas,
    h('figure', { class: 'expediente' }, mapa, nota ? rico('figcaption', nota) : null),
    ambito === 'vivo'
      ? h('p', { class: 'leyenda' },
        h('span', { class: 'leyenda-propio' }, UI.leyendaPropio),
        h('span', { class: 'leyenda-otro' }, UI.leyendaOtro))
      : null,
    ambito === 'vivo' && momento.hora === '20:00' && officeVisible(estado)
      ? vinetaAmpliable(ctx, 'office')
      : null,
    expedienteFicha(ctx, estado, momento, seleccion),
    lista);
}
