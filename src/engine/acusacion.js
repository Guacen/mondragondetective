// Acusación progresiva: un paso cada vez, errores comunes y orden barajado con semilla.
// La vista nunca lleva las respuestas ni el desenlace.

function mulberry32(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function barajar(lista, semilla) {
  const azar = mulberry32(semilla);
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

const estaAbierta = (estado, caso) =>
  Boolean(caso.capitulos.find((c) => c.n === estado.capitulo)?.abreAcusacion);

const textoDe = (opciones, clave) => opciones.find((o) => o.clave === clave)?.texto ?? '';
const publicas = (opciones, semilla) =>
  barajar(opciones, semilla).map(({ clave, texto }) => ({ clave, texto }));

// Lo que el jugador respondió en un paso ya fijado, con sus propias palabras.
function resumir(caso, paso, respuesta) {
  if (paso.tipo === 'pareja') {
    const d = caso.indice.declaraciones.get(respuesta.declaracion);
    const p = caso.indice.pistas.get(respuesta.pista);
    return [d && `${d.quien}: ${d.dice}`, p?.nombre].filter(Boolean).join(' · ');
  }
  if (paso.tipo === 'multiple') {
    return paso.subpreguntas
      .map((s, i) => textoDe(s.opciones, respuesta.subrespuestas?.[i]))
      .join(' · ');
  }
  return textoDe(paso.opciones, respuesta.opcion);
}

function pasoPublico(estado, paso) {
  const semilla = estado.acusacion.semilla + paso.n;
  const vista = {
    n: paso.n,
    tipo: paso.tipo,
    pregunta: paso.pregunta,
    instruccion: paso.instruccion,
    admitePiezas: paso.tipo === 'opcion' || paso.tipo === 'multiple',
  };
  // Número de pruebas que pide el paso (pistas o deducciones), sin decir cuáles.
  if (vista.admitePiezas) vista.ranuras = paso.exige.length;
  if (paso.tipo === 'opcion' || paso.tipo === 'nombre') vista.opciones = publicas(paso.opciones, semilla);
  if (paso.tipo === 'multiple') {
    // Cada subpregunta con su propio orden.
    vista.subpreguntas = paso.subpreguntas.map((s, i) => ({
      titulo: s.titulo,
      opciones: publicas(s.opciones, semilla + i * 1009),
    }));
  }
  return vista;
}

export function vistaAcusacion(estado, caso) {
  const { acusacion } = estado;
  const { pasos, maxErrores } = caso.acusacion;
  const disponible = estaAbierta(estado, caso);
  const enCurso = disponible && acusacion.estado === 'en-curso';
  // Un caso no probado no repasa los pasos: no puede quedar ningún nombre a la vista.
  const fijados = acusacion.estado === 'no-probado' ? [] : acusacion.fijados.map((f) => {
    const paso = pasos.find((p) => p.n === f.n);
    return { n: f.n, pregunta: paso.pregunta, resumen: resumir(caso, paso, f.respuesta) };
  });
  const actual = enCurso ? pasos.find((p) => p.n === acusacion.paso) : null;

  return {
    disponible,
    estado: acusacion.estado,
    errores: acusacion.errores,
    maxErrores,
    fijados,
    paso: actual ? pasoPublico(estado, actual) : null,
  };
}

// Solo valen como prueba las pistas anotadas y las deducciones logradas.
const piezasObtenidas = (estado, piezas) => [...new Set(Array.isArray(piezas) ? piezas : [])]
  .filter((id) => estado.pistas.includes(id) || estado.deducciones.includes(id));

// Ranuras exactas: las exigidas y ninguna más.
function pruebasBastan(estado, paso, enviadas) {
  const validas = piezasObtenidas(estado, enviadas);
  return Array.isArray(enviadas) && enviadas.length === paso.exige.length
    && paso.exige.every((id) => validas.includes(id));
}

const tieneClave = (opciones, clave) => opciones.some((o) => o.clave === clave);

// Devuelve null si la respuesta está incompleta; si no, { acierto, objecion, respuesta }.
function evaluar(estado, caso, paso, respuesta) {
  if (!respuesta || typeof respuesta !== 'object') return null;

  if (paso.tipo === 'pareja') {
    const { declaracion, pista } = respuesta;
    if (!estado.declaraciones.includes(declaracion) || !estado.pistas.includes(pista)) return null;
    const esPar = ([d, p]) => d === declaracion && p === pista;
    const acierto = paso.validas.some(esPar);
    const objecion = paso.menores.parejas.some(esPar) ? paso.menores.objecion : paso.objecion;
    return { acierto, objecion, respuesta: { declaracion, pista } };
  }

  if (paso.tipo === 'multiple') {
    const { subrespuestas } = respuesta;
    if (!Array.isArray(subrespuestas) || subrespuestas.length !== paso.subpreguntas.length
      || !paso.subpreguntas.every((s, i) => tieneClave(s.opciones, subrespuestas[i]))) return null;
    const piezas = piezasObtenidas(estado, respuesta.piezas);
    const acierto = paso.subpreguntas.every((s, i) => s.correcta === subrespuestas[i])
      && pruebasBastan(estado, paso, respuesta.piezas);
    return { acierto, objecion: paso.objecion, respuesta: { subrespuestas: [...subrespuestas], piezas } };
  }

  const { opcion } = respuesta;
  if (!tieneClave(paso.opciones, opcion)) return null;
  if (paso.tipo === 'nombre') {
    return { acierto: opcion === paso.correcta, objecion: paso.objecion, respuesta: { opcion } };
  }
  const piezas = piezasObtenidas(estado, respuesta.piezas);
  return {
    acierto: opcion === paso.correcta && pruebasBastan(estado, paso, respuesta.piezas),
    objecion: paso.objecion,
    respuesta: { opcion, piezas },
  };
}

export function responderPaso(estado, caso, respuesta) {
  const nuevo = structuredClone(estado);
  const { acusacion } = nuevo;
  const { pasos, maxErrores } = caso.acusacion;
  const paso = pasos.find((p) => p.n === acusacion.paso);
  const juicio = estaAbierta(nuevo, caso) && acusacion.estado === 'en-curso' && paso
    ? evaluar(nuevo, caso, paso, respuesta)
    : null;
  if (!juicio) return { estado: nuevo, resultado: { tipo: 'invalida', n: acusacion.paso } };

  const { n } = paso;
  if (juicio.acierto) {
    acusacion.fijados.push({ n, respuesta: juicio.respuesta });
    acusacion.paso += 1;
    if (n !== pasos.at(-1).n) return { estado: nuevo, resultado: { tipo: 'aceptado', n } };

    acusacion.estado = 'resuelto';
    nuevo.resuelto = true;
    const { exito, epilogo } = caso.desenlace;
    return { estado: nuevo, resultado: { tipo: 'resuelto', n, desenlace: { exito, epilogo } } };
  }

  acusacion.errores += 1;
  nuevo.erroresTotales += 1;
  if (acusacion.errores >= maxErrores) {
    acusacion.estado = 'no-probado';
    return {
      estado: nuevo,
      resultado: { tipo: 'no-probado', n, objecion: juicio.objecion, fracaso: caso.desenlace.fracaso },
    };
  }
  return { estado: nuevo, resultado: { tipo: 'rechazado', n, objecion: juicio.objecion } };
}

export function reintentarReconstruccion(estado, caso) {
  const nuevo = structuredClone(estado);
  const { acusacion } = nuevo;
  if (!estaAbierta(nuevo, caso) || acusacion.estado !== 'no-probado') {
    return { estado: nuevo, resultado: { tipo: 'invalida' } };
  }
  Object.assign(acusacion, {
    estado: 'en-curso',
    paso: 1,
    fijados: [],
    errores: 0,
    semilla: (Math.imul(acusacion.semilla, 1103515245) + 12345) >>> 0,
    intentos: acusacion.intentos + 1,
  });
  return { estado: nuevo, resultado: { tipo: 'reiniciada' } };
}
