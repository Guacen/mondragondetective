// Dossier: pistas, declaraciones y libreta con sus preguntas. Cada uno se abre como hoja.
import {
  declaracionesObtenidas, pistasObtenidas, preguntasDe,
} from '../../engine/reglas.js';
import {
  boton, chip, h, porId, ranuras, rico, textoPieza,
} from '../dom.js';
import { idsDeTipo, ofrecidas } from '../ofertas.js';
import { UI } from '../texto.js';
import { VINETA_DE_PISTA, officeVisible, vinetaAmpliable } from '../vinetas.js';

export const PESTANAS = ['pistas', 'declaraciones', 'libreta'];
const ESPERA_NOTAS_MS = 500;

let temporizador = null;

// Se monta una sola vez: la libreta no se vuelve a crear mientras se escribe.
export function montarPestanas(ctx) {
  const { caso, partida } = ctx;
  PESTANAS.forEach((id, i) => {
    const etiqueta = caso.textos.pestanas[i];
    const tab = porId(`tab-${id}`);
    tab.querySelector('span').textContent = etiqueta;
    tab.setAttribute('aria-controls', `panel-${id}`);
    porId(`panel-${id}`).replaceChildren(
      h('div', { class: 'panel-cabeza' },
        h('h2', {}, etiqueta),
        boton('pestana', UI.cerrar, { class: 'boton boton--papel', 'data-id': '' })),
      h('div', { class: 'panel-cuerpo', id: `cuerpo-${id}` }),
    );
  });
  porId('abrir-plano').querySelector('span').textContent = caso.textos.pestanas[3];

  const area = h('textarea', {
    id: 'notas', class: 'notas', rows: '8', 'data-control': 'notas',
  });
  area.value = partida.estado.notas;
  porId('cuerpo-libreta').append(
    h('div', { id: 'libreta-preguntas' }),
    h('label', { class: 'subtitulo', for: 'notas' }, UI.misNotas),
    area);
}

export function programarNotas(ctx) {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => vaciarNotas(ctx), ESPERA_NOTAS_MS);
}

export function vaciarNotas(ctx) {
  clearTimeout(temporizador);
  const area = porId('notas');
  if (area && area.value !== ctx.partida.estado.notas) {
    ctx.partida.ejecutar('escribirNotas', area.value);
  }
}

// Para empezar de nuevo: lo pendiente de la partida vieja no se escribe en la nueva.
export function descartarNotas() {
  clearTimeout(temporizador);
  const area = porId('notas');
  if (area) area.value = '';
}

const vacio = () => h('p', { class: 'vacio' }, UI.vacio);

function pintarPistas(ctx, estado) {
  const { caso, recursos } = ctx;
  const pistas = pistasObtenidas(estado, caso);
  porId('cuerpo-pistas').replaceChildren(pistas.length
    ? h('ol', { class: 'lista' }, pistas.map((p) => {
      let lamina = null;
      if (VINETA_DE_PISTA[p.id]) lamina = vinetaAmpliable(ctx, VINETA_DE_PISTA[p.id]);
      else if (recursos.tieneObjeto(p.id)) lamina = recursos.objeto(p.id);
      return h('li', { class: 'nota' }, lamina, h('div', {}, rico('h3', p.nombre), rico('p', p.descripcion)));
    }))
    : vacio());
}

function pintarDeclaraciones(ctx, estado) {
  const declaraciones = declaracionesObtenidas(estado, ctx.caso);
  porId('cuerpo-declaraciones').replaceChildren(declaraciones.length
    ? h('ol', { class: 'lista' }, declaraciones.map((d) => h('li', { class: 'turno' },
      h('span', { class: 'vineta turno-mini', 'aria-hidden': 'true' }, ctx.recursos.retrato(d.grupo, 'neutro')),
      h('div', { class: 'globo globo--cola' }, h('h3', { class: 'quien' }, d.quien), rico('p', d.dice)))))
    : vacio());
}

function ayuda(pregunta, nivel, rotulo) {
  const dato = pregunta.ayudas[nivel];
  const marca = `${pregunta.id}-${nivel}`;
  if (dato.pagada) {
    return h('div', { class: 'ayuda ayuda--pagada', 'data-ayuda': marca, tabindex: '-1' },
      h('span', { class: 'quien' }, rotulo), rico('p', dato.texto));
  }
  const pagar = boton('pagar-ayuda', rotulo, {
    class: 'boton boton--papel', 'data-id': pregunta.id, 'data-nivel': nivel, 'data-ayuda': marca,
  });
  pagar.disabled = !dato.disponible;
  return h('div', { class: 'ayuda' }, pagar,
    nivel === 'directa' && !dato.disponible ? h('small', {}, UI.primeroSuave) : null);
}

function cuerpoPregunta(ctx, estado, pregunta) {
  const { caso, ui } = ctx;
  const piezas = ofrecidas(ctx, estado, 'pregunta', pregunta.id, ['pista', 'declaracion']);
  const validas = piezas.map((p) => p.id);
  const elegidas = (ui.seleccion[pregunta.id] ?? []).filter((id) => validas.includes(id));
  ui.seleccion[pregunta.id] = elegidas;

  const grupo = (titulo, ids) => (ids.length
    ? h('fieldset', {},
      h('legend', { class: 'subtitulo' }, titulo),
      h('div', { class: 'chips' }, ids.map((id) =>
        chip('pregunta', id, textoPieza(caso, id), elegidas.includes(id)))))
    : null);

  const relacionar = boton('relacionar', UI.relacionar, {
    class: 'boton boton--principal', id: 'boton-relacionar', 'data-id': pregunta.id,
  });
  relacionar.disabled = elegidas.length !== pregunta.ranuras;

  const aviso = ui.avisoLibreta?.id === pregunta.id && ui.avisoLibreta.tipo === 'no-casan'
    ? ui.avisoLibreta : null;

  return h('div', { class: 'pregunta-cuerpo', id: `cuerpo-${pregunta.id}` },
    ranuras(caso, 'ranuras-pregunta', pregunta.ranuras, elegidas),
    grupo(caso.textos.pestanas[0], idsDeTipo(piezas, 'pista')),
    grupo(caso.textos.pestanas[1], idsDeTipo(piezas, 'declaracion')),
    h('div', { class: 'encaje', id: 'resultado-libreta', role: 'status', tabindex: '-1' },
      aviso ? h('strong', {}, `${aviso.encajan} ${UI.de} ${aviso.de}`) : null,
      aviso ? rico('p', aviso.texto) : null),
    relacionar,
    h('div', { class: 'ayudas' },
      ayuda(pregunta, 'suave', UI.ayudaSuave),
      ayuda(pregunta, 'directa', UI.ayudaDirecta),
      h('small', {}, UI.costoAyuda)));
}

function pintarPregunta(ctx, estado, pregunta) {
  const { caso, ui } = ctx;
  const atributos = { id: `pregunta-${pregunta.id}`, tabindex: '-1' };

  if (pregunta.resuelta) {
    const recien = ui.avisoLibreta?.tipo === 'deduccion' && ui.avisoLibreta.id === pregunta.id;
    // La viñeta del office acompaña a la deducción que completó el par.
    const completaPar = officeVisible(estado)
      && [...estado.deducciones].reverse().find((id) => id === 'X6' || id === 'X7') === pregunta.id;
    return h('li', {
      class: recien ? 'pregunta pregunta--resuelta pregunta--recien' : 'pregunta pregunta--resuelta',
      ...atributos,
    },
    h('span', { class: 'recorte-sello' }, UI.deduccion),
    rico('h4', pregunta.pregunta),
    rico('p', pregunta.conclusion, { class: 'conclusion' }),
    rico('p', pregunta.piezas.map((id) => textoPieza(caso, id)).join(' · '), { class: 'piezas' }),
    completaPar ? vinetaAmpliable(ctx, 'office') : null);
  }

  const abierta = ui.pregunta === pregunta.id;
  return h('li', { class: 'pregunta', ...atributos },
    boton('abrir-pregunta', [
      rico('span', pregunta.pregunta),
      h('span', { class: 'huecos', 'aria-hidden': 'true' },
        Array.from({ length: pregunta.ranuras }, () => h('i'))),
    ], {
      class: 'pregunta-titulo', 'data-id': pregunta.id, 'aria-expanded': String(abierta),
    }),
    abierta ? cuerpoPregunta(ctx, estado, pregunta) : null);
}

function pintarLibreta(ctx, estado) {
  const preguntas = preguntasDe(estado, ctx.caso);
  porId('libreta-preguntas').replaceChildren(
    h('h3', { class: 'subtitulo' }, UI.preguntas),
    preguntas.length
      ? h('ol', { class: 'preguntas' }, preguntas.map((p) => pintarPregunta(ctx, estado, p)))
      : vacio(),
  );
}

export function mostrarPestana(ctx) {
  const activa = ctx.ui.pestana;
  PESTANAS.forEach((id) => {
    const tab = porId(`tab-${id}`);
    const elegida = id === activa;
    tab.setAttribute('aria-selected', String(elegida));
    tab.tabIndex = elegida || (!activa && id === PESTANAS[0]) ? 0 : -1;
    porId(`panel-${id}`).hidden = !elegida;
  });
}

export function pintarPestanas(ctx, estado) {
  pintarPistas(ctx, estado);
  pintarDeclaraciones(ctx, estado);
  pintarLibreta(ctx, estado);
  mostrarPestana(ctx);
}
