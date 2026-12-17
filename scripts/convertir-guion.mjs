#!/usr/bin/env node
// Convierte los .md aprobados de un caso en datos puros, de forma determinista.
// Uso:  node scripts/convertir-guion.mjs [caso-01]
// Todo texto emitido es subcadena literal del .md. Una línea que no se pueda clasificar
// queda en `cobertura.sinClasificar` y hace fallar la conversión.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Líneas de reglas para el autor o el motor. Van literales: si una cambia en el .md,
// deja de reconocerse y obliga a revisarla.
const META_PERMITIDA = {
  '02': [
    '## Paso 4A, pendiente de aprobación',
    '**Cómo leerlo.** Cada bloque es un tema que el jugador puede elegir. La línea en `código` es para el motor: `cap` capítulo, `pide` lo que hay que tener antes, `da` lo que se anota (P pista, D declaración), `conf` cambio de confianza. Las confrontaciones (`CF-`) exigen una declaración y una pista.',
    'Confianza: **cerrado**, **cauto**, **abierto**. Cerrado, el personaje rehúsa la conversación que no aporta nada; contesta con sequedad lo que anota una pista o una declaración, y responde toda confrontación. Una confrontación acertada devuelve un nivel de confianza. Ninguna pista obligatoria depende del estado.',
    '*Las siete zonas son obligatorias.*',
  ],
  '03': [
    '## Paso 4A, pendiente de aprobación',
    'El texto de cada ficha dice lo que se ve o se oyó. La conclusión la pone el jugador.',
    'Se anotan aparte. Son las que se pueden confrontar.',
    'Cada pregunta aparece en la libreta cuando el jugador tiene su primera pieza. Tiene tantas ranuras como piezas. Al probar responde cuántas encajan, sin señalar cuáles. Con todas, aparece la conclusión.',
    'X1 parece absolver a Isabel. El juego no lo corrige ni lo subraya.',
    'Seis pasos que se defienden uno por uno, del 1 al 6. Un paso acertado queda fijado y Mondragón plantea el siguiente; los posteriores no se ven hasta llegar a ellos. En cada uno se elige una afirmación y se adjuntan pistas obtenidas y deducciones logradas. Las opciones se muestran en orden aleatorio. Las pruebas van en ranuras exactas: las exigidas, sin sobrantes.',
    '- Cada paso rechazado suma un error, con la objeción de ese paso. Mondragón no dice si falló la afirmación o las pruebas.',
    '- El contador es común a los seis pasos. Al tercer error: **caso no probado**, sin revelar al culpable.',
    '- Desde ahí hay dos botones: *Volver a mis notas y pistas* e *Intentar otra reconstrucción*. La nueva empieza en el paso 1 con el contador en cero y conserva todo lo investigado.',
    '- El jugador puede salir a revisar notas a mitad de la reconstrucción; los pasos fijados y los errores se mantienen y se guardan.',
    'Dos niveles por pregunta abierta, sin límite de cantidad. La directa exige haber visto la suave. Cada una se paga una sola vez y queda visible: la suave resta 3 puntos y la directa 7.',
    'Cada capítulo tiene sus objetivos y solo se muestran los del capítulo actual. Uno queda hecho cuando se cumple lo que dice la última columna, que es para el motor: `tiene` lo ya hecho (temas, pistas, declaraciones), `uno de cada` al menos un tema visto de cada grupo, `algún careo` cualquier confrontación vista, `deducciones` cuántas como mínimo y `acusación` algún paso defendido o fijado.',
    'Cada pregunta de la libreta y cada paso de la acusación con ranuras ofrece seis piezas: las correctas y señuelos plausibles del mismo tipo. En modo guiado se muestran las candidatas que el jugador ya tiene; en modo detective, todas las que tiene y que admite la ranura. El modo no cambia las reglas de la acusación ni el puntaje.',
    'El jugador elige entre guiado (por defecto) y detective. Se guarda con las preferencias de sonido y no se borra al empezar de nuevo. El modo solo cambia qué piezas se ofrecen en la bandeja.',
  ],
};

// Líneas meta que además deciden algo.
const ABRE_ACUSACION = [
  '*Se abre la acusación razonada (ver documento 03). El jugador puede volver a los registros y a los careos en cualquier momento.*',
  '*Se abre la acusación razonada (ver documento 03). El jugador puede volver a los registros y a los enfrentamientos en cualquier momento.*',
];
const SI_SE_SOSTIENE = '### Si la reconstrucción se sostiene';
const SI_NO_SE_SOSTIENE = '### Si no se sostiene (tercer error acumulado)';
const RESTO_NO_PROBADO = 'No se revela al culpable.';
const RESTO_BOTONES = 'Se conservan pistas, declaraciones, deducciones y notas. La reconstrucción vuelve a empezar en el paso 1 con el contador de errores en cero.';

const ENCABEZADOS_GRUPO = ['Examen de la escena', 'Registros', 'El legista', 'El médico forense'];
const ENCABEZADOS_SIN_GRUPO = ['Más sobre la salud del patrón'];

// Constantes de reglas y la frase del doc 03 que las respalda.
const REGLAS = {
  maxErrores: { valor: 3, frase: 'Al tercer error' },
};

const CABECERAS = {
  pistas: '| ID | Nombre | Descripción para el jugador | Origen |',
  declaraciones: '| ID | Quién | Dice |',
  deducciones: '| ID | Pregunta | Piezas | Conclusión que escribe Mondragón |',
  ayudas: '| ID | Ayuda suave | Ayuda directa |',
  textos: '| Lugar | Texto |',
  objetivos: '| Cap. | Objetivo | Se cumple cuando |',
  bandejaPreguntas: '| Pregunta | Piezas ofrecidas |',
  bandejaPasos: '| Paso | Piezas ofrecidas |',
};

const ROMANOS = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10 };
const ESTADOS = { abiert: 'abierto', caut: 'cauto', cerrad: 'cerrado' };

const lineas = (md) => md.replace(/\r\n?/g, '\n').split('\n').map((l) => l.trimEnd());
const sha256 = (texto) => createHash('sha256').update(texto, 'utf8').digest('hex');
const romano = (r) => {
  if (!ROMANOS[r]) throw new Error(`Número romano no reconocido: ${r}`);
  return ROMANOS[r];
};
const lista = (texto) => texto.split(',').map((s) => s.trim()).filter(Boolean);
const celdas = (linea) => linea.split('|').slice(1, -1).map((s) => s.trim());
const esSeparadorTabla = (linea) => /^\|(\s*:?-+:?\s*\|)+$/.test(linea);
const sinComillas = (texto) => texto.replace(/^«/, '').replace(/»$/, '');

function idDePersonaje(meta, nombre) {
  return Object.keys(meta.personajes).find((id) => meta.personajes[id].nombre === nombre) ?? null;
}

// ── Doc 02: guion ────────────────────────────────────────────
function leerGuion(md, meta, sinClasificar) {
  const capitulos = [];
  const grupos = [];
  const temas = [];
  const desenlace = {
    exito: [],
    epilogo: { titulo: null, parrafos: [] },
    fracaso: { parrafos: [], titulo: null, botones: [] },
  };
  const requisitosPendientes = new Map();

  let modo = null; // lugar | apertura | cierre | grupo | grupoPendiente | tema-codigo | tema | fallo | exito | epilogo | fracaso
  let capitulo = null;
  let cierreDe = null;
  let grupo = null;
  let tituloPendiente = null;
  let tema = null;
  let documento = null;
  let enDesenlace = false;

  const grupoPorId = (id) => grupos.find((g) => g.id === id);
  const crearGrupo = (id, titulo, tipo) => {
    const nuevo = { id, titulo, tipo, confianzaInicial: null, rehuso: null, fallo: null };
    grupos.push(nuevo);
    return nuevo;
  };
  const cortar = () => {
    modo = null;
    tema = null;
  };

  lineas(md).forEach((linea, i) => {
    const falla = () => sinClasificar.push({ doc: '02', linea: i + 1, texto: linea });
    let m;

    if (!linea.startsWith('> ')) documento = null;
    if (!linea) return;
    if (linea === '---') return cortar();

    if (META_PERMITIDA['02'].includes(linea)) return undefined;
    if (ABRE_ACUSACION.includes(linea)) {
      if (!capitulo) return falla();
      capitulo.abreAcusacion = true;
      return undefined;
    }
    if (enDesenlace && linea === SI_SE_SOSTIENE) { modo = 'exito'; return undefined; }
    if (enDesenlace && linea === SI_NO_SE_SOSTIENE) { modo = 'fracaso'; return undefined; }

    // Encabezados
    if (/^# Caso [IVX]+ · /.test(linea)) return cortar();
    if ((m = linea.match(/^# (Capítulo ([IVX]+)) · (.+)$/))) {
      cortar();
      const n = romano(m[2]);
      capitulo = {
        n, etiqueta: m[1], titulo: m[3], lugar: null, apertura: [],
        requisitos: requisitosPendientes.get(n) ?? [], cierre: null, abreAcusacion: false,
      };
      capitulos.push(capitulo);
      grupo = null;
      modo = 'lugar';
      return undefined;
    }
    if (linea === '# Desenlace') {
      cortar();
      enDesenlace = true;
      return undefined;
    }
    if ((m = linea.match(/^## Cierre del capítulo ([IVX]+)$/))) {
      cortar();
      cierreDe = capitulos.find((c) => c.n === romano(m[1]));
      if (!cierreDe) return falla();
      cierreDe.cierre = [];
      modo = 'cierre';
      return undefined;
    }
    if ((m = linea.match(/^## (.+)$/))) {
      cortar();
      const id = idDePersonaje(meta, m[1]);
      grupo = null;
      tituloPendiente = null;
      if (id) {
        grupo = grupoPorId(id) ?? crearGrupo(id, m[1], 'personaje');
        modo = 'grupo';
      } else if (ENCABEZADOS_GRUPO.includes(m[1])) {
        tituloPendiente = m[1];
        modo = 'grupoPendiente';
      } else if (!ENCABEZADOS_SIN_GRUPO.includes(m[1])) {
        falla();
      }
      return undefined;
    }
    if ((m = linea.match(/^### ((?:CF-)?([A-Z]{3})-\d+) · (.+)$/))) {
      const [, id, prefijo, titulo] = m;
      const grupoId = meta.prefijos[prefijo];
      if (!grupoId || !capitulo) return falla();
      if (!grupoPorId(grupoId)) {
        const tipo = meta.gruposSinPersonaje[grupoId];
        if (!tipo || !tituloPendiente) return falla();
        crearGrupo(grupoId, tituloPendiente, tipo);
        tituloPendiente = null;
      }
      const confrontacion = id.startsWith('CF-');
      tema = {
        id, titulo, grupo: grupoId, tipo: confrontacion ? 'confrontacion' : 'tema',
        ...(confrontacion ? { modo: null } : {}),
        cap: null, pide: [], da: [], conf: 0, solo: null, bloques: [],
      };
      temas.push(tema);
      modo = 'tema-codigo';
      return undefined;
    }
    if (linea === '### Confrontación que no encaja') {
      cortar();
      if (!grupo) return falla();
      modo = 'fallo';
      return undefined;
    }
    if (enDesenlace && (m = linea.match(/^### (Epílogo · .+)$/))) {
      desenlace.epilogo.titulo = m[1];
      modo = 'epilogo';
      return undefined;
    }
    if (modo === 'lugar' && (m = linea.match(/^### (.+)$/))) {
      capitulo.lugar = m[1];
      modo = 'apertura';
      return undefined;
    }
    if (linea.startsWith('#')) return falla();

    // Líneas de código
    if ((m = linea.match(/^`([^`]+)`$/))) {
      const codigo = m[1];
      if (modo === 'tema-codigo') {
        for (const parte of codigo.split(' · ')) {
          const [clave, valor] = parte.split(':');
          if (clave === 'cap') tema.cap = Number(valor);
          else if (clave === 'pide') tema.pide = lista(valor);
          else if (clave === 'da') tema.da = lista(valor);
          else if (clave === 'conf') tema.conf = Number(valor);
          else if (clave === 'solo') tema.solo = ESTADOS[valor?.replace(/[oa]$/, '')] ?? valor;
          else return falla();
        }
        modo = 'tema';
        return undefined;
      }
      if (modo === 'tema' && codigo.startsWith('da:')) {
        tema.da = [...tema.da, ...lista(codigo.slice(3))];
        return undefined;
      }
      if (modo === 'apertura' && codigo.startsWith('pide:') && capitulo.apertura.length === 0) {
        capitulo.requisitos = lista(codigo.slice(5));
        return undefined;
      }
      if (modo === 'cierre' && codigo.startsWith('pide:')) {
        requisitosPendientes.set(cierreDe.n + 1, lista(codigo.slice(5)));
        return undefined;
      }
      return falla();
    }

    if (modo === 'grupo' && (m = linea.match(/^\*Empieza (.+?)\. Cerrad[oa]: («.+»)\*$/))) {
      const estado = m[1].match(/(abiert|caut|cerrad)[oa]/);
      if (!estado) return falla();
      grupo.confianzaInicial = ESTADOS[estado[1]];
      grupo.rehuso = m[2];
      return undefined;
    }

    if (modo === 'fallo') {
      m = linea.match(/^\*\*([^*:]+):\*\* (.+?) `conf:(-?\d+)`$/);
      if (!m) return falla();
      grupo.fallo = { bloques: [{ tipo: 'dialogo', quien: m[1], texto: m[2] }], conf: Number(m[3]) };
      return undefined;
    }

    // Cuerpo de un tema
    if (modo === 'tema') {
      if ((m = linea.match(/^\*\*([^*:]+):\*\* (.+)$/))) {
        tema.bloques.push({ tipo: 'dialogo', quien: m[1], texto: m[2] });
      } else if ((m = linea.match(/^> (.+)$/))) {
        if (!documento) {
          documento = { tipo: 'documento', lineas: [] };
          tema.bloques.push(documento);
        }
        documento.lineas.push(m[1]);
      } else if (/^\*[^*].*[^*]\*$/.test(linea)) {
        tema.bloques.push({ tipo: 'acotacion', texto: linea });
      } else if (/^[|>-]/.test(linea)) {
        return falla();
      } else {
        tema.bloques.push({ tipo: 'narracion', texto: linea });
      }
      return undefined;
    }

    // Desenlace: líneas de cierre del fracaso
    if (modo === 'fracaso') {
      if ((m = linea.match(/^\*\*([^*]+\.)\*\* (.+)$/)) && m[2] === RESTO_NO_PROBADO) {
        desenlace.fracaso.titulo = m[1];
        return undefined;
      }
      if ((m = linea.match(/^Botones: \*([^*]+)\* · \*([^*]+)\*\. (.+)$/)) && m[3] === RESTO_BOTONES) {
        desenlace.fracaso.botones = [m[1], m[2]];
        return undefined;
      }
      if (/^(\*\*|Botones:)/.test(linea)) return falla();
    }

    // Párrafos sueltos
    if (/^[|>`-]/.test(linea)) return falla();
    if (modo === 'apertura') capitulo.apertura.push(linea);
    else if (modo === 'cierre') cierreDe.cierre.push(linea);
    else if (modo === 'exito') desenlace.exito.push(linea);
    else if (modo === 'epilogo') desenlace.epilogo.parrafos.push(linea);
    else if (modo === 'fracaso') desenlace.fracaso.parrafos.push(linea);
    else falla();
    return undefined;
  });

  for (const t of temas) {
    if (!Number.isInteger(t.cap)) throw new Error(`El tema ${t.id} no tiene capítulo.`);
    if (!t.bloques.length) throw new Error(`El tema ${t.id} no tiene texto.`);
    if (t.tipo === 'confrontacion') t.modo = t.pide.length === 2 ? 'prueba' : 'pregunta';
  }
  for (const g of grupos) {
    if (g.tipo === 'personaje' && (!g.confianzaInicial || !g.rehuso)) {
      throw new Error(`Falta la línea «Empieza…» de ${g.id}.`);
    }
    const tieneCareo = temas.some((t) => t.grupo === g.id && t.modo === 'prueba');
    if (tieneCareo && !g.fallo) throw new Error(`Falta «Confrontación que no encaja» de ${g.id}.`);
  }
  if (!desenlace.exito.length || !desenlace.epilogo.titulo || !desenlace.fracaso.titulo
    || desenlace.fracaso.botones.length !== 2) {
    throw new Error('El desenlace está incompleto.');
  }

  return { capitulos, grupos, temas, desenlace };
}

// ── Doc 03: pistas, deducciones, acusación, ayudas y textos ──
function leerSolucion(md, meta, temas, sinClasificar) {
  for (const [nombre, { frase }] of Object.entries(REGLAS)) {
    if (!md.includes(frase)) throw new Error(`El doc 03 ya no dice «${frase}» (regla ${nombre}).`);
  }

  const pistas = [];
  const declaraciones = [];
  const deducciones = [];
  const pasos = [];
  const textos = {
    pestanas: null, confrontar: null, confianza: {}, ajustaGenero: [],
    capituloBloqueado: null, planoNota: null,
  };
  const objetivos = [];
  const bandeja = { preguntas: {}, pasos: {} };
  let deduccionFallida = null;
  let seccion = null;
  let paso = null;
  let subpregunta = null;

  function filaDeTexto(lugar, texto) {
    let m;
    if (lugar === 'Pestañas') textos.pestanas = texto.split(' · ');
    else if (lugar === 'Confrontar') textos.confrontar = sinComillas(texto);
    else if ((m = lugar.match(/^Estado (cerrado|cauto|abierto)$/))) {
      const nota = texto.match(/^(«.+») \(se ajusta el género\)$/);
      textos.confianza[m[1]] = sinComillas(nota ? nota[1] : texto);
      if (nota) textos.ajustaGenero.push(m[1]);
    } else if (lugar === 'Capítulo bloqueado') textos.capituloBloqueado = sinComillas(texto);
    else if (lugar === 'Plano, nota' && (m = texto.match(/^(«.+») \(aparece tras (\S+)\)$/))) {
      textos.planoNota = { texto: sinComillas(m[1]), tras: m[2] };
    } else return false;
    return true;
  }

  // Condición de un objetivo, escrita entre `comillas` en la última columna.
  function condicion(texto) {
    const m = texto.match(/^`(tiene|uno de cada|deducciones): (.+)`$/);
    if (m && m[1] === 'tiene') return { tipo: 'tiene', ids: lista(m[2]) };
    if (m && m[1] === 'uno de cada') return { tipo: 'uno-de-cada', grupos: lista(m[2]) };
    if (m && /^\d+$/.test(m[2])) return { tipo: 'deducciones', minimo: Number(m[2]) };
    if (texto === '`algún careo`') return { tipo: 'algun-careo' };
    if (texto === '`acusación`') return { tipo: 'acusacion' };
    return null;
  }

  function filaDeBandejaPaso(n, texto) {
    const m = texto.match(/^declaraciones: (.+); pistas: (.+)$/);
    bandeja.pasos[n] = m ? { declaraciones: lista(m[1]), pistas: lista(m[2]) } : lista(texto);
  }

  function fila(linea) {
    if (linea === CABECERAS[seccion] || esSeparadorTabla(linea)) return true;
    const c = celdas(linea);
    if (seccion === 'pistas' && c.length === 4) {
      pistas.push({ id: c[0], nombre: c[1], descripcion: c[2], origen: c[3] });
    } else if (seccion === 'declaraciones' && c.length === 3) {
      const grupoId = Object.keys(meta.personajes).find((id) => meta.personajes[id].nombre.startsWith(c[1]));
      if (!grupoId) return false;
      declaraciones.push({ id: c[0], quien: c[1], grupo: grupoId, dice: c[2] });
    } else if (seccion === 'deducciones' && c.length === 4) {
      deducciones.push({ id: c[0], pregunta: c[1], piezas: lista(c[2]), conclusion: c[3], ayudas: null });
    } else if (seccion === 'ayudas' && c.length === 3) {
      const deduccion = deducciones.find((d) => d.id === c[0]);
      if (!deduccion || deduccion.ayudas) return false;
      deduccion.ayudas = { suave: c[1], directa: c[2] };
    } else if (seccion === 'textos' && c.length === 2) {
      return filaDeTexto(c[0], c[1]);
    } else if (seccion === 'objetivos' && c.length === 3 && /^\d+$/.test(c[0])) {
      const cuando = condicion(c[2]);
      if (!cuando || !/^«.+»$/.test(c[1])) return false;
      const capitulo = Number(c[0]);
      const orden = objetivos.filter((o) => o.capitulo === capitulo).length + 1;
      objetivos.push({ id: `O${capitulo}-${orden}`, capitulo, texto: sinComillas(c[1]), cuando });
    } else if (seccion === 'bandejaPreguntas' && c.length === 2) {
      bandeja.preguntas[c[0]] = lista(c[1]);
    } else if (seccion === 'bandejaPasos' && c.length === 2 && /^\d+$/.test(c[0])) {
      filaDeBandejaPaso(c[0], c[1]);
    } else {
      return false;
    }
    return true;
  }

  function lineaDePaso(linea) {
    let m;
    if ((m = linea.match(/^- ([A-Z])\. (.+)$/))) {
      const destino = subpregunta ?? paso;
      const correcta = m[2].match(/^\*\*(.+)\*\*$/);
      destino.opciones.push({ clave: m[1], texto: correcta ? correcta[1] : m[2] });
      if (correcta) {
        if (destino.correcta) return false;
        destino.correcta = m[1];
      }
      return true;
    }
    if ((m = linea.match(/^Exige: (.+?)\.?$/))) { paso.exige = lista(m[1]); return true; }
    if ((m = linea.match(/^Objeción: («.+»)$/))) { paso.objecion = m[1]; return true; }
    if ((m = linea.match(/^Valen: (.+?)\.$/))) {
      paso.validas = lista(m[1]).map((par) => par.match(/^(\S+) con (\S+)$/)?.slice(1, 3));
      return paso.validas.every(Boolean);
    }
    if ((m = linea.match(/^Para (.+) con su desmentido: («.+»)$/))) {
      const ids = m[1].split(/, | o /);
      const parejas = ids.map((id) => {
        const careos = temas.filter((t) => t.modo === 'prueba' && t.pide.includes(id));
        if (careos.length !== 1) {
          throw new Error(`${id} debe tener exactamente un desmentido; tiene ${careos.length}.`);
        }
        return [id, careos[0].pide.find((p) => p !== id)];
      });
      paso.menores = { parejas, objecion: m[2] };
      return true;
    }
    if ((m = linea.match(/^Para cualquier otra pareja: («.+»)$/))) { paso.objecion = m[1]; return true; }
    if ((m = linea.match(/^\*\*([^*]+)\*\*$/))) {
      subpregunta = { titulo: m[1], opciones: [], correcta: null };
      paso.subpreguntas.push(subpregunta);
      return true;
    }

    const nombres = linea.replace(/\.$/, '').split(', ').map((parte) => {
      const marcado = parte.match(/^\*\*(.+)\*\*$/);
      const texto = marcado ? marcado[1] : parte;
      return { clave: idDePersonaje(meta, texto), texto, correcta: Boolean(marcado) };
    });
    if (nombres.length > 1 && nombres.every((n) => n.clave)) {
      const correctas = nombres.filter((n) => n.correcta);
      if (correctas.length !== 1) return false;
      paso.opciones = nombres.map(({ clave, texto }) => ({ clave, texto }));
      paso.correcta = correctas[0].clave;
      paso.esNombre = true;
      return true;
    }

    if (/^[-|>#`*]/.test(linea) || paso.instruccion) return false;
    paso.instruccion = linea;
    return true;
  }

  lineas(md).forEach((linea, i) => {
    const falla = () => sinClasificar.push({ doc: '03', linea: i + 1, texto: linea });
    let m;
    if (!linea) return;
    if (META_PERMITIDA['03'].includes(linea)) return;

    if (/^# Caso [IVX]+ · /.test(linea)) return;
    if (/^## Las \d+ pistas$/.test(linea)) { seccion = 'pistas'; return; }
    if (linea === '## Declaraciones') { seccion = 'declaraciones'; return; }
    if (/^## Las \d+ deducciones$/.test(linea)) { seccion = 'deducciones'; return; }
    if (linea === '## La acusación') { seccion = 'acusacion'; return; }
    if (linea === '### Errores') { seccion = 'errores'; return; }
    if (linea === '## Ayudas') { seccion = 'ayudas'; return; }
    if (linea === '## Objetivos de la noche') { seccion = 'objetivos'; return; }
    if (linea === '## Bandeja de piezas') { seccion = 'bandeja'; return; }
    if (linea === '### Preguntas de la libreta') { seccion = 'bandejaPreguntas'; return; }
    if (linea === '### Pasos de la acusación') { seccion = 'bandejaPasos'; return; }
    if (linea === '## Modos de juego') { seccion = 'modos'; return; }
    if (linea === '## Textos de interfaz') { seccion = 'textos'; return; }
    if (seccion === 'acusacion' && (m = linea.match(/^### (\d+)\. (.+)$/))) {
      paso = {
        n: Number(m[1]), pregunta: m[2], instruccion: null, opciones: [], correcta: null,
        subpreguntas: [], exige: [], validas: null, menores: null, objecion: null, esNombre: false,
      };
      subpregunta = null;
      pasos.push(paso);
      return;
    }

    if (linea.startsWith('|') && seccion in CABECERAS) {
      if (!fila(linea)) falla();
      return;
    }
    if (seccion === 'deducciones' && (m = linea.match(/^Piezas que no casan: («.+»)$/))) {
      deduccionFallida = m[1];
      return;
    }
    if (seccion === 'acusacion' && paso && lineaDePaso(linea)) return;
    falla();
  });

  const pasosFinales = pasos.map((p) => {
    const base = (tipo) => ({ n: p.n, tipo, pregunta: p.pregunta, instruccion: p.instruccion });
    const exigirCorrecta = (x) => {
      if (!x.correcta) throw new Error(`El paso ${p.n} tiene opciones sin respuesta correcta.`);
    };
    if (p.validas) {
      if (!p.menores) throw new Error(`Al paso ${p.n} le faltan las mentiras menores.`);
      return { ...base('pareja'), validas: p.validas, menores: p.menores, objecion: p.objecion };
    }
    if (p.subpreguntas.length) {
      p.subpreguntas.forEach(exigirCorrecta);
      return { ...base('multiple'), subpreguntas: p.subpreguntas, exige: p.exige, objecion: p.objecion };
    }
    exigirCorrecta(p);
    if (p.esNombre) {
      return { ...base('nombre'), opciones: p.opciones, correcta: p.correcta, objecion: p.objecion };
    }
    return {
      ...base('opcion'), opciones: p.opciones, correcta: p.correcta, exige: p.exige, objecion: p.objecion,
    };
  });

  if (!deduccionFallida || !textos.pestanas || !textos.confrontar || !textos.capituloBloqueado
    || !textos.planoNota || Object.keys(textos.confianza).length !== 3) {
    throw new Error('El doc 03 está incompleto (textos de interfaz o deducciones).');
  }
  if (!objetivos.length || !Object.keys(bandeja.preguntas).length || !Object.keys(bandeja.pasos).length) {
    throw new Error('El doc 03 está incompleto (objetivos o bandeja de piezas).');
  }
  const sinAyudas = deducciones.filter((d) => !d.ayudas).map((d) => d.id);
  if (sinAyudas.length) throw new Error(`Deducciones sin ayudas: ${sinAyudas.join(', ')}.`);

  return {
    pistas,
    declaraciones,
    deducciones,
    deduccionFallida,
    acusacion: { maxErrores: REGLAS.maxErrores.valor, pasos: pasosFinales },
    objetivos,
    bandeja,
    textos,
  };
}

// ── Doc 01: solo «Personas» y la tabla de acústica ───────────
function leerCanon(md, meta, sinClasificar) {
  const personas = [];
  const acustica = [];
  let tabla = null;
  let enPersonas = false;

  lineas(md).forEach((linea, i) => {
    if (linea.startsWith('## ')) {
      enPersonas = linea === '## Personas';
      tabla = null;
      return;
    }
    if (!linea.startsWith('|')) {
      if (linea) tabla = null;
      return;
    }
    if (enPersonas && linea === '| Nombre | Edad | Ficha que ve el jugador |') { tabla = 'personas'; return; }
    if (linea.startsWith('| Dónde se escucha |')) { tabla = 'acustica'; return; }
    if (!tabla || esSeparadorTabla(linea)) return;

    const c = celdas(linea);
    if (tabla === 'personas') {
      const id = idDePersonaje(meta, c[0]);
      if (!id || c.length !== 3) {
        sinClasificar.push({ doc: '01', linea: i + 1, texto: linea });
        return;
      }
      personas.push({
        id, nombre: c[0], edad: c[1] ? Number(c[1]) : null, ficha: c[2], genero: meta.personajes[id].genero,
      });
    } else {
      acustica.push({ lugar: c[0], sonido: c[1] });
    }
  });

  if (!personas.length || !acustica.length) throw new Error('Faltan las tablas del doc 01.');
  return { personas, acustica };
}

export function convertir({ md01, md02, md03, meta, casoId = 'caso-01' }) {
  const sinClasificar = [];
  const guion = leerGuion(md02, meta, sinClasificar);
  const solucion = leerSolucion(md03, meta, guion.temas, sinClasificar);
  const canon = leerCanon(md01, meta, sinClasificar);

  const datos = {
    id: casoId,
    fuentes: { '01': sha256(md01), '02': sha256(md02), '03': sha256(md03) },
    capitulos: guion.capitulos,
    grupos: guion.grupos,
    temas: guion.temas,
    pistas: solucion.pistas,
    declaraciones: solucion.declaraciones,
    deducciones: solucion.deducciones,
    deduccionFallida: solucion.deduccionFallida,
    acusacion: solucion.acusacion,
    objetivos: solucion.objetivos,
    bandeja: solucion.bandeja,
    textos: solucion.textos,
    desenlace: guion.desenlace,
    personas: canon.personas,
    acustica: canon.acustica,
  };
  return { datos, cobertura: { sinClasificar } };
}

export function leerFuentes(raiz, casoId) {
  const carpeta = join(raiz, 'docs', casoId);
  const leer = (numero) => {
    const archivo = readdirSync(carpeta).find((f) => f.startsWith(`${numero}-`) && f.endsWith('.md'));
    if (!archivo) throw new Error(`No hay ${numero}-*.md en docs/${casoId}/`);
    return readFileSync(join(carpeta, archivo), 'utf8');
  };
  return { md01: leer('01'), md02: leer('02'), md03: leer('03') };
}

async function principal() {
  const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
  const casoId = process.argv[2] ?? 'caso-01';
  const destino = join(raiz, 'src', 'data', casoId);
  const { default: meta } = await import(pathToFileURL(join(destino, 'meta.js')).href);
  const { datos, cobertura } = convertir({ ...leerFuentes(raiz, casoId), meta, casoId });

  if (cobertura.sinClasificar.length) {
    console.error('Líneas sin clasificar:');
    for (const x of cobertura.sinClasificar) console.error(`  doc ${x.doc}, línea ${x.linea}: ${x.texto}`);
    process.exit(1);
  }

  writeFileSync(
    join(destino, 'guion.generado.js'),
    `// GENERADO por scripts/convertir-guion.mjs. No editar. Fuente: docs/${casoId}/\n`
      + `export default ${JSON.stringify(datos, null, 2)};\n`,
  );
  console.log(
    `${casoId}: ${datos.temas.length} temas y confrontaciones, ${datos.pistas.length} pistas, `
      + `${datos.declaraciones.length} declaraciones, ${datos.deducciones.length} deducciones.`,
  );
}

if (process.argv[1] && realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url))) {
  await principal();
}
