// Índices derivados de los datos de un caso. No modifica la entrada.

const porId = (lista) => new Map(lista.map((x) => [x.id, x]));

export function prepararCaso(datos) {
  const temas = porId(datos.temas);
  const pistas = porId(datos.pistas);
  const declaraciones = porId(datos.declaraciones);
  const deducciones = porId(datos.deducciones);

  // Todo lo que alguna puerta nombra: nunca se puede rehusar.
  const requeridos = new Set([
    ...datos.temas.flatMap((t) => t.pide),
    ...datos.capitulos.flatMap((c) => c.requisitos),
    ...(datos.textos.planoNota ? [datos.textos.planoNota.tras] : []),
  ]);

  const cfPorGrupo = new Map();
  for (const t of datos.temas) {
    if (t.tipo !== 'confrontacion') continue;
    if (!cfPorGrupo.has(t.grupo)) cfPorGrupo.set(t.grupo, []);
    cfPorGrupo.get(t.grupo).push(t);
  }

  const indice = {
    temas,
    grupos: porId(datos.grupos),
    pistas,
    declaraciones,
    deducciones,
    requeridos,
    cfPorGrupo,
    disponibles: new Set(datos.disponibles?.rutas ?? []),
  };

  const tipoDe = (id) => {
    if (pistas.has(id)) return 'pista';
    if (declaraciones.has(id)) return 'declaracion';
    if (deducciones.has(id)) return 'deduccion';
    if (temas.has(id)) return 'tema';
    return null;
  };

  return { ...datos, indice, tipoDe };
}
