// Parte un texto en tarjetas de lectura. Unirlas con un espacio devuelve el texto original.
// Corta por frases; si una no cabe, por «, ; :»; en último caso entre palabras.
// Lo que va entre asteriscos no se parte nunca, así que no quedan marcas huérfanas.

export const MAX_TARJETA = 110;

const MARCADO = /\*\*[^*]+\*\*|\*[^*]+\*/g;
const HUECO = '\u0000';
const FIN_DE_FRASE = /[.!?…][»”")\]*]*$/;
const FIN_DE_CLAUSULA = /[,;:][»”")\]*]*$/;
const INICIO_DE_FRASE = /^[«“"(¿¡*]*[A-ZÁÉÍÓÚÑ0-9]/;
// «Dr.» y las iniciales («B. V.») no terminan frase.
const ABREVIATURA = /(?:^|[«“"(¿¡*])(?:Dr|Dra|Sr|Sra|Srta|[A-ZÁÉÍÓÚÑ])\.$/;

const palabrasDe = (texto) => texto
  .replace(MARCADO, (trozo) => trozo.replaceAll(' ', HUECO))
  .split(' ')
  .map((palabra) => palabra.replaceAll(HUECO, ' '));

function agrupar(palabras, cierra) {
  const grupos = [[]];
  palabras.forEach((palabra, i) => {
    grupos.at(-1).push(palabra);
    if (i < palabras.length - 1 && cierra(palabra, palabras[i + 1])) grupos.push([]);
  });
  return grupos;
}

const finDeFrase = (palabra, siguiente) => FIN_DE_FRASE.test(palabra)
  && !ABREVIATURA.test(palabra) && INICIO_DE_FRASE.test(siguiente);

// Junta trozos seguidos mientras quepan.
function empaquetar(trozos, max) {
  const salida = [];
  for (const trozo of trozos) {
    const junto = salida.length ? `${salida.at(-1)} ${trozo}` : null;
    if (junto !== null && junto.length <= max) salida[salida.length - 1] = junto;
    else salida.push(trozo);
  }
  return salida;
}

// Por palabras, en trozos parejos para no dejar una sola palabra colgando.
function repartir(palabras, max) {
  const largo = palabras.join(' ').length;
  const partes = Math.ceil(largo / max);
  for (let ancho = Math.ceil(largo / partes); ancho < max; ancho += 1) {
    const trozos = empaquetar(palabras, ancho);
    if (trozos.length <= partes) return trozos;
  }
  return empaquetar(palabras, max);
}

// Una frase que no cabe sola: por cláusulas, y las cláusulas largas por palabras.
function partirFrase(palabras, max) {
  const clausulas = agrupar(palabras, (palabra) => FIN_DE_CLAUSULA.test(palabra))
    .flatMap((clausula) => {
      const texto = clausula.join(' ');
      return texto.length <= max ? [texto] : repartir(clausula, max);
    });
  return empaquetar(clausulas, max);
}

export function partirEnTarjetas(texto, max = MAX_TARJETA) {
  if (!texto) return [];
  const tarjetas = [];
  let cortas = [];
  const vaciar = () => {
    tarjetas.push(...empaquetar(cortas, max));
    cortas = [];
  };
  for (const frase of agrupar(palabrasDe(texto), finDeFrase)) {
    const entera = frase.join(' ');
    if (entera.length <= max) cortas.push(entera);
    else {
      vaciar();
      tarjetas.push(...partirFrase(frase, max));
    }
  }
  vaciar();
  return tarjetas;
}

// Un bloque de guion en varios del mismo tipo. Los documentos se leen enteros.
export function tarjetasDeBloque(bloque, max = MAX_TARJETA) {
  if (bloque.tipo === 'documento') return [bloque];
  return partirEnTarjetas(bloque.texto, max).map((texto) => ({ ...bloque, texto }));
}
