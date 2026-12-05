// Un bucle a la vez, con fundido, y efectos sueltos. Nada se crea ni se pide antes del
// primer gesto, y solo se usan archivos que figuran como disponibles.
import { leerPreferencias, guardarPreferencias } from '../engine/preferencias.js';
import { sinMovimiento } from './dom.js';

const FUNDIDO_MS = 800;
const PASO_MS = 50;

export function crearAudio({ caso, almacen }) {
  const { bucles, contextos, efectos = {} } = caso.meta.recursos.audio;
  const { disponibles } = caso.indice;
  const base = import.meta.env.BASE_URL;
  const hayAudio = Object.values(bucles)
    .some((b) => disponibles.has(b.ogg) || disponibles.has(b.mp3))
    || Object.values(efectos).some((ruta) => disponibles.has(ruta));

  let preferencias = leerPreferencias(almacen);
  let deseado = null;
  let desbloqueado = false;
  const elementos = new Map();
  const fundidos = new Map();
  const sonidos = new Map();

  function rutaDe(nombre) {
    const bucle = bucles[nombre];
    if (!bucle) return null;
    const admiteOgg = document.createElement('audio').canPlayType('audio/ogg; codecs=vorbis');
    if (admiteOgg && disponibles.has(bucle.ogg)) return bucle.ogg;
    return disponibles.has(bucle.mp3) ? bucle.mp3 : null;
  }

  function elementoDe(nombre) {
    if (!elementos.has(nombre)) {
      const ruta = rutaDe(nombre);
      if (!ruta) return null;
      const el = new Audio(`${base}${ruta}`);
      el.loop = true;
      el.volume = 0;
      elementos.set(nombre, el);
    }
    return elementos.get(nombre);
  }

  function fundir(el, hasta, alTerminar = null) {
    clearInterval(fundidos.get(el));
    const ms = sinMovimiento() ? 0 : FUNDIDO_MS;
    const desde = el.volume;
    const pasos = Math.max(1, Math.round(ms / PASO_MS));
    if (!ms) {
      el.volume = hasta;
      alTerminar?.();
      return;
    }
    let i = 0;
    fundidos.set(el, setInterval(() => {
      i += 1;
      el.volume = Math.min(1, Math.max(0, desde + ((hasta - desde) * i) / pasos));
      if (i >= pasos) {
        clearInterval(fundidos.get(el));
        alTerminar?.();
      }
    }, PASO_MS));
  }

  function aplicar() {
    if (!desbloqueado || document.hidden) return;
    const nombre = preferencias.silencio ? null : deseado;
    for (const [otro, el] of elementos) {
      if (otro !== nombre && !el.paused) fundir(el, 0, () => el.pause());
    }
    const el = nombre ? elementoDe(nombre) : null;
    if (!el) return;
    if (el.paused) {
      el.volume = sinMovimiento() ? preferencias.volumen : 0;
      el.play()?.catch(() => {});
    }
    fundir(el, preferencias.volumen);
  }

  if (hayAudio) {
    const desbloquear = () => {
      desbloqueado = true;
      aplicar();
    };
    document.addEventListener('pointerdown', desbloquear, { once: true });
    document.addEventListener('keydown', desbloquear, { once: true });
    // En pantallas táctiles el permiso de reproducción llega con el clic, no con pointerdown.
    document.addEventListener('click', desbloquear, { once: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        aplicar();
        return;
      }
      for (const el of elementos.values()) {
        clearInterval(fundidos.get(el));
        el.pause();
      }
      for (const el of sonidos.values()) el.pause();
    });
  }

  return {
    contexto(clave) {
      const siguiente = contextos[clave] ?? null;
      if (siguiente === deseado) return;
      deseado = siguiente;
      aplicar();
    },

    // Efecto suelto: 'pagina', 'pista' o 'impacto'. Respeta silencio, volumen y el primer gesto.
    efecto(nombre) {
      if (!desbloqueado || preferencias.silencio || document.hidden) return;
      const ruta = efectos[nombre];
      if (!ruta || !disponibles.has(ruta)) return;
      if (!sonidos.has(nombre)) sonidos.set(nombre, new Audio(`${base}${ruta}`));
      const el = sonidos.get(nombre);
      el.volume = preferencias.volumen;
      el.currentTime = 0;
      el.play()?.catch(() => {});
    },

    alternarSilencio() {
      preferencias = guardarPreferencias(almacen, { silencio: !preferencias.silencio });
      if (preferencias.silencio) {
        for (const el of sonidos.values()) el.pause();
      }
      aplicar();
    },

    fijarVolumen(valor) {
      preferencias = guardarPreferencias(almacen, { volumen: Number(valor) });
      const el = elementos.get(deseado);
      if (el && !el.paused) {
        clearInterval(fundidos.get(el));
        el.volume = preferencias.volumen;
      }
    },

    get estado() {
      return {
        silencio: preferencias.silencio,
        volumen: preferencias.volumen,
        hayAudio,
        sonando: [...elementos.values()].some((el) => !el.paused),
      };
    },
  };
}
