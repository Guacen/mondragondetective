// Validación de los datos de un caso y simulación de una partida completa.
import { prepararCaso } from './caso.js';
import { crearEstado } from './estado.js';
import {
  avanzarCapitulo, confrontar, cumple, notaPlanoVisible, puedeAvanzar, relacionar, temasDe, verTema,
} from './reglas.js';

// Juega todo lo que se pueda jugar, con las reglas reales, hasta que nada cambie.
export function simular(caso, { forzarConfianza = null, capituloMax = caso.capitulos.length } = {}) {
  let estado = crearEstado(caso, { semilla: 1, ahoraMs: 0 });
  const rehusados = new Set();
  let cambio = true;

  const forzar = () => {
    if (!forzarConfianza) return;
    for (const id of Object.keys(estado.confianza)) estado.confianza[id] = forzarConfianza;
  };
  const aplicar = (accion) => {
    estado = accion.estado;
    forzar();
    cambio = true;
  };
  forzar();

  while (cambio) {
    cambio = false;

    for (const grupo of caso.grupos) {
      for (const { id, visto } of temasDe(estado, caso, grupo.id)) {
        if (visto) continue;
        const accion = verTema(estado, caso, id);
        if (accion.resultado.tipo === 'respuesta') aplicar(accion);
        else if (accion.resultado.tipo === 'rehusa') rehusados.add(id);
      }
    }
    for (const careo of caso.temas) {
      if (careo.modo !== 'prueba' || estado.vistos.includes(careo.id)) continue;
      if (!cumple(estado, caso, careo.pide)) continue;
      const accion = confrontar(estado, caso, careo.grupo, careo.pide);
      if (accion.resultado.tipo === 'acierto') aplicar(accion);
    }
    for (const deduccion of caso.deducciones) {
      if (estado.deducciones.includes(deduccion.id)) continue;
      const accion = relacionar(estado, caso, deduccion.id, deduccion.piezas);
      if (accion.resultado.tipo === 'deduccion') aplicar(accion);
    }
    if (!cambio && estado.capitulo < capituloMax && puedeAvanzar(estado, caso)) {
      aplicar(avanzarCapitulo(estado, caso));
    }
  }

  return {
    estado,
    alcanzados: {
      pistas: [...estado.pistas],
      declaraciones: [...estado.declaraciones],
      deducciones: [...estado.deducciones],
      temas: [...estado.vistos],
    },
    // Temas que estaban a la vista pero el personaje se negó a contestar.
    rehusados: [...rehusados].filter((id) => !estado.vistos.includes(id)),
  };
}

function buscarFunciones(valor, ruta, errores) {
  if (typeof valor === 'function') errores.push(`Los datos contienen una función en ${ruta}.`);
  else if (valor && typeof valor === 'object') {
    for (const [clave, hijo] of Object.entries(valor)) buscarFunciones(hijo, `${ruta}.${clave}`, errores);
  }
}

function rutasDeRecursos(valor, rutas = new Set()) {
  if (typeof valor === 'string') {
    if (valor.includes('/')) rutas.add(valor);
  } else if (valor && typeof valor === 'object') {
    for (const hijo of Object.values(valor)) rutasDeRecursos(hijo, rutas);
  }
  return rutas;
}

function revisarReferencias(caso, errores) {
  const existe = (id, donde, tipos = ['pista', 'declaracion', 'deduccion', 'tema']) => {
    if (!tipos.includes(caso.tipoDe(id))) errores.push(`${donde}: «${id}» no existe o no es del tipo esperado.`);
  };
  const todos = (ids, donde, tipos) => ids.forEach((id) => existe(id, donde, tipos));
  const anotables = ['pista', 'declaracion'];

  for (const t of caso.temas) {
    todos(t.pide, `${t.id} pide`);
    todos(t.da, `${t.id} da`, anotables);
    if (!caso.indice.grupos.has(t.grupo)) errores.push(`${t.id}: el grupo «${t.grupo}» no existe.`);
  }
  for (const c of caso.capitulos) todos(c.requisitos, `capítulo ${c.n} requisitos`);
  for (const d of caso.deducciones) {
    todos(d.piezas, `${d.id} piezas`, anotables);
    if (!d.pregunta || !d.ayudas?.suave || !d.ayudas?.directa) {
      errores.push(`${d.id}: le falta la pregunta o alguna de sus dos ayudas.`);
    }
  }
  for (const p of caso.pistas) existe(p.origen, `${p.id} origen`, ['tema']);
  for (const paso of caso.acusacion.pasos) {
    todos(paso.exige ?? [], `acusación ${paso.n} exige`, ['pista', 'deduccion']);
    if (new Set(paso.exige).size !== (paso.exige?.length ?? 0)) {
      errores.push(`acusación ${paso.n} exige: hay ranuras repetidas.`);
    }
    const parejas = [...(paso.validas ?? []), ...(paso.menores?.parejas ?? [])];
    for (const [d, p] of parejas) {
      existe(d, `acusación ${paso.n} parejas`, ['declaracion']);
      existe(p, `acusación ${paso.n} parejas`, ['pista']);
    }
  }
  if (caso.textos.planoNota) existe(caso.textos.planoNota.tras, 'textos.planoNota.tras');
}

function revisarReloj(caso, errores) {
  const { linea, plano, meta } = caso;
  if (!linea) return;
  const salas = new Set(plano.salas.map((s) => s.id));
  const puertas = new Set(plano.puertas.map((p) => p.id));
  const ids = new Set();
  const existen = (requiere, donde) => {
    for (const id of requiere) {
      if (!caso.tipoDe(id)) errores.push(`${donde}: «${id}» no existe.`);
    }
  };
  const persona = (id, donde) => {
    if (!meta.personajes[id]) errores.push(`${donde}: persona «${id}» desconocida.`);
  };
  const lugar = (x, donde) => {
    if (!salas.has(x.sala)) errores.push(`${donde}: sala «${x.sala}» fuera del plano.`);
    if (x.puerta && !puertas.has(x.puerta)) errores.push(`${donde}: puerta «${x.puerta}» fuera del plano.`);
    if (x.persona) persona(x.persona, donde);
  };
  const hora = (x, validas, donde) => {
    if (!validas.includes(x.hora)) errores.push(`${donde}: hora «${x.hora}» fuera del reloj.`);
  };

  for (const f of linea.fichas) {
    const donde = `reloj ${f.id}`;
    if (ids.has(f.id)) errores.push(`${donde}: id repetido.`);
    ids.add(f.id);
    hora(f, linea.horas, donde);
    lugar(f, donde);
    if (f.tipo === 'sombra' && f.persona) errores.push(`${donde}: una sombra no puede llevar persona.`);
    for (const fuente of f.fuentes) existen(fuente.requiere, donde);
    existen(f.salvo ?? [], donde);
    if (f.revela) {
      existen(f.revela.requiere, donde);
      persona(f.revela.persona, donde);
    }
  }
  for (const x of [...linea.puertas, ...linea.avisos]) {
    hora(x, linea.horas, 'reloj');
    existen(x.requiere, 'reloj');
  }
  for (const m of linea.sinHora) {
    lugar(m, 'reloj sin hora');
    existen(m.requiere, 'reloj sin hora');
  }
  for (const f of linea.reconstruccion.fichas) {
    hora(f, linea.reconstruccion.horas, 'reconstrucción');
    lugar(f, 'reconstrucción');
  }
}

function revisarEscena(caso, errores) {
  for (const z of caso.escena?.zonas ?? []) {
    if (caso.indice.temas.get(z.tema)?.grupo !== caso.escena.grupo) {
      errores.push(`escena: «${z.tema}» no es un tema de la escena.`);
    }
    if (![z.x, z.y, z.w, z.h].every(Number.isFinite) || z.x < 0 || z.y < 0 || z.w <= 0 || z.h <= 0
      || z.x + z.w > 100 || z.y + z.h > 100) {
      errores.push(`escena: la zona de ${z.tema} se sale de la imagen.`);
    }
  }
}

// Bandeja de candidatas: toda pieza necesaria está en su lista y ningún señuelo rompe las reglas
// (mismo tipo que la solución: pista o declaración en la libreta; pista o deducción en la acusación).
function revisarBandeja(caso, sim, errores) {
  const alcanzados = [...sim.pistas, ...sim.declaraciones, ...sim.deducciones];
  const { bandeja } = caso;
  if (!bandeja) return;
  const revisar = (donde, lista, tipos, necesarias, ranuras) => {
    if (!Array.isArray(lista)) {
      errores.push(`${donde}: no tiene lista de piezas.`);
      return;
    }
    if (new Set(lista).size !== lista.length) errores.push(`${donde}: hay piezas repetidas.`);
    if (lista.length <= ranuras) errores.push(`${donde}: no ofrece señuelos.`);
    for (const id of lista) {
      if (!tipos.includes(caso.tipoDe(id))) {
        errores.push(`${donde}: «${id}» no existe o no es de un tipo que admita la ranura.`);
      } else if (!alcanzados.includes(id)) {
        errores.push(`${donde}: «${id}» no se puede obtener.`);
      }
    }
    for (const id of necesarias) {
      if (!lista.includes(id)) errores.push(`${donde}: falta la pieza necesaria ${id}.`);
    }
  };
  for (const d of caso.deducciones) {
    revisar(`bandeja ${d.id}`, bandeja.preguntas?.[d.id], ['pista', 'declaracion'], d.piezas, d.piezas.length);
  }
  for (const paso of caso.acusacion.pasos) {
    const lista = bandeja.pasos?.[paso.n];
    if (paso.tipo === 'pareja') {
      const donde = `bandeja acusación ${paso.n}`;
      if (!lista || Array.isArray(lista)) {
        errores.push(`${donde}: necesita una lista de declaraciones y otra de pistas.`);
        continue;
      }
      revisar(`${donde} declaraciones`, lista.declaraciones, ['declaracion'],
        paso.validas.map(([d]) => d), 1);
      revisar(`${donde} pistas`, lista.pistas, ['pista'], paso.validas.map(([, p]) => p), 1);
    } else if (paso.exige?.length) {
      revisar(`bandeja acusación ${paso.n}`, lista, ['pista', 'deduccion'], paso.exige, paso.exige.length);
    } else if (lista) {
      errores.push(`bandeja acusación ${paso.n}: el paso no lleva ranuras.`);
    }
  }
  for (const id of Object.keys(bandeja.preguntas ?? {})) {
    if (!caso.indice.deducciones.has(id)) errores.push(`bandeja: la pregunta «${id}» no existe.`);
  }
  for (const n of Object.keys(bandeja.pasos ?? {})) {
    if (!caso.acusacion.pasos.some((p) => p.n === Number(n))) errores.push(`bandeja: el paso ${n} no existe.`);
  }
}

// Objetivos: referencias válidas y que, con la partida completa, se puedan cumplir.
function revisarObjetivos(caso, errores, completa) {
  const capitulos = new Set(caso.capitulos.map((c) => c.n));
  for (const o of caso.objetivos ?? []) {
    const donde = `objetivo ${o.id}`;
    if (!capitulos.has(o.capitulo)) errores.push(`${donde}: el capítulo ${o.capitulo} no existe.`);
    if (!o.texto) errores.push(`${donde}: no tiene texto.`);
    const { cuando } = o;
    for (const id of cuando.ids ?? []) {
      if (!caso.tipoDe(id)) errores.push(`${donde}: «${id}» no existe.`);
    }
    for (const g of cuando.grupos ?? []) {
      if (!caso.indice.grupos.has(g)) errores.push(`${donde}: el grupo «${g}» no existe.`);
    }
    if (cuando.tipo === 'deducciones' && cuando.minimo > caso.deducciones.length) {
      errores.push(`${donde}: pide más deducciones de las que hay.`);
    }
    if (cuando.tipo === 'tiene' && !cumple(completa, caso, cuando.ids)) {
      errores.push(`${donde}: no se puede cumplir.`);
    }
  }
  for (const c of caso.capitulos) {
    if (!(caso.objetivos ?? []).some((o) => o.capitulo === c.n)) {
      errores.push(`Capítulo ${c.n}: no tiene objetivos.`);
    }
  }
}

function revisarHuerfanos(caso, errores, avisos) {
  const dan = (id) => caso.temas.filter((t) => t.da.includes(id));

  for (const p of caso.pistas) {
    if (!dan(p.id).length) errores.push(`${p.id}: ningún tema la anota.`);
    if (!caso.indice.temas.get(p.origen)?.da.includes(p.id)) {
      errores.push(`${p.id}: su origen ${p.origen} no la anota.`);
    }
  }
  for (const d of caso.declaraciones) {
    const temas = dan(d.id);
    if (!temas.length) errores.push(`${d.id}: ningún tema la anota.`);
    for (const t of temas) {
      if (t.grupo !== d.grupo) errores.push(`${d.id}: es de «${d.grupo}» pero la anota ${t.id}, de «${t.grupo}».`);
    }
  }

  const usadas = new Set([
    ...caso.indice.requeridos,
    ...caso.deducciones.flatMap((d) => d.piezas),
    ...caso.acusacion.pasos.flatMap((p) => [
      ...(p.exige ?? []), ...(p.validas ?? []).flat(), ...(p.menores?.parejas ?? []).flat(),
    ]),
  ]);
  for (const p of caso.pistas) {
    if (!usadas.has(p.id)) avisos.push(`${p.id}: nadie la usa.`);
  }
}

// Lo que una simulación debía alcanzar y no alcanzó. Un tema rehusado cuenta como alcanzado:
// es el comportamiento previsto de un personaje cerrado.
function revisarAlcance(caso, sim, errores, { titulo, sinReservados = false }) {
  const { alcanzados, rehusados, estado } = sim;
  for (const clave of ['pistas', 'declaraciones', 'deducciones']) {
    for (const x of caso[clave]) {
      if (!alcanzados[clave].includes(x.id)) errores.push(`${titulo}: no se alcanza ${x.id}.`);
    }
  }
  for (const t of caso.temas) {
    if (sinReservados && t.solo) continue;
    if (!alcanzados.temas.includes(t.id) && !rehusados.includes(t.id)) {
      errores.push(`${titulo}: no se alcanza ${t.id}.`);
    }
  }
  const ultimo = caso.capitulos.length;
  if (estado.capitulo !== ultimo) errores.push(`${titulo}: no se llega al capítulo ${ultimo}.`);
}

export function validarCaso(datos) {
  const errores = [];
  const avisos = [];
  buscarFunciones(datos, 'datos', errores);

  const caso = prepararCaso(datos);
  revisarReferencias(caso, errores);
  revisarReloj(caso, errores);
  revisarEscena(caso, errores);
  revisarHuerfanos(caso, errores, avisos);

  const completa = simular(caso);
  revisarBandeja(caso, completa.alcanzados, errores);
  revisarObjetivos(caso, errores, completa.estado);
  revisarAlcance(caso, completa, errores, { titulo: 'Partida completa' });
  for (const paso of caso.acusacion.pasos) {
    const exigido = [...(paso.exige ?? []), ...(paso.validas ?? []).flat()];
    for (const id of exigido) {
      if (!cumple(completa.estado, caso, [id])) errores.push(`Acusación ${paso.n}: exige ${id}, inalcanzable.`);
    }
  }

  for (const capitulo of caso.capitulos.filter((c) => c.n >= 2)) {
    const antes = simular(caso, { capituloMax: capitulo.n - 1 });
    const faltan = capitulo.requisitos.filter((id) => !cumple(antes.estado, caso, [id]));
    if (faltan.length) {
      errores.push(`Capítulo ${capitulo.n}: no se puede reunir ${faltan.join(', ')} antes de entrar.`);
    }
  }

  const cerrada = simular(caso, { forzarConfianza: 'cerrado' });
  revisarAlcance(caso, cerrada, errores, { titulo: 'Con confianza cerrada', sinReservados: true });
  if (caso.textos.planoNota && !notaPlanoVisible(cerrada.estado, caso)) {
    errores.push(`Con confianza cerrada: no aparece la nota del plano (${caso.textos.planoNota.tras}).`);
  }

  const reservados = new Set(caso.temas.filter((t) => t.solo).map((t) => t.id));
  for (const t of caso.temas) {
    for (const id of t.pide) {
      if (reservados.has(id)) errores.push(`${t.id} pide ${id}, que depende de la confianza.`);
    }
  }
  for (const c of caso.capitulos) {
    for (const id of c.requisitos) {
      if (reservados.has(id)) errores.push(`Capítulo ${c.n} requiere ${id}, que depende de la confianza.`);
    }
  }

  const declaradas = rutasDeRecursos(datos.meta?.recursos);
  for (const ruta of datos.disponibles?.rutas ?? []) {
    if (!declaradas.has(ruta)) errores.push(`Recurso disponible fuera de meta.recursos: ${ruta}`);
  }

  return { errores, avisos };
}
