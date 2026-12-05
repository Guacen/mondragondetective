// Retratos, fondos, viñetas y objetos. Solo se pide un archivo que figure en la lista de
// disponibles; si no, sale directamente el marcador noir, con la misma proporción y sin peticiones.
import { boton, h } from './dom.js';
import { UI } from './texto.js';

const ESTADO_POR_CONFIANZA = { abierto: 'neutro', cauto: 'reservado', cerrado: 'alterado' };

// Igual para todos los personajes. Sin confianza (testigo) siempre es neutro.
export function estadoRetrato(confianza, tipoRespuesta = null) {
  if (!confianza) return 'neutro';
  if (tipoRespuesta === 'acierto') return 'quebrado';
  if (tipoRespuesta === 'fallo') return 'alterado';
  return ESTADO_POR_CONFIANZA[confianza] ?? 'neutro';
}

const BUSTO = '<svg viewBox="0 0 60 80" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">'
  + '<g class="busto">'
  + '<path class="busto-cuerpo" d="M3 80C5 60 14 54 24 50V44H36V50C46 54 55 60 57 80Z"/>'
  + '<ellipse class="busto-cabeza" cx="30" cy="31" rx="12.5" ry="15.5"/>'
  + '<path class="busto-luz" d="M21 21C17 28 18 39 25 45M24 51C16 55 9 61 7 76"/>'
  + '</g></svg>';

export function crearRecursos(caso) {
  const base = import.meta.env.BASE_URL;
  const {
    retratos, fondos, objetos, vinetas, escenas,
  } = caso.meta.recursos;
  const { inspector } = caso.meta;
  const disponible = (ruta) => Boolean(ruta) && caso.indice.disponibles.has(ruta);
  const url = (ruta) => (disponible(ruta) ? `${base}${ruta}` : null);

  function marco(tipo, ruta, alt, marcador) {
    const el = h('div', { class: `recurso recurso--${tipo}` });
    const ponerMarcador = () => el.replaceChildren(marcador());
    if (!disponible(ruta)) {
      ponerMarcador();
      return el;
    }
    const img = h('img', { alt, loading: 'lazy', decoding: 'async' });
    img.addEventListener('error', ponerMarcador, { once: true });
    img.src = url(ruta);
    el.append(img);
    return el;
  }

  const marcador = (rotulo, dibujo, texto) => () => h(
    'div',
    { class: 'marcador', role: 'img', 'aria-label': rotulo },
    dibujo ? h('span', { class: 'marcador-dibujo', html: dibujo }) : null,
    h('span', { class: 'marcador-texto' }, texto),
  );

  const nombreDe = (id) => (id === inspector?.id ? inspector.nombre : null)
    ?? caso.personas.find((p) => p.id === id)?.nombre
    ?? caso.indice.grupos.get(id)?.titulo ?? '';

  const lamina = (tipo, ruta, alt) => marco(tipo, ruta, alt, marcador(alt, null, alt));

  return {
    nombreDe,
    url,

    retrato(grupoId, estado) {
      const nombre = nombreDe(grupoId);
      const rutas = retratos[grupoId] ?? {};
      // Mientras no exista el gesto pedido, se muestra el neutro antes que una silueta.
      const ruta = disponible(rutas[estado]) ? rutas[estado] : rutas.neutro;
      const alt = `${UI.retratoDe} ${nombre}, ${estado}`;
      const el = marco('retrato', ruta, alt,
        marcador(alt, BUSTO, `${nombre} · ${estado}`));
      el.dataset.estado = estado;
      return el;
    },

    // clave: 'biblioteca' (la escena), o una de meta.recursos.fondos (2, 3, 4, 'epilogo', 'salon'…).
    ambiente(clave, alt) {
      const ruta = clave === 'biblioteca' ? escenas.biblioteca : fondos[clave];
      const el = lamina('fondo', ruta, alt);
      el.dataset.ambiente = String(clave);
      return el;
    },

    // La biblioteca entera, en su proporción 3:4 (sobre ella van los pines).
    escena(alt) {
      return lamina('escena', escenas.biblioteca, alt);
    },

    vineta(nombre, alt) {
      return lamina('vineta', vinetas[nombre], alt);
    },

    urlVineta(nombre) {
      return url(vinetas[nombre]);
    },

    tieneObjeto(pistaId) {
      return Boolean(objetos[pistaId]);
    },

    objeto(pistaId) {
      const nombre = caso.indice.pistas.get(pistaId)?.nombre ?? '';
      const imagen = lamina('objeto', objetos[pistaId], nombre);
      if (!disponible(objetos[pistaId])) return imagen;
      return boton('ver-objeto', imagen, {
        class: 'ver-objeto', 'data-id': pistaId, 'aria-label': `${UI.ampliar}: ${nombre}`,
      });
    },

    // Ruta pública de la lámina, o null si aún no existe.
    urlObjeto(pistaId) {
      return url(objetos[pistaId]);
    },
  };
}
